import type { Producto } from '../../shared/tipos.ts'
import { dbTx, uidSiAdmin } from './_lib/db.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'
import { ajustarItem } from './_lib/pago.ts'
import { conCors, opciones, rechazarOrigen } from './_lib/cors.ts'

const SIGUIENTE: Record<string, string[]> = {
  pendiente_pago: ['cancelado'],
  pagado: ['preparando', 'cancelado', 'reembolsado'],
  pagado_revisar_stock: ['preparando', 'cancelado', 'reembolsado'],
  pagado_revisar_monto: ['preparando', 'cancelado', 'reembolsado'],
  preparando: ['listo', 'cancelado'],
  listo: ['entregado', 'cancelado'],
  entregado: [],
  cancelado: [],
  reembolsado: [],
}

type Pedido = {
  estado: string
  items?: { id: string; variante?: string; cantidad: number }[]
  stockDescontado?: boolean
  stockDevuelto?: boolean
  historial?: { t: number; texto: string; uid?: string }[]
  notaInterna?: string
}

export const handler = async (event: Evento) => {
  const pre = opciones(event)
  if (pre) return pre
  const origen = rechazarOrigen(event)
  if (origen) return origen
  if (event.httpMethod !== 'POST') return conCors(event, json(405, { error: 'metodo' }))
  const uid = await uidSiAdmin(event.headers?.authorization || event.headers?.Authorization)
  if (!uid) return conCors(event, json(401, { error: 'auth' }))
  const body = leerJson(event)
  const accion = String(body.accion || '')
  if (accion === 'pedido') {
    const id = String(body.id || '')
    const estado = String(body.estado || '')
    if (!/^PB-\d{6}$/.test(id) || !SIGUIENTE[estado]) return conCors(event, json(400, { error: 'datos' }))
    const tx = await dbTx<Pedido>(`pedidos/${id}`, (cur) => {
      if (!cur) return undefined
      if (!(SIGUIENTE[cur.estado] || []).includes(estado)) return undefined
      const next: Pedido = {
        ...cur,
        estado,
        actualizado: Date.now(),
        historial: [...(cur.historial ?? []), { t: Date.now(), texto: estado, uid }],
      } as Pedido & { actualizado: number }
      if (body.notaInterna != null) next.notaInterna = String(body.notaInterna).slice(0, 500)
      return next
    })
    if (!tx.committed || !tx.value) return conCors(event, json(409, { error: 'transicion' }))
    if ((estado === 'cancelado' || estado === 'reembolsado') && tx.value.stockDescontado && !tx.value.stockDevuelto) {
      for (const item of tx.value.items ?? []) await ajustarItem(item, item.cantidad)
      await dbTx<Pedido>(`pedidos/${id}`, (cur) => (cur ? { ...cur, stockDevuelto: true } : undefined))
    }
    return conCors(event, json(200, { ok: true }))
  }
  if (accion === 'turno') {
    const id = String(body.id || '')
    const estado = String(body.estado || 'contactado')
    if (!/^T-\d{6}$/.test(id) || !['nuevo', 'contactado', 'hecho', 'cancelado'].includes(estado)) return conCors(event, json(400, { error: 'datos' }))
    const tx = await dbTx<Record<string, unknown>>(`turnos/${id}`, (cur) => {
      if (!cur) return undefined
      return { ...cur, estado, actualizado: Date.now(), uid }
    })
    if (!tx.committed) return conCors(event, json(404, { error: 'no' }))
    return conCors(event, json(200, { ok: true }))
  }
  if (accion === 'reponer') {
    const id = String(body.id || '').replace(/[.#$/[\]]/g, '')
    const variante = String(body.variante || '')
    const cant = Math.max(0, Math.floor(Number(body.cantidad) || 0))
    if (!id || !cant || cant > 999) return conCors(event, json(400, { error: 'datos' }))
    const tx = await dbTx<Producto>(`catalogo/${id}`, (cur) => {
      if (!cur) return undefined
      if (variante) {
        const v = cur.variantes?.[variante]
        if (!v) return undefined
        v.stock = (v.stock || 0) + cant
        cur.stock = Object.values(cur.variantes || {}).reduce((a, item) => a + (item.stock || 0), 0)
        return cur
      }
      return { ...cur, stock: (cur.stock || 0) + cant }
    })
    if (!tx.committed) return conCors(event, json(404, { error: 'no' }))
    return conCors(event, json(200, { ok: true }))
  }
  return conCors(event, json(400, { error: 'accion' }))
}
