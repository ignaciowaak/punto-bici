import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  ANIMACIONES_POR_DEFECTO,
  alternarSeccion,
  galeriaDesdeCatalogo,
  hrefSeguro,
  lista,
  mover,
  normalizarAnimaciones,
  paraGuardar,
  quitar,
  urlHttps,
} from '../shared/animaciones-config.ts'

const leer = (p: string) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')

test('sin nada guardado en config/animaciones se ven los valores sugeridos de Punto Bici', () => {
  for (const vacio of [undefined, null, {}, 'basura', 42]) {
    const a = normalizarAnimaciones(vacio)
    assert.equal(a.heroVideo.activo, true)
    assert.equal(a.galeriaHorizontal.activo, true)
    assert.equal(a.tarjetasApiladas.activo, true)
    assert.equal(a.carritoElastico.activo, true)
    assert.ok(a.heroVideo.titular)
    assert.equal(a.heroVideo.videoUrl, '')
    assert.ok((a.heroVideo.puntosClave ?? []).some((p) => p.includes('181 reseñas')))
    assert.ok((a.heroVideo.chips ?? []).length >= 3)
    const titulos = (a.tarjetasApiladas.items ?? []).map((t) => t.titulo).join(' | ')
    assert.match(titulos, /Service completo \$39\.000/)
    assert.match(titulos, /Ofertas en repuestos/)
    assert.match(titulos, /Retiro en el local/)
    assert.match(titulos, /WhatsApp/)
    assert.ok((a.tarjetasApiladas.items ?? []).some((t) => t.descripcion.includes('Neuquén 2176')))
  }
})

test('los valores por defecto no se modifican al normalizar ni al editar', () => {
  const antes = JSON.stringify(ANIMACIONES_POR_DEFECTO)
  const a = normalizarAnimaciones(undefined)
  a.heroVideo.chips!.push({ etiqueta: 'x', href: '/x' })
  a.tarjetasApiladas.items![0].titulo = 'cambiado'
  assert.equal(JSON.stringify(ANIMACIONES_POR_DEFECTO), antes)
})

test('retrocompatible: lo guardado parcial se combina con los valores sugeridos', () => {
  const a = normalizarAnimaciones({ heroVideo: { activo: false, titular: 'Hola' } })
  assert.equal(a.heroVideo.activo, false)
  assert.equal(a.heroVideo.titular, 'Hola')
  assert.equal(a.heroVideo.subtitulo, ANIMACIONES_POR_DEFECTO.heroVideo.subtitulo)
  assert.equal(a.galeriaHorizontal.activo, true)
  assert.equal(a.carritoElastico.activo, true)
})

test('Firebase guarda arrays como objetos: se leen en orden', () => {
  assert.deepEqual(lista({ '1': 'b', '0': 'a', '10': 'k', '2': 'c' }), ['a', 'b', 'c', 'k'])
  const a = normalizarAnimaciones({ actualizado: 1, heroVideo: { activo: true, puntosClave: { '1': 'dos', '0': 'uno' } } })
  assert.deepEqual(a.heroVideo.puntosClave, ['uno', 'dos'])
})

test('una lista vaciada desde el panel queda vacía (Firebase borra las listas vacías)', () => {
  const guardado = paraGuardar({ ...normalizarAnimaciones(undefined), heroVideo: { ...normalizarAnimaciones(undefined).heroVideo, chips: [], puntosClave: [] } }, 123)
  const releido = normalizarAnimaciones(JSON.parse(JSON.stringify(guardado, (_k, v) => (Array.isArray(v) && v.length === 0 ? undefined : v))))
  assert.deepEqual(releido.heroVideo.chips, [])
  assert.deepEqual(releido.heroVideo.puntosClave, [])
  assert.equal(releido.actualizado, 123)
})

test('solo URLs https: descarta data:, javascript:, http y espacios', () => {
  assert.equal(urlHttps('https://res.cloudinary.com/w8tmvcpi/video/upload/v1/a.mp4'), 'https://res.cloudinary.com/w8tmvcpi/video/upload/v1/a.mp4')
  for (const malo of ['http://x.com/a.jpg', 'data:image/png;base64,AA', 'javascript:alert(1)', 'https://x.com/a b.jpg', 'https://x.com/data:a', 'https://' + 'a'.repeat(1001)]) assert.equal(urlHttps(malo), '', malo)
  const a = normalizarAnimaciones({
    heroVideo: { activo: true, videoUrl: 'data:video/mp4;base64,AA', posterUrl: 'http://inseguro.com/a.jpg' },
    galeriaHorizontal: { activo: true, items: [{ id: 'a', imagenUrl: 'data:image/png;base64,AA', titulo: 'x' }, { id: 'b', imagenUrl: 'https://res.cloudinary.com/w8tmvcpi/image/upload/v1/b.jpg', titulo: 'Bien', href: 'javascript:alert(1)' }] },
  })
  assert.equal(a.heroVideo.videoUrl, '')
  assert.equal(a.heroVideo.posterUrl, '')
  assert.equal(a.galeriaHorizontal.items!.length, 1)
  assert.equal(a.galeriaHorizontal.items![0].titulo, 'Bien')
  assert.equal(a.galeriaHorizontal.items![0].href, undefined)
})

test('links: rutas internas o https, nunca javascript: ni //', () => {
  assert.equal(hrefSeguro('/categoria/repuestos'), '/categoria/repuestos')
  assert.equal(hrefSeguro('/servicios/turno?servicio=completo'), '/servicios/turno?servicio=completo')
  assert.equal(hrefSeguro('https://wa.me/549223'), 'https://wa.me/549223')
  for (const malo of ['javascript:alert(1)', '//evil.com', 'data:text/html,hi', 'http://x.com', 'productos', '/a b']) assert.equal(hrefSeguro(malo), '', malo)
  const a = normalizarAnimaciones({ heroVideo: { activo: true, chips: [{ etiqueta: 'Malo', href: 'javascript:x' }, { etiqueta: 'Bueno', href: '/ofertas' }, { etiqueta: '', href: '/x' }] } })
  assert.deepEqual(a.heroVideo.chips, [{ etiqueta: 'Bueno', href: '/ofertas' }])
})

test('textos con límite, colores válidos e ids únicos', () => {
  const a = normalizarAnimaciones({
    heroVideo: { activo: true, titular: 'x'.repeat(500) },
    tarjetasApiladas: { activo: true, items: [
      { id: 'dup', titulo: 'Uno', descripcion: 'd', acento: 'red' },
      { id: 'dup', titulo: 'Dos', descripcion: 'd', acento: '#0b7a3b' },
      { id: 'sin-titulo', titulo: '', descripcion: 'se descarta' },
    ] },
  })
  assert.equal(a.heroVideo.titular!.length, 120)
  const items = a.tarjetasApiladas.items!
  assert.equal(items.length, 2)
  assert.notEqual(items[0].id, items[1].id)
  assert.equal(items[0].acento, undefined)
  assert.equal(items[1].acento, '#0B7A3B')
})

test('máximo 12 ítems en la galería y en las tarjetas', () => {
  const muchos = Array.from({ length: 20 }, (_, i) => ({ id: 'g' + i, imagenUrl: 'https://res.cloudinary.com/w8tmvcpi/image/upload/v1/' + i + '.jpg', titulo: 'F' + i }))
  assert.equal(normalizarAnimaciones({ galeriaHorizontal: { activo: true, items: muchos } }).galeriaHorizontal.items!.length, 12)
})

test('activar y desactivar cada sección por separado', () => {
  let a = normalizarAnimaciones(undefined)
  a = alternarSeccion(a, 'galeriaHorizontal', false)
  assert.equal(a.galeriaHorizontal.activo, false)
  assert.equal(a.heroVideo.activo, true)
  a = alternarSeccion(a, 'carritoElastico', false)
  assert.equal(a.carritoElastico.activo, false)
  const guardado = paraGuardar(a)
  const releido = normalizarAnimaciones(guardado)
  assert.equal(releido.galeriaHorizontal.activo, false)
  assert.equal(releido.carritoElastico.activo, false)
  assert.equal(releido.tarjetasApiladas.activo, true)
})

test('reordenar y eliminar (◀ ▶ / ↑ ↓)', () => {
  assert.deepEqual(mover(['a', 'b', 'c'], 0, 2), ['b', 'c', 'a'])
  assert.deepEqual(mover(['a', 'b', 'c'], 2, 1), ['a', 'c', 'b'])
  assert.deepEqual(mover(['a', 'b', 'c'], 0, -1), ['a', 'b', 'c'])
  assert.deepEqual(mover(['a', 'b', 'c'], 2, 3), ['a', 'b', 'c'])
  assert.deepEqual(quitar(['a', 'b', 'c'], 1), ['a', 'c'])
  const orig = ['a', 'b']
  mover(orig, 0, 1)
  assert.deepEqual(orig, ['a', 'b'])
})

test('paraGuardar no deja undefined, URLs vacías ni datos embebidos', () => {
  const a = normalizarAnimaciones(undefined)
  const g = paraGuardar(a, 99)
  const txt = JSON.stringify(g)
  assert.equal(txt.includes('data:'), false)
  assert.equal('videoUrl' in g.heroVideo, false)
  assert.equal(g.actualizado, 99)
  assert.deepEqual(JSON.parse(txt), g)
})

test('galería automática: foto del local y productos destacados con foto', () => {
  const productos = [
    { id: 'a', slug: 'a', nombre: 'Sin foto', destacado: true },
    { id: 'b', slug: 'b', nombre: 'Cubierta', destacado: true },
    { id: 'c', slug: 'c', nombre: 'Cadena' },
    { id: 'd', slug: 'd', nombre: 'Oculto', visible: false, destacado: true },
  ]
  const fotos: Record<string, string> = { b: 'https://res.cloudinary.com/w8tmvcpi/image/upload/b.jpg', c: 'https://res.cloudinary.com/w8tmvcpi/image/upload/c.jpg', d: 'https://x/d.jpg' }
  const items = galeriaDesdeCatalogo(productos, (p) => fotos[p.id] || '', () => '$1.000', { fotoLocal: '/img/portada-local.jpg' })
  assert.deepEqual(items.map((i) => i.id), ['local', 'p-b', 'p-c'])
  assert.equal(items[1].href, '/producto/b')
})

test('reglas de Firebase: config/animaciones validado y escritura solo admin', () => {
  const r = JSON.parse(leer('database.rules.json')).rules
  const admin = "auth != null && root.child('admins').child(auth.uid).exists()"
  assert.equal(r.config['.read'], true)
  assert.equal(r.config['.write'], admin)
  const a = r.config.animaciones
  assert.ok(a, 'falta config/animaciones')
  assert.equal(a.$other['.validate'], false)
  for (const s of ['heroVideo', 'galeriaHorizontal', 'tarjetasApiladas', 'carritoElastico']) {
    assert.equal(a[s].activo['.validate'], 'newData.isBoolean()', s)
    assert.equal(a[s].$other['.validate'], false, s)
    assert.equal(a[s]['.write'], undefined, s + ' no puede abrir la escritura')
  }
  for (const u of [a.heroVideo.videoUrl, a.heroVideo.posterUrl, a.galeriaHorizontal.items.$i.imagenUrl, a.tarjetasApiladas.items.$i.imagenUrl]) {
    assert.match(u['.validate'], /beginsWith\('https:\/\/'\)/)
    assert.match(u['.validate'], /!newData\.val\(\)\.contains\('data:'\)/)
  }
  assert.doesNotMatch(JSON.stringify(a), /"\.write"/)
  // El uid de Ignacio está en admins/; nadie puede escribir admins desde el cliente.
  assert.equal(r.admins['.write'], false)
})

test('la tienda respeta prefers-reduced-motion y limpia los ScrollTrigger en cada repintado', () => {
  const anim = leer('src/animaciones.ts')
  const carrito = leer('src/carrito-elastico.ts')
  const css = leer('src/estilos.css')
  const tienda = leer('src/tienda.ts')
  assert.match(anim, /prefers-reduced-motion: reduce/)
  assert.match(anim, /ScrollTrigger\.getAll\(\)\.forEach\(\(t\) => t\.kill\(\)\)/)
  assert.match(anim, /pin: true/)
  assert.match(anim, /scrub: 1/)
  assert.match(carrito, /prefers-reduced-motion: reduce/)
  assert.match(carrito, /type: 'spring'/)
  assert.match(css, /animation-timeline:--ta-lista/)
  assert.match(css, /scroll-snap-type:x mandatory/)
  assert.match(tienda, /limpiarAnimaciones\(\)/)
  assert.match(tienda, /playsinline: true/)
})

test('el panel guarda en config/animaciones y sube a Cloudinary con el helper existente', () => {
  const admin = leer('admin/main.ts')
  assert.match(admin, /\['\/animaciones', 'Animaciones'/)
  assert.match(admin, /animaciones: limpio/)
  assert.match(admin, /subirCloudinary\(archivo, tipo, \{ carpeta: 'punto-bici\/animaciones' \}\)/)
  assert.doesNotMatch(admin, /uploadPreset\s*[:=]\s*'(?!Puntobici)/)
})
