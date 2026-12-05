import { createHash } from 'node:crypto'

export type CredencialesCloudinary = { cloud: string; apiKey: string; secret: string }

export function credencialesCloudinary(): CredencialesCloudinary | null {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME || ''
  const apiKey = process.env.CLOUDINARY_API_KEY || ''
  const secret = process.env.CLOUDINARY_API_SECRET || ''
  if (!cloud || !apiKey || !secret) return null
  return { cloud, apiKey, secret }
}

/** Firma de Cloudinary: parámetros ordenados, sin el secreto en el resultado. */
export function firmarCloudinary(params: Record<string, string | number>, secret: string): string {
  const base = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&')
  return createHash('sha1').update(base + secret).digest('hex')
}

export async function destruirImagen(publicId: string): Promise<{ ok: boolean; result: string }> {
  const cred = credencialesCloudinary()
  if (!cred) throw new Error('cloudinary')
  const timestamp = Math.round(Date.now() / 1000)
  const signature = firmarCloudinary({ public_id: publicId, timestamp }, cred.secret)
  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: cred.apiKey,
    signature,
  })
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cred.cloud}/image/destroy`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
  const data = (await res.json().catch(() => ({}))) as { result?: string }
  if (!res.ok) throw new Error(data.result || 'cloudinary')
  return { ok: data.result === 'ok' || data.result === 'not found', result: data.result || '' }
}
