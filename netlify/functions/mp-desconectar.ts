import { uidSiAdmin } from './_lib/db.ts'
import { conCors, opciones, rechazarOrigen } from './_lib/cors.ts'
import { json, type Evento } from './_lib/http.ts'
import { cuenta } from './_lib/mp.ts'

/** Borra los tokens guardados y marca config/mercadopago como desconectado. Solo el admin. */
export const handler = async (event: Evento) => {
  const pre = opciones(event)
  if (pre) return pre
  const origen = rechazarOrigen(event)
  if (origen) return origen
  if (event.httpMethod !== 'POST') return conCors(event, json(405, { error: 'metodo' }))
  const uid = await uidSiAdmin(event.headers?.authorization || event.headers?.Authorization)
  if (!uid) return conCors(event, json(401, { error: 'auth' }))
  await cuenta().desconectar()
  return conCors(event, json(200, { ok: true, conectado: false }))
}
