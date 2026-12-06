import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { resolverAlcance, urlSinAmbito } from '../shared/alcance.ts'
import { tpl } from '../shared/formato.ts'
import { cuotasParaMostrar } from '../shared/pago-estado.ts'

const cats = [
  { id: 'frenos', slug: 'frenos', ruta: 'repuestos/frenos' },
  { id: 'rep', slug: 'repuestos', ruta: 'repuestos' },
]

describe('alcance de búsqueda', () => {
  it('lee la categoría y también ?ambito=', () => {
    assert.equal(resolverAlcance({ pathname: '/categoria/repuestos/frenos', search: '', categorias: cats })?.slug, 'frenos')
    assert.equal(resolverAlcance({ pathname: '/buscar', search: '?q=disco&ambito=frenos', categorias: cats })?.slug, 'frenos')
    assert.equal(resolverAlcance({ pathname: '/buscar', search: '?q=disco&ambito=frenos', categorias: cats, sinAlcance: true }), null)
    assert.equal(urlSinAmbito('/buscar', '?q=disco&ambito=frenos'), '/buscar?q=disco')
  })
  it('interpola el texto de buscar en toda la tienda', () => {
    assert.equal(tpl('Buscar «{q}» en toda la tienda', { q: 'disco' }), 'Buscar «disco» en toda la tienda')
  })
  it('no inventa la cantidad de cuotas', () => {
    assert.equal(cuotasParaMostrar({ activo: true, sinInteres: true }), null)
    assert.deepEqual(cuotasParaMostrar({ activo: true, cantidad: 3, sinInteres: true }), { n: 3, sinInteres: true })
    assert.equal(cuotasParaMostrar({ activo: false, cantidad: 3 }), null)
  })
})
