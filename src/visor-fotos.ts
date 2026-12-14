/**
 * Visor de fotos a pantalla completa (lightbox). Estilos en src/visor-fotos.css. Sin librerías.
 * Un solo visor para toda la app: abrirVisor(fotos, inicio) lo abre y activarVisor(img, …) engancha una foto.
 * Cierra con la X, Esc o un toque al fondo; con varias fotos: flechas, teclas ← →, deslizar y contador «2/4».
 * Bloquea el scroll del fondo, enfoca el visor y devuelve el foco al cerrar. Con prefers-reduced-motion no anima.
 */
export type FotoVisor = { src: string; alt?: string }

const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const SVG = (d: string) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const ICONO_X = SVG('<path d="M6 6l12 12M18 6L6 18"/>')
const ICONO_ANT = SVG('<path d="M15 5l-7 7 7 7"/>')
const ICONO_SIG = SVG('<path d="M9 5l7 7-7 7"/>')

let abierto: { cerrar: () => void } | null = null

export function abrirVisor(fotos: FotoVisor[], inicio = 0): void {
  const lista = fotos.filter((f) => f.src)
  if (!lista.length) return
  abierto?.cerrar()
  const varias = lista.length > 1
  const previo = document.activeElement as HTMLElement | null
  let i = Math.min(Math.max(0, inicio), lista.length - 1)

  const raiz = document.createElement('div')
  raiz.className = 'visor'
  raiz.setAttribute('role', 'dialog')
  raiz.setAttribute('aria-modal', 'true')
  raiz.setAttribute('aria-label', 'Visor de fotos')
  raiz.innerHTML =
    '<div class="visor__escena"><img class="visor__img" alt="" draggable="false"></div>' +
    `<button type="button" class="visor__btn visor__cerrar" aria-label="Cerrar">${ICONO_X}</button>` +
    (varias
      ? `<button type="button" class="visor__btn visor__flecha visor__flecha--ant" aria-label="Foto anterior">${ICONO_ANT}</button>` +
        `<button type="button" class="visor__btn visor__flecha visor__flecha--sig" aria-label="Foto siguiente">${ICONO_SIG}</button>` +
        '<div class="visor__contador" aria-live="polite"></div>'
      : '')
  const escena = raiz.querySelector<HTMLElement>('.visor__escena')!
  const img = raiz.querySelector<HTMLImageElement>('.visor__img')!
  const contador = raiz.querySelector<HTMLElement>('.visor__contador')
  const botones = [...raiz.querySelectorAll<HTMLButtonElement>('button')]

  const mostrar = (n: number, dir = 0) => {
    i = (n + lista.length) % lista.length
    const f = lista[i]
    img.alt = f.alt || 'Foto ' + (i + 1) + ' de ' + lista.length
    img.style.transform = ''
    img.classList.remove('visor__img--der', 'visor__img--izq')
    if (dir && !sinMovimiento()) {
      void img.offsetWidth
      img.classList.add(dir > 0 ? 'visor__img--der' : 'visor__img--izq')
    }
    img.src = f.src
    if (contador) contador.textContent = i + 1 + '/' + lista.length
    // Precarga las vecinas para que el cambio sea instantáneo.
    if (varias) for (const k of [i - 1, i + 1]) new Image().src = lista[(k + lista.length) % lista.length].src
  }

  // Bloqueo del scroll del fondo (sin saltos de ancho por la barra).
  const html = document.documentElement
  const barra = innerWidth - html.clientWidth
  html.style.setProperty('--visor-barra', barra + 'px')
  html.classList.add('visor-abierto')

  let cerrando = false
  const cerrar = () => {
    if (cerrando) return
    cerrando = true
    abierto = null
    document.removeEventListener('keydown', alTecla, true)
    const fin = () => {
      raiz.remove()
      html.classList.remove('visor-abierto')
      html.style.removeProperty('--visor-barra')
      if (previo && document.contains(previo)) previo.focus({ preventScroll: true })
    }
    if (sinMovimiento()) return fin()
    raiz.classList.remove('visor--visible')
    setTimeout(fin, 220)
  }
  abierto = { cerrar }

  function alTecla(ev: KeyboardEvent) {
    if (ev.key === 'Escape') cerrar()
    else if (varias && ev.key === 'ArrowLeft') mostrar(i - 1, -1)
    else if (varias && ev.key === 'ArrowRight') mostrar(i + 1, 1)
    else if (ev.key === 'Tab') {
      // El foco se queda dentro del visor.
      const pos = botones.indexOf(document.activeElement as HTMLButtonElement)
      const sig = ev.shiftKey ? (pos <= 0 ? botones.length - 1 : pos - 1) : pos === botones.length - 1 ? 0 : pos + 1
      botones[sig].focus()
    } else return
    ev.preventDefault()
    ev.stopPropagation()
  }
  document.addEventListener('keydown', alTecla, true)

  raiz.querySelector('.visor__cerrar')!.addEventListener('click', cerrar)
  raiz.querySelector('.visor__flecha--ant')?.addEventListener('click', () => mostrar(i - 1, -1))
  raiz.querySelector('.visor__flecha--sig')?.addEventListener('click', () => mostrar(i + 1, 1))
  // Toque al fondo (no a la foto ni a los botones) cierra.
  raiz.addEventListener('click', (ev) => {
    if (ev.target === raiz || ev.target === escena) cerrar()
  })

  // Deslizar: la foto sigue al dedo y, si el gesto alcanza, pasa a la vecina.
  let x0 = 0
  let y0 = 0
  let dx = 0
  let arrastra = false
  escena.addEventListener('touchstart', (ev) => {
    if (ev.touches.length !== 1) return
    x0 = ev.touches[0].clientX
    y0 = ev.touches[0].clientY
    dx = 0
    arrastra = varias
    img.classList.add('visor__img--arrastra')
  }, { passive: true })
  escena.addEventListener('touchmove', (ev) => {
    if (!arrastra) return
    dx = ev.touches[0].clientX - x0
    if (Math.abs(dx) > Math.abs(ev.touches[0].clientY - y0)) img.style.transform = `translateX(${dx}px)`
  }, { passive: true })
  escena.addEventListener('touchend', (ev) => {
    img.classList.remove('visor__img--arrastra')
    if (!arrastra) return
    arrastra = false
    const dy = ev.changedTouches[0].clientY - y0
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) mostrar(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1)
    else img.style.transform = ''
  }, { passive: true })

  mostrar(i)
  document.body.append(raiz)
  void raiz.offsetWidth
  raiz.classList.add('visor--visible')
  raiz.querySelector<HTMLElement>('.visor__cerrar')!.focus({ preventScroll: true })
}

/**
 * Hace que tocar la foto abra el visor. Frena el clic (si la foto está dentro de un enlace, no navega).
 * @param fotos todas las fotos del producto y en cuál empezar
 */
export function activarVisor(img: HTMLElement, fotos: () => { lista: FotoVisor[]; inicio: number }) {
  img.classList.add('visor-ampliable')
  const abrir = (ev: Event) => {
    ev.preventDefault()
    ev.stopPropagation()
    const { lista, inicio } = fotos()
    abrirVisor(lista, inicio)
  }
  img.addEventListener('click', abrir)
  if (!img.closest('a, button')) {
    img.tabIndex = 0
    img.setAttribute('role', 'button')
    img.setAttribute('aria-label', 'Ampliar foto')
    img.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') abrir(ev)
    })
  }
}
