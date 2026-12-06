import { destruirImagen } from './_lib/cloudinary.ts'
import { uidSiAdmin } from './_lib/db.ts'
import { conCors, opciones, rechazarOrigen } from './_lib/cors.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'

export const handler = async (event: Evento) => {
  const pre = opciones(event)
  if (pre) return pre
  const origen = rechazarOrigen(event)
  if (origen) return origen
  if (event.httpMethod !== 'POST') return conCors(event, json(405, { error: 'metodo' }))
  const uid = await uidSiAdmin(event.headers?.authorization || event.headers?.Authorization)
  if (!uid) return conCors(event, json(401, { error: 'auth' }))
  const publicId = String(leerJson(event).publicId || '').trim()
  if (!publicId.startsWith('punto-bici/') || publicId.length > 200 || publicId.includes('..')) return conCors(event, json(400, { error: 'publicId' }))
  try {
    const resultado = await destruirImagen(publicId)
    return conCors(event, json(200, { ok: true, result: resultado.result }))
  } catch {
    return conCors(event, json(502, { error: 'cloudinary' }))
  }
}
