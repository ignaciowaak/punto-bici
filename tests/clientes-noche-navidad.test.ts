import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { CLIENTE_RADIO, rutasClientes } from '../src/showroom/clientes-showroom.ts'
import { NOCHE_DESDE_HORA, NOCHE_HASTA_HORA, decidirNoche, esHorarioNocturno, horaArgentina } from '../src/showroom/entorno-noche.ts'
import { ARBOL_POS, ARBOL_RADIO, NAVIDAD, navidadActiva } from '../src/showroom/navidad-campanita.ts'
import { slotsLibres, GONDOLA_DINAMICA } from '../src/showroom/gondolas-dinamicas.ts'

type Caja = { nombre: string; minX: number; maxX: number; minZ: number; maxZ: number }

// Huellas en planta (cm) del salón (mismas que slots-gondolas-dinamicas.test.ts).
const OBSTACULOS: Caja[] = [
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
]

// Los 3 slots dinámicos, desde la definición real.
function slots(): Caja[] {
  const { W, D } = GONDOLA_DINAMICA
  return slotsLibres().map((s, i) => {
    const c = Math.abs(Math.cos(s.rotationY))
    const sn = Math.abs(Math.sin(s.rotationY))
    const hx = (c * W) / 2 + (sn * D) / 2
    const hz = (sn * W) / 2 + (c * D) / 2
    return { nombre: 'slot dinámico ' + i, minX: s.position.x - hx, maxX: s.position.x + hx, minZ: s.position.z - hz, maxZ: s.position.z + hz }
  })
}

// Anillos de piso (marca, radio de hit 22) y spots de cámara guiada (posición de cámara en planta).
const ANILLOS: [string, number, number][] = [
  ['entrada', 665, -900],
  ['izquierda', 628, -1065],
  ['derecha', 702, -1065],
  ['fondo', 665, -1192],
  ['islas', 665, -1048],
  ['resenas', 665, -1240],
]
const RADIO_ANILLO = 22
const SPOTS_CAMARA: [string, number, number][] = [
  ['entrada', 665, -840],
  ['izquierda', 600, -980],
  ['derecha', 730, -980],
  ['fondo', 665, -1105],
  ['islas', 665, -900],
  ['resenas', 665, -960],
]
const RADIO_SPOT = 24
const NACHO: [number, number][] = [[665, -1012], [548, -1010], [538, -1160], [542, -1330], [548, -1392], [548, -1418]]
const RADIO_NACHO = 22
const HOLGURA = 1

type P = [number, number]

function distPuntoCaja(x: number, z: number, c: Caja) {
  const dx = Math.max(c.minX - x, 0, x - c.maxX)
  const dz = Math.max(c.minZ - z, 0, z - c.maxZ)
  return Math.hypot(dx, dz)
}

function distPuntoSeg(p: P, a: P, b: P) {
  const vx = b[0] - a[0]
  const vz = b[1] - a[1]
  const l2 = vx * vx + vz * vz
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vz) / l2))
  return Math.hypot(p[0] - a[0] - t * vx, p[1] - a[1] - t * vz)
}

function orient(a: P, b: P, c: P) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
}

function distSegSeg(a: P, b: P, c: P, d: P) {
  const o1 = orient(a, b, c)
  const o2 = orient(a, b, d)
  const o3 = orient(c, d, a)
  const o4 = orient(c, d, b)
  if (o1 * o2 < 0 && o3 * o4 < 0) return 0
  return Math.min(distPuntoSeg(a, c, d), distPuntoSeg(b, c, d), distPuntoSeg(c, a, b), distPuntoSeg(d, a, b))
}

function distSegCaja(a: P, b: P, c: Caja) {
  const dentro = (p: P) => p[0] >= c.minX && p[0] <= c.maxX && p[1] >= c.minZ && p[1] <= c.maxZ
  if (dentro(a) || dentro(b)) return 0
  const e: [P, P][] = [
    [[c.minX, c.minZ], [c.maxX, c.minZ]],
    [[c.maxX, c.minZ], [c.maxX, c.maxZ]],
    [[c.maxX, c.maxZ], [c.minX, c.maxZ]],
    [[c.minX, c.maxZ], [c.minX, c.minZ]],
  ]
  return Math.min(...e.map(([p, q]) => distSegSeg(a, b, p, q)))
}

function tramos(pts: P[]): [P, P][] {
  const out: [P, P][] = []
  for (let i = 0; i < pts.length - 1; i++) out.push([pts[i], pts[i + 1]])
  if (!out.length && pts.length) out.push([pts[0], pts[0]])
  return out
}

describe('clientes del showroom: recorridos con holgura', () => {
  const rutas = rutasClientes()
  const solidos = [...OBSTACULOS, ...slots()]
  const arbol: Caja = { nombre: 'arbol_navidad', minX: ARBOL_POS.x - ARBOL_RADIO, maxX: ARBOL_POS.x + ARBOL_RADIO, minZ: ARBOL_POS.z - ARBOL_RADIO, maxZ: ARBOL_POS.z + ARBOL_RADIO }

  it('hay 2 o 3 clientes con ids cliente_1..3, waypoints y lookTargets válidos', () => {
    assert.ok(rutas.length >= 2 && rutas.length <= 3)
    rutas.forEach((r, i) => {
      assert.equal(r.id, 'cliente_' + (i + 1))
      assert.ok(r.waypoints.length >= 2)
      assert.ok(r.waypoints.some((w) => w.pausa), r.id + ' sin pausas')
      for (const w of r.waypoints) {
        if (w.pausa) {
          assert.ok(w.lookTarget !== null && r.lookTargets[w.lookTarget], r.id + ' pausa sin lookTarget')
        }
      }
    })
  })

  it('ningún recorrido atraviesa paredes, mostrador, góndolas, slots dinámicos, bicis ni taller', () => {
    for (const r of rutas) {
      const pts = r.waypoints.map((w) => [w.position.x, w.position.z] as P)
      for (const [a, b] of tramos(pts)) {
        for (const c of [...solidos, arbol]) {
          const d = distSegCaja(a, b, c)
          assert.ok(d >= CLIENTE_RADIO + HOLGURA, r.id + ' pasa a ' + d.toFixed(1) + ' de ' + c.nombre)
        }
      }
    }
  })

  it('los recorridos no pisan anillos, spots de cámara, recorrido de Nacho ni su silla', () => {
    for (const r of rutas) {
      const pts = r.waypoints.map((w) => [w.position.x, w.position.z] as P)
      for (const [a, b] of tramos(pts)) {
        for (const [n, x, z] of ANILLOS) {
          const d = distPuntoSeg([x, z], a, b)
          assert.ok(d >= RADIO_ANILLO + CLIENTE_RADIO + HOLGURA, r.id + ' pisa anillo ' + n + ' (' + d.toFixed(1) + ')')
        }
        for (const [n, x, z] of SPOTS_CAMARA) {
          const d = distPuntoSeg([x, z], a, b)
          assert.ok(d >= RADIO_SPOT + CLIENTE_RADIO + HOLGURA, r.id + ' pasa por spot ' + n + ' (' + d.toFixed(1) + ')')
        }
        for (const [c, d] of tramos(NACHO)) {
          const dist = distSegSeg(a, b, c, d)
          assert.ok(dist >= RADIO_NACHO + CLIENTE_RADIO + HOLGURA, r.id + ' cruza recorrido de Nacho (' + dist.toFixed(1) + ')')
        }
      }
    }
  })

  it('los clientes no se cruzan entre sí en el arranque', () => {
    for (let i = 0; i < rutas.length; i++) {
      for (let j = i + 1; j < rutas.length; j++) {
        const a = rutas[i].waypoints[0].position
        const b = rutas[j].waypoints[0].position
        assert.ok(Math.hypot(a.x - b.x, a.z - b.z) >= CLIENTE_RADIO * 2)
      }
    }
  })
})

describe('arbolito de Navidad', () => {
  const arbol: Caja = { nombre: 'arbol_navidad', minX: ARBOL_POS.x - ARBOL_RADIO, maxX: ARBOL_POS.x + ARBOL_RADIO, minZ: ARBOL_POS.z - ARBOL_RADIO, maxZ: ARBOL_POS.z + ARBOL_RADIO }
  const solapan = (a: Caja, b: Caja, m = 0) => a.minX < b.maxX + m && a.maxX > b.minX - m && a.minZ < b.maxZ + m && a.maxZ > b.minZ - m

  it('NAVIDAD es constante exportada y ?navidad=0/1 lo fuerza', () => {
    assert.equal(typeof NAVIDAD, 'boolean')
    assert.equal(navidadActiva(''), NAVIDAD)
    assert.equal(navidadActiva('?navidad=0'), false)
    assert.equal(navidadActiva('?navidad=1'), true)
  })

  it('no tapa góndolas, slots dinámicos, anillos, spots, Nacho ni mostrador', () => {
    for (const c of [...OBSTACULOS, ...slots()]) assert.equal(solapan(arbol, c, 2), false, 'árbol choca con ' + c.nombre)
    for (const [n, x, z] of ANILLOS) assert.ok(distPuntoCaja(x, z, arbol) >= RADIO_ANILLO, 'árbol sobre anillo ' + n)
    for (const [n, x, z] of SPOTS_CAMARA) assert.ok(distPuntoCaja(x, z, arbol) >= RADIO_SPOT, 'árbol sobre spot ' + n)
    for (const [a, b] of tramos(NACHO)) {
      let mejor = Infinity
      for (let k = 0; k <= 200; k++) {
        const x = a[0] + ((b[0] - a[0]) * k) / 200
        const z = a[1] + ((b[1] - a[1]) * k) / 200
        mejor = Math.min(mejor, distPuntoCaja(x, z, arbol))
      }
      assert.ok(mejor >= RADIO_NACHO, 'árbol invade recorrido de Nacho')
    }
  })
})

describe('modo noche por hora de Argentina', () => {
  it('rango 20:00 a 07:00', () => {
    assert.equal(NOCHE_DESDE_HORA, 20)
    assert.equal(NOCHE_HASTA_HORA, 7)
    assert.equal(esHorarioNocturno(19.99), false)
    assert.equal(esHorarioNocturno(20), true)
    assert.equal(esHorarioNocturno(23.5), true)
    assert.equal(esHorarioNocturno(3), true)
    assert.equal(esHorarioNocturno(6.99), true)
    assert.equal(esHorarioNocturno(7), false)
    assert.equal(esHorarioNocturno(12), false)
  })

  it('horaArgentina usa America/Argentina/Buenos_Aires (UTC-3)', () => {
    // 2026-12-29 02:30 UTC = 2026-12-28 23:30 en Argentina
    assert.equal(horaArgentina(new Date('2026-12-29T02:30:00Z')), 23.5)
    // 2026-12-29 13:00 UTC = 10:00 en Argentina
    assert.equal(horaArgentina(new Date('2026-12-29T13:00:00Z')), 10)
  })

  it('?noche y ?hora fuerzan la decisión', () => {
    const dia = new Date('2026-12-29T15:00:00Z') // 12:00 ART
    const noche = new Date('2026-12-29T02:00:00Z') // 23:00 ART
    assert.equal(decidirNoche('', dia).noche, false)
    assert.equal(decidirNoche('', noche).noche, true)
    assert.equal(decidirNoche('?noche=1', dia).noche, true)
    assert.equal(decidirNoche('?noche=0', noche).noche, false)
    assert.equal(decidirNoche('?hora=22', dia).noche, true)
    assert.equal(decidirNoche('?hora=10', noche).noche, false)
    assert.equal(decidirNoche('?hora=6.5', dia).noche, true)
    assert.equal(decidirNoche('?hora=22&noche=0', dia).noche, false)
  })
})
