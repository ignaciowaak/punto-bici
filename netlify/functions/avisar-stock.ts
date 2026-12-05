import { dbSet } from './_lib/db.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  const body = leerJson(event)
  if (body.empresa) return json(200, { ok: true })
  const productoId = String(body.productoId || '').slice(0, 40)
  const contacto = String(body.contacto || '').trim().slice(0, 120)
  if (!productoId || contacto.length < 5) return json(400, { error: 'datos' })
  const id = `av-${Date.now()}`
  await dbSet(`avisos/${id}`, { id, productoId, contacto, creado: Date.now(), estado: 'nuevo' })
  return json(200, { ok: true })
}
