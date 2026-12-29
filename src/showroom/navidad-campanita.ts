import * as THREE from 'three'

/**
 * Arbolito de Navidad liviano (arbol_navidad) y campanita de bronce de la puerta (campanita_puerta).
 * - El titilado de las luces lo hace Animador 3D; el brillo nocturno, Director Cine; el audio de la campanita, Animador 3D.
 * - Ninguno recibe raycast.
 */

/** Flag de temporada. En false no se crea ni se agrega nada (se saca fácil después de las fiestas). ?navidad=0/1 lo fuerza. */
export const NAVIDAD = true

export function navidadActiva(search: string = location.search): boolean {
  const q = new URLSearchParams(search).get('navidad')
  if (q === '1' || q === 'true') return true
  if (q === '0' || q === 'false') return false
  return NAVIDAD
}

export type NavidadRef = {
  group: THREE.Group | null
  luces: THREE.InstancedMesh | null
  estrella: THREE.Mesh | null
  activo: boolean
}

/** Posición del arbolito: detrás del mostrador, a la derecha de Juan, visible desde el salón. */
export const ARBOL_POS = { x: 724, z: -1424 } as const
export const ARBOL_RADIO = 24

const LUCES_DIA = 1.7
const LUCES_NOCHE = 2.8
const ESTRELLA_DIA = 1.5
const ESTRELLA_NOCHE = 2.4

export function buildArbolNavidad(scene: THREE.Scene, FLOOR: number, search: string = location.search): NavidadRef {
  if (!navidadActiva(search)) return { group: null, luces: null, estrella: null, activo: false }

  const group = new THREE.Group()
  group.name = 'arbol_navidad'
  group.userData.noRaycast = true

  const verde = new THREE.MeshStandardMaterial({ color: '#1f5a2c', roughness: 0.82, metalness: 0 })
  const verdeClaro = new THREE.MeshStandardMaterial({ color: '#2a6e36', roughness: 0.8, metalness: 0 })
  const troncoMat = new THREE.MeshStandardMaterial({ color: '#5a3a24', roughness: 0.85 })
  const macetaMat = new THREE.MeshStandardMaterial({ color: '#6e2a22', roughness: 0.62 })

  const maceta = new THREE.Mesh(new THREE.CylinderGeometry(11, 8.5, 14, 10), macetaMat)
  maceta.position.y = 7
  maceta.castShadow = true
  maceta.receiveShadow = true
  group.add(maceta)
  const borde = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 2.6, 10), macetaMat)
  borde.position.y = 13.6
  group.add(borde)
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3, 10, 6), troncoMat)
  tronco.position.y = 19
  group.add(tronco)

  const conos: [number, number, number, THREE.Material][] = [
    [24, 34, 36, verde],
    [19.5, 32, 56, verdeClaro],
    [14.5, 30, 75, verde],
  ]
  for (const [r, h, y, m] of conos) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), m)
    c.position.y = y
    c.castShadow = true
    group.add(c)
  }

  // Estrella dorada emisiva (extrusión de una estrella de 5 puntas).
  const forma = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? 6.2 : 2.7
    const a = Math.PI / 2 + (i / 10) * Math.PI * 2
    const x = Math.cos(a) * rr
    const y = Math.sin(a) * rr
    if (i === 0) forma.moveTo(x, y)
    else forma.lineTo(x, y)
  }
  forma.closePath()
  const estrella = new THREE.Mesh(
    new THREE.ExtrudeGeometry(forma, { depth: 1.6, bevelEnabled: false }),
    new THREE.MeshStandardMaterial({ color: '#f2c14e', emissive: new THREE.Color('#ffc94a'), emissiveIntensity: ESTRELLA_DIA, roughness: 0.32, metalness: 0.7 }),
  )
  estrella.name = 'arbol_estrella'
  estrella.position.set(0, 95, -0.8)
  group.add(estrella)

  // Bolitas: un solo InstancedMesh emisivo, colores cálidos + rojo de marca. Sin luces extra.
  const CANT = 36
  const lucesMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: new THREE.Color('#ffffff'), emissiveIntensity: LUCES_DIA, roughness: 0.3 })
  const luces = new THREE.InstancedMesh(new THREE.SphereGeometry(1.7, 6, 5), lucesMat, CANT)
  luces.name = 'arbol_luces'
  luces.castShadow = false
  const paleta = ['#ffd27a', '#ffb347', '#fff1c4', '#D00A0A', '#ff8a3d', '#D00A0A']
  const dummy = new THREE.Object3D()
  const col = new THREE.Color()
  for (let i = 0; i < CANT; i++) {
    const nivel = i / CANT
    const y = 24 + nivel * 62
    // radio del cono a esa altura (aprox.)
    const radio = 24 - nivel * 17 + 0.8
    const a = i * 2.39996 // ángulo áureo: espiral pareja
    dummy.position.set(Math.cos(a) * radio, y, Math.sin(a) * radio)
    dummy.rotation.set(0, 0, 0)
    dummy.scale.setScalar(1)
    dummy.updateMatrix()
    luces.setMatrixAt(i, dummy.matrix)
    col.set(paleta[i % paleta.length])
    luces.setColorAt(i, col)
  }
  luces.instanceMatrix.needsUpdate = true
  if (luces.instanceColor) luces.instanceColor.needsUpdate = true
  group.add(luces)

  // Regalitos al pie.
  const regalos: [number, number, number, number, number, string, string][] = [
    [15, 0, 12, 11, 9, '#D00A0A', '#f2c14e'],
    [-14, 0.5, 13, 9, 8, '#f2c14e', '#D00A0A'],
    [-4, 0, -17, 10, 7, '#2d4f8a', '#e8e4da'],
  ]
  for (const [x, ry, z, s, h, c, cinta] of regalos) {
    const caja = new THREE.Mesh(new THREE.BoxGeometry(s, h, s), new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 }))
    caja.position.set(x, h / 2, z)
    caja.rotation.y = ry
    caja.castShadow = true
    group.add(caja)
    const moño = new THREE.Mesh(new THREE.BoxGeometry(s + 0.3, h + 0.3, s * 0.18), new THREE.MeshStandardMaterial({ color: cinta, roughness: 0.45 }))
    moño.position.copy(caja.position)
    moño.rotation.y = ry
    group.add(moño)
  }

  group.position.set(ARBOL_POS.x, FLOOR, ARBOL_POS.z)
  group.traverse((o) => {
    o.userData.noRaycast = true
    o.raycast = () => {}
  })
  scene.add(group)
  return { group, luces, estrella, activo: true }
}

/** Sube un poco el emisivo de luces y estrella de noche; restaura de día. */
export function ajustarNavidadNoche(ref: NavidadRef | null, noche: boolean) {
  if (!ref || !ref.activo) return
  if (ref.luces && ref.luces.material instanceof THREE.MeshStandardMaterial) {
    ref.luces.material.emissiveIntensity = noche ? LUCES_NOCHE : LUCES_DIA
  }
  if (ref.estrella && ref.estrella.material instanceof THREE.MeshStandardMaterial) {
    ref.estrella.material.emissiveIntensity = noche ? ESTRELLA_NOCHE : ESTRELLA_DIA
  }
}

/**
 * Campanita de bronce low-poly colgada arriba de la puerta doble, del lado de adentro.
 * El origen del grupo es el pivote superior (soporte): rotar el grupo la balancea.
 */
export function buildCampanita(scene: THREE.Scene): THREE.Group {
  const g = new THREE.Group()
  g.name = 'campanita_puerta'
  g.userData.noRaycast = true
  g.userData.pivot = 'top'

  const bronce = new THREE.MeshStandardMaterial({ color: '#b08d3c', roughness: 0.32, metalness: 0.92 })
  const bronceOscuro = new THREE.MeshStandardMaterial({ color: '#6e5520', roughness: 0.45, metalness: 0.85 })
  const hierro = new THREE.MeshStandardMaterial({ color: '#161618', roughness: 0.6, metalness: 0.4 })

  const soporte = new THREE.Mesh(new THREE.BoxGeometry(5, 1.4, 7), hierro)
  soporte.position.set(0, 0, 2.2)
  g.add(soporte)
  const brazo = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 6), hierro)
  brazo.position.set(0, -1.2, 0)
  brazo.rotation.x = 0
  g.add(brazo)
  const argolla = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.32, 5, 10), bronceOscuro)
  argolla.position.y = -2.6
  g.add(argolla)
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 4.6, 7.2, 10, 1, true), bronce)
  ;(cuerpo.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide
  cuerpo.position.y = -7.2
  cuerpo.castShadow = true
  g.add(cuerpo)
  const domo = new THREE.Mesh(new THREE.SphereGeometry(1.9, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), bronce)
  domo.position.y = -3.8
  g.add(domo)
  const labio = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.45, 5, 12), bronceOscuro)
  labio.rotation.x = Math.PI / 2
  labio.position.y = -10.8
  g.add(labio)
  const badajo = new THREE.Mesh(new THREE.SphereGeometry(1.1, 6, 5), bronceOscuro)
  badajo.name = 'campanita_badajo'
  badajo.position.y = -11.4
  g.add(badajo)

  // Sobre el travesaño de la puerta (y ~116..125), lado interior (vidrio en z ~ -813).
  g.position.set(737.7, 124.5, -819.5)
  g.traverse((o) => {
    o.userData.noRaycast = true
    o.raycast = () => {}
  })
  scene.add(g)
  return g
}
