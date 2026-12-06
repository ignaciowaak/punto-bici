import { json, type Evento } from './http.ts'

function origen(event: Evento): string {
  return (event.headers?.origin || event.headers?.Origin || '').replace(/\/$/, '')
}

function hostDe(url: string): string {
  try {
    return new URL(url).host
  } catch {
    return ''
  }
}

/** El panel solo acepta ADMIN_ORIGIN. */
export function origenPermitido(event: Evento): string {
  const pedido = origen(event)
  if (!pedido) return ''
  const admin = (process.env.ADMIN_ORIGIN || '').replace(/\/$/, '')
  return admin && pedido === admin ? admin : ''
}

/** La tienda acepta el mismo host de la petición, URL y los dominios de deploy. */
export function mismoSitio(event: Evento): boolean {
  const pedido = origen(event)
  if (!pedido) return true
  const host = hostDe(pedido)
  if (!host) return false
  const propio = (event.headers?.host || event.headers?.Host || '').split(',')[0].trim()
  if (propio && host === propio) return true
  for (const clave of ['URL', 'DEPLOY_PRIME_URL', 'DEPLOY_URL']) {
    const valor = process.env[clave]
    if (valor && hostDe(valor) === host) return true
  }
  return false
}

export function corsHeaders(event: Evento): Record<string, string> {
  const ok = origenPermitido(event)
  if (!ok) return {}
  return {
    'Access-Control-Allow-Origin': ok,
    Vary: 'Origin',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  }
}

export function conCors(event: Evento, res: { statusCode: number; headers?: Record<string, string>; body: string }) {
  return { ...res, headers: { ...(res.headers ?? {}), ...corsHeaders(event) } }
}

/** Preflight del panel. Si hay Origin y no está permitido, no abre la puerta. */
export function opciones(event: Evento) {
  if (event.httpMethod !== 'OPTIONS') return null
  if (origen(event) && !origenPermitido(event)) return json(403, { error: 'origen' })
  return { statusCode: 204, headers: { ...corsHeaders(event), 'Cache-Control': 'no-store' }, body: '' }
}

export function rechazarOrigen(event: Evento) {
  if (origen(event) && !origenPermitido(event)) return json(403, { error: 'origen' })
  return null
}

export function rechazarOrigenTienda(event: Evento) {
  if (!mismoSitio(event)) return json(403, { error: 'origen' })
  return null
}
