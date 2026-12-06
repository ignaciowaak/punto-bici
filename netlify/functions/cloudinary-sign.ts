import { credencialesCloudinary, firmarCloudinary } from './_lib/cloudinary.ts'
import { uidSiAdmin } from './_lib/db.ts'
import { conCors, opciones, rechazarOrigen } from './_lib/cors.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'

export const handler = async (event: Evento) => {
  const pre = opciones(event)
  if (pre) return pre
  const origen = rechazarOrigen(event)
  if (origen) return origen
  if (event.httpMethod !== 'POST') return conCors(event, json(405, { error: 'metodo' }))
  const uid = await uidSiAdmin(event.headers?.authorization || event.headers?.Authorization)
  if (!uid) return conCors(event, json(401, { error: 'auth' }))
  const cred = credencialesCloudinary()
  if (!cred) return conCors(event, json(503, { error: 'cloudinary' }))
  const body = leerJson(event)
  const timestamp = Math.round(Date.now() / 1000)
  const folder = 'punto-bici'
  const pedido = typeof body.publicId === 'string' ? body.publicId.trim() : ''
  let publicId = pedido.replace(/[^a-zA-Z0-9/_-]/g, '').replace(/^\/+/, '').slice(0, 160)
  if (publicId && !publicId.startsWith('punto-bici/')) publicId = `punto-bici/${publicId}`
  if (publicId.includes('..')) return conCors(event, json(400, { error: 'publicId' }))
  const params: Record<string, string | number> = publicId
    ? { allowed_formats: 'jpg,png,webp', overwrite: 'true', public_id: publicId, timestamp }
    : { allowed_formats: 'jpg,png,webp', folder, timestamp }
  const signature = firmarCloudinary(params, cred.secret)
  return conCors(event, json(200, {
    timestamp,
    signature,
    apiKey: cred.apiKey,
    cloudName: cred.cloud,
    folder: publicId ? undefined : folder,
    publicId: publicId || undefined,
    overwrite: publicId ? 'true' : undefined,
  }))
}
