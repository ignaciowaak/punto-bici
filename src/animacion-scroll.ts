/**
 * Motor continuo de scroll a 60fps para la portada de Punto Bici.
 * Funciona idéntico en iOS Safari, Chrome y escritorio usando scroll pasivo + rAF
 * (sin depender de animation-timeline: view() ni de IntersectionObserver de un solo disparo).
 * Con «reducir movimiento» se desactiva y todo queda estático y visible.
 */
const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const soporteNativoRueda = () => typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: view()')
const limitar = (n: number) => (n <= 0 ? 0 : n >= 1 ? 1 : n)
const tramo = (p: number, a: number, b: number, c = 2, d = 3) =>
  Math.min(limitar((p - a) / (b - a)), 1 - limitar((p - c) / (d - c)))

let riel: HTMLElement | null = null
let limpiarAnterior: (() => void) | null = null

function asegurarRiel(enPortada: boolean): HTMLElement | null {
  if (!enPortada || sinMovimiento()) {
    riel?.remove()
    riel = null
    return null
  }
  if (!riel || !riel.isConnected) {
    riel?.remove()
    riel = document.createElement('div')
    riel.className = 'rs-riel'
    riel.setAttribute('aria-hidden', 'true')
    document.body.append(riel)
  }
  return riel
}

type NodoCarta = { el: HTMLElement; off: number; prev: string }
type NodoSimple = { el: HTMLElement; prev: string }
type NodoBanda = { el: HTMLElement; prevIn: string; prevOut: string }

export function iniciarAnimacionScroll(main: HTMLElement) {
  limpiarAnterior?.()
  limpiarAnterior = null

  const enPortada = Boolean(
    main.querySelector('.rueda-scroll') || main.querySelector('.rs-banda, .rs-titulo, .rs-carta'),
  )
  const barra = asegurarRiel(enPortada)

  if (!enPortada || sinMovimiento()) {
    main.classList.remove('rs-activo')
    return
  }

  main.classList.add('rs-activo')

  const rueda = !soporteNativoRueda() ? main.querySelector<HTMLElement>('.rueda-scroll') : null
  const cabecera = document.querySelector<HTMLElement>('.cabecera')

  const titulos: NodoSimple[] = [...main.querySelectorAll<HTMLElement>('.rs-titulo')].map((el) => ({
    el,
    prev: '',
  }))

  const cartas: NodoCarta[] = [...main.querySelectorAll<HTMLElement>('.rs-carta')].map((el) => {
    const idx = Number(el.style.getPropertyValue('--rs-i') || '0') || 0
    return { el, off: (idx % 4) * 0.06, prev: '' }
  })

  const bandas: NodoBanda[] = [
    ...main.querySelectorAll<HTMLElement>('.rs-banda:not(#taller):not(.ta):not(.gh):not(.rueda-scroll)'),
  ].map((el) => ({ el, prevIn: '', prevOut: '' }))

  const tallerCards: NodoSimple[] = [...main.querySelectorAll<HTMLElement>('#taller .taller-card')].map(
    (el, i) => {
      el.style.setProperty('--t-i', String(i))
      return { el, prev: '' }
    },
  )

  let rielPrevAvance = ''
  let rielPrevTop = ''
  let rafId = 0

  const pintar = () => {
    rafId = 0
    const vh = Math.max(1, window.innerHeight)
    const vw = window.innerWidth
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh)
    const avance = maxScroll > 0 ? limitar(window.scrollY / maxScroll) : 0

    // ── FASE DE LECTURA (sin escrituras intercaladas para evitar layout thrashing) ──
    const cabRect = cabecera ? cabecera.getBoundingClientRect() : null
    const cabBottom = cabRect && cabRect.bottom > 0 && cabRect.top <= 4 ? Math.round(cabRect.bottom) : 0
    const ruedaRect = rueda ? rueda.getBoundingClientRect() : null
    const tituloTops = titulos.map((t) => t.el.getBoundingClientRect().top)
    const cartaTops = cartas.map((c) => c.el.getBoundingClientRect().top)
    const bandaRects = bandas.map((b) => {
      const r = b.el.getBoundingClientRect()
      return { top: r.top, bottom: r.bottom }
    })
    const tallerTops = vw < 768 && tallerCards.length > 1 ? tallerCards.map((c) => c.el.getBoundingClientRect().top) : null

    // ── FASE DE ESCRITURA (solo si el valor cambió) ──
    if (barra) {
      const avStr = avance.toFixed(4)
      if (avStr !== rielPrevAvance) {
        rielPrevAvance = avStr
        barra.style.setProperty('--rs-avance', avStr)
      }
      const topStr = cabBottom + 'px'
      if (topStr !== rielPrevTop) {
        rielPrevTop = topStr
        barra.style.setProperty('--rs-riel-top', topStr)
      }
    }

    if (rueda && ruedaRect) {
      const p = limitar(-ruedaRect.top / Math.max(1, ruedaRect.height - vh))
      const s = rueda.style
      s.setProperty('--rs-p', p.toFixed(4))
      s.setProperty('--rs-fondo', limitar((p - 0.62) / 0.2).toFixed(3))
      s.setProperty('--rs-f1', (1 - limitar((p - 0.22) / 0.1)).toFixed(3))
      s.setProperty('--rs-f2', tramo(p, 0.3, 0.4, 0.58, 0.68).toFixed(3))
      s.setProperty('--rs-f3', limitar((p - 0.66) / 0.12).toFixed(3))
    }

    // Acto 1: Títulos editoriales cinéticos (vh * 1.02 → vh * 0.68: completos antes del centro)
    const tStart = vh * 1.02
    const tSpan = Math.max(1, vh * 0.34)
    for (let i = 0; i < titulos.length; i++) {
      const sp = limitar((tStart - tituloTops[i]) / tSpan).toFixed(3)
      if (sp !== titulos[i].prev) {
        titulos[i].prev = sp
        titulos[i].el.style.setProperty('--sp', sp)
      }
    }

    // Acto 2: Ola de tarjetas en perspectiva 3D (vh * 1.04 → vh * 0.56)
    const cStart = vh * 1.04
    const cSpan = Math.max(1, vh * 0.48)
    for (let i = 0; i < cartas.length; i++) {
      const raw = limitar((cStart - cartaTops[i]) / cSpan)
      const off = cartas[i].off
      const sp = limitar((raw - off) / (1 - off)).toFixed(3)
      if (sp !== cartas[i].prev) {
        cartas[i].prev = sp
        cartas[i].el.style.setProperty('--sp', sp)
      }
    }

    // Acto 3: Profundidad entre bandas (entrada y salida)
    const bInStart = vh * 1.02
    const bInSpan = Math.max(1, vh * 0.42)
    const bOutStart = vh * 0.42
    for (let i = 0; i < bandas.length; i++) {
      const { top, bottom } = bandaRects[i]
      const spIn = limitar((bInStart - top) / bInSpan).toFixed(3)
      const spOut = limitar((bOutStart - bottom) / Math.max(1, bOutStart)).toFixed(3)
      if (spIn !== bandas[i].prevIn) {
        bandas[i].prevIn = spIn
        bandas[i].el.style.setProperty('--sp-in', spIn)
      }
      if (spOut !== bandas[i].prevOut) {
        bandas[i].prevOut = spOut
        bandas[i].el.style.setProperty('--sp-out', spOut)
      }
    }

    // Acto 4: Apilado sticky dramático en Taller (móvil)
    if (tallerTops) {
      for (let i = 0; i < tallerCards.length - 1; i++) {
        const lockTop = cabBottom + 14 + (i + 1) * 18
        const nextTop = tallerTops[i + 1]
        const spStack = limitar((vh * 0.85 - nextTop) / Math.max(1, vh * 0.85 - (lockTop + 20))).toFixed(3)
        if (spStack !== tallerCards[i].prev) {
          tallerCards[i].prev = spStack
          tallerCards[i].el.style.setProperty('--sp-stack', spStack)
        }
      }
    } else if (tallerCards.length) {
      for (let i = 0; i < tallerCards.length; i++) {
        if (tallerCards[i].prev !== '0') {
          tallerCards[i].prev = '0'
          tallerCards[i].el.style.setProperty('--sp-stack', '0')
        }
      }
    }
  }

  const agendar = () => {
    if (!rafId) rafId = requestAnimationFrame(pintar)
  }

  window.addEventListener('scroll', agendar, { passive: true })
  window.addEventListener('resize', agendar, { passive: true })
  pintar()
  const timer = window.setTimeout(pintar, 180)

  limpiarAnterior = () => {
    window.removeEventListener('scroll', agendar)
    window.removeEventListener('resize', agendar)
    window.clearTimeout(timer)
    if (rafId) cancelAnimationFrame(rafId)
    rafId = 0
  }
}

const RUEDA_SVG = `<svg class="rueda-scroll__rueda" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
<circle cx="100" cy="100" r="95" fill="none" stroke="#0D0D0D" stroke-width="9"/>
<circle cx="100" cy="100" r="95" fill="none" stroke="#3A3A3A" stroke-width="1.5"/>
<circle cx="100" cy="100" r="89" fill="none" stroke="#D00A0A" stroke-width="2.5"/>
<path d="M110.3 103.8L186.0 100.0 M110.9 98.3L184.3 116.8 M108.1 107.4L179.5 132.9 M110.7 102.6L171.5 147.8 M104.6 110.0L160.8 160.8 M108.9 106.5L147.8 171.5 M100.5 111.0L132.9 179.5 M105.7 109.4L116.8 184.3 M96.2 110.3L100.0 186.0 M101.7 110.9L83.2 184.3 M92.6 108.1L67.1 179.5 M97.4 110.7L52.2 171.5 M90.0 104.6L39.2 160.8 M93.5 108.9L28.5 147.8 M89.0 100.5L20.5 132.9 M90.6 105.7L15.7 116.8 M89.7 96.2L14.0 100.0 M89.1 101.7L15.7 83.2 M91.9 92.6L20.5 67.1 M89.3 97.4L28.5 52.2 M95.4 90.0L39.2 39.2 M91.1 93.5L52.2 28.5 M99.5 89.0L67.1 20.5 M94.3 90.6L83.2 15.7 M103.8 89.7L100.0 14.0 M98.3 89.1L116.8 15.7 M107.4 91.9L132.9 20.5 M102.6 89.3L147.8 28.5 M110.0 95.4L160.8 39.2 M106.5 91.1L171.5 52.2 M111.0 99.5L179.5 67.1 M109.4 94.3L184.3 83.2" stroke="#C9C9C9" stroke-width="1.1" fill="none"/>
<circle cx="100" cy="100" r="12" fill="#D00A0A"/>
<circle cx="100" cy="100" r="5" fill="#0D0D0D"/>
<circle cx="100" cy="100" r="2" fill="#fff"/>
</svg>`

/** Sección de portada: rueda fija que gira en 3D con el scroll y tres frases que aparecen por etapas. */
export function seccionRuedaScroll(): HTMLElement {
  const sec = document.createElement('section')
  sec.className = 'rueda-scroll'
  sec.setAttribute('aria-label', 'Punto Bici')
  const escena = document.createElement('div')
  escena.className = 'rueda-scroll__escena'
  const fondo = document.createElement('div')
  fondo.className = 'rueda-scroll__fondo'
  fondo.setAttribute('aria-hidden', 'true')
  const caja = document.createElement('div')
  caja.innerHTML = RUEDA_SVG
  const frases = document.createElement('div')
  frases.className = 'rueda-scroll__frases'
  const textos: Array<Array<string | HTMLElement>> = [
    ['Rodá con ', Object.assign(document.createElement('em'), { textContent: 'Punto Bici' })],
    ['Repuestos y accesorios'],
    ['Taller y service'],
  ]
  textos.forEach((partes, i) => {
    const f = document.createElement('p')
    f.className = `rueda-scroll__frase rueda-scroll__frase--${i + 1}`
    f.append(...partes)
    frases.append(f)
  })
  escena.append(fondo, caja.firstElementChild as SVGElement, frases)
  sec.append(escena)
  return sec
}

/** Marca las secciones, títulos y tarjetas de la portada para la coreografía de 4 actos. */
export function marcarAparicion(main: HTMLElement) {
  const secciones = [
    ...main.querySelectorAll<HTMLElement>(
      ':scope > .contenedor > .seccion, :scope > .contenedor > .seccion-ofertas, :scope > .gh, :scope > .ta',
    ),
  ]
  for (const sec of secciones) {
    sec.classList.add('rs-aparecer', 'rs-banda')
    sec.querySelectorAll<HTMLElement>('.titulo').forEach((t) => t.classList.add('rs-titulo'))
    const cartas = [
      ...sec.querySelectorAll<HTMLElement>(
        '.cat-card, .card, .paso, .conf, .taller-card, .resena, .ta-card, .gh-item',
      ),
    ]
    cartas.forEach((c) => {
      c.classList.add('rs-carta')
      const i = c.parentElement ? [...c.parentElement.children].indexOf(c) : 0
      c.style.setProperty('--rs-i', String(Math.min(i, 5)))
    })
  }
  main.querySelectorAll<HTMLElement>(':scope > .contenedor > .atajos .atajo').forEach((a, i) => {
    a.classList.add('rs-carta')
    a.style.setProperty('--rs-i', String(Math.min(i, 5)))
  })
}
