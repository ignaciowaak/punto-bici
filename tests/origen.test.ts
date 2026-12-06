import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { mismoSitio } from '../netlify/functions/_lib/cors.ts'

describe('origen de la tienda', () => {
  it('acepta el mismo host, la URL configurada y rechaza otro sitio', () => {
    const previa = process.env.URL
    try {
      delete process.env.URL
      delete process.env.DEPLOY_PRIME_URL
      delete process.env.DEPLOY_URL
      assert.equal(mismoSitio({ headers: {} }), true)
      assert.equal(mismoSitio({ headers: { origin: 'https://punto-bici.netlify.app', host: 'punto-bici.netlify.app' } }), true)
      assert.equal(mismoSitio({ headers: { origin: 'https://evil.test', host: 'punto-bici.netlify.app' } }), false)
      process.env.URL = 'https://tienda.example'
      assert.equal(mismoSitio({ headers: { origin: 'https://tienda.example', host: 'preview.test' } }), true)
      process.env.DEPLOY_PRIME_URL = 'https://deploy-preview-9.netlify.app'
      assert.equal(mismoSitio({ headers: { origin: 'https://deploy-preview-9.netlify.app', host: 'otro.test' } }), true)
    } finally {
      if (previa == null) delete process.env.URL
      else process.env.URL = previa
      delete process.env.DEPLOY_PRIME_URL
      delete process.env.DEPLOY_URL
    }
  })
})
