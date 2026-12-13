import { aplicarPago, sincronizarPagosPedido } from './_lib/pago.ts'
import { dbGet } from './_lib/db.ts'
import { json, type Evento } from './_lib/http.ts'
import { ipDe, limitarAccion } from './_lib/limite.ts'
import { enmascararDni } from '../../shared/validar.ts'
import { conCorsTienda, opcionesTienda, rechazarOrigenTienda } from './_lib/cors.ts'

export const handler = async (event: Evento) => {
  const pre = opcionesTienda(event)
  if (pre) return pre
  const rechazo = rechazarOrigenTienda(event)
  if (rechazo) return rechazo
  return conCorsTienda(event, await responder(event))
}

async function responder(event: Evento) {
  if (event.httpMethod !== 'GET') return json(405, { error: 'metodo' })
  if (!(await limitarAccion(ipDe(event.headers), 'estado', 30))) return json(429, { error: 'limite' })
  const q = event.queryStringParameters ?? {}
  const id = q.pedido || ''
  if (!/^PB-\d{6}$/.test(id)) return json(404, { error: 'no' })
  const pedido = await dbGet<{
    id: string
    token?: string
    estado: string
    cliente?: { email?: string; nombre?: string; dni?: string }
    items?: { nombre: string; cantidad: number; precio: number }[]
    total?: number
    entrega?: { tipo?: string }
    courier?: { trackingUrl?: string; estado?: string }
  }>(`pedidos/${id}`)
  if (!pedido) return json(404, { error: 'no' })
  const email = (q.email || '').trim().toLowerCase()
  const tokenOk = Boolean(q.t && pedido.token && q.t === pedido.token)
  const dniOk = Boolean(q.dni && pedido.cliente?.dni && q.dni.replace(/\D/g, '') === pedido.cliente.dni.slice(-3))
  const emailOk = Boolean(email && pedido.cliente?.email && email === pedido.cliente.email.toLowerCase())
  if (!tokenOk && !(emailOk && dniOk)) return json(404, { error: 'no' })
  if (q.payment_id && /^\d+$/.test(q.payment_id)) {
    try {
      await aplicarPago(q.payment_id, id)
    } catch {
      /* el webhook puede llegar después */
    }
  }
  let fresco = (await dbGet<typeof pedido>(`pedidos/${id}`)) || pedido
  if (fresco.estado === 'pendiente_pago') {
    try {
      await sincronizarPagosPedido(id)
      fresco = (await dbGet<typeof pedido>(`pedidos/${id}`)) || fresco
    } catch {
      /* se reintenta en el próximo poll */
    }
  }
  return json(200, {
    id: fresco.id,
    estado: fresco.estado,
    total: fresco.total,
    entrega: fresco.entrega?.tipo,
    ...(fresco.courier?.trackingUrl ? { trackingUrl: fresco.courier.trackingUrl, envioEstado: fresco.courier.estado } : {}),
    items: (fresco.items ?? []).map((it) => ({ nombre: it.nombre, cantidad: it.cantidad, precio: it.precio })),
    dni: enmascararDni(fresco.cliente?.dni || ''),
  })
}
