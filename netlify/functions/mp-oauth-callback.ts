import { evaluarState, type ConexionMp, type StateOAuth } from '../../shared/mp-oauth.ts'
import { dbSet, dbTx } from './_lib/db.ts'
import { guardarTokens } from './_lib/mp.ts'
import { type Evento } from './_lib/http.ts'

function volver(ok: boolean, motivo = '') {
  const admin = (process.env.ADMIN_ORIGIN || '').replace(/\/$/, '')
  const headers: Record<string, string> = { 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' }
  if (!admin) {
    headers['Content-Type'] = 'text/html; charset=utf-8'
    const texto = ok ? 'Mercado Pago quedó conectado. Volvé al panel.' : 'No se pudo conectar Mercado Pago.'
    return { statusCode: 200, headers, body: `<!doctype html><meta name="robots" content="noindex"><p>${texto}</p>` }
  }
  const destino = new URL(`${admin}/`)
  destino.searchParams.set('mp', ok ? 'conectado' : 'error')
  if (motivo) destino.searchParams.set('motivo', motivo.slice(0, 40))
  headers.Location = destino.toString()
  return { statusCode: 302, headers, body: '' }
}

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'GET') return volver(false, 'metodo')
  const q = event.queryStringParameters ?? {}
  const code = q.code || ''
  const state = q.state || ''
  if (!code || !state || !/^[A-Za-z0-9_-]{20,200}$/.test(state)) return volver(false, 'state')
  const clientId = process.env.MP_CLIENT_ID
  const clientSecret = process.env.MP_CLIENT_SECRET
  const redirectUri = process.env.MP_REDIRECT_URI
  if (!clientId || !clientSecret || !redirectUri || !process.env.MP_TOKEN_ENC_KEY) return volver(false, 'config')
  const path = `oauthMp/states/${state}`
  const tx = await dbTx<StateOAuth>(path, (cur) => {
    if (evaluarState(cur, Date.now()) !== 'ok' || !cur) return undefined
    return { ...cur, usado: true }
  })
  if (!tx.committed || !tx.value?.verifier) return volver(false, 'state')
  const verifier = tx.value.verifier
  await dbSet(path, null)
  const mp = await fetch('https://api.mercadopago.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      grant_type: 'authorization_code',
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    }),
  })
  const body = (await mp.json().catch(() => ({}))) as {
    access_token?: string
    refresh_token?: string
    public_key?: string
    user_id?: string | number
    expires_in?: number
  }
  if (!mp.ok || !body.access_token || !body.refresh_token) return volver(false, 'token')
  let nickname = ''
  let email = ''
  const perfil = await fetch('https://api.mercadopago.com/users/me', { headers: { Authorization: `Bearer ${body.access_token}` } })
  if (perfil.ok) {
    const me = (await perfil.json().catch(() => ({}))) as { nickname?: string; email?: string }
    nickname = String(me.nickname || '').slice(0, 80)
    email = String(me.email || '').slice(0, 120)
  }
  const datos: ConexionMp = {
    access_token: body.access_token,
    refresh_token: body.refresh_token,
    public_key: body.public_key,
    user_id: body.user_id,
    vence: Date.now() + (Number(body.expires_in) > 60 ? Number(body.expires_in) : 15552000) * 1000,
    nickname,
    email,
  }
  try {
    await guardarTokens(datos)
  } catch {
    return volver(false, 'guardar')
  }
  return volver(true)
}
