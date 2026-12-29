import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { Categoria, Producto } from '../shared/tipos.ts'
import { GONDOLAS } from '../src/showroom/gondolas.ts'
import { calcularGondolasDinamicas, mapearProductosAGondolas } from '../src/showroom/mapa-categorias.ts'

function cat(id: string, parentId: string | null = null, extras: Partial<Categoria> = {}): Categoria {
  return {
    id,
    nombre: extras.nombre ?? id,
    slug: id,
    parentId,
    ruta: parentId ? parentId + '/' + id : id,
    orden: 1,
    visible: true,
    tipo: 'arbol',
    profundidad: parentId ? 1 : 0,
    ...extras,
  }
}

function prod(id: string, catId: string, extras: Partial<Producto> = {}): Producto {
  return {
    id,
    slug: id,
    nombre: id,
    catId,
    catPath: [catId],
    precio: 1000,
    stock: 2,
    visible: true,
    ...extras,
  }
}

const baseCats: Record<string, Categoria> = {
  bicicletas: cat('bicicletas'),
  repuestos: cat('repuestos'),
  accesorios: cat('accesorios'),
  indumentaria: cat('indumentaria'),
  luces: cat('luces', 'accesorios'),
}

describe('góndolas dinámicas', () => {
  it('una categoría raíz nueva con productos aparece y no cae en accesorios', () => {
    const categorias = {
      ...baseCats,
      camping: cat('camping', null, { nombre: 'Camping', orden: 8 }),
      carpas: cat('carpas', 'camping', { nombre: 'Carpas' }),
    }
    const productos = [prod('p1', 'carpas', { catPath: ['camping', 'carpas'] }), prod('p2', 'luces')]
    const din = calcularGondolasDinamicas({ categorias, productos })
    assert.equal(din.length, 1)
    assert.equal(din[0].id, 'cat-camping')
    assert.equal(din[0].label, 'Camping')
    assert.equal(din[0].catId, 'camping')
    assert.equal(din[0].slot, 0)
    const mapa = mapearProductosAGondolas(productos, categorias, [])
    assert.equal(mapa['cat-camping']?.length, 1)
    assert.equal(mapa.accesorios.some((p) => p.id === 'p1'), false)
    assert.equal(mapa.accesorios.some((p) => p.id === 'p2'), true)
  })

  it('vacía, oculta o borrada desaparece', () => {
    const categorias = { ...baseCats, camping: cat('camping', null, { nombre: 'Camping' }) }
    assert.equal(calcularGondolasDinamicas({ categorias, productos: [] }).length, 0)
    const oculta = { ...categorias, camping: cat('camping', null, { visible: false }) }
    assert.equal(calcularGondolasDinamicas({ categorias: oculta, productos: [prod('p1', 'camping')] }).length, 0)
    const sin = { ...baseCats }
    assert.equal(calcularGondolasDinamicas({ categorias: sin, productos: [prod('p1', 'camping')] }).length, 0)
  })

  it('una raíz cubierta por las fijas no crea góndola y las 14 fijas siguen iguales', () => {
    const productos = [prod('luz', 'luces')]
    assert.equal(calcularGondolasDinamicas({ categorias: baseCats, productos }).length, 0)
    assert.equal(GONDOLAS.length, 14)
    assert.deepEqual(
      GONDOLAS.map((g) => g.id),
      ['ofertas', 'cascos', 'infladores', 'sillitas', 'frenos', 'camaras-bicis', 'camaras-motos', 'pedales', 'ruedas', 'ejes', 'bolilleros', 'transmision', 'accesorios', 'bicicletas'],
    )
  })
})
