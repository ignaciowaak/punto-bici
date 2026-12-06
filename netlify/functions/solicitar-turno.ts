import { limpiarTelefono, nombreValido, telefonoValido } from '../../shared/validar.ts'
import { dbSet, dbTx } from './_lib/db.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'
import { ipDe, limitarAccion, turnstileOk } from './_lib/limite.ts'

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  const ip = ipDe(event.headers)
  if (!(await limitarAccion(ip, 'turno', 8))) return json(429, { error: 'limite' })
  const body = leerJson(event)
  if (body.empresa) return json(200, { ok: true, id: 'T-000000' })
  if (!(await turnstileOk(body.turnstile, ip))) return json(400, { error: 'verificacion' })
  const nombre = String(body.nombre || '')
  const tel = limpiarTelefono(String(body.telefono || ''))
  if (!nombreValido(nombre) || !telefonoValido(tel) || !body.servicio || !body.bici || !body.dia || !body.franja) {
    return json(400, { error: 'datos' })
  }
  const seq = await dbTx<number>('meta/secuencias/turnos', (cur) => (Number(cur) || 0) + 1)
  const id = `T-${String(seq.value || 1).padStart(6, '0')}`
  await dbSet(`turnos/${id}`, {
    id,
    creado: Date.now(),
    estado: 'nuevo',
    servicio: String(body.servicio).slice(0, 40),
    bici: String(body.bici).slice(0, 40),
    dia: String(body.dia).slice(0, 12),
    franja: String(body.franja).slice(0, 20),
    comentario: String(body.comentario || '').slice(0, 300),
    nombre: nombre.trim(),
    telefono: tel,
  })
  return json(200, { ok: true, id })
}
