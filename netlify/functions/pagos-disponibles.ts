import { checkoutHabilitado } from '../../shared/mp-oauth.ts'
import { json, type Evento } from './_lib/http.ts'
import { tokenMercadoPago } from './_lib/mp.ts'

export const handler = async (event: Evento) => {
  if (event.httpMethod !== 'GET') return json(405, { error: 'metodo' })
  const token = await tokenMercadoPago()
  return json(200, { disponible: checkoutHabilitado(token) })
}
