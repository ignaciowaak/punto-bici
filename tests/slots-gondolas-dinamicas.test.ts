import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { GONDOLA_DINAMICA, slotsLibres, tipoPropParaCategoria, urlMiniatura } from '../src/showroom/gondolas-dinamicas.ts'

type Caja = { nombre: string; minX: number; maxX: number; minZ: number; maxZ: number }

// Huellas en planta (cm) de lo existente en el salón, medidas sobre la escena en 6823a86.
const EXISTENTE: Caja[] = [
  { nombre: 'pared izq', minX: 440, maxX: 459, minZ: -1510, maxZ: -815 },
  { nombre: 'pared der', minX: 872, maxX: 890, minZ: -1510, maxZ: -815 },
  { nombre: 'pared fondo', minX: 440, maxX: 890, minZ: -1515, maxZ: -1501 },
  { nombre: 'frente vidriado', minX: 440, maxX: 890, minZ: -821, maxZ: -800 },
  { nombre: 'gondola_ruedas', minX: 459, maxX: 479, minZ: -1017, maxZ: -913 },
  { nombre: 'gondola_camaras-bicis', minX: 459, maxX: 479, minZ: -1147, maxZ: -1043 },
  { nombre: 'gondola_camaras-motos', minX: 459, maxX: 479, minZ: -1277, maxZ: -1173 },
  { nombre: 'gondola_sillitas', minX: 459, maxX: 479, minZ: -1407, maxZ: -1303 },
  { nombre: 'gondola_cascos', minX: 852, maxX: 872, minZ: -1017, maxZ: -913 },
  { nombre: 'gondola_infladores', minX: 852, maxX: 872, minZ: -1147, maxZ: -1043 },
  { nombre: 'gondola_frenos', minX: 852, maxX: 872, minZ: -1277, maxZ: -1173 },
  { nombre: 'gondola_pedales', minX: 852, maxX: 872, minZ: -1407, maxZ: -1303 },
  { nombre: 'gondola_ejes', minX: 493, maxX: 597, minZ: -1501, maxZ: -1481 },
  { nombre: 'gondola_bolilleros', minX: 613, maxX: 717, minZ: -1501, maxZ: -1481 },
  { nombre: 'gondola_transmision', minX: 733, maxX: 837, minZ: -1501, maxZ: -1481 },
  { nombre: 'gondola_ofertas', minX: 569, maxX: 643, minZ: -1093, maxZ: -1067 },
  { nombre: 'gondola_accesorios', minX: 687, maxX: 761, minZ: -1093, maxZ: -1067 },
  { nombre: 'bici exhibida izq', minX: 497.5, maxX: 572.5, minZ: -914.9, maxZ: -855.1 },
  { nombre: 'bici exhibida der', minX: 757.5, maxX: 832.5, minZ: -914.9, maxZ: -855.1 },
  { nombre: 'bici exhibida fondo', minX: 762.2, maxX: 837.8, minZ: -1453.7, maxZ: -1396.3 },
  { nombre: 'mostrador', minX: 596, maxX: 734, minZ: -1331, maxZ: -1299 },
  { nombre: 'Noe', minX: 623, maxX: 657, minZ: -1356, maxZ: -1336 },
  { nombre: 'Juan', minX: 681, maxX: 707, minZ: -1357, maxZ: -1332 },
  { nombre: 'silla_nacho', minX: 533, maxX: 563, minZ: -1434, maxZ: -1403 },
  { nombre: 'taller', minX: 459.5, maxX: 498, minZ: -1466, maxZ: -1430 },
  { nombre: 'rueda_taller_spin', minX: 491, maxX: 521, minZ: -1446, maxZ: -1422 },
  { nombre: 'anillo entrada', minX: 643, maxX: 687, minZ: -922, maxZ: -878 },
  { nombre: 'anillo izquierda', minX: 606, maxX: 650, minZ: -1087, maxZ: -1043 },
  { nombre: 'anillo derecha', minX: 680, maxX: 724, minZ: -1087, maxZ: -1043 },
  { nombre: 'anillo fondo', minX: 643, maxX: 687, minZ: -1214, maxZ: -1170 },
  { nombre: 'anillo islas', minX: 643, maxX: 687, minZ: -1070, maxZ: -1026 },
  { nombre: 'anillo resenas', minX: 643, maxX: 687, minZ: -1262, maxZ: -1218 },
]

// Recorrido de Nacho (walkWaypoints) con radio de 22 cm.
const NACHO: [number, number][] = [[665, -1012], [548, -1010], [538, -1160], [542, -1330], [548, -1392], [548, -1418]]
const RADIO_NACHO = 22

function huellaSlot(i: number): Caja {
  const s = slotsLibres()[i]
  const { W, D } = GONDOLA_DINAMICA
  const c = Math.cos(s.rotationY)
  const sn = Math.sin(s.rotationY)
  const hx = (Math.abs(c) * W) / 2 + (Math.abs(sn) * D) / 2
  const hz = (Math.abs(sn) * W) / 2 + (Math.abs(c) * D) / 2
  return { nombre: 'slot ' + i, minX: s.position.x - hx, maxX: s.position.x + hx, minZ: s.position.z - hz, maxZ: s.position.z + hz }
}

function solapan(a: Caja, b: Caja, margen = 0) {
  return a.minX < b.maxX + margen && a.maxX > b.minX - margen && a.minZ < b.maxZ + margen && a.maxZ > b.minZ - margen
}

function distSegmentoCaja(a: [number, number], b: [number, number], c: Caja) {
  // muestreo fino del segmento; alcanza para validar holgura
  let mejor = Infinity
  for (let k = 0; k <= 400; k++) {
    const x = a[0] + ((b[0] - a[0]) * k) / 400
    const z = a[1] + ((b[1] - a[1]) * k) / 400
    const dx = Math.max(c.minX - x, 0, x - c.maxX)
    const dz = Math.max(c.minZ - z, 0, z - c.maxZ)
    mejor = Math.min(mejor, Math.hypot(dx, dz))
  }
  return mejor
}

describe('slots de góndolas dinámicas', () => {
  const slots = slotsLibres()

  it('hay entre 1 y 6 slots dentro del salón, apoyados en el piso', () => {
    assert.ok(slots.length >= 1 && slots.length <= 6)
    for (const s of slots) {
      assert.equal(s.position.y, GONDOLA_DINAMICA.FLOOR)
      assert.ok(s.position.x > 459 && s.position.x < 872)
      assert.ok(s.position.z < -821 && s.position.z > -1501)
    }
  })

  it('ningún slot intersecta lo existente ni el recorrido de Nacho', () => {
    for (let i = 0; i < slots.length; i++) {
      const h = huellaSlot(i)
      for (const e of EXISTENTE) assert.equal(solapan(h, e), false, h.nombre + ' choca con ' + e.nombre)
      for (let k = 0; k < NACHO.length - 1; k++) {
        assert.ok(distSegmentoCaja(NACHO[k], NACHO[k + 1], h) >= RADIO_NACHO, h.nombre + ' invade el recorrido de Nacho')
      }
    }
  })

  it('los slots no se pisan entre sí y dejan pasillo >= 90 cm al frente', () => {
    for (let i = 0; i < slots.length; i++) {
      for (let j = i + 1; j < slots.length; j++) assert.equal(solapan(huellaSlot(i), huellaSlot(j), 30), false)
    }
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i]
      const h = huellaSlot(i)
      const fx = Math.sin(s.rotationY)
      const fz = Math.cos(s.rotationY)
      // franja de 90 cm delante del frente, del ancho de la góndola
      const frente: Caja = { nombre: 'frente', minX: h.minX, maxX: h.maxX, minZ: h.minZ, maxZ: h.maxZ }
      if (Math.abs(fx) > 0.5) {
        if (fx > 0) frente.minX = h.maxX, frente.maxX = h.maxX + 90
        else frente.maxX = h.minX, frente.minX = h.minX - 90
      } else {
        if (fz > 0) frente.minZ = h.maxZ, frente.maxZ = h.maxZ + 90
        else frente.maxZ = h.minZ, frente.minZ = h.minZ - 90
      }
      for (const e of EXISTENTE) assert.equal(solapan(frente, e), false, 'pasillo al frente de slot ' + i + ' bloqueado por ' + e.nombre)
      for (let j = 0; j < slots.length; j++) if (j !== i) assert.equal(solapan(frente, huellaSlot(j)), false)
    }
  })
})

describe('props y miniaturas de góndolas dinámicas', () => {
  it('mapea la categoría a un prop', () => {
    assert.equal(tipoPropParaCategoria('Cubiertas y Llantas'), 'rueda')
    assert.equal(tipoPropParaCategoria('Luces LED'), 'linterna')
    assert.equal(tipoPropParaCategoria('Herramientas'), 'llave')
    assert.equal(tipoPropParaCategoria('Guantes'), 'prenda')
    assert.equal(tipoPropParaCategoria('Candados'), 'candado')
    assert.equal(tipoPropParaCategoria('Alforjas'), 'bolso')
    assert.equal(tipoPropParaCategoria('Lubricantes'), 'botella')
    assert.equal(tipoPropParaCategoria('Cadenas'), 'cadena')
    assert.equal(tipoPropParaCategoria('Nutrición'), 'caja')
  })

  it('pide miniatura w_256 solo en Cloudinary', () => {
    assert.equal(
      urlMiniatura('https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_400/v12/prod/foto.jpg'),
      'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_256/v12/prod/foto.jpg',
    )
    assert.equal(urlMiniatura('https://ejemplo.com/foto.jpg'), 'https://ejemplo.com/foto.jpg')
  })
})
