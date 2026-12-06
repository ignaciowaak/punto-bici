import { aplicarRenovacion, clasificarFalloRenovacion, debeRenovar } from '../../shared/mp-oauth.ts'
import { dbSet } from './_lib/db.ts'
import { json, type Evento } from './_lib/http.ts'
import { conexionAbierta, guardarTokens, leerConexion } from './_lib/mp.ts'

function esCron(event: Evento): boolean {
  const marca = event.headers?.['x-nf-event'] || event.headers?.['X-Nf-Event'] || ''
  if (marca.toLowerCase() === 'schedule') return true
  if (!event.body) return false
  try {
    const body = JSON.parse(event.body) as { next_run?: unknown }
    return typeof body.next_run === 'string'
  } catch {
    return false
  }
}

/** Una vez por día. netlify.toml declara el cron. No se expone en /api. */
export const handler = async (event: Evento) => {
  if (!esCron(event)) return json(404, { error: 'no' })
  const clientId = process.env.MP_CLIENT_ID
  const clientSecret = process.env.MP_CLIENT_SECRET
  if (!clientId || !clientSecret || !process.env.MP_TOKEN_ENC_KEY) return json(200, { ok: true, omitido: true })
  const nodo = await leerConexion()
  const datos = conexionAbierta(nodo)
  if (!datos) return json(200, { ok: true, vacio: true })
  if (!debeRenovar(datos.vence, Date.now())) return json(200, { ok: true, vigente: true })
  let status = 0
  let error = ''
  let body: { access_token?: string; refresh_token?: string; public_key?: string; user_id?: string | number; expires_in?: number; error?: string; message?: string } = {}
  try {
    const mp = await fetch('https://api.mercadopago.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        grant_type: 'refresh_token',
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: datos.refresh_token,
      }),
    })
    status = mp.status
    body = (await mp.json().catch(() => ({}))) as typeof body
    error = `${body.error || ''} ${body.message || ''}`.trim()
    if (!mp.ok) body = { error }
  } catch {
    status = 0
    error = 'red'
  }
  const nuevo = status >= 200 && status < 300 ? aplicarRenovacion(datos, body, Date.now()) : null
  if (nuevo) {
    await guardarTokens(nuevo)
    return json(200, { ok: true, renovado: true })
  }
  const fallo = clasificarFalloRenovacion(status, error, datos.vence, Date.now())
  if (fallo === 'reintentar') {
    await dbSet('mpConexion', {
      blob: nodo?.blob,
      necesitaReconectar: nodo?.necesitaReconectar === true,
      alertaRenovacion: 'Mercado Pago no respondió. Se reintenta en la próxima corrida.',
      actualizado: Date.now(),
    })
    return json(200, { ok: true, reintento: true })
  }
  await dbSet('mpConexion', {
    blob: nodo?.blob,
    necesitaReconectar: true,
    alertaRenovacion: 'Hay que reconectar Mercado Pago.',
    actualizado: Date.now(),
  })
  return json(200, { reconectar: true })
}
