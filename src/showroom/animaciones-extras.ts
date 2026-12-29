import * as THREE from 'three'
import type { ClienteRef, ClienteRig } from './clientes-showroom.ts'
import type { NocheRef } from './entorno-noche.ts'
import type { NavidadRef } from './navidad-campanita.ts'

/**
 * Animaciones extra del showroom (Animador 3D):
 * clientes que recorren sus pasillos y miran góndolas, luces del arbolito titilando,
 * luz interior cálida de noche (con nubes ocultas) y campanita de la puerta (ding único + balanceo + botón de silencio).
 * delta clampeado, cero allocaciones por frame, respeta prefers-reduced-motion.
 */

export type LucesEscena = {
  hemi: THREE.HemisphereLight
  sun: THREE.DirectionalLight
  windowSun: THREE.DirectionalLight
  fillFront: THREE.PointLight
  fillLeft: THREE.PointLight
  fillRight: THREE.PointLight
  fillBack: THREE.PointLight
  counterRim: THREE.PointLight
  floorBounce: THREE.PointLight
}

export type ExtrasDeps = {
  stage: HTMLElement
  scene: THREE.Scene
  lights: LucesEscena
  getClientes: () => ClienteRef[]
  getNoche: () => NocheRef | null
  getNavidad: () => NavidadRef
  getCampanita: () => THREE.Group | null
  getClouds: () => THREE.Object3D | null
  isReducedMotion: () => boolean
}

export type CampanitaEstado = {
  sonadas: number
  silenciada: boolean
  balanceando: boolean
}

export type ExtrasAnimator = {
  /** Antes del lerp de luces: restaura los valores de día para que el lerp parta siempre del valor real. */
  antesLuces: () => void
  /** Después del lerp de luces y del render: aplica noche y avanza clientes, arbolito y campanita. */
  update: (dtRaw: number, sec: number, mode: string) => void
  alEntrar: () => void
  getCampanitaEstado: () => CampanitaEstado
  getClientesEstado: () => { id: string; fase: string; x: number; z: number }[]
  dispose: () => void
}

const MUTE_KEY = 'pb-showroom-campanita-silencio'
const CLIENT_SPEED = 34
const STRIDE_LENGTH = 51.4
const STAND_HIPS_Y = 33

function wrapAngle(rad: number): number {
  let a = rad
  while (a > Math.PI) a -= Math.PI * 2
  while (a < -Math.PI) a += Math.PI * 2
  return a
}

function dampAngle(current: number, target: number, lambda: number, dt: number): number {
  return current + THREE.MathUtils.damp(0, wrapAngle(target - current), lambda, dt)
}

type ClienteAnim = {
  ref: ClienteRef
  idx: number
  dir: 1 | -1
  fase: 'walk' | 'look'
  pausa: number
  phase: number
  speed: number
  ritmo: number
}

export function crearAnimacionesExtras(deps: ExtrasDeps): ExtrasAnimator {
  // ---------- Clientes ----------
  let clientes: ClienteAnim[] = []
  let clientesInit = false

  function initClientes() {
    const refs = deps.getClientes()
    if (!refs || refs.length === 0) return
    clientesInit = true
    clientes = refs.map((ref, i) => ({
      ref,
      idx: Math.min(1, ref.waypoints.length - 1),
      dir: 1 as const,
      fase: 'walk' as const,
      pausa: 0,
      phase: i * 1.7,
      speed: 0,
      ritmo: 0.9 + i * 0.08,
    }))
  }

  function poseIdle(rig: ClienteRig, sec: number, dt: number, seed: number, motion: number) {
    const breath = Math.sin(sec * 1.9 + seed) * 0.28 * motion
    rig.hips.position.y = THREE.MathUtils.damp(rig.hips.position.y, STAND_HIPS_Y + breath, 10, dt)
    rig.hips.rotation.y = THREE.MathUtils.damp(rig.hips.rotation.y, 0, 8, dt)
    rig.torso.rotation.x = THREE.MathUtils.damp(rig.torso.rotation.x, 0.02, 8, dt)
    rig.torso.rotation.y = THREE.MathUtils.damp(rig.torso.rotation.y, Math.sin(sec * 0.7 + seed) * 0.04 * motion, 8, dt)
    for (const leg of [rig.legL, rig.legR]) {
      leg.rotation.x = THREE.MathUtils.damp(leg.rotation.x, 0, 10, dt)
    }
    rig.shinL.rotation.x = THREE.MathUtils.damp(rig.shinL.rotation.x, 0.02, 10, dt)
    rig.shinR.rotation.x = THREE.MathUtils.damp(rig.shinR.rotation.x, 0.02, 10, dt)
    rig.armL.rotation.x = THREE.MathUtils.damp(rig.armL.rotation.x, 0.02, 8, dt)
    rig.armR.rotation.x = THREE.MathUtils.damp(rig.armR.rotation.x, 0.02, 8, dt)
    rig.forearmL.rotation.x = THREE.MathUtils.damp(rig.forearmL.rotation.x, -0.18, 8, dt)
    rig.forearmR.rotation.x = THREE.MathUtils.damp(rig.forearmR.rotation.x, -0.18, 8, dt)
  }

  function updateClientes(sec: number, dt: number) {
    if (!clientesInit) initClientes()
    const reduced = deps.isReducedMotion()
    const motion = reduced ? 0 : 1
    for (let i = 0; i < clientes.length; i++) {
      const c = clientes[i]
      const { group, rig, waypoints, lookTargets } = c.ref
      const seed = i * 2.1

      if (reduced) {
        poseIdle(rig, sec, dt, seed, 0.35)
        rig.head.rotation.y = THREE.MathUtils.damp(rig.head.rotation.y, 0, 6, dt)
        continue
      }

      if (c.fase === 'walk') {
        const wp = waypoints[c.idx]
        if (!wp) {
          c.fase = 'look'
          c.pausa = 2.5
          continue
        }
        const dx = wp.position.x - group.position.x
        const dz = wp.position.z - group.position.z
        const dist = Math.hypot(dx, dz)
        const deseada = dist < 30 ? Math.max(14, CLIENT_SPEED * c.ritmo * (dist / 30)) : CLIENT_SPEED * c.ritmo
        c.speed = THREE.MathUtils.damp(c.speed, deseada, 6, dt)
        const step = Math.min(dist, c.speed * dt)
        if (dist > 0.001) {
          group.position.x += (dx / dist) * step
          group.position.z += (dz / dist) * step
          group.rotation.y = dampAngle(group.rotation.y, Math.atan2(dx, dz), 7, dt)
        }

        // Paso acoplado a la distancia recorrida (escala del personaje) -> sin foot sliding
        const escala = Math.max(0.3, group.scale.x)
        c.phase += (step / (STRIDE_LENGTH * escala)) * Math.PI * 2
        const s = Math.sin(c.phase)
        const co = Math.cos(c.phase)
        const gain = THREE.MathUtils.clamp(c.speed / CLIENT_SPEED, 0.25, 1.1)
        const legAmp = 0.42 * gain
        const armAmp = 0.34 * gain

        rig.hips.position.y = THREE.MathUtils.damp(rig.hips.position.y, STAND_HIPS_Y + (Math.abs(s) * 1.1 - 0.5) * gain, 14, dt)
        rig.hips.rotation.y = THREE.MathUtils.damp(rig.hips.rotation.y, s * 0.07 * gain, 12, dt)
        rig.torso.rotation.y = THREE.MathUtils.damp(rig.torso.rotation.y, -s * 0.09 * gain, 12, dt)
        rig.torso.rotation.x = THREE.MathUtils.damp(rig.torso.rotation.x, 0.05 * gain, 10, dt)
        rig.head.rotation.y = THREE.MathUtils.damp(rig.head.rotation.y, Math.sin(sec * 0.7 + seed) * 0.08, 6, dt)
        rig.head.rotation.x = THREE.MathUtils.damp(rig.head.rotation.x, -0.02, 8, dt)

        rig.legL.rotation.x = THREE.MathUtils.damp(rig.legL.rotation.x, -s * legAmp, 18, dt)
        rig.legR.rotation.x = THREE.MathUtils.damp(rig.legR.rotation.x, s * legAmp, 18, dt)
        // Rodilla siempre >= 0: nunca se invierte
        rig.shinL.rotation.x = THREE.MathUtils.damp(rig.shinL.rotation.x, Math.max(0, 0.05 + Math.max(0, co) * 0.56 * gain), 18, dt)
        rig.shinR.rotation.x = THREE.MathUtils.damp(rig.shinR.rotation.x, Math.max(0, 0.05 + Math.max(0, -co) * 0.56 * gain), 18, dt)

        const armL = s * armAmp
        const armR = -s * armAmp
        rig.armL.rotation.x = THREE.MathUtils.damp(rig.armL.rotation.x, armL, 16, dt)
        rig.armR.rotation.x = THREE.MathUtils.damp(rig.armR.rotation.x, armR, 16, dt)
        rig.forearmL.rotation.x = THREE.MathUtils.damp(rig.forearmL.rotation.x, -0.22 - Math.max(0, -armL) * 0.45, 16, dt)
        rig.forearmR.rotation.x = THREE.MathUtils.damp(rig.forearmR.rotation.x, -0.22 - Math.max(0, -armR) * 0.45, 16, dt)

        if (dist <= 3.5) {
          if (wp.pausa) {
            c.fase = 'look'
            c.pausa = 2.4 + ((i * 0.7 + c.idx * 0.45) % 1.2)
            c.speed = 0
          } else {
            avanzar(c)
          }
        }
        continue
      }

      // look: quieto, gira cuerpo y cabeza hacia la góndola
      c.pausa -= dt
      poseIdle(rig, sec, dt, seed, motion)
      const wp = waypoints[c.idx]
      const lt = wp && wp.lookTarget !== null ? lookTargets[wp.lookTarget] : null
      if (lt) {
        const want = Math.atan2(lt.x - group.position.x, lt.z - group.position.z)
        const diff = wrapAngle(want - group.rotation.y)
        // El cuerpo acompaña hasta ~0.55 rad; la cabeza completa el giro (limitada a ~1.1 rad)
        const bodyTurn = THREE.MathUtils.clamp(diff * 0.45, -0.55, 0.55)
        group.rotation.y = dampAngle(group.rotation.y, group.rotation.y + bodyTurn, 2.2, dt)
        const headWant = THREE.MathUtils.clamp(wrapAngle(want - group.rotation.y), -1.1, 1.1)
        rig.head.rotation.y = THREE.MathUtils.damp(rig.head.rotation.y, headWant, 4, dt)
        const dy = lt.y - (group.position.y + 58 * group.scale.y)
        const horiz = Math.max(1, Math.hypot(lt.x - group.position.x, lt.z - group.position.z))
        rig.head.rotation.x = THREE.MathUtils.damp(rig.head.rotation.x, THREE.MathUtils.clamp(-Math.atan2(dy, horiz), -0.35, 0.3), 4, dt)
      }
      if (c.pausa <= 0) {
        avanzar(c)
        c.fase = 'walk'
      }
    }
  }

  function avanzar(c: ClienteAnim) {
    const n = c.ref.waypoints.length
    if (n < 2) return
    let next = c.idx + c.dir
    if (next >= n) {
      c.dir = -1
      next = n - 2
    } else if (next < 0) {
      c.dir = 1
      next = 1
    }
    c.idx = next
  }

  // ---------- Arbolito ----------
  const luzColores: THREE.Color[] = []
  let lucesInit: THREE.InstancedMesh | null = null
  const tmpColor = new THREE.Color()

  function updateArbol(sec: number) {
    const nav = deps.getNavidad()
    if (!nav || !nav.activo || !nav.luces) return
    const luces = nav.luces
    if (lucesInit !== luces) {
      lucesInit = luces
      luzColores.length = 0
      for (let i = 0; i < luces.count; i++) {
        const col = new THREE.Color(1, 1, 1)
        if (luces.instanceColor) luces.getColorAt(i, col)
        luzColores.push(col)
      }
    }
    if (!luces.instanceColor) return
    const reduced = deps.isReducedMotion()
    for (let i = 0; i < luces.count; i++) {
      const base = luzColores[i]
      let k = 1
      if (!reduced) {
        const onda = 0.5 + 0.5 * Math.sin(sec * 2.1 + i * 1.37)
        const onda2 = 0.5 + 0.5 * Math.sin(sec * 0.9 + i * 0.61)
        k = 0.38 + 0.62 * (onda * 0.65 + onda2 * 0.35)
      }
      tmpColor.copy(base).multiplyScalar(k)
      luces.setColorAt(i, tmpColor)
    }
    luces.instanceColor.needsUpdate = true
  }

  // ---------- Noche ----------
  let nocheAplicada = false
  let nubesOcultas = false
  const guardadas = new Map<THREE.Light, number>()
  const coloresGuardados = new Map<THREE.Light, THREE.Color>()
  const CALIDO = new THREE.Color('#ffcf8a')

  function antesLuces() {
    if (!nocheAplicada) return
    for (const [luz, v] of guardadas) luz.intensity = v
    for (const [luz, col] of coloresGuardados) luz.color.copy(col)
    guardadas.clear()
    coloresGuardados.clear()
    nocheAplicada = false
  }

  function fijar(luz: THREE.Light, valor: number) {
    guardadas.set(luz, luz.intensity)
    luz.intensity = valor
  }

  function tenir(luz: THREE.Light) {
    if (!coloresGuardados.has(luz)) coloresGuardados.set(luz, luz.color.clone())
    luz.color.copy(CALIDO)
  }

  function aplicarNoche(mode: string) {
    const noche = deps.getNoche()
    const esNoche = Boolean(noche?.esNoche)
    const clouds = deps.getClouds()
    if (clouds) {
      if (esNoche && clouds.visible) {
        clouds.visible = false
        nubesOcultas = true
      } else if (!esNoche && nubesOcultas) {
        clouds.visible = true
        nubesOcultas = false
      }
    }
    if (!esNoche) return
    const L = deps.lights
    const interior = mode !== 'exterior'
    // Cielo y ambiente nocturnos: menos luz de día.
    fijar(L.hemi, L.hemi.intensity * (interior ? 0.42 : 0.3))
    fijar(L.sun, L.sun.intensity * 0.22)
    fijar(L.windowSun, L.windowSun.intensity * 0.12)
    if (interior) {
      // Local encendido: rellenos cálidos existentes suben y se tiñen de #ffcf8a.
      tenir(L.fillFront)
      tenir(L.fillLeft)
      tenir(L.fillRight)
      tenir(L.fillBack)
      tenir(L.counterRim)
      fijar(L.fillFront, Math.max(L.fillFront.intensity, 60) * 1.55 + 160)
      fijar(L.fillLeft, Math.max(L.fillLeft.intensity, 60) * 1.5 + 140)
      fijar(L.fillRight, Math.max(L.fillRight.intensity, 60) * 1.5 + 140)
      fijar(L.fillBack, Math.max(L.fillBack.intensity, 60) * 1.5 + 140)
      fijar(L.counterRim, L.counterRim.intensity * 1.25 + 80)
      fijar(L.floorBounce, L.floorBounce.intensity * 1.2 + 40)
    }
    nocheAplicada = true
    // Emisivos de noche.emisivos ya los ajusta setNoche del Artista; no se pisan.
  }

  // ---------- Campanita ----------
  let silenciada = false
  try {
    silenciada = localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    silenciada = false
  }
  let sonadas = 0
  let disparada = false
  let gesto = false
  let pendienteEntrada = false
  let swingT = -1
  const campanita = deps.getCampanita()
  const rotBaseX = campanita ? campanita.rotation.x : 0
  const rotBaseZ = campanita ? campanita.rotation.z : 0

  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'sr-campanita-mute'
  btn.setAttribute('aria-label', 'Silenciar campanita')
  btn.style.cssText =
    'position:absolute;right:10px;top:64px;z-index:8;width:32px;height:32px;border-radius:50%;' +
    'border:1px solid rgba(255,255,255,0.28);background:rgba(22,20,19,0.72);color:#f7f4ee;font-size:15px;' +
    'line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0'
  function pintarBoton() {
    btn.setAttribute('aria-pressed', silenciada ? 'true' : 'false')
    btn.setAttribute('aria-label', silenciada ? 'Activar sonido de la campanita' : 'Silenciar campanita')
    btn.textContent = silenciada ? '🔕' : '🔔'
  }
  pintarBoton()
  btn.addEventListener('pointerdown', (e) => e.stopPropagation())
  btn.addEventListener('click', (e) => {
    e.stopPropagation()
    silenciada = !silenciada
    try {
      localStorage.setItem(MUTE_KEY, silenciada ? '1' : '0')
    } catch {
      /* almacenamiento no disponible */
    }
    pintarBoton()
  })
  deps.stage.appendChild(btn)

  function ding() {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    try {
      const ctx = new AC()
      const t0 = ctx.currentTime
      const parciales: [number, number, number][] = [
        [2093, 0.22, 0.9],
        [3140, 0.1, 0.55],
        [5274, 0.05, 0.3],
      ]
      for (const [f, amp, dur] of parciales) {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(f, t0)
        g.gain.setValueAtTime(0.0001, t0)
        g.gain.exponentialRampToValueAtTime(amp, t0 + 0.006)
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
        osc.connect(g)
        g.connect(ctx.destination)
        osc.start(t0)
        osc.stop(t0 + dur + 0.02)
      }
      if (ctx.state === 'suspended') void ctx.resume()
      window.setTimeout(() => {
        void ctx.close().catch(() => {})
      }, 1200)
    } catch {
      /* audio no disponible */
    }
  }

  function disparar() {
    if (disparada) return
    disparada = true
    if (deps.isReducedMotion()) return
    swingT = 0
    if (!silenciada) {
      sonadas++
      ding()
    }
  }

  const onGesto = (e: Event) => {
    if (e.target instanceof Node && btn.contains(e.target)) return
    gesto = true
    disparar()
  }
  window.addEventListener('pointerdown', onGesto, true)
  window.addEventListener('keydown', onGesto, true)

  function alEntrar() {
    if (disparada) return
    if (gesto) disparar()
    else pendienteEntrada = true
  }

  let modoPrevio = ''
  function updateCampanita(dt: number, mode: string) {
    // Cruce de puerta detectado por cambio de modo (además del hook alEntrar).
    if (modoPrevio === 'exterior' && mode === 'moving') alEntrar()
    modoPrevio = mode
    if (pendienteEntrada && gesto && !disparada) {
      pendienteEntrada = false
      disparar()
    }
    if (!campanita) return
    if (swingT >= 0) {
      swingT += dt
      if (swingT >= 1.5 || deps.isReducedMotion()) {
        swingT = -1
        campanita.rotation.x = rotBaseX
        campanita.rotation.z = rotBaseZ
      } else {
        const env = Math.exp(-swingT * 2.6)
        campanita.rotation.x = rotBaseX + Math.sin(swingT * 17) * 0.32 * env
        campanita.rotation.z = rotBaseZ + Math.sin(swingT * 13 + 0.6) * 0.08 * env
      }
    }
  }

  return {
    antesLuces,
    update(dtRaw, sec, mode) {
      const dt = Math.min(Math.max(dtRaw, 0.001), 0.05)
      updateClientes(sec, dt)
      updateArbol(sec)
      updateCampanita(dt, mode)
      aplicarNoche(mode)
    },
    alEntrar,
    getCampanitaEstado: () => ({ sonadas, silenciada, balanceando: swingT >= 0 }),
    getClientesEstado: () =>
      clientes.map((c) => ({ id: c.ref.id, fase: c.fase, x: c.ref.group.position.x, z: c.ref.group.position.z })),
    dispose() {
      antesLuces()
      window.removeEventListener('pointerdown', onGesto, true)
      window.removeEventListener('keydown', onGesto, true)
      btn.remove()
      if (campanita) {
        campanita.rotation.x = rotBaseX
        campanita.rotation.z = rotBaseZ
      }
    },
  }
}
