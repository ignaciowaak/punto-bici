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

const { buildClientes } = await import('../src/showroom/clientes-showroom.ts')
const { buildEntornoNoche } = await import('../src/showroom/entorno-noche.ts')
const { buildArbolNavidad, buildCampanita, ajustarNavidadNoche } = await import('../src/showroom/navidad-campanita.ts')
const { fusionarExtras } = await import('../src/showroom/fusionar-extras.ts')

for (const movil of [false, true]) {
  test('clientes y decoración conservan triángulos, colores, animación y toggle de noche (' + (movil ? 'mobile' : 'desktop') + ')', () => {
    (globalThis as unknown as { location: unknown }).location = { search: '' }
    const crear = () => {
      const scene = new THREE.Scene()
      const clientes = buildClientes(scene, { movil })
      const navidad = buildArbolNavidad(scene, 30, '')
      const campanita = buildCampanita(scene)
      const noche = buildEntornoNoche(scene, 30, '?noche=0')
      scene.updateMatrixWorld(true)
      return { scene, clientes, navidad, campanita, noche }
    }
    type S = ReturnType<typeof crear>
    const roots = (s: S): ThreeNS.Object3D[] => [...s.clientes.map((c) => c.group), s.navidad.group!, s.campanita, s.noche.group]

    const capturar = (s: S, root: ThreeNS.Object3D) => {
      s.scene.updateMatrixWorld(true)
      const vertices: string[] = []
      const sombras: string[] = []
      let tris = 0
      let meshes = 0
      const v = new THREE.Vector3()
      const im = new THREE.Matrix4()
      const world = new THREE.Matrix4()
      const traverse = (o: ThreeNS.Object3D) => {
        const mesh = o as ThreeNS.Mesh
        if (mesh.isMesh) {
          meshes++
          const g = mesh.geometry
          const pos = g.attributes.position
          const count = g.index ? g.index.count : pos.count
          const inst = (mesh as ThreeNS.InstancedMesh).isInstancedMesh ? mesh as ThreeNS.InstancedMesh : null
          const n = inst ? inst.count : 1
          const mat = mesh.material as ThreeNS.MeshStandardMaterial
          for (let k = 0; k < n; k++) {
            world.copy(mesh.matrixWorld)
            if (inst) {
              inst.getMatrixAt(k, im)
              world.multiply(im)
            }
            for (let i = 0; i < count; i++) {
              const idx = g.index ? g.index.getX(i) : i
              mesh.getVertexPosition(idx, v)
              if (inst) v.fromBufferAttribute(pos, idx)
              v.applyMatrix4(world)
              assert.ok(Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z))
              const c = mat.color
              const rgb = new THREE.Color(c.r, c.g, c.b)
              let rough = mat.roughness ?? 0
              let metal = mat.metalness ?? 0
              if (mat.vertexColors && g.attributes.color) {
                const a = g.attributes.color
                rgb.setRGB(rgb.r * a.getX(idx), rgb.g * a.getY(idx), rgb.b * a.getZ(idx))
              }
              if (g.attributes.pbSuperficie) {
                rough = g.attributes.pbSuperficie.getX(idx)
                metal = g.attributes.pbSuperficie.getY(idx)
              }
              const recibe = g.attributes.pbSuperficie
                ? Math.round(g.attributes.pbSuperficie.getZ(idx))
                : Number(mesh.receiveShadow)
              const key = [
                v.x.toFixed(1), v.y.toFixed(1), v.z.toFixed(1),
                rgb.r.toFixed(2), rgb.g.toFixed(2), rgb.b.toFixed(2),
                rough.toFixed(2), metal.toFixed(2),
                String(recibe),
              ].join(',')
              vertices.push(key)
            }
            tris += count / 3
          }
          if (mesh.castShadow) {
            const dummy = null as unknown as ThreeNS.WebGLRenderer
            const cam = null as unknown as ThreeNS.Camera
            mesh.onBeforeShadow(dummy, s.scene, cam, cam, g, null as unknown as ThreeNS.Material, null as unknown as ThreeNS.Group)
            const end = Math.min(count, g.drawRange.start + g.drawRange.count)
            for (let k = 0; k < n; k++) {
              for (let i = g.drawRange.start; i < end; i++) {
                const idx = g.index ? g.index.getX(i) : i
                mesh.getVertexPosition(idx, v).applyMatrix4(mesh.matrixWorld)
                sombras.push([v.x.toFixed(1), v.y.toFixed(1), v.z.toFixed(1)].join(','))
              }
            }
            mesh.onAfterShadow(dummy, s.scene, cam, cam, g, null as unknown as ThreeNS.Material, null as unknown as ThreeNS.Group)
            assert.deepEqual({ start: g.drawRange.start, count: g.drawRange.count }, { start: 0, count: Infinity })
          }
        }
        for (const c of o.children) traverse(c)
      }
      traverse(root)
      vertices.sort()
      sombras.sort()
      return { vertices, sombras, tris, meshes }
    }

    const before = crear()
    const after = crear()
    fusionarExtras({
      clientes: after.clientes.map((c) => c.group),
      decoracion: [after.navidad.group!, after.campanita, after.noche.group],
      excluir: [after.noche.luna, after.navidad.estrella!, after.navidad.luces!],
      movil,
    })

    const comparar = (actual: string[], expected: string[], mensaje: string) => {
      assert.equal(actual.length, expected.length, mensaje)
      const remaining = expected.map((x) => x.split(',').map(Number))
      const buckets = new Map<string, number[]>()
      const kb = (a: number[], dx = 0, dy = 0, dz = 0) => [Math.round(a[0]) + dx, Math.round(a[1]) + dy, Math.round(a[2]) + dz].join(',')
      remaining.forEach((a, i) => {
        const k = kb(a)
        const b = buckets.get(k)
        if (b) b.push(i)
        else buckets.set(k, [i])
      })
      const used = new Set<number>()
      for (const value of actual) {
        const a = value.split(',').map(Number)
        let found = -1
        search: for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
          for (const i of buckets.get(kb(a, dx, dy, dz)) ?? []) {
            if (used.has(i)) continue
            const b = remaining[i]
            if (a.every((x, j) => Math.abs(x - b[j]) <= (j < 3 ? 0.11 : 0.011))) {
              found = i
              break search
            }
          }
        }
        assert.ok(found >= 0, mensaje + ': no se encontró ' + value)
        used.add(found)
      }
    }

    for (const pose of [0, 1]) {
      if (pose === 1) {
        for (const s of [before, after]) {
          for (const c of s.clientes) {
            c.group.position.x += 12
            c.group.rotation.y += 0.4
            c.rig.armL.rotation.x = 0.7
            c.rig.forearmR.rotation.x = -0.8
            c.rig.legL.rotation.x = -0.5
            c.rig.head.rotation.y = 0.6
          }
          s.campanita.rotation.z = 0.3
        }
      }
      const rb = roots(before)
      const ra = roots(after)
      for (let i = 0; i < rb.length; i++) {
        const b = capturar(before, rb[i])
        const a = capturar(after, ra[i])
        assert.equal(a.tris, b.tris, rb[i].name + ': triángulos')
        assert.ok(a.meshes < b.meshes, rb[i].name + ': debe reducir mallas')
        comparar(a.vertices, b.vertices, rb[i].name + ': vértices, colores y materiales')
        if (movil && i >= 3) assert.equal(a.sombras.length, 0, rb[i].name + ': decoración móvil sin sombra')
        else comparar(a.sombras, b.sombras, rb[i].name + ': sombras')
      }
    }

    const materiales = new Set<ThreeNS.Material>()
    for (const c of after.clientes) {
      c.group.traverse((o) => {
        const mesh = o as ThreeNS.Mesh
        if (!mesh.isMesh) return
        assert.equal(o.userData.noRaycast, true)
        materiales.add(mesh.material as ThreeNS.Material)
        if (movil) assert.equal(mesh.castShadow, false)
      })
      assert.equal(c.group.children.filter((o) => (o as ThreeNS.SkinnedMesh).isSkinnedMesh).length, 1)
    }
    assert.ok(materiales.size <= 2, 'los clientes comparten el material fusionado')

    for (const esNoche of [false, true, false]) {
      after.noche.setNoche(esNoche)
      ajustarNavidadNoche(after.navidad, esNoche)
      after.noche.group.traverse((o) => {
        if ((o as ThreeNS.Mesh).isMesh) assert.equal(visible(o), esNoche)
      })
      for (const c of after.clientes) assert.equal(c.group.visible, true)
    }
    assert.equal(after.noche.luzFarol.castShadow, false)
    assert.equal(after.navidad.luces!.parent, after.navidad.group)
    assert.equal(after.navidad.estrella!.parent, after.navidad.group)
    after.clientes[0].group.visible = false
    after.clientes[0].group.traverse((o) => { if ((o as ThreeNS.Mesh).isMesh) assert.equal(visible(o), false) })
  })
}
