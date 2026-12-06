import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { formatPrecio, horaCorta } from '../shared/formato.ts'
import { estadoLocal, partesAR } from '../shared/horas.ts'
import { resolverPrecio } from '../shared/promos.ts'
import { buscarIndice, regenerarIndice } from '../shared/buscar.ts'
import { cotizar, leerItemsPedido } from '../shared/pedido.ts'
import { linkSeguro } from '../shared/links.ts'
import { limpiarTelefono, sugerirEmail } from '../shared/validar.ts'
import { manifiestoFirma, partesFirma } from '../shared/firma.ts'
import { claveRedireccion, visibleEnTienda, porId } from '../shared/arbol.ts'
import type { Categoria, Config, Producto, Promo } from '../shared/tipos.ts'

const horarios = {
  lun_vie: { abre: '08:30', cierra: '19:00' },
  sab: { abre: '09:30', cierra: '17:00' },
  dom: { abre: '10:30', cierra: '13:30' },
}

describe('formato y horario', () => {
  it('formatea pesos', () => {
    assert.equal(formatPrecio(34000), '$34.000')
    assert.equal(horaCorta('19:00'), '19 h')
    assert.equal(horaCorta('08:30'), '8:30 h')
  })
  it('abierto, por cerrar, cerrado y feriado en hora de Argentina', () => {
    const viernesMediodia = partesAR(new Date('2026-12-04T15:00:00Z'))
    assert.equal(estadoLocal(viernesMediodia, horarios).codigo, 'abierto')
    const porCerrar = partesAR(new Date('2026-12-04T21:30:00Z'))
    assert.equal(estadoLocal(porCerrar, horarios).codigo, 'por_cerrar')
    const noche = partesAR(new Date('2026-12-04T23:30:00Z'))
    assert.equal(estadoLocal(noche, horarios).codigo, 'cerrado')
    const feriado = partesAR(new Date('2026-12-25T15:00:00Z'))
    assert.equal(estadoLocal(feriado, horarios, { '2026-12-25': { motivo: 'Navidad' } }).codigo, 'feriado')
    const domingoCerrado = partesAR(new Date('2026-12-06T13:00:00Z'))
    assert.equal(estadoLocal(domingoCerrado, horarios).codigo, 'cerrado')
    const domingoAbierto = partesAR(new Date('2026-12-06T15:00:00Z'))
    assert.equal(estadoLocal(domingoAbierto, horarios).codigo, 'abierto')
  })
})

describe('promociones', () => {
  const producto: Producto = {
    id: 'p1',
    slug: 'cadena',
    nombre: 'Cadena',
    catId: 'cadenas',
    catPath: ['repuestos', 'transmision', 'cadenas'],
    precio: 15000,
    stock: 4,
  }
  const promos: Promo[] = [
    { id: 'a', nombre: '10', tipo: 'porcentaje', valor: 10, activa: true, prioridad: 1, alcance: { categorias: ['transmision'] } },
    { id: 'b', nombre: 'fijo', tipo: 'precio_fijo', valor: 11000, activa: true, prioridad: 1, alcance: { productos: ['p1'] } },
  ]
  it('queda el precio más bajo y no se acumula', () => {
    const r = resolverPrecio(producto, promos, Date.parse('2026-12-05T15:00:00Z'))
    assert.equal(r.precio, 11000)
    assert.equal(r.promo?.id, 'b')
    assert.equal(r.porcentaje, 27)
  })
  it('una promo vencida no aplica', () => {
    const vencida: Promo = { ...promos[1], hasta: Date.parse('2026-12-01T00:00:00Z') }
    const r = resolverPrecio(producto, [vencida], Date.parse('2026-12-05T15:00:00Z'))
    assert.equal(r.precio, 15000)
  })
  it('el combo no baja el precio de lista si no tiene valor menor', () => {
    const combo: Promo = { id: 'c', nombre: 'Combo', tipo: 'combo', valor: 0, activa: true, alcance: { productos: ['p1'] } }
    const r = resolverPrecio(producto, [combo])
    assert.equal(r.precio, 15000)
    assert.equal(r.promo?.tipo, 'combo')
  })
})

describe('búsqueda', () => {
  const cats: Record<string, Categoria> = {
    repuestos: { id: 'repuestos', nombre: 'Repuestos', slug: 'repuestos', ruta: 'repuestos', orden: 0, visible: true, tipo: 'arbol', profundidad: 1 },
    frenos: { id: 'frenos', nombre: 'Frenos', slug: 'frenos', parentId: 'repuestos', ruta: 'repuestos/frenos', orden: 0, visible: true, tipo: 'arbol', profundidad: 2 },
    cubiertas: { id: 'cubiertas', nombre: 'Cubiertas', slug: 'cubiertas', parentId: 'repuestos', ruta: 'repuestos/cubiertas', orden: 1, visible: true, tipo: 'arbol', profundidad: 2 },
  }
  const productos: Producto[] = [
    { id: 'a', slug: 'cubierta-r29', nombre: 'Cubierta R29 + Cámara', catId: 'cubiertas', catPath: ['repuestos', 'cubiertas'], precio: 34000, stock: 3, palabras: ['neumatico'] },
    { id: 'b', slug: 'pastillas', nombre: 'Pastillas de freno', catId: 'frenos', catPath: ['repuestos', 'frenos'], precio: 18000, stock: 2 },
  ]
  const sinonimos = { cubierta: ['neumatico', 'goma'], pastillas: ['patines'] }
  const indice = regenerarIndice(productos, cats, sinonimos, [])

  it('ignora tildes y ofrece corrección de una letra', () => {
    const camara = buscarIndice(indice, 'Cámara', sinonimos)
    assert.equal(camara.items.length, 1)
    const typo = buscarIndice(indice, 'cubirta', sinonimos)
    assert.equal(typo.correccion, 'cubierta')
    assert.equal(typo.items[0]?.id, 'a')
  })
  it('no confunde rodados cortos', () => {
    const r28 = buscarIndice(indice, 'r28', sinonimos)
    assert.equal(r28.items.length, 0)
    assert.equal(r28.correccion, null)
    const r29 = buscarIndice(indice, 'r29', sinonimos)
    assert.equal(r29.items[0]?.id, 'a')
  })
  it('respeta el alcance', () => {
    const solo = buscarIndice(indice, 'r29', sinonimos, { ambitoIds: ['frenos'] })
    assert.equal(solo.items.length, 0)
  })
})

describe('pedido y links', () => {
  it('ignora el precio que manda el navegador', () => {
    const config = { envio: { zonas: { z1: { nombre: 'Zona 1', costo: 3500, barrios: ['Centro'] } }, ejemplo: true }, textos: {} } as unknown as Config
    const p: Producto = { id: 'a', slug: 'x', nombre: 'Cubierta', catId: 'c', catPath: ['c'], precio: 34000, stock: 2 }
    const r = cotizar({
      items: [{ id: 'a', cantidad: 1, precioVisto: 1 }],
      entrega: { tipo: 'envio', barrio: 'Centro' },
      productos: [p],
      promos: [],
      config,
    })
    assert.equal(r.lineas[0]?.precio, 34000)
    assert.equal(r.envio, 3500)
    assert.equal(r.total, 37500)
    assert.equal(r.cambios[0]?.tipo, 'precio')
  })
  it('limpia teléfono y sugiere email', () => {
    assert.equal(limpiarTelefono('0223 15 555-1234'), '2235551234')
    assert.equal(sugerirEmail('ana@gmial.com'), 'ana@gmail.com')
  })
  it('rechaza links peligrosos', () => {
    assert.equal(linkSeguro('javascript:alert(1)'), null)
    assert.equal(linkSeguro('/productos'), '/productos')
    assert.equal(linkSeguro('https://wa.me/5492230000000')?.startsWith('https://'), true)
  })
  it('rechaza cantidades rotas y no suma de más el mismo producto', () => {
    const nulo = leerItemsPedido([null])
    const fracción = leerItemsPedido([{ id: 'a', cantidad: 1.5 }])
    const larga = leerItemsPedido([{ id: 'a', variante: 'x'.repeat(5000), cantidad: 1 }])
    assert.equal('error' in nulo && nulo.error, 'items')
    assert.equal('error' in fracción && fracción.error, 'cantidad')
    assert.equal('error' in larga && larga.error, 'variante')
    const repetidos = Array.from({ length: 50 }, () => ({ id: 'a', cantidad: 20 }))
    const leidos = leerItemsPedido(repetidos)
    assert.equal('items' in leidos && leidos.items[0]?.cantidad, 1000)
    const config = { envio: { zonas: {} } } as unknown as Config
    const p: Producto = { id: 'a', slug: 'x', nombre: 'Cubierta', catId: 'c', catPath: ['c'], precio: 100, stock: 100 }
    const r = cotizar({ items: repetidos, entrega: { tipo: 'retiro' }, productos: [p], promos: [], config })
    assert.equal(r.lineas.length, 1)
    assert.equal(r.lineas[0]?.cantidad, 20)
    assert.equal(r.cambios[0]?.tipo, 'stock')
    assert.equal(claveRedireccion('accesorios/asientos'), 'accesorios__asientos')
  })
  it('arma el manifiesto de la firma', () => {
    assert.equal(manifiestoFirma('99', 'abc', '170000'), 'id:99;request-id:abc;ts:170000;')
    assert.deepEqual(partesFirma('ts=170000,v1=dead'), { ts: '170000', v1: 'dead' })
  })
})

describe('categorías vacías', () => {
  it('oculta un departamento sin productos y muestra los enlaces', () => {
    const cats: Record<string, Categoria> = {
      bicis: { id: 'bicis', nombre: 'Bicicletas', slug: 'bicis', ruta: 'bicis', orden: 0, visible: true, tipo: 'arbol', profundidad: 1 },
      rep: { id: 'rep', nombre: 'Repuestos', slug: 'rep', ruta: 'rep', orden: 1, visible: true, tipo: 'arbol', profundidad: 1 },
      srv: { id: 'srv', nombre: 'Servicios', slug: 'srv', ruta: 'srv', orden: 2, visible: true, tipo: 'enlace', href: '/servicios', profundidad: 1 },
    }
    const productos: Producto[] = [{ id: 'p', slug: 'p', nombre: 'X', catId: 'rep', catPath: ['rep'], precio: 10, stock: 1 }]
    const mapa = porId(cats)
    const lista = Object.values(cats)
    assert.equal(visibleEnTienda(cats.bicis, lista, productos, mapa), false)
    assert.equal(visibleEnTienda(cats.rep, lista, productos, mapa), true)
    assert.equal(visibleEnTienda(cats.srv, lista, productos, mapa), true)
  })
})
