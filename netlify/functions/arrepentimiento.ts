import { emailValido, nombreValido } from '../../shared/validar.ts'
import { dbSet, dbTx } from './_lib/db.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  const body = leerJson(event)
  if (body.empresa) return json(200, { ok: true, codigo: 'ARR-000000' })
  const nombre = String(body.nombre || '')
  const email = String(body.email || '').trim().toLowerCase()
  const pedido = String(body.pedido || '').trim()
  if (!nombreValido(nombre) || !emailValido(email) || pedido.length < 4) return json(400, { error: 'datos' })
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
