import type { Categoria, IndiceItem, Producto } from './tipos.ts'
import { resolverPrecio } from './promos.ts'
import type { Promo } from './tipos.ts'

export function normalizar(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
}

export function tokenizar(s: string): string[] {
  const n = normalizar(s)
  return n ? n.split(' ') : []
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j]
      const costo = a[i - 1] === b[j - 1] ? 0 : 1
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + costo)
      prev = tmp
    }
  }
  return row[b.length]
}

export function gruposSinonimos(map: Record<string, string[]> | undefined): string[][] {
  const grupos: string[][] = []
  for (const [k, vals] of Object.entries(map ?? {})) {
    const g = [normalizar(k), ...(vals ?? []).map(normalizar)].filter(Boolean)
    if (g.length) grupos.push([...new Set(g)])
  }
  return grupos
}

export function expandirToken(token: string, grupos: string[][]): string[] {
  const extra = new Set<string>([token])
  for (const g of grupos) {
    if (g.includes(token)) g.forEach((x) => extra.add(x))
  }
  return [...extra]
}

export function regenerarIndice(
  productos: Producto[],
  categorias: Record<string, Categoria>,
  sinonimos: Record<string, string[]> | undefined,
  promos: Promo[] = [],
  ahora = Date.now(),
): Record<string, IndiceItem> {
  const grupos = gruposSinonimos(sinonimos)
  const out: Record<string, IndiceItem> = {}
  for (const p of productos) {
    if (p.visible === false) continue
    const cat = categorias[p.catId]
    const nombres = (p.catPath ?? []).map((id) => categorias[id]?.nombre).filter(Boolean) as string[]
    const base = [p.nombre, p.marca ?? '', p.codigo ?? '', ...(p.palabras ?? []), ...nombres].join(' ')
    const tokensBase = tokenizar(base)
    const expandidos = new Set<string>()
    for (const t of tokensBase) expandirToken(t, grupos).forEach((x) => expandidos.add(x))
    const precio = resolverPrecio(p, promos, ahora).precio
    out[p.id] = {
      id: p.id,
      slug: p.slug,
      nombre: p.nombre,
      nombreNorm: normalizar(p.nombre),
      tokens: [...expandidos],
      marca: p.marca ?? '',
      codigo: p.codigo ?? '',
      catPath: p.catPath ?? [],
      catNombre: cat?.nombre ?? nombres[nombres.length - 1] ?? '',
      keys: [...expandidos].join(' '),
      visible: true,
      precio,
      stock: stockTotal(p),
    }
  }
  return out
}

export function stockTotal(p: Producto): number {
  if (p.variantes && Object.keys(p.variantes).length) {
    return Object.values(p.variantes).reduce((a, v) => a + (v.stock || 0), 0)
  }
  return p.stock || 0
}

function diccionario(indice: IndiceItem[], grupos: string[][]): string[] {
  const set = new Set<string>()
  for (const it of indice) {
    for (const t of tokenizar(it.nombre)) if (t.length >= 4 && !/\d/.test(t)) set.add(t)
    for (const t of it.tokens) if (t.length >= 4 && !/\d/.test(t)) set.add(t)
  }
  for (const g of grupos) for (const t of g) if (t.length >= 4 && !/\d/.test(t)) set.add(t)
  return [...set]
}

export function corregirToken(token: string, dic: string[]): string | null {
  if (token.length < 4 || /\d/.test(token)) return null
  const max = token.length >= 8 ? 2 : 1
  let best: string | null = null
  let bestD = max + 1
  for (const w of dic) {
    if (/\d/.test(w)) continue
    if (Math.abs(w.length - token.length) > max) continue
    const d = levenshtein(token, w)
    if (d > 0 && d <= max && d < bestD) {
      bestD = d
      best = w
    }
  }
  return best
}

export type ResultadoBusqueda = {
  items: IndiceItem[]
  correccion: string | null
  categorias: { id: string; nombre: string; ruta: string; padre?: string }[]
}

export function buscarIndice(
  indice: Record<string, IndiceItem> | IndiceItem[],
  q: string,
  sinonimos: Record<string, string[]> | undefined,
  opts?: { ambitoIds?: string[] | null; categorias?: Categoria[] },
): ResultadoBusqueda {
  const lista = Array.isArray(indice) ? indice : Object.values(indice)
  const grupos = gruposSinonimos(sinonimos)
  const tokens = tokenizar(q)
  const ambito = opts?.ambitoIds?.length ? new Set(opts.ambitoIds) : null
  const pool = lista.filter((it) => it.visible !== false && (!ambito || it.catPath.some((id) => ambito.has(id))))

  const puntaje = (it: IndiceItem, toks: string[]): number => {
    if (!toks.length) return 0
    let s = 0
    const nombre = it.nombreNorm
    const codigo = normalizar(it.codigo ?? '')
    const marca = normalizar(it.marca ?? '')
    for (const tok of toks) {
      const formas = expandirToken(tok, grupos)
      let mejor = 0
      for (const f of formas) {
        if (!f) continue
        if (codigo && (codigo === f || codigo.startsWith(f))) mejor = Math.max(mejor, 60)
        if (nombre.startsWith(f)) mejor = Math.max(mejor, 50)
        else if (nombre.includes(f)) mejor = Math.max(mejor, 36)
        else if (marca.includes(f)) mejor = Math.max(mejor, 22)
        else if (it.keys.includes(f)) mejor = Math.max(mejor, 14)
        else if (f.length >= 2 && it.tokens.some((t) => t.startsWith(f))) mejor = Math.max(mejor, 12)
      }
      if (!mejor) return 0
      s += mejor
    }
    if (it.stock > 0) s += 1
    return s
  }

  let usados = tokens
  let correccion: string | null = null
  let ranked = pool
    .map((it) => ({ it, s: puntaje(it, usados) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.it.nombre.localeCompare(b.it.nombre, 'es'))

  if (!ranked.length && tokens.length) {
    const dic = diccionario(lista, grupos)
    const corregidos = tokens.map((t) => corregirToken(t, dic) ?? t)
    if (corregidos.some((c, i) => c !== tokens[i])) {
      correccion = corregidos.join(' ')
      usados = corregidos
      ranked = pool
        .map((it) => ({ it, s: puntaje(it, usados) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || a.it.nombre.localeCompare(b.it.nombre, 'es'))
    }
  }

  const cats = (opts?.categorias ?? []).filter((c) => c.tipo !== 'enlace' && !c.archivado)
  const qn = normalizar(q)
  const catHits = cats
    .filter((c) => {
      const nn = normalizar(c.nombre)
      return qn.length >= 2 && (nn.includes(qn) || tokenizar(c.nombre).some((t) => usados.includes(t) || t.startsWith(usados[0] ?? '')))
    })
    .slice(0, 6)
    .map((c) => ({
      id: c.id,
      nombre: c.nombreCorto || c.nombre,
      ruta: c.ruta,
      padre: c.parentId ? cats.find((p) => p.id === c.parentId)?.nombre : undefined,
    }))

  return { items: ranked.map((r) => r.it), correccion, categorias: catHits }
}
