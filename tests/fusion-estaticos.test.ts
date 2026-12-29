import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const grad = { addColorStop() {} }
const ctx = new Proxy({}, {
  get(_t, k) {
    if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return () => grad
    if (k === 'measureText') return () => ({ width: 10 })
    if (k === 'getImageData') return (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h })
    return () => {}
  },
  set() { return true },
})
;(globalThis as unknown as { self: unknown }).self = globalThis
;(globalThis as unknown as { document: unknown }).document = {
  createElement(tag: string) {
    if (tag === 'canvas') return { width: 0, height: 0, getContext: () => ctx, style: {} }
    return { style: {}, setAttribute() {}, appendChild() {} }
  },
  createElementNS() { return { style: {} } },
}

import type * as ThreeNS from 'three'
const THREE = await import('three')
const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
const { MeshoptDecoder } = await import('three/examples/jsm/libs/meshopt_decoder.module.js')
const mod = await import('../src/showroom/escena-showroom.ts')
const { fusionarMallasEstaticas } = await import('../src/showroom/fusionar-estaticos.ts')
const { detectarGondolaEnNodo } = await import('../src/showroom/gondolas.ts')

async function build() {
  const scene = new THREE.Scene()
  const escena = mod.crearEscenaShowroom(scene)
  const buf = fs.readFileSync(new URL('../public/showroom-3d/showroom-pb.glb', import.meta.url))
  const loader = new GLTFLoader()
  loader.setMeshoptDecoder(MeshoptDecoder)
  const gltf = await loader.parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '')
  escena.aplicarMaterialesGLB(gltf.scene)
  scene.add(gltf.scene)
  escena.buildExteriorEnv()
  escena.addBrandOverlays()
  escena.buildInterior()
  escena.buildFacade()
  escena.buildBikeRack()
  escena.buildNachoAndChair()
  escena.buildGoogleReviewsWall()
  escena.buildShopPolish()
  scene.updateMatrixWorld(true)
  return { scene, escena }
}

function merge(scene: ThreeNS.Scene, escena: ReturnType<typeof mod.crearEscenaShowroom>) {
  const { shelfGroups, bikeGroups, staffGroups, doorMeshes } = escena
  const excluirMallas = new Set<ThreeNS.Object3D>([...doorMeshes])
  for (const g of shelfGroups) {
    if (g.userData.sign) excluirMallas.add(g.userData.sign)
    if (g.userData.signBox) excluirMallas.add(g.userData.signBox)
  }
  const reviews = escena.getGoogleReviews()
  if (reviews) for (const h of reviews.hitMeshes) excluirMallas.add(h)
  return fusionarMallasEstaticas(scene, {
    animados: [],
    contenedores: [...shelfGroups, ...bikeGroups, ...staffGroups],
    excluirSubarboles: [],
    raicesLocales: [...bikeGroups],
    excluirMallas,
  })
}

function visible(o: ThreeNS.Object3D) {
  for (let p: ThreeNS.Object3D | null = o; p; p = p.parent) if (!p.visible) return false
  const mesh = o as ThreeNS.Mesh
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
  return mats.some((m) => m && m.visible !== false)
}

function worldPoints(scene: ThreeNS.Scene) {
  const pts: number[] = []
  const v = new THREE.Vector3()
  scene.traverse((o) => {
    const mesh = o as ThreeNS.Mesh
    if (!mesh.isMesh || !visible(mesh)) return
    const pos = mesh.geometry.attributes.position
    if (!pos) return
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld)
      pts.push(v.x, v.y, v.z)
    }
  })
  return pts
}

function triangles(scene: ThreeNS.Scene) {
  let tris = 0
  scene.traverse((o) => {
    const mesh = o as ThreeNS.Mesh
    if (!mesh.isMesh || !mesh.geometry) return
    const g = mesh.geometry
    tris += (g.index ? g.index.count : g.attributes.position?.count || 0) / 3
  })
  return tris
}

test('la fusión conserva las posiciones de mundo del GLB cuantizado y los triángulos', async () => {
  const before = await build()
  const after = await build()
  const trisBefore = triangles(before.scene)
  merge(after.scene, after.escena)
  after.scene.updateMatrixWorld(true)
  assert.equal(triangles(after.scene), trisBefore)

  const pb = worldPoints(after.scene)
  const set = new Set<string>()
  const key = (x: number, y: number, z: number) => `${Math.round(x * 2)}|${Math.round(y * 2)}|${Math.round(z * 2)}`
  for (let i = 0; i < pb.length; i += 3) set.add(key(pb[i], pb[i + 1], pb[i + 2]))
  const has = (x: number, y: number, z: number) => {
    const rx = Math.round(x * 2), ry = Math.round(y * 2), rz = Math.round(z * 2)
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
      if (set.has(`${rx + dx}|${ry + dy}|${rz + dz}`)) return true
    }
    return false
  }
  const pa = worldPoints(before.scene)
  let missing = 0
  let high = 0
  let highMissing = 0
  for (let i = 0; i < pa.length; i += 3) {
    const ok = has(pa[i], pa[i + 1], pa[i + 2])
    if (!ok) missing++
    if (pa[i + 1] > 250) {
      high++
      if (!ok) highMissing++
    }
  }
  assert.equal(missing, 0, `vértices visibles perdidos: ${missing}`)
  assert.ok(high > 100)
  assert.equal(highMissing, 0, `vértices altos (techo/paredes) perdidos: ${highMissing}`)

  // Ninguna malla fusionada del GLB puede quedar colapsada al cubo unitario.
  after.scene.traverse((o) => {
    const mesh = o as ThreeNS.Mesh
    if (!mesh.isMesh || !mesh.name.startsWith('fusion_Material2')) return
    const box = new THREE.Box3().setFromObject(mesh)
    const size = box.getSize(new THREE.Vector3())
    assert.ok(size.x > 4 || size.y > 4 || size.z > 4, `${mesh.name} colapsó: ${size.toArray()}`)
  })
})

test('el raycast al centro de cada góndola sigue pegando en su userData.section', async () => {
  const before = await build()
  const after = await build()
  merge(after.scene, after.escena)
  after.scene.updateMatrixWorld(true)
  assert.equal(after.escena.shelfGroups.length, 13)

  const cam = new THREE.Vector3(665, 150, -860)
  const ray = new THREE.Raycaster()
  for (let i = 0; i < before.escena.shelfGroups.length; i++) {
    const ga = before.escena.shelfGroups[i]
    const gb = after.escena.shelfGroups[i]
    const id = ga.userData.section
    let hitMesh = false
    gb.traverse((o) => {
      const mesh = o as ThreeNS.Mesh
      if (!mesh.isMesh) return
      const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
      if (mat && mat.visible === false && mesh.userData.section === id) hitMesh = true
    })
    assert.ok(hitMesh, `falta el volumen de click de ${ga.name}`)

    const box = new THREE.Box3().setFromObject(ga)
    const center = box.getCenter(new THREE.Vector3())
    ray.set(cam, center.clone().sub(cam).normalize())
    const hitsB = ray.intersectObjects(before.escena.shelfGroups, true)
    const hitsA = ray.intersectObjects(after.escena.shelfGroups, true)
    assert.ok(hitsA.length > 0, `sin impacto en ${ga.name}`)
    assert.equal(detectarGondolaEnNodo(hitsA[0].object), detectarGondolaEnNodo(hitsB[0].object))
    assert.equal(detectarGondolaEnNodo(hitsA[0].object), id)
  }
})
