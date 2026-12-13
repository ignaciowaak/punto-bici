import type { ConexionMp } from '../../../shared/mp-oauth.ts'
import { dbGet, dbSet } from './db.ts'
import { cuentaMp, type NodoConexion } from './mp-cuenta.ts'

export type { NodoConexion } from './mp-cuenta.ts'

/** Tokens cifrados: mpConexion (reglas: nadie los lee ni escribe desde el navegador). */
const RUTA_PRIVADA = 'mpConexion'
/** Estado público sin secretos, para que la tienda sepa si Mercado Pago está activo. */
const RUTA_PUBLICA = 'config/mercadopago'

export function cuenta() {
  return cuentaMp({
    leer: () => dbGet<NodoConexion>(RUTA_PRIVADA),
    escribir: (nodo) => dbSet(RUTA_PRIVADA, nodo),
    publicar: (estado) => dbSet(RUTA_PUBLICA, estado),
    fetch: (...a) => fetch(...a),
    env: {
      MP_CLIENT_ID: process.env.MP_CLIENT_ID,
      MP_CLIENT_SECRET: process.env.MP_CLIENT_SECRET,
      MP_REDIRECT_URI: process.env.MP_REDIRECT_URI,
      MP_TOKEN_ENC_KEY: process.env.MP_TOKEN_ENC_KEY,
    },
  })
}

export async function leerConexion(): Promise<NodoConexion | null> {
  return dbGet<NodoConexion>(RUTA_PRIVADA)
}

/**
 * Token para cobrar. Primero la cuenta conectada por OAuth (se renueva sola si venció
 * o vence en menos de un día); MP_ACCESS_TOKEN queda solo como respaldo manual.
 */
export async function tokenMercadoPago(): Promise<string | null> {
  let token: string | null = null
  try {
    token = await cuenta().tokenParaCobrar()
  } catch {
    token = null
  }
  return token || process.env.MP_ACCESS_TOKEN?.trim() || null
}

export async function guardarTokens(datos: ConexionMp) {
  await cuenta().guardar(datos)
}

export function conexionAbierta(nodo: NodoConexion | null): ConexionMp | null {
  return cuenta().abrir(nodo)
}
