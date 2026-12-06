import { dbGet, dbTx } from './_lib/db.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'
import { ipDe, limitarAccion } from './_lib/limite.ts'

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  if (!(await limitarAccion(ipDe(event.headers), 'clic', 40))) return json(429, { error: 'limite' })
  const id = String(leerJson(event).id || '').replace(/[.#$/[\]]/g, '')
  if (!id || id.length > 40) return json(400, { error: 'id' })
  const banner = await dbGet<unknown>(`banners/${id}`)
  if (!banner) return json(404, { error: 'no' })
  await dbTx<number>(`metrics/clics/${id}`, (cur) => (Number(cur) || 0) + 1)
  return json(200, { ok: true })
}
