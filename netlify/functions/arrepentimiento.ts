import { emailValido, nombreValido } from '../../shared/validar.ts'
import { dbGet, dbSet, dbTx } from './_lib/db.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'
import { ipDe, limitarAccion, turnstileOk } from './_lib/limite.ts'

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  const ip = ipDe(event.headers)
  if (!(await limitarAccion(ip, 'arrepentimiento', 6))) return json(429, { error: 'limite' })
  const body = leerJson(event)
  if (body.empresa) return json(200, { ok: true, codigo: 'ARR-000000' })
  if (!(await turnstileOk(body.turnstile, ip))) return json(400, { error: 'verificacion' })
  const nombre = String(body.nombre || '')
  const email = String(body.email || '').trim().toLowerCase()
  const pedido = String(body.pedido || '').trim()
  if (!nombreValido(nombre) || !emailValido(email) || !/^PB-\d{6}$/.test(pedido)) return json(400, { error: 'datos' })
  const existente = await dbGet<{ cliente?: { email?: string } }>(`pedidos/${pedido}`)
  if (!existente || (existente.cliente?.email || '').toLowerCase() !== email) return json(404, { error: 'no' })
  const seq = await dbTx<number>('meta/secuencias/arrepentimientos', (cur) => (Number(cur) || 0) + 1)
  const codigo = `ARR-${String(seq.value || 1).padStart(6, '0')}`
  await dbSet(`arrepentimientos/${codigo}`, {
    codigo,
    creado: Date.now(),
    estado: 'nuevo',
    pedido,
    nombre: nombre.trim(),
    email,
    productos: String(body.productos || '').slice(0, 500),
  })
  return json(200, { ok: true, codigo })
}
