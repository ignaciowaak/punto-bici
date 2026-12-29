import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { Categoria, GondolaConfig, Producto, Promo } from '../shared/tipos.ts'
import { GONDOLAS } from '../src/showroom/gondolas.ts'
import { calcularGondolasDinamicas, calcularSeccionesShowroom, gondolasPorDefecto, listarGondolas, mapearProductosAGondolas, resolverGondolaPrincipal, resolverGondolaProducto, ubicacionGondolaProducto } from '../src/showroom/mapa-categorias.ts'
import { construirSemilla } from '../data/semilla.ts'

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

describe('góndolas administradas', () => {
  const categorias: Record<string, Categoria> = {
    ...baseCats,
    camping: cat('camping', null, { nombre: 'Camping' }),
    carpas: cat('carpas', 'camping'),
    chicas: cat('chicas', 'carpas'),
    transmision: cat('transmision', 'repuestos'),
    cadenas: cat('cadenas', 'transmision'),
  }
  const camping: GondolaConfig = { id: 'g-camping', nombre: 'Camping', orden: 20, categorias: { camping: true }, fija: false }

  it('resuelve por asignación forzada, categoría, ancestro y respaldo', () => {
    const gondolas = {
      ...gondolasPorDefecto(),
      'g-camping': camping,
      'g-carpas': { id: 'g-carpas', nombre: 'Carpas', orden: 21, categorias: { carpas: true } },
      'g-empate': { id: 'g-empate', nombre: 'Empate', orden: 22, categorias: { carpas: true } },
    }
    assert.equal(resolverGondolaProducto(prod('a', 'carpas', { gondola: 'cascos' }), categorias, gondolas), 'cascos')
    assert.equal(resolverGondolaProducto(prod('b', 'carpas'), categorias, gondolas), 'g-carpas')
    assert.equal(resolverGondolaProducto(prod('c', 'chicas'), categorias, gondolas), 'g-carpas')
    assert.equal(resolverGondolaProducto(prod('d', 'chicas'), {}, gondolas), 'accesorios')
    assert.equal(resolverGondolaProducto(prod('e', 'desconocida', { catPath: ['camping', 'desconocida'] }), categorias, gondolas), 'g-camping')
    assert.equal(resolverGondolaProducto(prod('f', 'luces'), categorias, gondolas), 'accesorios')
  })

  it('suma ofertas si hay una promoción vigente sin cambiar la ubicación principal', () => {
    const gondolas = { ...gondolasPorDefecto(), 'g-camping': camping }
    const productos = [prod('promo', 'carpas'), prod('vencida', 'carpas')]
    const promos: Promo[] = [
      { id: '1', nombre: 'Promo', tipo: 'porcentaje', valor: 20, activa: true, prioridad: 1, alcance: { productos: ['promo'] } },
      { id: '2', nombre: 'Vieja', tipo: 'porcentaje', valor: 20, activa: true, prioridad: 1, hasta: Date.parse('2020-01-01'), alcance: { productos: ['vencida'] } },
    ]
    const m = mapearProductosAGondolas(productos, categorias, promos, Date.parse('2026-12-28'), gondolas)
    assert.deepEqual(m['g-camping'].map((p) => p.id).sort(), ['promo', 'vencida'])
    assert.deepEqual(m.ofertas.map((p) => p.id), ['promo'])
    assert.deepEqual(ubicacionGondolaProducto(productos[0], { categorias, productos, gondolas }), {
      id: 'g-camping',
      label: 'Camping',
      href: '/?gondola=g-camping',
    })
    const forzada = ubicacionGondolaProducto(prod('x', 'carpas', { gondola: 'ofertas' }), { categorias, productos, gondolas })
    assert.equal(forzada?.id, 'g-camping')
  })

  it('con nodo vacío usa las 14 por defecto y el mismo mapeo anterior', () => {
    const s = construirSemilla()
    const datos = { categorias: s.categorias, productos: Object.values(s.catalogo) }
    const lista = listarGondolas({})
    assert.deepEqual(lista.map((g) => g.id), GONDOLAS.map((g) => g.id))
    assert.deepEqual(lista.map((g) => g.nombre), GONDOLAS.map((g) => g.label))
    assert.equal(gondolasPorDefecto().accesorios.rol, 'respaldo')
    assert.equal(gondolasPorDefecto().ofertas.rol, 'ofertas')

    const extra = [
      ...datos.productos,
      prod('camara-bici', 'accesorios', { nombre: 'Cámara de bicicleta' }),
      prod('camara-moto', 'accesorios', { nombre: 'Cámara de moto' }),
      prod('pedal', 'accesorios', { nombre: 'Pedales' }),
    ]
    const categoriasExtra = { ...s.categorias }
    const promos = Object.values(s.promociones ?? {})
    const ahora = Date.parse('2026-12-28')
    const m = mapearProductosAGondolas(extra, categoriasExtra, promos, ahora, {})
    for (const g of GONDOLAS) {
      const esperado = m[g.id].map((p) => p.id)
      if (g.id === 'ofertas') continue
      const e2 = extra
        .filter((p) => esperadoTodo(p) && resolverGondolaPrincipal(p, categoriasExtra) === g.id)
        .map((p) => p.id)
      assert.deepEqual([...esperado].sort(), [...e2].sort())
    }
    function esperadoTodo(p: Producto) {
      return p.visible !== false && Object.values(m).some((arr) => arr.some((x) => x.id === p.id))
    }
    assert.deepEqual(calcularSeccionesShowroom({ ...datos, gondolas: null }), [...GONDOLAS])
    assert.deepEqual(
      mapearProductosAGondolas(datos.productos, s.categorias, promos, ahora, gondolasPorDefecto()),
      mapearProductosAGondolas(datos.productos, s.categorias, promos, ahora, null),
    )
  })

  it('una categoría nueva sin góndola no crea una góndola', () => {
    const productos = [prod('p1', 'carpas')]
    assert.equal(calcularGondolasDinamicas({ categorias, productos }).length, 0)
    const gondolas = gondolasPorDefecto()
    assert.equal(calcularGondolasDinamicas({ categorias, productos, gondolas }).length, 0)
    const m = mapearProductosAGondolas(productos, categorias, [], Date.now(), gondolas)
    assert.deepEqual(m.accesorios.map((p) => p.id), ['p1'])
    const con = calcularGondolasDinamicas({ categorias, productos, gondolas: { ...gondolas, 'g-camping': camping } })
    assert.deepEqual(con.map((g) => [g.id, g.slot]), [['g-camping', 0]])
  })

  it('oculta góndolas vacías y archivadas', () => {
    const productos = [prod('p1', 'cadenas', { gondola: 'g-camping' })]
    const gondolas: Record<string, GondolaConfig> = { ...gondolasPorDefecto(), 'g-camping': camping }
    let secciones = calcularSeccionesShowroom({ categorias, productos, gondolas }).map((g) => g.id as string)
    assert.ok(secciones.includes('g-camping'))
    assert.ok(!secciones.includes('frenos'))

    const archivadas = {
      ...gondolas,
      'g-camping': { ...camping, archivada: true },
      transmision: { ...gondolas.transmision, archivada: true },
    }
    secciones = calcularSeccionesShowroom({ categorias, productos, gondolas: archivadas }).map((g) => g.id as string)
    assert.ok(!secciones.includes('g-camping'))
    assert.ok(!secciones.includes('transmision'))
    assert.equal(resolverGondolaProducto(productos[0], categorias, archivadas), 'accesorios')
    assert.equal(calcularGondolasDinamicas({ categorias, productos: [], gondolas }).length, 0)
  })
})

describe('góndola nueva suma sin sacar de la de siempre', () => {
  it('el producto aparece en la góndola nueva y en su góndola fija', () => {
    const cats: Record<string, Categoria> = {
      repuestos: cat('repuestos'),
      cadenas: cat('cadenas', 'repuestos'),
      accesorios: cat('accesorios'),
      punos: cat('punos', 'accesorios'),
    }
    const guardadas: Record<string, GondolaConfig> = {
      ...gondolasPorDefecto(),
      'g-qa': { id: 'g-qa', nombre: 'QA', orden: 99, categorias: { cadenas: true, punos: true } },
    }
    const ps = [
      prod('cad', 'cadenas', { catPath: ['repuestos', 'cadenas'] }),
      prod('pun', 'punos', { catPath: ['accesorios', 'punos'] }),
    ]
    const r = mapearProductosAGondolas(ps, cats, [], Date.now(), guardadas)
    assert.ok(r['g-qa'].some((p) => p.id === 'cad'))
    assert.ok(r['g-qa'].some((p) => p.id === 'pun'))
    assert.ok(r['transmision'].some((p) => p.id === 'cad'))
    assert.ok(r['accesorios'].some((p) => p.id === 'pun'))
  })
})

describe('góndola nueva con categoría de una fija existente', () => {
  it('Cadenas en g-qa crea la góndola dinámica y la muestra en secciones', () => {
    const cats: Record<string, Categoria> = { repuestos: cat('repuestos'), cadenas: cat('cadenas', 'repuestos') }
    const gondolas: Record<string, GondolaConfig> = {
      ...gondolasPorDefecto(),
      'g-qa-admin': { id: 'g-qa-admin', nombre: 'QA', orden: 99, categorias: { cadenas: true } },
    }
    const datos = { categorias: cats, productos: [prod('cad', 'cadenas', { catPath: ['repuestos', 'cadenas'] })], gondolas, promos: [] }
    assert.ok(calcularGondolasDinamicas(datos).some((g) => g.id === 'g-qa-admin'))
    assert.ok(calcularSeccionesShowroom(datos).some((g) => g.id === 'g-qa-admin'))
  })
})
