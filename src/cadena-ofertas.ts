/**
 * Cadena de bici con las ofertas colgadas (home). Estilos en src/cadena-ofertas.css.
 * La cadena y los productos avanzan en horizontal según el scroll de la sección (CSS scroll-driven animations)
 * y, además, derivan despacio solos. Es un bucle infinito: la pista repite los productos hasta cubrir
 * el ancho más todo lo que se desplaza, así nunca se ve ni el principio ni el final.
 * Respaldo mínimo para Safari y Firefox: un listener de scroll con rAF que publica el avance en --cad-p.
 */
const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const soporteNativo = () => typeof CSS !== 'undefined' && !!CSS.supports?.('animation-timeline: view()')

const limitar = (n: number) => Math.min(1, Math.max(0, n))

/**
 * @param cantidad cuántas ofertas hay (sin repetir)
 * @param crear arma el producto colgado número i (la tienda decide foto, nombre y precio)
 * @returns la sección, o null si no hay ofertas
 */
export function seccionCadenaOfertas(cantidad: number, crear: (i: number) => HTMLElement): HTMLElement | null {
  if (cantidad < 1) return null
  const chico = innerWidth < 720
  const eslabon = chico ? 54 : 72
  const paso = eslabon * 3
  const recorrido = paso * 6
  const ciclo = cantidad * paso
  const total = Math.ceil((Math.max(innerWidth, screen.width || 0) + ciclo + recorrido) / paso) + 1

  const sec = document.createElement('section')
  sec.className = 'cadena-ofertas'
  sec.id = 'ofertas'
  sec.setAttribute('aria-labelledby', 'cadena-titulo')
  sec.style.cssText = `--cad-eslabon:${eslabon}px;--cad-hueco:${chico ? 12 : 20}px;--cad-recorrido:${recorrido}px;--cad-ciclo:${ciclo}px;--cad-deriva:${Math.round(ciclo / 18)}s`

  const cab = document.createElement('div')
  cab.className = 'cadena-ofertas__cab contenedor'
  cab.innerHTML = '<div><p class="cadena-ofertas__kicker">Rodá con Punto Bici</p><h2 class="titulo" id="cadena-titulo">Ofertas</h2></div><a class="btn btn-rojo" href="/ofertas">Ver todas</a>'

  const pista = document.createElement('ul')
  pista.className = 'cadena-ofertas__pista'
  pista.setAttribute('role', 'list')
  for (let i = 0; i < total; i++) {
    const li = document.createElement('li')
    li.className = 'cadena-ofertas__item'
    li.append(crear(i))
    if (i >= cantidad) {
      // Repeticiones para llenar el bucle: no se leen ni se enfocan dos veces.
      li.setAttribute('aria-hidden', 'true')
      li.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'))
    }
    pista.append(li)
  }
  const deriva = document.createElement('div')
  deriva.className = 'cadena-ofertas__deriva'
  deriva.append(pista)
  const riel = document.createElement('div')
  riel.className = 'cadena-ofertas__riel'
  riel.append(deriva)
  const escena = document.createElement('div')
  escena.className = 'cadena-ofertas__escena'
  escena.append(cab, riel)
  sec.append(escena)
  return sec
}

/** Respaldo sin animation-timeline: publica el avance 0 → 1 de la sección en --cad-p. */
export function iniciarCadenaOfertas(main: HTMLElement) {
  if (soporteNativo() || sinMovimiento()) return
  const sec = main.querySelector<HTMLElement>('.cadena-ofertas')
  if (!sec) return
  let pedido = 0
  const pintar = () => {
    pedido = 0
    const r = sec.getBoundingClientRect()
    sec.style.setProperty('--cad-p', limitar(-r.top / Math.max(1, r.height - innerHeight)).toFixed(4))
  }
  const alScroll = () => { if (!pedido) pedido = requestAnimationFrame(pintar) }
  addEventListener('scroll', alScroll, { passive: true })
  addEventListener('resize', alScroll, { passive: true })
  pintar()
}
