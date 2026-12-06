/** Entrega de fotos. No conoce secretos: solo reescribe una URL ya pública. */

export type TamanoFoto = 'mini' | 'grande' | 'zoom' | 'borrosa'

/** Miniatura, ficha, zoom y fondo borroso. Siempre f_auto,q_auto. */
export const TRANSFORMACIONES: Record<TamanoFoto, string> = {
  mini: 'f_auto,q_auto,c_limit,w_400',
  grande: 'f_auto,q_auto,c_limit,w_900',
  zoom: 'f_auto,q_auto,c_limit,w_1200',
  borrosa: 'f_auto,q_auto,c_limit,w_32,e_blur:1000',
}

export type FotoEntrega = {
  url?: string
  publicId?: string
  cloud?: string
  tamano?: TamanoFoto
}

/** Una URL de Cloudinary ya guardada, sin datos de imagen. */
export function esUrlCloudinary(url: string | undefined | null): boolean {
  return typeof url === 'string' && url.startsWith('https://res.cloudinary.com/') && url.includes('/image/upload/')
}

export function esImagenEmbebida(valor: unknown): valor is string {
  return typeof valor === 'string' && valor.startsWith('data:image')
}

/** Inserta f_auto,q_auto y el ancho. Si la URL ya trae transformaciones, las reemplaza. */
export function reescribirEntrega(url: string, tamano: TamanoFoto = 'mini'): string {
  const marca = '/image/upload/'
  const i = url.indexOf(marca)
  if (i < 0) return url
  const resto = url.slice(i + marca.length)
  const partes = resto.split('/')
  while (partes.length > 1 && (partes[0].includes('_') || partes[0].includes(',') || /^v\d+$/.test(partes[0]))) {
    if (/^v\d+$/.test(partes[0])) break
    partes.shift()
  }
  return `${url.slice(0, i + marca.length)}${TRANSFORMACIONES[tamano]}/${partes.join('/')}`
}

export function urlEntrega(foto: FotoEntrega): string {
  const tamano = foto.tamano ?? 'mini'
  if (esUrlCloudinary(foto.url)) return reescribirEntrega(foto.url as string, tamano)
  if (foto.publicId && foto.cloud) {
    const id = foto.publicId.replace(/^\//, '')
    return `https://res.cloudinary.com/${foto.cloud}/image/upload/${TRANSFORMACIONES[tamano]}/${id}`
  }
  if (foto.url && foto.url.startsWith('https://') && !foto.url.includes('data:')) return foto.url
  return ''
}

export type FotoGuardada = { publicId?: string; url?: string; alt?: string; orden?: number }

export function tieneFotoCloudinary(fotos: unknown): boolean {
  const lista = Array.isArray(fotos) ? fotos : fotos && typeof fotos === 'object' ? Object.values(fotos as Record<string, unknown>) : []
  return lista.some((f) => {
    if (!f || typeof f !== 'object') return false
    const foto = f as FotoGuardada
    return esUrlCloudinary(foto.url) || Boolean(foto.publicId && foto.url?.startsWith('https://'))
  })
}

export type PlanMigracion = {
  accion: 'omitir' | 'subir-embebida' | 'subir-semilla'
  destino: string
  publicId: string
  motivo: string
  productoId?: string
  nombre?: string
}

export function idPublicoSemilla(productoId: string): string {
  return `punto-bici/productos/${productoId.replace(/[^\w-]/g, '')}`
}

export function idPublicoEmbebida(path: string): string {
  const limpio = path.replace(/[^a-zA-Z0-9/_-]/g, '').replace(/^\/+/, '').replace(/\//g, '-')
  return `punto-bici/migracion/${limpio.slice(0, 120) || 'foto'}`
}

/** Plan idempotente: lo que ya es un link de Cloudinary no se vuelve a subir. */
export function planificarMigracion(opts: {
  catalogo: Record<string, { id?: string; nombre?: string; fotos?: unknown }>
  embebidas: { path: string }[]
}): PlanMigracion[] {
  const plan: PlanMigracion[] = []
  const cubiertas = new Set<string>()
  for (const item of opts.embebidas) {
    const publicId = idPublicoEmbebida(item.path)
    plan.push({
      accion: 'subir-embebida',
      destino: item.path,
      publicId,
      motivo: 'Hay una imagen embebida en la base. Se reemplaza por public_id y secure_url.',
    })
    cubiertas.add(item.path)
  }
  for (const [id, producto] of Object.entries(opts.catalogo ?? {})) {
    const productoId = producto.id || id
    if (tieneFotoCloudinary(producto.fotos)) {
      plan.push({
        accion: 'omitir',
        destino: `catalogo/${productoId}/fotos`,
        publicId: idPublicoSemilla(productoId),
        motivo: 'El producto ya tiene una foto de Cloudinary.',
        productoId,
        nombre: producto.nombre,
      })
      continue
    }
    plan.push({
      accion: 'subir-semilla',
      destino: `catalogo/${productoId}/fotos`,
      publicId: idPublicoSemilla(productoId),
      motivo: 'El producto de ejemplo no tiene foto. Se genera una imagen y se sube.',
      productoId,
      nombre: producto.nombre || productoId,
    })
  }
  return plan
}
