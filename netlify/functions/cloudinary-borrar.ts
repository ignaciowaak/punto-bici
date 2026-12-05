import { destruirImagen } from './_lib/cloudinary.ts'
import { uidSiAdmin } from './_lib/db.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  const uid = await uidSiAdmin(event.headers?.authorization || event.headers?.Authorization)
  if (!uid) return json(401, { error: 'auth' })
  const publicId = String(leerJson(event).publicId || '').trim()
  if (!publicId.startsWith('punto-bici/') || publicId.length > 200 || publicId.includes('..')) return json(400, { error: 'publicId' })
  try {
    const resultado = await destruirImagen(publicId)
    return json(200, { ok: true, result: resultado.result })
  } catch {
    return json(502, { error: 'cloudinary' })
  }
}
