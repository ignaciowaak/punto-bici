import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it, beforeEach, afterEach } from 'node:test'
import { cifrar, crearState, estadoPublicoMp, guardarConexion, renovarAntesDeCobrar, urlAutorizacion, type ConexionMp, type EstadoPublicoMp } from '../shared/mp-oauth.ts'
import { crearPreferencia, cuentaMp, MP_PREFERENCIAS_URL, MP_TOKEN_URL, type NodoConexion } from '../netlify/functions/_lib/mp-cuenta.ts'
import { corsTienda, mismoSitio, opcionesTienda, urlVueltaAdmin } from '../netlify/functions/_lib/cors.ts'

const CLAVE = 'clave-de-prueba-de-32-bytes-para-tests-ok'
const AHORA = Date.parse('2026-12-13T15:00:00Z')
const DIA = 24 * 60 * 60 * 1000
const ENV = { MP_CLIENT_ID: '1234567890', MP_CLIENT_SECRET: 'secreto-de-prueba', MP_REDIRECT_URI: 'https://punto-bici.netlify.app/api/mp-oauth-callback', MP_TOKEN_ENC_KEY: CLAVE }

type Llamada = { url: string; init: RequestInit }

function respuesta(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

function armar(opts: { nodo?: NodoConexion | null; respuestas?: Response[]; env?: Partial<typeof ENV> } = {}) {
  let nodo: NodoConexion | null = opts.nodo ?? null
  const publicados: EstadoPublicoMp[] = []
  const llamadas: Llamada[] = []
  const cola = [...(opts.respuestas ?? [])]
  const f = (async (url: string | URL | Request, init: RequestInit = {}) => {
    llamadas.push({ url: String(url), init })
    const r = cola.shift()
    if (!r) throw new Error('sin respuesta')
    return r
  }) as typeof fetch
  const c = cuentaMp({
    leer: async () => nodo,
    escribir: async (n) => { nodo = n },
    publicar: async (e) => { publicados.push(e) },
    fetch: f,
    ahora: () => AHORA,
    env: { ...ENV, ...(opts.env ?? {}) },
  })
  return { c, llamadas, publicados, nodo: () => nodo }
}

function conexion(extra: Partial<ConexionMp> = {}): ConexionMp {
  return { access_token: 'APP_USR-viejo', refresh_token: 'TG-refresh-viejo', public_key: 'APP_USR-pk-1', user_id: 99, vence: AHORA + 100 * DIA, conectadoEn: AHORA - DIA, ...extra }
}

describe('URL de autorización OAuth (authorization_code + PKCE)', () => {
  it('apunta a auth.mercadopago.com con code, state y S256, sin secretos', () => {
    const s = crearState(AHORA)
    const url = new URL(urlAutorizacion({ clientId: ENV.MP_CLIENT_ID, redirectUri: ENV.MP_REDIRECT_URI, state: s.state, challenge: s.challenge }))
    assert.equal(url.origin + url.pathname, 'https://auth.mercadopago.com/authorization')
    assert.equal(url.searchParams.get('response_type'), 'code')
    assert.equal(url.searchParams.get('client_id'), ENV.MP_CLIENT_ID)
    assert.equal(url.searchParams.get('platform_id'), 'mp')
    assert.equal(url.searchParams.get('redirect_uri'), ENV.MP_REDIRECT_URI)
    assert.equal(url.searchParams.get('state'), s.state)
    assert.equal(url.searchParams.get('code_challenge'), s.challenge)
    assert.equal(url.searchParams.get('code_challenge_method'), 'S256')
    assert.ok(s.state.length >= 20)
    assert.equal(url.toString().includes(ENV.MP_CLIENT_SECRET), false)
    assert.equal(url.toString().includes(s.verifier), false)
  })
})

describe('intercambio del code', () => {
  it('manda grant_type=authorization_code con client_secret, redirect_uri y code_verifier', async () => {
    const { c, llamadas, publicados, nodo } = armar({
      respuestas: [respuesta(200, { access_token: 'APP_USR-nuevo', refresh_token: 'TG-r1', public_key: 'APP_USR-pk-9', user_id: 77, expires_in: 15552000, live_mode: true })],
    })
    const r = await c.intercambiarCodigo('TG-code', 'verifier-xyz')
    assert.equal(r.ok, true)
    assert.equal(llamadas[0].url, MP_TOKEN_URL)
    const body = JSON.parse(String(llamadas[0].init.body))
    assert.deepEqual(body, { grant_type: 'authorization_code', client_id: ENV.MP_CLIENT_ID, client_secret: ENV.MP_CLIENT_SECRET, code: 'TG-code', redirect_uri: ENV.MP_REDIRECT_URI, code_verifier: 'verifier-xyz' })
    if (!r.ok) return
    assert.equal(r.datos.vence, AHORA + 15552000 * 1000)
    assert.equal(r.datos.conectadoEn, AHORA)
    await c.guardar(r.datos)
    const guardado = JSON.stringify(nodo())
    assert.equal(guardado.includes('APP_USR-nuevo'), false, 'el access_token se guarda cifrado')
    assert.equal(guardado.includes('TG-r1'), false, 'el refresh_token se guarda cifrado')
    assert.equal(c.abrir(nodo())?.access_token, 'APP_USR-nuevo')
    assert.deepEqual(publicados.at(-1), { oauthConectado: true, publicKey: 'APP_USR-pk-9', liveMode: true, conectadoEn: AHORA, actualizado: AHORA })
    assert.equal(JSON.stringify(publicados).includes('TG-r1'), false)
    assert.equal(JSON.stringify(publicados).includes('APP_USR-nuevo'), false)
  })

  it('sin configuración o si Mercado Pago rechaza, no guarda nada', async () => {
    const sinSecreto = armar({ env: { MP_CLIENT_SECRET: '' } })
    assert.deepEqual(await sinSecreto.c.intercambiarCodigo('c', 'v'), { ok: false, motivo: 'config' })
    assert.equal(sinSecreto.llamadas.length, 0)
    const rechazo = armar({ respuestas: [respuesta(400, { error: 'invalid_grant' })] })
    assert.deepEqual(await rechazo.c.intercambiarCodigo('c', 'v'), { ok: false, motivo: 'token' })
    assert.equal(rechazo.nodo(), null)
  })
})

describe('renovación automática al cobrar', () => {
  it('si el token vence en menos de un día lo renueva con refresh_token y guarda el nuevo', async () => {
    const nodo = { blob: guardarConexion(conexion({ vence: AHORA + 3 * 60 * 60 * 1000 }), CLAVE) }
    const { c, llamadas, nodo: leer } = armar({ nodo, respuestas: [respuesta(200, { access_token: 'APP_USR-renovado', refresh_token: 'TG-refresh-nuevo', expires_in: 15552000 })] })
    assert.equal(await c.tokenParaCobrar(), 'APP_USR-renovado')
    const body = JSON.parse(String(llamadas[0].init.body))
    assert.deepEqual(body, { grant_type: 'refresh_token', client_id: ENV.MP_CLIENT_ID, client_secret: ENV.MP_CLIENT_SECRET, refresh_token: 'TG-refresh-viejo' })
    assert.equal(c.abrir(leer())?.refresh_token, 'TG-refresh-nuevo')
  })

  it('un token vencido también se renueva sin pedir login', async () => {
    const nodo = { blob: guardarConexion(conexion({ vence: AHORA - DIA }), CLAVE) }
    const { c } = armar({ nodo, respuestas: [respuesta(200, { access_token: 'APP_USR-otra-vez', refresh_token: 'TG-2', expires_in: 3600 })] })
    assert.equal(await c.tokenParaCobrar(), 'APP_USR-otra-vez')
  })

  it('con el token vigente no llama a Mercado Pago', async () => {
    const { c, llamadas } = armar({ nodo: { blob: guardarConexion(conexion(), CLAVE) } })
    assert.equal(await c.tokenParaCobrar(), 'APP_USR-viejo')
    assert.equal(llamadas.length, 0)
    assert.equal(renovarAntesDeCobrar(AHORA + 2 * DIA, AHORA), false)
    assert.equal(renovarAntesDeCobrar(AHORA + DIA / 2, AHORA), true)
  })

  it('si la renovación falla y el token ya venció, no cobra y pide reconectar', async () => {
    const nodo = { blob: guardarConexion(conexion({ vence: AHORA - 1000 }), CLAVE) }
    const { c, nodo: leer, publicados } = armar({ nodo, respuestas: [respuesta(400, { error: 'invalid_grant' })] })
    assert.equal(await c.tokenParaCobrar(), null)
    assert.equal(leer()?.necesitaReconectar, true)
    assert.equal(publicados.at(-1)?.oauthConectado, false)
  })

  it('si la renovación falla pero el token sigue vigente unas horas, se sigue cobrando', async () => {
    const nodo = { blob: guardarConexion(conexion({ vence: AHORA + 60 * 60 * 1000 }), CLAVE) }
    const { c } = armar({ nodo, respuestas: [respuesta(503, {})] })
    assert.equal(await c.tokenParaCobrar(), 'APP_USR-viejo')
  })

  it('sin cuenta conectada no hay token', async () => {
    const { c } = armar()
    assert.equal(await c.tokenParaCobrar(), null)
  })
})

describe('desconexión', () => {
  it('borra los tokens y publica oauthConectado=false', async () => {
    const { c, nodo, publicados } = armar({ nodo: { blob: guardarConexion(conexion(), CLAVE) } })
    await c.desconectar()
    assert.equal(nodo(), null)
    assert.deepEqual(publicados.at(-1), { oauthConectado: false, publicKey: '', liveMode: false, conectadoEn: 0, actualizado: AHORA })
  })
})

describe('preferencia de pago con la cuenta conectada', () => {
  it('usa el access_token OAuth como Bearer y no cobra comisión de plataforma', async () => {
    const nodo = { blob: guardarConexion(conexion({ access_token: 'APP_USR-de-ignacio' }), CLAVE) }
    const { c, llamadas } = armar({ nodo, respuestas: [respuesta(201, { id: 'pref-1', init_point: 'https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=pref-1', sandbox_init_point: 'https://sandbox.mercadopago.com.ar/x' })] })
    const token = await c.tokenParaCobrar()
    assert.ok(token)
    const f = (async (url: string | URL | Request, init: RequestInit = {}) => {
      llamadas.push({ url: String(url), init })
      return respuesta(201, { id: 'pref-1', init_point: 'https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=pref-1', sandbox_init_point: 'https://sandbox.mercadopago.com.ar/x' })
    }) as typeof fetch
    const r = await crearPreferencia(f, token!, { items: [{ title: 'Seña', quantity: 1, unit_price: 1000, currency_id: 'ARS' }], marketplace_fee: 10, application_fee: 5 })
    assert.equal(r.ok, true)
    if (!r.ok) return
    assert.equal(r.id, 'pref-1')
    assert.match(r.initPoint, /^https:\/\/www\.mercadopago\.com\.ar\//)
    const ultima = llamadas.at(-1)!
    assert.equal(ultima.url, MP_PREFERENCIAS_URL)
    assert.equal((ultima.init.headers as Record<string, string>).Authorization, 'Bearer APP_USR-de-ignacio')
    const body = JSON.parse(String(ultima.init.body))
    assert.equal('marketplace_fee' in body, false)
    assert.equal('application_fee' in body, false)
  })

  it('con credenciales de prueba devuelve el sandbox_init_point', async () => {
    const f = (async () => respuesta(201, { id: 'p', init_point: 'https://prod', sandbox_init_point: 'https://sandbox' })) as typeof fetch
    const r = await crearPreferencia(f, 'TEST-123', { items: [] })
    assert.equal(r.ok && r.initPoint, 'https://sandbox')
    const mal = await crearPreferencia((async () => respuesta(400, { message: 'invalid' })) as typeof fetch, 'APP_USR-1', {})
    assert.deepEqual(mal, { ok: false, detalle: 'invalid' })
  })
})

describe('estado público sin secretos', () => {
  it('solo publica public_key válida y nunca tokens', () => {
    const e = estadoPublicoMp(conexion({ public_key: 'APP_USR-abc-123' }), AHORA)
    assert.deepEqual(Object.keys(e).sort(), ['actualizado', 'conectadoEn', 'liveMode', 'oauthConectado', 'publicKey'])
    assert.equal(e.publicKey, 'APP_USR-abc-123')
    assert.equal(estadoPublicoMp(conexion({ public_key: 'raro<script>' }), AHORA).publicKey, '')
    assert.equal(estadoPublicoMp(conexion({ vence: AHORA - 1 }), AHORA).oauthConectado, false)
  })
})

describe('CORS para la tienda en GitHub Pages', () => {
  const previos: Record<string, string | undefined> = {}
  const claves = ['ALLOWED_ORIGINS', 'CONTEXT', 'URL', 'DEPLOY_PRIME_URL', 'DEPLOY_URL', 'ADMIN_ORIGIN', 'ADMIN_URL']
  beforeEach(() => { for (const k of claves) { previos[k] = process.env[k]; delete process.env[k] } })
  afterEach(() => { for (const k of claves) { if (previos[k] == null) delete process.env[k]; else process.env[k] = previos[k] } })

  it('acepta ignaciowaak.github.io y localhost fuera de producción; rechaza otros', () => {
    const host = 'punto-bici.netlify.app'
    assert.equal(mismoSitio({ headers: { origin: 'https://ignaciowaak.github.io', host } }), true)
    assert.equal(mismoSitio({ headers: { origin: 'http://localhost:5173', host } }), true)
    assert.equal(mismoSitio({ headers: { origin: 'https://evil.test', host } }), false)
    process.env.CONTEXT = 'production'
    assert.equal(mismoSitio({ headers: { origin: 'http://localhost:5173', host } }), false)
    process.env.ALLOWED_ORIGINS = 'https://tienda.puntobici.com.ar/, https://otra.example'
    assert.equal(mismoSitio({ headers: { origin: 'https://tienda.puntobici.com.ar', host } }), true)
    assert.equal(mismoSitio({ headers: { origin: 'https://ignaciowaak.github.io', host } }), false)
  })

  it('el preflight devuelve Access-Control-Allow-Origin solo al origen permitido', () => {
    const ok = opcionesTienda({ httpMethod: 'OPTIONS', headers: { origin: 'https://ignaciowaak.github.io', host: 'punto-bici.netlify.app' } })
    assert.equal(ok?.statusCode, 204)
    assert.equal((ok?.headers as Record<string, string> | undefined)?.['Access-Control-Allow-Origin'], 'https://ignaciowaak.github.io')
    const no = opcionesTienda({ httpMethod: 'OPTIONS', headers: { origin: 'https://evil.test', host: 'punto-bici.netlify.app' } })
    assert.equal(no?.statusCode, 403)
    assert.deepEqual(corsTienda({ headers: { origin: 'https://evil.test' } }), {})
  })

  it('la vuelta del OAuth va a ADMIN_URL (con ruta) o a ADMIN_ORIGIN', () => {
    assert.equal(urlVueltaAdmin(), '')
    process.env.ADMIN_ORIGIN = 'https://ignaciowaak.github.io'
    assert.equal(urlVueltaAdmin(), 'https://ignaciowaak.github.io/')
    process.env.ADMIN_URL = 'https://ignaciowaak.github.io/punto-bici/admin/'
    assert.equal(urlVueltaAdmin(), 'https://ignaciowaak.github.io/punto-bici/admin/')
  })
})

describe('endpoints protegidos sin credenciales de admin', () => {
  const previos: Record<string, string | undefined> = {}
  const claves = ['ADMIN_ORIGIN', 'FIREBASE_CLIENT_EMAIL', 'FIREBASE_PRIVATE_KEY', 'FIREBASE_SERVICE_ACCOUNT_JSON', 'MP_CLIENT_ID', 'MP_REDIRECT_URI']
  beforeEach(() => { for (const k of claves) { previos[k] = process.env[k]; delete process.env[k] } process.env.ADMIN_ORIGIN = 'https://ignaciowaak.github.io' })
  afterEach(() => { for (const k of claves) { if (previos[k] == null) delete process.env[k]; else process.env[k] = previos[k] } })

  it('conectar, estado y desconectar responden 401 sin Firebase ID token de admin y 403 desde otro origen', async () => {
    const [{ handler: start }, { handler: conexionH }, { handler: desconectar }] = await Promise.all([
      import('../netlify/functions/mp-oauth-start.ts'),
      import('../netlify/functions/mp-conexion.ts'),
      import('../netlify/functions/mp-desconectar.ts'),
    ])
    const origin = 'https://ignaciowaak.github.io'
    assert.equal((await start({ httpMethod: 'POST', headers: { origin } })).statusCode, 401)
    assert.equal((await start({ httpMethod: 'POST', headers: { origin, authorization: 'Bearer falso' } })).statusCode, 401)
    assert.equal((await conexionH({ httpMethod: 'GET', headers: { origin } })).statusCode, 401)
    assert.equal((await desconectar({ httpMethod: 'POST', headers: { origin, authorization: 'Bearer falso' } })).statusCode, 401)
    assert.equal((await desconectar({ httpMethod: 'POST', headers: { origin: 'https://evil.test' } })).statusCode, 403)
    const pre = await desconectar({ httpMethod: 'OPTIONS', headers: { origin } })
    assert.equal(pre.statusCode, 204)
    assert.equal((pre.headers as Record<string, string> | undefined)?.['Access-Control-Allow-Origin'], origin)
  })

  it('el callback sin state válido vuelve al panel con error y no llama a Mercado Pago', async () => {
    process.env.ADMIN_URL = 'https://ignaciowaak.github.io/punto-bici/admin/'
    try {
      const { handler } = await import('../netlify/functions/mp-oauth-callback.ts')
      const r = await handler({ httpMethod: 'GET', queryStringParameters: { code: 'x', state: 'corto' } })
      assert.equal(r.statusCode, 302)
      assert.equal(r.headers.Location, 'https://ignaciowaak.github.io/punto-bici/admin/?mp=error&motivo=state')
      const cancel = await handler({ httpMethod: 'GET', queryStringParameters: { error: 'access_denied' } })
      assert.match(String(cancel.headers.Location), /motivo=cancelado/)
    } finally {
      delete process.env.ADMIN_URL
    }
  })
})

describe('reglas de Realtime Database', () => {
  const reglas = JSON.parse(readFileSync('database.rules.json', 'utf8')).rules
  it('los tokens OAuth y los states quedan fuera del alcance del navegador', () => {
    assert.equal(reglas.mpConexion['.read'], false)
    assert.equal(reglas.mpConexion['.write'], false)
    assert.equal(reglas.oauthMp['.read'], false)
    assert.equal(reglas.oauthMp['.write'], false)
  })
  it('config/mercadopago es público pero solo acepta campos no sensibles', () => {
    const mp = reglas.config.mercadopago
    assert.ok(mp)
    assert.equal(mp.$otro['.validate'], false)
    assert.deepEqual(Object.keys(mp).filter((k) => !k.startsWith('.') && !k.startsWith('$')).sort(), ['actualizado', 'conectadoEn', 'liveMode', 'oauthConectado', 'publicKey'])
    assert.equal(JSON.stringify(mp).includes('access_token'), false)
    assert.equal(JSON.stringify(mp).includes('refresh_token'), false)
  })
})

describe('panel y tienda', () => {
  const admin = readFileSync('admin/main.ts', 'utf8')
  const tienda = readFileSync('src/tienda.ts', 'utf8')
  it('el panel tiene Conectar con Mercado Pago y Desconectar, y nunca toca tokens', () => {
    assert.match(admin, /'Conectar con Mercado Pago'/)
    assert.match(admin, /\['Desconectar'\]/)
    assert.match(admin, /\/api\/mp-oauth-start/)
    assert.match(admin, /\/api\/mp-desconectar/)
    assert.match(admin, /mercadopago\.com\.ar\/ayuda\/26873/)
    assert.match(admin, /esUrlAutorizacionMp/)
    assert.equal(/access_token|refresh_token|client_secret/.test(admin), false)
  })
  it('el checkout crea la preferencia en el backend y cae a WhatsApp si no hay pagos', () => {
    assert.match(tienda, /\/api\/pagos-disponibles/)
    assert.match(tienda, /\/api\/crear-pedido/)
    assert.match(tienda, /location\.href = data\.initPoint/)
    assert.match(tienda, /Reservar por WhatsApp/)
    assert.match(tienda, /catch \{\s*\/\/ Sin conexión con el servidor de pagos/)
    assert.equal(/access_token|client_secret/.test(tienda), false)
  })
  it('crear-pedido usa el token de la cuenta conectada y el endpoint de preferencias', () => {
    const fn = readFileSync('netlify/functions/crear-pedido.ts', 'utf8')
    assert.match(fn, /tokenMercadoPago\(\)/)
    assert.match(fn, /crearPreferencia\(fetch, token, preference\)/)
    assert.equal(/application_fee|marketplace_fee/.test(fn), false)
  })
  it('ningún secreto queda en el repo ni en variables VITE_', () => {
    const env = readFileSync('.env.example', 'utf8')
    for (const linea of env.split('\n')) {
      if (/^(MP_CLIENT_SECRET|MP_ACCESS_TOKEN|MP_TOKEN_ENC_KEY|FIREBASE_PRIVATE_KEY|FIREBASE_SERVICE_ACCOUNT_JSON)=/.test(linea)) assert.match(linea, /=$/)
    }
    assert.equal(/VITE_MP_|VITE_.*SECRET/.test(env), false)
  })
})

void cifrar
