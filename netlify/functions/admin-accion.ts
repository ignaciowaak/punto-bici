import type { Producto } from '../../shared/tipos.ts'
import { SIGUIENTE } from '../../shared/pedidos.ts'
import { dbSet, dbTx, uidSiAdmin } from './_lib/db.ts'
import { notificarTurno, type Turno } from './_lib/turnos.ts'
import { fechaValida, horaValida } from '../../shared/turnos.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'
import { ajustarItem, avisarListo } from './_lib/pago.ts'
import { conCors, opciones, rechazarOrigen } from './_lib/cors.ts'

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
    if (estado === 'listo') {
      try {
        await avisarListo(id)
      } catch (e) {
        console.error('correo-listo', String(e))
      }
    }
    return conCors(event, json(200, { ok: true }))
  }
  if (accion === 'turno') {
    const id = String(body.id || '')
    const estado = String(body.estado || 'contactado')
    const reprogramar = estado === 'reprogramar'
    if (!/^T-\d{6}$/.test(id) || !(reprogramar || ['nuevo', 'pendiente', 'aprobado', 'rechazado', 'contactado', 'hecho', 'cancelado'].includes(estado))) return conCors(event, json(400, { error: 'datos' }))
    const decide = estado === 'aprobado' || estado === 'rechazado'
    const fecha = String(body.fecha || '')
    const hora = String(body.hora || '')
    // Aprobar y reprogramar piden el día y la hora definitivos de la visita.
    if ((estado === 'aprobado' || reprogramar) && (!fechaValida(fecha) || !horaValida(hora))) return conCors(event, json(400, { error: 'fecha' }))
    let cambio = false
    const tx = await dbTx<Turno>(`turnos/${id}`, (cur) => {
      if (!cur) return undefined
      if (decide && !['pendiente', 'nuevo'].includes(cur.estado || 'nuevo')) return undefined
      if (reprogramar) {
        if (cur.estado !== 'aprobado') return undefined
        cambio = cur.fecha !== fecha || cur.hora !== hora
        if (!cambio) return cur
        const avisos = { ...(cur.avisos || {}) }
        // Si cambia el día, los recordatorios vuelven a salir para la fecha nueva.
        if (cur.fecha !== fecha) {
          delete avisos.diaAntes
          delete avisos.manana
        }
        return { ...cur, fecha, hora, avisos, actualizado: Date.now(), uid } as Turno
      }
      const base = { ...cur, estado, actualizado: Date.now(), uid } as Turno
      return estado === 'aprobado' ? { ...base, fecha, hora } : base
    })
    if (!tx.committed) return conCors(event, json(decide || reprogramar ? 409 : 404, { error: 'no' }))
    if (reprogramar) {
      if (!cambio || !tx.value) return conCors(event, json(200, { ok: true, sinCambios: true }))
      const aviso = await notificarTurno(tx.value, 'reprogramado').catch(() => ({ email: false, push: false }))
      return conCors(event, json(200, { ok: true, ...aviso }))
    }
    if (decide && tx.value) {
      const aviso = await notificarTurno(tx.value, estado as 'aprobado' | 'rechazado').catch(() => ({ email: false, push: false }))
      await dbSet(`turnos/${id}/avisos/${estado}`, Date.now()).catch(() => {})
      return conCors(event, json(200, { ok: true, ...aviso }))
    }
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
