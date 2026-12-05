import { cotizar } from '../../shared/pedido.ts'
import type { Config, Producto, Promo } from '../../shared/tipos.ts'
import { dbGet, dbSet, dbTx } from './_lib/db.ts'
import { baseUrl, json, leerJson, type Evento } from './_lib/http.ts'

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  const body = leerJson(event)
  const items = Array.isArray(body.items) ? body.items : []
  const cliente = (body.cliente ?? {}) as { nombre?: string; email?: string; telefono?: string }
  const entrega = (body.entrega ?? {}) as { tipo?: string; calle?: string; piso?: string; barrio?: string; indicaciones?: string }
  const clave = String(body.clave || '')
  if (!clave || clave.length > 80) return json(400, { error: 'clave' })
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
  const cot = cotizar({
    items: items.map((it) => {
      const row = it as { id?: string; variante?: string; cantidad?: number; precioVisto?: number }
      return { id: String(row.id || ''), variante: row.variante ? String(row.variante) : undefined, cantidad: Number(row.cantidad), precioVisto: row.precioVisto == null ? undefined : Number(row.precioVisto) }
    }),
    entrega: { tipo, barrio: entrega.barrio ? String(entrega.barrio) : undefined },
    productos: Object.values(catalogo),
    promos: Object.values(promociones ?? {}),
    config,
  })
  if (cot.cambios.length || cot.errores.length || !cot.lineas.length) return json(409, { error: 'cambio', cambios: cot.cambios, errores: cot.errores })
  if (body.envioVisto != null && Number(body.envioVisto) !== cot.envio) {
    return json(409, { error: 'cambio', cambios: [{ tipo: 'precio', nombre: 'envío', antes: Number(body.envioVisto), ahora: cot.envio }] })
  }
  const token = process.env.MP_ACCESS_TOKEN
  if (!token) return json(503, { error: 'mp_no_configurado' })
  const seq = await dbTx<number>('meta/secuencias/pedidos', (cur) => (Number(cur) || 0) + 1)
  const n = seq.value || 1
  const pedidoId = `PB-${String(n).padStart(6, '0')}`
  const acceso = crypto.randomUUID().replace(/-/g, '')
  const origen = baseUrl(event)
  const preference = {
    items: [
      ...cot.lineas.map((l) => ({
        id: l.id,
        title: l.varianteNombre ? `${l.nombre} (${l.varianteNombre})` : l.nombre,
        quantity: l.cantidad,
        currency_id: 'ARS',
        unit_price: l.precio,
      })),
      ...(cot.envio > 0 ? [{ id: 'envio', title: 'Envío en Mar del Plata', quantity: 1, currency_id: 'ARS', unit_price: cot.envio }] : []),
    ],
    payer: { name: cliente.nombre, email: cliente.email, phone: { number: cliente.telefono } },
    back_urls: {
      success: `${origen}/pago/exito?pedido=${pedidoId}&t=${acceso}`,
      pending: `${origen}/pago/pendiente?pedido=${pedidoId}&t=${acceso}`,
      failure: `${origen}/pago/error?pedido=${pedidoId}&t=${acceso}`,
    },
    auto_return: 'approved',
    external_reference: pedidoId,
    notification_url: `${origen}/api/mp-webhook`,
    binary_mode: false,
    expires: true,
    expiration_date_from: new Date().toISOString(),
    expiration_date_to: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    payment_methods: { excluded_payment_types: [{ id: 'ticket' }], installments: 12 },
    statement_descriptor: 'PUNTOBICI',
    metadata: { pedido_id: pedidoId },
  }
  const mp = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(preference),
  })
  const pref = (await mp.json()) as { id?: string; init_point?: string; sandbox_init_point?: string; message?: string }
  if (!mp.ok || !pref.id) return json(502, { error: 'mp', detalle: pref.message || 'preferencia' })
  const initPoint = token.startsWith('TEST-') ? pref.sandbox_init_point || pref.init_point : pref.init_point
  const pedido = {
    id: pedidoId,
    token: acceso,
    clave,
    creado: Date.now(),
    actualizado: Date.now(),
    estado: 'pendiente_pago',
    cliente: { nombre: cliente.nombre, email: String(cliente.email || '').toLowerCase(), telefono: cliente.telefono },
    entrega: { tipo, calle: entrega.calle || '', piso: entrega.piso || '', barrio: entrega.barrio || '', costo: cot.envio, indicaciones: entrega.indicaciones || '' },
    items: cot.lineas,
    subtotal: cot.subtotal,
    envio: cot.envio,
    total: cot.total,
    nota: String(body.nota || '').slice(0, 500),
    mp: { preferenceId: pref.id, initPoint },
    stockDescontado: false,
    historial: [{ t: Date.now(), texto: 'Pendiente de pago' }],
  }
  await dbSet(`pedidos/${pedidoId}`, pedido)
  await dbSet(`pedidosPorClave/${clave.replace(/[.#$/[\]]/g, '_')}`, { pedidoId })
  return json(200, { pedidoId, initPoint, total: cot.total, token: acceso })
}
