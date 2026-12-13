/** Entrega de fotos. No conoce secretos: solo reescribe una URL ya pública. */
import { esDataImagen, esDataVideo, esRefMedio } from './medios.ts'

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
  /** Miniatura guardada aparte (rtdb-media://…). */
  mini?: string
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
  // Foto guardada en Firebase: la miniatura para tarjetas, la grande para la ficha. Sin fondo borroso.
  if (esRefMedio(foto.url)) {
    if (tamano === 'borrosa') return ''
    if (tamano === 'mini' && esRefMedio(foto.mini)) return foto.mini as string
    return foto.url as string
  }
  if (esDataImagen(foto.url)) return tamano === 'borrosa' ? '' : (foto.url as string)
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


/* ───────── Subida directa sin servidor (upload preset sin firmar) ───────── */

export type CloudinaryConfig = { cloudName?: string; uploadPreset?: string }
export type TipoSubida = 'image' | 'video'

/** Combina la config guardada en Firebase con las variables de entorno opcionales. Lo guardado gana. */
export function resolverCloudinary(guardada: CloudinaryConfig | null | undefined, entorno: CloudinaryConfig = {}): { cloudName: string; uploadPreset: string } {
  const limpiar = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
  return {
    cloudName: limpiar(guardada?.cloudName) || limpiar(entorno.cloudName),
    uploadPreset: limpiar(guardada?.uploadPreset) || limpiar(entorno.uploadPreset),
  }
}

/** Lo que falta para poder subir. Vacío = listo. */
export function faltaCloudinary(cfg: CloudinaryConfig | null | undefined): ('cloudName' | 'uploadPreset')[] {
  const falta: ('cloudName' | 'uploadPreset')[] = []
  if (!cfg?.cloudName || !validarCloudName(cfg.cloudName)) falta.push('cloudName')
  if (!cfg?.uploadPreset || !validarUploadPreset(cfg.uploadPreset)) falta.push('uploadPreset')
  return falta
}

export function validarCloudName(v: string): boolean {
  return /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(v.trim())
}

export function validarUploadPreset(v: string): boolean {
  return /^[A-Za-z0-9_-]{1,100}$/.test(v.trim())
}

export const MENSAJE_FALTA_CLOUDINARY =
  'Para subir fotos o videos desde la compu o el celular, primero cargá el «Cloud name» y el «Upload preset (sin firmar)» de Cloudinary en Datos del negocio → Fotos y videos. Mientras tanto podés pegar un enlace.'

/** Arma la subida directa: endpoint y campos del FormData (sin firma ni secretos). */
export function armarSubidaUnsigned(opts: { cloudName: string; uploadPreset: string; tipo?: TipoSubida; carpeta?: string }): { url: string; campos: Record<string, string> } {
  const tipo = opts.tipo ?? 'image'
  const campos: Record<string, string> = { upload_preset: opts.uploadPreset.trim() }
  if (opts.carpeta) campos.folder = opts.carpeta
  return { url: `https://api.cloudinary.com/v1_1/${encodeURIComponent(opts.cloudName.trim())}/${tipo}/upload`, campos }
}

/** Mensaje claro cuando Cloudinary rechaza la subida. */
export function mensajeErrorSubida(status: number, mensaje?: string): string {
  const m = (mensaje || '').toLowerCase()
  if (m.includes('preset') && (m.includes('not found') || m.includes('unknown'))) return 'Cloudinary no encuentra ese «Upload preset». Revisá el nombre en Datos del negocio → Fotos y videos.'
  if (m.includes('unsigned') || m.includes('whitelisted') || m.includes('must be')) return 'El «Upload preset» tiene que ser «Unsigned» (sin firmar). Cambialo en Cloudinary → Settings → Upload.'
  if (m.includes('too large') || m.includes('file size')) return 'El archivo es muy pesado para Cloudinary. Probá con uno más liviano.'
  if (status === 401 || status === 404) return 'Cloudinary no reconoce la cuenta. Revisá el «Cloud name» en Datos del negocio → Fotos y videos.'
  return 'Cloudinary rechazó el archivo' + (mensaje ? ': ' + mensaje : '.')
}

/* ───────── Videos ───────── */

export const EXT_VIDEO = /\.(mp4|webm|mov|m4v|ogv)(\?.*)?$/i

export function esUrlVideoCloudinary(url: string | undefined | null): boolean {
  return typeof url === 'string' && url.startsWith('https://res.cloudinary.com/') && url.includes('/video/upload/')
}

/** Video aceptable: de Cloudinary o un enlace https a .mp4/.webm/.mov. */
export function esUrlVideo(url: string | undefined | null): boolean {
  if (typeof url !== 'string' || !url.startsWith('https://') || url.includes('data:')) return false
  return esUrlVideoCloudinary(url) || EXT_VIDEO.test(url)
}

/** Imagen pegada a mano: cualquier https que no sea un dato embebido. */
export function esUrlImagen(url: string | undefined | null): boolean {
  if (typeof url !== 'string') return false
  const v = url.trim()
  if (!v.startsWith('https://') || v.includes('data:') || /\s/.test(v)) return false
  try {
    return Boolean(new URL(v).hostname)
  } catch {
    return false
  }
}

function partesVideo(url: string): { base: string; resto: string } | null {
  const marca = '/video/upload/'
  const i = url.indexOf(marca)
  if (i < 0) return null
  const partes = url.slice(i + marca.length).split('/')
  while (partes.length > 1 && !/^v\d+$/.test(partes[0]) && (partes[0].includes('_') || partes[0].includes(','))) partes.shift()
  return { base: url.slice(0, i + marca.length), resto: partes.join('/') }
}

/** Entrega de video: Cloudinary con calidad y formato automáticos y ancho tope. Otro https, tal cual. */
export function urlEntregaVideo(video: { url?: string; publicId?: string; cloud?: string }, ancho = 1280): string {
  if (esRefMedio(video.url) || esDataVideo(video.url)) return video.url as string
  if (esUrlVideoCloudinary(video.url)) {
    const p = partesVideo(video.url as string)
    if (p) return `${p.base}q_auto,c_limit,w_${ancho}/${p.resto}`
  }
  if (video.publicId && video.cloud) return `https://res.cloudinary.com/${video.cloud}/video/upload/q_auto,c_limit,w_${ancho}/${video.publicId.replace(/^\//, '')}.mp4`
  if (esUrlVideo(video.url)) return video.url as string
  return ''
}

/** Póster automático de un video de Cloudinary: primer cuadro en .jpg. Otro origen: sin póster. */
export function posterVideo(video: { url?: string; publicId?: string; cloud?: string; poster?: string }, ancho = 900): string {
  if (video.poster && (video.poster.startsWith('https://') || esRefMedio(video.poster) || esDataImagen(video.poster))) return video.poster
  let base = ''
  let resto = ''
  if (esUrlVideoCloudinary(video.url)) {
    const p = partesVideo(video.url as string)
    if (!p) return ''
    base = p.base
    resto = p.resto
  } else if (video.publicId && video.cloud) {
    base = `https://res.cloudinary.com/${video.cloud}/video/upload/`
    resto = video.publicId.replace(/^\//, '')
  } else return ''
  const sinExt = resto.replace(/\.[a-z0-9]{2,5}$/i, '')
  return `${base}so_0,f_jpg,q_auto,c_limit,w_${ancho}/${sinExt}.jpg`
}
