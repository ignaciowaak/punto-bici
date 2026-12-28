import * as THREE from 'three'

export type NachoRig = {
  root: THREE.Group
  hips: THREE.Group
  torso: THREE.Group
  head: THREE.Group
  mouth: THREE.Mesh
  eyes: THREE.Group[]
  armL: THREE.Group
  armR: THREE.Group
  legL: THREE.Group
  legR: THREE.Group
  forearmL: THREE.Group
  forearmR: THREE.Group
  shinL: THREE.Group
  shinR: THREE.Group
  chair: THREE.Group
  spawnPos: THREE.Vector3
  chairSeatPos: THREE.Vector3
  chairFacingYaw: number
  walkWaypoints: THREE.Vector3[]
}

export type GoogleReviewsRef = {
  group: THREE.Group
  cards: THREE.Group[]
  hitMeshes: THREE.Object3D[]
}

export type EnvAnimRef = {
  clouds: THREE.Group
  plants: THREE.Group
  workshopWheel: THREE.Group
  fan: THREE.Group
  fanBlades: THREE.Group
}

const FONT = 'Arial, Helvetica, sans-serif'

function V(x: number, y: number, z: number) {
  return new THREE.Vector3(x, y, z)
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

function makeCanvasTex(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  anisotropy = 4,
) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const ctx = cv.getContext('2d')
  if (ctx) draw(ctx, w, h)
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = anisotropy
  return tex
}

// ---------- 1. Exterior sky dome + 3D clouds + grass + sidewalk + street + InstancedMesh vegetation ----------
function skyDomeTex() {
  return makeCanvasTex(1024, 512, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0.0, '#66839f')
    grad.addColorStop(0.24, '#91a9bc')
    grad.addColorStop(0.42, '#c5d0d5')
    grad.addColorStop(0.50, '#e4e3dc')
    grad.addColorStop(0.54, '#e5dfd1')
    grad.addColorStop(0.64, '#b3b6a6')
    grad.addColorStop(1.0, '#6e765b')
    g.fillStyle = grad
    g.fillRect(0, 0, w, h)

    // Soft painted horizon clouds
    const rnd = rng32(2026)
    for (let i = 0; i < 26; i++) {
      const cx = rnd() * w
      const cy = h * (0.14 + rnd() * 0.28)
      const rx = 42 + rnd() * 88
      const ry = 10 + rnd() * 20
      const rg = g.createRadialGradient(cx, cy, ry * 0.2, cx, cy, rx)
      rg.addColorStop(0, 'rgba(255,255,255,0.68)')
      rg.addColorStop(0.55, 'rgba(246,251,255,0.32)')
      rg.addColorStop(1, 'rgba(255,255,255,0)')
      g.fillStyle = rg
      g.beginPath()
      g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
      g.fill()
    }
  }, 2)
}

function grassTex() {
  const tex = makeCanvasTex(512, 512, (g, w, h) => {
    const rnd = rng32(4242)
    g.fillStyle = '#64704b'
    g.fillRect(0, 0, w, h)
    // Soft organic lawn patches
    for (let i = 0; i < 280; i++) {
      const x = rnd() * w
      const y = rnd() * h
      const r = 10 + rnd() * 34
      g.fillStyle = rnd() > 0.5 ? 'rgba(119,130,87,0.16)' : 'rgba(76,87,56,0.16)'
      g.beginPath()
      g.arc(x, y, r, 0, Math.PI * 2)
      g.fill()
    }
    // Fine grass blade texture
    for (let i = 0; i < 9500; i++) {
      const x = rnd() * w
      const y = rnd() * h
      const len = 3 + rnd() * 5
      g.fillStyle = rnd() > 0.45 ? 'rgba(137,145,101,0.28)' : 'rgba(65,75,47,0.25)'
      g.fillRect(x, y, 1.3, len)
    }
  }, 4)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(20, 20)
  return tex
}

function sidewalkTex() {
  const tex = makeCanvasTex(512, 512, (g, w, h) => {
    const rnd = rng32(8080)
    g.fillStyle = '#cfc9be'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 3200; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(70,66,60,0.07)'
      g.fillRect(rnd() * w, rnd() * h, 2, 2)
    }
    g.strokeStyle = 'rgba(92,88,82,0.42)'
    g.lineWidth = 3
    for (let x = 0; x <= w; x += 128) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke()
    }
    for (let y = 0; y <= h; y += 128) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke()
    }
  }, 4)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(6, 2)
  return tex
}

function asphaltTex() {
  const tex = makeCanvasTex(512, 512, (g, w, h) => {
    const rnd = rng32(9191)
    g.fillStyle = '#383b40'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 12000; i++) {
      const v = 42 + Math.floor(rnd() * 34)
      g.fillStyle = `rgba(${v},${v + 2},${v + 5},0.35)`
      g.fillRect(rnd() * w, rnd() * h, 2, 2)
    }
  }, 4)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(16, 2)
  return tex
}

export function buildExteriorEnv(scene: THREE.Scene, FLOOR: number): { clouds: THREE.Group; plants: THREE.Group } {
  const envGroup = new THREE.Group()
  envGroup.name = 'entorno_exterior'

  // 1. Daytime sky dome
  const skyGeo = new THREE.SphereGeometry(3400, 32, 20)
  const skyMat = new THREE.MeshBasicMaterial({
    map: skyDomeTex(),
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  })
  const skyDome = new THREE.Mesh(skyGeo, skyMat)
  skyDome.name = 'cielo_exterior'
  skyDome.position.set(665, FLOOR - 60, -1000)
  envGroup.add(skyDome)

  // 2. Lightweight 3D low-poly clouds for gentle drifting animation
  const clouds = new THREE.Group()
  clouds.name = 'nubes_cielo'
  const cloudMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.94,
    metalness: 0.0,
    fog: false,
  })
  const puffGeo = new THREE.IcosahedronGeometry(1, 1)
  const cloudSpecs: [number, number, number, number][] = [
    [-120, 420, -1650, 1.25],
    [420, 460, -1820, 1.35],
    [1020, 490, -1720, 1.15],
    [-480, 390, -1280, 1.1],
    [1460, 470, -1260, 1.2],
    [180, 560, -1480, 1.05],
  ]
  cloudSpecs.forEach(([cx, cy, cz, sc], idx) => {
    const cg = new THREE.Group()
    cg.name = 'nube_' + idx
    cg.position.set(cx, cy, cz)
    const puffs: [number, number, number, number, number, number][] = [
      [0, 0, 0, 82, 34, 46],
      [-58, -6, 8, 56, 28, 38],
      [62, -8, -6, 60, 26, 40],
      [14, 18, -4, 52, 26, 36],
    ]
    for (const [px, py, pz, sx, sy, sz] of puffs) {
      const m = new THREE.Mesh(puffGeo, cloudMat)
      m.position.set(px * sc, py * sc, pz * sc)
      m.scale.set(sx * sc, sy * sc, sz * sc)
      cg.add(m)
    }
    clouds.add(cg)
  })
  envGroup.add(clouds)

  // 3. Expansive green grass lawn (slightly below FLOOR=30 to never z-fight interior/GLB floor)
  const grassMat = new THREE.MeshStandardMaterial({
    map: grassTex(),
    roughness: 0.92,
    metalness: 0.0,
  })
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(5600, 5600), grassMat)
  lawn.name = 'pasto_exterior'
  lawn.rotation.x = -Math.PI / 2
  lawn.position.set(665, FLOOR - 3.6, -1000)
  lawn.receiveShadow = true
  envGroup.add(lawn)

  // 4. Clean concrete sidewalk apron + raised curb + asphalt street in front of showroom
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: sidewalkTex(),
    roughness: 0.86,
    metalness: 0.02,
  })
  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(620, 3.2, 180), sidewalkMat)
  sidewalk.name = 'vereda_exterior'
  sidewalk.position.set(675, FLOOR - 2.2, -736)
  sidewalk.receiveShadow = true
  envGroup.add(sidewalk)

  // Side concrete walkway strips flanking building sides
  const sideWalkStripL = new THREE.Mesh(new THREE.BoxGeometry(56, 2.8, 720), sidewalkMat)
  sideWalkStripL.position.set(418, FLOOR - 2.4, -1160)
  sideWalkStripL.receiveShadow = true
  envGroup.add(sideWalkStripL)

  const sideWalkStripR = new THREE.Mesh(new THREE.BoxGeometry(56, 2.8, 720), sidewalkMat)
  sideWalkStripR.position.set(944, FLOOR - 2.4, -1160)
  sideWalkStripR.receiveShadow = true
  envGroup.add(sideWalkStripR)

  const curbMat = new THREE.MeshStandardMaterial({ color: '#aba59b', roughness: 0.88 })
  const curb = new THREE.Mesh(new THREE.BoxGeometry(3600, 3.8, 10), curbMat)
  curb.name = 'cordon_vereda'
  curb.position.set(665, FLOOR - 1.9, -644)
  curb.receiveShadow = true
  curb.castShadow = true
  envGroup.add(curb)

  const streetMat = new THREE.MeshStandardMaterial({
    map: asphaltTex(),
    roughness: 0.9,
    metalness: 0.02,
  })
  const street = new THREE.Mesh(new THREE.PlaneGeometry(3600, 380), streetMat)
  street.name = 'calle_asfalto'
  street.rotation.x = -Math.PI / 2
  street.position.set(665, FLOOR - 3.3, -448)
  street.receiveShadow = true
  envGroup.add(street)

  // Dashed lane markings using InstancedMesh
  const dashGeo = new THREE.PlaneGeometry(58, 7)
  const dashMat = new THREE.MeshStandardMaterial({ color: '#e8d89c', roughness: 0.78 })
  const dashCount = 24
  const dashes = new THREE.InstancedMesh(dashGeo, dashMat, dashCount)
  dashes.name = 'linea_calle'
  const dm = new THREE.Matrix4()
  const dq = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))
  const ds = new THREE.Vector3(1, 1, 1)
  for (let i = 0; i < dashCount; i++) {
    dm.compose(new THREE.Vector3(-1020 + i * 145, FLOOR - 3.1, -448), dq, ds)
    dashes.setMatrixAt(i, dm)
  }
  dashes.instanceMatrix.needsUpdate = true
  envGroup.add(dashes)

  // 5. Perimeter hedges & stylized trees using InstancedMesh (minimal draw calls, clear of EXT.pos sightline)
  const hedgeGeo = new THREE.IcosahedronGeometry(16, 1)
  const hedgeMat = new THREE.MeshStandardMaterial({ color: '#46563a', roughness: 0.88 })
  const hedgePositions: [number, number, number, number, number, number][] = [
    // Left lawn border
    [352, FLOOR + 8, -760, 1.35, 0.85, 1.25],
    [352, FLOOR + 8, -830, 1.25, 0.9, 1.3],
    [352, FLOOR + 8, -900, 1.3, 0.82, 1.25],
    [352, FLOOR + 8, -970, 1.25, 0.88, 1.3],
    [352, FLOOR + 8, -1040, 1.3, 0.84, 1.25],
    [352, FLOOR + 8, -1120, 1.35, 0.9, 1.3],
    [352, FLOOR + 8, -1200, 1.25, 0.85, 1.25],
    [352, FLOOR + 8, -1280, 1.3, 0.88, 1.3],
    // Right lawn border (behind front street corner so camera at (1230,290,-330) has clean sightline)
    [998, FLOOR + 8, -860, 1.25, 0.85, 1.2],
    [998, FLOOR + 8, -940, 1.3, 0.88, 1.25],
    [998, FLOOR + 8, -1020, 1.25, 0.84, 1.25],
    [998, FLOOR + 8, -1100, 1.3, 0.9, 1.3],
    [998, FLOOR + 8, -1180, 1.25, 0.85, 1.25],
    [998, FLOOR + 8, -1260, 1.3, 0.88, 1.25],
    // Front sidewalk corners
    [310, FLOOR + 7, -692, 1.4, 0.78, 1.15],
    [255, FLOOR + 7, -692, 1.3, 0.75, 1.15],
  ]
  const hedges = new THREE.InstancedMesh(hedgeGeo, hedgeMat, hedgePositions.length)
  hedges.name = 'setos_exteriores'
  hedges.castShadow = true
  hedges.receiveShadow = true
  const qId = new THREE.Quaternion()
  hedgePositions.forEach(([x, y, z, sx, sy, sz], i) => {
    dm.compose(new THREE.Vector3(x, y, z), qId, new THREE.Vector3(sx, sy, sz))
    hedges.setMatrixAt(i, dm)
  })
  hedges.instanceMatrix.needsUpdate = true
  envGroup.add(hedges)

  // Stylized trees (InstancedMesh trunks + InstancedMesh canopies)
  const treeSpecs: [number, number, number][] = [
    [240, -820, 1.15],
    [180, -1080, 1.25],
    [250, -1380, 1.1],
    [360, -1620, 1.2],
    [665, -1720, 1.3],
    [980, -1640, 1.2],
    [1140, -1360, 1.15],
    [1160, -1040, 1.2],
    [1200, -820, 1.05],
    [80, -760, 1.1],
  ]
  const trunkGeo = new THREE.CylinderGeometry(8, 12, 95, 8)
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#6b4d38', roughness: 0.9 })
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeSpecs.length)
  trunks.name = 'arboles_troncos'
  trunks.castShadow = true
  trunks.receiveShadow = true

  const canopyGeo = new THREE.IcosahedronGeometry(56, 1)
  const canopyMat = new THREE.MeshStandardMaterial({ color: '#536447', roughness: 0.86 })
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeSpecs.length)
  canopies.name = 'arboles_copas'
  canopies.castShadow = true
  canopies.receiveShadow = true

  treeSpecs.forEach(([x, z, sc], i) => {
    dm.compose(new THREE.Vector3(x, FLOOR + 44 * sc, z), qId, new THREE.Vector3(sc, sc, sc))
    trunks.setMatrixAt(i, dm)
    dm.compose(new THREE.Vector3(x, FLOOR + 114 * sc, z), qId, new THREE.Vector3(sc * 1.05, sc * 0.92, sc * 1.05))
    canopies.setMatrixAt(i, dm)
  })
  trunks.instanceMatrix.needsUpdate = true
  canopies.instanceMatrix.needsUpdate = true
  envGroup.add(trunks, canopies)

  // 6. Cleanly grouped planters/vegetation near entrance & sidewalk for gentle wind sway animation
  const plants = new THREE.Group()
  plants.name = 'vegetacion_exterior'
  const planterMat = new THREE.MeshStandardMaterial({ color: '#3b3937', roughness: 0.76, metalness: 0.08 })
  const soilMat = new THREE.MeshStandardMaterial({ color: '#4a3829', roughness: 0.95 })
  const leafMatA = new THREE.MeshStandardMaterial({ color: '#526442', roughness: 0.82 })
  const leafMatB = new THREE.MeshStandardMaterial({ color: '#687750', roughness: 0.8 })
  const planterSpots: [number, number][] = [
    [432, -774],
    [900, -774],
    [432, -672],
    [900, -672],
  ]
  planterSpots.forEach(([px, pz], idx) => {
    const pg = new THREE.Group()
    pg.name = 'maceta_exterior_' + idx
    pg.position.set(px, FLOOR - 0.6, pz)

    const pot = new THREE.Mesh(new THREE.BoxGeometry(26, 20, 26), planterMat)
    pot.position.y = 10
    pot.castShadow = true
    pot.receiveShadow = true
    pg.add(pot)

    const soil = new THREE.Mesh(new THREE.BoxGeometry(22, 1.5, 22), soilMat)
    soil.position.y = 19.6
    pg.add(soil)

    // Foliage sub-group pivoted at soil surface so Animador 3D can sway it cleanly
    const foliage = new THREE.Group()
    foliage.name = 'planta_follaje_' + idx
    foliage.position.y = 20
    const mainBush = new THREE.Mesh(new THREE.IcosahedronGeometry(11.5, 1), leafMatA)
    mainBush.position.set(0, 10, 0)
    mainBush.scale.set(1.05, 1.25, 1.05)
    mainBush.castShadow = true
    foliage.add(mainBush)
    for (const [dx, dy, dz, r] of [[-7, 7, 5, 6.5], [7, 8, -4, 6.2], [0, 18, 2, 6.8]] as [number, number, number, number][]) {
      const tuft = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafMatB)
      tuft.position.set(dx, dy, dz)
      tuft.castShadow = true
      foliage.add(tuft)
    }
    pg.add(foliage)
    plants.add(pg)
  })
  envGroup.add(plants)

  scene.add(envGroup)
  return { clouds, plants }
}

// ---------- 2. Animation-ready Nacho character + workshop chair at the back ----------
export function buildNachoAndChair(
  scene: THREE.Scene,
  FLOOR: number,
  M: Record<string, THREE.Material>,
  chestBadgeTex: (name: string) => THREE.CanvasTexture,
): NachoRig {
  const spawnPos = V(665, FLOOR, -1012)
  const chairPos = V(548, FLOOR, -1418)
  const chairSeatPos = V(548, FLOOR + 20.5, -1418)
  const chairFacingYaw = 0.42

  const walkWaypoints = [
    V(665, FLOOR, -1012),
    V(548, FLOOR, -1010),
    V(538, FLOOR, -1160),
    V(542, FLOOR, -1330),
    V(548, FLOOR, -1392),
    V(548, FLOOR, -1418),
  ]

  // --- Materials for Nacho ---
  const skinNacho = new THREE.MeshStandardMaterial({ color: '#e9bc9c', roughness: 0.72 })
  const poloDark = new THREE.MeshStandardMaterial({ color: '#24211f', roughness: 0.84 })
  const poloRed = new THREE.MeshPhysicalMaterial({ color: '#7c030e', roughness: 0.84, specularIntensity: 0.25 })
  const hairNacho = new THREE.MeshStandardMaterial({ color: '#2b1e16', roughness: 0.78 })
  const sneakerMat = new THREE.MeshStandardMaterial({ color: '#f0ece4', roughness: 0.65 })
  const soleMat = new THREE.MeshStandardMaterial({ color: '#8a040f', roughness: 0.78 })
  const mouthMat = new THREE.MeshStandardMaterial({ color: '#5c2320', roughness: 0.62 })

  // --- Hierarchical rig ---
  const root = new THREE.Group()
  root.name = 'personaje_nacho'
  root.userData.character = 'nacho'

  const hips = new THREE.Group()
  hips.name = 'nacho_hips'
  hips.position.set(0, 33, 0)
  root.add(hips)

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 6.4, 5.5, 16), M.jeans)
  pelvis.position.y = -0.5
  hips.add(pelvis)

  // Torso (child of hips)
  const torso = new THREE.Group()
  torso.name = 'nacho_torso'
  torso.position.set(0, 2, 0)
  hips.add(torso)

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 6.6, 20.5, 18), poloDark)
  chest.position.y = 10.2
  torso.add(chest)

  // Red Punto Bici shoulder yoke & collar stripe
  const yoke = new THREE.Mesh(new THREE.SphereGeometry(8.9, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), poloRed)
  yoke.scale.set(1.0, 0.56, 0.72)
  yoke.position.y = 18.2
  torso.add(yoke)

  const collar = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.85, 8, 18), M.white)
  collar.rotation.x = Math.PI / 2
  collar.position.set(0, 21.0, 0.2)
  torso.add(collar)

  const badge = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 2.2),
    new THREE.MeshBasicMaterial({ map: chestBadgeTex('NACHO') }),
  )
  badge.position.set(-2.6, 14.2, 7.55)
  torso.add(badge)

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 2.25, 4.2, 12), skinNacho)
  neck.position.y = 22.0
  torso.add(neck)

  // Head (child of torso)
  const head = new THREE.Group()
  head.name = 'nacho_head'
  head.position.set(0, 28.2, 0)
  torso.add(head)

  const skull = new THREE.Mesh(new THREE.SphereGeometry(5.6, 22, 18), skinNacho)
  skull.scale.set(0.96, 1.05, 0.96)
  head.add(skull)

  // Ears
  for (const sx of [-5.25, 5.25]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), skinNacho)
    ear.scale.set(0.55, 1.0, 0.8)
    ear.position.set(sx, 0.1, 0)
    head.add(ear)
  }

  // Eyes + glints (grouped per eye for clean blinking) + eyebrows
  const eyes: THREE.Group[] = []
  for (const dx of [-1.95, 1.95]) {
    const eyeGrp = new THREE.Group()
    eyeGrp.name = dx < 0 ? 'nacho_eye_L' : 'nacho_eye_R'
    eyeGrp.position.set(dx, 0.75, 4.95)
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 10), M.black)
    eyeGrp.add(eye)
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), M.white)
    glint.position.set(0.22, 0.22, 0.57)
    eyeGrp.add(glint)
    head.add(eyeGrp)
    eyes.push(eyeGrp)
    const brow = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.34, 0.3), hairNacho)
    brow.position.set(dx, 2.1, 5.05)
    brow.rotation.z = dx < 0 ? 0.08 : -0.08
    head.add(brow)
  }

  // Separate dedicated mouth mesh for talking animation (scale.y)
  const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.55, 6, 10), mouthMat)
  mouth.name = 'nacho_mouth'
  mouth.rotation.z = Math.PI / 2
  mouth.position.set(0, -1.65, 5.28)
  head.add(mouth)

  // Stylish hair (short textured sides + modern quiff)
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(5.85, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.48), hairNacho)
  hairCap.position.set(0, 1.55, -0.45)
  hairCap.rotation.x = -0.22
  head.add(hairCap)
  const hairQuiff = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.1, 3.6), hairNacho)
  hairQuiff.position.set(0.2, 5.4, 2.1)
  hairQuiff.rotation.set(-0.2, 0, -0.08)
  head.add(hairQuiff)

  // Arms (children of torso, shoulder pivots -> elbow pivots)
  const makeArm = (side: 'L' | 'R') => {
    const sign = side === 'L' ? -1 : 1
    const arm = new THREE.Group()
    arm.name = 'nacho_arm_' + side
    arm.position.set(sign * 9.4, 18.2, 0)

    const shCap = new THREE.Mesh(new THREE.SphereGeometry(2.45, 12, 10), poloRed)
    arm.add(shCap)

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.05, 7.2, 12), poloDark)
    sleeve.position.y = -3.4
    arm.add(sleeve)

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.7, 4.0, 10), skinNacho)
    upperArm.position.y = -8.2
    arm.add(upperArm)

    const forearm = new THREE.Group()
    forearm.name = 'nacho_forearm_' + side
    forearm.position.set(0, -10.0, 0)
    arm.add(forearm)

    const elbow = new THREE.Mesh(new THREE.SphereGeometry(1.68, 10, 8), skinNacho)
    forearm.add(elbow)

    const foreMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.45, 9.2, 10), skinNacho)
    foreMesh.position.y = -4.6
    forearm.add(foreMesh)

    const hand = new THREE.Mesh(new THREE.SphereGeometry(1.75, 10, 10), skinNacho)
    hand.position.y = -9.8
    forearm.add(hand)

    torso.add(arm)
    return { arm, forearm }
  }

  const { arm: armL, forearm: forearmL } = makeArm('L')
  const { arm: armR, forearm: forearmR } = makeArm('R')
  // Natural relaxed welcoming rest pose
  armL.rotation.z = 0.08
  armR.rotation.z = -0.08
  forearmL.rotation.x = -0.18
  forearmR.rotation.x = -0.22

  // Legs (children of hips, hip pivots -> knee pivots -> sneakers at FLOOR)
  const makeLeg = (side: 'L' | 'R') => {
    const sign = side === 'L' ? -1 : 1
    const leg = new THREE.Group()
    leg.name = 'nacho_leg_' + side
    leg.position.set(sign * 3.8, 0, 0)

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.5, 16.5, 12), M.jeans)
    thigh.position.y = -8.25
    leg.add(thigh)

    const shin = new THREE.Group()
    shin.name = 'nacho_shin_' + side
    shin.position.set(0, -16.5, 0)
    leg.add(shin)

    const knee = new THREE.Mesh(new THREE.SphereGeometry(2.4, 10, 8), M.jeans)
    shin.add(knee)

    const calf = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.05, 13.5, 12), M.jeans)
    calf.position.y = -6.75
    shin.add(calf)

    // Sneaker (bottom at y = -16.5 -> touches FLOOR = 30 cleanly)
    const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.0, 8.6), sneakerMat)
    shoeUpper.position.set(0, -14.2, 1.8)
    shin.add(shoeUpper)

    const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(4.9, 1.3, 9.0), soleMat)
    shoeSole.position.set(0, -15.85, 1.8)
    shin.add(shoeSole)

    hips.add(leg)
    return { leg, shin }
  }

  const { leg: legL, shin: shinL } = makeLeg('L')
  const { leg: legR, shin: shinR } = makeLeg('R')

  root.position.copy(spawnPos)
  root.rotation.y = 0.16
  root.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  scene.add(root)

  // --- Detailed 3D Chair at the back of the showroom ---
  const chair = new THREE.Group()
  chair.name = 'silla_nacho'
  const chairMetal = new THREE.MeshStandardMaterial({ color: '#1c1d21', roughness: 0.45, metalness: 0.55 })
  const chairWood = new THREE.MeshStandardMaterial({ color: '#6b4a33', roughness: 0.46, metalness: 0.04 })
  const cushionMat = new THREE.MeshStandardMaterial({ color: '#27292e', roughness: 0.78 })
  const redAccent = new THREE.MeshStandardMaterial({ color: '#8a040f', roughness: 0.62 })

  // 4 tapered metal legs + chrome foot caps
  const legCoords: [number, number][] = [
    [-9.5, -9.5],
    [9.5, -9.5],
    [-9.5, 9.5],
    [9.5, 9.5],
  ]
  for (const [lx, lz] of legCoords) {
    const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.75, 18.5, 10), chairMetal)
    cLeg.position.set(lx, 9.25, lz)
    chair.add(cLeg)
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.92, 1.6, 10), M.chrome)
    cap.position.set(lx, 0.8, lz)
    chair.add(cap)
  }
  // Cross stretchers
  const stretchL = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 19, 8), chairMetal)
  stretchL.rotation.x = Math.PI / 2
  stretchL.position.set(-9.5, 6.5, 0)
  chair.add(stretchL)
  const stretchR = stretchL.clone()
  stretchR.position.x = 9.5
  chair.add(stretchR)
  const stretchB = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 19, 8), chairMetal)
  stretchB.rotation.z = Math.PI / 2
  stretchB.position.set(0, 6.5, -9.5)
  chair.add(stretchB)

  // Walnut seat base + cushioned seat pad (top at y = 20.5)
  const seatFrame = new THREE.Mesh(new THREE.BoxGeometry(22.5, 1.8, 22.5), chairWood)
  seatFrame.position.set(0, 18.2, 0)
  chair.add(seatFrame)
  const seatPad = new THREE.Mesh(new THREE.BoxGeometry(21.2, 2.2, 21.0), cushionMat)
  seatPad.position.set(0, 19.6, 0.2)
  chair.add(seatPad)

  // Twin backrest uprights + cushioned backrest + subtle red stripe
  for (const bx of [-8.2, 8.2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 24, 10), chairMetal)
    post.position.set(bx, 30.2, -10.2)
    post.rotation.x = -0.09
    chair.add(post)
  }
  const backWood = new THREE.Mesh(new THREE.BoxGeometry(21.5, 13.5, 1.5), chairWood)
  backWood.position.set(0, 35.5, -11.2)
  backWood.rotation.x = -0.09
  chair.add(backWood)
  const backPad = new THREE.Mesh(new THREE.BoxGeometry(20.2, 12.2, 2.0), cushionMat)
  backPad.position.set(0, 35.5, -10.0)
  backPad.rotation.x = -0.09
  chair.add(backPad)
  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(20.4, 1.1, 2.2), redAccent)
  backTrim.position.set(0, 41.2, -10.5)
  backTrim.rotation.x = -0.09
  chair.add(backTrim)

  chair.position.copy(chairPos)
  chair.rotation.y = chairFacingYaw
  chair.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  scene.add(chair)

  return {
    root,
    hips,
    torso,
    head,
    mouth,
    eyes,
    armL,
    armR,
    legL,
    legR,
    forearmL,
    forearmR,
    shinL,
    shinR,
    chair,
    spawnPos,
    chairSeatPos,
    chairFacingYaw,
    walkWaypoints,
  }
}

// ---------- 3. 3D Google Reviews Wall Display (sector_resenas_google) ----------
function reviewsHeaderTex() {
  return makeCanvasTex(1024, 160, (g, w, h) => {
    g.fillStyle = '#181a1f'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#fbbc04'
    g.fillRect(0, h - 10, w, 10)
    // Colored Google accent bar top
    const segW = w / 4
    const cols = ['#4285f4', '#ea4335', '#fbbc04', '#34a853']
    cols.forEach((c, i) => {
      g.fillStyle = c
      g.fillRect(i * segW, 0, segW + 1, 8)
    })
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = '#ffffff'
    g.font = '900 54px ' + FONT
    g.fillText('RESEÑAS DE GOOGLE', w / 2 - 120, h / 2 + 2)
    g.fillStyle = '#fbbc04'
    g.font = '900 58px ' + FONT
    g.fillText('★★★★★', w / 2 + 265, h / 2 + 2)
  }, 8)
}

function reviewCardTex(slot: 1 | 2 | 3) {
  return makeCanvasTex(1024, 512, (g, w, h) => {
    // Clean off-white card background
    g.fillStyle = '#efe5d4'
    g.fillRect(0, 0, w, h)

    // Top Google 4-color bar
    const cols = ['#4285f4', '#ea4335', '#fbbc04', '#34a853']
    cols.forEach((c, i) => {
      g.fillStyle = c
      g.fillRect(i * (w / 4), 0, w / 4 + 1, 14)
    })

    // Subtle left accent graphic badge
    const badgeX = 128
    const badgeY = 188
    g.fillStyle = slot === 1 ? '#e8f0fe' : slot === 2 ? '#fce8e6' : '#e6f4ea'
    g.beginPath()
    g.arc(badgeX, badgeY, 74, 0, Math.PI * 2)
    g.fill()
    g.lineWidth = 8
    g.strokeStyle = slot === 1 ? '#4285f4' : slot === 2 ? '#C8102E' : '#34a853'
    g.stroke()

    g.textAlign = 'center'
    g.textBaseline = 'middle'
    if (slot === 1) {
      g.fillStyle = '#4285f4'
      g.font = '900 84px ' + FONT
      g.fillText('G', badgeX, badgeY + 4)
    } else if (slot === 2) {
      // Stylized bicycle wheel emblem
      g.strokeStyle = '#C8102E'
      g.lineWidth = 8
      g.beginPath()
      g.arc(badgeX, badgeY, 40, 0, Math.PI * 2)
      g.stroke()
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2
        g.lineWidth = 4
        g.beginPath()
        g.moveTo(badgeX, badgeY)
        g.lineTo(badgeX + Math.cos(ang) * 38, badgeY + Math.sin(ang) * 38)
        g.stroke()
      }
    } else {
      // Verified checkmark badge
      g.strokeStyle = '#1e8e3e'
      g.lineWidth = 12
      g.lineCap = 'round'
      g.lineJoin = 'round'
      g.beginPath()
      g.moveTo(badgeX - 30, badgeY + 2)
      g.lineTo(badgeX - 6, badgeY + 26)
      g.lineTo(badgeX + 34, badgeY - 22)
      g.stroke()
    }

    // Main content (right side — clean verified store badge art, zero fake quotes/names)
    g.textAlign = 'left'
    g.fillStyle = '#fbbc04'
    g.font = '900 62px ' + FONT
    g.fillText('★★★★★', 238, 122)

    g.fillStyle = '#1a1c20'
    g.font = '900 46px ' + FONT
    const titles: Record<1 | 2 | 3, string> = {
      1: 'PUNTO BICI · GOOGLE',
      2: 'SERVICE Y TALLER 5★',
      3: 'ATENCIÓN VERIFICADA',
    }
    g.fillText(titles[slot], 238, 198)

    g.fillStyle = '#4a4f57'
    g.font = '700 33px ' + FONT
    const subtitles: Record<1 | 2 | 3, string> = {
      1: 'Calificaciones reales en Google Maps',
      2: 'Opiniones de ciclistas en Mar del Plata',
      3: 'Repuestos, bicicletas y presupuestos',
    }
    g.fillText(subtitles[slot], 238, 256)

    // Bottom interactive CTA pill
    g.fillStyle = '#1a1c20'
    g.fillRect(46, 356, w - 92, 108)
    g.fillStyle = '#C8102E'
    g.fillRect(46, 356, 16, 108)

    g.textAlign = 'center'
    g.fillStyle = '#ffffff'
    g.font = '800 34px ' + FONT
    g.fillText('Tocá para ver todas las reseñas en Google ↗', w / 2 + 8, 412)
  }, 8)
}

export function buildGoogleReviewsWall(scene: THREE.Scene, M: Record<string, THREE.Material>): GoogleReviewsRef {
  const group = new THREE.Group()
  group.name = 'sector_resenas_google'
  // Unobstructed back wall above the back gondolas (gondola signs end at y=134, ceiling is 189)
  group.position.set(665, 161, -1499.5)

  const boardMat = new THREE.MeshStandardMaterial({ color: '#1c1917', roughness: 0.62, metalness: 0.14 })
  const frameMat = new THREE.MeshStandardMaterial({ color: '#302b27', roughness: 0.36, metalness: 0.68 })
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: '#bfa069', roughness: 0.32, metalness: 0.82 })
  const sconceLightMat = new THREE.MeshStandardMaterial({
    color: '#fff1d6',
    emissive: '#ffd596',
    emissiveIntensity: 1.2,
    roughness: 0.2,
  })

  // Backing wall panel
  const board = new THREE.Mesh(new THREE.BoxGeometry(212, 44, 1.8), boardMat)
  board.receiveShadow = true
  group.add(board)

  // Gold horizontal accent trims
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(214, 1.1, 2.2), goldTrimMat)
  topTrim.position.set(0, 22, 0.2)
  group.add(topTrim)
  const botTrim = topTrim.clone()
  botTrim.position.y = -22
  group.add(botTrim)

  // Header plaque: "RESEÑAS DE GOOGLE ★★★★★"
  const headerPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(126, 11.2),
    new THREE.MeshBasicMaterial({ map: reviewsHeaderTex() }),
  )
  headerPlaque.position.set(0, 15.2, 1.15)
  group.add(headerPlaque)

  // 3 side-by-side framed 3D review photo/card plaques
  const cards: THREE.Group[] = []
  const hitMeshes: THREE.Object3D[] = []
  const slots: (1 | 2 | 3)[] = [1, 2, 3]
  const xs = [-66, 0, 66]

  slots.forEach((slot, idx) => {
    const cg = new THREE.Group()
    cg.name = 'resena_google_' + slot
    cg.position.set(xs[idx], -5.8, 1.4)

    // Bevelled outer frame + inner gold fillet
    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(59.6, 29.6, 2.2), frameMat)
    outerFrame.castShadow = true
    outerFrame.receiveShadow = true
    cg.add(outerFrame)

    const innerFillet = new THREE.Mesh(new THREE.BoxGeometry(56.8, 26.8, 2.35), goldTrimMat)
    cg.add(innerFillet)

    const cardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(55.4, 25.4),
      new THREE.MeshBasicMaterial({ map: reviewCardTex(slot) }),
    )
    cardFace.position.z = 1.28
    cg.add(cardFace)

    // Invisible slightly padded hit box for effortless mobile/desktop tap
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(62, 32, 6),
      new THREE.MeshBasicMaterial({ visible: false }),
    )
    hit.position.z = 1.5
    cg.add(hit)

    // Gallery picture light sconce above each frame
    const sconceBar = new THREE.Mesh(new THREE.BoxGeometry(22, 1.4, 3.6), M.black)
    sconceBar.position.set(0, 16.4, 2.0)
    cg.add(sconceBar)
    const sconceLed = new THREE.Mesh(new THREE.PlaneGeometry(19, 1.2), sconceLightMat)
    sconceLed.rotation.x = Math.PI / 2
    sconceLed.position.set(0, 15.65, 2.4)
    cg.add(sconceLed)

    // Tag EVERY mesh inside the card with userData.action & userData.reviewSlot
    cg.userData.action = 'google-reviews'
    cg.userData.reviewSlot = slot
    cg.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.userData.action = 'google-reviews'
        o.userData.reviewSlot = slot
        hitMeshes.push(o)
      }
    })

    cards.push(cg)
    group.add(cg)
  })

  scene.add(group)
  return { group, cards, hitMeshes }
}

// ---------- 4. Polished game-store PBR detail + workshop wheel on stand + interior ceiling fan ----------
function welcomeMatTex() {
  return makeCanvasTex(1024, 512, (g, w, h) => {
    const rnd = rng32(5511)
    g.fillStyle = '#202226'
    g.fillRect(0, 0, w, h)
    // Subtle woven mat texture
    for (let i = 0; i < 6500; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.12)'
      g.fillRect(rnd() * w, rnd() * h, 3, 2)
    }
    g.strokeStyle = '#C8102E'
    g.lineWidth = 18
    g.strokeRect(28, 28, w - 56, h - 56)
    g.strokeStyle = 'rgba(255,255,255,0.22)'
    g.lineWidth = 4
    g.strokeRect(48, 48, w - 96, h - 96)

    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = '#ffffff'
    g.font = 'italic 900 104px ' + FONT
    g.fillText('PUNTO BICI', w / 2, h / 2 - 42)
    g.fillStyle = '#e53935'
    g.fillRect(w / 2 - 220, h / 2 + 24, 440, 8)
    g.fillStyle = '#f2ede4'
    g.font = '800 58px ' + FONT
    g.fillText('BIENVENIDOS', w / 2, h / 2 + 96)
  }, 8)
}

export function buildShopPolish(
  scene: THREE.Scene,
  FLOOR: number,
  CEIL: number,
  M: Record<string, THREE.Material>,
  wheelFn: (R: number, spokes?: number) => THREE.Group,
): { workshopWheel: THREE.Group; fan: THREE.Group; fanBlades: THREE.Group } {
  const polish = new THREE.Group()
  polish.name = 'detalles_tienda_pbr'

  // 1. Entrance welcome floor mat just inside the double door
  const matGroup = new THREE.Group()
  matGroup.name = 'alfombra_bienvenida'
  const matBorder = new THREE.Mesh(
    new THREE.BoxGeometry(68, 0.7, 34),
    new THREE.MeshStandardMaterial({ color: '#17181b', roughness: 0.92 }),
  )
  matBorder.position.y = 0.35
  matBorder.receiveShadow = true
  matGroup.add(matBorder)

  const matTop = new THREE.Mesh(
    new THREE.PlaneGeometry(64, 30),
    new THREE.MeshStandardMaterial({ map: welcomeMatTex(), roughness: 0.94 }),
  )
  matTop.rotation.x = -Math.PI / 2
  matTop.position.y = 0.74
  matTop.receiveShadow = true
  matGroup.add(matTop)
  matGroup.position.set(737.7, FLOOR, -838)
  polish.add(matGroup)

  // 2. Crisp base moldings / zócalos along interior walls
  const zocaloGroup = new THREE.Group()
  zocaloGroup.name = 'zocalos_interiores'
  const zocaloMat = new THREE.MeshStandardMaterial({ color: '#3b332c', roughness: 0.62, metalness: 0.08 })
  const zLeft = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.5, 686), zocaloMat)
  zLeft.position.set(459.4, FLOOR + 2.25, -1158)
  zLeft.receiveShadow = true
  zocaloGroup.add(zLeft)

  const zRight = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.5, 686), zocaloMat)
  zRight.position.set(872.0, FLOOR + 2.25, -1158)
  zRight.receiveShadow = true
  zocaloGroup.add(zRight)

  const zBack = new THREE.Mesh(new THREE.BoxGeometry(414, 4.5, 1.4), zocaloMat)
  zBack.position.set(665.7, FLOOR + 2.25, -1501.0)
  zBack.receiveShadow = true
  zocaloGroup.add(zBack)
  polish.add(zocaloGroup)

  // 3. Clean workshop decor at the back near Nacho's chair
  const workshop = new THREE.Group()
  workshop.name = 'taller_fondo_nacho'
  const benchWood = new THREE.MeshStandardMaterial({ color: '#6b4a33', roughness: 0.45 })
  const benchSteel = new THREE.MeshStandardMaterial({ color: '#222429', roughness: 0.48, metalness: 0.62 })
  const redBoxMat = new THREE.MeshPhysicalMaterial({
    color: '#8c030f',
    roughness: 0.28,
    metalness: 0.22,
    clearcoat: 0.8,
    clearcoatRoughness: 0.18,
  })

  // Compact workshop side table at (484, FLOOR, -1454)
  const table = new THREE.Group()
  table.position.set(484, FLOOR, -1454)
  for (const [lx, lz] of [[-12, -8], [12, -8], [-12, 8], [12, 8]] as [number, number][]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(1.6, 26, 1.6), benchSteel)
    leg.position.set(lx, 13, lz)
    leg.castShadow = true
    table.add(leg)
  }
  const tTop = new THREE.Mesh(new THREE.BoxGeometry(28, 2.0, 20), benchWood)
  tTop.position.y = 26.8
  tTop.castShadow = true
  tTop.receiveShadow = true
  table.add(tTop)
  const tShelf = new THREE.Mesh(new THREE.BoxGeometry(26, 1.2, 18), benchSteel)
  tShelf.position.y = 9
  table.add(tShelf)
  // Red mini toolbox on top
  const tBox = new THREE.Mesh(new THREE.BoxGeometry(13, 6.2, 7.2), redBoxMat)
  tBox.position.set(-4.5, 30.9, -2)
  tBox.castShadow = true
  table.add(tBox)
  const tHandle = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.35, 6, 12, Math.PI), M.chrome)
  tHandle.position.set(-4.5, 34.0, -2)
  table.add(tHandle)
  // Lube bottle & coiled spare tire prop
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 5.2, 10), M.amber)
  bottle.position.set(7.5, 30.4, 3.2)
  table.add(bottle)
  const coil = new THREE.Mesh(new THREE.TorusGeometry(4.2, 1.1, 8, 18), M.rubber)
  coil.rotation.x = Math.PI / 2
  coil.position.set(6.5, 28.8, -3.5)
  table.add(coil)
  workshop.add(table)

  // Wall-mounted pegboard tool rack on back-left wall (x=460.2, z=-1448, clear of sillitas & ejes)
  const peg = new THREE.Group()
  peg.position.set(460.4, FLOOR + 64, -1448)
  const pegBoard = new THREE.Mesh(new THREE.BoxGeometry(1.4, 28, 36), benchSteel)
  pegBoard.castShadow = true
  peg.add(pegBoard)
  const pegTrim = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.0, 36.4), redBoxMat)
  pegTrim.position.y = 14.5
  peg.add(pegTrim)
  for (let i = 0; i < 5; i++) {
    const tool = new THREE.Mesh(new THREE.BoxGeometry(0.9, 10 + (i % 3) * 2.5, 1.6), M.chrome)
    tool.position.set(1.1, -1 + (i % 2) * 2, -12 + i * 6)
    peg.add(tool)
  }
  workshop.add(peg)
  polish.add(workshop)

  // 4. Workshop bike wheel mounted on repair/truing stand (soporte_rueda_taller + rueda_taller_spin)
  const standGroup = new THREE.Group()
  standGroup.name = 'soporte_rueda_taller'
  standGroup.position.set(506, FLOOR, -1434)
  standGroup.rotation.y = 0.52

  const standBase = new THREE.Mesh(new THREE.BoxGeometry(20, 2.4, 16), benchSteel)
  standBase.position.y = 1.2
  standBase.castShadow = true
  standBase.receiveShadow = true
  standGroup.add(standBase)

  const standCol = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.4, 22, 12), benchSteel)
  standCol.position.y = 13
  standCol.castShadow = true
  standGroup.add(standCol)

  // Twin vertical truing-stand arms holding the axle at y = 38
  for (const az of [-3.4, 3.4]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.4, 18, 1.2), redBoxMat)
    arm.position.set(0, 30.5, az)
    arm.castShadow = true
    standGroup.add(arm)
  }
  const yokeBar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 8.6), benchSteel)
  yokeBar.position.set(0, 22.8, 0)
  standGroup.add(yokeBar)

  // Truing caliper arm reaching toward rim
  const caliper = new THREE.Mesh(new THREE.BoxGeometry(10, 1.2, 1.2), M.chrome)
  caliper.position.set(8.5, 25.5, 0)
  caliper.rotation.z = 0.25
  standGroup.add(caliper)

  // Spinning wheel sub-group cleanly centered on its axle (rotates around local Z)
  const workshopWheel = new THREE.Group()
  workshopWheel.name = 'rueda_taller_spin'
  workshopWheel.position.set(0, 38, 0)
  const wMesh = wheelFn(13.5, 24)
  workshopWheel.add(wMesh)
  standGroup.add(workshopWheel)
  polish.add(standGroup)

  // 5. Interior ceiling fan (ventilador_local + ventilador_aspas) centered on ceiling between LED panels
  const fan = new THREE.Group()
  fan.name = 'ventilador_local'
  fan.position.set(665, CEIL, -1180)

  const fanDark = new THREE.MeshStandardMaterial({ color: '#1b1d21', roughness: 0.42, metalness: 0.62 })
  const bladeMat = new THREE.MeshStandardMaterial({ color: '#4c3525', roughness: 0.48, metalness: 0.08 })

  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 6.2, 3.2, 16), fanDark)
  canopy.position.y = -1.6
  fan.add(canopy)

  const downrod = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 14, 12), M.chrome)
  downrod.position.y = -9.5
  fan.add(downrod)

  const motor = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 7.6, 5.2, 20), fanDark)
  motor.position.y = -17.5
  motor.castShadow = true
  fan.add(motor)

  const fanCap = new THREE.Mesh(new THREE.SphereGeometry(5.8, 16, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), M.alum)
  fanCap.position.y = -19.2
  fan.add(fanCap)

  // Rotating blades group centered on vertical Y axis
  const fanBlades = new THREE.Group()
  fanBlades.name = 'ventilador_aspas'
  fanBlades.position.set(0, -17.5, 0)
  for (let i = 0; i < 4; i++) {
    const armHolder = new THREE.Group()
    armHolder.rotation.y = (i / 4) * Math.PI * 2
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(8, 0.9, 2.6), M.chrome)
    bracket.position.set(10, 0, 0)
    armHolder.add(bracket)
    const blade = new THREE.Mesh(new THREE.BoxGeometry(30, 0.7, 7.4), bladeMat)
    blade.position.set(24, 0, 0)
    blade.rotation.x = 0.14
    blade.castShadow = true
    armHolder.add(blade)
    fanBlades.add(armHolder)
  }
  fan.add(fanBlades)
  polish.add(fan)

  scene.add(polish)
  return { workshopWheel, fan, fanBlades }
}
