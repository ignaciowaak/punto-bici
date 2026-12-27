/**
 * Controlador de scroll en 3 capas para la portada de Punto Bici.
 *
 * Capa 1: Transiciones continuas de fondo (#ECECEC → #0D0D0D → gradiente rojo #D00A0A → #7C0505).
 * Capa 2: Contenido real de la tienda desplazándose detrás de las cadenas (100% cliqueable).
 * Capa 3: Motor WebGL PBR 3D (./escena-3d-webgl.ts) importado de forma asíncrona solo en portada.
 */
import type { ControladorEscena3D } from './escena-3d-webgl.ts'

const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smoothstep = (e0: number, e1: number, x: number) => {
  const diff = e1 - e0
  const t = Math.abs(diff) < 0.0001 ? (x >= e1 ? 1 : 0) : clamp((x - e0) / diff)
  return t * t * (3 - 2 * t)
}

let rielEl: HTMLElement | null = null
let canvasEl: HTMLCanvasElement | null = null
let limpiarAnterior: (() => void) | null = null

function asegurarCapaFija(enPortada: boolean): { barra: HTMLElement | null; canvas: HTMLCanvasElement | null } {
  if (!enPortada || sinMovimiento()) {
    rielEl?.remove()
    rielEl = null
    canvasEl?.remove()
    canvasEl = null
    return { barra: null, canvas: null }
  }
  if (!rielEl || !rielEl.isConnected) {
    rielEl?.remove()
    rielEl = document.createElement('div')
    rielEl.className = 'rs-riel'
    rielEl.setAttribute('aria-hidden', 'true')
    document.body.append(rielEl)
  }
  if (!canvasEl || !canvasEl.isConnected) {
    canvasEl?.remove()
    canvasEl = document.createElement('canvas')
    canvasEl.className = 'rs-escena-fija'
    canvasEl.setAttribute('aria-hidden', 'true')
    document.body.append(canvasEl)
  }
  return { barra: rielEl, canvas: canvasEl }
}

/** Interpola RGB entre gris estudio (#ECECEC) → negro carbón (#0D0D0D) → rojo Punto Bici (#D00A0A) */
function colorFondo(darkMix: number, redMix: number): string {
  let r = lerp(236, 13, darkMix)
  let g = lerp(236, 13, darkMix)
  let b = lerp(236, 13, darkMix)

  r = lerp(r, 208, redMix)
  g = lerp(g, 10, redMix)
  b = lerp(b, 10, redMix)

  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`
}

export function iniciarAnimacionScroll(main: HTMLElement) {
  limpiarAnterior?.()
  limpiarAnterior = null

  const ruedaSec = main.querySelector<HTMLElement>('.rueda-scroll')
  const enPortada = Boolean(ruedaSec)
  const { barra, canvas } = asegurarCapaFija(enPortada)

  if (!enPortada || sinMovimiento() || !canvas || !ruedaSec) {
    main.classList.remove('rs-activo')
    return
  }

  main.classList.add('rs-activo')

  const cabecera = document.querySelector<HTMLElement>('.cabecera')
  const footerEl = document.querySelector<HTMLElement>('footer.footer')
  const zonaRojaInicio = main.querySelector<HTMLElement>('.rs-zona-roja')
  const titulos = [...main.querySelectorAll<HTMLElement>('.rs-titulo')]

  let vw = window.innerWidth
  let vh = Math.max(1, window.innerHeight)
  let escena3D: ControladorEscena3D | null = null
  let vivo = true
  let rafId = 0
  let ultimoScrollY = window.scrollY
  let velScroll = 0

  const redimensionar = () => {
    vw = window.innerWidth
    vh = Math.max(1, window.innerHeight)
    escena3D?.resize(vw, vh)
  }

  // Carga asíncrona del motor WebGL PBR (Three.js queda en su propio chunk code-split)
  import('./escena-3d-webgl.ts')
    .then(({ crearEscena3D }) => {
      if (!vivo || !canvas.isConnected) return
      const ctrl = crearEscena3D(canvas)
      if (!ctrl) {
        // Fallback silencioso si el dispositivo no soporta WebGL
        canvas.remove()
        return
      }
      escena3D = ctrl
      escena3D.resize(vw, vh)
    })
    .catch(() => {
      // Nunca romper la tienda si falla la carga del chunk 3D
      canvas.remove()
    })

  const loop = (now: number) => {
    if (!vivo) return
    rafId = requestAnimationFrame(loop)
    if (document.hidden) return

    const tSec = now * 0.001
    const sy = window.scrollY
    const rawVel = sy - ultimoScrollY
    ultimoScrollY = sy
    velScroll = lerp(velScroll, clamp(rawVel, -45, 45), 0.16)

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh)
    const avance = clamp(sy / maxScroll)

    // ── Lecturas de geometría ──
    const cabRect = cabecera ? cabecera.getBoundingClientRect() : null
    const cabBottom = cabRect && cabRect.bottom > 0 && cabRect.top <= 4 ? Math.round(cabRect.bottom) : 0
    const rRect = ruedaSec.getBoundingClientRect()
    const redRect = zonaRojaInicio ? zonaRojaInicio.getBoundingClientRect() : null
    const footRect = footerEl ? footerEl.getBoundingClientRect() : null

    const rSpan = Math.max(1, rRect.height - vh)
    const pRueda = clamp(-rRect.top / rSpan)
    const entradaEscena = smoothstep(vh * 0.92, vh * 0.15, rRect.top)

    const darkMix = smoothstep(0.66, 0.96, pRueda)
    const redMix = redRect ? smoothstep(vh * 0.86, vh * 0.24, redRect.top) : 0
    const footRelease = footRect ? smoothstep(vh * 1.02, vh * 0.22, footRect.top) : 0

    // ── Escrituras DOM mínimas ──
    if (barra) {
      barra.style.setProperty('--rs-avance', avance.toFixed(4))
      barra.style.setProperty('--rs-riel-top', cabBottom + 'px')
    }
    ruedaSec.style.setProperty('--rs-p', pRueda.toFixed(4))
    ruedaSec.style.setProperty('--rs-oscuro', darkMix.toFixed(3))
    main.style.setProperty('--rs-bg', colorFondo(darkMix, redMix))
    main.style.setProperty('--rs-rojo-op', redMix.toFixed(3))

    for (let i = 0; i < titulos.length; i++) {
      const top = titulos[i].getBoundingClientRect().top
      const sp = clamp((vh * 0.98 - top) / (vh * 0.36))
      titulos[i].style.setProperty('--sp', sp.toFixed(2))
    }

    // ── Render WebGL PBR 3D ──
    escena3D?.render({
      tSec,
      pRueda,
      entradaEscena,
      darkMix,
      redMix,
      footRelease,
      velScroll,
      esMovil: vw < 768,
    })
  }

  window.addEventListener('resize', redimensionar, { passive: true })
  rafId = requestAnimationFrame(loop)

  limpiarAnterior = () => {
    vivo = false
    cancelAnimationFrame(rafId)
    window.removeEventListener('resize', redimensionar)
    escena3D?.dispose()
    escena3D = null
  }
}

const RUEDA_SVG = `<svg class="rueda-scroll__rueda" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
  <circle cx="100" cy="100" r="84" fill="none" stroke="#141414" stroke-width="14"/>
  <circle cx="100" cy="100" r="72" fill="none" stroke="#D00A0A" stroke-width="3"/>
  <circle cx="100" cy="100" r="14" fill="#141414"/>
  <circle cx="100" cy="100" r="7" fill="#D00A0A"/>
</svg>`

/**
 * Escenario sticky de la portada: fondo claro con tipografía gigante de contorno
 * pasando detrás del ensamble WebGL 3D.
 */
export function seccionRuedaScroll(): HTMLElement {
  const sec = document.createElement('section')
  sec.className = 'rueda-scroll'
  sec.setAttribute('aria-label', 'Punto Bici — Repuestos, accesorios y taller')

  const escena = document.createElement('div')
  escena.className = 'rueda-scroll__escena'

  const fondo = document.createElement('div')
  fondo.className = 'rueda-scroll__fondo'

  const marca = document.createElement('div')
  marca.className = 'rueda-scroll__marca'
  marca.setAttribute('aria-hidden', 'true')
  const l1 = document.createElement('span')
  l1.className = 'rueda-scroll__outline'
  l1.textContent = 'PUNTO'
  const l2 = document.createElement('span')
  l2.className = 'rueda-scroll__outline rueda-scroll__outline--rojo'
  l2.textContent = 'BICI'
  const sub = document.createElement('span')
  sub.className = 'rueda-scroll__sub'
  sub.textContent = 'Repuestos · Accesorios · Taller'
  marca.append(l1, l2, sub)

  const caja = document.createElement('div')
  caja.innerHTML = RUEDA_SVG
  const frases = document.createElement('div')
  frases.className = 'rueda-scroll__frases'
  const p = document.createElement('p')
  p.textContent = 'Rodá con Punto Bici · Repuestos, accesorios y taller'
  frases.append(p)

  escena.append(fondo, marca, caja.firstElementChild as SVGElement, frases)
  sec.append(escena)
  return sec
}

/**
 * Clasifica las secciones de la portada en las 3 zonas cromáticas (clara, oscura #0D0D0D,
 * roja #D00A0A) y marca los títulos para la coreografía de scroll.
 */
export function marcarAparicion(main: HTMLElement) {
  let fase: 'clara' | 'oscura' | 'roja' = 'clara'

  const asignarZona = (el: HTMLElement) => {
    el.classList.remove('rs-zona-clara', 'rs-zona-oscura', 'rs-zona-roja')
    if (fase === 'clara') el.classList.add('rs-zona-clara')
    else if (fase === 'oscura') el.classList.add('rs-zona-oscura')
    else el.classList.add('rs-zona-roja')
    el.querySelectorAll<HTMLElement>('.titulo').forEach((t) => t.classList.add('rs-titulo'))
  }

  for (const child of [...main.children] as HTMLElement[]) {
    if (child.classList.contains('hero-cine') || child.classList.contains('hero')) {
      continue
    }
    if (child.classList.contains('rueda-scroll')) {
      fase = 'oscura'
      continue
    }
    if (child.classList.contains('contenedor')) {
      for (const sec of [...child.children] as HTMLElement[]) {
        if (sec.id === 'taller' || sec.id === 'resenas') fase = 'roja'
        asignarZona(sec)
      }
      continue
    }
    if (child.classList.contains('gh') || child.classList.contains('ta')) {
      fase = 'roja'
    }
    asignarZona(child)
  }
}
