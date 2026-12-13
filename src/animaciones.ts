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
  gsap.set(els, { clearProps: 'opacity,transform,visibility' })
  els.forEach((e) => e.classList.remove('gs-anim'))
}

/**
 * Animaciones premium con GSAP + ScrollTrigger. Solo anima cuando cambia la ruta (o en la primera carga);
 * los repintados por datos/carrito dejan todo visible sin parpadeo.
 */
export function iniciarAnimaciones(main: HTMLElement, ruta: string) {
  sombraHeader()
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
    const secciones = [...main.querySelectorAll<HTMLElement>('.seccion, .banda-service')].filter((s) => !s.closest('.ficha, .checkout'))
    const tarjetas = [...main.querySelectorAll<HTMLElement>('.card, .resena, .taller-card, .cat-card, .paso, .conf, .atajo, .badge-google')]
    const esconder = (els: HTMLElement[], y: number) => {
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
    ScrollTrigger.batch(tarjetas, {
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
