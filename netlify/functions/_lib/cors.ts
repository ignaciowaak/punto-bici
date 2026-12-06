import { json, type Evento } from './http.ts'

function origen(event: Evento): string {
  return (event.headers?.origin || event.headers?.Origin || '').replace(/\/$/, '')
}

export function origenPermitido(event: Evento): string {
  const pedido = origen(event)
  if (!pedido) return ''
  const lista = [process.env.ADMIN_ORIGIN, process.env.URL].filter((v): v is string => Boolean(v)).map((v) => v.replace(/\/$/, ''))
  return lista.includes(pedido) ? pedido : ''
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
