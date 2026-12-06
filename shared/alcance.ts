export function resolverAlcance<T extends { slug: string; ruta: string }>(opts: {
  pathname: string
  search: string
  categorias: T[]
  sinAlcance?: boolean
}): T | null {
  if (opts.sinAlcance) return null
  const m = opts.pathname.match(/^\/categoria\/(.+)$/)
  if (m) {
    const ruta = decodeURIComponent(m[1])
    return opts.categorias.find((c) => c.ruta === ruta) ?? null
  }
  const amb = new URLSearchParams(opts.search).get('ambito')
  if (!amb) return null
  return opts.categorias.find((c) => c.slug === amb) ?? null
}

export function urlSinAmbito(pathname: string, search: string): string {
  const params = new URLSearchParams(search.replace(/^\?/, ''))
  params.delete('ambito')
  const qs = params.toString()
  return pathname + (qs ? `?${qs}` : '')
}
