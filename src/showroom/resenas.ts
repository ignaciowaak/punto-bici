import { RESENAS, construirSemilla } from '../../data/semilla.ts'
import { linkSeguro } from '../../shared/links.ts'
import type { Config } from '../../shared/tipos.ts'

export type TestimonioResena = {
  nombre: string
  texto: string
  detalle: string
  estrellas: number
}

export type ResenasShowroom = {
  puntaje: number | null
  cantidad: number | null
  url: string
  testimonios: TestimonioResena[]
  puntajeTexto: string
}

const SEMILLA = construirSemilla().config.resenas

function texto(v: unknown): string {
  return typeof v === 'string' ? v.trim() : ''
}

function numero(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v
  if (typeof v === 'string' && v.trim()) {
    const n = Number(v.trim().replace(',', '.'))
    if (Number.isFinite(n)) return n
  }
  return null
}

function listaTestimonios(raw: unknown): TestimonioResena[] {
  const items = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object'
      ? Object.keys(raw as Record<string, unknown>)
          .sort((a, b) => Number(a) - Number(b))
          .map((k) => (raw as Record<string, unknown>)[k])
      : []
  const out: TestimonioResena[] = []
  for (const item of items) {
    if (!item || typeof item !== 'object') continue
    const rec = item as Record<string, unknown>
    const nombre = texto(rec.nombre)
    const cuerpo = texto(rec.texto)
    if (!nombre || !cuerpo) continue
    const estrellas = numero(rec.estrellas)
    out.push({
      nombre,
      texto: cuerpo,
      detalle: texto(rec.detalle),
      estrellas: estrellas == null ? 5 : Math.max(0, Math.min(5, Math.round(estrellas))),
    })
  }
  return out
}

function urlHttps(v: unknown): string | null {
  const safe = linkSeguro(typeof v === 'string' ? v : '')
  if (!safe) return null
  try {
    return new URL(safe).protocol === 'https:' ? safe : null
  } catch {
    return null
  }
}

export function formatearPuntaje(puntaje: number | null): string {
  if (puntaje == null) return ''
  return puntaje.toFixed(1).replace('.', ',')
}

/** Arma las reseñas del showroom desde config.resenas, con fallback a la semilla. */
export function resolverResenasShowroom(configResenas: Config['resenas'] | null | undefined): ResenasShowroom {
  const vivos = listaTestimonios(configResenas?.testimonios)
  const semillaItems = listaTestimonios(SEMILLA?.testimonios ?? RESENAS)
  const testimonios = (vivos.length ? vivos : semillaItems).slice(0, 3)

  const puntajeVivo = numero(configResenas?.puntaje)
  const puntaje = puntajeVivo ?? numero(SEMILLA?.puntaje)
  const cantidadViva = numero(configResenas?.cantidad)
  const cantidad = cantidadViva ?? numero(SEMILLA?.cantidad)

  const url = urlHttps(configResenas?.url) ?? urlHttps(SEMILLA?.url) ?? ''

  return {
    puntaje,
    cantidad,
    url,
    testimonios,
    puntajeTexto: formatearPuntaje(puntaje),
  }
}
