import { dbGet } from './_lib/db.ts'
import { baseUrl, type Evento } from './_lib/http.ts'

export const handler = async (event: Evento) => {
  const origen = baseUrl(event)
  const [cats, prods] = await Promise.all([
    dbGet<Record<string, { ruta?: string; tipo?: string; archivado?: boolean; visible?: boolean }>>('categorias'),
    dbGet<Record<string, { slug?: string; visible?: boolean }>>('catalogo'),
  ])
  const urls = ['/', '/productos', '/ofertas', '/servicios', '/servicios/turno', '/nosotros', '/contacto', '/arrepentimiento', '/envios-y-retiro', '/medios-de-pago', '/cambios-y-garantia', '/preguntas-frecuentes', '/terminos', '/privacidad', '/como-comprar']
  for (const c of Object.values(cats ?? {})) {
    if (c.archivado || c.visible === false || c.tipo === 'enlace' || !c.ruta) continue
    urls.push(`/categoria/${c.ruta}`)
  }
  for (const p of Object.values(prods ?? {})) {
    if (p.visible === false || !p.slug) continue
    urls.push(`/producto/${p.slug}`)
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${origen}${u}</loc></url>`)
    .join('\n')}\n</urlset>`
  return { statusCode: 200, headers: { 'Content-Type': 'application/xml; charset=utf-8' }, body: xml }
}
