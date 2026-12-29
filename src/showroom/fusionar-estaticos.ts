/**
 * Perf: fusiona mallas estáticas que comparten material dentro de un mismo "contenedor"
 * (escena, góndola, bici, parte animada, grupo de anillo, tarjeta de reseña).
 * Mismo material + mismas banderas de sombra/orden => mismo resultado visual, menos draw calls
 * (también en cada pase de shadow map).
 */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type OpcionesFusion = {
  /** Nodos cuyo transform cambia en runtime: sus descendientes se fusionan relativos a ellos. */
  animados: THREE.Object3D[]
  /** Raíces que delimitan identidad (góndolas, bicis, staff, Nacho, anillos, tarjetas). */
  contenedores: THREE.Object3D[]
  /** Subárboles que no se tocan (p. ej. bicis, cuyo highlight depende de mallas individuales). */
  excluirSubarboles: THREE.Object3D[]
  /** No fusionar estas mallas entre sí con otras, pero sí dentro de su propio subárbol (highlight por orden). */
  raicesLocales?: THREE.Object3D[]
  /** Grupos que deben poder ocultarse después de fusionar, sin agregar draw calls. */
  gruposOcultables?: THREE.Object3D[]
  /** Mallas que deben seguir siendo objetos propios (raycast sin recursión, highlight, etc.). */
  excluirMallas: Set<THREE.Object3D>
}

export type ResultadoFusion = {
  antes: number
  despues: number
  fusionadas: number
  nuevas: number
}

function firmaMaterial(m: THREE.Material): string {
  const s = m as THREE.MeshStandardMaterial
  return [
    m.type,
    s.color ? s.color.getHex() : '',
    s.roughness ?? '',
    s.metalness ?? '',
    s.map ? s.map.uuid : '',
    s.normalMap ? s.normalMap.uuid : '',
    s.roughnessMap ? s.roughnessMap.uuid : '',
    s.metalnessMap ? s.metalnessMap.uuid : '',
    s.emissive ? s.emissive.getHex() : '',
    s.emissiveIntensity ?? '',
    s.emissiveMap ? s.emissiveMap.uuid : '',
    s.aoMap ? s.aoMap.uuid : '',
    m.transparent ? 1 : 0,
    m.opacity,
    m.side,
    m.depthWrite ? 1 : 0,
    m.depthTest ? 1 : 0,
    m.alphaTest,
    s.flatShading ? 1 : 0,
    m.vertexColors ? 1 : 0,
    s.envMap ? s.envMap.uuid : '',
    s.envMapIntensity ?? '',
  ].join('|')
}

function materialFusionable(m: THREE.Material | THREE.Material[]): m is THREE.Material {
  if (Array.isArray(m)) return false
  if (m.visible === false) return false
  const mm = m as THREE.Material & { clippingPlanes?: unknown[] | null; wireframe?: boolean }
  if (mm.clippingPlanes && mm.clippingPlanes.length) return false
  if (mm.wireframe) return false
  // Transparentes: el orden de dibujo por distancia puede cambiar al fusionar.
  if (m.transparent && m.opacity < 1) return false
  return true
}

function firmaGeometria(g: THREE.BufferGeometry): string {
  const partes: string[] = [g.index ? 'i' : 'n']
  for (const nombre of Object.keys(g.attributes).sort()) {
    const a = g.attributes[nombre] as THREE.BufferAttribute
    partes.push(`${nombre}:${a.itemSize}:${a.normalized ? 1 : 0}`)
  }
  return partes.join('|')
}

/**
 * El GLB viene con meshopt: position/normal son InterleavedBufferAttribute normalizados (Int16/Int8).
 * applyMatrix4 escribe coordenadas de mundo en ese array entero y quedan recortadas a [-1, 1],
 * así que la malla fusionada colapsa a un cubo unitario. Pasar a Float32 antes de transformar.
 */
function aFloat32(g: THREE.BufferGeometry) {
  for (const nombre of Object.keys(g.attributes)) {
    const a = g.attributes[nombre] as THREE.BufferAttribute | THREE.InterleavedBufferAttribute
    const interleaved = (a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute === true
    const array = (a as THREE.BufferAttribute).array
    if (!interleaved && !a.normalized && array instanceof Float32Array) continue
    const itemSize = a.itemSize
    const out = new Float32Array(a.count * itemSize)
    for (let i = 0; i < a.count; i++) {
      for (let k = 0; k < itemSize; k++) out[i * itemSize + k] = a.getComponent(i, k)
    }
    g.setAttribute(nombre, new THREE.BufferAttribute(out, itemSize))
  }
}

function invertirWinding(g: THREE.BufferGeometry) {
  if (g.index) {
    const idx = g.index
    for (let i = 0; i < idx.count; i += 3) {
      const b = idx.getX(i + 1)
      idx.setX(i + 1, idx.getX(i + 2))
      idx.setX(i + 2, b)
    }
    idx.needsUpdate = true
  } else {
    for (const nombre of Object.keys(g.attributes)) {
      const a = g.attributes[nombre] as THREE.BufferAttribute
      const n = a.itemSize
      for (let i = 0; i < a.count; i += 3) {
        for (let k = 0; k < n; k++) {
          const b = a.array[(i + 1) * n + k]
          a.array[(i + 1) * n + k] = a.array[(i + 2) * n + k]
          a.array[(i + 2) * n + k] = b
        }
      }
      a.needsUpdate = true
    }
  }
}

export function fusionarMallasEstaticas(scene: THREE.Scene, op: OpcionesFusion): ResultadoFusion {
  scene.updateMatrixWorld(true)
  const animados = new Set(op.animados)
  const contenedores = new Set(op.contenedores)
  const gondolasFusion = new Set((op.gruposOcultables ?? []))
  const excluirSub = new Set(op.excluirSubarboles)
  const locales = new Set(op.raicesLocales ?? [])
  const nachoRoots = new Set(op.contenedores.filter((c) => c.name === 'personaje_nacho' || c.userData.character === 'nacho'))

  type Item = { mesh: THREE.Mesh; rel: THREE.Matrix4; global: boolean }
  const buckets = new Map<string, { root: THREE.Object3D; items: Item[] }>()
  let antes = 0

  const raizDe = (mesh: THREE.Object3D): { root: THREE.Object3D; global: boolean } => {
    let p: THREE.Object3D | null = mesh.parent
    let local: THREE.Object3D | null = null
    while (p && p !== scene) {
      if (animados.has(p)) return { root: p, global: false }
      if (locales.has(p) || nachoRoots.has(p) || contenedores.has(p) && (p.name || '').startsWith('waypoint_')) {
        if (!local) local = p
      }
      if (locales.has(p)) return { root: p, global: false }
      if (nachoRoots.has(p)) return { root: p, global: false }
      if ((p.name || '').startsWith('waypoint_')) return { root: p, global: false }
      p = p.parent
    }
    return { root: scene, global: true }
  }

  const visitar = (o: THREE.Object3D, excluido: boolean) => {
    const ex = excluido || excluirSub.has(o)
    if (!ex && (o as THREE.Mesh).isMesh && !(o as THREE.InstancedMesh).isInstancedMesh && !(o as THREE.SkinnedMesh).isSkinnedMesh) {
      const mesh = o as THREE.Mesh
      antes++
      const mat = mesh.material
      if (
        mesh.visible &&
        !op.excluirMallas.has(mesh) &&
        !animados.has(mesh) &&
        materialFusionable(mat) &&
        mesh.geometry &&
        mesh.geometry.attributes.position &&
        Object.keys(mesh.geometry.morphAttributes).length === 0 &&
        mesh.children.length === 0
      ) {
        const { root, global } = raizDe(mesh)
        const m = mat as THREE.Material
        const matSig = global ? firmaMaterial(m) : m.uuid
        const key = [
          root.uuid,
          global ? 'g' : 'l',
          matSig,
          firmaGeometria(mesh.geometry),
          mesh.castShadow ? 1 : 0,
          mesh.receiveShadow ? 1 : 0,
          mesh.renderOrder,
          mesh.layers.mask,
          mesh.frustumCulled ? 1 : 0,
        ].join('#')
        const inv = new THREE.Matrix4().copy(root.matrixWorld).invert()
        const rel = new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld)
        let b = buckets.get(key)
        if (!b) {
          b = { root, items: [] }
          buckets.set(key, b)
        }
        b.items.push({ mesh, rel, global })
      }
    }
    for (const c of o.children) visitar(c, ex)
  }
  visitar(scene, false)

  let fusionadas = 0
  let nuevas = 0
  const geosViejas = new Set<THREE.BufferGeometry>()
  const geosUsadas = new Set<THREE.BufferGeometry>()

  for (const { root, items } of buckets.values()) {
    if (items.length < 2) continue
    const geos: THREE.BufferGeometry[] = []
    for (const it of items) {
      const g = it.mesh.geometry.clone()
      // Solo atributos necesarios; grupos de multi-material no aplican (material único).
      g.clearGroups()
      aFloat32(g)
      g.applyMatrix4(it.rel)
      if (it.rel.determinant() < 0) invertirWinding(g)
      geos.push(g)
    }
    const merged = mergeGeometries(geos, false)
    for (const g of geos) g.dispose()
    if (!merged) continue
    merged.computeBoundingBox()
    merged.computeBoundingSphere()
    const src = items[0].mesh
    const out = new THREE.Mesh(merged, src.material)
    out.name = 'fusion_' + (src.name || src.type)
    out.castShadow = src.castShadow
    out.receiveShadow = src.receiveShadow
    out.renderOrder = src.renderOrder
    out.layers.mask = src.layers.mask
    out.frustumCulled = src.frustumCulled
    // Conservar identidad para raycast (staff / góndola / reseñas).
    const ud: Record<string, unknown> = {}
    for (const it of items) {
      for (const [k, v] of Object.entries(it.mesh.userData)) if (!(k in ud)) ud[k] = v
    }
    out.userData = ud
    if (items[0].global) out.raycast = () => {}
    // Registra qué vértices corresponden a cada góndola fija para poder ocultarla y restaurarla.
    {
      let offset = 0
      for (let i = 0; i < items.length; i++) {
        const mesh = items[i].mesh
        const count = geos[i].getAttribute('position').count
        let p: THREE.Object3D | null = mesh
        while (p && p !== scene) {
          if (gondolasFusion.has(p)) break
          p = p.parent
        }
        if (p && p !== scene) {
          const list = rangosFusion.get(p) ?? []
          list.push({ mesh: out, start: offset, count })
          rangosFusion.set(p, list)
        }
        offset += count
      }
    }
    root.add(out)
    nuevas++
    for (const it of items) {
      it.mesh.removeFromParent()
      geosViejas.add(it.mesh.geometry)
      fusionadas++
    }
  }

  scene.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.isMesh && m.geometry) geosUsadas.add(m.geometry)
  })
  for (const g of geosViejas) if (!geosUsadas.has(g)) g.dispose()

  fusionarLineas(scene, animados, locales, excluirSub)

  let despues = 0
  scene.traverse((o) => {
    if ((o as THREE.Mesh).isMesh || (o as THREE.Line).isLine) despues++
  })
  return { antes, despues, fusionadas, nuevas }
}

function fusionarLineas(
  scene: THREE.Scene,
  animados: Set<THREE.Object3D>,
  locales: Set<THREE.Object3D>,
  excluirSub: Set<THREE.Object3D>,
) {
  scene.updateMatrixWorld(true)
  type LItem = { obj: THREE.Line; rel: THREE.Matrix4 }
  const buckets = new Map<string, { root: THREE.Object3D; items: LItem[]; segments: boolean }>()
  const rootOf = (obj: THREE.Object3D): THREE.Object3D => {
    let p = obj.parent
    while (p && p !== scene) {
      if (animados.has(p) || locales.has(p) || (p.name || '').startsWith('waypoint_')) return p
      p = p.parent
    }
    return scene
  }
  const walk = (o: THREE.Object3D, excluded: boolean) => {
    const ex = excluded || excluirSub.has(o)
    const line = o as THREE.Line
    if (!ex && line.isLine && o.children.length === 0 && o.visible) {
      const mat = line.material as THREE.Material
      if (!Array.isArray(line.material) && mat.visible !== false && !mat.transparent) {
        const root = rootOf(o)
        const segments = (o as THREE.LineSegments).isLineSegments === true
        const key = [root.uuid, segments ? 's' : 'l', (mat as THREE.LineBasicMaterial).color?.getHex() ?? 0, mat.type, o.castShadow ? 1 : 0].join('#')
        const inv = new THREE.Matrix4().copy(root.matrixWorld).invert()
        const rel = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)
        let b = buckets.get(key)
        if (!b) {
          b = { root, items: [], segments }
          buckets.set(key, b)
        }
        b.items.push({ obj: line, rel })
      }
    }
    for (const c of o.children) walk(c, ex)
  }
  walk(scene, false)
  for (const b of buckets.values()) {
    if (b.items.length < 2) continue
    const geos: THREE.BufferGeometry[] = []
    for (const it of b.items) {
      let g = it.obj.geometry.clone()
      if (!b.segments) g = lineToSegments(g)
      aFloat32(g)
      g.applyMatrix4(it.rel)
      geos.push(g)
    }
    const merged = mergeGeometries(geos, false)
    for (const g of geos) g.dispose()
    if (!merged) continue
    const src = b.items[0].obj
    const out = new THREE.LineSegments(merged, src.material)
    out.name = 'fusion_lineas'
    out.castShadow = src.castShadow
    out.receiveShadow = src.receiveShadow
    out.raycast = () => {}
    b.root.add(out)
    for (const it of b.items) {
      const geo = it.obj.geometry
      it.obj.removeFromParent()
      geo.dispose()
    }
  }
}

function lineToSegments(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const pos = g.attributes.position
  const out: number[] = []
  for (let i = 0; i < pos.count - 1; i++) {
    out.push(pos.getX(i), pos.getY(i), pos.getZ(i), pos.getX(i + 1), pos.getY(i + 1), pos.getZ(i + 1))
  }
  const ng = new THREE.BufferGeometry()
  ng.setAttribute('position', new THREE.Float32BufferAttribute(out, 3))
  return ng
}

type RangoFusion = { mesh: THREE.Mesh; start: number; count: number; original?: Float32Array }
const rangosFusion = new WeakMap<THREE.Object3D, RangoFusion[]>()

/** Oculta o restaura un grupo aunque parte de su geometría esté fusionada en la escena. */
export function mostrarGrupoFusionado(grupo: THREE.Object3D, visible: boolean) {
  if (grupo.visible === visible) return
  grupo.visible = visible
  for (const r of rangosFusion.get(grupo) ?? []) {
    const pos = r.mesh.geometry.getAttribute('position')
    if (!pos) continue
    if (!r.original) {
      r.original = new Float32Array(r.count * 3)
      for (let i = 0; i < r.count; i++) {
        r.original[i * 3] = pos.getX(r.start + i)
        r.original[i * 3 + 1] = pos.getY(r.start + i)
        r.original[i * 3 + 2] = pos.getZ(r.start + i)
      }
    }
    for (let i = 0; i < r.count; i++) {
      if (visible) pos.setXYZ(r.start + i, r.original[i * 3], r.original[i * 3 + 1], r.original[i * 3 + 2])
      else pos.setXYZ(r.start + i, r.original[0], r.original[1], r.original[2])
    }
    pos.needsUpdate = true
  }
}
