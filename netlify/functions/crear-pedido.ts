import { cotizar, leerItemsPedido } from '../../shared/pedido.ts'
import { cuotasParaCheckout } from '../../shared/pago-estado.ts'
import { dniLimpio, dniValido, emailValido, limpiarTelefono, nombreValido, telefonoValido, textoCorto } from '../../shared/validar.ts'

function campoEnvio(valor: unknown, max: number): string | null {
  if (valor == null || valor === '') return ''
  return textoCorto(valor, max)
}
import type { Config, Producto, Promo } from '../../shared/tipos.ts'
import { dbGet, dbSet, dbTx } from './_lib/db.ts'
import { baseUrl, json, leerJson, type Evento } from './_lib/http.ts'
import { ipDe, limitarAccion, turnstileOk } from './_lib/limite.ts'
import { tokenMercadoPago } from './_lib/mp.ts'
import { conCorsTienda, opcionesTienda, rechazarOrigenTienda } from './_lib/cors.ts'
import { crearPreferencia } from './_lib/mp-cuenta.ts'
import { cotizacionVigente } from './_lib/pedidosya.ts'

export const handler = async (event: Evento) => {
  const pre = opcionesTienda(event)
  if (pre) return pre
  const rechazo = rechazarOrigenTienda(event)
  if (rechazo) return rechazo
  return conCorsTienda(event, await responder(event))
}

/** URL pública de la tienda para las back_urls (en GitHub Pages lleva /punto-bici). */
function urlTienda(event: Evento): string {
  const t = (process.env.STORE_URL || '').trim().replace(/\/$/, '')
  return /^https?:\/\//.test(t) ? t : baseUrl(event)
}

async function responder(event: Evento) {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  const ip = ipDe(event.headers)
  if (!(await limitarAccion(ip, 'pedido', 8))) return json(429, { error: 'limite' })
  const body = leerJson(event)
  if (body.empresa) return json(200, { ok: true, ignorado: true })
  if (!(await turnstileOk(body.turnstile, ip))) return json(400, { error: 'verificacion' })
  const leidos = leerItemsPedido(body.items)
  if ('error' in leidos) return json(400, { error: leidos.error })
  const items = leidos.items
  const cliente = (body.cliente ?? {}) as { nombre?: unknown; email?: unknown; telefono?: unknown; dni?: unknown }
  const entrega = (body.entrega ?? {}) as { tipo?: string; calle?: string; piso?: string; barrio?: string; indicaciones?: string }
  const clave = String(body.clave || '')
  if (!clave || clave.length > 80) return json(400, { error: 'clave' })
  const nombre = textoCorto(cliente.nombre, 60)
  const email = textoCorto(cliente.email, 120)?.toLowerCase()
  const telefono = typeof cliente.telefono === 'string' ? limpiarTelefono(cliente.telefono) : ''
  const dni = typeof cliente.dni === 'string' ? dniLimpio(cliente.dni) : ''
  if (!nombre || !nombreValido(nombre)) return json(400, { error: 'nombre' })
  if (!email || !emailValido(email)) return json(400, { error: 'email' })
  if (!telefonoValido(telefono)) return json(400, { error: 'telefono' })
  if (!dniValido(dni)) return json(400, { error: 'dni' })
  const previa = await dbGet<{ pedidoId: string }>(`pedidosPorClave/${clave.replace(/[.#$/[\]]/g, '_')}`)
  if (previa?.pedidoId) {
    const ya = await dbGet<{ initPoint?: string; total?: number; token?: string }>(`pedidos/${previa.pedidoId}`)
    if (ya?.initPoint) return json(200, { pedidoId: previa.pedidoId, initPoint: ya.initPoint, total: ya.total, token: ya.token })
  }
  const [config, catalogo, promociones] = await Promise.all([
    dbGet<Config>('config'),
    dbGet<Record<string, Producto>>('catalogo'),
    dbGet<Record<string, Promo>>('promociones'),
  ])
  if (!config || !catalogo) return json(503, { error: 'catalogo' })
  const tipo = entrega.tipo === 'envio' ? 'envio' : 'retiro'
  const calle = campoEnvio(entrega.calle, 80)
  const piso = campoEnvio(entrega.piso, 20)
  const barrio = campoEnvio(entrega.barrio, 60)
  const indicaciones = campoEnvio(entrega.indicaciones, 200)
  if (calle == null || piso == null || barrio == null || indicaciones == null) return json(400, { error: 'entrega' })
  if (tipo === 'envio' && calle.length < 3) return json(400, { error: 'calle' })
  if (tipo === 'envio') {
    const zonas = Object.values(config.envio?.zonas ?? {})
    if (!zonas.some((z) => z.barrios.includes(barrio))) return json(400, { error: 'barrio' })
  }
  const cot = cotizar({
    items,
    entrega: { tipo, barrio: barrio || undefined },
    productos: Object.values(catalogo),
    promos: Object.values(promociones ?? {}),
    config,
  })
  if (cot.cambios.length || cot.errores.length || !cot.lineas.length) return json(409, { error: 'cambio', cambios: cot.cambios, errores: cot.errores })
  if (body.envioVisto != null && Number(body.envioVisto) !== cot.envio) {
    return json(409, { error: 'cambio', cambios: [{ tipo: 'precio', nombre: 'envío', antes: Number(body.envioVisto), ahora: cot.envio }] })
  }
  const token = await tokenMercadoPago()
  if (!token) return json(503, { error: 'pagos_no_disponibles' })
  const claveSegura = clave.replace(/[.#$/[\]]/g, '_')
  let pedidoId = previa?.pedidoId || ''
  if (!pedidoId) {
    const seq = await dbTx<number>('meta/secuencias/pedidos', (cur) => (Number(cur) || 0) + 1)
    const n = seq.value || 1
    pedidoId = `PB-${String(n).padStart(6, '0')}`
    const reserva = await dbTx<{ pedidoId?: string }>(`pedidosPorClave/${claveSegura}`, (cur) => {
      if (cur?.pedidoId) return cur
      return { pedidoId }
    })
    if (reserva.value?.pedidoId && reserva.value.pedidoId !== pedidoId) pedidoId = reserva.value.pedidoId
  }
  const acceso = crypto.randomUUID().replace(/-/g, '')
  const urlBase = baseUrl(event).replace(/^http:\/\//, 'https://')
  const urlVuelta = urlTienda(event)
  const preference = {
    items: [
      ...cot.lineas.map((l) => ({
        id: l.id,
        title: l.varianteNombre ? `${l.nombre} (${l.varianteNombre})` : l.nombre,
        quantity: l.cantidad,
        currency_id: 'ARS',
        unit_price: l.precio,
      })),
      ...(cot.envio > 0
        ? [{ id: 'envio', title: `Envío en ${config.negocio.ciudad || 'la ciudad'}`, quantity: 1, currency_id: 'ARS', unit_price: cot.envio }]
        : []),
    ],
    payer: {
      name: nombre,
      email,
      phone: { number: telefono },
      identification: { type: 'DNI', number: dni },
    },
    back_urls: {
      success: `${urlVuelta}/pago/exito?pedido=${pedidoId}&t=${acceso}`,
      pending: `${urlVuelta}/pago/pendiente?pedido=${pedidoId}&t=${acceso}`,
      failure: `${urlVuelta}/pago/error?pedido=${pedidoId}&t=${acceso}`,
    },
    auto_return: 'approved',
    external_reference: pedidoId,
    notification_url: `${urlBase}/api/mp-webhook`,
    binary_mode: false,
    expires: true,
    expiration_date_from: new Date().toISOString(),
    expiration_date_to: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    payment_methods: {
      excluded_payment_types: [{ id: 'ticket' }],
      installments: cuotasParaCheckout(config.pagos?.cuotas),
    },
    statement_descriptor: (config.negocio.nombre || 'PUNTOBICI').replace(/[^A-Za-z0-9]/g, '').slice(0, 13) || 'PUNTOBICI',
    metadata: { pedido_id: pedidoId },
  }
  // Token OAuth de la cuenta conectada: la preferencia es de esa cuenta y el cobro entra directo a su billetera, sin comisión de plataforma.
  const pref = await crearPreferencia(fetch, token, preference)
  if (!pref.ok) return json(502, { error: 'mp', detalle: pref.detalle })
  const initPoint = pref.initPoint
  // Cotización PedidosYa (opcional): solo se acepta un estimateId generado por cotizar-envio para esta misma dirección.
  const cotPY = tipo === 'envio' ? await cotizacionVigente((body.envioPedidosYa as { estimateId?: unknown } | undefined)?.estimateId, calle, barrio).catch(() => null) : null
  const pedido = {
    id: pedidoId,
    token: acceso,
    clave,
    creado: Date.now(),
    actualizado: Date.now(),
    estado: 'pendiente_pago',
    cliente: { nombre, email, telefono, dni },
    entrega: { tipo, calle, piso, barrio, costo: cot.envio, indicaciones },
    items: cot.lineas,
    subtotal: cot.subtotal,
    envio: cot.envio,
    total: cot.total,
    nota: textoCorto(body.nota, 500) ?? '',
    mp: { preferenceId: pref.id, initPoint },
    ...(cotPY ? { courier: { proveedor: 'pedidosya', estimateId: cotPY.estimateId, deliveryOfferId: cotPY.deliveryOfferId, costo: cotPY.costo, estado: 'cotizado' } } : {}),
    stockDescontado: false,
    historial: [{ t: Date.now(), texto: 'Pendiente de pago' }],
  }
  await dbSet(`pedidos/${pedidoId}`, pedido)
  await dbSet(`pedidosPorClave/${clave.replace(/[.#$/[\]]/g, '_')}`, { pedidoId })
  return json(200, { pedidoId, initPoint, total: cot.total, token: acceso })
}
