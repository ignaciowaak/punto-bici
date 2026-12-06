import { crearState, urlAutorizacion } from '../../shared/mp-oauth.ts'
import { uidSiAdmin, dbSet } from './_lib/db.ts'
import { conCors, opciones, rechazarOrigen } from './_lib/cors.ts'
import { json, type Evento } from './_lib/http.ts'

export const handler = async (event: Evento) => {
  const pre = opciones(event)
  if (pre) return pre
  const origen = rechazarOrigen(event)
  if (origen) return origen
  if (event.httpMethod !== 'POST') return conCors(event, json(405, { error: 'metodo' }))
  const uid = await uidSiAdmin(event.headers?.authorization || event.headers?.Authorization)
  if (!uid) return conCors(event, json(401, { error: 'auth' }))
  const clientId = process.env.MP_CLIENT_ID
  const redirectUri = process.env.MP_REDIRECT_URI
  if (!clientId || !redirectUri) return conCors(event, json(503, { error: 'mp_no_configurado' }))
  const state = crearState()
  await dbSet(`oauthMp/states/${state.state}`, { verifier: state.verifier, uid, exp: state.exp, usado: false })
  const url = urlAutorizacion({ clientId, redirectUri, state: state.state, challenge: state.challenge })
  return conCors(event, json(200, { url }))
}
