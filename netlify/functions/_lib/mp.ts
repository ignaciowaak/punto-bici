import { abrirConexion, guardarConexion, tokenEfectivo, type ConexionMp } from '../../../shared/mp-oauth.ts'
import { dbGet, dbSet } from './db.ts'

export type NodoConexion = { blob?: string; necesitaReconectar?: boolean; alertaRenovacion?: string | null; actualizado?: number }

export async function leerConexion(): Promise<NodoConexion | null> {
  return dbGet<NodoConexion>('mpConexion')
}

export async function tokenMercadoPago(ahora = Date.now()): Promise<string | null> {
  let nodo: NodoConexion | null = null
  try {
    nodo = await leerConexion()
  } catch {
    nodo = null
  }
  return tokenEfectivo({
    cifrado: nodo?.blob,
    reconectar: nodo?.necesitaReconectar,
    clave: process.env.MP_TOKEN_ENC_KEY,
    env: process.env.MP_ACCESS_TOKEN,
    ahora,
  })
}

export async function guardarTokens(datos: ConexionMp) {
  const clave = process.env.MP_TOKEN_ENC_KEY
  if (!clave) throw new Error('sin-clave')
  await dbSet('mpConexion', {
    blob: guardarConexion(datos, clave),
    necesitaReconectar: false,
    alertaRenovacion: null,
    actualizado: Date.now(),
  })
}

export function conexionAbierta(nodo: NodoConexion | null): ConexionMp | null {
  if (!nodo?.blob || !process.env.MP_TOKEN_ENC_KEY) return null
  return abrirConexion(nodo.blob, process.env.MP_TOKEN_ENC_KEY)
}
