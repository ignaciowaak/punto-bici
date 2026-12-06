import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { describe, it } from 'node:test'
import { readFileSync } from 'node:fs'
import {
  aplicarRenovacion,
  challengeS256,
  checkoutHabilitado,
  clasificarFalloRenovacion,
  cifrar,
  estadoBotonPago,
  crearState,
  debeRenovar,
  descifrar,
  evaluarState,
  tokenEfectivo,
  urlAutorizacion,
} from '../shared/mp-oauth.ts'

describe('oauth de Mercado Pago', () => {
  const clave = 'clave-de-prueba-punto-bici'
  const ahora = Date.parse('2026-06-01T12:00:00Z')

  it('el state vence a los 10 minutos y no se reutiliza', () => {
    const creado = crearState(ahora)
    assert.equal(creado.exp - ahora, 10 * 60 * 1000)
    const guardado = { verifier: creado.verifier, exp: creado.exp, usado: false }
    assert.equal(evaluarState(guardado, ahora + 9 * 60 * 1000), 'ok')
    assert.equal(evaluarState(guardado, creado.exp), 'vencido')
    assert.equal(evaluarState({ ...guardado, usado: true }, ahora), 'reusado')
    assert.equal(evaluarState(null, ahora), 'ausente')
  })

  it('PKCE S256 es el sha256 en base64url', () => {
    const verifier = 'verifier-de-prueba-43-caracteres-minimo-ok'
    const esperado = createHash('sha256').update(verifier).digest('base64url')
    assert.equal(challengeS256(verifier), esperado)
    const url = urlAutorizacion({ clientId: '123', redirectUri: 'https://tienda.example/api/mp-oauth-callback', state: 'abc', challenge: esperado })
    assert.match(url, /^https:\/\/auth\.mercadopago\.com\/authorization\?/)
    assert.match(url, /platform_id=mp/)
    assert.match(url, /code_challenge_method=S256/)
    assert.match(url, /scope=offline_access/)
    assert.equal(url.includes(clave), false)
  })

  it('cifra y descifra el token', () => {
    const paquete = cifrar('{"access_token":"APP"}', clave)
    assert.equal(paquete.includes('APP'), false)
    assert.equal(descifrar(paquete, clave), '{"access_token":"APP"}')
    assert.equal(descifrar(paquete, 'otra-clave'), null)
  })

  it('la renovación guarda el refresh nuevo', () => {
    const actual = { access_token: 'viejo', refresh_token: 'refresh-viejo', vence: ahora + 10 * 24 * 60 * 60 * 1000 }
    assert.equal(debeRenovar(actual.vence, ahora), true)
    assert.equal(debeRenovar(ahora + 40 * 24 * 60 * 60 * 1000, ahora), false)
    const nuevo = aplicarRenovacion(actual, { access_token: 'nuevo', refresh_token: 'refresh-nuevo', expires_in: 3600 }, ahora)
    assert.equal(nuevo?.refresh_token, 'refresh-nuevo')
    assert.notEqual(nuevo?.refresh_token, actual.refresh_token)
    assert.equal(nuevo?.access_token, 'nuevo')
    assert.equal(aplicarRenovacion(actual, { access_token: 'solo-access' }, ahora), null)
  })

  it('sin token el checkout queda deshabilitado', () => {
    assert.equal(checkoutHabilitado(tokenEfectivo({ ahora })), false)
    assert.equal(checkoutHabilitado(tokenEfectivo({ env: 'TEST-abc', ahora })), true)
    const paquete = cifrar(JSON.stringify({ access_token: 'APP-cuenta', refresh_token: 'r', vence: ahora + 1000 }), clave)
    assert.equal(tokenEfectivo({ cifrado: paquete, clave, env: 'TEST-respaldo', ahora }), 'APP-cuenta')
    assert.equal(tokenEfectivo({ cifrado: paquete, clave, reconectar: true, env: '', ahora }), 'APP-cuenta')
    assert.match(readFileSync('src/tienda.ts', 'utf8'), /Pagos no disponibles por el momento/)
    assert.equal(estadoBotonPago(null), 'cortar')
    assert.equal(estadoBotonPago({ ok: false, disponible: true }), 'cortar')
    assert.equal(estadoBotonPago({ ok: true, disponible: false }), 'cortar')
    assert.equal(estadoBotonPago({ ok: true, disponible: true }), 'cobrar')
    const lejos = ahora + 40 * 24 * 60 * 60 * 1000
    assert.equal(clasificarFalloRenovacion(503, '', lejos, ahora), 'reintentar')
    assert.equal(clasificarFalloRenovacion(429, '', lejos, ahora), 'reintentar')
    assert.equal(clasificarFalloRenovacion(0, 'red', lejos, ahora), 'reintentar')
    assert.equal(clasificarFalloRenovacion(400, 'invalid_grant', lejos, ahora), 'reconectar')
    assert.equal(clasificarFalloRenovacion(401, 'invalid_grant', lejos, ahora), 'reconectar')
    assert.equal(clasificarFalloRenovacion(401, 'otro', lejos, ahora), 'reintentar')
    assert.match(readFileSync('netlify/functions/crear-pedido.ts', 'utf8'), /pagos_no_disponibles/)
  })
})
