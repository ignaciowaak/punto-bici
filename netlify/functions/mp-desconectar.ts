import { dbSet, uidSiAdmin } from './_lib/db.ts'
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
  await dbSet('mpConexion', null)
  return conCors(event, json(200, { ok: true, conectado: false }))
}
