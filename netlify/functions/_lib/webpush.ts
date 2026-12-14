/**
 * Web Push sin librerías: cifrado aes128gcm (RFC 8291) y firma VAPID ES256 (RFC 8292) con WebCrypto.
 * Claves: VAPID_PUBLIC_KEY (var, punto P-256 sin comprimir en base64url) y VAPID_PRIVATE_KEY (secret, "d" en base64url).
 */
export type Suscripcion = { endpoint: string; keys: { p256dh: string; auth: string } }
export type ResultadoPush = { ok: boolean; status: number; borrar: boolean }

const enc = new TextEncoder()
const b64u = (b: ArrayBuffer | Uint8Array) => {
  const u = b instanceof Uint8Array ? b : new Uint8Array(b)
  let s = ''
  for (const c of u) s += String.fromCharCode(c)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const deB64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0))
const unir = (...partes: Uint8Array[]): Uint8Array<ArrayBuffer> => {
  const out = new Uint8Array(partes.reduce((a, p) => a + p.length, 0))
  let i = 0
  for (const p of partes) (out.set(p, i), (i += p.length))
  return out
}

async function hkdf(salt: BufferSource, ikm: BufferSource, info: BufferSource, bytes: number) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits'])
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, bytes * 8))
}

let claveVapid: CryptoKey | null = null
async function firmarVapid(aud: string, pub: string, priv: string, sub: string): Promise<string> {
  if (!claveVapid) {
    const p = deB64u(pub)
    claveVapid = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: b64u(p.slice(1, 33)), y: b64u(p.slice(33, 65)), d: priv, ext: true }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  }
  const datos = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))) + '.' + b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub })))
  const firma = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, claveVapid, enc.encode(datos))
  return datos + '.' + b64u(firma)
}

/** Cifra el mensaje para la suscripción (un solo registro, rs 4096). */
async function cifrar(sus: Suscripcion, texto: string): Promise<Uint8Array<ArrayBuffer>> {
  const uaPub = deB64u(sus.keys.p256dh)
  const auth = deB64u(sus.keys.auth)
  const efimera = (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])) as CryptoKeyPair
  const asPub = new Uint8Array((await crypto.subtle.exportKey('raw', efimera.publicKey)) as ArrayBuffer)
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, [])
  const compartido = await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey } as EcdhKeyDeriveParams, efimera.privateKey, 256)
  const ikm = await hkdf(auth, compartido, unir(enc.encode('WebPush: info\0'), uaPub, asPub), 32)
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16)
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12)
  const clave = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt'])
  const cifrado = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, clave, unir(enc.encode(texto), new Uint8Array([2]))))
  const cabecera = new Uint8Array(21)
  cabecera.set(salt, 0)
  new DataView(cabecera.buffer).setUint32(16, 4096)
  cabecera[20] = asPub.length
  return unir(cabecera, asPub, cifrado)
}

/** Envía un push. borrar = true cuando el servicio dice que la suscripción ya no existe (404/410). */
export async function enviarPush(sus: Suscripcion, datos: { titulo: string; cuerpo: string; url?: string; tag?: string }): Promise<ResultadoPush> {
  const pub = (process.env.VAPID_PUBLIC_KEY || '').trim()
  const priv = (process.env.VAPID_PRIVATE_KEY || '').trim()
  if (!pub || !priv || !sus?.endpoint || !sus.keys?.p256dh || !sus.keys?.auth) return { ok: false, status: 0, borrar: false }
  try {
    const u = new URL(sus.endpoint)
    if (u.protocol !== 'https:') return { ok: false, status: 0, borrar: true }
    const jwt = await firmarVapid(u.origin, pub, priv, process.env.VAPID_SUBJECT || 'mailto:' + (process.env.BREVO_SENDER_EMAIL || 'puntobicioficial@gmail.com'))
    const cuerpo = await cifrar(sus, JSON.stringify(datos))
    const res = await fetch(sus.endpoint, {
      method: 'POST',
      headers: { TTL: '86400', Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: 'vapid t=' + jwt + ', k=' + pub },
      body: cuerpo,
    })
    if (!res.ok) console.error('push-error', res.status, (await res.text().catch(() => '')).slice(0, 160))
    return { ok: res.ok, status: res.status, borrar: res.status === 404 || res.status === 410 }
  } catch (e) {
    console.error('push-error', String(e))
    return { ok: false, status: 0, borrar: false }
  }
}
