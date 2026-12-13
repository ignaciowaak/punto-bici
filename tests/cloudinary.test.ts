import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { describe, it } from 'node:test'
import { firmarCloudinary } from '../netlify/functions/_lib/cloudinary.ts'
import { esUrlCloudinary, planificarMigracion, reescribirEntrega, tieneFotoCloudinary, urlEntrega } from '../shared/cloudinary.ts'

describe('entrega Cloudinary', () => {
  it('inserta f_auto, q_auto y un ancho con tope', () => {
    const url = 'https://res.cloudinary.com/demo/image/upload/v7/punto-bici/productos/pb00001.webp'
    assert.equal(reescribirEntrega(url, 'mini'), 'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_400/v7/punto-bici/productos/pb00001.webp')
    assert.equal(reescribirEntrega(url, 'grande'), 'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_900/v7/punto-bici/productos/pb00001.webp')
    assert.equal(reescribirEntrega(url, 'zoom'), 'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_1200/v7/punto-bici/productos/pb00001.webp')
    assert.match(reescribirEntrega(url, 'borrosa'), /f_auto,q_auto,c_limit,w_32,e_blur:1000/)
    assert.equal(esUrlCloudinary(url), true)
  })

  it('reemplaza una transformación vieja y muestra fotos guardadas en Firebase', () => {
    const url = 'https://res.cloudinary.com/demo/image/upload/c_fill,w_200/v3/foto.webp'
    assert.match(reescribirEntrega(url, 'grande'), /\/f_auto,q_auto,c_limit,w_900\/v3\/foto\.webp$/)
    assert.equal(urlEntrega({ url: 'data:image/webp;base64,AAAA', tamano: 'mini' }), 'data:image/webp;base64,AAAA')
    assert.equal(urlEntrega({ url: 'data:image/webp;base64,AAAA', tamano: 'borrosa' }), '')
    assert.equal(urlEntrega({ url: 'data:text/html;base64,AAAA', tamano: 'mini' }), '')
  })

  it('arma la URL con public_id si todavía no hay secure_url', () => {
    const out = urlEntrega({ publicId: 'punto-bici/productos/pb00001', cloud: 'demo', tamano: 'mini' })
    assert.equal(out, 'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_400/punto-bici/productos/pb00001')
  })
})

describe('firma', () => {
  it('ordena los parámetros y no devuelve el secreto', () => {
    const secreto = 'secreto-de-prueba'
    const firma = firmarCloudinary({ timestamp: 10, folder: 'punto-bici' }, secreto)
    const esperado = createHash('sha1').update('folder=punto-bici&timestamp=10' + secreto).digest('hex')
    assert.equal(firma, esperado)
    assert.equal(firma.includes(secreto), false)
  })
})

describe('plan de migración', () => {
  it('es idempotente: una foto ya enlazada no se vuelve a subir', () => {
    const primera = planificarMigracion({
      catalogo: {
        pb00001: { id: 'pb00001', nombre: 'Cubierta', fotos: [] },
        pb00002: {
          id: 'pb00002',
          nombre: 'Pastillas',
          fotos: [{ publicId: 'punto-bici/productos/pb00002', url: 'https://res.cloudinary.com/demo/image/upload/v1/punto-bici/productos/pb00002.webp' }],
        },
      },
      embebidas: [{ path: 'catalogo/pb00003/fotos/0' }],
    })
    assert.deepEqual(
      primera.map((p) => p.accion),
      ['subir-embebida', 'subir-semilla', 'omitir'],
    )
    assert.equal(tieneFotoCloudinary([{ url: 'https://res.cloudinary.com/demo/image/upload/v1/a.webp', publicId: 'a' }]), true)
    const despues = planificarMigracion({
      catalogo: {
        pb00001: {
          id: 'pb00001',
          nombre: 'Cubierta',
          fotos: [{ publicId: 'punto-bici/productos/pb00001', url: 'https://res.cloudinary.com/demo/image/upload/v1/punto-bici/productos/pb00001.webp' }],
        },
        pb00002: {
          id: 'pb00002',
          nombre: 'Pastillas',
          fotos: [{ publicId: 'punto-bici/productos/pb00002', url: 'https://res.cloudinary.com/demo/image/upload/v1/punto-bici/productos/pb00002.webp' }],
        },
      },
      embebidas: [],
    })
    assert.equal(despues.every((p) => p.accion === 'omitir'), true)
  })
})
