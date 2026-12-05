/** Acepta rutas internas, https, mailto y tel. Rechaza javascript: y data:. */
export function linkSeguro(href: string | undefined | null): string | null {
  if (!href) return null
  const h = href.trim()
  if (!h || h.startsWith('//') || /[\s<>]/.test(h)) return null
  if (h.startsWith('/') && !h.startsWith('//')) return h
  const bajo = h.toLowerCase()
  if (bajo.startsWith('javascript:') || bajo.startsWith('data:')) return null
  if (bajo.startsWith('mailto:')) {
    return /^mailto:[^\s<>]+$/i.test(h) ? h : null
  }
  if (bajo.startsWith('tel:')) {
    return /^tel:\+?[0-9]{6,20}$/i.test(h) ? h : null
  }
  try {
    const u = new URL(h)
    if (u.protocol === 'https:') return u.toString()
  } catch {
    return null
  }
  return null
}
