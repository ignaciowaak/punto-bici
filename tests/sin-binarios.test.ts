import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

const leer = (p: string) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')

test('Firebase no guarda archivos: no existe el nodo medios ni referencias rtdb-media', () => {
  const reglas = JSON.parse(leer('database.rules.json'))
  assert.equal(reglas.rules.medios, undefined)
  const texto = leer('database.rules.json')
  assert.equal(texto.includes('rtdb-media://'), false)
  assert.equal(texto.includes("beginsWith('data:"), false)
  assert.equal(existsSync(new URL('../shared/medios.ts', import.meta.url)), false)
  assert.equal(existsSync(new URL('../src/medios.ts', import.meta.url)), false)
})

test('fotos, videos, logo, favicon y portada solo aceptan enlaces https', () => {
  const r = JSON.parse(leer('database.rules.json')).rules
  const urls = [
    r.catalogo.$id.fotos.$i.url,
    r.catalogo.$id.videos.$i.url,
    r.catalogo.$id.videos.$i.poster,
    r.config.logo.url,
    r.config.favicon.url,
    r.config.diseno.logo.url,
    r.config.hero.$i.imagen.url,
  ]
  for (const u of urls) {
    assert.match(u['.validate'], /beginsWith\('https:\/\/'\)/)
    assert.doesNotMatch(u['.validate'], /data:/)
  }
})

test('las reglas siguen cerradas: escribe solo un admin', () => {
  const r = JSON.parse(leer('database.rules.json')).rules
  const admin = "auth != null && root.child('admins').child(auth.uid).exists()"
  assert.equal(r.config['.write'], admin)
  assert.equal(r.catalogo.$id['.write'], admin)
  assert.equal(r.admins['.write'], false)
  assert.equal(r.$other['.write'], false)
})

test('el panel y la tienda no escriben datos binarios en Firebase', () => {
  for (const p of ['admin/main.ts', 'src/tienda.ts', 'src/dom.ts', 'shared/cloudinary.ts', 'shared/galeria.ts']) {
    const src = leer(p)
    assert.equal(src.includes('rtdb-media'), false, p)
    assert.equal(/nodo\(['`]medios/.test(src), false, p)
  }
  const admin = leer('admin/main.ts')
  assert.match(admin, /api\.cloudinary\.com|armarSubidaUnsigned/)
})
