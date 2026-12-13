/**
 * Fotos y videos guardados directo en Firebase Realtime Database, sin cuentas externas.
 * Funciones puras: sirven en la tienda, en el panel y en las pruebas.
 *
 * - Las fotos de productos y la portada se achican en el navegador y se guardan en «medios/{id}»
 *   como data:image/…;base64. El producto solo guarda la referencia «rtdb-media://{id}».
 * - Los videos van igual, en su propio nodo, y la tienda los baja solo al abrir esa ficha.
 * - El logo se guarda embebido (data:image/…) en la config, porque es chico y se ve siempre.
 */

export const PREFIJO_MEDIO = 'rtdb-media://'
/** Nodo de RTDB donde viven los archivos subidos. */
export const NODO_MEDIOS = 'medios'

/** Máximo de un video subido desde el celular (antes de leerlo). */
export const MAX_VIDEO_BYTES = 5 * 1024 * 1024
/** Logos hasta este peso se guardan tal cual (SVG, PNG con transparencia…). */
export const MAX_LOGO_DIRECTO = 250 * 1024
/** Lados máximos al achicar. */
export const LADO_PRODUCTO = 1080
export const LADO_MINI = 400
export const LADO_PORTADA = 1400
export const LADO_LOGO = 512
export const CALIDAD_FOTO = 0.82

/** Tope de caracteres del data: guardado (coincide con database.rules.json). */
export const MAX_DATA_IMAGEN = 1_500_000
export const MAX_DATA_VIDEO = 7_200_000

const ID_MEDIO = /^[A-Za-z0-9_-]{6,64}$/

export function esRefMedio(valor: unknown): boolean {
  return typeof valor === 'string' && valor.startsWith(PREFIJO_MEDIO) && ID_MEDIO.test(valor.slice(PREFIJO_MEDIO.length))
}

export function idDeRef(valor: string): string | null {
  return esRefMedio(valor) ? valor.slice(PREFIJO_MEDIO.length) : null
}

export function refMedio(id: string): string {
  if (!ID_MEDIO.test(id)) throw new Error('Identificador de archivo inválido')
  return PREFIJO_MEDIO + id
}

/** Id corto, ordenable por fecha y sin caracteres raros (sirve de clave en RTDB). */
export function nuevoIdMedio(ahora = Date.now(), azar: () => number = Math.random): string {
  let cola = ''
  const abc = 'abcdefghijklmnopqrstuvwxyz0123456789'
  for (let i = 0; i < 8; i++) cola += abc[Math.floor(azar() * abc.length) % abc.length]
  return 'm' + ahora.toString(36) + cola
}

export function esDataImagen(valor: unknown): boolean {
  return typeof valor === 'string' && /^data:image\/[a-z0-9.+-]+(;[a-z0-9=.-]+)*;base64,/i.test(valor)
}

export function esDataVideo(valor: unknown): boolean {
  return typeof valor === 'string' && /^data:video\/[a-z0-9.+-]+(;[a-z0-9=.-]+)*;base64,/i.test(valor)
}

/** Lo que la tienda puede mostrar como foto: https, data:image o una referencia a medios. */
export function esFuenteImagen(valor: unknown): boolean {
  return (typeof valor === 'string' && valor.startsWith('https://') && !valor.includes('data:')) || esDataImagen(valor) || esRefMedio(valor)
}

/** Lo que la tienda puede reproducir como video. */
export function esFuenteVideo(valor: unknown): boolean {
  return (typeof valor === 'string' && valor.startsWith('https://') && !valor.includes('data:')) || esDataVideo(valor) || esRefMedio(valor)
}

/** Bytes aproximados que ocupa un data:…;base64. */
export function bytesDeDataUrl(data: string): number {
  const i = data.indexOf(',')
  const b64 = i >= 0 ? data.slice(i + 1) : data
  const relleno = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0
  return Math.max(0, Math.floor((b64.length * 3) / 4) - relleno)
}

/** Medidas finales para que el lado mayor no pase de «max» (nunca agranda). */
export function medidasDestino(ancho: number, alto: number, max: number): { ancho: number; alto: number } {
  const w = Math.max(1, Math.round(ancho || 1))
  const h = Math.max(1, Math.round(alto || 1))
  const escala = Math.min(1, max / Math.max(w, h))
  return { ancho: Math.max(1, Math.round(w * escala)), alto: Math.max(1, Math.round(h * escala)) }
}

export function esSvg(archivo: { type?: string; name?: string }): boolean {
  return (archivo.type || '').toLowerCase().includes('svg') || (archivo.name || '').toLowerCase().endsWith('.svg')
}

/** Cómo guardar el logo: tal cual si es chico (o SVG), o achicado en PNG para cuidar la transparencia. */
export function planLogo(archivo: { type?: string; name?: string; size: number }): 'directo' | 'achicar' | 'svg-pesado' {
  if (esSvg(archivo)) return archivo.size <= MAX_LOGO_DIRECTO ? 'directo' : 'svg-pesado'
  return archivo.size <= MAX_LOGO_DIRECTO ? 'directo' : 'achicar'
}

/** Tipo MIME para guardar un archivo tal cual (los iPhone a veces no lo informan). */
export function mimeDe(archivo: { type?: string; name?: string }, tipo: 'image' | 'video'): string {
  const t = (archivo.type || '').toLowerCase()
  const n = (archivo.name || '').toLowerCase()
  if (tipo === 'video') {
    // Los .mov del iPhone son H.264/HEVC en un contenedor que los navegadores leen como mp4.
    if (!t || t === 'video/quicktime' || n.endsWith('.mov') || n.endsWith('.m4v')) return 'video/mp4'
    return t
  }
  if (t.startsWith('image/')) return t
  if (n.endsWith('.svg')) return 'image/svg+xml'
  if (n.endsWith('.png')) return 'image/png'
  if (n.endsWith('.webp')) return 'image/webp'
  if (n.endsWith('.gif')) return 'image/gif'
  if (n.endsWith('.avif')) return 'image/avif'
  return 'image/jpeg'
}

/** Cambia el MIME de un data: URL (ej.: data:video/quicktime → data:video/mp4). */
export function conMime(data: string, mime: string): string {
  const i = data.indexOf(';base64,')
  if (!data.startsWith('data:') || i < 0) return data
  return 'data:' + mime + data.slice(i)
}

export function mensajeVideoPesado(nombre?: string): string {
  return (nombre ? '«' + nombre + '»: e' : 'E') + 'ste video pesa más de 5 MB. Recortalo un poco desde el celular o pegá un enlace de video.'
}

export function mensajeLogoPesado(): string {
  return 'Este logo SVG pesa más de 250 KB. Probá exportarlo más liviano o subilo en PNG.'
}

/** Registro que se guarda en «medios/{id}». */
export type RegistroMedio = { tipo: 'imagen' | 'video'; mime: string; data: string; bytes: number; creado: number; nombre?: string }

export function armarRegistro(tipo: 'imagen' | 'video', data: string, nombre?: string, ahora = Date.now()): RegistroMedio {
  if (tipo === 'imagen' && !esDataImagen(data)) throw new Error('No pudimos leer la imagen. Probá con otra foto.')
  if (tipo === 'video' && !esDataVideo(data)) throw new Error('No pudimos leer el video. Probá con otro.')
  const max = tipo === 'imagen' ? MAX_DATA_IMAGEN : MAX_DATA_VIDEO
  if (data.length > max) throw new Error(tipo === 'video' ? mensajeVideoPesado(nombre) : 'La foto quedó muy pesada. Probá con otra.')
  const mime = data.slice(5, data.indexOf(';'))
  const r: RegistroMedio = { tipo, mime, data, bytes: bytesDeDataUrl(data), creado: ahora }
  if (nombre) r.nombre = nombre.slice(0, 120)
  return r
}

/** Todas las referencias a medios de un producto (fotos, miniaturas y videos). */
export function refsDeProducto(p: { fotos?: unknown; videos?: unknown } | null | undefined): string[] {
  const out = new Set<string>()
  const lista = (v: unknown) => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v as Record<string, unknown>) : [])
  for (const f of [...lista(p?.fotos), ...lista(p?.videos)]) {
    if (!f || typeof f !== 'object') continue
    for (const k of ['url', 'mini', 'poster']) {
      const v = (f as Record<string, unknown>)[k]
      if (esRefMedio(v)) out.add(v as string)
    }
  }
  return [...out]
}

/** Las referencias que estaban antes y ya no: se pueden borrar de «medios». */
export function refsQuitadas(antes: string[], despues: string[]): string[] {
  const quedan = new Set(despues)
  return antes.filter((r) => !quedan.has(r))
}

/**
 * Cargador con caché: convierte «rtdb-media://id» en algo que un <img> o <video> entiende.
 * «leer» trae el data: guardado; «aUrl» (opcional) lo convierte, por ejemplo, en un blob: para videos.
 */
export function crearCargadorMedios(leer: (id: string) => Promise<string | null>, aUrl: (data: string) => string = (d) => d) {
  const cache = new Map<string, Promise<string>>()
  return (valor: string): Promise<string> => {
    if (!esRefMedio(valor)) return Promise.resolve(valor)
    const id = idDeRef(valor) as string
    let p = cache.get(id)
    if (!p) {
      p = leer(id).then((data) => {
        if (!data || (!esDataImagen(data) && !esDataVideo(data))) throw new Error('Archivo no encontrado')
        return aUrl(data)
      })
      p.catch(() => cache.delete(id))
      cache.set(id, p)
    }
    return p
  }
}
