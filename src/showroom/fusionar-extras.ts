/**
 * Perf: reduce los draw calls de clientes y decoración agregados después de la fusión inicial.
 * Guarda color, rugosidad y metalicidad por vértice, así las piezas de distinto material
 * conservan su aspecto. Los clientes quedan unidos a su rig original mediante skinning rígido.
 */
import * as THREE from 'three'

type Preparado = {
  mesh: THREE.Mesh
  rel: THREE.Matrix4
  bone: number
}

function resolverIncluidos(shader: string): string {
  return shader.replace(/^[ \t]*#include +<([\w\d./]+)>/gm, (_match, nombre: string) => {
    const chunk = (THREE.ShaderChunk as Record<string, string>)[nombre]
    if (chunk === undefined) throw new Error('Chunk de shader desconocido: ' + nombre)
    return resolverIncluidos(chunk)
  })
}

function crearMaterial(): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1, metalness: 1 })
  m.name = 'extras_fusionados'
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '\n#include <common>\nattribute vec3 pbSuperficie;\nvarying vec3 vPbSuperficie;\n')
      .replace('#include <begin_vertex>', '\n#include <begin_vertex>\nvPbSuperficie = pbSuperficie;\n')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '\n#include <common>\nvarying vec3 vPbSuperficie;\n')
      .replace('#include <roughnessmap_fragment>', '\n#include <roughnessmap_fragment>\nroughnessFactor = vPbSuperficie.x;\n')
      .replace('#include <metalnessmap_fragment>', '\n#include <metalnessmap_fragment>\nmetalnessFactor = vPbSuperficie.y;\n')
    // El árbol recibe sombras solo en la maceta: conservar esa diferencia por vértice.
    const luces = resolverIncluidos('#include <lights_fragment_begin>')
    const lucesPorVertice = ['', luces.replace(/\breceiveShadow\b/g, '( receiveShadow && vPbSuperficie.z > 0.5 )'), ''].join(String.fromCharCode(10))
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_begin>', () => lucesPorVertice)
  }
  m.customProgramCacheKey = () => 'pb-extras-fusionados-v2'
  return m
}

export type OpcionesExtras = {
  clientes: THREE.Object3D[]
  decoracion: THREE.Object3D[]
  excluir: THREE.Object3D[]
  movil: boolean
}

function compatible(o: THREE.Object3D): o is THREE.Mesh {
  const mesh = o as THREE.Mesh
  if (!mesh.isMesh || (o as THREE.InstancedMesh).isInstancedMesh || (o as THREE.SkinnedMesh).isSkinnedMesh) return false
  if (!mesh.visible || mesh.children.length > 0) return false
  const m = mesh.material
  if (Array.isArray(m) || !(m instanceof THREE.MeshStandardMaterial) || (m as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) return false
  if (!m.visible || m.transparent || m.opacity !== 1 || m.vertexColors || m.flatShading || m.wireframe) return false
  if (m.map || m.normalMap || m.roughnessMap || m.metalnessMap || m.emissiveMap || m.aoMap || m.alphaMap || m.bumpMap || m.displacementMap || m.lightMap) return false
  if (m.emissive.r !== 0 || m.emissive.g !== 0 || m.emissive.b !== 0) return false
  if (m.alphaTest !== 0 || !m.depthWrite || !m.depthTest || (m.clippingPlanes && m.clippingPlanes.length)) return false
  const g = mesh.geometry
  return Boolean(g.attributes.position && g.attributes.normal && Object.keys(g.morphAttributes).length === 0)
}

export function fusionarExtras(op: OpcionesExtras): void {
  const compartidos = new Map<THREE.Side, THREE.MeshStandardMaterial>()
  const materialPara = (side: THREE.Side) => {
    let m = compartidos.get(side)
    if (!m) {
      m = crearMaterial()
      m.side = side
      compartidos.set(side, m)
    }
    return m
  }
  const excluir = new Set(op.excluir)
  const clientes = new Set(op.clientes)

  for (const root of op.decoracion) {
    if (!op.movil) continue
    root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = false
    })
  }

  for (const root of [...op.clientes, ...op.decoracion]) {
    // Procesar cada raíz por separado conserva sus límites de animación y de visibilidad día/noche.
    root.updateWorldMatrix(true, true)
    const esCliente = clientes.has(root)
    const buckets = new Map<string, THREE.Mesh[]>()
    const visitar = (o: THREE.Object3D) => {
      for (const c of o.children) {
        if (excluir.has(c)) continue
        // No mezclar hijos de grupos de día/noche distintos ni subgrupos con animación propia.
        if (!esCliente && c.userData.noFusionarExtras) continue
        if (compatible(c)) {
          const m = c.material as THREE.MeshStandardMaterial
          let cadena = ''
          for (let p: THREE.Object3D | null = c.parent; p && p !== root; p = p.parent) {
            if (!p.visible) cadena += p.uuid + ','
          }
          const key = [m.side, c.renderOrder, c.layers.mask, c.frustumCulled ? 1 : 0, m.fog ? 1 : 0, m.toneMapped ? 1 : 0, m.envMapIntensity, cadena].join('|')
          let b = buckets.get(key)
          if (!b) {
            b = []
            buckets.set(key, b)
          }
          b.push(c)
        }
        visitar(c)
      }
    }
    visitar(root)

    for (const lista of buckets.values()) {
      if (lista.length < 2) continue
      const items: Preparado[] = []
      const bones: THREE.Bone[] = []
      const boneIndex = new Map<THREE.Object3D, number>()
      const inv = root.matrixWorld.clone().invert()
      const orden = [...lista].sort((a, b) => Number(b.castShadow) - Number(a.castShadow))
      for (const mesh of orden) {
        let bone = 0
        if (esCliente && mesh.parent) {
          const p = mesh.parent
          let idx = boneIndex.get(p)
          if (idx === undefined) {
            idx = bones.length
            bones.push(p as THREE.Bone)
            boneIndex.set(p, idx)
          }
          bone = idx
        }
        items.push({ mesh, rel: new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld), bone })
      }

      let vertices = 0
      let indicesCount = 0
      for (const it of items) {
        const g = it.mesh.geometry
        vertices += g.attributes.position.count
        indicesCount += g.index ? g.index.count : g.attributes.position.count
      }
      const position = new Float32Array(vertices * 3)
      const normal = new Float32Array(vertices * 3)
      const color = new Float32Array(vertices * 3)
      const superficie = new Float32Array(vertices * 3)
      const skinIndex = esCliente ? new Uint16Array(vertices * 4) : null
      const skinWeight = esCliente ? new Float32Array(vertices * 4) : null
      const index = vertices > 65535 ? new Uint32Array(indicesCount) : new Uint16Array(indicesCount)

      let vo = 0
      let io = 0
      let shadowIndices = 0
      const v = new THREE.Vector3()
      const n = new THREE.Vector3()
      const nm = new THREE.Matrix3()
      for (const it of items) {
        const g = it.mesh.geometry
        const m = it.mesh.material as THREE.MeshStandardMaterial
        const p = g.attributes.position
        const nor = g.attributes.normal
        nm.getNormalMatrix(it.rel)
        for (let i = 0; i < p.count; i++) {
          const j = vo + i
          v.fromBufferAttribute(p, i).applyMatrix4(it.rel)
          n.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize()
          position[j * 3] = v.x
          position[j * 3 + 1] = v.y
          position[j * 3 + 2] = v.z
          normal[j * 3] = n.x
          normal[j * 3 + 1] = n.y
          normal[j * 3 + 2] = n.z
          color[j * 3] = m.color.r
          color[j * 3 + 1] = m.color.g
          color[j * 3 + 2] = m.color.b
          superficie[j * 3] = m.roughness
          superficie[j * 3 + 1] = m.metalness
          superficie[j * 3 + 2] = it.mesh.receiveShadow ? 1 : 0
          if (skinIndex && skinWeight) {
            skinIndex[j * 4] = it.bone
            skinWeight[j * 4] = 1
          }
        }
        const count = g.index ? g.index.count : p.count
        const flip = it.rel.determinant() < 0
        for (let i = 0; i < count; i++) {
          let k = i
          if (flip && i % 3 !== 0) k = i % 3 === 1 ? i + 1 : i - 1
          index[io + i] = vo + (g.index ? g.index.getX(k) : k)
        }
        vo += p.count
        io += count
        if (it.mesh.castShadow) shadowIndices = io
      }

      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.BufferAttribute(position, 3))
      geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3))
      geometry.setAttribute('color', new THREE.BufferAttribute(color, 3))
      geometry.setAttribute('pbSuperficie', new THREE.BufferAttribute(superficie, 3))
      if (skinIndex && skinWeight) {
        geometry.setAttribute('skinIndex', new THREE.BufferAttribute(skinIndex, 4))
        geometry.setAttribute('skinWeight', new THREE.BufferAttribute(skinWeight, 4))
      }
      geometry.setIndex(new THREE.BufferAttribute(index, 1))
      geometry.computeBoundingBox()
      geometry.computeBoundingSphere()

      const src = items[0].mesh
      const sm = src.material as THREE.MeshStandardMaterial
      // Los extras compatibles usan los valores por defecto de fog, tone mapping y entorno.
      let material = materialPara(sm.side)
      if (material.fog !== sm.fog || material.toneMapped !== sm.toneMapped || material.envMapIntensity !== sm.envMapIntensity) {
        material = crearMaterial()
        material.side = sm.side
        material.fog = sm.fog
        material.toneMapped = sm.toneMapped
        material.envMapIntensity = sm.envMapIntensity
      }

      let out: THREE.Mesh
      if (esCliente) {
        const skinned = new THREE.SkinnedMesh(geometry, material)
        root.add(skinned)
        skinned.updateMatrixWorld(true)
        skinned.bind(new THREE.Skeleton(bones), root.matrixWorld)
        skinned.computeBoundingBox()
        skinned.computeBoundingSphere()
        // Margen para los movimientos de brazos y piernas al animar el rig.
        if (skinned.boundingSphere) skinned.boundingSphere.radius += 40
        out = skinned
      } else {
        out = new THREE.Mesh(geometry, material)
        root.add(out)
      }
      out.name = 'fusion_' + root.name
      out.castShadow = shadowIndices > 0
      out.receiveShadow = items.some((it) => it.mesh.receiveShadow)
      out.renderOrder = src.renderOrder
      out.layers.mask = src.layers.mask
      out.frustumCulled = src.frustumCulled
      out.userData = { ...src.userData }
      if (src.userData.noRaycast || src.raycast !== THREE.Mesh.prototype.raycast) out.raycast = () => {}

      // En el pase de sombras solo se dibujan las piezas que ya proyectaban sombra.
      if (shadowIndices > 0 && shadowIndices < indicesCount) {
        out.onBeforeShadow = () => {
          geometry.setDrawRange(0, shadowIndices)
        }
        out.onAfterShadow = () => {
          geometry.setDrawRange(0, Infinity)
        }
      }

      for (const it of items) {
        it.mesh.removeFromParent()
        // Los clientes conservan sus geometrías y materiales compartidos.
        if (!esCliente) {
          it.mesh.geometry.dispose()
        }
      }
      root.updateMatrixWorld(true)
    }
  }
}
