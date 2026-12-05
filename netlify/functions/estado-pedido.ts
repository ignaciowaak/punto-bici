import { aplicarPago } from './_lib/pago.ts'
import { dbGet } from './_lib/db.ts'
import { json, type Evento } from './_lib/http.ts'

export const handler = async (event: Evento) => {
  const q = event.queryStringParameters ?? {}
  const id = q.pedido || ''
  if (!/^PB-\d{6}$/.test(id)) return json(404, { error: 'no' })
  if (q.payment_id && process.env.MP_ACCESS_TOKEN) {
    try {
      await aplicarPago(q.payment_id)
    } catch {
      /* el webhook puede llegar después */
    }
  }
  const pedido = await dbGet<{
    id: string
    token?: string
    estado: string
    cliente?: { email?: string; nombre?: string }
    items?: { nombre: string; cantidad: number; precio: number }[]
    total?: number
    entrega?: { tipo?: string }
  }>(`pedidos/${id}`)
  if (!pedido) return json(404, { error: 'no' })
  const email = (q.email || '').trim().toLowerCase()
  const tokenOk = q.t && pedido.token && q.t === pedido.token
  const emailOk = email && pedido.cliente?.email && email === pedido.cliente.email.toLowerCase()
  if (!tokenOk && !emailOk) return json(404, { error: 'no' })
  return json(200, {
    id: pedido.id,
    estado: pedido.estado,
    total: pedido.total,
    entrega: pedido.entrega?.tipo,
    items: (pedido.items ?? []).map((it) => ({ nombre: it.nombre, cantidad: it.cantidad, precio: it.precio })),
    email: pedido.cliente?.email,
  })
}
