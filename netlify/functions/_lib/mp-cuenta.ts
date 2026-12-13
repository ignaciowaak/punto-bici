import {
  abrirConexion,
  aplicarRenovacion,
  clasificarFalloRenovacion,
  estadoPublicoMp,
  guardarConexion,
  renovarAntesDeCobrar,
  type ConexionMp,
  type EstadoPublicoMp,
} from '../../../shared/mp-oauth.ts'

/**
 * Lógica de la cuenta de Mercado Pago conectada por OAuth (authorization_code + PKCE).
 * No conoce Firebase: recibe cómo leer y escribir, así se prueba sin red ni base.
 * Los tokens solo viajan entre Mercado Pago y este módulo; se guardan cifrados.
 */

export const MP_TOKEN_URL = 'https://api.mercadopago.com/oauth/token'
export const MP_PREFERENCIAS_URL = 'https://api.mercadopago.com/checkout/preferences'

export type NodoConexion = { blob?: string; necesitaReconectar?: boolean; alertaRenovacion?: string | null; actualizado?: number }

export type DepsCuenta = {
  leer: () => Promise<NodoConexion | null>
  escribir: (nodo: NodoConexion | null) => Promise<void>
  /** config/mercadopago: estado público, sin secretos. */
  publicar: (estado: EstadoPublicoMp) => Promise<void>
  fetch: typeof fetch
  ahora?: () => number
  env: {
    MP_CLIENT_ID?: string
    MP_CLIENT_SECRET?: string
    MP_REDIRECT_URI?: string
    MP_TOKEN_ENC_KEY?: string
  }
}

type RespuestaToken = {
  access_token?: string
  refresh_token?: string
  public_key?: string
  user_id?: string | number
  expires_in?: number
  live_mode?: boolean
  error?: string
  message?: string
}

const SEIS_MESES_S = 15552000

export function cuentaMp(deps: DepsCuenta) {
  const ahora = () => (deps.ahora ? deps.ahora() : Date.now())
  const clave = () => deps.env.MP_TOKEN_ENC_KEY || ''

  async function guardar(datos: ConexionMp) {
    if (!clave()) throw new Error('sin-clave')
    await deps.escribir({ blob: guardarConexion(datos, clave()), necesitaReconectar: false, alertaRenovacion: null, actualizado: ahora() })
    await deps.publicar(estadoPublicoMp(datos, ahora()))
  }

  function abrir(nodo: NodoConexion | null): ConexionMp | null {
    if (!nodo?.blob || !clave()) return null
    return abrirConexion(nodo.blob, clave())
  }

  /** Paso 2 del flujo: cambia el code (10 min, un solo uso) por access_token + refresh_token. */
  async function intercambiarCodigo(code: string, verifier: string, perfil?: { nickname?: string; email?: string }): Promise<{ ok: true; datos: ConexionMp } | { ok: false; motivo: 'config' | 'token' }> {
    const { MP_CLIENT_ID, MP_CLIENT_SECRET, MP_REDIRECT_URI } = deps.env
    if (!MP_CLIENT_ID || !MP_CLIENT_SECRET || !MP_REDIRECT_URI || !clave()) return { ok: false, motivo: 'config' }
    let body: RespuestaToken = {}
    let ok = false
    try {
      const res = await deps.fetch(MP_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          grant_type: 'authorization_code',
          client_id: MP_CLIENT_ID,
          client_secret: MP_CLIENT_SECRET,
          code,
          redirect_uri: MP_REDIRECT_URI,
          code_verifier: verifier,
        }),
      })
      ok = res.ok
      body = (await res.json().catch(() => ({}))) as RespuestaToken
    } catch {
      ok = false
    }
    if (!ok || !body.access_token || !body.refresh_token) return { ok: false, motivo: 'token' }
    const t = ahora()
    const datos: ConexionMp = {
      access_token: body.access_token,
      refresh_token: body.refresh_token,
      public_key: body.public_key,
      user_id: body.user_id,
      live_mode: typeof body.live_mode === 'boolean' ? body.live_mode : !body.access_token.startsWith('TEST-'),
      vence: t + (Number(body.expires_in) > 60 ? Number(body.expires_in) : SEIS_MESES_S) * 1000,
      conectadoEn: t,
      nickname: perfil?.nickname,
      email: perfil?.email,
    }
    return { ok: true, datos }
  }

  /** grant_type=refresh_token. El refresh_token es de un solo uso: se guarda el nuevo. */
  async function renovar(): Promise<'renovado' | 'vacio' | 'omitido' | 'reintentar' | 'reconectar'> {
    const { MP_CLIENT_ID, MP_CLIENT_SECRET } = deps.env
    if (!MP_CLIENT_ID || !MP_CLIENT_SECRET || !clave()) return 'omitido'
    const nodo = await deps.leer()
    const datos = abrir(nodo)
    if (!datos) return 'vacio'
    let status = 0
    let error = ''
    let body: RespuestaToken = {}
    try {
      const res = await deps.fetch(MP_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ grant_type: 'refresh_token', client_id: MP_CLIENT_ID, client_secret: MP_CLIENT_SECRET, refresh_token: datos.refresh_token }),
      })
      status = res.status
      body = (await res.json().catch(() => ({}))) as RespuestaToken
      error = `${body.error || ''} ${body.message || ''}`.trim()
    } catch {
      status = 0
      error = 'red'
    }
    const nuevo = status >= 200 && status < 300 ? aplicarRenovacion(datos, body, ahora()) : null
    if (nuevo) {
      await guardar(nuevo)
      return 'renovado'
    }
    // Otra ejecución pudo haber renovado justo antes con el mismo refresh_token.
    const otra = abrir(await deps.leer())
    if (otra && otra.refresh_token !== datos.refresh_token) return 'renovado'
    const fallo = clasificarFalloRenovacion(status, error, datos.vence, ahora())
    if (fallo === 'reintentar') {
      await deps.escribir({ blob: nodo?.blob, necesitaReconectar: nodo?.necesitaReconectar === true, alertaRenovacion: 'Mercado Pago no respondió. Se reintenta en la próxima corrida.', actualizado: ahora() })
      return 'reintentar'
    }
    await deps.escribir({ blob: nodo?.blob, necesitaReconectar: true, alertaRenovacion: 'Hay que reconectar Mercado Pago.', actualizado: ahora() })
    await deps.publicar(estadoPublicoMp(null, ahora()))
    return 'reconectar'
  }

  /** Token de la cuenta conectada para cobrar. Si venció o está por vencer, lo renueva sin pedir login. */
  async function tokenParaCobrar(): Promise<string | null> {
    let datos = abrir(await deps.leer())
    if (!datos) return null
    if (renovarAntesDeCobrar(datos.vence, ahora())) {
      const r = await renovar()
      if (r === 'renovado') datos = abrir(await deps.leer()) || datos
    }
    return datos.vence > ahora() ? datos.access_token : null
  }

  async function desconectar() {
    await deps.escribir(null)
    await deps.publicar(estadoPublicoMp(null, ahora()))
  }

  return { guardar, abrir, intercambiarCodigo, renovar, tokenParaCobrar, desconectar }
}

/** Crea la preferencia de Checkout Pro con el token OAuth de la cuenta conectada: la plata entra directo a esa billetera. */
export async function crearPreferencia(f: typeof fetch, token: string, preferencia: Record<string, unknown>) {
  const { marketplace_fee: _a, application_fee: _b, ...limpia } = preferencia
  const res = await f(MP_PREFERENCIAS_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(limpia),
  })
  const pref = (await res.json().catch(() => ({}))) as { id?: string; init_point?: string; sandbox_init_point?: string; message?: string }
  if (!res.ok || !pref.id) return { ok: false as const, detalle: pref.message || 'preferencia' }
  const initPoint = token.startsWith('TEST-') ? pref.sandbox_init_point || pref.init_point : pref.init_point
  return { ok: true as const, id: pref.id, initPoint: initPoint || '', sandboxInitPoint: pref.sandbox_init_point || '' }
}
