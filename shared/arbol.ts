import type { Categoria, Producto } from './tipos.ts'

export function listaCategorias(cats: Record<string, Categoria> | null | undefined): Categoria[] {
  return Object.values(cats ?? {}).filter((c) => c && !c.archivado)
}

export function porId(cats: Record<string, Categoria>): Map<string, Categoria> {
  return new Map(listaCategorias(cats).map((c) => [c.id, c]))
}

export function hijosDe(cats: Categoria[], parentId: string | null): Categoria[] {
  return cats
    .filter((c) => (c.parentId || null) === parentId)
    .sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre, 'es'))
}

export function camino(cats: Map<string, Categoria>, id: string): Categoria[] {
  const out: Categoria[] = []
  let cur = cats.get(id)
  const guard = new Set<string>()
  while (cur && !guard.has(cur.id)) {
    guard.add(cur.id)
    out.unshift(cur)
    cur = cur.parentId ? cats.get(cur.parentId) : undefined
  }
  return out
}

export function descendientes(cats: Categoria[], id: string): string[] {
  const ids = [id]
  const stack = [id]
  while (stack.length) {
    const p = stack.pop()!
    for (const c of cats) {
      if (c.parentId === p) {
        ids.push(c.id)
        stack.push(c.id)
      }
    }
  }
  return ids
}

export function profundidadDe(cats: Map<string, Categoria>, parentId: string | null): number {
  if (!parentId) return 1
  const p = cats.get(parentId)
  return p ? p.profundidad + 1 : 1
}

/** Producto visible para la tienda (no oculto por la categoría ni por el producto). */
export function productoPublico(p: Producto, cats: Map<string, Categoria>): boolean {
  if (p.visible === false) return false
  const hoja = cats.get(p.catId)
  if (!hoja || hoja.archivado) return false
  const cam = camino(cats, hoja.id)
  if (cam.some((c) => c.archivado || c.ocultarProductos)) return false
  return true
}

export function ramaConProductos(cats: Categoria[], id: string, productos: Producto[], mapa: Map<string, Categoria>): boolean {
  const ids = new Set(descendientes(cats, id))
  return productos.some((p) => ids.has(p.catId) && productoPublico(p, mapa))
}

/** Categorías que se dibujan en menú, inicio y footer. */
export function visibleEnTienda(c: Categoria, cats: Categoria[], productos: Producto[], mapa: Map<string, Categoria>): boolean {
  if (c.archivado || c.visible === false) return false
  if (c.tipo === 'enlace') return true
  return ramaConProductos(cats, c.id, productos, mapa)
}

/** Las claves de RTDB no admiten `/`. */
export function claveRedireccion(ruta: string): string {
  return ruta.replaceAll('/', '__')
}

export function recalcularRutas(cats: Record<string, Categoria>): Record<string, Categoria> {
  const lista = Object.values(cats)
  const mapa = new Map(lista.map((c) => [c.id, c]))
  const out: Record<string, Categoria> = {}
  for (const c of lista) {
    const cam = camino(mapa, c.id)
    out[c.id] = {
      ...c,
      profundidad: cam.length,
      ruta: cam.map((x) => x.slug).join('/'),
    }
  }
  return out
}
