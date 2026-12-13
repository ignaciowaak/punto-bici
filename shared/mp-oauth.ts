import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'

const RENOVAR_ANTES_MS = 30 * 24 * 60 * 60 * 1000

export type ConexionMp = {
  access_token: string
  refresh_token: string
  user_id?: string | number
  public_key?: string
  vence: number
  nickname?: string
  email?: string
  /** Momento en que Ignacio autorizó la cuenta. */
  conectadoEn?: number
  /** true = credenciales productivas (APP_USR), false = de prueba. */
  live_mode?: boolean
}

export type StateOAuth = { verifier: string; exp: number; usado?: boolean; uid?: string }

export function crearVerifier(): string {
  return randomBytes(32).toString('base64url')
}

export function challengeS256(verifier: string): string {
  return createHash('sha256').update(verifier).digest('base64url')
}

export function crearState(ahora = Date.now()) {
  const verifier = crearVerifier()
  return {
    state: randomBytes(24).toString('base64url'),
    verifier,
    challenge: challengeS256(verifier),
    exp: ahora + 10 * 60 * 1000,
  }
}

export function evaluarState(cur: StateOAuth | null | undefined, ahora: number): 'ok' | 'ausente' | 'vencido' | 'reusado' {
  if (!cur?.verifier) return 'ausente'
  if (cur.usado) return 'reusado'
  if (cur.exp <= ahora) return 'vencido'
  return 'ok'
}

export function urlAutorizacion(opts: { clientId: string; redirectUri: string; state: string; challenge: string }): string {
  const q = new URLSearchParams({
    client_id: opts.clientId,
    response_type: 'code',
    platform_id: 'mp',
    state: opts.state,
    redirect_uri: opts.redirectUri,
    code_challenge: opts.challenge,
    code_challenge_method: 'S256',
    scope: 'offline_access',
  })
  return `https://auth.mercadopago.com/authorization?${q.toString()}`
}

function clave32(secreto: string): Buffer {
  const cruda = Buffer.from(secreto, 'base64')
  if (cruda.length === 32 && secreto.length >= 43) return cruda
  return createHash('sha256').update(secreto).digest()
}

export function cifrar(texto: string, secreto: string): string {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', clave32(secreto), iv)
  const enc = Buffer.concat([c.update(texto, 'utf8'), c.final()])
  const tag = c.getAuthTag()
  return `v1.${iv.toString('base64url')}.${tag.toString('base64url')}.${enc.toString('base64url')}`
}

export function descifrar(paquete: string, secreto: string): string | null {
  const partes = paquete.split('.')
  if (partes.length !== 4 || partes[0] !== 'v1') return null
  try {
    const iv = Buffer.from(partes[1], 'base64url')
    const tag = Buffer.from(partes[2], 'base64url')
    const enc = Buffer.from(partes[3], 'base64url')
    const d = createDecipheriv('aes-256-gcm', clave32(secreto), iv)
    d.setAuthTag(tag)
    return Buffer.concat([d.update(enc), d.final()]).toString('utf8')
  } catch {
    return null
  }
}

export function abrirConexion(paquete: string, secreto: string): ConexionMp | null {
  const texto = descifrar(paquete, secreto)
  if (!texto) return null
  try {
    const datos = JSON.parse(texto) as ConexionMp
    if (!datos.access_token || !datos.refresh_token || !datos.vence) return null
    return datos
  } catch {
    return null
  }
}

export function guardarConexion(datos: ConexionMp, secreto: string): string {
  return cifrar(JSON.stringify(datos), secreto)
}

/** Token de la cuenta conectada, si sigue vigente. Una alerta de renovación no lo apaga. */
export function tokenEfectivo(opts: {
  cifrado?: string | null
  reconectar?: boolean
  clave?: string | null
  env?: string | null
  ahora: number
}): string | null {
  if (opts.cifrado && opts.clave) {
    const datos = abrirConexion(opts.cifrado, opts.clave)
    if (datos && datos.vence > opts.ahora) return datos.access_token
  }
  const env = opts.env?.trim()
  return env || null
}

const SEMANA_MS = 7 * 24 * 60 * 60 * 1000

/** 5xx, 429 o red: reintentar. invalid_grant, o un 4xx con menos de 7 días: reconectar. */
export function clasificarFalloRenovacion(status: number, error: string, vence: number, ahora: number): 'reconectar' | 'reintentar' {
  const txt = error.toLowerCase()
  const grant = (status === 400 || status === 401) && (txt.includes('invalid_grant') || txt.includes('invalid_token'))
  if (grant) return 'reconectar'
  if (status === 0 || status === 429 || status >= 500) return 'reintentar'
  if (status >= 400 && status < 500 && vence - ahora < SEMANA_MS) return 'reconectar'
  return 'reintentar'
}

export { estadoBotonPago } from './estado-pago.ts'

export function checkoutHabilitado(token: string | null | undefined): boolean {
  return Boolean(token)
}

export function debeRenovar(vence: number, ahora: number): boolean {
  return vence - ahora < RENOVAR_ANTES_MS
}

export function aplicarRenovacion(
  actual: ConexionMp,
  respuesta: { access_token?: string; refresh_token?: string; public_key?: string; user_id?: string | number; expires_in?: number },
  ahora: number,
): ConexionMp | null {
  if (!respuesta.access_token || !respuesta.refresh_token) return null
  const segundos = Number(respuesta.expires_in)
  return {
    ...actual,
    access_token: respuesta.access_token,
    refresh_token: respuesta.refresh_token,
    public_key: respuesta.public_key || actual.public_key,
    user_id: respuesta.user_id ?? actual.user_id,
    vence: ahora + (Number.isFinite(segundos) && segundos > 60 ? segundos : 15552000) * 1000,
  }
}

const RENOVAR_YA_MS = 24 * 60 * 60 * 1000

/** Al cobrar: si el token venció o vence en menos de un día, se renueva antes de crear la preferencia. */
export function renovarAntesDeCobrar(vence: number, ahora: number): boolean {
  return vence - ahora < RENOVAR_YA_MS
}

/** Lo único que la tienda puede saber de la conexión. Nunca lleva tokens. */
export type EstadoPublicoMp = {
  oauthConectado: boolean
  publicKey: string
  liveMode: boolean
  conectadoEn: number
  actualizado: number
}

export function estadoPublicoMp(datos: ConexionMp | null, ahora: number): EstadoPublicoMp {
  if (!datos) return { oauthConectado: false, publicKey: '', liveMode: false, conectadoEn: 0, actualizado: ahora }
  const pk = String(datos.public_key || '')
  return {
    oauthConectado: datos.vence > ahora,
    publicKey: /^(APP_USR|TEST)-[A-Za-z0-9-]{1,110}$/.test(pk) ? pk : '',
    liveMode: datos.live_mode ?? !pk.startsWith('TEST-'),
    conectadoEn: Number(datos.conectadoEn) || 0,
    actualizado: ahora,
  }
}
