import admin from 'firebase-admin'
import { nodo } from '../../../shared/raiz.ts'

function databaseURL(): string {
  const url = process.env.FIREBASE_DATABASE_URL
  if (!url) throw new Error('Falta FIREBASE_DATABASE_URL')
  return url.replace(/\/$/, '')
}

function appAdmin() {
  if (admin.apps.length) return admin.app()
  const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON
  if (json) {
    try {
      const cuenta = JSON.parse(json) as { project_id?: string; client_email?: string; private_key?: string }
      if (cuenta.client_email && cuenta.private_key) {
        return admin.initializeApp({
          credential: admin.credential.cert({ projectId: cuenta.project_id || process.env.FIREBASE_PROJECT_ID, clientEmail: cuenta.client_email, privateKey: cuenta.private_key }),
          databaseURL: databaseURL(),
        })
      }
    } catch {
      return null
    }
  }
  const key = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
  const email = process.env.FIREBASE_CLIENT_EMAIL
  const projectId = process.env.FIREBASE_PROJECT_ID
  if (!email || !key || !projectId) return null
  return admin.initializeApp({
    credential: admin.credential.cert({ projectId, clientEmail: email, privateKey: key }),
    databaseURL: databaseURL(),
  })
}

function ruta(path: string) {
  return nodo(path)
}

export async function dbGet<T = unknown>(path: string): Promise<T | null> {
  const app = appAdmin()
  if (!app) throw new Error('sin-credenciales')
  const snap = await app.database().ref(ruta(path)).get()
  return (snap.val() as T) ?? null
}

export async function dbSet(path: string, value: unknown) {
  const app = appAdmin()
  if (!app) throw new Error('sin-credenciales')
  await app.database().ref(ruta(path)).set(value)
}

/**
 * Lee el nodo antes de transaccionar. La primera pasada de RTDB puede ver null
 * aunque el dato exista; en ese caso se usa el valor ya leído en vez de abortar.
 */
export async function dbTx<T>(path: string, fn: (cur: T | null) => T | undefined): Promise<{ committed: boolean; value: T | null }> {
  const app = appAdmin()
  if (!app) throw new Error('sin-credenciales')
  const ref = app.database().ref(ruta(path))
  const previo = (await ref.get()).val() as T | null
  let usoPrevio = false
  const result = await ref.transaction((cur: T | null) => {
    const base = cur == null && previo != null && !usoPrevio ? ((usoPrevio = true), previo) : cur
    const next = fn(base ?? null)
    if (next === undefined) return undefined
    return next
  })
  return { committed: result.committed, value: (result.snapshot.val() as T | null) ?? null }
}

export async function uidSiAdmin(authorization?: string): Promise<string | null> {
  const token = authorization?.replace(/^Bearer\s+/i, '')
  const app = appAdmin()
  if (!token || !app) return null
  try {
    const decodificado = await app.auth().verifyIdToken(token)
    const fijo = (process.env.FIREBASE_ADMIN_UID || '').trim()
    if (fijo && decodificado.uid !== fijo) return null
    const flag = await app.database().ref(ruta(`admins/${decodificado.uid}`)).get()
    return flag.val() === true ? decodificado.uid : null
  } catch {
    return null
  }
}
