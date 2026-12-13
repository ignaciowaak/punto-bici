import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import {
  MENSAJE_FALTA_CLOUDINARY,
  armarSubidaUnsigned,
  esUrlImagen,
  esUrlVideo,
  esUrlVideoCloudinary,
  faltaCloudinary,
  mensajeErrorSubida,
  posterVideo,
  resolverCloudinary,
  urlEntregaVideo,
  validarCloudName,
  validarUploadPreset,
} from '../shared/cloudinary.ts'
import { comoLista, convieneComprimir, indiceCircular, mediosProducto, moverItem, ordenarFotos, ponerPrimero, quitarItem, renumerar, tipoArchivo, videosDe } from '../shared/galeria.ts'
import type { FotoRef, Producto } from '../shared/tipos.ts'

const VIDEO = 'https://res.cloudinary.com/puntobici/video/upload/v1712/punto-bici/videos/clip.mp4'

describe('Cloudinary sin servidor (upload preset sin firmar)', () => {
  it('arma la subida de fotos y videos sin firma ni secretos', () => {
    const foto = armarSubidaUnsigned({ cloudName: 'puntobici', uploadPreset: 'tienda_sin_firma', carpeta: 'punto-bici/productos' })
    assert.equal(foto.url, 'https://api.cloudinary.com/v1_1/puntobici/image/upload')
    assert.deepEqual(foto.campos, { upload_preset: 'tienda_sin_firma', folder: 'punto-bici/productos' })
    const video = armarSubidaUnsigned({ cloudName: ' puntobici ', uploadPreset: 'tienda_sin_firma ', tipo: 'video' })
    assert.equal(video.url, 'https://api.cloudinary.com/v1_1/puntobici/video/upload')
    assert.deepEqual(video.campos, { upload_preset: 'tienda_sin_firma' })
    for (const c of [foto.campos, video.campos]) {
      assert.equal('api_key' in c || 'signature' in c || 'api_secret' in c, false)
    }
  })

  it('usa lo guardado en Firebase y, si falta, las variables de entorno', () => {
    assert.deepEqual(resolverCloudinary({ cloudName: 'puntobici' }, { cloudName: 'otro', uploadPreset: 'env_preset' }), { cloudName: 'puntobici', uploadPreset: 'env_preset' })
    assert.deepEqual(resolverCloudinary(undefined, {}), { cloudName: 'w8tmvcpi', uploadPreset: 'Puntobici' })
  })

  it('un string vacío en Firebase no pisa el entorno ni el valor por defecto (w8tmvcpi / Puntobici)', () => {
    assert.deepEqual(resolverCloudinary({ cloudName: '', uploadPreset: '  ' }, { cloudName: 'otro', uploadPreset: 'env_preset' }), { cloudName: 'otro', uploadPreset: 'env_preset' })
    assert.deepEqual(resolverCloudinary({ cloudName: '' }, {}), { cloudName: 'w8tmvcpi', uploadPreset: 'Puntobici' })
    assert.deepEqual(resolverCloudinary({ cloudName: '  ', uploadPreset: '' }, { cloudName: '', uploadPreset: '' }), { cloudName: 'w8tmvcpi', uploadPreset: 'Puntobici' })
    assert.deepEqual(faltaCloudinary(resolverCloudinary({ cloudName: '' }, {})), [])
    assert.deepEqual(faltaCloudinary({ cloudName: 'puntobici' }), ['uploadPreset'])
    assert.deepEqual(faltaCloudinary({}), ['cloudName', 'uploadPreset'])
    assert.deepEqual(faltaCloudinary({ cloudName: 'puntobici', uploadPreset: 'ok_1' }), [])
    assert.match(MENSAJE_FALTA_CLOUDINARY, /Datos del negocio/)
  })

  it('valida cloud name y preset', () => {
    assert.equal(validarCloudName('puntobici'), true)
    assert.equal(validarCloudName('mal nombre'), false)
    assert.equal(validarCloudName('https://x'), false)
    assert.equal(validarUploadPreset('tienda_sin-firma1'), true)
    assert.equal(validarUploadPreset(''), false)
  })

  it('traduce los errores de Cloudinary a mensajes claros', () => {
    assert.match(mensajeErrorSubida(400, 'Upload preset not found'), /no encuentra ese «Upload preset»/)
    assert.match(mensajeErrorSubida(400, 'Upload preset must be whitelisted for unsigned uploads'), /Unsigned/)
    assert.match(mensajeErrorSubida(401), /Cloud name/)
  })

  it('valida enlaces de imagen y video pegados a mano', () => {
    assert.equal(esUrlImagen('https://res.cloudinary.com/puntobici/image/upload/v1/logo.svg'), true)
    assert.equal(esUrlImagen('https://midominio.com/logo.png'), true)
    assert.equal(esUrlImagen('http://midominio.com/logo.png'), false)
    assert.equal(esUrlImagen('data:image/png;base64,AAAA'), false)
    assert.equal(esUrlVideo(VIDEO), true)
    assert.equal(esUrlVideoCloudinary(VIDEO), true)
    assert.equal(esUrlVideo('https://cdn.ejemplo.com/clip.webm'), true)
    assert.equal(esUrlVideo('https://cdn.ejemplo.com/clip.mov?x=1'), true)
    assert.equal(esUrlVideo('https://www.youtube.com/watch?v=abc'), false)
    assert.equal(esUrlVideo('http://cdn.ejemplo.com/clip.mp4'), false)
  })

  it('entrega videos y pósters de Cloudinary', () => {
    assert.equal(urlEntregaVideo({ url: VIDEO }), 'https://res.cloudinary.com/puntobici/video/upload/q_auto,c_limit,w_1280/v1712/punto-bici/videos/clip.mp4')
    assert.equal(posterVideo({ url: VIDEO }), 'https://res.cloudinary.com/puntobici/video/upload/so_0,f_jpg,q_auto,c_limit,w_900/v1712/punto-bici/videos/clip.jpg')
    assert.equal(posterVideo({ publicId: 'punto-bici/videos/clip', cloud: 'puntobici' }, 200), 'https://res.cloudinary.com/puntobici/video/upload/so_0,f_jpg,q_auto,c_limit,w_200/punto-bici/videos/clip.jpg')
    assert.equal(urlEntregaVideo({ url: 'https://cdn.ejemplo.com/clip.mp4' }), 'https://cdn.ejemplo.com/clip.mp4')
    assert.equal(posterVideo({ url: 'https://cdn.ejemplo.com/clip.mp4' }), '')
    assert.equal(posterVideo({ url: VIDEO, poster: 'https://cdn.ejemplo.com/p.jpg' }), 'https://cdn.ejemplo.com/p.jpg')
    // Reemplaza transformaciones viejas en vez de apilarlas
    assert.equal(urlEntregaVideo({ url: 'https://res.cloudinary.com/puntobici/video/upload/c_scale,w_300/v9/a.webm' }, 640), 'https://res.cloudinary.com/puntobici/video/upload/q_auto,c_limit,w_640/v9/a.webm')
  })
})

describe('galería de fotos y videos del producto', () => {
  const f = (n: string, orden?: number): FotoRef => ({ url: 'https://res.cloudinary.com/puntobici/image/upload/v1/' + n + '.webp', orden })

  it('ordena fotos por «orden», acepta objetos de RTDB y renumera', () => {
    const fotos = ordenarFotos({ 0: f('b', 1), 1: f('a', 0), 2: f('c') } as unknown as FotoRef[])
    assert.deepEqual(fotos.map((x) => x.url?.split('/').pop()), ['a.webp', 'b.webp', 'c.webp'])
    assert.deepEqual(fotos.map((x) => x.orden), [0, 1, 2])
    assert.deepEqual(ordenarFotos(undefined), [])
    assert.deepEqual(comoLista(null), [])
  })

  it('mueve, pone de portada y quita sin mutar la lista original', () => {
    const base = ['a', 'b', 'c', 'd']
    assert.deepEqual(moverItem(base, 0, 1), ['b', 'a', 'c', 'd'])
    assert.deepEqual(moverItem(base, 3, 0), ['d', 'a', 'b', 'c'])
    assert.deepEqual(moverItem(base, 0, -1), ['a', 'b', 'c', 'd'])
    assert.deepEqual(moverItem(base, 3, 99), ['a', 'b', 'c', 'd'])
    assert.deepEqual(moverItem(base, 9, 0), base)
    assert.deepEqual(ponerPrimero(base, 2), ['c', 'a', 'b', 'd'])
    assert.deepEqual(quitarItem(base, 1), ['a', 'c', 'd'])
    assert.deepEqual(base, ['a', 'b', 'c', 'd'])
    assert.deepEqual(renumerar([{ orden: 7 }, { orden: 2 }]), [{ orden: 0 }, { orden: 1 }])
  })

  it('productos viejos sin videos siguen funcionando', () => {
    const viejo = { fotos: [f('a')] } as Pick<Producto, 'fotos' | 'videos'>
    assert.deepEqual(videosDe(viejo), [])
    assert.deepEqual(mediosProducto(viejo).map((m) => m.tipo), ['foto'])
    assert.deepEqual(mediosProducto({}), [])
  })

  it('arma la galería: fotos primero (portada adelante) y después videos válidos', () => {
    const p = {
      fotos: [f('b', 1), f('a', 0), { url: '' }],
      videos: [{ url: VIDEO, orden: 1 }, { url: 'https://cdn.ejemplo.com/primero.mp4', orden: 0 }, { url: 'javascript:alert(1)' }],
    } as Pick<Producto, 'fotos' | 'videos'>
    const medios = mediosProducto(p)
    assert.deepEqual(medios.map((m) => m.tipo), ['foto', 'foto', 'video', 'video'])
    assert.equal(medios[0].tipo === 'foto' && medios[0].foto.url?.endsWith('a.webp'), true)
    assert.equal(medios[2].tipo === 'video' && medios[2].video.url, 'https://cdn.ejemplo.com/primero.mp4')
  })

  it('navega en círculo', () => {
    assert.equal(indiceCircular(0, -1, 4), 3)
    assert.equal(indiceCircular(3, 1, 4), 0)
    assert.equal(indiceCircular(1, 1, 0), 0)
  })

  it('reconoce el tipo de archivo y no achica SVG ni GIF (logo con transparencia)', () => {
    assert.equal(tipoArchivo({ type: 'video/quicktime', name: 'clip.mov' }), 'video')
    assert.equal(tipoArchivo({ type: '', name: 'clip.MP4' }), 'video')
    assert.equal(tipoArchivo({ type: 'image/svg+xml', name: 'logo.svg' }), 'image')
    assert.equal(tipoArchivo({ type: '', name: 'logo.avif' }), 'image')
    assert.equal(tipoArchivo({ type: 'application/pdf', name: 'x.pdf' }), null)
    assert.equal(convieneComprimir({ type: 'image/svg+xml', name: 'logo.svg' }), false)
    assert.equal(convieneComprimir({ type: 'image/gif', name: 'a.gif' }), false)
    assert.equal(convieneComprimir({ type: 'image/jpeg', name: 'a.jpg' }), true)
  })
})

describe('panel y tienda usan la subida sin servidor', () => {
  const panel = readFileSync('admin/main.ts', 'utf8')
  const tienda = readFileSync('src/tienda.ts', 'utf8')
  const css = readFileSync('src/estilos.css', 'utf8')
  it('el panel ya no llama a los endpoints de Netlify de Cloudinary', () => {
    assert.equal(panel.includes('/api/cloudinary-sign'), false)
    assert.equal(panel.includes('/api/cloudinary-borrar'), false)
    assert.match(panel, /armarSubidaUnsigned/)
    assert.match(panel, /config\/cloudinary/)
  })
  it('el logo acepta cualquier formato de imagen y se ajusta a la barra', () => {
    assert.match(panel, /accept = 'image\/\*,\.svg'/)
    assert.match(tienda, /class: 'logo-img'/)
    assert.match(css, /\.logo-img\{[^}]*object-fit:contain/)
    assert.match(css, /\.logo-img\{[^}]*max-height:38px/)
  })
  it('la ficha reproduce videos con controles y playsinline', () => {
    assert.match(tienda, /controls: true,\s+playsinline: true,\s+preload: 'metadata'/)
  })
})
