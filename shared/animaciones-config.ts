import type {
  AnimacionesConfig,
  ChipHero,
  GaleriaHorizontalConfig,
  HeroVideoConfig,
  ItemGaleriaHorizontal,
  TarjetaApilada,
  TarjetasApiladasConfig,
} from './tipos.ts'

/** Límites compartidos con database.rules.json (config/animaciones). */
export const LIMITES = {
  titular: 120,
  subtitulo: 240,
  boton: 40,
  href: 300,
  url: 1000,
  punto: 80,
  chip: 40,
  puntos: 6,
  chips: 8,
  items: 12,
  tituloItem: 80,
  subtituloItem: 140,
  insignia: 30,
  descripcion: 280,
  id: 40,
} as const

export const ACENTOS = ['#D00A0A', '#0D0D0D', '#B97300', '#0B7A3B', '#1D5FA8'] as const

/**
 * Valores sugeridos para Punto Bici. Se ven aunque todavía no haya nada guardado en config/animaciones.
 * El hero sin video cae a la foto del local (portada-local.jpg) con el efecto cinematográfico.
 */
export const ANIMACIONES_POR_DEFECTO: AnimacionesConfig = {
  heroVideo: {
    activo: true,
    videoUrl: '',
    posterUrl: '',
    titular: 'Tu bici, lista para rodar',
    subtitulo: 'Taller, repuestos y accesorios en Neuquén 2176 (Colón y Neuquén), Mar del Plata. Comprá online y retirá gratis en el local.',
    botonTexto: 'Ver repuestos',
    botonHref: '/productos',
    puntosClave: ['5,0★ en Google · 181 reseñas', 'Service completo $39.000', 'Neuquén 2176 · Mar del Plata'],
    chips: [
      { etiqueta: 'Repuestos', href: '/categoria/repuestos' },
      { etiqueta: 'Accesorios', href: '/categoria/accesorios' },
      { etiqueta: 'Bicicletas', href: '/categoria/bicicletas' },
      { etiqueta: 'Ofertas', href: '/ofertas' },
      { etiqueta: 'Service', href: '/servicios/turno?servicio=completo' },
    ],
  },
  galeriaHorizontal: {
    activo: true,
    titulo: 'Lo que más sale del taller',
    subtitulo: 'Deslizá y mirá los repuestos y accesorios que elegimos para tu bici.',
    items: [],
  },
  tarjetasApiladas: {
    activo: true,
    titulo: 'Todo para tu bici, en un solo lugar',
    subtitulo: 'Service, ofertas, retiro en el local y asesoramiento de verdad.',
    items: [
      {
        id: 'service',
        insignia: 'Taller',
        titulo: 'Service completo $39.000',
        descripcion: 'Limpieza, ajuste de cambios y frenos, centrado de ruedas y lubricación. Mano de obra; los repuestos van aparte. Presupuesto sin cargo.',
        botonTexto: 'Pedir turno',
        href: '/servicios/turno?servicio=completo',
        acento: '#D00A0A',
      },
      {
        id: 'ofertas',
        insignia: 'Ofertas',
        titulo: 'Ofertas en repuestos',
        descripcion: 'Cubiertas, cámaras, frenos y transmisión con precios especiales. Mirá las promociones vigentes antes de que se terminen.',
        botonTexto: 'Ver ofertas',
        href: '/ofertas',
        acento: '#0D0D0D',
      },
      {
        id: 'retiro',
        insignia: 'Gratis',
        titulo: 'Retiro en el local',
        descripcion: 'Comprá online y retirá sin costo en Neuquén 2176 (Colón y Neuquén), Mar del Plata. Te avisamos cuando está listo.',
        botonTexto: 'Cómo llegar',
        href: '/contacto',
        acento: '#B97300',
      },
      {
        id: 'whatsapp',
        insignia: 'Asesoramiento',
        titulo: 'Te asesoramos por WhatsApp',
        descripcion: '¿No sabés qué repuesto le va a tu bici? Mandanos una foto o el modelo y te decimos qué necesitás y cómo se coloca.',
        botonTexto: 'Escribinos',
        href: '/contacto',
        acento: '#0B7A3B',
      },
    ],
  },
  carritoElastico: { activo: true },
}

const esObj = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v)

/** Firebase guarda los arrays como objetos {"0":…,"1":…}: los volvemos lista, en orden. */
export function lista<T = unknown>(v: unknown): T[] {
  if (Array.isArray(v)) return v.filter((x) => x != null) as T[]
  if (esObj(v)) {
    return Object.keys(v)
      .sort((a, b) => Number(a) - Number(b) || a.localeCompare(b))
      .map((k) => v[k])
      .filter((x) => x != null) as T[]
  }
  return []
}

export function texto(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : ''
}

/** Solo https, sin datos embebidos ni espacios. */
export function urlHttps(v: unknown): string {
  const s = texto(v, LIMITES.url + 1)
  if (!s || s.length > LIMITES.url || !s.startsWith('https://') || s.includes('data:') || /[\s<>"]/.test(s)) return ''
  return s
}

/** Rutas internas (/productos) o https. Rechaza javascript:, data:, //. */
export function hrefSeguro(v: unknown): string {
  const s = texto(v, LIMITES.href + 1)
  if (!s || s.length > LIMITES.href || /[\s<>"]/.test(s)) return ''
  if (s.startsWith('/') && !s.startsWith('//')) return s
  if (s.startsWith('https://')) return s
  return ''
}

export function colorAcento(v: unknown): string {
  const s = texto(v, 9)
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toUpperCase() : ''
}

export function idSeguro(v: unknown, respaldo: string): string {
  const s = texto(v, LIMITES.id).replace(/[^A-Za-z0-9_-]/g, '')
  return s || respaldo
}

let contadorId = 0
/** Id corto para ítems nuevos. */
export function idNuevo(prefijo = 'i'): string {
  contadorId = (contadorId + 1) % 1000
  return (prefijo + Date.now().toString(36) + contadorId.toString(36)).slice(0, LIMITES.id)
}

const bool = (v: unknown, def: boolean) => (typeof v === 'boolean' ? v : def)
const def = ANIMACIONES_POR_DEFECTO

function normalizarHero(raw: unknown, guardado = false): HeroVideoConfig {
  const d = def.heroVideo
  if (!esObj(raw)) return structuredClone(d)
  const has = (k: string) => Object.prototype.hasOwnProperty.call(raw, k)
  const puntos = has('puntosClave') || guardado ? lista(raw.puntosClave).map((p) => texto(p, LIMITES.punto)).filter(Boolean).slice(0, LIMITES.puntos) : [...(d.puntosClave ?? [])]
  const chips: ChipHero[] = has('chips') || guardado
    ? lista(raw.chips)
        .map((c) => (esObj(c) ? { etiqueta: texto(c.etiqueta, LIMITES.chip), href: hrefSeguro(c.href) } : null))
        .filter((c): c is ChipHero => Boolean(c && c.etiqueta && c.href))
        .slice(0, LIMITES.chips)
    : structuredClone(d.chips ?? [])
  return {
    activo: bool(raw.activo, d.activo),
    videoUrl: urlHttps(raw.videoUrl),
    posterUrl: urlHttps(raw.posterUrl),
    titular: has('titular') ? texto(raw.titular, LIMITES.titular) : d.titular,
    subtitulo: has('subtitulo') ? texto(raw.subtitulo, LIMITES.subtitulo) : d.subtitulo,
    botonTexto: has('botonTexto') ? texto(raw.botonTexto, LIMITES.boton) : d.botonTexto,
    botonHref: has('botonHref') ? hrefSeguro(raw.botonHref) : d.botonHref,
    puntosClave: puntos,
    chips,
  }
}

function normalizarGaleria(raw: unknown): GaleriaHorizontalConfig {
  const d = def.galeriaHorizontal
  if (!esObj(raw)) return structuredClone(d)
  const has = (k: string) => Object.prototype.hasOwnProperty.call(raw, k)
  const vistos = new Set<string>()
  const items = lista(raw.items)
    .map((it, i): ItemGaleriaHorizontal | null => {
      if (!esObj(it)) return null
      const imagenUrl = urlHttps(it.imagenUrl)
      if (!imagenUrl) return null
      let id = idSeguro(it.id, 'g' + i)
      while (vistos.has(id)) id = id + 'x'
      vistos.add(id)
      const item: ItemGaleriaHorizontal = { id, imagenUrl, titulo: texto(it.titulo, LIMITES.tituloItem) }
      const sub = texto(it.subtitulo, LIMITES.subtituloItem)
      const href = hrefSeguro(it.href)
      if (sub) item.subtitulo = sub
      if (href) item.href = href
      return item
    })
    .filter((x): x is ItemGaleriaHorizontal => Boolean(x))
    .slice(0, LIMITES.items)
  return {
    activo: bool(raw.activo, d.activo),
    titulo: has('titulo') ? texto(raw.titulo, LIMITES.titular) : d.titulo,
    subtitulo: has('subtitulo') ? texto(raw.subtitulo, LIMITES.subtitulo) : d.subtitulo,
    items,
  }
}

function normalizarTarjetas(raw: unknown, guardado = false): TarjetasApiladasConfig {
  const d = def.tarjetasApiladas
  if (!esObj(raw)) return structuredClone(d)
  const has = (k: string) => Object.prototype.hasOwnProperty.call(raw, k)
  const vistos = new Set<string>()
  const items = has('items') || guardado
    ? lista(raw.items)
        .map((it, i): TarjetaApilada | null => {
          if (!esObj(it)) return null
          const titulo = texto(it.titulo, LIMITES.tituloItem)
          if (!titulo) return null
          let id = idSeguro(it.id, 't' + i)
          while (vistos.has(id)) id = id + 'x'
          vistos.add(id)
          const t: TarjetaApilada = { id, titulo, descripcion: texto(it.descripcion, LIMITES.descripcion) }
          const insignia = texto(it.insignia, LIMITES.insignia)
          const imagenUrl = urlHttps(it.imagenUrl)
          const botonTexto = texto(it.botonTexto, LIMITES.boton)
          const href = hrefSeguro(it.href)
          const acento = colorAcento(it.acento)
          if (insignia) t.insignia = insignia
          if (imagenUrl) t.imagenUrl = imagenUrl
          if (botonTexto) t.botonTexto = botonTexto
          if (href) t.href = href
          if (acento) t.acento = acento
          return t
        })
        .filter((x): x is TarjetaApilada => Boolean(x))
        .slice(0, LIMITES.items)
    : structuredClone(d.items ?? [])
  return {
    activo: bool(raw.activo, d.activo),
    titulo: has('titulo') ? texto(raw.titulo, LIMITES.titular) : d.titulo,
    subtitulo: has('subtitulo') ? texto(raw.subtitulo, LIMITES.subtitulo) : d.subtitulo,
    items,
  }
}

/**
 * Combina lo guardado en config/animaciones con los valores sugeridos.
 * Retrocompatible: sin nada guardado, devuelve los valores por defecto; descarta URLs que no sean https.
 */
export function normalizarAnimaciones(raw: unknown): AnimacionesConfig {
  const r = esObj(raw) ? raw : {}
  const carrito = esObj(r.carritoElastico) ? r.carritoElastico : {}
  // Firebase borra las listas vacías: si ya se guardó desde el panel, una lista ausente es una lista vacía a propósito.
  const guardado = typeof r.actualizado === 'number'
  const out: AnimacionesConfig = {
    heroVideo: normalizarHero(r.heroVideo, guardado),
    galeriaHorizontal: normalizarGaleria(r.galeriaHorizontal),
    tarjetasApiladas: normalizarTarjetas(r.tarjetasApiladas, guardado),
    carritoElastico: { activo: bool(carrito.activo, def.carritoElastico.activo) },
  }
  if (typeof r.actualizado === 'number' && Number.isFinite(r.actualizado)) out.actualizado = r.actualizado
  return out
}

/** Lo que se guarda en Firebase: normalizado, sin vacíos ni undefined (solo URLs https y textos con límite). */
export function paraGuardar(cfg: AnimacionesConfig, ahora = Date.now()): AnimacionesConfig {
  const n = normalizarAnimaciones(JSON.parse(JSON.stringify(cfg)))
  const sinVacios = <T extends Record<string, unknown>>(o: T): T => {
    const c: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(o)) {
      if (v === undefined || v === null) continue
      if (typeof v === 'string' && v === '' && !['titular', 'subtitulo', 'titulo', 'botonTexto', 'botonHref', 'descripcion'].includes(k)) continue
      c[k] = v
    }
    return c as T
  }
  return {
    heroVideo: sinVacios({ ...n.heroVideo }),
    galeriaHorizontal: sinVacios({ ...n.galeriaHorizontal, items: (n.galeriaHorizontal.items ?? []).map((i) => sinVacios({ ...i })) }),
    tarjetasApiladas: sinVacios({ ...n.tarjetasApiladas, items: (n.tarjetasApiladas.items ?? []).map((i) => sinVacios({ ...i })) }),
    carritoElastico: { activo: n.carritoElastico.activo },
    actualizado: ahora,
  }
}

/** Activa o desactiva una sección sin tocar el resto. */
export function alternarSeccion(cfg: AnimacionesConfig, seccion: keyof Omit<AnimacionesConfig, 'actualizado'>, activo: boolean): AnimacionesConfig {
  return { ...cfg, [seccion]: { ...cfg[seccion], activo } }
}

/** Mueve un ítem de lugar (◀ ▶ / ↑ ↓). Fuera de rango: devuelve la misma lista copiada. */
export function mover<T>(items: readonly T[], desde: number, hasta: number): T[] {
  const copia = [...items]
  if (desde < 0 || desde >= copia.length || hasta < 0 || hasta >= copia.length || desde === hasta) return copia
  const [x] = copia.splice(desde, 1)
  copia.splice(hasta, 0, x)
  return copia
}

export function quitar<T>(items: readonly T[], idx: number): T[] {
  return items.filter((_, i) => i !== idx)
}

/** Ítems automáticos de la galería horizontal cuando no hay nada cargado: productos destacados con foto y el local. */
export function galeriaDesdeCatalogo<P extends { id: string; slug: string; nombre: string; destacado?: boolean; visible?: boolean; orden?: number }>(
  productos: readonly P[],
  foto: (p: P) => string,
  bajada: (p: P) => string,
  opciones: { fotoLocal?: string; max?: number } = {},
): ItemGaleriaHorizontal[] {
  const max = opciones.max ?? 8
  const elegidos = productos
    .filter((p) => p.visible !== false && foto(p))
    .sort((a, b) => Number(Boolean(b.destacado)) - Number(Boolean(a.destacado)) || (a.orden ?? 0) - (b.orden ?? 0))
    .slice(0, max - (opciones.fotoLocal ? 1 : 0))
  const items: ItemGaleriaHorizontal[] = elegidos.map((p) => ({ id: 'p-' + p.id, imagenUrl: foto(p), titulo: p.nombre, subtitulo: bajada(p), href: '/producto/' + p.slug }))
  if (opciones.fotoLocal) items.unshift({ id: 'local', imagenUrl: opciones.fotoLocal, titulo: 'Nuestro local', subtitulo: 'Neuquén 2176 · Colón y Neuquén', href: '/contacto' })
  return items
}
