import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { Categoria, Producto, Promo } from '../shared/tipos.ts'
import { detectarGondolaEnNodo, GONDOLAS } from '../src/showroom/gondolas.ts'
import { mapearProductosAGondolas, resolverGondolaPrincipal } from '../src/showroom/mapa-categorias.ts'

function cat(id: string, parentId: string | null = null, extras: Partial<Categoria> = {}): Categoria {
  return {
    id,
    nombre: id,
    slug: id,
    parentId,
    ruta: parentId ? `${parentId}/${id}` : id,
    orden: 1,
    visible: true,
    tipo: 'arbol',
    profundidad: parentId ? 1 : 0,
    ...extras,
  }
}

const CATEGORIAS: Record<string, Categoria> = {
  repuestos: cat('repuestos'),
  accesorios: cat('accesorios'),
  indumentaria: cat('indumentaria'),
  bicicletas: cat('bicicletas'),
  mtb: cat('mtb', 'bicicletas'),
  ruta: cat('ruta', 'bicicletas'),
  urbana: cat('urbana', 'bicicletas'),
  infantiles: cat('infantiles', 'bicicletas'),
  electricas: cat('electricas', 'bicicletas'),
  'cubiertas-y-camaras': cat('cubiertas-y-camaras', 'repuestos'),
  cubiertas: cat('cubiertas', 'cubiertas-y-camaras'),
  'combos-cubierta': cat('combos-cubierta', 'cubiertas-y-camaras'),
  camaras: cat('camaras', 'cubiertas-y-camaras'),
  'ruedas-y-mazas': cat('ruedas-y-mazas', 'repuestos'),
  ejes: cat('ejes', 'ruedas-y-mazas'),
  mazas: cat('mazas', 'ruedas-y-mazas'),
  horquillas: cat('horquillas', 'repuestos'),
  'juegos-direccion': cat('juegos-direccion', 'horquillas'),
  transmision: cat('transmision', 'repuestos'),
  cadenas: cat('cadenas', 'transmision'),
  'cables-cambio': cat('cables-cambio', 'transmision'),
  pedales: cat('pedales', 'transmision'),
  frenos: cat('frenos', 'repuestos'),
  'cables-freno': cat('cables-freno', 'frenos'),
  pastillas: cat('pastillas', 'frenos'),
  discos: cat('discos', 'frenos'),
  calipers: cat('calipers', 'frenos'),
  manetas: cat('manetas', 'frenos'),
  zapatas: cat('zapatas', 'frenos'),
  liquido: cat('liquido', 'frenos'),
  asientos: cat('asientos', 'accesorios'),
  sillines: cat('sillines', 'asientos'),
  'fundas-asiento': cat('fundas-asiento', 'asientos'),
  abrazaderas: cat('abrazaderas', 'asientos'),
  tijas: cat('tijas', 'asientos'),
  bombas: cat('bombas', 'accesorios'),
  cascos: cat('cascos', 'indumentaria'),
  luces: cat('luces', 'accesorios'),
  'otros-repuestos': cat('otros-repuestos', 'repuestos'),
  servicios: cat('servicios', null, { tipo: 'enlace' }),
  archivada: cat('archivada', null, { archivado: true }),
}

function prod(id: string, nombre: string, catId: string, extras: Partial<Producto> = {}): Producto {
  return {
    id,
    slug: id,
    nombre,
    catId,
    catPath: [catId],
    precio: 10000,
    stock: 5,
    visible: true,
    ...extras,
  }
}

describe('showroom 3D · mapa de categorías y góndolas', () => {
  it('define las 14 secciones exactas (13 góndolas + bicicletas)', () => {
    assert.equal(GONDOLAS.length, 14)
    const ids = GONDOLAS.map((g) => g.id)
    for (const esperado of [
      'ruedas',
      'ejes',
      'bolilleros',
      'transmision',
      'frenos',
      'camaras-bicis',
      'camaras-motos',
      'sillitas',
      'infladores',
      'cascos',
      'pedales',
      'ofertas',
      'accesorios',
      'bicicletas',
    ]) {
      assert.ok(ids.includes(esperado as (typeof ids)[number]), `falta ${esperado}`)
    }
  })

  it('mapea todas las categorías principales correctamente', () => {
    const productos: Producto[] = [
      prod('p-rueda', 'Cubierta 29x2.10', 'cubiertas'),
      prod('p-combo', 'Combo Cubierta + Cámara 29', 'combos-cubierta'),
      prod('p-eje', 'Eje trasero 10mm', 'ejes'),
      prod('p-maza', 'Maza aluminio 36h', 'mazas'),
      prod('p-bolillero', 'Juego de dirección integrado', 'juegos-direccion'),
      prod('p-caja', 'Caja pedalera sellada 122mm', 'otros-repuestos'),
      prod('p-cadena', 'Cadena 8v Shimano', 'cadenas'),
      prod('p-cable-freno', 'Cable y funda freno', 'cables-freno'),
      prod('p-cable-cambio', 'Cable cambio teflonado', 'cables-cambio'),
      prod('p-cam-bici', 'Cámara 29x2.10 válvula auto', 'camaras'),
      prod('p-cam-moto', 'Cámara moto 2.75-18 reforzada', 'camaras'),
      prod('p-sillin', 'Asiento MTB Antiprostático', 'sillines'),
      prod('p-funda', 'Funda de gel para asiento', 'fundas-asiento'),
      prod('p-inflador', 'Bomba de pie 160 PSI', 'bombas'),
      prod('p-casco', 'Casco Urbano Matte Black', 'cascos'),
      prod('p-pedal', 'Pedales plataforma aluminio', 'pedales'),
      prod('p-luz', 'Luz LED trasera recargable', 'luces'),
      prod('p-abrazadera', 'Abrazadera cierre rápido 31.8', 'abrazaderas'),
      prod('p-tija', 'Tija aluminio 27.2', 'tijas'),
      prod('p-bici-mtb', 'Bicicleta MTB Rodado 29', 'mtb'),
      prod('p-bici-urbana', 'Bicicleta Urbana Paseo', 'urbana'),
      prod('p-bici-elec', 'Bicicleta Eléctrica', 'electricas'),
    ]

    const mapa = mapearProductosAGondolas(productos, CATEGORIAS, [], Date.parse('2026-12-28T12:00:00Z'))

    assert.deepEqual(mapa.ruedas.map((p) => p.id).sort(), ['p-combo', 'p-rueda'])
    assert.deepEqual(mapa.ejes.map((p) => p.id).sort(), ['p-eje', 'p-maza'])
    assert.deepEqual(mapa.bolilleros.map((p) => p.id).sort(), ['p-bolillero', 'p-caja'])
    assert.deepEqual(mapa.transmision.map((p) => p.id), ['p-cadena'])
    assert.deepEqual(mapa.frenos.map((p) => p.id).sort(), ['p-cable-cambio', 'p-cable-freno'])
    assert.deepEqual(mapa['camaras-bicis'].map((p) => p.id), ['p-cam-bici'])
    assert.deepEqual(mapa['camaras-motos'].map((p) => p.id), ['p-cam-moto'])
    assert.deepEqual(mapa.sillitas.map((p) => p.id).sort(), ['p-funda', 'p-sillin'])
    assert.deepEqual(mapa.infladores.map((p) => p.id), ['p-inflador'])
    assert.deepEqual(mapa.cascos.map((p) => p.id), ['p-casco'])
    assert.deepEqual(mapa.pedales.map((p) => p.id), ['p-pedal'])
    assert.deepEqual(mapa.bicicletas.map((p) => p.id).sort(), ['p-bici-elec', 'p-bici-mtb', 'p-bici-urbana'])
    assert.deepEqual(mapa.accesorios.map((p) => p.id).sort(), ['p-abrazadera', 'p-luz', 'p-tija'])
  })

  it('manda todos los frenos no-cable (pastillas, discos, herraduras, calipers, manetas, zapatas) a frenos', () => {
    const frenosNoCable: Producto[] = [
      prod('f1', 'Pastillas de freno semimetálicas', 'pastillas'),
      prod('f2', 'Disco rotor 160mm 6 tornillos', 'discos'),
      prod('f3', 'Caliper mecánico delantero', 'calipers'),
      prod('f4', 'Maneta de freno aluminio', 'manetas'),
      prod('f5', 'Zapatas V-brake par', 'zapatas'),
      prod('f6', 'Líquido mineral freno hidráulico', 'liquido'),
      prod('f7', 'Herradura de freno ruta', 'otros-repuestos'),
    ]
    for (const p of frenosNoCable) {
      assert.equal(resolverGondolaPrincipal(p, CATEGORIAS), 'frenos', p.nombre)
    }
  })

  it('incluye productos con promo vigente en ofertas sin sacarlos de su góndola principal', () => {
    const p1 = prod('p-promo', 'Cadena 9v', 'cadenas', { precio: 20000 })
    const p2 = prod('p-normal', 'Casco Ruta', 'cascos', { precio: 40000 })
    const promos: Promo[] = [
      {
        id: 'pr1',
        nombre: '20% OFF Cadenas',
        tipo: 'porcentaje',
        valor: 20,
        activa: true,
        prioridad: 1,
        alcance: { productos: ['p-promo'] },
      },
      {
        id: 'pr-vencida',
        nombre: 'Vencida',
        tipo: 'porcentaje',
        valor: 50,
        activa: true,
        prioridad: 1,
        hasta: Date.parse('2020-01-01T00:00:00Z'),
        alcance: { productos: ['p-normal'] },
      },
    ]

    const mapa = mapearProductosAGondolas([p1, p2], CATEGORIAS, promos, Date.parse('2026-12-28T12:00:00Z'))
    assert.deepEqual(mapa.transmision.map((p) => p.id), ['p-promo'])
    assert.deepEqual(mapa.cascos.map((p) => p.id), ['p-normal'])
    assert.deepEqual(mapa.ofertas.map((p) => p.id), ['p-promo'])
  })

  it('excluye productos no públicos, categorías archivadas y enlaces de servicios', () => {
    const productos: Producto[] = [
      prod('oculto', 'Oculto', 'cadenas', { visible: false }),
      prod('en-archivada', 'Archivado', 'archivada'),
      prod('en-enlace', 'Service', 'servicios'),
      prod('ok', 'Visible', 'cadenas'),
    ]
    const mapa = mapearProductosAGondolas(productos, CATEGORIAS, [])
    assert.deepEqual(mapa.transmision.map((p) => p.id), ['ok'])
    assert.equal(mapa.accesorios.length, 0)
  })

  it('detecta góndola por nombre gondola_<id>, ancestro y userData.section en orden de prioridad', () => {
    const padre = { name: 'gondola_frenos', userData: { section: 'accesorios' } }
    const hijo = { name: 'mesh_01', parent: padre, userData: { section: 'ruedas' } }
    assert.equal(detectarGondolaEnNodo(hijo), 'frenos')

    const soloUserData = { name: 'bike_display', userData: { section: 'bicicletas' } }
    const ruedaHija = { name: 'wheel', parent: soloUserData }
    assert.equal(detectarGondolaEnNodo(ruedaHija), 'bicicletas')

    assert.equal(detectarGondolaEnNodo({ name: 'gondola_invalida' }), null)
  })
})
