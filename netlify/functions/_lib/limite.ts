import { createHash } from 'node:crypto'
import { dbTx } from './db.ts'

const golpes = new Map<string, number[]>()

export function ipDe(headers: Record<string, string | undefined> | undefined): string {
  const crudo = headers?.['cf-connecting-ip'] || headers?.['x-nf-client-connection-ip'] || headers?.['x-forwarded-for'] || '0'
  return crudo.split(',')[0].trim()
}

export function limitar(clave: string, max: number, ventanaMs: number, ahora = Date.now()): boolean {
  const lista = (golpes.get(clave) ?? []).filter((t) => ahora - t < ventanaMs)
  if (lista.length >= max) {
    golpes.set(clave, lista)
    return false
  }
  lista.push(ahora)
  golpes.set(clave, lista)
  return true
}

export async function limitarAccion(ip: string, accion: string, max = 20, ventanaMs = 60 * 60 * 1000): Promise<boolean> {
  const hash = createHash('sha256').update(`${accion}:${ip}`).digest('hex').slice(0, 24)
  const ventana = Math.floor(Date.now() / ventanaMs)
  try {
    const tx = await dbTx<number>(`meta/rate/${hash}/${ventana}`, (cur) => {
      const n = Number(cur) || 0
      if (n >= max) return undefined
      return n + 1
    })
    return tx.committed
  } catch {
    return limitarIp(ip, accion, max, ventanaMs)
  }
}

export function limitarIp(ip: string, accion: string, max = 20, ventanaMs = 60 * 60 * 1000): boolean {
  const hash = createHash('sha256').update(`${accion}:${ip}`).digest('hex').slice(0, 24)
  return limitar(hash, max, ventanaMs)
}

export function esBot(userAgent: string | undefined): boolean {
  return /bot|crawler|spider|preview|facebookexternalhit|whatsapp/i.test(userAgent || '')
}

/** Si no hay secreto, el control queda apagado y alcanza el límite por IP. */
export async function turnstileOk(token: unknown, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET
  if (!secret) return true
  if (typeof token !== 'string' || token.length < 10 || token.length > 2048) return false
  const body = new URLSearchParams({ secret, response: token, remoteip: ip })
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body })
  const data = (await res.json().catch(() => ({}))) as { success?: boolean }
  return data.success === true
}
