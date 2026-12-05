import { credencialesCloudinary, firmarCloudinary } from './_lib/cloudinary.ts'
import { uidSiAdmin } from './_lib/db.ts'
import { json, leerJson, type Evento } from './_lib/http.ts'

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'metodo' })
  const uid = await uidSiAdmin(event.headers?.authorization || event.headers?.Authorization)
  if (!uid) return json(401, { error: 'auth' })
  const cred = credencialesCloudinary()
  if (!cred) return json(503, { error: 'cloudinary' })
  const body = leerJson(event)
  const timestamp = Math.round(Date.now() / 1000)
  const folder = 'punto-bici'
  const pedido = typeof body.publicId === 'string' ? body.publicId.trim() : ''
  const publicId = pedido.replace(/[^a-zA-Z0-9/_-]/g, '').slice(0, 160)
  const params: Record<string, string | number> = publicId
    ? { overwrite: 'true', public_id: publicId, timestamp }
    : { folder, timestamp }
  const signature = firmarCloudinary(params, cred.secret)
  return json(200, {
    timestamp,
    signature,
    apiKey: cred.apiKey,
    cloudName: cred.cloud,
    folder: publicId ? undefined : folder,
    publicId: publicId || undefined,
    overwrite: publicId ? 'true' : undefined,
  })
}
