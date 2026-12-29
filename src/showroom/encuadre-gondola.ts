/**
 * Encuadre automático de góndolas.
 * Elige una posición de cámara delante de la góndola, dentro del local,
 * y si el frente no entra, prueba ángulos oblicuos a lo largo del pasillo.
 * Función pura: sin Three.js ni DOM, para poder testearla.
 */

export type Vec3 = { x: number; y: number; z: number }

export type CajaObstaculo = {
  id?: string
  minX: number
  maxX: number
  minY: number
  maxY: number
  minZ: number
  maxZ: number
}

export type LimitesInterior = {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

export type PedidoEncuadre = {
  centro: Vec3
  /** Normal horizontal del frente de la góndola. */
  frente: { x: number; z: number }
  ancla: Vec3
  camY: number
  compact: boolean
  objetivoId?: string
  obstaculos: CajaObstaculo[]
  limites: LimitesInterior
}

export type EncuadreGondola = {
  pos: Vec3
  tgt: Vec3
  distancia: number
  anguloDeg: number
  libre: boolean
}

const DIST_PREFERIDA = 170
const DIST_COMODA_MIN = 150
const DIST_MINIMA = 110
const MARGEN_CAMARA = 12
const ANGULOS = [0, 18, -18, 32, -32, 46, -46, 58, -58, 70, -70]

function norm2(x: number, z: number) {
  const l = Math.hypot(x, z) || 1
  return { x: x / l, z: z / l }
}

function dentroLimites(x: number, z: number, lim: LimitesInterior) {
  return x >= lim.minX && x <= lim.maxX && z >= lim.minZ && z <= lim.maxZ
}

function dentroCaja(p: Vec3, b: CajaObstaculo, margen: number) {
  return (
    p.x > b.minX - margen &&
    p.x < b.maxX + margen &&
    p.z > b.minZ - margen &&
    p.z < b.maxZ + margen &&
    p.y > b.minY - 2 &&
    p.y < b.maxY + 2
  )
}

/** Intersección segmento-AABB (slab). */
export function segmentoCortaCaja(a: Vec3, b: Vec3, caja: CajaObstaculo, margen = 0) {
  let t0 = 0
  let t1 = 1
  const ejes: [number, number, number, number][] = [
    [a.x, b.x - a.x, caja.minX - margen, caja.maxX + margen],
    [a.y, b.y - a.y, caja.minY - margen, caja.maxY + margen],
    [a.z, b.z - a.z, caja.minZ - margen, caja.maxZ + margen],
  ]
  for (const [origen, dir, min, max] of ejes) {
    if (Math.abs(dir) < 1e-9) {
      if (origen < min || origen > max) return false
      continue
    }
    let ta = (min - origen) / dir
    let tb = (max - origen) / dir
    if (ta > tb) {
      const tmp = ta
      ta = tb
      tb = tmp
    }
    if (ta > t0) t0 = ta
    if (tb < t1) t1 = tb
    if (t0 > t1) return false
  }
  return true
}

function esPropio(caja: CajaObstaculo, objetivoId?: string) {
  return !!objetivoId && caja.id === objetivoId
}

function posicionLibre(p: Vec3, pedido: PedidoEncuadre) {
  if (!dentroLimites(p.x, p.z, pedido.limites)) return false
  for (const caja of pedido.obstaculos) {
    if (esPropio(caja, pedido.objetivoId)) continue
    if (dentroCaja(p, caja, MARGEN_CAMARA)) return false
  }
  return true
}

function vistaLibre(desde: Vec3, pedido: PedidoEncuadre) {
  const hasta = pedido.ancla
  for (const caja of pedido.obstaculos) {
    if (esPropio(caja, pedido.objetivoId)) continue
    // Acortar el rayo para no contar el propio ancla si cae dentro de otra caja por error.
    const dir = { x: hasta.x - desde.x, y: hasta.y - desde.y, z: hasta.z - desde.z }
    const fin = {
      x: desde.x + dir.x * 0.96,
      y: desde.y + dir.y * 0.96,
      z: desde.z + dir.z * 0.96,
    }
    if (segmentoCortaCaja(desde, fin, caja)) return false
  }
  return true
}

function candidato(pedido: PedidoEncuadre, dist: number, anguloDeg: number): Vec3 {
  const f = norm2(pedido.frente.x, pedido.frente.z)
  const rad = (anguloDeg * Math.PI) / 180
  const c = Math.cos(rad)
  const s = Math.sin(rad)
  // Rotar la normal en el plano XZ.
  const dx = f.x * c - f.z * s
  const dz = f.x * s + f.z * c
  return {
    x: pedido.centro.x + dx * dist,
    y: pedido.camY,
    z: pedido.centro.z + dz * dist,
  }
}

function puntaje(dist: number, anguloDeg: number) {
  const falta = Math.max(0, DIST_COMODA_MIN - dist)
  const sobra = Math.max(0, dist - DIST_PREFERIDA)
  const lejosDePreferida = Math.abs(dist - DIST_PREFERIDA)
  return falta * 8 + sobra * 1.5 + lejosDePreferida * 0.4 + Math.abs(anguloDeg) * 0.55
}

/**
 * Devuelve la mejor cámara libre.
 * Distancia preferida 170. Si no entra, la máxima libre, nunca por debajo de 110 si existe alguna.
 */
export function encuadrarGondola(pedido: PedidoEncuadre): EncuadreGondola {
  const tgt: Vec3 = {
    x: pedido.centro.x,
    y: pedido.centro.y,
    z: pedido.centro.z,
  }
  const distancias: number[] = []
  for (let d = DIST_PREFERIDA; d >= DIST_MINIMA - 0.1; d -= 5) distancias.push(d)
  // Un poco más lejos solo si el frente está libre y entra.
  distancias.unshift(pedido.compact ? 190 : 180)

  let mejor: EncuadreGondola | null = null
  let mejorP = Infinity
  let mejorLibreBajoMin: EncuadreGondola | null = null

  for (const dist of distancias) {
    for (const ang of ANGULOS) {
      const pos = candidato(pedido, dist, ang)
      if (!posicionLibre(pos, pedido)) continue
      if (!vistaLibre(pos, pedido)) continue
      const item: EncuadreGondola = {
        pos,
        tgt,
        distancia: dist,
        anguloDeg: ang,
        libre: true,
      }
      if (dist + 1e-6 < DIST_MINIMA) {
        if (!mejorLibreBajoMin || dist > mejorLibreBajoMin.distancia) mejorLibreBajoMin = item
        continue
      }
      const p = puntaje(dist, ang)
      if (p < mejorP) {
        mejorP = p
        mejor = item
      }
    }
  }

  if (mejor) return mejor
  if (mejorLibreBajoMin) return mejorLibreBajoMin

  // Último recurso: frente a la distancia mínima, clamped al interior.
  const fallback = candidato(pedido, DIST_MINIMA, 0)
  fallback.x = Math.min(pedido.limites.maxX, Math.max(pedido.limites.minX, fallback.x))
  fallback.z = Math.min(pedido.limites.maxZ, Math.max(pedido.limites.minZ, fallback.z))
  fallback.y = pedido.camY
  return {
    pos: fallback,
    tgt,
    distancia: Math.hypot(fallback.x - pedido.centro.x, fallback.z - pedido.centro.z),
    anguloDeg: 0,
    libre: false,
  }
}

/** Límites interiores con margen contra paredes. Pared derecha en x≈872, no en el frente de las góndolas. */
export const LIMITES_SALON: LimitesInterior = {
  minX: 459 + 18,
  maxX: 852 - 14,
  minZ: -1501 + 18,
  maxZ: -821 - 18,
}
