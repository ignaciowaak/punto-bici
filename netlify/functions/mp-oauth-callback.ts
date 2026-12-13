import { evaluarState, type StateOAuth } from '../../shared/mp-oauth.ts'
import { dbSet, dbTx } from './_lib/db.ts'
import { cuenta } from './_lib/mp.ts'
import { type Evento } from './_lib/http.ts'
import { urlVueltaAdmin } from './_lib/cors.ts'

/**
 * redirect_uri registrada en la aplicación de Mercado Pago.
 * Mercado Pago vuelve acá con ?code&state; el code se cambia en el servidor
 * (con client_secret y code_verifier) y el navegador nunca ve los tokens.
 */
function volver(ok: boolean, motivo = '') {
  const destinoBase = urlVueltaAdmin()
  const headers: Record<string, string> = { 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }
  if (!destinoBase) {
    headers['Content-Type'] = 'text/html; charset=utf-8'
    const texto = ok ? 'Mercado Pago quedó conectado. Volvé al panel.' : 'No se pudo conectar Mercado Pago.'
    return { statusCode: 200, headers, body: `<!doctype html><meta name="robots" content="noindex"><p>${texto}</p>` }
  }
  const destino = new URL(destinoBase)
  destino.searchParams.set('mp', ok ? 'conectado' : 'error')
  if (motivo) destino.searchParams.set('motivo', motivo.slice(0, 40))
  headers.Location = destino.toString()
  return { statusCode: 302, headers, body: '' }
}

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'GET') return volver(false, 'metodo')
  const q = event.queryStringParameters ?? {}
  if (q.error) return volver(false, 'cancelado')
  const code = q.code || ''
  const state = q.state || ''
  if (!code || code.length > 400 || !state || !/^[A-Za-z0-9_-]{20,200}$/.test(state)) return volver(false, 'state')
  if (!process.env.MP_CLIENT_ID || !process.env.MP_CLIENT_SECRET || !process.env.MP_REDIRECT_URI || !process.env.MP_TOKEN_ENC_KEY) return volver(false, 'config')
  const path = `oauthMp/states/${state}`
  const tx = await dbTx<StateOAuth>(path, (cur) => {
    if (evaluarState(cur, Date.now()) !== 'ok' || !cur) return undefined
    return { ...cur, usado: true }
  })
  if (!tx.committed || !tx.value?.verifier) return volver(false, 'state')
  const verifier = tx.value.verifier
  await dbSet(path, null)
  const c = cuenta()
  const r = await c.intercambiarCodigo(code, verifier)
  if (!r.ok) return volver(false, r.motivo)
  const datos = r.datos
  try {
    const perfil = await fetch('https://api.mercadopago.com/users/me', { headers: { Authorization: `Bearer ${datos.access_token}` } })
    if (perfil.ok) {
      const me = (await perfil.json().catch(() => ({}))) as { nickname?: string; email?: string }
      datos.nickname = String(me.nickname || '').slice(0, 80)
      datos.email = String(me.email || '').slice(0, 120)
    }
  } catch {
    /* el perfil es opcional */
  }
  try {
    await c.guardar(datos)
  } catch {
    return volver(false, 'guardar')
  }
  return volver(true)
}
