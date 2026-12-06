import { aplicarRenovacion, debeRenovar } from '../../shared/mp-oauth.ts'
import { dbSet } from './_lib/db.ts'
import { json, type Evento } from './_lib/http.ts'
import { conexionAbierta, guardarTokens, leerConexion } from './_lib/mp.ts'

/** Los lunes a las 12:00 UTC. netlify.toml declara el cron. */
export const handler = async (event: Evento) => {
  if (event.httpMethod && event.httpMethod !== 'POST' && event.httpMethod !== 'GET') return json(405, { error: 'metodo' })
  const clientId = process.env.MP_CLIENT_ID
  const clientSecret = process.env.MP_CLIENT_SECRET
  if (!clientId || !clientSecret || !process.env.MP_TOKEN_ENC_KEY) return json(200, { ok: true, omitido: true })
  const nodo = await leerConexion()
  const datos = conexionAbierta(nodo)
  if (!datos) return json(200, { ok: true, vacio: true })
  if (!debeRenovar(datos.vence, Date.now())) return json(200, { ok: true, vigente: true })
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
  const body = (await mp.json().catch(() => ({}))) as {
    access_token?: string
    refresh_token?: string
    public_key?: string
    user_id?: string | number
    expires_in?: number
  }
  const nuevo = mp.ok ? aplicarRenovacion(datos, body, Date.now()) : null
  if (!nuevo) {
    await dbSet('mpConexion', { blob: nodo?.blob, necesitaReconectar: true, actualizado: Date.now() })
    return json(200, { reconectar: true })
  }
  await guardarTokens(nuevo)
  return json(200, { ok: true, renovado: true })
}
