import { dbGet, dbSet, dbTx } from './db.ts'

/** PedidosYa Envíos API v3. Docs: https://developers.pedidosya.com/v3.json */
const BASE = 'https://courier-api.pedidosya.com'

export const pyToken = () => (process.env.PEDIDOSYA_TOKEN || '').trim()
/** Por defecto true: manda isTest:true (sin costo ni repartidor real). Pasar a "false" recién al activar. */
export const pyTest = () => (process.env.PEDIDOSYA_TEST || 'true').trim().toLowerCase() !== 'false'
const num = (v: string | undefined) => (v && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : undefined)

export function pyOrigen() {
  const e = process.env
  return {
    direccion: (e.PEDIDOSYA_ORIGEN_DIRECCION || '').trim(),
    lat: num(e.PEDIDOSYA_ORIGEN_LAT),
    lng: num(e.PEDIDOSYA_ORIGEN_LNG),
    telefono: (e.PEDIDOSYA_ORIGEN_TELEFONO || '').trim(),
  }
}
export const pyDisponible = () => Boolean(pyToken() && pyOrigen().direccion && pyOrigen().telefono)

type Res<T> = { ok: boolean; status: number; data: T }
async function py<T = any>(method: 'GET' | 'POST' | 'PUT', path: string, body?: unknown): Promise<Res<T>> {
  const r = await fetch(BASE + path, {
    method,
    headers: { Authorization: pyToken(), 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  })
  const data = (await r.json().catch(() => ({}))) as T
  return { ok: r.ok, status: r.status, data }
}

export type Destino = { calle: string; piso?: string; barrio: string; ciudad: string; nombre?: string; telefono?: string; indicaciones?: string }
export type LineaEnvio = { nombre: string; cantidad: number; precio: number }

function armar(referenceId: string, items: LineaEnvio[], d: Destino, negocio: string, email?: string) {
  const o = pyOrigen()
  return {
    referenceId,
    isTest: pyTest(),
    items: items.map((l) => ({ type: 'STANDARD', value: l.precio, description: (l.nombre || 'Producto').slice(0, 100), quantity: l.cantidad })),
    waypoints: [
      {
        type: 'PICK_UP',
        addressStreet: o.direccion,
        ...(o.lat != null && o.lng != null ? { latitude: o.lat, longitude: o.lng } : {}),
        phone: o.telefono,
        name: negocio || 'Punto Bici',
        city: d.ciudad,
        instructions: 'Retiro en el local',
      },
      {
        type: 'DROP_OFF',
        addressStreet: `${d.calle}, ${d.barrio}`,
        ...(d.piso ? { addressAdditional: d.piso } : {}),
        phone: d.telefono || o.telefono,
        name: d.nombre || 'Cliente',
        city: d.ciudad,
        instructions: d.indicaciones || '',
      },
    ],
    ...(email ? { notificationMail: email } : {}),
  }
}

export type Cotizacion = { estimateId: string; deliveryOfferId: string; costo: number; moneda: string }

/** POST /v3/shippings/estimates → elige la oferta EXPRESS (o la más barata) y la deja guardada para validarla en crear-pedido. */
export async function cotizarPedidosYa(items: LineaEnvio[], d: Destino, negocio: string): Promise<Cotizacion | null> {
  const r = await py<any>('POST', '/v3/shippings/estimates', armar('cotizacion-' + crypto.randomUUID().slice(0, 12), items, d, negocio))
  if (!r.ok) return null
  const ofertas: any[] = r.data?.deliveryOffers ?? []
  const oferta = ofertas.find((o) => o.deliveryMode === 'EXPRESS') ?? [...ofertas].sort((a, b) => (a.pricing?.total ?? 1e12) - (b.pricing?.total ?? 1e12))[0]
  if (!r.data?.estimateId || !oferta?.deliveryOfferId || typeof oferta.pricing?.total !== 'number') return null
  const c: Cotizacion = { estimateId: String(r.data.estimateId), deliveryOfferId: String(oferta.deliveryOfferId), costo: oferta.pricing.total, moneda: oferta.pricing.currency || 'ARS' }
  await dbSet(`meta/cotizacionesEnvio/${c.estimateId.replace(/[.#$/[\]]/g, '_')}`, { ...c, calle: d.calle, barrio: d.barrio, t: Date.now() })
  return c
}

/** Valida que el estimateId que manda el cliente lo generó este servidor para la misma dirección. No confía en montos del cliente. */
export async function cotizacionVigente(estimateId: unknown, calle: string, barrio: string): Promise<Cotizacion | null> {
  if (typeof estimateId !== 'string' || !estimateId || estimateId.length > 100) return null
  const c = await dbGet<Cotizacion & { calle: string; barrio: string }>(`meta/cotizacionesEnvio/${estimateId.replace(/[.#$/[\]]/g, '_')}`)
  if (!c || c.calle !== calle || c.barrio !== barrio) return null
  return { estimateId: c.estimateId, deliveryOfferId: c.deliveryOfferId, costo: c.costo, moneda: c.moneda }
}

type Courier = { proveedor?: string; estimateId?: string; deliveryOfferId?: string; costo?: number; shippingId?: string; estado?: string; trackingUrl?: string; creadoEn?: number; creando?: boolean; error?: string }
type PedidoEnvio = {
  id: string
  entrega?: { tipo?: string; calle?: string; piso?: string; barrio?: string; indicaciones?: string }
  cliente?: { nombre?: string; email?: string; telefono?: string }
  items?: { nombre: string; cantidad: number; precio: number }[]
  courier?: Courier
  historial?: { t: number; texto: string }[]
}

/**
 * Crea el envío de un pedido pagado con entrega a domicilio. Idempotente (claim en courier.creando / shippingId).
 * Nunca lanza: un error acá no debe romper el webhook de Mercado Pago ni el pago. Sin token no hace nada.
 */
export async function crearEnvioPedidosYa(pedidoId: string, ciudad: string, negocio: string): Promise<void> {
  if (!pyDisponible()) return
  let tomado = false
  try {
    const claim = await dbTx<PedidoEnvio>(`pedidos/${pedidoId}`, (cur) => {
      if (!cur || cur.entrega?.tipo !== 'envio' || cur.courier?.shippingId || cur.courier?.creando) return undefined
      return { ...cur, courier: { ...(cur.courier ?? {}), proveedor: 'pedidosya', creando: true } }
    })
    if (!claim.committed || !claim.value) return
    tomado = true
    const p = claim.value
    const c = p.courier ?? {}
    let r: Res<any> | null = null
    if (c.estimateId && c.deliveryOfferId) {
      r = await py('POST', `/v3/shippings/estimates/${encodeURIComponent(c.estimateId)}/confirm`, { deliveryOfferId: c.deliveryOfferId })
    }
    if (!r || !r.ok) {
      // Sin cotización previa o vencida: se crea directo con los datos del pedido.
      const e = p.entrega ?? {}
      r = await py('POST', '/v3/shippings', armar(p.id, p.items ?? [], { calle: e.calle || '', piso: e.piso, barrio: e.barrio || '', ciudad, nombre: p.cliente?.nombre, telefono: p.cliente?.telefono, indicaciones: e.indicaciones }, negocio, p.cliente?.email))
    }
    if (!r.ok || !r.data?.shippingId) throw new Error('pedidosya_' + r.status)
    const nuevo: Courier = {
      ...c,
      proveedor: 'pedidosya',
      shippingId: String(r.data.shippingId),
      estado: String(r.data.status || 'CONFIRMED'),
      trackingUrl: r.data.shareLocationUrl ? String(r.data.shareLocationUrl) : undefined,
      creadoEn: Date.now(),
      creando: false,
      error: undefined,
    }
    await dbTx<PedidoEnvio>(`pedidos/${pedidoId}`, (cur) => (cur ? { ...cur, courier: nuevo, historial: [...(cur.historial ?? []), { t: Date.now(), texto: 'Envío PedidosYa creado' }] } : undefined))
  } catch (e) {
    if (!tomado) return
    const msg = e instanceof Error ? e.message.slice(0, 80) : 'error'
    await dbTx<PedidoEnvio>(`pedidos/${pedidoId}`, (cur) => (cur ? { ...cur, courier: { ...(cur.courier ?? {}), creando: false, error: msg }, historial: [...(cur.historial ?? []), { t: Date.now(), texto: 'Envío PedidosYa falló: ' + msg }] } : undefined)).catch(() => undefined)
  }
}

/** Actualiza estado (y link) desde el webhook SHIPPING_STATUS. */
export async function actualizarEstadoEnvio(pedidoId: string, shippingId: string, estado: string, trackingUrl?: string) {
  await dbTx<PedidoEnvio>(`pedidos/${pedidoId}`, (cur) => {
    if (!cur?.courier || (cur.courier.shippingId && cur.courier.shippingId !== shippingId)) return undefined
    return {
      ...cur,
      courier: { ...cur.courier, estado, ...(trackingUrl ? { trackingUrl } : {}) },
      historial: [...(cur.historial ?? []), { t: Date.now(), texto: 'Envío PedidosYa: ' + estado }],
    }
  })
}
