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

function origenDe(url: string): string {
  try {
    return new URL(url).origin
  } catch {
    return ''
  }
}

/** El panel solo acepta ADMIN_ORIGIN (en GitHub Pages: https://ignaciowaak.github.io). */
export function origenPermitido(event: Evento): string {
  const pedido = origen(event)
  if (!pedido) return ''
  const admin = (process.env.ADMIN_ORIGIN || '').replace(/\/$/, '')
  return admin && pedido === admin ? admin : ''
}

/** Adónde vuelve el navegador después de autorizar en Mercado Pago. ADMIN_URL puede llevar ruta (/punto-bici/admin/). */
export function urlVueltaAdmin(): string {
  const url = (process.env.ADMIN_URL || '').trim()
  if (url && /^https?:\/\//.test(url)) return url
  const admin = (process.env.ADMIN_ORIGIN || '').replace(/\/$/, '')
  return admin ? admin + '/' : ''
}

const TIENDA_POR_DEFECTO = ['https://ignaciowaak.github.io']
const LOCALES = ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:8888', 'http://127.0.0.1:8888']

/**
 * Orígenes que pueden llamar a las funciones públicas de la tienda desde otro sitio
 * (la tienda en GitHub Pages llama a las funciones en Netlify). ALLOWED_ORIGINS, separados por coma.
 * Localhost solo fuera de producción.
 */
export function origenesTienda(): string[] {
  const env = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => origenDe(s.trim())).filter(Boolean)
  const base = env.length ? env : TIENDA_POR_DEFECTO
  const locales = process.env.CONTEXT === 'production' ? [] : LOCALES
  return [...new Set([...base, ...locales])]
}

/** La tienda acepta el mismo host de la petición, URL, los dominios de deploy y ALLOWED_ORIGINS. */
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
  return origenesTienda().includes(pedido)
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

/** CORS de las funciones públicas de la tienda. Sin credenciales: no hay cookies. */
export function corsTienda(event: Evento): Record<string, string> {
  const pedido = origen(event)
  if (!pedido || !mismoSitio(event)) return {}
  return {
    'Access-Control-Allow-Origin': pedido,
    Vary: 'Origin',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Max-Age': '600',
  }
}

export function conCorsTienda(event: Evento, res: { statusCode: number; headers?: Record<string, string>; body: string }) {
  return { ...res, headers: { ...(res.headers ?? {}), ...corsTienda(event) } }
}

export function opcionesTienda(event: Evento) {
  if (event.httpMethod !== 'OPTIONS') return null
  if (!mismoSitio(event)) return json(403, { error: 'origen' })
  return { statusCode: 204, headers: { ...corsTienda(event), 'Cache-Control': 'no-store' }, body: '' }
}
