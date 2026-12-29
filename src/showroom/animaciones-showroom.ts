import * as THREE from 'three'
import type { CatalogoShowroom, ProductoGondola } from './datos-gondolas.ts'
import type { EnvAnimRef, NachoRig } from './escena-entorno.ts'
import type { SectionAnchorRef, StaffRef } from './escena-showroom.ts'
import { gondolaPorId, type GondolaId } from './gondolas.ts'

export type NachoState = 'welcome' | 'walk_tour' | 'sit_approach' | 'sit_idle' | 'dance'
export type CharacterId = 'nacho' | 'noe' | 'juan'

type HighlightMatEntry = {
  mat: THREE.MeshStandardMaterial
  baseEmissive: THREE.Color
  baseIntensity: number
}

type HighlightTarget = {
  id: GondolaId
  key: string
  anchor: THREE.Object3D
  mats: HighlightMatEntry[]
  weight: number
}

export type ProximityInfo = {
  id: GondolaId | null
  key: string | null
  distance: number
  productName: string
  priceText: string
  visible: boolean
}

export type ShowroomAnimatorDeps = {
  camera: THREE.PerspectiveCamera
  stage: HTMLElement
  floorY: number
  getNacho: () => NachoRig | null
  getEnvAnim: () => EnvAnimRef | null
  getMouths: () => Record<CharacterId, THREE.Mesh | null>
  getAbiertoMat: () => THREE.MeshStandardMaterial | null
  staffRefs: Record<'noe' | 'juan', StaffRef>
  sectionAnchors: Partial<Record<GondolaId, SectionAnchorRef>>
  getCatalog: () => CatalogoShowroom
  isCompact: () => boolean
  proxTagEl: HTMLButtonElement
  onSelectSection: (id: GondolaId) => void
}

export type ShowroomAnimator = {
  update: (dtRaw: number, sec: number, mode: string, drawerOpen: boolean) => void
  startTalking: (who: CharacterId, durationMs: number) => void
  stopTalking: (who?: CharacterId) => void
  isTalking: (who: CharacterId) => boolean
  getTalkingState: () => Record<CharacterId, boolean>
  getNachoState: () => NachoState
  setNachoState: (state: NachoState) => void
  dance: () => void
  isReducedMotion: () => boolean
  getProximity: () => ProximityInfo
  hideProximity: () => void
  invalidateCatalog: () => void
  dispose: () => void
}

function wrapAngle(rad: number): number {
  let a = rad
  while (a > Math.PI) a -= Math.PI * 2
  while (a < -Math.PI) a += Math.PI * 2
  return a
}

function dampAngle(current: number, target: number, lambda: number, dt: number): number {
  const diff = wrapAngle(target - current)
  return current + THREE.MathUtils.damp(0, diff, lambda, dt)
}

function pickFeaturedProduct(items: ProductoGondola[] | undefined): ProductoGondola | null {
  if (!items || items.length === 0) return null
  const inStockPromo = items.find((p) => p.stock > 0 && p.tienePromo)
  if (inStockPromo) return inStockPromo
  const inStock = items.find((p) => p.stock > 0)
  if (inStock) return inStock
  return items[0]
}

const HIGHLIGHT_COLOR = new THREE.Color('#ffbd59')
const PROXIMITY_ENTER = 275
const PROXIMITY_EXIT = 305
const WALK_SPEED = 46
const STRIDE_LENGTH = 51.4
const NACHO_STAND_HIPS_Y = 33
const NACHO_SIT_HIPS_Y = 23.6
const NACHO_SIT_HIPS_Z = 1.8

export function crearAnimadorShowroom(deps: ShowroomAnimatorDeps): ShowroomAnimator {
  // ---------- prefers-reduced-motion watcher ----------
  const mql = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null
  let reducedMotion = Boolean(mql?.matches)
  const onMotionChange = (e: MediaQueryListEvent) => {
    reducedMotion = e.matches
  }
  if (mql) {
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', onMotionChange)
    } else if (typeof mql.addListener === 'function') {
      mql.addListener(onMotionChange)
    }
  }

  // ---------- Pre-allocated scratch objects (zero per-frame allocs) ----------
  const tmpVecA = new THREE.Vector3()
  const tmpVecB = new THREE.Vector3()
  const tmpCamDir = new THREE.Vector3()
  const tmpProj = new THREE.Vector3()
  const tmpChairPos = new THREE.Vector3()
  const tmpFrustum = new THREE.Frustum()
  const tmpProjScreen = new THREE.Matrix4()

  // ---------- Nacho choreography state machine ----------
  let nachoState: NachoState = 'welcome'
  let nachoWelcomeTimer = 0
  let nachoWpIdx = 1
  let nachoWalkPhase = 0
  let nachoSitBlend = 0
  let nachoSpeed = 0

  // ---------- Baile de Nacho (sin audio) ----------
  let dancePrev: NachoState = 'welcome'
  let danceT = 0
  let danceFromSit = false
  let danceAnchorX = 0
  let danceAnchorZ = 0
  let danceAnchorYaw = 0
  let autoDanceAt = -1
  const DANCE_UP = 0.45
  const DANCE_MOVE = 3.4
  const DANCE_DOWN = 0.5

  function dance() {
    const nacho = deps.getNacho()
    if (!nacho || nachoState === 'dance') return
    dancePrev = nachoState
    danceFromSit = nachoState === 'sit_idle' || nachoState === 'sit_approach'
    danceT = 0
    if (danceFromSit) {
      danceAnchorX = nacho.chair.position.x
      danceAnchorZ = nacho.chair.position.z
      danceAnchorYaw = nacho.chairFacingYaw
    } else {
      danceAnchorX = nacho.root.position.x
      danceAnchorZ = nacho.root.position.z
      danceAnchorYaw = nacho.root.rotation.y
    }
    nachoState = 'dance'
  }

  function terminarBaile() {
    const volver = dancePrev === 'dance' ? 'welcome' : dancePrev
    nachoState = volver
    autoDanceAt = -1
  }

  function setNachoState(next: NachoState) {
    if (next === 'dance') {
      dance()
      return
    }
    const nacho = deps.getNacho()
    nachoState = next
    if (!nacho) return
    if (next === 'welcome') {
      nachoWelcomeTimer = 0
      nachoWpIdx = 1
      nachoWalkPhase = 0
      nachoSitBlend = 0
      nachoSpeed = 0
      nacho.root.position.copy(nacho.spawnPos)
      nacho.root.rotation.y = 0.16
    } else if (next === 'walk_tour') {
      nachoWpIdx = Math.min(1, Math.max(0, nacho.walkWaypoints.length - 2))
      nachoSitBlend = 0
    } else if (next === 'sit_approach') {
      const preChair = nacho.walkWaypoints[Math.max(0, nacho.walkWaypoints.length - 2)]
      if (preChair && nacho.root.position.distanceTo(nacho.chair.position) > 60) {
        nacho.root.position.copy(preChair)
      }
    } else if (next === 'sit_idle') {
      nachoSitBlend = 1
      nachoSpeed = 0
      nacho.root.position.set(nacho.chair.position.x, deps.floorY, nacho.chair.position.z)
      nacho.root.rotation.y = nacho.chairFacingYaw
      nacho.hips.position.set(0, NACHO_SIT_HIPS_Y, NACHO_SIT_HIPS_Z)
      nacho.hips.rotation.set(0, 0, 0)
      nacho.torso.rotation.set(0.04, 0, 0)
      nacho.legL.rotation.set(-1.48, 0.05, 0)
      nacho.legR.rotation.set(-1.48, -0.05, 0)
      nacho.shinL.rotation.set(1.44, 0, 0)
      nacho.shinR.rotation.set(1.44, 0, 0)
      nacho.armL.rotation.set(-0.36, 0, 0.12)
      nacho.armR.rotation.set(-0.36, 0, -0.12)
      nacho.forearmL.rotation.set(-0.56, 0, 0)
      nacho.forearmR.rotation.set(-0.56, 0, 0)
    }
  }

  // ---------- Eye blink timers (Nacho, Noe, Juan) ----------
  const blinkNext: Record<CharacterId, number> = { nacho: 2.8, noe: 1.9, juan: 3.4 }
  const blinkPhase: Record<CharacterId, number> = { nacho: 0, noe: 0, juan: 0 }

  function updateBlink(who: CharacterId, eyes: THREE.Group[] | undefined, sec: number, dt: number) {
    if (!eyes || eyes.length === 0) return
    if (reducedMotion) {
      for (let i = 0; i < eyes.length; i++) {
        eyes[i].scale.y = THREE.MathUtils.damp(eyes[i].scale.y, 1, 16, dt)
      }
      return
    }
    if (sec >= blinkNext[who] && blinkPhase[who] <= 0) {
      blinkPhase[who] = 0.16
      blinkNext[who] = sec + 3.2 + ((sec * 1.73 + (who === 'noe' ? 0.4 : who === 'juan' ? 1.1 : 1.9)) % 2.2)
    }
    let sy = 1
    if (blinkPhase[who] > 0) {
      blinkPhase[who] = Math.max(0, blinkPhase[who] - dt)
      const u = 1 - blinkPhase[who] / 0.16
      sy = 1 - Math.sin(u * Math.PI) * 0.9
    }
    for (let i = 0; i < eyes.length; i++) {
      eyes[i].scale.y = sy
    }
  }

  // ---------- Silent game-style mouth animation (ZERO audio) ----------
  let lastSec = 0
  const talkingUntil: Record<CharacterId, number> = { nacho: 0, noe: 0, juan: 0 }
  const mouthSeed: Record<CharacterId, number> = { nacho: 0.3, noe: 1.7, juan: 3.1 }

  function startTalking(who: CharacterId, durationMs: number) {
    const durSec = Math.max(0.25, Math.min(8, durationMs / 1000))
    talkingUntil[who] = lastSec + durSec
  }

  function stopTalking(who?: CharacterId) {
    if (who) {
      talkingUntil[who] = 0
    } else {
      talkingUntil.nacho = 0
      talkingUntil.noe = 0
      talkingUntil.juan = 0
    }
  }

  function isTalking(who: CharacterId): boolean {
    return talkingUntil[who] > lastSec
  }

  function getTalkingState(): Record<CharacterId, boolean> {
    return {
      nacho: isTalking('nacho'),
      noe: isTalking('noe'),
      juan: isTalking('juan'),
    }
  }

  function updateMouths(sec: number, dt: number, allowTalk: boolean) {
    const mouths = deps.getMouths()
    for (const who of ['nacho', 'noe', 'juan'] as const) {
      const m = mouths[who]
      if (!m) continue
      const active = allowTalk && talkingUntil[who] > sec
      let targetX = 1
      let targetY = 1
      if (active) {
        if (reducedMotion) {
          targetX = 1.32
          targetY = 0.96
        } else {
          const ph = sec * 15.5 + mouthSeed[who]
          const syllable = 0.5 + 0.5 * Math.sin(ph)
          const accent = 0.5 + 0.5 * Math.sin(ph * 1.63 + 0.8)
          const open = syllable * 0.72 + accent * 0.28
          // Capsule has rotation.z = PI/2: local X = vertical opening, local Y = horizontal width
          targetX = 1.0 + open * 1.35
          targetY = 0.88 + (1 - open) * 0.22
        }
      } else if (talkingUntil[who] !== 0 && talkingUntil[who] <= sec) {
        talkingUntil[who] = 0
      }
      const speed = active ? 22 : 16
      m.scale.x = THREE.MathUtils.damp(m.scale.x, targetX, speed, dt)
      m.scale.y = THREE.MathUtils.damp(m.scale.y, targetY, speed, dt)
      if (!active && Math.abs(m.scale.x - 1) < 0.004 && Math.abs(m.scale.y - 1) < 0.004) {
        m.scale.set(1, 1, 1)
      }
    }
  }

  // ---------- Environment animations ----------
  let plantFoliages: THREE.Group[] | null = null

  function collectPlantFoliages(plants: THREE.Group): THREE.Group[] {
    const list: THREE.Group[] = []
    plants.traverse((o) => {
      if (o instanceof THREE.Group && o.name.startsWith('planta_follaje_')) {
        list.push(o)
      }
    })
    return list
  }

  function updateEnvironment(sec: number, dt: number) {
    const env = deps.getEnvAnim()
    const abiertoMat = deps.getAbiertoMat()

    if (reducedMotion) {
      if (abiertoMat) {
        abiertoMat.emissiveIntensity = THREE.MathUtils.damp(abiertoMat.emissiveIntensity, 0.32, 6, dt)
      }
      if (env && plantFoliages) {
        for (let i = 0; i < plantFoliages.length; i++) {
          const f = plantFoliages[i]
          f.rotation.z = THREE.MathUtils.damp(f.rotation.z, 0, 8, dt)
          f.rotation.x = THREE.MathUtils.damp(f.rotation.x, 0, 8, dt)
        }
      }
      return
    }

    if (env) {
      // 1. Exterior clouds slow continuous drift with seamless wrap
      const cloudChildren = env.clouds.children
      for (let i = 0; i < cloudChildren.length; i++) {
        const c = cloudChildren[i]
        const spd = 6.5 + (i % 3) * 2.2
        c.position.x += spd * dt
        if (c.position.x > 1750) c.position.x = -700
      }

      // 2. Exterior plants gentle breeze sway
      if (!plantFoliages) plantFoliages = collectPlantFoliages(env.plants)
      for (let i = 0; i < plantFoliages.length; i++) {
        const f = plantFoliages[i]
        const phase = sec * 1.45 + i * 1.35
        f.rotation.z = Math.sin(phase) * 0.045 + Math.sin(phase * 2.1) * 0.015
        f.rotation.x = Math.cos(phase * 0.85) * 0.025
      }

      // 3. Interior workshop bike wheel spinning slowly on truing stand (local Z)
      env.workshopWheel.rotation.z -= dt * 1.15

      // 4. Interior ceiling fan blades smooth constant rotation (local Y)
      env.fanBlades.rotation.y += dt * 1.65
    }

    // 5. Warm subtle pulsing glow on ABIERTO sign
    if (abiertoMat) {
      abiertoMat.emissiveIntensity = 0.24 + 0.34 * (0.5 + 0.5 * Math.sin(sec * 2.2))
    }
  }

  // ---------- Staff (Noe & Juan) alive idle ----------
  function updateStaffIdle(sec: number, dt: number) {
    const motion = reducedMotion ? 0 : 1
    const noe = deps.staffRefs.noe
    if (noe) {
      const targetY = 34 + Math.sin(sec * 2.1) * 0.36 * motion
      const targetHeadY = (Math.sin(sec * 0.9) * 0.11 + Math.sin(sec * 0.37) * 0.05) * motion
      const targetHeadX = Math.sin(sec * 1.15 + 0.5) * 0.035 * motion
      const targetArmZ = 2.42 + Math.sin(sec * 3.6) * 0.16 * motion
      const targetLeftX = Math.sin(sec * 1.4) * 0.04 * motion
      noe.upper.position.y = THREE.MathUtils.damp(noe.upper.position.y, targetY, 10, dt)
      noe.head.rotation.y = THREE.MathUtils.damp(noe.head.rotation.y, targetHeadY, 8, dt)
      noe.head.rotation.x = THREE.MathUtils.damp(noe.head.rotation.x, targetHeadX, 8, dt)
      noe.rightArm.rotation.z = THREE.MathUtils.damp(noe.rightArm.rotation.z, targetArmZ, 10, dt)
      noe.leftArm.rotation.x = THREE.MathUtils.damp(noe.leftArm.rotation.x, targetLeftX, 8, dt)
      updateBlink('noe', noe.eyes, sec, dt)
    }
    const juan = deps.staffRefs.juan
    if (juan) {
      const targetY = 34 + Math.sin(sec * 1.9 + 1.2) * 0.36 * motion
      const targetHeadY = (Math.sin(sec * 0.82 + 0.8) * 0.1 + Math.sin(sec * 0.33 + 1.4) * 0.045) * motion
      const targetHeadX = Math.sin(sec * 1.05 + 1.9) * 0.03 * motion
      const targetArmX = -0.35 + Math.sin(sec * 1.8) * 0.08 * motion
      const targetLeftX = Math.sin(sec * 1.25 + 0.7) * 0.035 * motion
      juan.upper.position.y = THREE.MathUtils.damp(juan.upper.position.y, targetY, 10, dt)
      juan.head.rotation.y = THREE.MathUtils.damp(juan.head.rotation.y, targetHeadY, 8, dt)
      juan.head.rotation.x = THREE.MathUtils.damp(juan.head.rotation.x, targetHeadX, 8, dt)
      juan.rightArm.rotation.x = THREE.MathUtils.damp(juan.rightArm.rotation.x, targetArmX, 10, dt)
      juan.leftArm.rotation.x = THREE.MathUtils.damp(juan.leftArm.rotation.x, targetLeftX, 8, dt)
      updateBlink('juan', juan.eyes, sec, dt)
    }
  }

  // ---------- Nacho state machine update ----------
  function updateDance(sec: number, dt: number, nacho: NachoRig) {
    danceT += dt
    const total = (danceFromSit ? DANCE_UP : 0.15) + DANCE_MOVE + (danceFromSit ? DANCE_DOWN : 0.2)
    // Siempre dentro de su huella
    nacho.root.position.x = danceAnchorX
    nacho.root.position.z = danceAnchorZ
    nacho.root.position.y = deps.floorY

    const upEnd = danceFromSit ? DANCE_UP : 0.15
    const moveEnd = upEnd + DANCE_MOVE

    if (danceT < upEnd) {
      const k = danceT / upEnd
      nacho.root.rotation.y = dampAngle(nacho.root.rotation.y, danceAnchorYaw, 8, dt)
      nacho.hips.position.y = THREE.MathUtils.damp(nacho.hips.position.y, THREE.MathUtils.lerp(nacho.hips.position.y, NACHO_STAND_HIPS_Y, k), 12, dt)
      nacho.hips.position.z = THREE.MathUtils.damp(nacho.hips.position.z, 0, 10, dt)
      for (const leg of [nacho.legL, nacho.legR]) leg.rotation.x = THREE.MathUtils.damp(leg.rotation.x, 0, 10, dt)
      nacho.shinL.rotation.x = THREE.MathUtils.damp(nacho.shinL.rotation.x, 0, 10, dt)
      nacho.shinR.rotation.x = THREE.MathUtils.damp(nacho.shinR.rotation.x, 0, 10, dt)
      return
    }

    if (danceT < moveEnd) {
      const t = danceT - upEnd
      const amp = reducedMotion ? 0.45 : 1
      const beat = Math.sin(t * 7.2)
      const beat2 = Math.sin(t * 3.6)
      nacho.root.rotation.y = dampAngle(nacho.root.rotation.y, danceAnchorYaw + beat2 * 0.28 * amp, 10, dt)
      nacho.hips.position.y = NACHO_STAND_HIPS_Y + Math.abs(beat) * 2.2 * amp
      nacho.hips.position.z = 0
      nacho.hips.rotation.z = beat2 * 0.1 * amp
      nacho.hips.rotation.y = beat * 0.12 * amp
      nacho.torso.rotation.z = -beat2 * 0.12 * amp
      nacho.torso.rotation.y = -beat * 0.1 * amp
      nacho.head.rotation.z = beat2 * 0.1 * amp
      nacho.head.rotation.y = Math.sin(t * 3.6 + 0.5) * 0.18 * amp
      // Brazos arriba alternados
      nacho.armL.rotation.z = 2.25 + beat * 0.35 * amp
      nacho.armR.rotation.z = -2.25 + beat * 0.35 * amp
      nacho.armL.rotation.x = -0.2
      nacho.armR.rotation.x = -0.2
      nacho.forearmL.rotation.x = -0.5
      nacho.forearmR.rotation.x = -0.5
      // Pasitos en el lugar, rodillas sin invertir
      nacho.legL.rotation.x = -Math.max(0, beat) * 0.35 * amp
      nacho.legR.rotation.x = -Math.max(0, -beat) * 0.35 * amp
      nacho.shinL.rotation.x = Math.max(0, beat) * 0.5 * amp
      nacho.shinR.rotation.x = Math.max(0, -beat) * 0.5 * amp
      return
    }

    nacho.hips.rotation.z = THREE.MathUtils.damp(nacho.hips.rotation.z, 0, 10, dt)
    nacho.torso.rotation.z = THREE.MathUtils.damp(nacho.torso.rotation.z, 0, 10, dt)
    nacho.head.rotation.z = THREE.MathUtils.damp(nacho.head.rotation.z, 0, 10, dt)
    if (danceFromSit) {
      const k = THREE.MathUtils.clamp((danceT - moveEnd) / DANCE_DOWN, 0, 1)
      nacho.root.rotation.y = dampAngle(nacho.root.rotation.y, nacho.chairFacingYaw, 8, dt)
      nacho.hips.position.y = THREE.MathUtils.lerp(NACHO_STAND_HIPS_Y, NACHO_SIT_HIPS_Y, k)
      nacho.hips.position.z = THREE.MathUtils.lerp(0, NACHO_SIT_HIPS_Z, k)
      nacho.legL.rotation.x = THREE.MathUtils.lerp(0, -1.48, k)
      nacho.legR.rotation.x = THREE.MathUtils.lerp(0, -1.48, k)
      nacho.shinL.rotation.x = THREE.MathUtils.lerp(0, 1.44, k)
      nacho.shinR.rotation.x = THREE.MathUtils.lerp(0, 1.44, k)
      nacho.armL.rotation.z = THREE.MathUtils.damp(nacho.armL.rotation.z, 0.12, 8, dt)
      nacho.armR.rotation.z = THREE.MathUtils.damp(nacho.armR.rotation.z, -0.12, 8, dt)
    } else {
      nacho.armL.rotation.z = THREE.MathUtils.damp(nacho.armL.rotation.z, 0.09, 8, dt)
      nacho.armR.rotation.z = THREE.MathUtils.damp(nacho.armR.rotation.z, -0.08, 8, dt)
      nacho.hips.position.y = THREE.MathUtils.damp(nacho.hips.position.y, NACHO_STAND_HIPS_Y, 10, dt)
    }
    if (danceT >= total) {
      nacho.hips.rotation.z = 0
      nacho.hips.rotation.y = 0
      terminarBaile()
      if (danceFromSit && dancePrev === 'sit_idle') setNachoState('sit_idle')
    }
  }

  function updateNacho(sec: number, dt: number, inStore: boolean) {
    const nacho = deps.getNacho()
    if (!nacho) return

    if (nachoState === 'dance') {
      updateBlink('nacho', nacho.eyes, sec, dt)
      updateDance(sec, dt, nacho)
      return
    }
    // Baile espontáneo cada 25–45 s mientras espera o está sentado (no con reduced-motion)
    if (!reducedMotion && inStore && (nachoState === 'welcome' || nachoState === 'sit_idle')) {
      if (autoDanceAt < 0) autoDanceAt = sec + 25 + Math.random() * 20
      else if (sec >= autoDanceAt) {
        autoDanceAt = sec + 25 + Math.random() * 20
        dance()
        updateDance(sec, dt, nacho)
        return
      }
    }

    updateBlink('nacho', nacho.eyes, sec, dt)
    const motion = reducedMotion ? 0 : 1
    const wps = nacho.walkWaypoints
    const preChairIdx = Math.max(0, wps.length - 2)
    tmpChairPos.set(nacho.chair.position.x, deps.floorY, nacho.chair.position.z)

    if (nachoState === 'welcome') {
      nachoSpeed = THREE.MathUtils.damp(nachoSpeed, 0, 10, dt)
      nachoSitBlend = THREE.MathUtils.damp(nachoSitBlend, 0, 8, dt)
      if (inStore) {
        nachoWelcomeTimer += dt
        if (nachoWelcomeTimer >= 3.8 && wps.length >= 2) {
          nachoState = 'walk_tour'
          nachoWpIdx = 1
        }
      }
      const breath = Math.sin(sec * 2.0) * 0.32 * motion
      nacho.hips.position.y = THREE.MathUtils.damp(nacho.hips.position.y, NACHO_STAND_HIPS_Y + breath, 10, dt)
      nacho.hips.position.z = THREE.MathUtils.damp(nacho.hips.position.z, 0, 10, dt)
      nacho.hips.rotation.y = THREE.MathUtils.damp(nacho.hips.rotation.y, 0, 8, dt)
      nacho.torso.rotation.x = THREE.MathUtils.damp(nacho.torso.rotation.x, 0, 8, dt)
      nacho.torso.rotation.y = THREE.MathUtils.damp(nacho.torso.rotation.y, Math.sin(sec * 0.8) * 0.04 * motion, 8, dt)
      nacho.head.rotation.y = THREE.MathUtils.damp(nacho.head.rotation.y, Math.sin(sec * 1.1) * 0.14 * motion, 7, dt)
      nacho.head.rotation.x = THREE.MathUtils.damp(nacho.head.rotation.x, Math.sin(sec * 1.7) * 0.04 * motion, 7, dt)

      nacho.armR.rotation.x = THREE.MathUtils.damp(nacho.armR.rotation.x, -0.55 * motion, 7, dt)
      nacho.armR.rotation.z = THREE.MathUtils.damp(nacho.armR.rotation.z, -0.22 - Math.sin(sec * 3.4) * 0.12 * motion, 8, dt)
      nacho.forearmR.rotation.x = THREE.MathUtils.damp(nacho.forearmR.rotation.x, -0.75 * motion - 0.18, 8, dt)

      nacho.armL.rotation.x = THREE.MathUtils.damp(nacho.armL.rotation.x, 0.04, 8, dt)
      nacho.armL.rotation.z = THREE.MathUtils.damp(nacho.armL.rotation.z, 0.09, 8, dt)
      nacho.forearmL.rotation.x = THREE.MathUtils.damp(nacho.forearmL.rotation.x, -0.22, 8, dt)

      nacho.legL.rotation.set(
        THREE.MathUtils.damp(nacho.legL.rotation.x, 0, 10, dt),
        THREE.MathUtils.damp(nacho.legL.rotation.y, 0, 10, dt),
        0,
      )
      nacho.legR.rotation.set(
        THREE.MathUtils.damp(nacho.legR.rotation.x, 0, 10, dt),
        THREE.MathUtils.damp(nacho.legR.rotation.y, 0, 10, dt),
        0,
      )
      nacho.shinL.rotation.x = THREE.MathUtils.damp(nacho.shinL.rotation.x, 0, 10, dt)
      nacho.shinR.rotation.x = THREE.MathUtils.damp(nacho.shinR.rotation.x, 0, 10, dt)
      return
    }

    if (nachoState === 'walk_tour') {
      const targetWp = wps[Math.min(nachoWpIdx, preChairIdx)]
      const dx = targetWp.x - nacho.root.position.x
      const dz = targetWp.z - nacho.root.position.z
      const dist = Math.hypot(dx, dz)

      const isLastWalkWp = nachoWpIdx >= preChairIdx
      const desiredSpeed = isLastWalkWp && dist < 35 ? Math.max(16, WALK_SPEED * (dist / 35)) : WALK_SPEED
      const effectiveSpeed = reducedMotion ? desiredSpeed * 0.55 : desiredSpeed
      nachoSpeed = THREE.MathUtils.damp(nachoSpeed, effectiveSpeed, 8, dt)

      const step = Math.min(dist, nachoSpeed * dt)
      if (dist > 0.001) {
        nacho.root.position.x += (dx / dist) * step
        nacho.root.position.z += (dz / dist) * step
        nacho.root.position.y = deps.floorY
        const targetYaw = Math.atan2(dx, dz)
        nacho.root.rotation.y = dampAngle(nacho.root.rotation.y, targetYaw, 8.5, dt)
      }

      // Couple stride frequency 1:1 to linear distance traveled -> zero foot sliding
      nachoWalkPhase += (step / STRIDE_LENGTH) * Math.PI * 2
      const s = Math.sin(nachoWalkPhase)
      const c = Math.cos(nachoWalkPhase)
      const strideGain = THREE.MathUtils.clamp(nachoSpeed / WALK_SPEED, 0.25, 1) * (reducedMotion ? 0.45 : 1)

      const legAmp = 0.42 * strideGain
      const armAmp = 0.36 * strideGain

      const bob = (Math.abs(s) * 1.1 - 0.5) * strideGain
      nacho.hips.position.y = THREE.MathUtils.damp(nacho.hips.position.y, NACHO_STAND_HIPS_Y + bob, 14, dt)
      nacho.hips.position.z = THREE.MathUtils.damp(nacho.hips.position.z, 0, 12, dt)
      nacho.hips.rotation.y = THREE.MathUtils.damp(nacho.hips.rotation.y, s * 0.07 * strideGain, 12, dt)
      nacho.torso.rotation.y = THREE.MathUtils.damp(nacho.torso.rotation.y, -s * 0.09 * strideGain, 12, dt)
      nacho.torso.rotation.x = THREE.MathUtils.damp(nacho.torso.rotation.x, 0.05 * strideGain, 10, dt)
      nacho.head.rotation.y = THREE.MathUtils.damp(nacho.head.rotation.y, Math.sin(sec * 0.7) * 0.08 * motion, 6, dt)
      nacho.head.rotation.x = THREE.MathUtils.damp(nacho.head.rotation.x, -0.02, 8, dt)

      // Legs & knees (shin.rotation.x >= 0 ALWAYS -> zero knee inversion)
      const legLTarget = -s * legAmp
      const legRTarget = s * legAmp
      const shinLTarget = Math.max(0, 0.05 + Math.max(0, c) * 0.56 * strideGain)
      const shinRTarget = Math.max(0, 0.05 + Math.max(0, -c) * 0.56 * strideGain)
      nacho.legL.rotation.x = THREE.MathUtils.damp(nacho.legL.rotation.x, legLTarget, 18, dt)
      nacho.legR.rotation.x = THREE.MathUtils.damp(nacho.legR.rotation.x, legRTarget, 18, dt)
      nacho.legL.rotation.y = THREE.MathUtils.damp(nacho.legL.rotation.y, 0, 10, dt)
      nacho.legR.rotation.y = THREE.MathUtils.damp(nacho.legR.rotation.y, 0, 10, dt)
      nacho.shinL.rotation.x = THREE.MathUtils.damp(nacho.shinL.rotation.x, shinLTarget, 18, dt)
      nacho.shinR.rotation.x = THREE.MathUtils.damp(nacho.shinR.rotation.x, shinRTarget, 18, dt)

      // Arms in counter-phase to legs
      const armLTarget = s * armAmp
      const armRTarget = -s * armAmp
      nacho.armL.rotation.x = THREE.MathUtils.damp(nacho.armL.rotation.x, armLTarget, 16, dt)
      nacho.armR.rotation.x = THREE.MathUtils.damp(nacho.armR.rotation.x, armRTarget, 16, dt)
      nacho.armL.rotation.z = THREE.MathUtils.damp(nacho.armL.rotation.z, 0.08, 10, dt)
      nacho.armR.rotation.z = THREE.MathUtils.damp(nacho.armR.rotation.z, -0.08, 10, dt)
      nacho.forearmL.rotation.x = THREE.MathUtils.damp(nacho.forearmL.rotation.x, -0.22 - Math.max(0, -armLTarget) * 0.45, 16, dt)
      nacho.forearmR.rotation.x = THREE.MathUtils.damp(nacho.forearmR.rotation.x, -0.22 - Math.max(0, -armRTarget) * 0.45, 16, dt)

      if (dist <= 3.5) {
        if (nachoWpIdx < preChairIdx) {
          nachoWpIdx++
        } else {
          nachoState = 'sit_approach'
        }
      }
      return
    }

    if (nachoState === 'sit_approach') {
      nacho.root.position.x = THREE.MathUtils.damp(nacho.root.position.x, tmpChairPos.x, 4.5, dt)
      nacho.root.position.z = THREE.MathUtils.damp(nacho.root.position.z, tmpChairPos.z, 4.5, dt)
      nacho.root.position.y = deps.floorY
      nacho.root.rotation.y = dampAngle(nacho.root.rotation.y, nacho.chairFacingYaw, 5.2, dt)

      const distToChair = Math.hypot(
        tmpChairPos.x - nacho.root.position.x,
        tmpChairPos.z - nacho.root.position.z,
      )
      const yawDiff = Math.abs(wrapAngle(nacho.chairFacingYaw - nacho.root.rotation.y))

      const alignReady = distToChair < 14 && yawDiff < 0.75 ? 1 : 0.25
      nachoSitBlend = THREE.MathUtils.damp(nachoSitBlend, alignReady, 4.5, dt)
      const b = nachoSitBlend

      nacho.hips.position.y = THREE.MathUtils.damp(
        nacho.hips.position.y,
        THREE.MathUtils.lerp(NACHO_STAND_HIPS_Y, NACHO_SIT_HIPS_Y, b),
        8,
        dt,
      )
      nacho.hips.position.z = THREE.MathUtils.damp(
        nacho.hips.position.z,
        THREE.MathUtils.lerp(0, NACHO_SIT_HIPS_Z, b),
        8,
        dt,
      )
      nacho.hips.rotation.y = THREE.MathUtils.damp(nacho.hips.rotation.y, 0, 8, dt)
      nacho.torso.rotation.y = THREE.MathUtils.damp(nacho.torso.rotation.y, 0, 8, dt)
      nacho.torso.rotation.x = THREE.MathUtils.damp(nacho.torso.rotation.x, 0.04 * b, 8, dt)
      nacho.head.rotation.y = THREE.MathUtils.damp(nacho.head.rotation.y, 0, 6, dt)
      nacho.head.rotation.x = THREE.MathUtils.damp(nacho.head.rotation.x, 0, 6, dt)

      nacho.legL.rotation.x = THREE.MathUtils.damp(nacho.legL.rotation.x, -1.48 * b, 8, dt)
      nacho.legR.rotation.x = THREE.MathUtils.damp(nacho.legR.rotation.x, -1.48 * b, 8, dt)
      nacho.legL.rotation.y = THREE.MathUtils.damp(nacho.legL.rotation.y, 0.05 * b, 8, dt)
      nacho.legR.rotation.y = THREE.MathUtils.damp(nacho.legR.rotation.y, -0.05 * b, 8, dt)
      nacho.shinL.rotation.x = THREE.MathUtils.damp(nacho.shinL.rotation.x, 1.44 * b, 8, dt)
      nacho.shinR.rotation.x = THREE.MathUtils.damp(nacho.shinR.rotation.x, 1.44 * b, 8, dt)

      nacho.armL.rotation.x = THREE.MathUtils.damp(nacho.armL.rotation.x, -0.36 * b, 8, dt)
      nacho.armR.rotation.x = THREE.MathUtils.damp(nacho.armR.rotation.x, -0.36 * b, 8, dt)
      nacho.armL.rotation.z = THREE.MathUtils.damp(nacho.armL.rotation.z, 0.12, 8, dt)
      nacho.armR.rotation.z = THREE.MathUtils.damp(nacho.armR.rotation.z, -0.12, 8, dt)
      nacho.forearmL.rotation.x = THREE.MathUtils.damp(nacho.forearmL.rotation.x, -0.56 * b - 0.18 * (1 - b), 8, dt)
      nacho.forearmR.rotation.x = THREE.MathUtils.damp(nacho.forearmR.rotation.x, -0.56 * b - 0.18 * (1 - b), 8, dt)

      if (distToChair < 0.8 && yawDiff < 0.04 && nachoSitBlend > 0.95) {
        nachoState = 'sit_idle'
      }
      return
    }

    // sit_idle: cleanly seated on silla_nacho facing chairFacingYaw (0.42) with alive idle motion
    nacho.root.position.x = THREE.MathUtils.damp(nacho.root.position.x, tmpChairPos.x, 10, dt)
    nacho.root.position.z = THREE.MathUtils.damp(nacho.root.position.z, tmpChairPos.z, 10, dt)
    nacho.root.position.y = deps.floorY
    nacho.root.rotation.y = dampAngle(nacho.root.rotation.y, nacho.chairFacingYaw, 10, dt)

    const breath = Math.sin(sec * 1.75) * 0.22 * motion
    const headTurnY = (Math.sin(sec * 0.65) * 0.18 + Math.sin(sec * 0.29 + 1.1) * 0.08) * motion
    const headTurnX = Math.sin(sec * 0.95 + 0.4) * 0.045 * motion
    const handMicroL = Math.sin(sec * 1.25) * 0.045 * motion
    const handMicroR = Math.sin(sec * 1.35 + 1.6) * 0.05 * motion

    nacho.hips.position.y = THREE.MathUtils.damp(nacho.hips.position.y, NACHO_SIT_HIPS_Y + breath, 10, dt)
    nacho.hips.position.z = THREE.MathUtils.damp(nacho.hips.position.z, NACHO_SIT_HIPS_Z, 10, dt)
    nacho.hips.rotation.y = THREE.MathUtils.damp(nacho.hips.rotation.y, 0, 10, dt)
    nacho.torso.rotation.x = THREE.MathUtils.damp(nacho.torso.rotation.x, 0.04 + Math.sin(sec * 1.75) * 0.018 * motion, 10, dt)
    nacho.torso.rotation.y = THREE.MathUtils.damp(nacho.torso.rotation.y, Math.sin(sec * 0.55) * 0.035 * motion, 8, dt)
    nacho.head.rotation.y = THREE.MathUtils.damp(nacho.head.rotation.y, headTurnY, 6, dt)
    nacho.head.rotation.x = THREE.MathUtils.damp(nacho.head.rotation.x, headTurnX, 6, dt)

    nacho.legL.rotation.x = THREE.MathUtils.damp(nacho.legL.rotation.x, -1.48, 10, dt)
    nacho.legR.rotation.x = THREE.MathUtils.damp(nacho.legR.rotation.x, -1.48, 10, dt)
    nacho.legL.rotation.y = THREE.MathUtils.damp(nacho.legL.rotation.y, 0.05, 10, dt)
    nacho.legR.rotation.y = THREE.MathUtils.damp(nacho.legR.rotation.y, -0.05, 10, dt)
    nacho.shinL.rotation.x = THREE.MathUtils.damp(nacho.shinL.rotation.x, 1.44 + Math.sin(sec * 0.9) * 0.02 * motion, 10, dt)
    nacho.shinR.rotation.x = THREE.MathUtils.damp(nacho.shinR.rotation.x, 1.44 + Math.sin(sec * 0.9 + 1.1) * 0.02 * motion, 10, dt)

    nacho.armL.rotation.x = THREE.MathUtils.damp(nacho.armL.rotation.x, -0.36 + handMicroL * 0.6, 8, dt)
    nacho.armR.rotation.x = THREE.MathUtils.damp(nacho.armR.rotation.x, -0.36 + handMicroR * 0.6, 8, dt)
    nacho.armL.rotation.z = THREE.MathUtils.damp(nacho.armL.rotation.z, 0.12, 8, dt)
    nacho.armR.rotation.z = THREE.MathUtils.damp(nacho.armR.rotation.z, -0.12, 8, dt)
    nacho.forearmL.rotation.x = THREE.MathUtils.damp(nacho.forearmL.rotation.x, -0.56 + handMicroL, 8, dt)
    nacho.forearmR.rotation.x = THREE.MathUtils.damp(nacho.forearmR.rotation.x, -0.56 + handMicroR, 8, dt)
  }

  // ---------- Proximity highlight + floating collectible tag ----------
  const targets: HighlightTarget[] = []
  let targetsBuilt = false

  function prepareHighlightTargets() {
    if (targetsBuilt) return
    const entries = Object.values(deps.sectionAnchors)
    if (entries.length === 0) return
    targetsBuilt = true
    for (const ref of entries) {
      if (!ref) continue
      if (ref.id === 'bicicletas' && ref.groups && ref.anchors && ref.groups.length === ref.anchors.length) {
        for (let i = 0; i < ref.groups.length; i++) {
          const grp = ref.groups[i]
          const anc = ref.anchors[i]
          const mats: HighlightMatEntry[] = []
          const clonedMap = new Map<THREE.Material, THREE.MeshStandardMaterial>()
          grp.traverse((o) => {
            if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial && o.material.visible !== false) {
              if (mats.length < 3) {
                let cloned = clonedMap.get(o.material)
                if (!cloned) {
                  cloned = o.material.clone()
                  clonedMap.set(o.material, cloned)
                  mats.push({
                    mat: cloned,
                    baseEmissive: cloned.emissive.clone(),
                    baseIntensity: cloned.emissiveIntensity,
                  })
                }
                o.material = cloned
              }
            }
          })
          targets.push({ id: ref.id, key: ref.id + '_' + i, anchor: anc, mats, weight: 0 })
        }
      } else {
        const mats: HighlightMatEntry[] = []
        const sign = ref.group.userData.sign as THREE.Mesh | undefined
        if (sign && sign.material instanceof THREE.MeshStandardMaterial) {
          mats.push({
            mat: sign.material,
            baseEmissive: sign.material.emissive.clone(),
            baseIntensity: sign.material.emissiveIntensity,
          })
        }
        const signBox = ref.group.userData.signBox as THREE.Mesh | undefined
        if (signBox && signBox.material instanceof THREE.MeshStandardMaterial) {
          const cloned = signBox.material.clone()
          signBox.material = cloned
          mats.push({
            mat: cloned,
            baseEmissive: cloned.emissive.clone(),
            baseIntensity: cloned.emissiveIntensity,
          })
        }
        targets.push({ id: ref.id, key: ref.id, anchor: ref.anchor, mats, weight: 0 })
      }
    }
  }

  let activeTarget: HighlightTarget | null = null
  let renderedTagId: GondolaId | null = null
  let catalogVersion = 0
  let renderedCatalogVersion = -1
  let tagVisible = false
  let tagPosX = NaN
  let tagPosY = NaN
  let tagW = 160
  let tagH = 54
  let tagProductName = ''
  let tagPriceText = ''

  const proxEl = deps.proxTagEl
  const proxSecEl = proxEl.querySelector<HTMLElement>('[data-prox-sec]')
  const proxNameEl = proxEl.querySelector<HTMLElement>('[data-prox-name]')
  const proxPriceEl = proxEl.querySelector<HTMLElement>('[data-prox-price]')
  const proxBadgeEl = proxEl.querySelector<HTMLElement>('[data-prox-badge]')

  const onProxPointerDown = (e: Event) => e.stopPropagation()
  const onProxPointerUp = (e: Event) => e.stopPropagation()
  const onProxClick = (e: Event) => {
    e.stopPropagation()
    if (activeTarget) deps.onSelectSection(activeTarget.id)
  }
  proxEl.addEventListener('pointerdown', onProxPointerDown)
  proxEl.addEventListener('pointerup', onProxPointerUp)
  proxEl.addEventListener('click', onProxClick)

  function hideProxTag() {
    if (!tagVisible) return
    tagVisible = false
    proxEl.classList.remove('show')
    proxEl.style.display = 'none'
    proxEl.style.opacity = '0'
    proxEl.style.pointerEvents = 'none'
  }

  function showProxTag() {
    if (tagVisible) return
    tagVisible = true
    proxEl.style.display = ''
    proxEl.style.opacity = ''
    proxEl.style.pointerEvents = ''
    proxEl.classList.add('show')
  }

  function syncProxTagContent(id: GondolaId) {
    if (renderedTagId === id && renderedCatalogVersion === catalogVersion) return
    renderedTagId = id
    renderedCatalogVersion = catalogVersion
    const sec = gondolaPorId(id)
    const items = deps.getCatalog()[id] ?? []
    const featured = pickFeaturedProduct(items)
    if (proxSecEl) proxSecEl.textContent = sec?.label ?? id
    if (featured) {
      tagProductName = featured.nombre
      tagPriceText = featured.precioTexto
      if (proxNameEl) proxNameEl.textContent = featured.nombre
      if (proxPriceEl) proxPriceEl.textContent = featured.precioTexto
      if (proxBadgeEl) {
        if (featured.tienePromo && featured.porcentaje > 0) {
          proxBadgeEl.textContent = '-' + featured.porcentaje + '%'
          proxBadgeEl.style.display = ''
        } else {
          proxBadgeEl.textContent = ''
          proxBadgeEl.style.display = 'none'
        }
      }
    } else {
      tagProductName = sec?.label ?? id
      tagPriceText = 'Ver góndola'
      if (proxNameEl) proxNameEl.textContent = sec?.label ?? 'Explorar sección'
      if (proxPriceEl) proxPriceEl.textContent = 'Ver góndola'
      if (proxBadgeEl) {
        proxBadgeEl.textContent = ''
        proxBadgeEl.style.display = 'none'
      }
    }
    tagW = proxEl.offsetWidth || 168
    tagH = proxEl.offsetHeight || 54
  }

  let activeDist = Infinity

  function updateProximity(dt: number, mode: string, drawerOpen: boolean) {
    prepareHighlightTargets()
    const canShow = mode === 'interior' && !drawerOpen
    let best: HighlightTarget | null = null
    let bestDist = Infinity

    if (canShow && targets.length > 0) {
      deps.camera.updateMatrixWorld()
      deps.camera.getWorldDirection(tmpCamDir)
      tmpProjScreen.multiplyMatrices(deps.camera.projectionMatrix, deps.camera.matrixWorldInverse)
      tmpFrustum.setFromProjectionMatrix(tmpProjScreen)
      let bestScore = Infinity
      for (let i = 0; i < targets.length; i++) {
        const tgt = targets[i]
        let nodoVisible: THREE.Object3D | null = tgt.anchor
        while (nodoVisible && nodoVisible.visible) nodoVisible = nodoVisible.parent
        if (nodoVisible) continue
        tgt.anchor.getWorldPosition(tmpVecA)
        const dist = deps.camera.position.distanceTo(tmpVecA)
        const limit = tgt === activeTarget ? PROXIMITY_EXIT : PROXIMITY_ENTER
        if (dist > limit) continue
        tmpVecB.copy(tmpVecA).sub(deps.camera.position)
        // Delante de la cámara, no detrás.
        if (tmpVecB.dot(tmpCamDir) <= 0) continue
        if (!tmpFrustum.containsPoint(tmpVecA)) continue
        // Mismo criterio de encuadre con el que se dibuja la etiqueta (ancla + 10).
        tmpProj.copy(tmpVecA)
        tmpProj.y += 10
        tmpProj.project(deps.camera)
        const fuera =
          tmpProj.z > 1 || tmpProj.z < -1 || Math.abs(tmpProj.x) > 0.98 || tmpProj.y < -0.85 || tmpProj.y > 0.88
        if (fuera) continue
        const centrado = Math.hypot(tmpProj.x, tmpProj.y)
        const score = dist + centrado * 36
        if (score < bestScore) {
          bestScore = score
          bestDist = dist
          best = tgt
        }
      }
    }

    activeTarget = best
    activeDist = bestDist

    for (let i = 0; i < targets.length; i++) {
      const tgt = targets[i]
      const goal = tgt === best ? 1 : 0
      if (tgt.weight === 0 && goal === 0) continue
      tgt.weight = THREE.MathUtils.damp(tgt.weight, goal, 7.5, dt)
      if (goal === 0 && tgt.weight < 0.003) {
        tgt.weight = 0
        for (let j = 0; j < tgt.mats.length; j++) {
          const entry = tgt.mats[j]
          entry.mat.emissive.copy(entry.baseEmissive)
          entry.mat.emissiveIntensity = entry.baseIntensity
        }
      } else {
        const w = tgt.weight
        for (let j = 0; j < tgt.mats.length; j++) {
          const entry = tgt.mats[j]
          entry.mat.emissive.copy(entry.baseEmissive).lerp(HIGHLIGHT_COLOR, w * 0.48)
          entry.mat.emissiveIntensity = entry.baseIntensity + w * 0.72
        }
      }
    }

    if (!best || !canShow) {
      hideProxTag()
      return
    }

    best.anchor.getWorldPosition(tmpVecA)
    tmpVecA.y += 10
    tmpProj.copy(tmpVecA).project(deps.camera)
    const offscreen = tmpProj.z > 1 || tmpProj.z < -1 || Math.abs(tmpProj.x) > 0.98 || tmpProj.y < -0.85 || tmpProj.y > 0.88
    if (offscreen) {
      hideProxTag()
      return
    }

    syncProxTagContent(best.id)
    const wasHidden = !tagVisible
    showProxTag()
    if (wasHidden) {
      tagW = proxEl.offsetWidth || 168
      tagH = proxEl.offsetHeight || 54
    }

    const viewW = deps.stage.clientWidth
    const viewH = deps.stage.clientHeight
    let x = ((tmpProj.x + 1) / 2) * viewW
    let y = ((1 - tmpProj.y) / 2) * viewH - 8
    const headerBottom = deps.isCompact() ? 108 : 74
    x = THREE.MathUtils.clamp(x, tagW / 2 + 10, viewW - tagW / 2 - 10)
    y = THREE.MathUtils.clamp(y, headerBottom + tagH + 8, viewH - 22)

    if (!(Math.abs(tagPosX - x) <= 0.5) || !(Math.abs(tagPosY - y) <= 0.5)) {
      tagPosX = x
      tagPosY = y
      proxEl.style.left = x.toFixed(1) + 'px'
      proxEl.style.top = y.toFixed(1) + 'px'
    }
  }

  proxEl.style.display = 'none'
  proxEl.style.opacity = '0'
  proxEl.style.pointerEvents = 'none'

  return {
    update(dtRaw: number, sec: number, mode: string, drawerOpen: boolean) {
      const dt = Math.min(Math.max(dtRaw, 0.001), 0.05)
      lastSec = sec
      const inStore = mode === 'interior' || mode === 'section' || mode === 'staff'
      const allowTalk = (mode === 'interior' || mode === 'staff') && !drawerOpen

      updateEnvironment(sec, dt)
      updateStaffIdle(sec, dt)
      updateNacho(sec, dt, inStore)
      updateMouths(sec, dt, allowTalk)
      updateProximity(dt, mode, drawerOpen)
    },
    startTalking,
    stopTalking,
    isTalking,
    getTalkingState,
    getNachoState: () => nachoState,
    setNachoState,
    dance,
    isReducedMotion: () => reducedMotion,
    getProximity: () => ({
      id: activeTarget?.id ?? null,
      key: activeTarget?.key ?? null,
      distance: activeDist,
      productName: activeTarget ? tagProductName : '',
      priceText: activeTarget ? tagPriceText : '',
      visible: tagVisible,
    }),
    hideProximity: hideProxTag,
    invalidateCatalog() {
      catalogVersion++
    },
    dispose() {
      if (mql) {
        if (typeof mql.removeEventListener === 'function') {
          mql.removeEventListener('change', onMotionChange)
        } else if (typeof mql.removeListener === 'function') {
          mql.removeListener(onMotionChange)
        }
      }
      proxEl.removeEventListener('pointerdown', onProxPointerDown)
      proxEl.removeEventListener('pointerup', onProxPointerUp)
      proxEl.removeEventListener('click', onProxClick)
      for (let i = 0; i < targets.length; i++) {
        const tgt = targets[i]
        for (let j = 0; j < tgt.mats.length; j++) {
          const entry = tgt.mats[j]
          entry.mat.emissive.copy(entry.baseEmissive)
          entry.mat.emissiveIntensity = entry.baseIntensity
        }
      }
    },
  }
}
