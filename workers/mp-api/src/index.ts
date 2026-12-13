import { handler as oauthStart } from '../../../netlify/functions/mp-oauth-start.ts'
import { handler as oauthCallback } from '../../../netlify/functions/mp-oauth-callback.ts'
import { handler as desconectar } from '../../../netlify/functions/mp-desconectar.ts'
import { handler as h_mp_conexion } from '../../../netlify/functions/mp-conexion.ts'
import { handler as h_mp_renovar } from '../../../netlify/functions/mp-renovar.ts'
import { handler as h_crear_pedido } from '../../../netlify/functions/crear-pedido.ts'
import { handler as h_mp_webhook } from '../../../netlify/functions/mp-webhook.ts'
import { handler as h_estado_pedido } from '../../../netlify/functions/estado-pedido.ts'
import { handler as h_pagos_disponibles } from '../../../netlify/functions/pagos-disponibles.ts'
import type { Evento } from '../../../netlify/functions/_lib/http.ts'

type Env = Record<string, string | undefined>
type Res = { statusCode: number; headers?: Record<string, string>; body: string }
type Handler = (event: Evento) => Promise<Res>

/** Con nodejs_compat (compatibility_date >= 2025-04-01) process.env se llena con vars y secrets del Worker. */
const RUTAS: Record<string, Handler> = {
  '/api/mp-oauth-start': oauthStart as Handler,
  '/api/mp-oauth-callback': oauthCallback as Handler,
  '/api/mp-desconectar': desconectar as Handler,
  '/.netlify/functions/mp-oauth-start': oauthStart as Handler,
  '/.netlify/functions/mp-oauth-callback': oauthCallback as Handler,
  '/.netlify/functions/mp-desconectar': desconectar as Handler,
  '/api/mp-conexion': h_mp_conexion as Handler,
  '/.netlify/functions/mp-conexion': h_mp_conexion as Handler,
  '/api/mp-renovar': h_mp_renovar as Handler,
  '/.netlify/functions/mp-renovar': h_mp_renovar as Handler,
  '/api/crear-pedido': h_crear_pedido as Handler,
  '/.netlify/functions/crear-pedido': h_crear_pedido as Handler,
  '/api/mp-webhook': h_mp_webhook as Handler,
  '/.netlify/functions/mp-webhook': h_mp_webhook as Handler,
  '/api/estado-pedido': h_estado_pedido as Handler,
  '/.netlify/functions/estado-pedido': h_estado_pedido as Handler,
  '/api/pagos-disponibles': h_pagos_disponibles as Handler,
  '/.netlify/functions/pagos-disponibles': h_pagos_disponibles as Handler,
}

async function aEvento(request: Request): Promise<Evento> {
  const url = new URL(request.url)
  const headers: Record<string, string> = {}
  request.headers.forEach((v, k) => (headers[k.toLowerCase()] = v))
  const hayBody = request.method !== 'GET' && request.method !== 'HEAD'
  return {
    httpMethod: request.method,
    headers,
    body: hayBody ? await request.text() : null,
    queryStringParameters: Object.fromEntries(url.searchParams),
    rawUrl: request.url,
  }
}

export default {
  async fetch(request: Request, _env: Env): Promise<Response> {
    const handler = RUTAS[new URL(request.url).pathname.replace(/\/$/, '')]
    if (!handler) return new Response(JSON.stringify({ error: 'no_encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } })
    const r = await handler(await aEvento(request))
    const sinCuerpo = r.statusCode === 204 || r.statusCode === 304 || (r.statusCode >= 300 && r.statusCode < 400 && !r.body)
    return new Response(sinCuerpo ? null : r.body, { status: r.statusCode, headers: r.headers })
  },
}
