import type { Producto } from '../../../shared/tipos.ts'
import { dbGet, dbSet, dbTx } from './db.ts'

type PagoMP = {
  id?: number | string
  status?: string
  status_detail?: string
  external_reference?: string
  transaction_amount?: number
}

type Pedido = {
  id: string
  estado: string
  email?: string
  cliente?: { nombre?: string; email?: string }
  items?: { id: string; variante?: string; cantidad: number; nombre: string; precio: number }[]
  total?: number
  stockDescontado?: boolean
  stockClaimId?: string
  mp?: { payments?: Record<string, string>; preferenceId?: string; status?: string; statusDetail?: string }
  historial?: { t: number; texto: string }[]
}

export async function aplicarPago(paymentId: string) {
  const token = process.env.MP_ACCESS_TOKEN
  if (!token) throw new Error('mp')
  const res = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error('mp-pago')
  const pago = (await res.json()) as PagoMP
  const pedidoId = pago.external_reference
  if (!pedidoId || !pago.status) return
  const pid = String(pago.id || paymentId)
  let descontar = false
  const tx = await dbTx<Pedido>(`pedidos/${pedidoId}`, (cur) => {
    if (!cur) return cur ?? undefined
    const payments = { ...(cur.mp?.payments ?? {}) }
    if (payments[pid]) return undefined
    payments[pid] = pago.status || ''
    const next: Pedido = {
      ...cur,
      actualizado: Date.now(),
      mp: { ...(cur.mp ?? {}), payments, status: pago.status, statusDetail: pago.status_detail },
      historial: [...(cur.historial ?? []), { t: Date.now(), texto: `Mercado Pago: ${pago.status}` }],
    } as Pedido & { actualizado: number }
    if (pago.status === 'approved' && !cur.stockDescontado) {
      next.estado = 'pagado'
      next.stockDescontado = true
      next.stockClaimId = pid
      descontar = true
    } else if (pago.status === 'approved') {
      next.estado = cur.estado === 'pendiente_pago' ? 'pagado' : cur.estado
    } else if (pago.status === 'rejected' || pago.status === 'cancelled') {
      next.estado = 'cancelado'
    } else if (pago.status === 'refunded' || pago.status === 'charged_back') {
      next.estado = 'reembolsado'
    } else if (pago.status === 'pending' || pago.status === 'in_process' || pago.status === 'authorized') {
      next.estado = 'pendiente_pago'
    }
    return next
  })
  if (!tx.committed || !descontar) return
  const pedido = tx.value
  if (!pedido?.items) return
  let revisar = false
  for (const item of pedido.items) {
    const ok = await dbTx<Producto>(`catalogo/${item.id}`, (p) => {
      if (!p) return undefined
      if (item.variante && p.variantes?.[item.variante]) {
        if ((p.variantes[item.variante].stock || 0) < item.cantidad) return undefined
        p.variantes[item.variante].stock -= item.cantidad
        p.stock = Object.values(p.variantes).reduce((a, v) => a + (v.stock || 0), 0)
        return p
      }
      if ((p.stock || 0) < item.cantidad) return undefined
      p.stock -= item.cantidad
      return p
    })
    if (!ok.committed) revisar = true
  }
  if (revisar) {
    const actual = await dbGet<Pedido>(`pedidos/${pedidoId}`)
    if (actual) await dbSet(`pedidos/${pedidoId}`, { ...actual, estado: 'pagado_revisar_stock', actualizado: Date.now() })
  }
  const email = (pedido.cliente?.email || '').toLowerCase()
  if (email && pago.status === 'approved') {
    const clave = email.replace(/\./g, ',')
    await dbTx<{ email: string; nombre?: string; pedidos: number; total: number }>(`customers/${clave}`, (cur) => ({
      email,
      nombre: pedido.cliente?.nombre,
      pedidos: (cur?.pedidos || 0) + 1,
      total: (cur?.total || 0) + (pedido.total || 0),
    }))
  }
  const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date())
  await dbTx<{ pedidos: number; ingresos: number }>(`metrics/dias/${dia}`, (cur) => ({
    pedidos: (cur?.pedidos || 0) + 1,
    ingresos: (cur?.ingresos || 0) + (revisar ? 0 : pedido.total || pago.transaction_amount || 0),
  }))
}
