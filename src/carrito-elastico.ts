import { animate } from 'motion'

const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** El botón del carrito visible en la cabecera (arriba a la derecha). */
function botonCarrito(): HTMLElement | null {
  const botones = [...document.querySelectorAll<HTMLElement>('.cabecera [data-carrito]')]
  return botones.find((b) => {
    const r = b.getBoundingClientRect()
    return r.width > 0 && r.height > 0
  }) ?? null
}

/** Rebote elástico del ícono y del contador del carrito. */
export function rebotarCarrito() {
  const btn = botonCarrito()
  if (!btn) return
  const badge = btn.querySelector<HTMLElement>('.contador')
  if (reducido()) {
    badge?.animate?.([{ opacity: 0.4 }, { opacity: 1 }], { duration: 250 })
    return
  }
  try {
    void animate(btn, { scale: [1, 1.28, 1] }, { duration: 0.55, ease: [0.34, 1.56, 0.64, 1] })
    if (badge) void animate(badge, { scale: [0.4, 1] }, { type: 'spring', stiffness: 520, damping: 12 })
  } catch {
    /* sin animación: el contador ya está actualizado */
  }
}

/**
 * Una miniatura del producto vuela en arco con resorte desde el botón (o la foto) hasta el carrito.
 * Con «reducir movimiento» solo se actualiza el contador.
 */
export function volarAlCarrito(origen: HTMLElement | null, imagen?: string | null) {
  const destino = botonCarrito()
  if (!origen || !destino || reducido()) {
    rebotarCarrito()
    return
  }
  const a = origen.getBoundingClientRect()
  const b = destino.getBoundingClientRect()
  if (!a.width || !b.width) {
    rebotarCarrito()
    return
  }
  const lado = Math.max(48, Math.min(84, a.height, a.width))
  const x0 = a.left + a.width / 2 - lado / 2
  const y0 = a.top + a.height / 2 - lado / 2
  const dx = b.left + b.width / 2 - lado / 2 - x0
  const dy = b.top + b.height / 2 - lado / 2 - y0
  const volador = document.createElement('div')
  volador.className = 'volador-carrito'
  volador.setAttribute('aria-hidden', 'true')
  volador.style.cssText = 'left:' + x0 + 'px;top:' + y0 + 'px;width:' + lado + 'px;height:' + lado + 'px'
  if (imagen) {
    const img = document.createElement('img')
    img.src = imagen
    img.alt = ''
    img.decoding = 'async'
    volador.append(img)
  }
  document.body.append(volador)
  let terminado = false
  const fin = () => {
    if (terminado) return
    terminado = true
    volador.remove()
    rebotarCarrito()
  }
  try {
    // x con resorte (llega con un leve rebote) e y con curva que primero sube: arma el arco.
    const vuelo = animate(
      volador,
      { x: dx, y: dy, scale: 0.28, rotate: dx > 0 ? 14 : -14 },
      {
        x: { type: 'spring', stiffness: 90, damping: 13, mass: 0.9 },
        y: { duration: 0.78, ease: [0.45, -0.55, 0.85, 0.55] },
        scale: { duration: 0.78, ease: [0.5, 0, 0.75, 0] },
        rotate: { duration: 0.78 },
      },
    )
    void Promise.resolve(vuelo).then(fin, fin)
    window.setTimeout(fin, 1400)
  } catch {
    fin()
  }
}
