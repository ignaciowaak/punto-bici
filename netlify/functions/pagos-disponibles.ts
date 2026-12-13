import { checkoutHabilitado } from '../../shared/mp-oauth.ts'
import { json, type Evento } from './_lib/http.ts'
import { tokenMercadoPago } from './_lib/mp.ts'
import { conCorsTienda, opcionesTienda, rechazarOrigenTienda } from './_lib/cors.ts'

export const handler = async (event: Evento) => {
  const pre = opcionesTienda(event)
  if (pre) return pre
  const rechazo = rechazarOrigenTienda(event)
  if (rechazo) return rechazo
  if (event.httpMethod !== 'GET') return conCorsTienda(event, json(405, { error: 'metodo' }))
  const token = await tokenMercadoPago()
  return conCorsTienda(event, json(200, { disponible: checkoutHabilitado(token) }))
}
