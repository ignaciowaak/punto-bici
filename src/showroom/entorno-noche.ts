import * as THREE from 'three'

/**
 * Elementos de noche del showroom (Artista 3D).
 * - Grupo entorno_noche oculto de día: domo de cielo nocturno, estrellas (un solo Points), luna emisiva,
 *   farol_vereda (poste negro mate + luminaria emisiva cálida) con una sola PointLight sin sombra.
 * - La noche se decide una sola vez al cargar según la hora real de Argentina, o se fuerza por query.
 * - setNoche solo cambia visibilidad y emisivos. Iluminación fina: Director Cine. Grading: Colorista.
 * - De día todo queda exactamente como antes (nada visible, emisivos restaurados).
 */

/** Noche desde las 20:00 hasta las 07:00 (hora de Argentina). */
export const NOCHE_DESDE_HORA = 20
export const NOCHE_HASTA_HORA = 7
export const ZONA_HORARIA_LOCAL = 'America/Argentina/Buenos_Aires'

export type NocheRef = {
  group: THREE.Group
  farol: THREE.Group
  luna: THREE.Mesh
  estrellas: THREE.Points
  setNoche: (noche: boolean) => void
  esNoche: boolean
  /** Hora (0..23.99) usada para decidir, útil para QA. */
  hora: number
  /** Materiales/luces que otros especialistas pueden ajustar de noche. */
  emisivos: THREE.MeshStandardMaterial[]
  luzFarol: THREE.PointLight
}

export function horaArgentina(fecha: Date = new Date()): number {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: ZONA_HORARIA_LOCAL,
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(fecha)
  const h = Number(partes.find((p) => p.type === 'hour')?.value ?? '12') % 24
  const m = Number(partes.find((p) => p.type === 'minute')?.value ?? '0')
  return h + m / 60
}

export function esHorarioNocturno(hora: number): boolean {
  return hora >= NOCHE_DESDE_HORA || hora < NOCHE_HASTA_HORA
}

/** ?noche=1 / ?noche=0 mandan; si no, ?hora=22 (0..23.99); si no, hora real de Argentina. */
export function decidirNoche(search: string, fecha: Date = new Date()): { noche: boolean; hora: number; forzado: boolean } {
  const q = new URLSearchParams(search)
  const horaParam = q.get('hora')
  let hora = horaArgentina(fecha)
  let forzado = false
  if (horaParam !== null && horaParam.trim() !== '' && Number.isFinite(Number(horaParam))) {
    hora = Math.min(23.999, Math.max(0, Number(horaParam)))
    forzado = true
  }
  let noche = esHorarioNocturno(hora)
  const nocheParam = q.get('noche')
  if (nocheParam === '1' || nocheParam === 'true') {
    noche = true
    forzado = true
  } else if (nocheParam === '0' || nocheParam === 'false') {
    noche = false
    forzado = true
  }
  return { noche, hora, forzado }
}

function rng32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function cieloNocturnoTex() {
  const cv = document.createElement('canvas')
  cv.width = 512
  cv.height = 256
  const g = cv.getContext('2d')
  if (g) {
    const grad = g.createLinearGradient(0, 0, 0, 256)
    grad.addColorStop(0.0, '#04081a')
    grad.addColorStop(0.35, '#0a1230')
    grad.addColorStop(0.5, '#1a2342')
    grad.addColorStop(0.56, '#23283a')
    grad.addColorStop(1.0, '#0d0f14')
    g.fillStyle = grad
    g.fillRect(0, 0, 512, 256)
  }
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

type EmisivoGuardado = { mat: THREE.MeshStandardMaterial; emissive: THREE.Color; intensity: number; mapa: THREE.Texture | null }
type BasicoGuardado = { mat: THREE.MeshBasicMaterial; color: THREE.Color }

export function buildEntornoNoche(scene: THREE.Scene, FLOOR: number, search: string = location.search): NocheRef {
  const group = new THREE.Group()
  group.name = 'entorno_noche'
  const centro = new THREE.Vector3(665, FLOOR - 60, -1000)

  // Domo nocturno apenas dentro del domo diurno (radio 3400) para taparlo sin z-fighting.
  const domo = new THREE.Mesh(
    new THREE.SphereGeometry(3360, 24, 14),
    new THREE.MeshBasicMaterial({ map: cieloNocturnoTex(), side: THREE.BackSide, depthWrite: false, fog: false }),
  )
  domo.name = 'cielo_nocturno'
  domo.position.copy(centro)
  domo.raycast = () => {}
  group.add(domo)

  // Estrellas: un solo Points.
  const N = 520
  const rnd = rng32(2912)
  const pos = new Float32Array(N * 3)
  const col = new Float32Array(N * 3)
  for (let i = 0; i < N; i++) {
    const az = rnd() * Math.PI * 2
    const el = 0.08 + rnd() * 1.35 // sobre el horizonte
    const r = 3280
    pos[i * 3] = centro.x + Math.cos(el) * Math.cos(az) * r
    pos[i * 3 + 1] = centro.y + Math.sin(el) * r
    pos[i * 3 + 2] = centro.z + Math.cos(el) * Math.sin(az) * r
    const b = 0.65 + rnd() * 0.35
    const calida = rnd() > 0.8
    col[i * 3] = b
    col[i * 3 + 1] = b * (calida ? 0.92 : 0.96)
    col[i * 3 + 2] = b * (calida ? 0.78 : 1.0)
  }
  const starGeo = new THREE.BufferGeometry()
  starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  starGeo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const estrellas = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ size: 9, sizeAttenuation: true, vertexColors: true, fog: false, depthWrite: false, transparent: true, opacity: 0.95 }),
  )
  estrellas.name = 'estrellas_noche'
  estrellas.raycast = () => {}
  estrellas.frustumCulled = false
  group.add(estrellas)

  // Luna emisiva, arriba a la derecha vista desde la cámara exterior.
  const luna = new THREE.Mesh(
    new THREE.SphereGeometry(95, 20, 14),
    new THREE.MeshStandardMaterial({ color: '#f4eedd', emissive: new THREE.Color('#fff3d2'), emissiveIntensity: 1.6, roughness: 0.9, fog: false }),
  )
  luna.name = 'luna_noche'
  luna.position.set(2150, 1250, -2150)
  luna.raycast = () => {}
  group.add(luna)

  // Farol de vereda: poste negro mate + luminaria emisiva cálida, a la derecha del bicicletero.
  const farol = new THREE.Group()
  farol.name = 'farol_vereda'
  const negroMate = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.78, metalness: 0.25 })
  const base = new THREE.Mesh(new THREE.CylinderGeometry(7, 8.5, 6, 10), negroMate)
  base.position.y = 3
  farol.add(base)
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.0, 150, 10), negroMate)
  poste.position.y = 80
  poste.castShadow = true
  farol.add(poste)
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 3, 10), negroMate)
  collar.position.y = 150
  farol.add(collar)
  const luminariaMat = new THREE.MeshStandardMaterial({
    color: '#ffe2b0',
    emissive: new THREE.Color('#ffbe6a'),
    emissiveIntensity: 2.4,
    roughness: 0.35,
    transparent: true,
    opacity: 0.92,
  })
  const luminaria = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 10, 17, 6), luminariaMat)
  luminaria.name = 'farol_luminaria'
  luminaria.position.y = 160
  farol.add(luminaria)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const barra = new THREE.Mesh(new THREE.BoxGeometry(1.1, 18, 1.1), negroMate)
    barra.position.set(Math.cos(a) * 9.2, 160, Math.sin(a) * 9.2)
    farol.add(barra)
  }
  const techo = new THREE.Mesh(new THREE.ConeGeometry(13, 8, 6), negroMate)
  techo.position.y = 172.5
  farol.add(techo)
  const remate = new THREE.Mesh(new THREE.SphereGeometry(2.2, 8, 6), negroMate)
  remate.position.y = 178
  farol.add(remate)
  farol.position.set(856, FLOOR - 0.6, -724)
  farol.traverse((o) => {
    o.userData.noRaycast = true
    o.raycast = () => {}
  })
  group.add(farol)

  const luzFarol = new THREE.PointLight(0xffc27a, 0, 380, 1.6)
  luzFarol.name = 'luz_farol_vereda'
  luzFarol.position.set(856, FLOOR + 158, -724)
  luzFarol.castShadow = false
  group.add(luzFarol)

  scene.add(group)

  // Hook de emisivos: cartel ABIERTO (Standard) y cartel de fachada / vidriera (Basic: se aclaran de noche).
  const emisivosStd: EmisivoGuardado[] = []
  const basicos: BasicoGuardado[] = []
  const juntarEmisivos = () => {
    if (emisivosStd.length || basicos.length) return
    const abierto = scene.getObjectByName('cartel_abierto')
    if (abierto instanceof THREE.Mesh && abierto.material instanceof THREE.MeshStandardMaterial) {
      const m = abierto.material
      emisivosStd.push({ mat: m, emissive: m.emissive.clone(), intensity: m.emissiveIntensity, mapa: m.emissiveMap })
    }
    const fachada = scene.getObjectByName('fachada_punto_bici')
    fachada?.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      for (const m of mats) {
        if (m instanceof THREE.MeshBasicMaterial && m.map && !basicos.some((b) => b.mat === m)) {
          basicos.push({ mat: m, color: m.color.clone() })
        }
      }
    })
  }

  const decision = decidirNoche(search)
  const ref: NocheRef = {
    group,
    farol,
    luna,
    estrellas,
    esNoche: false,
    hora: decision.hora,
    emisivos: [],
    luzFarol,
    setNoche(noche: boolean) {
      juntarEmisivos()
      ref.esNoche = noche
      group.visible = noche
      luzFarol.intensity = noche ? 2600 : 0
      for (const e of emisivosStd) {
        if (noche) {
          e.mat.emissive.set('#ffc27a')
          e.mat.emissiveIntensity = 1.1
        } else {
          e.mat.emissive.copy(e.emissive)
          e.mat.emissiveIntensity = e.intensity
        }
      }
      for (const b of basicos) {
        // De noche el cartel retroiluminado se mantiene brillante; de día vuelve al color original.
        b.mat.color.copy(noche ? new THREE.Color('#ffffff') : b.color)
      }
      ref.emisivos = emisivosStd.map((e) => e.mat)
    },
  }
  ref.setNoche(decision.noche)
  return ref
}
