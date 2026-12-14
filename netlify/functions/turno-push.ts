import { dbGet, dbSet } from './_lib/db.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'
import { ipDe, limitarAccion } from './_lib/limite.ts'

/** Guarda la suscripción Web Push del cliente en su turno. Pide la clave que devolvió solicitar-turno. */
export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  if (!(await limitarAccion(ipDe(event.headers), 'turno-push', 10))) return json(429, { error: 'limite' })
  const body = leerJson(event)
  const id = String(body.id || '')
  const clave = String(body.clave || '')
  const sus = (body.suscripcion || {}) as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } }
  const endpoint = String(sus.endpoint || '')
  const p256dh = String(sus.keys?.p256dh || '')
  const auth = String(sus.keys?.auth || '')
  if (!/^T-\d{6}$/.test(id) || !/^[a-f0-9]{32}$/.test(clave) || !/^https:\/\/[^\s]{10,800}$/.test(endpoint) || !/^[A-Za-z0-9_-]{80,100}$/.test(p256dh) || !/^[A-Za-z0-9_-]{16,30}$/.test(auth)) {
    return json(400, { error: 'datos' })
  }
  const actual = await dbGet<string>('turnos/' + id + '/clave')
  if (!actual || actual !== clave) return json(404, { error: 'no' })
  await dbSet('turnos/' + id + '/push', { endpoint, keys: { p256dh, auth }, creado: Date.now() })
  return json(200, { ok: true })
}
