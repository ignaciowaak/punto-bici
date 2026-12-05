import { dbGet, dbSet, dbTx, uidSiAdmin } from './_lib/db.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'

const ESTADOS = ['pendiente_pago', 'pagado', 'pagado_revisar_stock', 'preparando', 'listo', 'entregado', 'cancelado', 'reembolsado']

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  const uid = await uidSiAdmin(event.headers?.authorization || event.headers?.Authorization)
  if (!uid) return json(401, { error: 'auth' })
  const body = leerJson(event)
  const accion = String(body.accion || '')
  if (accion === 'pedido') {
    const id = String(body.id || '')
    const estado = String(body.estado || '')
    if (!/^PB-\d{6}$/.test(id) || !ESTADOS.includes(estado)) return json(400, { error: 'datos' })
    const pedido = await dbGet<Record<string, unknown>>(`pedidos/${id}`)
    if (!pedido) return json(404, { error: 'no' })
    const historial = Array.isArray(pedido.historial) ? pedido.historial : []
    await dbSet(`pedidos/${id}`, {
      ...pedido,
      estado,
      notaInterna: body.notaInterna != null ? String(body.notaInterna).slice(0, 500) : pedido.notaInterna,
      actualizado: Date.now(),
      historial: [...historial, { t: Date.now(), texto: estado }],
    })
    return json(200, { ok: true })
  }
  if (accion === 'turno') {
    const id = String(body.id || '')
    if (!/^T-\d{6}$/.test(id)) return json(400, { error: 'datos' })
    const turno = await dbGet<Record<string, unknown>>(`turnos/${id}`)
    if (!turno) return json(404, { error: 'no' })
    await dbSet(`turnos/${id}`, { ...turno, estado: String(body.estado || 'contactado'), actualizado: Date.now() })
    return json(200, { ok: true })
  }
  if (accion === 'reponer') {
    const id = String(body.id || '')
    const cant = Math.max(0, Math.floor(Number(body.cantidad) || 0))
    if (!id || !cant) return json(400, { error: 'datos' })
    await dbTx<{ stock: number }>(`catalogo/${id}`, (cur) => {
      if (!cur) return undefined
      return { ...cur, stock: (cur.stock || 0) + cant }
    })
    return json(200, { ok: true })
  }
  return json(400, { error: 'accion' })
}
