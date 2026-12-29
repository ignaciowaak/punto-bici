import * as THREE from 'three'
import type { GondolaDinamica } from './mapa-categorias.ts'

export type SlotGondola = {
  position: THREE.Vector3
  rotationY: number
}

/**
 * Slots libres para góndolas dinámicas.
 * // TODO Artista 3D: reemplazar estas posiciones placeholder por los huecos reales del local.
 * Coordenadas en el sistema del showroom (piso del salón). rotationY orienta el frente.
 */
export function slotsLibres(): SlotGondola[] {
  // TODO Artista 3D
  return [
    { position: new THREE.Vector3(500, 0, -900), rotationY: Math.PI / 2 },
    { position: new THREE.Vector3(830, 0, -900), rotationY: -Math.PI / 2 },
    { position: new THREE.Vector3(500, 0, -1120), rotationY: Math.PI / 2 },
    { position: new THREE.Vector3(830, 0, -1120), rotationY: -Math.PI / 2 },
    { position: new THREE.Vector3(560, 0, -1280), rotationY: 0 },
    { position: new THREE.Vector3(770, 0, -1280), rotationY: 0 },
  ]
}

function texturaCartel(texto: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 80
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#141211'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#F7F4EE'
    ctx.font = '700 36px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(texto.slice(0, 28), canvas.width / 2, canvas.height / 2, canvas.width - 24)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * Placeholder de góndola dinámica.
 * // TODO Artista 3D: reemplazar por la geometría definitiva.
 */
export function crearGondolaDinamica(def: GondolaDinamica, slot: SlotGondola): THREE.Group {
  const W = 90
  const H = 88
  const D = 20
  const g = new THREE.Group()
  g.name = 'gondola_' + def.id
  g.userData.section = def.id
  g.userData.dinamica = true
  g.userData.slot = def.slot
  g.position.copy(slot.position)
  g.rotation.y = slot.rotationY

  const cuerpo = new THREE.MeshStandardMaterial({ color: '#F4F0E8', roughness: 0.7 })
  const rojo = new THREE.MeshStandardMaterial({ color: '#C8102E', roughness: 0.55 })
  const lado = new THREE.BoxGeometry(1.6, H, D)
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(lado, cuerpo)
    p.position.set(s * (W / 2 - 0.8), H / 2, 0)
    g.add(p)
  }
  const fondo = new THREE.Mesh(new THREE.BoxGeometry(W, H, 1.2), cuerpo)
  fondo.position.set(0, H / 2, -D / 2 + 0.6)
  g.add(fondo)
  for (const y of [4, 31, 58, H - 1.2]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(W, 1.4, D), cuerpo)
    sh.position.set(0, y, 0)
    g.add(sh)
  }
  const zocalo = new THREE.Mesh(new THREE.BoxGeometry(W, 4, D - 1.5), rojo)
  zocalo.position.set(0, 2, 0)
  g.add(zocalo)

  const tex = texturaCartel(def.label)
  const cartel = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.94, 14), new THREE.MeshBasicMaterial({ map: tex }))
  cartel.position.set(0, H + 8, D / 2 - 0.5)
  g.add(cartel)

  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(W, H + 18, D),
    new THREE.MeshBasicMaterial({ visible: false }),
  )
  hit.position.set(0, (H + 18) / 2, 0)
  hit.userData.section = def.id
  g.add(hit)

  g.traverse((o) => {
    if (o instanceof THREE.Mesh) o.userData.section = def.id
  })
  return g
}

export function disposeGondolaDinamica(g: THREE.Object3D) {
  g.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    o.geometry?.dispose()
    const mats = Array.isArray(o.material) ? o.material : [o.material]
    for (const m of mats) {
      if (!m) continue
      const rec = m as THREE.Material & { map?: THREE.Texture | null }
      rec.map?.dispose()
      m.dispose()
    }
  })
}
