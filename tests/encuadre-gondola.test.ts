import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { encuadrarGondola, LIMITES_SALON, type CajaObstaculo } from '../src/showroom/encuadre-gondola.ts'

const salon: CajaObstaculo[] = [
  { id: 'pared_izq', minX: 440, maxX: 459, minY: 0, maxY: 200, minZ: -1510, maxZ: -815 },
  { id: 'pared_der', minX: 872, maxX: 890, minY: 0, maxY: 200, minZ: -1510, maxZ: -815 },
  { id: 'pared_fondo', minX: 440, maxX: 890, minY: 0, maxY: 200, minZ: -1515, maxZ: -1501 },
  { id: 'frente', minX: 440, maxX: 890, minY: 0, maxY: 200, minZ: -821, maxZ: -800 },
  { id: 'gondola_cascos', minX: 852, maxX: 872, minY: 30, maxY: 137, minZ: -1017, maxZ: -913 },
  { id: 'gondola_infladores', minX: 852, maxX: 872, minY: 30, maxY: 137, minZ: -1147, maxZ: -1043 },
  { id: 'gondola_frenos', minX: 852, maxX: 872, minY: 30, maxY: 137, minZ: -1277, maxZ: -1173 },
  { id: 'gondola_pedales', minX: 852, maxX: 872, minY: 30, maxY: 137, minZ: -1407, maxZ: -1303 },
  { id: 'gondola_ofertas', minX: 569, maxX: 643, minY: 30, maxY: 97, minZ: -1093, maxZ: -1067 },
  { id: 'gondola_accesorios', minX: 687, maxX: 761, minY: 30, maxY: 97, minZ: -1093, maxZ: -1067 },
  { id: 'mostrador', minX: 596, maxX: 734, minY: 30, maxY: 72, minZ: -1331, maxZ: -1299 },
  { id: 'bici_der', minX: 757.5, maxX: 832.5, minY: 30, maxY: 76, minZ: -914.9, maxZ: -855.1 },
  { id: 'bici_fondo', minX: 762.2, maxX: 837.8, minY: 30, maxY: 76, minZ: -1453.7, maxZ: -1396.3 },
]

const slots = [
  { z: -1318, id: 'dyn0' },
  { z: -1175, id: 'dyn1' },
  { z: -985, id: 'dyn2' },
]

function pedidoSlot(z: number, id: string, compact: boolean) {
  const propias: CajaObstaculo[] = slots.map((s) => ({
    id: s.id,
    minX: 736,
    maxX: 756,
    minY: 30,
    maxY: 130,
    minZ: s.z - 42,
    maxZ: s.z + 42,
  }))
  return {
    centro: { x: 746, y: 92, z },
    frente: { x: 1, z: 0 },
    ancla: { x: 760, y: 138, z },
    camY: 120,
    compact,
    objetivoId: id,
    obstaculos: [...salon, ...propias],
    limites: LIMITES_SALON,
  }
}

describe('encuadre automático de góndolas', () => {
  it('mantiene el frente cuando la distancia preferida entra y queda libre', () => {
    const r = encuadrarGondola({
      centro: { x: 665, y: 92, z: -1100 },
      frente: { x: 0, z: 1 },
      ancla: { x: 665, y: 120, z: -1080 },
      camY: 120,
      compact: false,
      obstaculos: [],
      limites: LIMITES_SALON,
    })
    assert.equal(r.libre, true)
    assert.equal(r.anguloDeg, 0)
    assert.ok(r.distancia >= 150 && r.distancia <= 190)
    assert.ok(r.pos.z > -1100)
    assert.equal(r.pos.y, 120)
  })

  for (const slot of slots) {
    for (const compact of [false, true]) {
      it('slot dinámico z=' + slot.z + (compact ? ' mobile' : ' desktop') + ' queda dentro y libre', () => {
        const pedido = pedidoSlot(slot.z, slot.id, compact)
        const frontalX = 746 + 180
        assert.ok(frontalX > LIMITES_SALON.maxX, 'el frente a 180 cae fuera')
        const r = encuadrarGondola(pedido)
        assert.equal(r.libre, true)
        assert.ok(r.pos.x >= LIMITES_SALON.minX && r.pos.x <= LIMITES_SALON.maxX)
        assert.ok(r.pos.z >= LIMITES_SALON.minZ && r.pos.z <= LIMITES_SALON.maxZ)
        assert.ok(r.pos.x < 852, 'no queda detrás de la pared derecha')
        assert.ok(r.pos.x > 756, 'queda del lado del frente, no detrás de la góndola')
        assert.ok(r.distancia >= 110, 'distancia ' + r.distancia)
        assert.equal(r.pos.y, 120)
        assert.notEqual(r.anguloDeg, 0)
      })
    }
  }
})
