import { createHmac, timingSafeEqual } from 'node:crypto'
import { manifiestoFirma, partesFirma } from '../../shared/firma.ts'
import { aplicarPago } from './_lib/pago.ts'
import { json, type Evento } from './_lib/http.ts'

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'POST' && event.httpMethod !== 'GET') return json(405, { error: 'metodo' })
  const q = event.queryStringParameters ?? {}
  let dataId = q['data.id'] || q.id || ''
  if (!dataId && event.body) {
    try {
      const body = JSON.parse(event.body) as { data?: { id?: string | number }; id?: string | number }
      dataId = String(body.data?.id || body.id || '')
    } catch {
      dataId = ''
    }
  }
  const tipo = q.type || q.topic || ''
  if (tipo && tipo !== 'payment' && q.topic !== 'payment') return json(200, { ok: true, ignorado: true })
  const secret = process.env.MP_WEBHOOK_SECRET
  const firma = event.headers?.['x-signature'] || event.headers?.['X-Signature'] || ''
  const reqId = event.headers?.['x-request-id'] || event.headers?.['X-Request-Id'] || ''
  if (secret) {
    if (!firma || !dataId) return json(401, { error: 'firma' })
    const partes = partesFirma(firma)
    if (!partes.ts || !partes.v1) return json(401, { error: 'firma' })
    const manifiesto = manifiestoFirma(dataId, reqId, partes.ts)
    const calc = createHmac('sha256', secret).update(manifiesto).digest('hex')
    const a = Buffer.from(calc)
    const b = Buffer.from(partes.v1)
    if (a.length !== b.length || !timingSafeEqual(a, b)) return json(401, { error: 'firma' })
  } else if (process.env.PB_ALLOW_OPEN_DB !== '1') {
    return json(401, { error: 'firma' })
  }
  if (!dataId) return json(200, { ok: true })
  await aplicarPago(dataId)
  return json(200, { ok: true })
}
