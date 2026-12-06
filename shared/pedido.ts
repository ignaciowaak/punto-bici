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

/** Valida el cuerpo del checkout y junta líneas repetidas del mismo producto. */
export function leerItemsPedido(raw: unknown): { items: ItemIn[] } | { error: 'items' | 'cantidad' | 'variante' } {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 50) return { error: 'items' }
  const grupos = new Map<string, ItemIn>()
  for (const it of raw) {
    if (!it || typeof it !== 'object' || Array.isArray(it)) return { error: 'items' }
    const row = it as { id?: unknown; variante?: unknown; cantidad?: unknown; precioVisto?: unknown }
    if (typeof row.id !== 'string' || row.id.length < 1 || row.id.length > 80) return { error: 'items' }
    let variante: string | undefined
    if (row.variante != null && row.variante !== '') {
      if (typeof row.variante !== 'string' || row.variante.length > 80) return { error: 'variante' }
      variante = row.variante
    }
    if (typeof row.cantidad !== 'number' || !Number.isInteger(row.cantidad) || row.cantidad < 1 || row.cantidad > 99) {
      return { error: 'cantidad' }
    }
    const clave = `${row.id}\u0000${variante || ''}`
    const prev = grupos.get(clave)
    const suma = (prev?.cantidad || 0) + row.cantidad
    grupos.set(clave, {
      id: row.id,
      variante,
      cantidad: suma,
      precioVisto: typeof row.precioVisto === 'number' ? row.precioVisto : prev?.precioVisto,
    })
  }
  return { items: [...grupos.values()] }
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
  const agrupados = new Map<string, ItemIn>()
  for (const it of opts.items) {
    const clave = `${it.id}\u0000${it.variante || ''}`
    const prev = agrupados.get(clave)
    if (prev) prev.cantidad += it.cantidad
    else agrupados.set(clave, { ...it })
  }
  for (const it of agrupados.values()) {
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
    if (!Number.isInteger(it.cantidad) || it.cantidad < 1) {
      errores.push('cantidad')
      continue
    }
    let cantidad = it.cantidad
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
