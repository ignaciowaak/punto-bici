/**
 * Motor WebGL PBR 3D real (Three.js) para la portada de Punto Bici.
 * Cargado de forma asíncrona solo en portada para mantener liviano el bundle inicial.
 *
 * - Entorno metálico de estudio: PMREMGenerator + RoomEnvironment (reflejos reales, cero rellenos planos).
 * - Iluminación 3 puntos + luz puntual dinámica rojo Punto Bici (#D00A0A) que sube al entrar en Zona Roja.
 * - Acto 1: Piñón/plato mecánico 3D extruido con biseles + maza roja anodizada + 6 bulones + 24 púas 3D ensamblándose con el scroll.
 * - Actos 2-5: Cadenas metálicas 3D entrelazadas (eslabones oblongos alternados a 90°) en solo 2 InstancedMesh
 *   usando marcos de transporte paralelo (Bishop) sobre curvas CatmullRomCurve3 para 60fps estables sin giros bruscos.
 */
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export interface EstadoScroll3D {
  tSec: number
  pRueda: number
  entradaEscena: number
  darkMix: number
  redMix: number
  footRelease: number
  velScroll: number
  esMovil: boolean
}

export interface ControladorEscena3D {
  resize(vw: number, vh: number): void
  render(estado: EstadoScroll3D): void
  dispose(): void
}

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smoothstep = (e0: number, e1: number, x: number) => {
  const diff = e1 - e0
  const t = Math.abs(diff) < 0.0001 ? (x >= e1 ? 1 : 0) : clamp((x - e0) / diff)
  return t * t * (3 - 2 * t)
}
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3)

/**
 * Construye la geometría 3D de un eslabón metálico grueso tipo estadio/toroide oblongo
 * (dos tramos rectos paralelos + dos semicírculos) con tubo suave y biselado para reflejos metálicos nítidos.
 * Eje largo en +X, plano del eslabón en XY, espesor en Z.
 */
function crearGeometriaEslabon(
  straightLen: number,
  loopRadius: number,
  tubeRadius: number,
  pathSteps = 32,
  radialSteps = 12,
): THREE.BufferGeometry {
  const halfS = straightLen * 0.5
  const arcLen = Math.PI * loopRadius
  const totalLen = 2 * straightLen + 2 * arcLen

  const centers: THREE.Vector3[] = []
  const tangents: THREE.Vector3[] = []

  for (let i = 0; i <= pathSteps; i++) {
    const d = (i / pathSteps) * totalLen
    let x = 0
    let y = 0
    let tx = 1
    let ty = 0

    if (d < straightLen) {
      // Tramo superior: izq -> der
      const u = d / straightLen
      x = lerp(-halfS, halfS, u)
      y = loopRadius
      tx = 1
      ty = 0
    } else if (d < straightLen + arcLen) {
      // Semicírculo derecho: +pi/2 -> -pi/2
      const a = Math.PI * 0.5 - ((d - straightLen) / arcLen) * Math.PI
      x = halfS + Math.cos(a) * loopRadius
      y = Math.sin(a) * loopRadius
      tx = Math.sin(a)
      ty = -Math.cos(a)
    } else if (d < 2 * straightLen + arcLen) {
      // Tramo inferior: der -> izq
      const u = (d - straightLen - arcLen) / straightLen
      x = lerp(halfS, -halfS, u)
      y = -loopRadius
      tx = -1
      ty = 0
    } else {
      // Semicírculo izquierdo: -pi/2 -> -3pi/2
      const a = -Math.PI * 0.5 - ((d - 2 * straightLen - arcLen) / arcLen) * Math.PI
      x = -halfS + Math.cos(a) * loopRadius
      y = Math.sin(a) * loopRadius
      tx = Math.sin(a)
      ty = -Math.cos(a)
    }

    centers.push(new THREE.Vector3(x, y, 0))
    tangents.push(new THREE.Vector3(tx, ty, 0).normalize())
  }

  const positions: number[] = []
  const normals: number[] = []
  const indices: number[] = []

  for (let i = 0; i <= pathSteps; i++) {
    const c = centers[i]
    const t = tangents[i]
    // Normal en el plano XY (hacia afuera del eslabón)
    const nOutX = -t.y
    const nOutY = t.x

    for (let j = 0; j <= radialSteps; j++) {
      const phi = (j / radialSteps) * Math.PI * 2
      const cosP = Math.cos(phi)
      const sinP = Math.sin(phi)
      // Sección ligeramente ovalada/chaflanada para dar sensación forjada y multiplicar brillos especulares
      const rx = tubeRadius * 1.06 * cosP
      const rz = tubeRadius * 0.94 * sinP
      const nx = nOutX * cosP
      const ny = nOutY * cosP
      const nz = sinP
      const nLen = Math.hypot(nx, ny, nz) || 1

      positions.push(c.x + nOutX * rx, c.y + nOutY * rx, rz)
      normals.push(nx / nLen, ny / nLen, nz / nLen)
    }
  }

  const stride = radialSteps + 1
  for (let i = 0; i < pathSteps; i++) {
    for (let j = 0; j < radialSteps; j++) {
      const a = i * stride + j
      const b = (i + 1) * stride + j
      const c = (i + 1) * stride + (j + 1)
      const d = i * stride + (j + 1)
      indices.push(a, b, d, b, c, d)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geo.setIndex(indices)
  return geo
}

/**
 * Construye el plato/piñón 3D extruido con 18 dientes mecánicos, 6 ventanas de alivio y biselado real.
 */
function crearGeometriaPinon(radius: number): THREE.ExtrudeGeometry {
  const teeth = 18
  const outerR = radius * 1.0
  const rootR = radius * 0.84
  const shape = new THREE.Shape()

  for (let i = 0; i < teeth; i++) {
    const step = (Math.PI * 2) / teeth
    const a0 = i * step
    const a1 = a0 + step * 0.16
    const a2 = a0 + step * 0.34
    const a3 = a0 + step * 0.54
    const a4 = a0 + step * 0.72

    const p0x = Math.cos(a0) * rootR
    const p0y = Math.sin(a0) * rootR
    if (i === 0) shape.moveTo(p0x, p0y)
    else shape.lineTo(p0x, p0y)

    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR)
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR)
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR)
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR)
  }
  shape.closePath()

  // Agujero central para la maza
  const centerHole = new THREE.Path()
  centerHole.absarc(0, 0, radius * 0.36, 0, Math.PI * 2, true)
  shape.holes.push(centerHole)

  // 6 ventanas radiales de alivio (estética de plato CNC de alta gama)
  const spokes = 6
  const holeR = radius * 0.115
  const holeDist = radius * 0.60
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2 + Math.PI / 6
    const hole = new THREE.Path()
    hole.absarc(Math.cos(a) * holeDist, Math.sin(a) * holeDist, holeR, 0, Math.PI * 2, true)
    shape.holes.push(hole)
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: radius * 0.14,
    bevelEnabled: true,
    bevelThickness: radius * 0.045,
    bevelSize: radius * 0.032,
    bevelSegments: 3,
    curveSegments: 18,
  })
  geo.center()
  return geo
}

/**
 * Construye una púa/fragmento mecánico 3D biselado que vuela desde el espacio y se ensambla en el piñón.
 */
function crearGeometriaPua(size: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape()
  s.moveTo(-size * 0.36, 0)
  s.lineTo(-size * 0.22, size * 0.65)
  s.lineTo(0, size * 1.15)
  s.lineTo(size * 0.22, size * 0.65)
  s.lineTo(size * 0.36, 0)
  s.closePath()

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: size * 0.22,
    bevelEnabled: true,
    bevelThickness: size * 0.07,
    bevelSize: size * 0.05,
    bevelSegments: 2,
  })
  geo.center()
  return geo
}

interface DatosPua {
  mesh: THREE.Mesh
  angle: number
  targetR: number
  scatterPos: THREE.Vector3
  scatterRot: THREE.Euler
  delay: number
}

export function crearEscena3D(canvas: HTMLCanvasElement): ControladorEscena3D | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
  } catch {
    return null
  }

  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.22
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

  const scene = new THREE.Scene()

  // Entorno metálico de estudio PBR (reflejos reales de softboxes)
  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()
  const roomEnv = new RoomEnvironment()
  const envRT = pmrem.fromScene(roomEnv, 0.035)
  scene.environment = envRT.texture
  roomEnv.dispose()
  pmrem.dispose()

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
  camera.position.set(0, 0, 10.5)

  // ── Iluminación de estudio ──
  const keyLight = new THREE.DirectionalLight(0xf5f8ff, 2.8)
  keyLight.position.set(5, 7, 8)
  scene.add(keyLight)

  const rimLight = new THREE.DirectionalLight(0xd8e6ff, 2.1)
  rimLight.position.set(-7, 5, -3)
  scene.add(rimLight)

  const fillLight = new THREE.DirectionalLight(0x9aa4b2, 0.85)
  fillLight.position.set(0, -6, 4)
  scene.add(fillLight)

  // Luz roja dinámica que baña los biseles metálicos con reflejos carmesí en Zona Roja
  const redPointLight = new THREE.PointLight(0xd00a0a, 0.8, 26, 1.4)
  redPointLight.position.set(2.5, -2.0, 5.2)
  scene.add(redPointLight)

  const redRimLight = new THREE.PointLight(0xff1e1e, 0.0, 22, 1.5)
  redRimLight.position.set(-4.0, 2.6, 3.8)
  scene.add(redRimLight)

  // ── Materiales PBR metálicos ──
  const matGunmetal = new THREE.MeshStandardMaterial({
    color: 0x22262d,
    metalness: 0.95,
    roughness: 0.16,
    envMapIntensity: 1.65,
  })
  const matBrushedSteel = new THREE.MeshStandardMaterial({
    color: 0x8e97a6,
    metalness: 0.97,
    roughness: 0.12,
    envMapIntensity: 2.05,
  })
  const matChrome = new THREE.MeshStandardMaterial({
    color: 0xe2e6ee,
    metalness: 0.98,
    roughness: 0.1,
    envMapIntensity: 2.0,
  })
  const matRedAnodized = new THREE.MeshStandardMaterial({
    color: 0xd00a0a,
    metalness: 0.74,
    roughness: 0.22,
    envMapIntensity: 1.45,
  })
  const matDarkBore = new THREE.MeshStandardMaterial({
    color: 0x101215,
    metalness: 0.85,
    roughness: 0.34,
    envMapIntensity: 1.0,
  })

  // ── ACTO 1: Grupo del piñón/rueda 3D mecánica ──
  const wheelGroup = new THREE.Group()
  scene.add(wheelGroup)

  const wheelRadius = 1.42
  const sprocketGeo = crearGeometriaPinon(wheelRadius)
  const sprocketMesh = new THREE.Mesh(sprocketGeo, matGunmetal)
  wheelGroup.add(sprocketMesh)

  // Aro biselado de acero cromado alrededor de la maza
  const ringGeo = new THREE.TorusGeometry(wheelRadius * 0.44, wheelRadius * 0.055, 16, 48)
  const ringMesh = new THREE.Mesh(ringGeo, matChrome)
  ringMesh.position.z = wheelRadius * 0.09
  wheelGroup.add(ringMesh)

  // Maza roja anodizada en relieve
  const hubGeo = new THREE.CylinderGeometry(wheelRadius * 0.37, wheelRadius * 0.39, wheelRadius * 0.26, 36)
  hubGeo.rotateX(Math.PI * 0.5)
  const hubMesh = new THREE.Mesh(hubGeo, matRedAnodized)
  wheelGroup.add(hubMesh)

  // Eje central hueco oscuro + aro interior cromado
  const boreGeo = new THREE.CylinderGeometry(wheelRadius * 0.15, wheelRadius * 0.15, wheelRadius * 0.30, 28)
  boreGeo.rotateX(Math.PI * 0.5)
  const boreMesh = new THREE.Mesh(boreGeo, matDarkBore)
  wheelGroup.add(boreMesh)

  const innerLipGeo = new THREE.TorusGeometry(wheelRadius * 0.16, wheelRadius * 0.025, 12, 32)
  const innerLipMesh = new THREE.Mesh(innerLipGeo, matChrome)
  innerLipMesh.position.z = wheelRadius * 0.15
  wheelGroup.add(innerLipMesh)

  // 6 bulones hexagonales mecanizados alrededor de la maza
  const boltGeo = new THREE.CylinderGeometry(wheelRadius * 0.042, wheelRadius * 0.042, wheelRadius * 0.30, 6)
  boltGeo.rotateX(Math.PI * 0.5)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const bolt = new THREE.Mesh(boltGeo, matChrome)
    bolt.position.set(Math.cos(a) * wheelRadius * 0.27, Math.sin(a) * wheelRadius * 0.27, wheelRadius * 0.02)
    wheelGroup.add(bolt)
  }

  // 24 púas/fragmentos 3D que vuelan desde el espacio 3D y se ensamblan en la rueda
  const shardGeo = crearGeometriaPua(0.42)
  const shards: DatosPua[] = []
  const totalShards = 24
  for (let i = 0; i < totalShards; i++) {
    const angle = (i / totalShards) * Math.PI * 2
    const mat = i % 6 === 0 ? matRedAnodized : i % 2 === 0 ? matChrome : matGunmetal
    const mesh = new THREE.Mesh(shardGeo, mat)
    const dist = 3.2 + (i % 4) * 1.15
    const zScatter = ((i % 5) - 2) * 1.55
    shards.push({
      mesh,
      angle,
      targetR: wheelRadius * 1.04,
      scatterPos: new THREE.Vector3(
        Math.cos(angle + (i % 2 === 0 ? 0.28 : -0.24)) * dist,
        Math.sin(angle + (i % 2 === 0 ? 0.28 : -0.24)) * dist,
        zScatter,
      ),
      scatterRot: new THREE.Euler(
        (i % 2 === 0 ? 1 : -1) * (1.8 + (i % 3) * 0.7),
        (i % 3 === 0 ? -1 : 1) * (1.5 + (i % 4) * 0.6),
        angle - Math.PI * 0.5 + (i % 2 === 0 ? 2.4 : -2.2),
      ),
      delay: (i % 6) * 0.042,
    })
    wheelGroup.add(mesh)
  }

  // ── ACTOS 2-5: Cadenas 3D entrelazadas (2 InstancedMesh = 2 draw calls) ──
  // Eslabón escultórico grueso: straightLen = 0.22, loopRadius = 0.145, tubeRadius = 0.062
  // Longitud total exterior ~ 0.22 + 2*(0.145 + 0.062) = 0.634; paso entre eslabones ~ 0.34 para encastre perfecto
  const linkGeo = crearGeometriaEslabon(0.22, 0.145, 0.062, 28, 12)
  const MAX_LINKS_PER_MESH = 260
  const linksEven = new THREE.InstancedMesh(linkGeo, matGunmetal, MAX_LINKS_PER_MESH)
  const linksOdd = new THREE.InstancedMesh(linkGeo, matBrushedSteel, MAX_LINKS_PER_MESH)
  linksEven.frustumCulled = false
  linksOdd.frustumCulled = false
  linksEven.count = 0
  linksOdd.count = 0
  scene.add(linksEven)
  scene.add(linksOdd)

  // Variables reutilizables (cero GC en el loop 60fps)
  let halfH = 3.8
  let halfW = 3.8
  const tmpMatrix = new THREE.Matrix4()
  const tmpPos = new THREE.Vector3()
  const tmpQuat = new THREE.Quaternion()
  const tmpScale = new THREE.Vector3()
  const tmpBasis = new THREE.Matrix4()
  const prevTangent = new THREE.Vector3()
  const curTangent = new THREE.Vector3()
  const frameNormal = new THREE.Vector3()
  const frameBinormal = new THREE.Vector3()
  const rotAxis = new THREE.Vector3()
  const twistQuat = new THREE.Quaternion()
  const rot90Quat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI * 0.5)

  let countEven = 0
  let countOdd = 0

  /**
   * Coloca eslabones 3D entrelazados a lo largo de una curva CatmullRomCurve3 usando
   * marcos de transporte paralelo (Bishop) para que nunca giren ni se inviertan en curvas en S.
   */
  function agregarCadena(
    puntos: THREE.Vector3[],
    reveal: number,
    linkScale: number,
    pitchBase: number,
    phaseOffset = 0,
  ) {
    if (reveal <= 0.01) return
    const curve = new THREE.CatmullRomCurve3(puntos, false, 'centripetal', 0.5)
    const totalLen = curve.getLength()
    const pitch = pitchBase * linkScale
    const totalLinks = Math.max(2, Math.floor(totalLen / pitch))
    const visibleLinks = Math.min(totalLinks, Math.floor(totalLinks * clamp(reveal)))
    if (visibleLinks <= 0) return

    // Marco inicial de transporte paralelo
    curve.getTangentAt(0, prevTangent).normalize()
    const refUp = Math.abs(prevTangent.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0)
    frameNormal.crossVectors(refUp, prevTangent).normalize()
    frameBinormal.crossVectors(prevTangent, frameNormal).normalize()

    for (let i = 0; i < visibleLinks; i++) {
      const u = clamp((i + 0.5) / totalLinks, 0.001, 0.999)
      curve.getPointAt(u, tmpPos)
      curve.getTangentAt(u, curTangent).normalize()

      // Transporte paralelo del vector normal sin flip
      const dot = clamp(prevTangent.dot(curTangent), -1, 1)
      if (dot < 0.99999) {
        rotAxis.crossVectors(prevTangent, curTangent)
        const axisLen = rotAxis.length()
        if (axisLen > 1e-5) {
          rotAxis.divideScalar(axisLen)
          const angle = Math.acos(dot)
          twistQuat.setFromAxisAngle(rotAxis, angle)
          frameNormal.applyQuaternion(twistQuat).normalize()
        }
      }
      frameBinormal.crossVectors(curTangent, frameNormal).normalize()
      prevTangent.copy(curTangent)

      // Base: eje X = tangente (largo del eslabón), Y = normal, Z = binormal
      tmpBasis.makeBasis(curTangent, frameNormal, frameBinormal)
      tmpQuat.setFromRotationMatrix(tmpBasis)

      // Alternar 90° en cada eslabón + sutil torsión orgánica para atrapar más reflejos
      const isOdd = ((i + phaseOffset) & 1) === 1
      if (isOdd) {
        tmpQuat.multiply(rot90Quat)
      }

      // Escala suave en la punta mientras la cadena sale disparada
      let s = linkScale
      if (reveal < 0.99 && i >= visibleLinks - 2) {
        s *= smoothstep(0, 1, (visibleLinks - i) * 0.55)
      }
      tmpScale.set(s, s, s)
      tmpMatrix.compose(tmpPos, tmpQuat, tmpScale)

      if (isOdd) {
        if (countOdd < MAX_LINKS_PER_MESH) {
          linksOdd.setMatrixAt(countOdd++, tmpMatrix)
        }
      } else {
        if (countEven < MAX_LINKS_PER_MESH) {
          linksEven.setMatrixAt(countEven++, tmpMatrix)
        }
      }
    }
  }

  // Estado suavizado con inercia para que el scroll se sienta físico y sedoso
  let smPRueda = 0
  let smEntrada = 0
  let smDark = 0
  let smRed = 0
  let smFoot = 0
  let smVel = 0
  let iniciado = false

  function resize(vw: number, vh: number) {
    const w = Math.max(1, vw)
    const h = Math.max(1, vh)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const fovRad = THREE.MathUtils.degToRad(camera.fov)
    halfH = Math.tan(fovRad * 0.5) * camera.position.z
    halfW = halfH * camera.aspect
  }

  function render(estado: EstadoScroll3D) {
    if (!iniciado) {
      smPRueda = estado.pRueda
      smEntrada = estado.entradaEscena
      smDark = estado.darkMix
      smRed = estado.redMix
      smFoot = estado.footRelease
      smVel = estado.velScroll
      iniciado = true
    } else {
      // Lerp rápido pero con amortiguación elástica (evita saltos bruscos de rueda de mouse)
      const k = 0.22
      smPRueda = lerp(smPRueda, estado.pRueda, k)
      smEntrada = lerp(smEntrada, estado.entradaEscena, k)
      smDark = lerp(smDark, estado.darkMix, k)
      smRed = lerp(smRed, estado.redMix, k)
      smFoot = lerp(smFoot, estado.footRelease, k)
      smVel = lerp(smVel, estado.velScroll, 0.14)
    }

    if (smEntrada <= 0.004 || smFoot >= 0.994) {
      wheelGroup.visible = false
      linksEven.count = 0
      linksOdd.count = 0
      renderer.clear()
      return
    }

    const t = estado.tSec
    const esMovil = estado.esMovil
    const W = halfW
    const H = halfH

    // Intensidad de luz roja dinámica: sube dramáticamente en Zona Roja (#D00A0A)
    redPointLight.intensity = lerp(0.8, 16.0, smRed)
    redPointLight.position.set(Math.sin(t * 0.7) * W * 0.45, -H * 0.25 + Math.cos(t * 0.5) * 0.8, 4.8)
    redRimLight.intensity = lerp(0.0, 12.0, smRed)
    redRimLight.position.set(-W * 0.55, H * 0.35, 3.6)

    // ── ACTO 1: Ensamble 3D del piñón/rueda metálica ──
    const wheelExit = smoothstep(0.80, 0.99, smPRueda)
    const wheelVis = smEntrada * (1 - wheelExit)

    if (wheelVis > 0.01) {
      wheelGroup.visible = true
      const assembleP = smoothstep(0.0, 0.54, smPRueda)
      const baseScale = esMovil ? Math.min(W * 0.42, 0.92) : Math.min(W * 0.21, 1.18)
      const curScale = baseScale * (0.45 + 0.55 * easeOutCubic(smEntrada)) * (1 - wheelExit * 0.35)

      wheelGroup.scale.setScalar(curScale)
      wheelGroup.position.set(
        0,
        lerp(0, H * 0.72, wheelExit) - (esMovil ? 0.12 : 0.08),
        lerp(0.6, -3.5, wheelExit),
      )

      // Giro mecánico atado al scroll + leve inclinación 3D para exhibir los biseles metálicos
      wheelGroup.rotation.z = -smPRueda * Math.PI * 3.0 - t * 0.18
      wheelGroup.rotation.x = Math.sin(t * 0.85 + smPRueda * 2.2) * 0.24 + 0.14
      wheelGroup.rotation.y = Math.cos(t * 0.7 + smPRueda * 1.8) * 0.28

      // 24 púas 3D que vuelan desde sus posiciones dispersas en 3D hasta encastrarse en el aro
      for (let i = 0; i < shards.length; i++) {
        const s = shards[i]
        const localP = easeOutCubic(clamp((assembleP - s.delay) / (1 - s.delay)))
        const tx = Math.cos(s.angle) * s.targetR
        const ty = Math.sin(s.angle) * s.targetR

        s.mesh.position.set(
          lerp(s.scatterPos.x, tx, localP),
          lerp(s.scatterPos.y, ty, localP),
          lerp(s.scatterPos.z, 0, localP),
        )
        s.mesh.rotation.set(
          lerp(s.scatterRot.x, 0, localP),
          lerp(s.scatterRot.y, 0, localP),
          lerp(s.scatterRot.z, s.angle - Math.PI * 0.5, localP),
        )
        s.mesh.scale.setScalar(lerp(0.65, 1.0, localP))
      }
    } else {
      wheelGroup.visible = false
    }

    // ── ACTOS 2-5: Cadenas metálicas 3D en primer plano ──
    countEven = 0
    countOdd = 0

    const linkScale = esMovil ? 0.76 : 0.96
    const pitchBase = 0.345
    const inertia = clamp(smVel * 0.018, -0.55, 0.55)
    const releaseLift = easeOutCubic(smFoot) * (H * 2.5)
    const releaseZ = -easeOutCubic(smFoot) * 2.2

    // ACTO 2: 3 cadenas disparadas desde la rueda central hacia izq, der y abajo
    const shootP = smoothstep(0.48, 0.92, smPRueda)
    const shootFade = 1 - smoothstep(0.86, 1.0, smPRueda)
    if (shootP > 0.01 && shootFade > 0.02) {
      const wy = wheelGroup.position.y
      const wWave = Math.sin(t * 2.1) * 0.24
      const shootReveal = shootP * shootFade

      // Cadena izquierda
      agregarCadena(
        [
          new THREE.Vector3(-0.35, wy, 0.2),
          new THREE.Vector3(-W * 0.55, wy + 0.32 + wWave, 1.15),
          new THREE.Vector3(-W * 1.25, wy - 0.38 - wWave * 0.6, 1.85),
        ],
        shootReveal,
        linkScale,
        pitchBase,
        0,
      )
      // Cadena derecha
      agregarCadena(
        [
          new THREE.Vector3(0.35, wy, 0.2),
          new THREE.Vector3(W * 0.55, wy - 0.28 - wWave, 1.15),
          new THREE.Vector3(W * 1.25, wy + 0.36 + wWave * 0.6, 1.85),
        ],
        shootReveal,
        linkScale,
        pitchBase,
        1,
      )
      // Cadena inferior
      agregarCadena(
        [
          new THREE.Vector3(0, wy - 0.35, 0.2),
          new THREE.Vector3(0.38 + wWave, lerp(wy - 0.5, -H * 1.25, 0.48), 1.3),
          new THREE.Vector3(-0.24 - wWave * 0.5, -H * 1.3, 2.0),
        ],
        shootReveal,
        linkScale,
        pitchBase,
        0,
      )
    }

    // ACTO 3 (Zona Negra #0D0D0D): Cadena gruesa escultórica cruzando en primer plano sobre las tarjetas
    const darkChainAlpha = smoothstep(0.35, 0.85, smDark) * (1 - smoothstep(0.18, 0.82, smRed))
    if (darkChainAlpha > 0.01) {
      const sw1 = Math.sin(t * 1.65) * 0.32 + inertia
      const sw2 = Math.cos(t * 1.35 + 1.0) * 0.36 - inertia * 0.7
      const zFront = 1.65 + releaseZ

      // Arco principal escultórico cruzando el tercio medio-inferior (deja libre el título OFERTAS y precios)
      agregarCadena(
        [
          new THREE.Vector3(-W * 1.2, -H * 0.06 + sw1 * 0.45 + releaseLift, zFront - 0.3),
          new THREE.Vector3(-W * 0.38, -H * 0.34 + sw2 * 0.65 + releaseLift, zFront + 0.6),
          new THREE.Vector3(W * 0.36, -H * 0.56 + sw1 * 0.7 + releaseLift, zFront + 0.8),
          new THREE.Vector3(W * 1.2, -H * 0.32 + sw2 * 0.45 + releaseLift, zFront - 0.15),
        ],
        darkChainAlpha,
        linkScale * (esMovil ? 1.02 : 1.08),
        pitchBase,
        0,
      )

      // Segunda cadena sutil bordeando el margen derecho-superior para profundidad 3D
      agregarCadena(
        [
          new THREE.Vector3(W * 1.15, H * 0.72 - sw2 * 0.4 + releaseLift, zFront - 0.6),
          new THREE.Vector3(W * 0.86, H * 0.25 + sw1 * 0.45 + releaseLift, zFront + 0.2),
          new THREE.Vector3(W * 1.12, -H * 0.18 - sw1 * 0.35 + releaseLift, zFront - 0.3),
        ],
        darkChainAlpha,
        linkScale * 0.86,
        pitchBase,
        1,
      )
    }

    // ACTO 4 (Zona Roja #D00A0A → #7C0505): Cadenas serpenteantes verticales y horizontales
    const redChainAlpha = smoothstep(0.12, 0.75, smRed)
    if (redChainAlpha > 0.01) {
      const rw1 = Math.sin(t * 1.75) * 0.28 + inertia * 0.8
      const rw2 = Math.cos(t * 1.45 + 0.9) * 0.26 - inertia * 0.65
      const zRed = 1.7 + releaseZ
      const edgeX = esMovil ? W * 0.88 : W * 0.84

      // Cadena vertical izquierda serpenteando por el borde
      agregarCadena(
        [
          new THREE.Vector3(-edgeX + rw1 * 0.4, H * 1.25 + releaseLift, zRed - 0.3),
          new THREE.Vector3(-edgeX + 0.28 + rw2 * 0.5, H * 0.36 + releaseLift, zRed + 0.45),
          new THREE.Vector3(-edgeX - 0.16 + rw1 * 0.5, -H * 0.38 + releaseLift, zRed + 0.35),
          new THREE.Vector3(-edgeX + 0.18 + rw2 * 0.4, -H * 1.25 + releaseLift, zRed - 0.2),
        ],
        redChainAlpha,
        linkScale * 0.96,
        pitchBase,
        0,
      )

      // Cadena serpenteante que cruza el tercio inferior y sube por el borde derecho
      agregarCadena(
        [
          new THREE.Vector3(-W * 1.2, -H * 0.66 + rw2 * 0.4 + releaseLift, zRed + 0.2),
          new THREE.Vector3(-W * 0.22, -H * 0.76 - rw1 * 0.45 + releaseLift, zRed + 0.65),
          new THREE.Vector3(edgeX - 0.12 + rw1 * 0.4, -H * 0.42 + releaseLift, zRed + 0.5),
          new THREE.Vector3(edgeX + 0.14 - rw2 * 0.4, H * 0.38 + releaseLift, zRed + 0.25),
          new THREE.Vector3(edgeX - 0.08 + rw1 * 0.3, H * 1.25 + releaseLift, zRed - 0.3),
        ],
        redChainAlpha,
        linkScale * 0.94,
        pitchBase,
        1,
      )
    }

    linksEven.count = countEven
    linksOdd.count = countOdd
    linksEven.instanceMatrix.needsUpdate = true
    linksOdd.instanceMatrix.needsUpdate = true

    renderer.render(scene, camera)
  }

  function dispose() {
    sprocketGeo.dispose()
    ringGeo.dispose()
    hubGeo.dispose()
    boreGeo.dispose()
    innerLipGeo.dispose()
    boltGeo.dispose()
    shardGeo.dispose()
    linkGeo.dispose()
    matGunmetal.dispose()
    matBrushedSteel.dispose()
    matChrome.dispose()
    matRedAnodized.dispose()
    matDarkBore.dispose()
    envRT.dispose()
    renderer.dispose()
  }

  return { resize, render, dispose }
}
