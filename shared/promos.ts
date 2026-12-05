import type { Producto, Promo } from './tipos.ts'

export function promoVigente(p: Promo, ahora = Date.now()): boolean {
  if (p.archivada || p.activa === false) return false
  if (p.desde && ahora < p.desde) return false
  if (p.hasta && ahora > p.hasta) return false
  if (p.tipo === 'porcentaje' && !(p.valor > 0 && p.valor < 100)) return false
  if (p.tipo === 'precio_fijo' && !(p.valor > 0)) return false
  return p.tipo === 'porcentaje' || p.tipo === 'precio_fijo' || p.tipo === 'combo'
}

export function promoAplica(p: Promo, producto: Producto): boolean {
  const productos = p.alcance?.productos ?? []
  const categorias = p.alcance?.categorias ?? []
  if (productos.includes(producto.id)) return true
  const path = producto.catPath ?? []
  return categorias.some((c) => c === producto.catId || path.includes(c))
}

export function precioDePromo(lista: number, p: Promo): number {
  if (p.tipo === 'porcentaje') return Math.max(1, Math.round(lista * (1 - p.valor / 100)))
  if (p.tipo === 'precio_fijo') return Math.round(p.valor)
  if (p.tipo === 'combo' && p.valor > 0 && p.valor < lista) return Math.round(p.valor)
  return lista
}

export type PrecioResuelto = {
  lista: number
  precio: number
  promo: Promo | null
  porcentaje: number
}

/** La promoción que deja el precio más bajo. No se acumulan. */
export function resolverPrecio(producto: Producto, promos: Promo[], ahora = Date.now()): PrecioResuelto {
  const lista = producto.precio
  const aplicables = promos.filter((p) => promoVigente(p, ahora) && promoAplica(p, producto))
  let mejor: Promo | null = null
  let precio = lista
  for (const p of aplicables) {
    const candidato = Math.min(lista, precioDePromo(lista, p))
    if (candidato < precio || (candidato === precio && candidato < lista && (p.prioridad ?? 0) > (mejor?.prioridad ?? 0))) {
      precio = candidato
      mejor = p
    }
  }
  if (precio === lista) {
    mejor =
      aplicables
        .filter((p) => p.tipo === 'combo')
        .sort((a, b) => (b.prioridad ?? 0) - (a.prioridad ?? 0))[0] ?? null
  }
  const porcentaje = lista > 0 && precio < lista ? Math.round((1 - precio / lista) * 100) : 0
  return { lista, precio, promo: mejor, porcentaje }
}

export function etiquetaPromo(r: PrecioResuelto): 'oferta' | 'combo' | null {
  if (r.promo && r.precio < r.lista) return 'oferta'
  if (r.promo?.tipo === 'combo') return 'combo'
  return null
}
