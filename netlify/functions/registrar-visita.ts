import { dbTx } from './_lib/db.ts'
import { json, type Evento } from './_lib/http.ts'
import { esBot, ipDe, limitarAccion } from './_lib/limite.ts'

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  const ua = event.headers?.['user-agent'] || event.headers?.['User-Agent']
  if (esBot(ua)) return json(200, { ok: true, ignorado: true })
  if (!(await limitarAccion(ipDe(event.headers), 'visita', 20))) return json(200, { ok: true, ignorado: true })
  const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date())
  await dbTx<number>(`metrics/visitas/${dia}`, (cur) => (Number(cur) || 0) + 1)
  return json(200, { ok: true })
}
