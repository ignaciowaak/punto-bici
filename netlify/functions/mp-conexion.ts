import { uidSiAdmin } from './_lib/db.ts'
import { conCors, opciones, rechazarOrigen } from './_lib/cors.ts'
import { json, type Evento } from './_lib/http.ts'
import { conexionAbierta, leerConexion } from './_lib/mp.ts'

export const handler = async (event: Evento) => {
  const pre = opciones(event)
  if (pre) return pre
  const origen = rechazarOrigen(event)
  if (origen) return origen
  if (event.httpMethod !== 'GET') return conCors(event, json(405, { error: 'metodo' }))
  const uid = await uidSiAdmin(event.headers?.authorization || event.headers?.Authorization)
  if (!uid) return conCors(event, json(401, { error: 'auth' }))
  const nodo = await leerConexion()
  const datos = conexionAbierta(nodo)
  if (!datos) {
    return conCors(event, json(200, { conectado: false, reconectar: Boolean(nodo?.necesitaReconectar) }))
  }
  let nickname = datos.nickname || ''
  let email = datos.email || ''
  let userId = datos.user_id
  if (!nodo?.necesitaReconectar && datos.vence > Date.now()) {
    const perfil = await fetch('https://api.mercadopago.com/users/me', { headers: { Authorization: `Bearer ${datos.access_token}` } })
    if (perfil.ok) {
      const me = (await perfil.json().catch(() => ({}))) as { id?: string | number; nickname?: string; email?: string }
      nickname = String(me.nickname || nickname).slice(0, 80)
      email = String(me.email || email).slice(0, 120)
      userId = me.id ?? userId
    }
  }
  return conCors(event, json(200, {
    conectado: !nodo?.necesitaReconectar && datos.vence > Date.now(),
    reconectar: Boolean(nodo?.necesitaReconectar) || datos.vence <= Date.now(),
    userId: userId == null ? '' : String(userId),
    nickname,
    email,
    vence: datos.vence,
    conectadoEn: datos.conectadoEn || 0,
    liveMode: datos.live_mode ?? !String(datos.public_key || '').startsWith('TEST-'),
    alerta: nodo?.alertaRenovacion || '',
  }))
}
