/**
 * Reemplazo mínimo de firebase-admin para Cloudflare Workers (solo lo que usa netlify/functions/_lib/db.ts):
 * Realtime Database por REST (token OAuth2 de la service account, firmado con Web Crypto)
 * y verifyIdToken contra las claves JWK públicas de Firebase. Mismas rutas de RTDB, mismo formato.
 */
type Cuenta = { projectId?: string; clientEmail: string; privateKey: string }
type App = { cuenta: Cuenta; databaseURL: string; database: () => Database; auth: () => { verifyIdToken: (t: string) => Promise<{ uid: string }> } }

const apps: App[] = []
const b64u = (b: ArrayBuffer | string) => {
  const bin = typeof b === 'string' ? b : String.fromCharCode(...new Uint8Array(b))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const deB64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

let tokenCache: { token: string; exp: number } | null = null
async function accessToken(c: Cuenta): Promise<string> {
  const ahora = Math.floor(Date.now() / 1000)
  if (tokenCache && tokenCache.exp - 60 > ahora) return tokenCache.token
  const claims = { iss: c.clientEmail, scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email', aud: 'https://oauth2.googleapis.com/token', iat: ahora, exp: ahora + 3600 }
  const datos = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64u(JSON.stringify(claims))
  const pem = c.privateKey.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')
  const key = await crypto.subtle.importKey('pkcs8', deB64u(pem), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'])
  const firma = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(datos))
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: datos + '.' + b64u(firma) }).toString(),
  })
  const j = (await res.json()) as { access_token?: string; expires_in?: number }
  if (!res.ok || !j.access_token) throw new Error('token-service-account')
  tokenCache = { token: j.access_token, exp: ahora + (j.expires_in || 3600) }
  return j.access_token
}

type Snap = { val: () => unknown }
class Ref {
  constructor(private app: App, private path: string) {}
  private url() {
    return `${this.app.databaseURL}/${this.path.split('/').map(encodeURIComponent).join('/')}.json`
  }
  private async headers(extra: Record<string, string> = {}) {
    return { Authorization: `Bearer ${await accessToken(this.app.cuenta)}`, ...extra }
  }
  async get(): Promise<Snap> {
    const res = await fetch(this.url(), { headers: await this.headers() })
    if (!res.ok) throw new Error(`rtdb-get-${res.status}`)
    const v = await res.json()
    return { val: () => v }
  }
  async set(value: unknown) {
    const res = await fetch(this.url(), { method: value == null ? 'DELETE' : 'PUT', headers: await this.headers({ 'Content-Type': 'application/json' }), body: value == null ? undefined : JSON.stringify(value) })
    if (!res.ok) throw new Error(`rtdb-set-${res.status}`)
  }
  /** Transacción optimista con ETag (If-Match), igual que el SDK. */
  async transaction(fn: (cur: unknown) => unknown): Promise<{ committed: boolean; snapshot: Snap }> {
    for (let i = 0; i < 5; i++) {
      const res = await fetch(this.url(), { headers: await this.headers({ 'X-Firebase-ETag': 'true' }) })
      if (!res.ok) throw new Error(`rtdb-get-${res.status}`)
      const etag = res.headers.get('ETag') || 'null_etag'
      const cur = await res.json()
      const next = fn(cur ?? null)
      if (next === undefined) return { committed: false, snapshot: { val: () => cur } }
      const put = await fetch(this.url(), { method: 'PUT', headers: await this.headers({ 'Content-Type': 'application/json', 'if-match': etag }), body: JSON.stringify(next) })
      if (put.ok) return { committed: true, snapshot: { val: () => next } }
      if (put.status !== 412) throw new Error(`rtdb-tx-${put.status}`)
    }
    throw new Error('rtdb-tx-conflicto')
  }
}
class Database {
  constructor(private app: App) {}
  ref(path: string) {
    return new Ref(this.app, path)
  }
}

let jwks: { exp: number; keys: (JsonWebKey & { kid?: string })[] } | null = null
async function verifyIdToken(app: App, token: string): Promise<{ uid: string }> {
  const [h, p, s] = token.split('.')
  if (!h || !p || !s) throw new Error('token')
  const head = JSON.parse(new TextDecoder().decode(deB64u(h))) as { kid?: string; alg?: string }
  const payload = JSON.parse(new TextDecoder().decode(deB64u(p))) as { aud?: string; iss?: string; sub?: string; exp?: number }
  if (head.alg !== 'RS256') throw new Error('alg')
  if (!jwks || jwks.exp < Date.now()) {
    const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
    jwks = { exp: Date.now() + 3600_000, keys: ((await r.json()) as { keys: (JsonWebKey & { kid?: string })[] }).keys }
  }
  const jwk = jwks.keys.find((k) => k.kid === head.kid)
  if (!jwk) throw new Error('kid')
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify'])
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, deB64u(s), new TextEncoder().encode(h + '.' + p))
  const projectId = app.cuenta.projectId
  if (!ok || !projectId || payload.aud !== projectId || payload.iss !== `https://securetoken.google.com/${projectId}` || !payload.sub || !payload.exp || payload.exp * 1000 < Date.now()) throw new Error('token-invalido')
  return { uid: payload.sub }
}

const admin = {
  apps,
  app: () => apps[0],
  credential: { cert: (c: Cuenta) => c },
  initializeApp(o: { credential: Cuenta; databaseURL: string }): App {
    const app: App = {
      cuenta: o.credential,
      databaseURL: o.databaseURL,
      database: () => new Database(app),
      auth: () => ({ verifyIdToken: (t: string) => verifyIdToken(app, t) }),
    }
    apps.push(app)
    return app
  },
}
export default admin
