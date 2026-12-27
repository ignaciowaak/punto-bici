/**
 * Respaldo mínimo para las animaciones de scroll (src/animacion-scroll.css)
 * en navegadores sin CSS scroll-driven animations (Safari / Firefox).
 * Con soporte nativo o con «reducir movimiento» no hace nada.
 */
const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const soporteNativo = () => typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: view()')
const limitar = (n: number) => Math.min(1, Math.max(0, n))
/** Sube de 0 a 1 entre a y b, y vuelve a 0 entre c y d. */
const tramo = (p: number, a: number, b: number, c = 2, d = 3) => Math.min(limitar((p - a) / (b - a)), 1 - limitar((p - c) / (d - c)))

let riel: HTMLElement | null = null
let rielPedido = 0
function pintarRiel() {
  rielPedido = 0
  if (!riel) return
  const max = document.documentElement.scrollHeight - innerHeight
  riel.style.setProperty('--rs-avance', (max > 0 ? limitar(scrollY / max) : 0).toFixed(4))
}
const alScrollRiel = () => { if (!rielPedido) rielPedido = requestAnimationFrame(pintarRiel) }

/** Riel rojo de avance: solo en la portada. Con scroll-timeline nativo lo mueve el CSS. */
function actualizarRiel(enPortada: boolean) {
  if (!enPortada || sinMovimiento()) {
    riel?.remove()
    riel = null
    removeEventListener('scroll', alScrollRiel)
    return
  }
  if (!riel) {
    riel = document.createElement('div')
    riel.className = 'rs-riel'
    riel.setAttribute('aria-hidden', 'true')
    document.body.append(riel)
  }
  const nativo = typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: scroll()')
  if (nativo) return
  addEventListener('scroll', alScrollRiel, { passive: true })
  addEventListener('resize', alScrollRiel, { passive: true })
  pintarRiel()
}

export function iniciarAnimacionScroll(main: HTMLElement) {
  actualizarRiel(!!main.querySelector('.rueda-scroll'))
  if (soporteNativo() || sinMovimiento()) return
  const sec = main.querySelector<HTMLElement>('.rueda-scroll')
  if (sec) {
    let pedido = 0
    const pintar = () => {
      pedido = 0
      const r = sec.getBoundingClientRect()
      const p = limitar(-r.top / Math.max(1, r.height - innerHeight))
      const s = sec.style
      s.setProperty('--rs-p', p.toFixed(4))
      s.setProperty('--rs-fondo', limitar((p - 0.62) / 0.2).toFixed(3))
      s.setProperty('--rs-f1', (1 - limitar((p - 0.22) / 0.1)).toFixed(3))
      s.setProperty('--rs-f2', tramo(p, 0.3, 0.4, 0.58, 0.68).toFixed(3))
      s.setProperty('--rs-f3', limitar((p - 0.66) / 0.12).toFixed(3))
    }
    const alScroll = () => { if (!pedido) pedido = requestAnimationFrame(pintar) }
    addEventListener('scroll', alScroll, { passive: true })
    addEventListener('resize', alScroll, { passive: true })
    pintar()
  }
  const elementos = [...main.querySelectorAll<HTMLElement>('.rs-titulo, .rs-carta')]
  if (!elementos.length) return
  if (!('IntersectionObserver' in window)) { elementos.forEach((e) => e.classList.add('rs-visible')); return }
  const io = new IntersectionObserver((entradas) => {
    for (const e of entradas) if (e.isIntersecting) { e.target.classList.add('rs-visible'); io.unobserve(e.target) }
  }, { rootMargin: '0px 0px -8% 0px' })
  elementos.forEach((e) => io.observe(e))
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
  const textos: Array<Array<string | HTMLElement>> = [['Rodá con ', Object.assign(document.createElement('em'), { textContent: 'Punto Bici' })], ['Repuestos y accesorios'], ['Taller y service']]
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

/** Marca la portada: títulos con revelado por máscara y tarjetas con entrada escalonada. */
export function marcarAparicion(main: HTMLElement) {
  const secciones = [...main.querySelectorAll<HTMLElement>(':scope > .contenedor > .seccion, :scope > .contenedor > .seccion-ofertas, :scope > .gh, :scope > .ta')]
  for (const sec of secciones) {
    sec.classList.add('rs-aparecer')
    sec.querySelectorAll<HTMLElement>('.titulo').forEach((t) => t.classList.add('rs-titulo'))
    const cartas = [...sec.querySelectorAll<HTMLElement>('.cat-card, .card, .paso, .conf, .taller-card, .resena, .ta-card, .gh-item')]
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
