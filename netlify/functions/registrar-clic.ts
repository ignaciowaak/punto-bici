import { dbTx } from './_lib/db.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  const id = String(leerJson(event).id || '').replace(/[.#$/[\]]/g, '')
  if (!id || id.length > 40) return json(400, { error: 'id' })
  await dbTx<number>(`banners/${id}/clics`, (cur) => (Number(cur) || 0) + 1)
  return json(200, { ok: true })
}
