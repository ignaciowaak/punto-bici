import { timingSafeEqual } from 'node:crypto'
import { json, leerJson, type Evento } from './_lib/http.ts'
import { actualizarEstadoEnvio } from './_lib/pedidosya.ts'

/**
 * Callback SHIPPING_STATUS de PedidosYa. Se registra con PUT /v3/webhooks-configuration
 * (url = <worker>/api/pedidosya-webhook, authorizationKey = PEDIDOSYA_WEBHOOK_KEY).
 * Se asume que PedidosYa devuelve esa key en el header Authorization (verificar con un envío de prueba).
 */
export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  const key = (process.env.PEDIDOSYA_WEBHOOK_KEY || '').trim()
  const recibida = (event.headers?.authorization || event.headers?.Authorization || '').trim()
  const a = Buffer.from(key)
  const b = Buffer.from(recibida)
  if (!key || a.length !== b.length || !timingSafeEqual(a, b)) return json(401, { error: 'auth' })
  const body = leerJson(event) as { topic?: string; id?: string; referenceId?: string; data?: { status?: string; shareLocationUrl?: string } }
  if (body.topic && body.topic !== 'SHIPPING_STATUS') return json(200, { ok: true, ignorado: true })
  const pedidoId = String(body.referenceId || '')
  const estado = String(body.data?.status || '')
  if (!/^PB-\d{6}$/.test(pedidoId) || !body.id || !estado) return json(200, { ok: true, ignorado: true })
  try {
    await actualizarEstadoEnvio(pedidoId, String(body.id), estado.slice(0, 40), body.data?.shareLocationUrl)
  } catch {
    return json(500, { error: 'interno' })
  }
  return json(200, { ok: true })
}
