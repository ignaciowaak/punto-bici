import type { Banner, Categoria, Config, GondolaConfig, IndiceItem, Producto, Promo } from '../shared/tipos.ts'
import { stockTotal } from '../shared/buscar.ts'
import { nodo } from '../shared/raiz.ts'

function baseDatos(): string {
  const url = import.meta.env.VITE_FIREBASE_DATABASE_URL as string | undefined
  if (!url) throw new Error('Falta VITE_FIREBASE_DATABASE_URL')
  return url.replace(/\/$/, '')
}
const CACHE = 'pb_datos_v1'
/** El caché de la sesión sirve solo si la versión coincide Y es reciente: así un cambio del panel que no suba la versión se ve igual en ~1 minuto. */
const CACHE_MAX_MS = 60_000

export type Datos = {
  config: Config
  categorias: Record<string, Categoria>
  gondolas?: Record<string, GondolaConfig>
  productos: Producto[]
  promos: Promo[]
  indice: Record<string, IndiceItem>
  redirecciones: Record<string, string>
  banners: Banner[]
  detalle: Record<string, { descripcion?: string; compat?: string; specs?: { nombre: string; valor: string }[] }>
}

export type ItemCarrito = { id: string; variante?: string; cantidad: number }
type CarritoGuardado = { items: ItemCarrito[]; actualizado: number }

const listeners = new Set<() => void>()

let datos: Datos | null = null
let errorCarga: string | null = null
let carrito: ItemCarrito[] = []
let carritoMemoria = false

export function getDatos() {
  return datos
}
export function getError() {
  return errorCarga
}
export function getCarrito() {
  return carrito
}
export function carritoEnMemoria() {
  return carritoMemoria
}
export function onCambio(fn: () => void) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
function avisar() {
  listeners.forEach((fn) => fn())
}

/** Safari privado, WebViews y almacenamiento lleno lanzan al leer o escribir: nunca deben romper el catálogo. */
function leerAlmacen(tipo: 'sessionStorage' | 'localStorage'): string | null {
  try {
    return window[tipo].getItem(CACHE)
  } catch {
    return null
  }
}
function guardarAlmacen(tipo: 'sessionStorage' | 'localStorage', valor: string) {
  try {
    window[tipo].setItem(CACHE, valor)
  } catch {
    /* sin almacenamiento: se sigue en memoria */
  }
}

async function getJson<T>(path: string): Promise<T | null> {
  const res = await fetch(`${baseDatos()}/${nodo(path)}.json`)
  if (!res.ok) throw new Error(String(res.status))
  return (await res.json()) as T | null
}

export async function cargarDatos(): Promise<void> {
  try {
    const version = await getJson<number>('config/version')
    const cacheRaw = leerAlmacen('sessionStorage')
    if (cacheRaw) {
      const cache = JSON.parse(cacheRaw) as Datos & { version?: number; guardado?: number }
      if (cache.version != null && cache.version === version && cache.config && cache.gondolas !== undefined && Date.now() - (cache.guardado ?? 0) < CACHE_MAX_MS) {
        datos = cache
        errorCarga = null
        avisar()
        return
      }
    }
    const [config, categorias, catalogo, promociones, indice, redirecciones, banners, gondolas] = await Promise.all([
      getJson<Config>('config'),
      getJson<Record<string, Categoria>>('categorias'),
      getJson<Record<string, Producto>>('catalogo'),
      getJson<Record<string, Promo>>('promociones'),
      getJson<Record<string, IndiceItem>>('indiceBusqueda'),
      getJson<Record<string, string>>('redirecciones'),
      getJson<Record<string, Banner>>('banners'),
      // Antes de publicar las reglas del nodo nuevo, la tienda sigue con las góndolas por defecto.
      getJson<Record<string, GondolaConfig>>('gondolas').catch(() => null),
    ])
    if (!config || !catalogo) throw new Error('vacio')
    datos = {
      config,
      categorias: categorias ?? {},
      gondolas: gondolas ?? {},
      productos: Object.values(catalogo),
      promos: Object.values(promociones ?? {}),
      indice: indice ?? {},
      redirecciones: redirecciones ?? {},
      banners: Object.values(banners ?? {}),
      detalle: {},
    }
    guardarAlmacen('sessionStorage', JSON.stringify({ ...datos, version: config.version, guardado: Date.now() }))
    errorCarga = null
  } catch {
    const local = leerAlmacen('localStorage')
    if (local) {
      try {
        datos = JSON.parse(local) as Datos
        errorCarga = null
      } catch {
        errorCarga = 'carga'
      }
    } else {
      errorCarga = 'carga'
    }
  }
  if (datos) guardarAlmacen('localStorage', JSON.stringify(datos))
  avisar()
}

export async function cargarDetalle(id: string) {
  if (!datos || datos.detalle[id]) return datos?.detalle[id]
  try {
    const det = await getJson<Datos['detalle'][string]>(`detalle/${id}`)
    if (det) datos.detalle[id] = det
    return det
  } catch {
    return null
  }
}

function leerCarrito() {
  try {
    const raw = localStorage.getItem('pb_carrito_v1')
    if (!raw) return
    const guardado = JSON.parse(raw) as CarritoGuardado
    if (!guardado.actualizado || Date.now() - guardado.actualizado > 30 * 86400000) {
      localStorage.removeItem('pb_carrito_v1')
      return
    }
    carrito = Array.isArray(guardado.items) ? guardado.items : []
  } catch {
    carritoMemoria = true
  }
}

function guardarCarrito() {
  try {
    localStorage.setItem('pb_carrito_v1', JSON.stringify({ items: carrito, actualizado: Date.now() } satisfies CarritoGuardado))
  } catch {
    carritoMemoria = true
  }
  avisar()
}

export function cantidadCarrito() {
  return carrito.reduce((a, it) => a + it.cantidad, 0)
}

export function agregarCarrito(id: string, variante: string | undefined, cantidad: number) {
  const idx = carrito.findIndex((it) => it.id === id && it.variante === variante)
  if (idx >= 0) carrito[idx].cantidad += cantidad
  else carrito.push({ id, variante, cantidad })
  guardarCarrito()
}

export function cambiarCantidad(id: string, variante: string | undefined, cantidad: number) {
  const idx = carrito.findIndex((it) => it.id === id && it.variante === variante)
  if (idx < 0) return
  if (cantidad <= 0) carrito.splice(idx, 1)
  else carrito[idx].cantidad = cantidad
  guardarCarrito()
}

export function quitarItem(id: string, variante?: string) {
  const prev = carrito.find((it) => it.id === id && it.variante === variante)
  carrito = carrito.filter((it) => !(it.id === id && it.variante === variante))
  guardarCarrito()
  return prev
}

export function restaurarItem(item: ItemCarrito) {
  agregarCarrito(item.id, item.variante, item.cantidad)
}

export function vaciarCarrito() {
  carrito = []
  guardarCarrito()
}

export function productoPorId(id: string) {
  return datos?.productos.find((p) => p.id === id)
}

export function stockDeProducto(p: Producto, variante?: string) {
  if (variante && p.variantes?.[variante]) return p.variantes[variante].stock || 0
  if (p.variantes && Object.keys(p.variantes).length && !variante) return stockTotal(p)
  return p.stock || 0
}

leerCarrito()
window.addEventListener('storage', (e) => {
  if (e.key === 'pb_carrito_v1') {
    leerCarrito()
    avisar()
  }
})
window.addEventListener('online', () => avisar())
window.addEventListener('offline', () => avisar())
