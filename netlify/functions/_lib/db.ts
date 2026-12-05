import admin from 'firebase-admin'

const DBURL = process.env.FIREBASE_DATABASE_URL || 'https://the-pic-c437e-default-rtdb.firebaseio.com'

function appAdmin() {
  if (admin.apps.length) return admin.app()
  const key = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
  if (!process.env.FIREBASE_CLIENT_EMAIL || !key) return null
  return admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID || 'the-pic-c437e',
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: key,
    }),
    databaseURL: DBURL,
  })
}

export function tieneAdmin() {
  return Boolean(appAdmin())
}

export async function dbGet<T = unknown>(path: string): Promise<T | null> {
  const app = appAdmin()
  if (app) {
    const snap = await app.database().ref(path).get()
    return (snap.val() as T) ?? null
  }
  const res = await fetch(`${DBURL}/${path}.json`)
  if (!res.ok) throw new Error('lectura')
  return (await res.json()) as T | null
}

export async function dbSet(path: string, value: unknown) {
  const app = appAdmin()
  if (app) {
    await app.database().ref(path).set(value)
    return
  }
  if (process.env.PB_ALLOW_OPEN_DB !== '1') throw new Error('sin-credenciales')
  const res = await fetch(`${DBURL}/${path}.json`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(value),
  })
  if (!res.ok) throw new Error('escritura')
}

export async function dbTx<T>(path: string, fn: (cur: T | null) => T | undefined): Promise<{ committed: boolean; value: T | null }> {
  const app = appAdmin()
  if (app) {
    const result = await app.database().ref(path).transaction((cur: T | null) => {
      const next = fn(cur ?? null)
      return next as T
    })
    return { committed: result.committed, value: result.snapshot.val() as T | null }
  }
  if (process.env.PB_ALLOW_OPEN_DB !== '1') throw new Error('sin-credenciales')
  const url = `${DBURL}/${path}.json`
  for (let i = 0; i < 5; i++) {
    const res = await fetch(url, { headers: { 'X-Firebase-ETag': 'true' } })
    const etag = res.headers.get('etag') || ''
    const cur = (await res.json()) as T | null
    const next = fn(cur)
    if (next === undefined) return { committed: false, value: cur }
    const put = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'if-match': etag },
      body: JSON.stringify(next),
    })
    if (put.status === 412) continue
    if (!put.ok) throw new Error('tx')
    return { committed: true, value: next }
  }
  throw new Error('tx')
}

const API = process.env.FIREBASE_WEB_API_KEY || 'AIzaSyA_USvfSXAqZf7hQhJCon0WulnrrINB7cI'

export async function uidSiAdmin(authorization?: string): Promise<string | null> {
  const token = authorization?.replace(/^Bearer\s+/i, '')
  if (!token) return null
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${API}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken: token }),
  })
  if (!res.ok) return null
  const data = (await res.json()) as { users?: { localId?: string }[] }
  const uid = data.users?.[0]?.localId
  if (!uid) return null
  const flag = await fetch(`${DBURL}/admins/${uid}.json?auth=${encodeURIComponent(token)}`)
  if (!flag.ok) return null
  return (await flag.json()) === true ? uid : null
}
