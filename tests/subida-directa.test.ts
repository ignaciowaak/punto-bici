import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { posterVideo, urlEntrega, urlEntregaVideo } from '../shared/cloudinary.ts'
import { mediosProducto, videosDe } from '../shared/galeria.ts'
import {
  MAX_DATA_IMAGEN,
  MAX_LOGO_DIRECTO,
  MAX_VIDEO_BYTES,
  armarRegistro,
  bytesDeDataUrl,
  conMime,
  crearCargadorMedios,
  esDataImagen,
  esDataVideo,
  esFuenteImagen,
  esRefMedio,
  idDeRef,
  medidasDestino,
  mensajeVideoPesado,
  mimeDe,
  nuevoIdMedio,
  planLogo,
  refMedio,
  refsDeProducto,
  refsQuitadas,
} from '../shared/medios.ts'

const JPG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ=='
const SVG = 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4='
const MP4 = 'data:video/mp4;base64,AAAAIGZ0eXBpc29t'

describe('subida directa sin Cloudinary: validación de data:', () => {
  it('reconoce imágenes y videos embebidos, y rechaza otros tipos', () => {
    assert.equal(esDataImagen(JPG), true)
    assert.equal(esDataImagen(SVG), true)
    assert.equal(esDataImagen('data:image/png;base64,iVBORw0KGgo='), true)
    assert.equal(esDataImagen('data:text/html;base64,PGgxPg=='), false)
    assert.equal(esDataImagen('data:image/png,sin-base64'), false)
    assert.equal(esDataImagen('https://ejemplo.com/a.jpg'), false)
    assert.equal(esDataVideo(MP4), true)
    assert.equal(esDataVideo(JPG), false)
  })
  it('acepta como foto https, data:image y referencias a medios; nada más', () => {
    assert.equal(esFuenteImagen('https://ejemplo.com/a.jpg'), true)
    assert.equal(esFuenteImagen(JPG), true)
    assert.equal(esFuenteImagen('rtdb-media://mabc123xyz'), true)
    assert.equal(esFuenteImagen('http://ejemplo.com/a.jpg'), false)
    assert.equal(esFuenteImagen('javascript:alert(1)'), false)
    assert.equal(esFuenteImagen('rtdb-media://../../config'), false)
  })
  it('calcula el peso real de un data: base64', () => {
    assert.equal(bytesDeDataUrl('data:image/png;base64,AAAA'), 3)
    assert.equal(bytesDeDataUrl('data:image/png;base64,AAA='), 2)
    assert.equal(bytesDeDataUrl('data:image/png;base64,AA=='), 1)
  })
})

describe('compresión y logo', () => {
  it('achica al lado mayor sin agrandar ni deformar', () => {
    assert.deepEqual(medidasDestino(4032, 3024, 1080), { ancho: 1080, alto: 810 })
    assert.deepEqual(medidasDestino(3024, 4032, 1400), { ancho: 1050, alto: 1400 })
    assert.deepEqual(medidasDestino(640, 480, 1080), { ancho: 640, alto: 480 })
    assert.deepEqual(medidasDestino(0, 0, 400), { ancho: 1, alto: 1 })
  })
  it('logo: chico o SVG va tal cual; grande se achica; SVG pesado se avisa', () => {
    assert.equal(planLogo({ type: 'image/png', name: 'logo.png', size: 80_000 }), 'directo')
    assert.equal(planLogo({ type: 'image/svg+xml', name: 'logo.svg', size: 12_000 }), 'directo')
    assert.equal(planLogo({ type: '', name: 'logo.svg', size: MAX_LOGO_DIRECTO }), 'directo')
    assert.equal(planLogo({ type: 'image/png', name: 'logo.png', size: 2_000_000 }), 'achicar')
    assert.equal(planLogo({ type: 'image/jpeg', name: 'logo.jpg', size: MAX_LOGO_DIRECTO + 1 }), 'achicar')
    assert.equal(planLogo({ type: 'image/svg+xml', name: 'logo.svg', size: 400_000 }), 'svg-pesado')
  })
  it('deduce el tipo cuando el celular no lo informa', () => {
    assert.equal(mimeDe({ type: '', name: 'logo.SVG' }, 'image'), 'image/svg+xml')
    assert.equal(mimeDe({ type: '', name: 'logo.png' }, 'image'), 'image/png')
    assert.equal(mimeDe({ type: 'image/webp', name: 'x' }, 'image'), 'image/webp')
    assert.equal(mimeDe({ type: 'video/quicktime', name: 'IMG_0001.MOV' }, 'video'), 'video/mp4')
    assert.equal(mimeDe({ type: 'video/webm', name: 'a.webm' }, 'video'), 'video/webm')
    assert.equal(conMime('data:video/quicktime;base64,AAAA', 'video/mp4'), 'data:video/mp4;base64,AAAA')
    assert.equal(conMime('data:;base64,AAAA', 'image/svg+xml'), 'data:image/svg+xml;base64,AAAA')
  })
})

describe('guardado en Firebase (nodo medios)', () => {
  it('arma ids y referencias seguras', () => {
    const id = nuevoIdMedio(1_700_000_000_000, () => 0.5)
    assert.match(id, /^m[a-z0-9]+$/)
    assert.equal(esRefMedio(refMedio(id)), true)
    assert.equal(idDeRef(refMedio(id)), id)
    assert.throws(() => refMedio('a/b'))
    assert.equal(idDeRef('https://x.com'), null)
  })
  it('arma el registro y frena lo que no corresponde', () => {
    const r = armarRegistro('imagen', JPG, 'foto.jpg', 5)
    assert.deepEqual(r, { tipo: 'imagen', mime: 'image/jpeg', data: JPG, bytes: bytesDeDataUrl(JPG), creado: 5, nombre: 'foto.jpg' })
    assert.equal(armarRegistro('video', MP4).mime, 'video/mp4')
    assert.throws(() => armarRegistro('imagen', MP4))
    assert.throws(() => armarRegistro('video', JPG))
    assert.throws(() => armarRegistro('imagen', 'data:image/jpeg;base64,' + 'A'.repeat(MAX_DATA_IMAGEN)))
  })
  it('el aviso de video pesado es simple y no menciona Cloudinary', () => {
    const m = mensajeVideoPesado()
    assert.equal(m, 'Este video pesa más de 5 MB. Recortalo un poco desde el celular o pegá un enlace de video.')
    assert.equal(/cloudinary/i.test(m + mensajeVideoPesado('clip.mov')), false)
    assert.equal(MAX_VIDEO_BYTES, 5 * 1024 * 1024)
  })
  it('detecta qué archivos quedaron sin usar al editar un producto', () => {
    const antes = refsDeProducto({ fotos: [{ url: 'rtdb-media://maaaaaa1', mini: 'rtdb-media://maaaaaa2' }, { url: 'https://x.com/a.jpg' }], videos: { 0: { url: 'rtdb-media://mvvvvvv1' } } })
    assert.deepEqual(antes, ['rtdb-media://maaaaaa1', 'rtdb-media://maaaaaa2', 'rtdb-media://mvvvvvv1'])
    const despues = refsDeProducto({ fotos: [{ url: 'rtdb-media://maaaaaa1', mini: 'rtdb-media://maaaaaa2' }] })
    assert.deepEqual(refsQuitadas(antes, despues), ['rtdb-media://mvvvvvv1'])
  })
})

describe('carga de medios en la tienda', () => {
  it('foto guardada: miniatura para tarjetas, grande para la ficha, sin fondo borroso', () => {
    const foto = { url: 'rtdb-media://mgrande01', mini: 'rtdb-media://mminiii01' }
    assert.equal(urlEntrega({ ...foto, tamano: 'mini' }), 'rtdb-media://mminiii01')
    assert.equal(urlEntrega({ ...foto, tamano: 'grande' }), 'rtdb-media://mgrande01')
    assert.equal(urlEntrega({ ...foto, tamano: 'zoom' }), 'rtdb-media://mgrande01')
    assert.equal(urlEntrega({ ...foto, tamano: 'borrosa' }), '')
    assert.equal(urlEntrega({ url: 'rtdb-media://mgrande01', tamano: 'mini' }), 'rtdb-media://mgrande01')
  })
  it('videos guardados en Firebase entran en la galería', () => {
    const p = { fotos: [{ url: JPG }], videos: [{ url: 'rtdb-media://mvideo001' }, { url: MP4 }, { url: 'http://inseguro.com/a.mp4' }] }
    assert.equal(videosDe(p).length, 2)
    assert.deepEqual(mediosProducto(p).map((m) => m.tipo), ['foto', 'video', 'video'])
    assert.equal(urlEntregaVideo({ url: 'rtdb-media://mvideo001' }), 'rtdb-media://mvideo001')
    assert.equal(urlEntregaVideo({ url: MP4 }), MP4)
    assert.equal(posterVideo({ url: 'rtdb-media://mvideo001' }), '')
  })
  it('el cargador pide cada archivo una sola vez y deja pasar los enlaces', async () => {
    let pedidos = 0
    const cargar = crearCargadorMedios(async (id) => {
      pedidos++
      return id === 'mfoto0001' ? JPG : null
    })
    assert.equal(await cargar('https://x.com/a.jpg'), 'https://x.com/a.jpg')
    assert.equal(await cargar('rtdb-media://mfoto0001'), JPG)
    assert.equal(await cargar('rtdb-media://mfoto0001'), JPG)
    assert.equal(pedidos, 1)
    await assert.rejects(cargar('rtdb-media://mnoexiste'))
  })
})

describe('reglas de Firebase para la subida directa', () => {
  const reglas = JSON.parse(readFileSync('database.rules.json', 'utf8')).rules
  const admin = "auth != null && root.child('admins').child(auth.uid).exists()"
  it('medios: lectura de a uno, escritura solo del admin y solo imágenes o videos', () => {
    assert.equal(reglas.medios['.read'], false)
    assert.equal(reglas.medios.$id['.read'], true)
    assert.equal(reglas.medios.$id['.write'], admin)
    assert.match(reglas.medios.$id['.validate'], /beginsWith\('data:image\/'\)/)
    assert.match(reglas.medios.$id['.validate'], /beginsWith\('data:video\/'\)/)
  })
  it('catálogo acepta fotos y videos guardados en Firebase, siempre con escritura de admin', () => {
    assert.equal(reglas.catalogo.$id['.write'], admin)
    assert.match(reglas.catalogo.$id.fotos.$i.url['.validate'], /rtdb-media:\/\//)
    assert.match(reglas.catalogo.$id.fotos.$i.url['.validate'], /data:image\//)
    assert.match(reglas.catalogo.$id.videos.$i.url['.validate'], /rtdb-media:\/\//)
    assert.equal(reglas.config['.write'], admin)
  })
})
