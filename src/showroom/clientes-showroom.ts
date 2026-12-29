import * as THREE from 'three'

/**
 * Clientes low-poly del local (Artista 3D).
 * - 3 clientes distintos del staff (Nacho, Noe, Juan): ciclista con casco y mochila, señor con campera, chico con gorra.
 * - Rig jerárquico igual al de Nacho: hips -> torso -> head, armL/R -> forearmL/R, legL/R -> shinL/R.
 * - Sin texto, sin diálogo, sin boca animada. Quedan quietos en pose idle sobre su primer waypoint:
 *   la caminata y las pausas las hace Animador 3D usando waypoints + lookTargets.
 * - No reciben raycast (raycast anulado + userData.noRaycast): nunca bloquean un clic.
 * - Materiales y geometrías compartidos; se fusionan por material dentro de cada articulación (pocos draw calls).
 */

export type ClienteRig = {
  hips: THREE.Group
  torso: THREE.Group
  head: THREE.Group
  armL: THREE.Group
  armR: THREE.Group
  forearmL: THREE.Group
  forearmR: THREE.Group
  legL: THREE.Group
  legR: THREE.Group
  shinL: THREE.Group
  shinR: THREE.Group
}

export type ClienteWaypoint = {
  position: THREE.Vector3
  /** true = punto de pausa frente a una góndola. */
  pausa: boolean
  /** Índice en lookTargets de lo que mira durante la pausa (null si solo pasa). */
  lookTarget: number | null
}

export type ClienteRef = {
  id: 'cliente_1' | 'cliente_2' | 'cliente_3'
  tipo: 'ciclista' | 'senor' | 'chico'
  group: THREE.Group
  rig: ClienteRig
  waypoints: ClienteWaypoint[]
  lookTargets: THREE.Vector3[]
}

/** Radio corporal (cm) usado para validar holgura de recorridos. */
export const CLIENTE_RADIO = 16
const FLOOR = 30

type Paso = [x: number, z: number, look?: number]

// Recorridos en planta (cm). look = índice del lookTarget.
const RUTAS: { id: ClienteRef['id']; tipo: ClienteRef['tipo']; pasos: Paso[]; looks: [number, number, number][] }[] = [
  {
    // Pasillo derecho, entre las góndolas dinámicas (x 736..756) y la pared derecha (x 852).
    id: 'cliente_1',
    tipo: 'ciclista',
    pasos: [
      [806, -948],
      [806, -975, 0],
      [806, -1095, 1],
      [806, -1225, 2],
      [806, -1350, 3],
    ],
    looks: [
      [862, 80, -965], // gondola_cascos
      [862, 70, -1095], // gondola_infladores
      [862, 70, -1225], // gondola_frenos
      [862, 70, -1355], // gondola_pedales
    ],
  },
  {
    // Pasillo izquierdo, entre las góndolas de la pared izquierda (x 479) y el recorrido de Nacho (x ~538).
    id: 'cliente_2',
    tipo: 'chico',
    pasos: [
      [498, -945],
      [498, -975, 0],
      [498, -1095, 1],
      [498, -1225, 2],
      [498, -1350, 3],
    ],
    looks: [
      [469, 80, -965], // gondola_ruedas
      [469, 70, -1095], // gondola_camaras-bicis
      [469, 70, -1225], // gondola_camaras-motos
      [469, 70, -1355], // gondola_sillitas
    ],
  },
  {
    // Pasillo entre las islas centrales / anillos y las góndolas dinámicas, mirando hacia el fondo.
    id: 'cliente_3',
    tipo: 'senor',
    pasos: [
      [711, -1118],
      [711, -1150, 0],
      [711, -1240, 1],
      [712, -1270, 2],
    ],
    looks: [
      [746, 70, -1175], // slot dinámico 1
      [785, 70, -1491], // gondola_transmision
      [665, 70, -1491], // gondola_bolilleros
    ],
  },
]

// ---------- recursos compartidos ----------
let geos: Record<string, THREE.BufferGeometry> | null = null
function G() {
  if (geos) return geos
  geos = {
    pelvis: new THREE.CylinderGeometry(6.2, 5.8, 5.2, 8),
    chest: new THREE.CylinderGeometry(7.2, 6.2, 19, 8),
    chestWide: new THREE.CylinderGeometry(8.4, 7.6, 19.5, 8),
    neck: new THREE.CylinderGeometry(1.8, 2.1, 4, 6),
    skull: new THREE.SphereGeometry(5.4, 10, 8),
    eye: new THREE.SphereGeometry(0.62, 6, 5),
    shoulder: new THREE.SphereGeometry(2.4, 7, 5),
    upperArm: new THREE.CylinderGeometry(2.1, 1.8, 10, 6),
    foreArm: new THREE.CylinderGeometry(1.7, 1.45, 9, 6),
    hand: new THREE.SphereGeometry(1.7, 6, 5),
    thigh: new THREE.CylinderGeometry(2.7, 2.35, 16, 6),
    calf: new THREE.CylinderGeometry(2.3, 1.95, 13.5, 6),
    shoe: new THREE.BoxGeometry(4.6, 3.2, 8.4),
    helmet: new THREE.SphereGeometry(6.3, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
    visor: new THREE.BoxGeometry(6.4, 0.7, 3.6),
    backpack: new THREE.BoxGeometry(9.5, 13, 5.2),
    hairCap: new THREE.SphereGeometry(5.7, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5),
    ponytail: new THREE.CapsuleGeometry(1.5, 6, 2, 6),
    capDome: new THREE.SphereGeometry(5.8, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5),
    capBrim: new THREE.BoxGeometry(7.2, 0.7, 5),
    jacketHem: new THREE.CylinderGeometry(8.8, 8.6, 6, 8),
  }
  return geos
}

const matCache = new Map<string, THREE.MeshStandardMaterial>()
function mat(color: string, roughness = 0.8, metalness = 0) {
  const key = color + '|' + roughness + '|' + metalness
  let m = matCache.get(key)
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness, metalness })
    matCache.set(key, m)
  }
  return m
}

type Estilo = {
  escala: number
  piel: THREE.Material
  torso: THREE.Material
  brazos: THREE.Material
  piernas: THREE.Material
  calzado: THREE.Material
  ancho: boolean
}

function pieza(geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, sombra: boolean) {
  const mesh = new THREE.Mesh(geo, m)
  mesh.position.set(x, y, z)
  mesh.castShadow = sombra
  mesh.receiveShadow = false
  return mesh
}

function grupo(nombre: string, x: number, y: number, z: number) {
  const g = new THREE.Group()
  g.name = nombre
  g.position.set(x, y, z)
  return g
}

function construirCliente(
  id: ClienteRef['id'],
  tipo: ClienteRef['tipo'],
  sombra: boolean,
): { group: THREE.Group; rig: ClienteRig } {
  const g = G()
  const estilos: Record<ClienteRef['tipo'], Estilo> = {
    // Ciclista: jersey turquesa, calza negra, casco lima, mochila violeta, piel clara.
    ciclista: {
      escala: 0.97,
      piel: mat('#f1c9a8', 0.7),
      torso: mat('#1f8a8a', 0.72),
      brazos: mat('#1f8a8a', 0.72),
      piernas: mat('#1d1e24', 0.66),
      calzado: mat('#e8e4da', 0.6),
      ancho: false,
    },
    // Señor: campera verde oliva, pantalón gris, zapatos marrones, piel trigueña, contextura ancha.
    senor: {
      escala: 1.03,
      piel: mat('#b9825a', 0.72),
      torso: mat('#5d6b3a', 0.86),
      brazos: mat('#556233', 0.86),
      piernas: mat('#6d6f73', 0.82),
      calzado: mat('#4a3122', 0.62),
      ancho: true,
    },
    // Chico: remera naranja, short azul, gorra amarilla, zapatillas azules, más bajo.
    chico: {
      escala: 0.74,
      piel: mat('#d9a27c', 0.72),
      torso: mat('#e8742a', 0.8),
      brazos: mat('#d9a27c', 0.72),
      piernas: mat('#2d4f8a', 0.82),
      calzado: mat('#2b5fb8', 0.6),
      ancho: false,
    },
  }
  const e = estilos[tipo]
  const p = id

  const root = new THREE.Group()
  root.name = id
  root.userData.character = 'cliente'
  root.userData.cliente = id
  root.userData.noRaycast = true

  const hips = grupo(p + '_hips', 0, 33, 0)
  root.add(hips)
  hips.add(pieza(g.pelvis, e.piernas, 0, -0.5, 0, sombra))

  const torso = grupo(p + '_torso', 0, 2, 0)
  hips.add(torso)
  const chest = pieza(e.ancho ? g.chestWide : g.chest, e.torso, 0, 9.8, 0, sombra)
  torso.add(chest)
  torso.add(pieza(g.neck, e.piel, 0, 21.5, 0, false))

  if (tipo === 'senor') {
    const hem = pieza(g.jacketHem, e.brazos, 0, 1.5, 0, sombra)
    torso.add(hem)
  }
  if (tipo === 'ciclista') {
    const mochila = pieza(g.backpack, mat('#5b3a8c', 0.78), 0, 11.5, -7.2, sombra)
    torso.add(mochila)
  }

  const head = grupo(p + '_head', 0, 27.6, 0)
  torso.add(head)
  head.add(pieza(g.skull, e.piel, 0, 0, 0, sombra))
  for (const dx of [-1.9, 1.9]) head.add(pieza(g.eye, mat('#1a1a1c', 0.4), dx, 0.7, 4.9, false))

  if (tipo === 'ciclista') {
    const casco = pieza(g.helmet, mat('#b5d334', 0.38), 0, 1.2, -0.2, sombra)
    head.add(casco)
    const visor = pieza(g.visor, mat('#2a2c30', 0.45), 0, 1.4, 5.4, false)
    head.add(visor)
    const cola = pieza(g.ponytail, mat('#6b3f22', 0.8), 0, -2.2, -5.6, false)
    cola.rotation.x = 0.35
    head.add(cola)
  } else if (tipo === 'senor') {
    const pelo = pieza(g.hairCap, mat('#b9b6b0', 0.85), 0, 1.3, -0.6, sombra)
    pelo.rotation.x = -0.25
    head.add(pelo)
  } else {
    const gorra = pieza(g.capDome, mat('#f2c230', 0.7), 0, 1.4, -0.3, sombra)
    head.add(gorra)
    head.add(pieza(g.capBrim, mat('#d9a81c', 0.7), 0, 1.6, 6.2, false))
    const pelo = pieza(g.hairCap, mat('#1f1712', 0.82), 0, 0.2, -1.2, false)
    pelo.scale.set(1.0, 0.8, 0.95)
    head.add(pelo)
  }

  const brazo = (side: 'L' | 'R') => {
    const s = side === 'L' ? -1 : 1
    const arm = grupo(p + '_arm_' + side, s * (e.ancho ? 10.2 : 9.0), 17.6, 0)
    arm.add(pieza(g.shoulder, e.brazos, 0, 0, 0, sombra))
    arm.add(pieza(g.upperArm, e.brazos, 0, -5, 0, sombra))
    const forearm = grupo(p + '_forearm_' + side, 0, -10, 0)
    forearm.add(pieza(g.foreArm, tipo === 'chico' ? e.piel : e.brazos, 0, -4.5, 0, sombra))
    forearm.add(pieza(g.hand, e.piel, 0, -9.6, 0, false))
    arm.add(forearm)
    torso.add(arm)
    return { arm, forearm }
  }
  const bL = brazo('L')
  const bR = brazo('R')
  // Pose idle relajada.
  bL.arm.rotation.z = 0.07
  bR.arm.rotation.z = -0.07
  bL.forearm.rotation.x = -0.15
  bR.forearm.rotation.x = -0.15

  const pierna = (side: 'L' | 'R') => {
    const s = side === 'L' ? -1 : 1
    const leg = grupo(p + '_leg_' + side, s * 3.6, 0, 0)
    leg.add(pieza(g.thigh, e.piernas, 0, -8, 0, sombra))
    const shin = grupo(p + '_shin_' + side, 0, -16.5, 0)
    const calfMat = tipo === 'chico' ? e.piel : e.piernas
    shin.add(pieza(g.calf, calfMat, 0, -6.75, 0, sombra))
    const shoe = pieza(g.shoe, e.calzado, 0, -14.9, 1.6, sombra)
    shin.add(shoe)
    leg.add(shin)
    hips.add(leg)
    return { leg, shin }
  }
  const pL = pierna('L')
  const pR = pierna('R')

  root.scale.setScalar(e.escala)
  root.traverse((o) => {
    o.userData.noRaycast = true
    o.raycast = () => {}
  })

  return {
    group: root,
    rig: {
      hips,
      torso,
      head,
      armL: bL.arm,
      armR: bR.arm,
      forearmL: bL.forearm,
      forearmR: bR.forearm,
      legL: pL.leg,
      legR: pR.leg,
      shinL: pL.shin,
      shinR: pR.shin,
    },
  }
}

/** Datos puros de recorridos (sin Three.js de escena) para tests y para Animador 3D. */
export function rutasClientes(): { id: ClienteRef['id']; tipo: ClienteRef['tipo']; waypoints: ClienteWaypoint[]; lookTargets: THREE.Vector3[] }[] {
  return RUTAS.map((r) => ({
    id: r.id,
    tipo: r.tipo,
    waypoints: r.pasos.map(([x, z, look]) => ({
      position: new THREE.Vector3(x, FLOOR, z),
      pausa: look !== undefined,
      lookTarget: look === undefined ? null : look,
    })),
    lookTargets: r.looks.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  }))
}

export function buildClientes(scene: THREE.Scene, opts: { movil?: boolean } = {}): ClienteRef[] {
  // En móvil sin sombra proyectada (ahorra el pase de shadow map); en escritorio sombra barata.
  const sombra = !opts.movil
  const out: ClienteRef[] = []
  for (const ruta of rutasClientes()) {
    const { group, rig } = construirCliente(ruta.id, ruta.tipo, sombra)
    const inicio = ruta.waypoints[0].position
    group.position.copy(inicio)
    const siguiente = ruta.waypoints[1]?.position ?? inicio
    group.rotation.y = Math.atan2(siguiente.x - inicio.x, siguiente.z - inicio.z)
    scene.add(group)
    out.push({ id: ruta.id, tipo: ruta.tipo, group, rig, waypoints: ruta.waypoints, lookTargets: ruta.lookTargets })
  }
  return out
}
