import { stockTotal } from '../../shared/buscar.ts'
import { formatPrecio } from '../../shared/formato.ts'
import { ordenarFotos } from '../../shared/galeria.ts'
import { resolverPrecio } from '../../shared/promos.ts'
import { nodo } from '../../shared/raiz.ts'
import type { Producto } from '../../shared/tipos.ts'
import { cargarDatos, getDatos, onCambio, type Datos } from '../estado.ts'
import { urlFoto } from '../img.ts'
import { GONDOLAS, type GondolaId } from './gondolas.ts'
import { calcularGondolasDinamicas, mapearProductosAGondolas } from './mapa-categorias.ts'

export type ProductoGondola = {
  id: string
  slug: string
  nombre: string
  dato: string
  precio: number
  precioLista: number
  porcentaje: number
  tienePromo: boolean
  esCombo: boolean
  tieneVariantes: boolean
  precioDesde: number
  precioTexto: string
  stock: number
  stockBajo: boolean
  imageUrl: string
  alt: string
  real: true
}

export type CatalogoShowroom = Record<GondolaId, ProductoGondola[]> & Record<string, ProductoGondola[]>

const INTERVALO_VERSION_MS = 60_000

function baseDatos(): string | null {
  const url = import.meta.env.VITE_FIREBASE_DATABASE_URL as string | undefined
  return url ? url.replace(/\/$/, '') : null
}

function convertirProducto(p: Producto, datos: Datos, ahora: number): ProductoGondola {
  const cloud = datos.config.cloudinary?.cloudName ?? ''
  const fotos = ordenarFotos(p.fotos)
  const primera = fotos[0]
  const imageUrl = urlFoto(primera, cloud, 'mini')
  const res = resolverPrecio(p, datos.promos, ahora)
  const variantes = p.variantes ? Object.values(p.variantes) : []
  const tieneVariantes = variantes.length > 0
  const precioDesde = tieneVariantes ? Math.min(...variantes.map((v) => v.precio ?? p.precio)) : res.precio
  const stock = stockTotal(p)
  const umbral = datos.config.stock?.umbralBajo ?? 3
  const tienePromo = Boolean(res.promo) && res.precio < res.lista
  const precioTexto = tieneVariantes ? `Desde ${formatPrecio(precioDesde)}` : formatPrecio(res.precio)

  return {
    id: p.id,
    slug: p.slug,
    nombre: p.nombre,
    dato: p.dato || p.descripcionCorta || p.marca || '',
    precio: res.precio,
    precioLista: res.lista,
    porcentaje: res.porcentaje,
    tienePromo,
    esCombo: Boolean(p.combo || res.promo?.tipo === 'combo'),
    tieneVariantes,
    precioDesde,
    precioTexto,
    stock,
    stockBajo: stock > 0 && stock <= umbral,
    imageUrl,
    alt: primera?.alt || p.nombre,
    real: true,
  }
}

export function armarCatalogoShowroom(datos: Datos, ahora = Date.now()): CatalogoShowroom {
  const porGondola = mapearProductosAGondolas(datos.productos, datos.categorias, datos.promos, ahora, datos.gondolas)
  const salida = {} as CatalogoShowroom
  for (const g of GONDOLAS) {
    salida[g.id] = porGondola[g.id].map((p) => convertirProducto(p, datos, ahora))
  }
  for (const g of calcularGondolasDinamicas(datos)) {
    salida[g.id] = ((porGondola as Record<string, typeof porGondola[GondolaId]>)[g.id] ?? []).map((p) => convertirProducto(p, datos, ahora))
  }
  return salida
}

async function leerVersionRemota(): Promise<number | null> {
  const base = baseDatos()
  if (!base) return null
  try {
    const res = await fetch(`${base}/${nodo('config/version')}.json`, { cache: 'no-store' })
    if (!res.ok) return null
    const val = (await res.json()) as unknown
    return typeof val === 'number' ? val : null
  } catch {
    return null
  }
}

/**
 * Suscribe el showroom a los datos reales del Admin y verifica `config/version`
 * cada 60 s (con pestaña visible) y al volver a la pestaña (`visibilitychange`).
 */
export function suscribirCatalogoShowroom(alActualizar: (cat: CatalogoShowroom) => void): () => void {
  let activo = true
  let ultimaVersion: number | undefined = getDatos()?.config.version
  let chequeando = false

  const emitir = () => {
    const d = getDatos()
    if (!d || !activo) return
    ultimaVersion = d.config.version
    alActualizar(armarCatalogoShowroom(d))
  }

  const verificarVersion = async () => {
    if (!activo || chequeando || document.hidden) return
    chequeando = true
    try {
      const remota = await leerVersionRemota()
      if (!activo || remota == null) return
      if (ultimaVersion == null || remota !== ultimaVersion) {
        await cargarDatos()
        emitir()
      }
    } finally {
      chequeando = false
    }
  }

  // Emisión inicial inmediata si ya están cargados
  emitir()

  const offCambio = onCambio(() => {
    const d = getDatos()
    if (!d || !activo) return
    if (d.config.version !== ultimaVersion) {
      emitir()
    }
  })

  const onVis = () => {
    if (!document.hidden) void verificarVersion()
  }
  document.addEventListener('visibilitychange', onVis)
  const timer = window.setInterval(() => {
    void verificarVersion()
  }, INTERVALO_VERSION_MS)

  return () => {
    activo = false
    offCambio()
    document.removeEventListener('visibilitychange', onVis)
    window.clearInterval(timer)
  }
}
