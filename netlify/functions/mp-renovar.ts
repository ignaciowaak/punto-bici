import { debeRenovar } from '../../shared/mp-oauth.ts'
import { json, type Evento } from './_lib/http.ts'
import { conexionAbierta, cuenta, leerConexion } from './_lib/mp.ts'

function esCron(event: Evento): boolean {
  const marca = event.headers?.['x-nf-event'] || event.headers?.['X-Nf-Event'] || ''
  if (marca.toLowerCase() === 'schedule') return true
  if (!event.body) return false
  try {
    const body = JSON.parse(event.body) as { next_run?: unknown }
    return typeof body.next_run === 'string'
  } catch {
    return false
  }
}

/** Una vez por día. netlify.toml declara el cron. No se expone en /api. Al cobrar también se renueva si hace falta. */
export const handler = async (event: Evento) => {
  if (!esCron(event)) return json(404, { error: 'no' })
  if (!process.env.MP_CLIENT_ID || !process.env.MP_CLIENT_SECRET || !process.env.MP_TOKEN_ENC_KEY) return json(200, { ok: true, omitido: true })
  const datos = conexionAbierta(await leerConexion())
  if (!datos) return json(200, { ok: true, vacio: true })
  if (!debeRenovar(datos.vence, Date.now())) return json(200, { ok: true, vigente: true })
  const r = await cuenta().renovar()
  if (r === 'renovado') return json(200, { ok: true, renovado: true })
  if (r === 'reintentar') return json(200, { ok: true, reintento: true })
  if (r === 'reconectar') return json(200, { reconectar: true })
  return json(200, { ok: true, [r]: true })
}
