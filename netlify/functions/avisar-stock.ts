import { dbSet, dbTx } from './_lib/db.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'
import { ipDe, limitarAccion } from './_lib/limite.ts'

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  if (!(await limitarAccion(ipDe(event.headers), 'aviso', 8))) return json(429, { error: 'limite' })
  const body = leerJson(event)
  if (body.empresa) return json(200, { ok: true })
  const productoId = String(body.productoId || '').slice(0, 40)
  const contacto = String(body.contacto || '').trim().slice(0, 120)
  if (!productoId || contacto.length < 5) return json(400, { error: 'datos' })
  const seq = await dbTx<number>('meta/secuencias/avisos', (cur) => (Number(cur) || 0) + 1)
  const id = `AV-${String(seq.value || 1).padStart(6, '0')}`
  await dbSet(`avisos/${id}`, { id, productoId, contacto, creado: Date.now(), estado: 'nuevo' })
  return json(200, { ok: true })
}
