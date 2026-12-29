import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { RESENAS } from '../data/semilla.ts'
import { resolverResenasShowroom } from '../src/showroom/resenas.ts'

describe('reseñas del showroom', () => {
  it('usa las 3 primeras de config.resenas y el puntaje, cantidad y url de ese nodo', () => {
    const r = resolverResenasShowroom({
      puntaje: 5,
      cantidad: 181,
      url: 'https://maps.app.goo.gl/HeTJqeKNxF9JW7736?g_st=ic',
      testimonios: RESENAS,
    })
    assert.deepEqual(
      r.testimonios.map((t) => t.nombre),
      ['Naty Alfonso', 'Mariano Andres Casanova', 'Sergio Romero'],
    )
    assert.equal(r.puntaje, 5)
    assert.equal(r.puntajeTexto, '5,0')
    assert.equal(r.cantidad, 181)
    assert.equal(r.url, 'https://maps.app.goo.gl/HeTJqeKNxF9JW7736?g_st=ic')
  })

  it('cae a la semilla si config.resenas falta o los testimonios vienen vacíos', () => {
    const vacio = resolverResenasShowroom(undefined)
    assert.deepEqual(
      vacio.testimonios.map((t) => t.nombre),
      RESENAS.slice(0, 3).map((t) => t.nombre),
    )
    assert.equal(vacio.cantidad, 181)
    assert.equal(vacio.puntaje, 5)

    const sinLista = resolverResenasShowroom({ puntaje: 5, cantidad: 181, testimonios: [] })
    assert.equal(sinLista.testimonios[0]?.nombre, 'Naty Alfonso')
    assert.equal(sinLista.url, 'https://maps.app.goo.gl/HeTJqeKNxF9JW7736?g_st=ic')
  })

  it('acepta estrellas guardadas como texto y descarta un link que no sea https', () => {
    const r = resolverResenasShowroom({
      puntaje: '5' as unknown as number,
      cantidad: '181' as unknown as number,
      url: 'javascript:alert(1)',
      testimonios: [{ nombre: 'Ana', texto: 'Bien', estrellas: '5' as unknown as number }],
    })
    assert.equal(r.testimonios[0]?.estrellas, 5)
    assert.equal(r.cantidad, 181)
    assert.equal(r.url, 'https://maps.app.goo.gl/HeTJqeKNxF9JW7736?g_st=ic')
  })
})
