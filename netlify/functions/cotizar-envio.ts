import { cotizar, leerItemsPedido } from '../../shared/pedido.ts'
import type { Config, Producto, Promo } from '../../shared/tipos.ts'
import { dbGet } from './_lib/db.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'
import { ipDe, limitarAccion } from './_lib/limite.ts'
import { conCorsTienda, opcionesTienda, rechazarOrigenTienda } from './_lib/cors.ts'
import { cotizarPedidosYa, pyDisponible } from './_lib/pedidosya.ts'
import { limpiarTelefono, textoCorto } from '../../shared/validar.ts'

export const handler = async (event: Evento) => {
  const pre = opcionesTienda(event)
  if (pre) return pre
  const rechazo = rechazarOrigenTienda(event)
  if (rechazo) return rechazo
  return conCorsTienda(event, await responder(event))
}

/** Cotiza el envío con PedidosYa. Si no hay token/origen o falla, devuelve {disponible:false} y el checkout sigue como hoy. */
async function responder(event: Evento) {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  if (!pyDisponible()) return json(200, { disponible: false })
  if (!(await limitarAccion(ipDe(event.headers), 'cotizar-envio', 40))) return json(429, { error: 'limite' })
  try {
    const body = leerJson(event)
    const leidos = leerItemsPedido(body.items)
    if ('error' in leidos) return json(400, { error: leidos.error })
    const entrega = (body.entrega ?? {}) as { calle?: unknown; piso?: unknown; barrio?: unknown }
    const cliente = (body.cliente ?? {}) as { nombre?: unknown; telefono?: unknown }
    const calle = textoCorto(entrega.calle, 80)
    const barrio = textoCorto(entrega.barrio, 60)
    if (!calle || calle.length < 3 || !barrio) return json(400, { error: 'entrega' })
    const [config, catalogo, promociones] = await Promise.all([
      dbGet<Config>('config'),
      dbGet<Record<string, Producto>>('catalogo'),
      dbGet<Record<string, Promo>>('promociones'),
    ])
    if (!config || !catalogo) return json(200, { disponible: false })
    const cot = cotizar({ items: leidos.items, entrega: { tipo: 'envio', barrio }, productos: Object.values(catalogo), promos: Object.values(promociones ?? {}), config })
    if (!cot.lineas.length) return json(200, { disponible: false })
    const c = await cotizarPedidosYa(
      cot.lineas.map((l) => ({ nombre: l.nombre, cantidad: l.cantidad, precio: l.precio })),
      {
        calle,
        piso: textoCorto(entrega.piso, 20) || undefined,
        barrio,
        ciudad: config.negocio.ciudad || 'Mar del Plata',
        nombre: textoCorto(cliente.nombre, 60) || undefined,
        telefono: typeof cliente.telefono === 'string' ? limpiarTelefono(cliente.telefono) || undefined : undefined,
      },
      config.negocio.nombre,
    )
    if (!c) return json(200, { disponible: false })
    return json(200, { disponible: true, estimateId: c.estimateId, precio: c.costo, moneda: c.moneda })
  } catch {
    return json(200, { disponible: false })
  }
}
