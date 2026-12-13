import { createHash } from 'node:crypto'
import type { Producto } from '../../../shared/tipos.ts'
import { decidirPago, type DecisionPago } from '../../../shared/pago-estado.ts'
import { dbGet, dbSet, dbTx } from './db.ts'
import { enviarCorreo, htmlPedido, type PedidoCorreo } from './correo.ts'
import { tokenMercadoPago } from './mp.ts'
import { crearEnvioPedidosYa } from './pedidosya.ts'

type PagoMP = {
  id?: number | string
  status?: string
  status_detail?: string
  external_reference?: string
  transaction_amount?: number
  currency_id?: string
  payment_type_id?: string
  payment_method_id?: string
}

type Item = { id: string; variante?: string; cantidad: number; nombre?: string; precio?: number }
type Pedido = {
  id: string
  estado: string
  cliente?: { nombre?: string; email?: string; dni?: string }
  items?: Item[]
  total?: number
  creado?: number
  entrega?: { tipo?: string }
  envio?: number
  emailEnviado?: boolean
  emailListoEnviado?: boolean
  stockDescontado?: boolean
  stockDevuelto?: boolean
  stockClaimId?: string
  mp?: { payments?: Record<string, string>; preferenceId?: string; status?: string; statusDetail?: string; medio?: string; metodo?: string }
  historial?: { t: number; texto: string }[]
}

export async function ajustarItem(item: Item, delta: number): Promise<boolean> {
  return moverStock(item, delta)
}

async function moverStock(item: Item, delta: number): Promise<boolean> {
  const tx = await dbTx<Producto>(`catalogo/${item.id}`, (p) => {
    if (!p) return undefined
    if (item.variante && p.variantes?.[item.variante]) {
      const queda = (p.variantes[item.variante].stock || 0) + delta
      if (queda < 0) return undefined
      p.variantes[item.variante].stock = queda
      p.stock = Object.values(p.variantes).reduce((a, v) => a + (v.stock || 0), 0)
      return p
    }
    if ((p.stock || 0) + delta < 0) return undefined
    p.stock = (p.stock || 0) + delta
    return p
  })
  if (!tx.committed) return false
  await dbSet(`stockMov/${item.id}-${Date.now()}`, {
    t: Date.now(),
    productoId: item.id,
    variante: item.variante || '',
    delta,
  })
  return true
}

let medioPago: { medio?: string; metodo?: string } = {}

export async function aplicarPago(paymentId: string, pedidoEsperado?: string) {
  medioPago = {}
  const token = await tokenMercadoPago()
  if (!token) throw new Error('mp')
  const res = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error('mp-pago')
  const pago = (await res.json()) as PagoMP
  const pedidoId = pago.external_reference
  if (!pedidoId || !pago.status) return
  medioPago = { medio: pago.payment_type_id, metodo: pago.payment_method_id }
  if (pedidoEsperado && pedidoEsperado !== pedidoId) return
  const pid = String(pago.id || paymentId)
  const status = pago.status
  if (!status) return
  const actual = await dbGet<Pedido>(`pedidos/${pedidoId}`)
  if (!actual) return
  const decision = decidirPago(
    { payments: actual.mp?.payments, estado: actual.estado, stockDescontado: actual.stockDescontado, stockClaimId: actual.stockClaimId, total: actual.total },
    { id: pid, status, amount: pago.transaction_amount, currency: pago.currency_id },
  )
  if (decision.accion === 'duplicado') return
  let accion: DecisionPago['accion'] = decision.accion
  const tx = await dbTx<Pedido>(`pedidos/${pedidoId}`, (cur) => {
    if (!cur) return undefined
    const otra = decidirPago(
      { payments: cur.mp?.payments, estado: cur.estado, stockDescontado: cur.stockDescontado, stockClaimId: cur.stockClaimId, total: cur.total },
      { id: pid, status, amount: pago.transaction_amount, currency: pago.currency_id },
    )
    accion = otra.accion
    if (otra.accion === 'duplicado') return undefined
    const payments = { ...(cur.mp?.payments ?? {}), [otra.clave]: status }
    const next: Pedido = {
      ...cur,
      mp: {
        ...(cur.mp ?? {}),
        payments,
        status: otra.accion === 'ignorar' ? cur.mp?.status : status,
        statusDetail: otra.accion === 'ignorar' ? cur.mp?.statusDetail : pago.status_detail,
        medio: medioPago.medio ?? cur.mp?.medio,
        metodo: medioPago.metodo ?? cur.mp?.metodo,
      },
      historial: [...(cur.historial ?? []), { t: Date.now(), texto: `Mercado Pago: ${pago.status}` }],
    }
    if (otra.accion === 'revisar_monto') next.estado = 'pagado_revisar_monto'
    else if (otra.accion === 'descontar') next.estado = 'pagado'
    else if (otra.accion === 'cancelar') next.estado = 'cancelado'
    else if (otra.accion === 'devolver') next.estado = 'reembolsado'
    else if (otra.accion === 'pendiente') next.estado = 'pendiente_pago'
    if (otra.accion === 'descontar') {
      next.stockDescontado = true
      next.stockClaimId = pid
    }
    return next
  })
  if (!tx.committed || (accion !== 'descontar' && accion !== 'devolver')) return
  const pedido = tx.value || actual
  const items = pedido.items ?? []
  if (accion === 'descontar') {
    const hechos: Item[] = []
    let revisar = false
    for (const item of items) {
      const ok = await moverStock(item, -item.cantidad)
      if (!ok) {
        revisar = true
        break
      }
      hechos.push(item)
    }
    if (revisar) {
      for (const item of hechos) await moverStock(item, item.cantidad)
      const ahora = await dbGet<Pedido>(`pedidos/${pedidoId}`)
      if (ahora) await dbSet(`pedidos/${pedidoId}`, { ...ahora, estado: 'pagado_revisar_stock', stockDescontado: false })
    } else {
      await sumarCliente(pedido, 1)
    }
    await avisar(pedido, 'pago-aprobado')
    // Envío con PedidosYa: nunca debe romper el pago; sin PEDIDOSYA_TOKEN no hace nada.
    if (!revisar && pedido.entrega?.tipo === 'envio') {
      const cfg = await dbGet<{ negocio?: { ciudad?: string; nombre?: string } }>('config').catch(() => null)
      await crearEnvioPedidosYa(pedidoId, cfg?.negocio?.ciudad || 'Mar del Plata', cfg?.negocio?.nombre || 'Punto Bici').catch(() => undefined)
    }
  }
  if (accion === 'devolver' && pedido.stockDescontado && !pedido.stockDevuelto) {
    for (const item of items) await moverStock(item, item.cantidad)
    const ahora = await dbGet<Pedido>(`pedidos/${pedidoId}`)
    if (ahora) await dbSet(`pedidos/${pedidoId}`, { ...ahora, stockDevuelto: true })
    await sumarCliente(pedido, -1)
    await avisar(pedido, 'reembolso')
  }
}

async function sumarCliente(pedido: Pedido, signo: number) {
  const email = (pedido.cliente?.email || '').toLowerCase()
  if (!email) return
  const clave = createHash('sha256').update(email).digest('hex').slice(0, 32)
  await dbTx<{ email: string; nombre?: string; pedidos: number; total: number }>(`customers/${clave}`, (cur) => ({
    email,
    nombre: pedido.cliente?.nombre,
    pedidos: Math.max(0, (cur?.pedidos || 0) + signo),
    total: (cur?.total || 0) + signo * (pedido.total || 0),
  }))
  const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date())
  await dbTx<{ pedidos: number; ingresos: number }>(`metrics/dias/${dia}`, (cur) => ({
    pedidos: Math.max(0, (cur?.pedidos || 0) + signo),
    ingresos: (cur?.ingresos || 0) + signo * (pedido.total || 0),
  }))
}

async function avisar(pedido: Pedido, tipo: string) {
  if (tipo !== 'pago-aprobado') {
    await enviarCorreo({ tipo, para: pedido.cliente?.email, asunto: `Pedido ${pedido.id}`, texto: `Estado ${pedido.estado}` })
    return
  }
  // Idempotente: solo el primer llamado se queda con el envío (webhook y vuelta del checkout pueden coincidir).
  const claim = await dbTx<Pedido>(`pedidos/${pedido.id}`, (cur) => {
    if (!cur || cur.emailEnviado) return undefined
    return { ...cur, emailEnviado: true }
  })
  if (!claim.committed) return
  const actual = (await dbGet<Pedido>(`pedidos/${pedido.id}`)) || pedido
  const listo = actual.estado === 'listo'
  const estadoTexto = listo ? 'Listo para retirar en sucursal' : 'En proceso'
  const siguiente = listo
    ? 'tu pedido está listo para retirar en la sucursal.'
    : actual.entrega?.tipo === 'envio'
      ? 'tu pedido está en proceso. Te avisamos cuando salga el envío.'
      : 'tu pedido está en proceso. Te avisamos por este medio cuando esté listo para retirar en la sucursal.'
  const { html, texto } = htmlPedido(actual as PedidoCorreo, '¡Gracias por tu compra!', estadoTexto, siguiente)
  const ok = await enviarCorreo({ tipo, para: actual.cliente?.email, asunto: `Pedido ${actual.id} · ${estadoTexto} | Punto Bici`, texto, html })
  if (!ok) {
    // Sin clave o error de Brevo: se libera la marca para poder reintentar más adelante.
    await dbTx<Pedido>(`pedidos/${pedido.id}`, (cur) => (cur ? { ...cur, emailEnviado: false } : undefined)).catch(() => undefined)
  }
}

/** Mail «Listo para retirar» cuando el admin pasa el pedido a «listo». Idempotente con emailListoEnviado. */
export async function avisarListo(pedidoId: string) {
  const claim = await dbTx<Pedido>('pedidos/' + pedidoId, (cur) => {
    if (!cur || cur.emailListoEnviado) return undefined
    return { ...cur, emailListoEnviado: true }
  })
  if (!claim.committed || !claim.value) return
  const p = claim.value
  const envio = p.entrega?.tipo === 'envio'
  const estadoTexto = envio ? 'Listo para enviar' : 'Listo para retirar en sucursal'
  const siguiente = envio ? 'tu pedido ya está listo y lo despachamos a la brevedad.' : 'tu pedido está listo para retirar en la sucursal.'
  const { html, texto } = htmlPedido(p as PedidoCorreo, '¡Tu pedido está listo!', estadoTexto, siguiente)
  const ok = await enviarCorreo({ tipo: 'pedido-listo', para: p.cliente?.email, asunto: 'Pedido ' + p.id + ' · ' + estadoTexto + ' | Punto Bici', texto, html })
  if (!ok) await dbTx<Pedido>('pedidos/' + pedidoId, (cur) => (cur ? { ...cur, emailListoEnviado: false } : undefined)).catch(() => undefined)
}

/** Busca en Mercado Pago los pagos de un pedido (por external_reference) y los aplica. Sirve si el webhook no llegó. */
export async function sincronizarPagosPedido(pedidoId: string) {
  const token = await tokenMercadoPago()
  if (!token) return
  const res = await fetch(
    `https://api.mercadopago.com/v1/payments/search?sort=date_created&criteria=desc&external_reference=${encodeURIComponent(pedidoId)}`,
    { headers: { Authorization: `Bearer ${token}` } },
  )
  if (!res.ok) return
  const data = (await res.json()) as { results?: { id?: number | string }[] }
  for (const p of data.results ?? []) {
    if (p.id) await aplicarPago(String(p.id), pedidoId)
  }
}

