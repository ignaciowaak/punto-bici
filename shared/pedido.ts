import type { Categoria, Config, Producto, Promo } from './tipos.ts'
import { resolverPrecio } from './promos.ts'
import { stockTotal } from './buscar.ts'

export const TOPE_CANTIDAD = 20

export type ItemIn = { id: string; variante?: string; cantidad: number; precioVisto?: number }

export type Linea = {
  id: string
  slug: string
  nombre: string
  codigo?: string
  variante?: string
  varianteNombre?: string
  cantidad: number
  precio: number
  lista: number
  stock: number
}

export type Cambio = { id: string; nombre: string; tipo: 'precio' | 'stock' | 'agotado' | 'no-disponible'; antes?: number; ahora?: number }

export function stockDe(p: Producto, variante?: string): number {
  if (variante && p.variantes?.[variante]) return p.variantes[variante].stock || 0
  if (p.variantes && Object.keys(p.variantes).length) return stockTotal(p)
  return p.stock || 0
}

export function precioItem(p: Producto, promos: Promo[], variante?: string, ahora = Date.now()): { precio: number; lista: number } {
  const base = variante && p.variantes?.[variante]?.precio != null ? p.variantes[variante].precio! : p.precio
  const falso = { ...p, precio: base }
  const r = resolverPrecio(falso, promos, ahora)
  return { precio: r.precio, lista: base }
}

export function zonaDeBarrio(config: Config, barrio: string): { id: string; nombre: string; costo: number } | null {
  const q = barrio.trim().toLowerCase()
  for (const [id, z] of Object.entries(config.envio?.zonas ?? {})) {
    if (z.barrios.some((b) => b.toLowerCase() === q)) return { id, nombre: z.nombre, costo: z.costo }
  }
  return null
}

export function cotizar(opts: {
  items: ItemIn[]
  entrega: { tipo: 'retiro' | 'envio'; barrio?: string }
  productos: Producto[]
  promos: Promo[]
  config: Config
  ahora?: number
}): { lineas: Linea[]; subtotal: number; envio: number; total: number; cambios: Cambio[]; errores: string[] } {
  const ahora = opts.ahora ?? Date.now()
  const porId = new Map(opts.productos.map((p) => [p.id, p]))
  const cambios: Cambio[] = []
  const errores: string[] = []
  const lineas: Linea[] = []
  for (const it of opts.items) {
    const p = porId.get(it.id)
    if (!p || p.visible === false) {
      cambios.push({ id: it.id, nombre: it.id, tipo: 'no-disponible' })
      continue
    }
    if (it.variante && p.variantes && !p.variantes[it.variante]) {
      cambios.push({ id: p.id, nombre: p.nombre, tipo: 'no-disponible' })
      continue
    }
    const stock = stockDe(p, it.variante)
    const { precio, lista } = precioItem(p, opts.promos, it.variante, ahora)
    if (it.precioVisto != null && it.precioVisto !== precio) {
      cambios.push({ id: p.id, nombre: p.nombre, tipo: 'precio', antes: it.precioVisto, ahora: precio })
    }
    let cantidad = Math.floor(it.cantidad)
    if (!Number.isFinite(cantidad) || cantidad < 1) {
      errores.push('cantidad')
      continue
    }
    const max = Math.min(TOPE_CANTIDAD, stock)
    if (stock <= 0) {
      cambios.push({ id: p.id, nombre: p.nombre, tipo: 'agotado', ahora: 0 })
      continue
    }
    if (cantidad > max) {
      cambios.push({ id: p.id, nombre: p.nombre, tipo: 'stock', antes: cantidad, ahora: max })
      cantidad = max
    }
    lineas.push({
      id: p.id,
      slug: p.slug,
      nombre: p.nombre,
      codigo: p.codigo,
      variante: it.variante,
      varianteNombre: it.variante ? p.variantes?.[it.variante]?.nombre : undefined,
      cantidad,
      precio,
      lista,
      stock,
    })
  }
  const subtotal = lineas.reduce((a, l) => a + l.precio * l.cantidad, 0)
  let envio = 0
  if (opts.entrega.tipo === 'envio') {
    const z = opts.entrega.barrio ? zonaDeBarrio(opts.config, opts.entrega.barrio) : null
    if (!z) errores.push('barrio')
    else {
      envio = z.costo
      if (opts.config.envio.gratisDesde && subtotal >= opts.config.envio.gratisDesde) envio = 0
    }
  }
  return { lineas, subtotal, envio, total: subtotal + envio, cambios, errores }
}

export function catPathDe(catId: string, cats: Record<string, Categoria>): string[] {
  const out: string[] = []
  let cur: Categoria | undefined = cats[catId]
  const guard = new Set<string>()
  while (cur && !guard.has(cur.id)) {
    guard.add(cur.id)
    out.unshift(cur.id)
    cur = cur.parentId ? cats[cur.parentId] : undefined
  }
  return out
}
