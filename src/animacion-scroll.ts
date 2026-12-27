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
let limpiarAnterior: (() => void) | null = null
let modulo3DPromise: Promise<typeof import('./escena-3d-webgl.ts')> | null = null

function cargarModulo3D() {
  if (!modulo3DPromise) {
    modulo3DPromise = import('./escena-3d-webgl.ts').catch((err) => {
      modulo3DPromise = null
      throw err
    })
  }
  return modulo3DPromise
}

function asegurarRiel(enPortada: boolean): HTMLElement | null {
  if (!enPortada || sinMovimiento()) {
    rielEl?.remove()
    rielEl = null
    return null
  }
  if (!rielEl || !rielEl.isConnected) {
    rielEl?.remove()
    rielEl = document.createElement('div')
    rielEl.className = 'rs-riel'
    rielEl.setAttribute('aria-hidden', 'true')
    document.body.append(rielEl)
  }
  return rielEl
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
  const barra = asegurarRiel(enPortada)

  if (!enPortada || sinMovimiento() || !ruedaSec) {
    main.classList.remove('rs-activo')
    main.classList.remove('rs-webgl-ok')
    main.style.removeProperty('--rs-bg')
    main.style.removeProperty('--rs-rojo-op')
    return
  }

  main.classList.add('rs-activo')

  // Canvas WebGL dedicado por ciclo de vida (evita conflictos de contexto al re-renderizar catálogo)
  const canvas = document.createElement('canvas')
  canvas.className = 'rs-escena-fija'
  canvas.setAttribute('aria-hidden', 'true')
  main.prepend(canvas) // dentro de main: el stacking context de main (overflow-x: clip) atrapaba el z-index 10 del contenido y el canvas (z 5, hijo de body) se pintaba encima de títulos y cards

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
  // Tops de los títulos leídos en la fase de lectura (reutilizado, sin asignar por frame)
  const topsTitulos: number[] = new Array(titulos.length).fill(0)

  // El SVG plano solo se oculta cuando WebGL está realmente activo (.rs-webgl-ok)
  const alPerderContexto = () => main.classList.remove('rs-webgl-ok')
  const alRestaurarContexto = () => {
    if (vivo && escena3D) main.classList.add('rs-webgl-ok')
  }
  canvas.addEventListener('webglcontextlost', alPerderContexto)
  canvas.addEventListener('webglcontextrestored', alRestaurarContexto)

  const redimensionar = () => {
    vw = window.innerWidth
    vh = Math.max(1, window.innerHeight)
    escena3D?.resize(vw, vh)
  }

  // Carga asíncrona y cacheada del motor WebGL PBR (Three.js en su propio chunk code-split),
  // diferida hasta que la sección de la rueda esté a ~400px del viewport.
  let observerCarga3D: IntersectionObserver | null = null
  const iniciarCarga3D = () => {
    if (!vivo) return
    cargarModulo3D()
    .then(({ crearEscena3D }) => {
      if (!vivo || !canvas.isConnected) return
      const ctrl = crearEscena3D(canvas)
      if (!ctrl) {
        canvas.remove()
        main.classList.remove('rs-webgl-ok')
        return
      }
      escena3D = ctrl
      escena3D.resize(vw, vh)
      main.classList.add('rs-webgl-ok')
    })
    .catch(() => {
      if (!vivo) return
      canvas.remove()
      main.classList.remove('rs-webgl-ok')
    })
  }

  if (typeof IntersectionObserver === 'undefined') {
    iniciarCarga3D()
  } else {
    observerCarga3D = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        observerCarga3D?.disconnect()
        observerCarga3D = null
        iniciarCarga3D()
      },
      { rootMargin: '400px 0px' },
    )
    observerCarga3D.observe(ruedaSec)
  }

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
    for (let i = 0; i < titulos.length; i++) {
      topsTitulos[i] = titulos[i].getBoundingClientRect().top
    }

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
      const top = topsTitulos[i]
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
    observerCarga3D?.disconnect()
    observerCarga3D = null
    cancelAnimationFrame(rafId)
    window.removeEventListener('resize', redimensionar)
    canvas.removeEventListener('webglcontextlost', alPerderContexto)
    canvas.removeEventListener('webglcontextrestored', alRestaurarContexto)
    escena3D?.dispose()
    escena3D = null
    canvas.remove()
    main.classList.remove('rs-webgl-ok')
    main.style.removeProperty('--rs-bg')
    main.style.removeProperty('--rs-rojo-op')
  }
}

const RUEDA_SVG = `<svg class="rueda-scroll__rueda" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
  <circle cx="100" cy="100" r="84" fill="none" stroke="#141414" stroke-width="14"/>
  <circle cx="100" cy="100" r="72" fill="none" stroke="#D00A0A" stroke-width="3"/>
  <circle cx="100" cy="100" r="14" fill="#141414"/>
  <circle cx="100" cy="100" r="7" fill="#D00A0A"/>
</svg>`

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
