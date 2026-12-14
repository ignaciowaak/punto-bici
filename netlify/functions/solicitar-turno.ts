import { emailValido, limpiarTelefono, nombreValido, telefonoValido } from '../../shared/validar.ts'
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
  const apellido = String(body.apellido || '')
  const marca = String(body.marca || '').trim().slice(0, 40)
  const tel = limpiarTelefono(String(body.telefono || ''))
  const email = String(body.email || '').trim().toLowerCase().slice(0, 120)
  if (!nombreValido(nombre) || !nombreValido(apellido) || marca.length < 2 || !telefonoValido(tel) || !emailValido(email) || !body.servicio || !body.bici || !body.dia || !body.franja) {
    return json(400, { error: 'datos' })
  }
  const seq = await dbTx<number>('meta/secuencias/turnos', (cur) => (Number(cur) || 0) + 1)
  const clave = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('')
  const id = `T-${String(seq.value || 1).padStart(6, '0')}`
  await dbSet(`turnos/${id}`, {
    id,
    creado: Date.now(),
    estado: 'pendiente',
    servicio: String(body.servicio).slice(0, 40),
    bici: String(body.bici).slice(0, 40),
    dia: String(body.dia).slice(0, 12),
    franja: String(body.franja).slice(0, 20),
    comentario: String(body.comentario || '').slice(0, 300),
    nombre: nombre.trim(),
    apellido: apellido.trim(),
    marca,
    telefono: tel,
    email,
    clave,
  })
  return json(200, { ok: true, id, clave })
}
