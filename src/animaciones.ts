import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const EASE = 'power3.out'
const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches
let headerListo = false
let ultimaAnimada = ''

/** Mata todos los ScrollTrigger y deja todo visible (se llama antes de cada repintado). */
export function limpiarAnimaciones() {
  ScrollTrigger.getAll().forEach((t) => t.kill())
}

function sombraHeader() {
  if (headerListo) return
  headerListo = true
  const f = () => document.body.classList.toggle('scrolled', window.scrollY > 8)
  window.addEventListener('scroll', f, { passive: true })
  f()
}

function mostrar(els: Element[]) {
  if (!els.length) return
  gsap.set(els, { clearProps: 'opacity,transform,visibility' })
  els.forEach((e) => e.classList.remove('gs-anim'))
}

/**
 * Animaciones premium con GSAP + ScrollTrigger. Solo anima cuando cambia la ruta (o en la primera carga);
 * los repintados por datos/carrito dejan todo visible sin parpadeo.
 */
export function iniciarAnimaciones(main: HTMLElement, ruta: string) {
  sombraHeader()
  // Las secciones animadas de la portada se arman en cada repintado (pintar() mata todos los ScrollTrigger antes).
  iniciarHeroCine(main)
  iniciarGaleriaHorizontal(main)
  iniciarTarjetasApiladas(main)
  if (reducido()) return
  const nueva = ruta !== ultimaAnimada
  ultimaAnimada = ruta
  if (!nueva) return
  try {
    // Transición cinematográfica entre vistas.
    gsap.fromTo(main, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, ease: EASE, clearProps: 'opacity,transform', onComplete: () => ScrollTrigger.refresh() })

    // Portada: Ken Burns al cargar y parallax suave al scrollear (la foto termina completa y nítida).
    const hero = main.querySelector<HTMLElement>('.hero')
    const foto = hero?.querySelector<HTMLElement>('.slide-portada')
    if (hero && foto) {
      gsap.fromTo(foto, { scale: 1.07 }, { scale: 1, duration: 2.8, ease: 'power2.out' })
      gsap.to(foto, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 } })
      const txt = hero.querySelector<HTMLElement>('.slide-texto')
      if (txt) gsap.to(txt, { y: -22, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 } })
    }

    // Secciones: entrada escalonada al llegar al viewport.
    const secciones = [...main.querySelectorAll<HTMLElement>('.seccion, .banda-service')].filter((s) => !s.closest('.ficha, .checkout, .gh, .ta') && !s.classList.contains('rs-aparecer') && !s.closest('.rs-aparecer'))
    const tarjetas = [...main.querySelectorAll<HTMLElement>('.card, .resena, .taller-card, .cat-card, .paso, .conf, .atajo, .badge-google')].filter((c) => !c.classList.contains('rs-carta'))
    const esconder = (els: HTMLElement[], y: number) => {
      // GSAP avisa "target not found" si recibe un array vacío (p. ej. /productos sin .seccion).
      if (!els.length) return
      els.forEach((e) => e.classList.add('gs-anim'))
      gsap.set(els, { opacity: 0, y })
    }
    esconder(secciones, 34)
    esconder(tarjetas, 26)
    secciones.forEach((s) =>
      ScrollTrigger.create({
        trigger: s,
        start: 'top 90%',
        once: true,
        onEnter: () => gsap.to(s, { opacity: 1, y: 0, duration: 0.8, ease: EASE, onComplete: () => mostrar([s]) }),
      }),
    )
    if (tarjetas.length) ScrollTrigger.batch(tarjetas, {
      start: 'top 94%',
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.7, ease: EASE, stagger: 0.09, overwrite: true, onComplete: () => mostrar(els as Element[]) }),
    })

    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true })
    setTimeout(() => ScrollTrigger.refresh(), 900)
  } catch {
    limpiarAnimaciones()
    mostrar([...main.querySelectorAll('.gs-anim')])
  }
}

/* ───────── Portada con video (estilo Cowboy) ───────── */

function iniciarHeroCine(main: HTMLElement) {
  const hero = main.querySelector<HTMLElement>('.hero-cine')
  if (!hero) return
  const video = hero.querySelector<HTMLVideoElement>('video.hc-fondo')
  const boton = hero.querySelector<HTMLButtonElement>('.hc-pausa')
  if (video) {
    video.muted = true
    const sync = () => {
      if (!boton) return
      const pausado = video.paused
      boton.setAttribute('aria-label', pausado ? 'Reproducir video de portada' : 'Pausar video de portada')
      boton.setAttribute('aria-pressed', String(pausado))
      boton.dataset.estado = pausado ? 'pausado' : 'play'
    }
    video.addEventListener('play', sync)
    video.addEventListener('pause', sync)
    // Si el video no carga, queda la foto (póster) de fondo: nunca una caja negra.
    video.addEventListener('error', () => hero.classList.add('hc-sin-video'), { once: true })
    if (reducido()) video.pause()
    else void video.play().catch(() => sync())
    boton?.addEventListener('click', () => {
      if (video.paused) void video.play().catch(() => {})
      else video.pause()
    })
    sync()
  }
  if (reducido()) return
  try {
    const fondo = hero.querySelector<HTMLElement>('.hc-fondo')
    const items = [...hero.querySelectorAll<HTMLElement>('.hc-anim')]
    if (fondo) {
      gsap.fromTo(fondo, { scale: 1.12 }, { scale: 1.02, duration: 3.2, ease: 'power2.out' })
      gsap.to(fondo, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 } })
    }
    if (items.length) gsap.fromTo(items, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.9, ease: EASE, stagger: 0.12, delay: 0.15, clearProps: 'opacity,transform' })
    const contenido = hero.querySelector<HTMLElement>('.hc-contenido')
    if (contenido) gsap.to(contenido, { y: -40, opacity: 0.35, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 } })
  } catch {
    hero.querySelectorAll<HTMLElement>('.hc-anim').forEach((n) => gsap.set(n, { clearProps: 'all' }))
  }
}

/** Alto de la cabecera fija (sticky): las secciones fijadas arrancan debajo de ella. */
function altoCabecera(): number {
  const cab = document.querySelector<HTMLElement>('.cabecera')
  if (!cab || getComputedStyle(cab).position !== 'sticky') return 0
  // Un sticky solo se queda pegado dentro de su contenedor: si el contenedor termina con la cabecera, no acompaña el scroll.
  const padre = cab.parentElement?.getBoundingClientRect()
  const r = cab.getBoundingClientRect()
  if (!padre || padre.bottom - r.bottom < 120) return 0
  return Math.max(0, Math.round(r.height))
}

/* ───────── Galería horizontal cinematográfica (GSAP + ScrollTrigger, pin + scrub) ───────── */

function iniciarGaleriaHorizontal(main: HTMLElement) {
  const sec = main.querySelector<HTMLElement>('.gh')
  const pista = sec?.querySelector<HTMLElement>('.gh-pista')
  if (!sec || !pista) return
  // Por defecto es un carrusel nativo con scroll-snap: funciona sin JS, con «reducir movimiento» o si falla GSAP.
  sec.classList.remove('gh--pin')
  if (reducido() || !('IntersectionObserver' in window)) return
  try {
    sec.classList.add('gh--pin')
    const top = altoCabecera()
    sec.style.setProperty('--gh-top', top + 'px')
    const ventana = sec.querySelector<HTMLElement>('.gh-ventana') ?? sec
    const distancia = () => Math.max(0, pista.scrollWidth - ventana.clientWidth)
    if (distancia() < 40) {
      sec.classList.remove('gh--pin')
      return
    }
    const barra = sec.querySelector<HTMLElement>('.gh-progreso i')
    const tween = gsap.to(pista, {
      x: () => -distancia(),
      ease: 'none',
      scrollTrigger: {
        trigger: sec,
        start: () => 'top ' + altoCabecera() + 'px',
        end: () => '+=' + distancia(),
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (st) => {
          if (barra) barra.style.transform = 'scaleX(' + st.progress.toFixed(3) + ')'
        },
      },
    })
    // Leve parallax de cada foto dentro de su tarjeta mientras la franja se desliza.
    pista.querySelectorAll<HTMLElement>('.gh-foto img').forEach((img) => {
      gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img.closest('.gh-item') as HTMLElement, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } })
    })
    sec.querySelectorAll('img').forEach((img) => {
      if (!img.complete) img.addEventListener('load', () => ScrollTrigger.refresh(), { once: true })
    })
  } catch {
    ScrollTrigger.getAll().filter((t) => t.trigger === sec).forEach((t) => t.kill())
    gsap.set(pista, { clearProps: 'transform' })
    sec.classList.remove('gh--pin')
  }
}

/* ───────── Tarjetas apiladas ───────── */

export function soportaScrollTimeline(): boolean {
  return typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timeline: view()')
}

/**
 * Con soporte de animation-timeline (Chrome/Edge) lo hace todo el CSS.
 * En Safari y Firefox: las tarjetas siguen siendo sticky y GSAP achica y oscurece la de atrás al pasar la siguiente.
 */
function iniciarTarjetasApiladas(main: HTMLElement) {
  const sec = main.querySelector<HTMLElement>('.ta')
  if (!sec) return
  sec.style.setProperty('--ta-top', altoCabecera() + 16 + 'px')
  const nativo = soportaScrollTimeline()
  sec.classList.toggle('ta--css', nativo)
  if (nativo || reducido()) return
  try {
    const tarjetas = [...sec.querySelectorAll<HTMLElement>('.ta-card')]
    const n = tarjetas.length
    tarjetas.forEach((card, i) => {
      const siguiente = tarjetas[i + 1]
      const cuerpo = card.querySelector<HTMLElement>('.ta-cuerpo')
      if (!siguiente || !cuerpo) return
      const top = parseFloat(getComputedStyle(siguiente).top) || 80
      gsap.to(cuerpo, {
        scale: 1 - 0.04 * (n - 1 - i),
        filter: 'brightness(0.72)',
        ease: 'none',
        scrollTrigger: { trigger: siguiente, start: 'top bottom-=10%', end: 'top ' + top + 'px', scrub: true },
      })
    })
  } catch {
    sec.querySelectorAll<HTMLElement>('.ta-cuerpo').forEach((c) => gsap.set(c, { clearProps: 'all' }))
  }
}
