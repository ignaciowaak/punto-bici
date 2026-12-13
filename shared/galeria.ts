import type { FotoRef, Producto, VideoProducto } from './tipos.ts'
import { esFuenteVideo } from './medios.ts'

/** Lista de RTDB: puede llegar como array o como objeto {0:…,1:…}. */
export function comoLista<T>(valor: T[] | Record<string, T> | null | undefined): T[] {
  if (!valor) return []
  const lista = Array.isArray(valor) ? valor : Object.values(valor)
  return lista.filter((x) => x != null && typeof x === 'object')
}

/** Fotos ordenadas por «orden» (estable) y renumeradas desde 0. */
export function ordenarFotos(fotos: FotoRef[] | Record<string, FotoRef> | null | undefined): FotoRef[] {
  return comoLista(fotos)
    .map((f, i) => ({ f, i }))
    .sort((a, b) => (a.f.orden ?? a.i) - (b.f.orden ?? b.i) || a.i - b.i)
    .map(({ f }, orden) => ({ ...f, orden }))
}

/** Mueve un elemento de «desde» a «hasta». Devuelve una lista nueva; índices fuera de rango no cambian nada. */
export function moverItem<T>(lista: readonly T[], desde: number, hasta: number): T[] {
  const copia = [...lista]
  if (desde < 0 || desde >= copia.length) return copia
  const destino = Math.max(0, Math.min(copia.length - 1, hasta))
  if (destino === desde) return copia
  const [item] = copia.splice(desde, 1)
  copia.splice(destino, 0, item)
  return copia
}

export function ponerPrimero<T>(lista: readonly T[], idx: number): T[] {
  return moverItem(lista, idx, 0)
}

export function quitarItem<T>(lista: readonly T[], idx: number): T[] {
  return lista.filter((_, i) => i !== idx)
}

/** Renumera «orden» según la posición. */
export function renumerar<T extends { orden?: number }>(lista: readonly T[]): T[] {
  return lista.map((x, orden) => ({ ...x, orden }))
}

/** Videos válidos (https, data:video o guardados en Firebase), ordenados. Productos viejos sin videos → []. */
export function videosDe(p: Pick<Producto, 'videos'> | null | undefined): VideoProducto[] {
  return comoLista(p?.videos as VideoProducto[] | Record<string, VideoProducto> | undefined)
    .filter((v) => esFuenteVideo(v.url))
    .map((v, i) => ({ v, i }))
    .sort((a, b) => (a.v.orden ?? a.i) - (b.v.orden ?? b.i) || a.i - b.i)
    .map(({ v }, orden) => ({ ...v, orden }))
}

export type Medio = { tipo: 'foto'; foto: FotoRef } | { tipo: 'video'; video: VideoProducto }

/** Todo lo que muestra la galería de la ficha: primero las fotos (la portada adelante), después los videos. */
export function mediosProducto(p: Pick<Producto, 'fotos' | 'videos'>): Medio[] {
  const fotos = ordenarFotos(p.fotos).filter((f) => f.url || f.publicId)
  return [...fotos.map((foto) => ({ tipo: 'foto' as const, foto })), ...videosDe(p).map((video) => ({ tipo: 'video' as const, video }))]
}

/** Índice siguiente/anterior con vuelta. */
export function indiceCircular(actual: number, paso: number, total: number): number {
  if (total <= 0) return 0
  return (((actual + paso) % total) + total) % total
}

/** Tipo de archivo aceptado para subir. */
export function tipoArchivo(archivo: { type?: string; name?: string }): 'image' | 'video' | null {
  const t = (archivo.type || '').toLowerCase()
  const n = (archivo.name || '').toLowerCase()
  if (t.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/.test(n)) return 'video'
  if (t.startsWith('image/') || /\.(svg|png|jpe?g|webp|avif|gif|heic|heif|bmp|ico)$/.test(n)) return 'image'
  return null
}

/** Las fotos que conviene achicar en el navegador. SVG y GIF van tal cual (vector/animación). */
export function convieneComprimir(archivo: { type?: string; name?: string }): boolean {
  const t = (archivo.type || '').toLowerCase()
  const n = (archivo.name || '').toLowerCase()
  if (t.includes('svg') || n.endsWith('.svg') || t === 'image/gif' || n.endsWith('.gif')) return false
  return /^image\/(jpeg|png|webp|bmp)$/.test(t)
}
