export type Evento = {
  httpMethod?: string
  headers?: Record<string, string | undefined>
  body?: string | null
  queryStringParameters?: Record<string, string | undefined> | null
  rawUrl?: string
}

export function json(status: number, body: unknown, extra: Record<string, string> = {}) {
  return {
    statusCode: status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra },
    body: JSON.stringify(body),
  }
}

export function leerJson(event: Evento): Record<string, unknown> {
  if (!event.body) return {}
  try {
    return JSON.parse(event.body) as Record<string, unknown>
  } catch {
    return {}
  }
}

export function baseUrl(event: Evento): string {
  if (process.env.URL) return process.env.URL.replace(/\/$/, '')
  const host = event.headers?.host || event.headers?.Host
  const proto = event.headers?.['x-forwarded-proto'] || 'http'
  return host ? `${proto}://${host}` : 'http://localhost:8888'
}
