/**
 * Subida directa desde el celular o la compu a Firebase Realtime Database.
 * No hace falta configurar nada: usa la sesión del administrador.
 */
import { get, ref, remove, set, type Database } from 'firebase/database'
import { nodo } from '../shared/raiz.ts'
import {
  CALIDAD_FOTO,
  LADO_LOGO,
  LADO_MINI,
  MAX_VIDEO_BYTES,
  NODO_MEDIOS,
  armarRegistro,
  conMime,
  crearCargadorMedios,
  esSvg,
  idDeRef,
  medidasDestino,
  mensajeLogoPesado,
  mensajeVideoPesado,
  mimeDe,
  nuevoIdMedio,
  planLogo,
  refMedio,
} from '../shared/medios.ts'
import { dataAObjetoUrl } from '../src/medios.ts'

export function leerComoDataUrl(archivo: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const lector = new FileReader()
    lector.onload = () => resolve(String(lector.result))
    lector.onerror = () => reject(new Error('No pudimos leer el archivo. Probá de nuevo.'))
    lector.readAsDataURL(archivo)
  })
}

/** Abre la foto con un <img> (anda en iPhone, incluso con fotos HEIC que Safari ya convierte). */
function abrirImagen(archivo: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(archivo)
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('No pudimos abrir esa imagen. Probá con otra foto (JPG, PNG o WebP).'))
    }
    img.src = url
  })
}

/** Dibuja la imagen achicada y la devuelve como data: URL. «fondo» pinta blanco (JPEG no tiene transparencia). */
function dibujar(img: HTMLImageElement, max: number, mime: string, calidad: number, fondo: boolean): string {
  const { ancho, alto } = medidasDestino(img.naturalWidth || img.width, img.naturalHeight || img.height, max)
  const canvas = document.createElement('canvas')
  canvas.width = ancho
  canvas.height = alto
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Este navegador no puede preparar la foto. Probá desde otro.')
  if (fondo) {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, ancho, alto)
  }
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, ancho, alto)
  const data = canvas.toDataURL(mime, calidad)
  canvas.width = canvas.height = 0
  return data
}

async function guardarMedio(db: Database, tipo: 'imagen' | 'video', data: string, nombre?: string): Promise<string> {
  const id = nuevoIdMedio()
  await set(ref(db, nodo(NODO_MEDIOS + '/' + id)), armarRegistro(tipo, data, nombre))
  return refMedio(id)
}

/** Foto de producto, portada o aviso: JPEG achicado + miniatura, guardados en Firebase. */
export async function subirFoto(db: Database, archivo: File, opts: { lado: number; conMini?: boolean }): Promise<{ url: string; mini?: string }> {
  const img = await abrirImagen(archivo)
  const grande = dibujar(img, opts.lado, 'image/jpeg', CALIDAD_FOTO, true)
  const url = await guardarMedio(db, 'imagen', grande, archivo.name)
  if (opts.conMini === false) return { url }
  const mini = await guardarMedio(db, 'imagen', dibujar(img, LADO_MINI, 'image/jpeg', 0.78, true), archivo.name)
  return { url, mini }
}

/** Logo en cualquier formato. Chico o SVG: tal cual. Grande: PNG de 512 px con transparencia. Va embebido en la config. */
export async function prepararLogo(archivo: File): Promise<string> {
  const plan = planLogo(archivo)
  if (plan === 'svg-pesado') throw new Error(mensajeLogoPesado())
  if (plan === 'directo') {
    // Tal cual (SVG, PNG con transparencia…). Si el celular no informa el tipo, lo deducimos por la extensión.
    return conMime(await leerComoDataUrl(archivo), esSvg(archivo) ? 'image/svg+xml' : mimeDe(archivo, 'image'))
  }
  const img = await abrirImagen(archivo)
  let data = dibujar(img, LADO_LOGO, 'image/png', 1, false)
  // Si el PNG quedó pesado, WebP (también con transparencia) cuando el navegador lo sabe hacer.
  if (data.length > 400_000) {
    const webp = dibujar(img, LADO_LOGO, 'image/webp', 0.9, false)
    if (webp.startsWith('data:image/webp') && webp.length < data.length) data = webp
  }
  return data
}

/** Video corto desde la galería del celular (hasta 5 MB), guardado en su propio nodo. */
export async function subirVideo(db: Database, archivo: File): Promise<{ url: string }> {
  if (archivo.size > MAX_VIDEO_BYTES) throw new Error(mensajeVideoPesado(archivo.name))
  const data = conMime(await leerComoDataUrl(archivo), mimeDe(archivo, 'video'))
  return { url: await guardarMedio(db, 'video', data, archivo.name) }
}

export function videoDemasiadoPesado(archivo: { size: number }): boolean {
  return archivo.size > MAX_VIDEO_BYTES
}

/** Borra archivos que ya no usa nadie (no frena si falla). */
export async function borrarMedios(db: Database, refs: string[]) {
  await Promise.all(
    refs.map((r) => {
      const id = idDeRef(r)
      return id ? remove(ref(db, nodo(NODO_MEDIOS + '/' + id))).catch(() => undefined) : undefined
    }),
  )
}

/** Panel: resuelve rtdb-media://… con la sesión abierta. */
export function resolverMediosPanel(db: Database) {
  return crearCargadorMedios(async (id) => {
    const snap = await get(ref(db, nodo(NODO_MEDIOS + '/' + id + '/data')))
    const v = snap.val()
    return typeof v === 'string' ? v : null
  }, dataAObjetoUrl)
}
