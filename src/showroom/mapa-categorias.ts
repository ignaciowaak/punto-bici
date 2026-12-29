import { productoPublico } from '../../shared/arbol.ts'
import { resolverPrecio } from '../../shared/promos.ts'
import type { Categoria, GondolaConfig, Producto, Promo } from '../../shared/tipos.ts'
import { GONDOLAS, type GondolaId, type GondolaMeta } from './gondolas.ts'

function norm(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

const CATS_BICICLETAS = new Set(['bicicletas', 'mtb', 'ruta', 'urbana', 'infantiles', 'electricas'])

const CATS_FRENOS = new Set([
  'frenos',
  'cables-freno',
  'cables-cambio',
  'pastillas',
  'discos',
  'calipers',
  'manetas',
  'zapatas',
  'liquido',
])

const CATS_SILLITAS = new Set(['sillines', 'asientos', 'fundas-asiento'])
const CATS_INFLADORES = new Set(['bombas', 'infladores'])
const CATS_CASCOS = new Set(['cascos'])
const CATS_PEDALES = new Set(['pedales'])
const CATS_RUEDAS = new Set([
  'cubiertas',
  'combos-cubierta',
  'parches',
  'valvulas',
  'cubiertas-y-camaras',
  'ruedas-armadas',
  'llantas',
  'rayos',
])
const CATS_EJES = new Set(['ejes', 'mazas', 'ruedas-y-mazas'])
const CATS_BOLILLEROS = new Set(['juegos-direccion', 'bolilleros', 'cajas-pedaleras'])
const CATS_TRANSMISION = new Set([
  'transmision',
  'cadenas',
  'cassettes',
  'platos-y-bielas',
  'cambios-traseros',
  'cambios-delanteros',
  'palancas-cambio',
])

function textoProducto(p: Producto): string {
  return norm(
    [p.nombre, p.dato ?? '', p.descripcionCorta ?? '', p.slug ?? '', ...(p.palabras ?? [])].join(' '),
  )
}

function esCamaraDeMoto(texto: string): boolean {
  return /\b(moto|motos|motocicleta|motocicletas)\b/.test(texto)
}

/**
 * Resuelve la góndola principal de un producto visible según las 4 definiciones confirmadas:
 * 1. `sillitas` = asientos / sillines de bici.
 * 2. `frenos` = cables de freno/cambio + todos los frenos no-cable (pastillas, discos, herraduras, calipers, manetas, zapatas, líquido).
 * 3. `bicicletas` = bicicletas completas (categoría `bicicletas` y sus hijas).
 * 4. `accesorios` = fallback para todo otro producto visible.
 */
export function resolverGondolaPrincipal(p: Producto, categorias?: Record<string, Categoria>): GondolaId {
  const catId = norm(p.catId || '')
  const catPath = (p.catPath ?? []).map(norm)
  const todosIds = new Set<string>([catId, ...catPath].filter(Boolean))

  // También sumar el parentId desde el diccionario de categorías por si catPath viene incompleto
  if (categorias && p.catId) {
    let cur: Categoria | undefined = categorias[p.catId]
    const vistos = new Set<string>()
    while (cur && !vistos.has(cur.id)) {
      vistos.add(cur.id)
      todosIds.add(norm(cur.id))
      cur = cur.parentId ? categorias[cur.parentId] : undefined
    }
  }

  const texto = textoProducto(p)

  // 1. Cámaras (bicis vs motos)
  const esCamaraPorCat = catId === 'camaras' || todosIds.has('camaras')
  const esComboCubierta = catId === 'combos-cubierta' || catId === 'cubiertas'
  const esCamaraPorTexto = !esComboCubierta && /\bcamaras?\b/.test(texto) && !/\bcubiertas?\b/.test(texto)
  if (esCamaraPorCat || esCamaraPorTexto) {
    return esCamaraDeMoto(texto) ? 'camaras-motos' : 'camaras-bicis'
  }

  // 2. Categoría directa (prioridad sobre ancestros para no pisar hijas como cables-cambio o pedales bajo transmision)
  if (CATS_BICICLETAS.has(catId)) return 'bicicletas'
  if (CATS_FRENOS.has(catId)) return 'frenos'
  if (CATS_SILLITAS.has(catId)) return 'sillitas'
  if (CATS_INFLADORES.has(catId)) return 'infladores'
  if (CATS_CASCOS.has(catId)) return 'cascos'
  if (CATS_PEDALES.has(catId)) return 'pedales'
  if (CATS_BOLILLEROS.has(catId)) return 'bolilleros'
  if (CATS_EJES.has(catId)) return 'ejes'
  if (CATS_RUEDAS.has(catId)) return 'ruedas'
  if (CATS_TRANSMISION.has(catId)) return 'transmision'

  // 3. Ancestros específicos que engloban toda su rama (bicicletas completas y frenos)
  if (todosIds.has('bicicletas')) return 'bicicletas'
  if (todosIds.has('frenos')) return 'frenos'

  // 4. Reglas por texto para productos en categorías genéricas (otros-repuestos, accesorios, etc.)
  if (/\b(bolilleros?|ruleman(?:es)?|rodamientos?|cajas?\s+pedaleras?|pedalier)\b/.test(texto)) return 'bolilleros'
  if (/\b(cables?|fundas?)\b/.test(texto) && /\b(frenos?|cambios?)\b/.test(texto)) return 'frenos'
  if (/\b(herraduras?|pastillas?\s+de\s+freno|calipers?|v-?brake|zapatas?\s+de\s+freno|discos?\s+de\s+freno|manetas?\s+de\s+freno|frenos?\s+a\s+disco)\b/.test(texto)) {
    return 'frenos'
  }
  if (/\b(inflador(?:es)?|bomba\s+de\s+pie|mini\s+bomba)\b/.test(texto)) return 'infladores'
  if (/\b(sillin(?:es)?|asientos?|funda\s+de\s+asiento)\b/.test(texto) && !/\b(abrazadera|tija|vela|ca[nñ]o)\b/.test(texto)) {
    return 'sillitas'
  }
  if (/\bcascos?\b/.test(texto)) return 'cascos'
  if (/\bpedales?\b/.test(texto)) return 'pedales'

  // 5. Fallback: Accesorios y Taller
  return 'accesorios'
}

export type GondolaDinamica = {
  id: string
  label: string
  catId: string
  orden: number
  slot: number
}

/**
 * Las 14 góndolas iniciales, derivadas del mapeo histórico por categoría.
 * Las dos góndolas de cámaras comparten la categoría «cámaras»; el nombre del
 * producto distingue bicicleta de moto.
 */
export function gondolasPorDefecto(): Record<string, GondolaConfig> {
  const cats: Partial<Record<GondolaId, string[]>> = {
    ofertas: [],
    cascos: [...CATS_CASCOS],
    infladores: [...CATS_INFLADORES],
    sillitas: [...CATS_SILLITAS],
    frenos: [...CATS_FRENOS],
    'camaras-bicis': ['camaras'],
    'camaras-motos': ['camaras'],
    pedales: [...CATS_PEDALES],
    ruedas: [...CATS_RUEDAS],
    ejes: [...CATS_EJES],
    bolilleros: [...CATS_BOLILLEROS],
    transmision: [...CATS_TRANSMISION].filter((c) => c !== 'pedales' && c !== 'cables-cambio'),
    accesorios: ['accesorios'],
    bicicletas: [...CATS_BICICLETAS],
  }
  const out: Record<string, GondolaConfig> = {}
  GONDOLAS.forEach((g, i) => {
    const cfg: GondolaConfig = {
      id: g.id,
      nombre: g.label,
      orden: i,
      fija: true,
      categorias: Object.fromEntries((cats[g.id] ?? []).map((c) => [c, true])),
    }
    if (g.id === 'accesorios') cfg.rol = 'respaldo'
    if (g.id === 'ofertas') cfg.rol = 'ofertas'
    if (g.id === 'bicicletas') cfg.rol = 'bicicletas'
    out[g.id] = cfg
  })
  return out
}

export function hayGondolasGuardadas(g: Record<string, GondolaConfig> | null | undefined): g is Record<string, GondolaConfig> {
  return Boolean(g && typeof g === 'object' && Object.keys(g).length)
}

export function listarGondolas(g?: Record<string, GondolaConfig> | null): GondolaConfig[] {
  const fuente = hayGondolasGuardadas(g) ? g : gondolasPorDefecto()
  return Object.entries(fuente)
    .filter(([, v]) => v && typeof v === 'object' && typeof v.nombre === 'string')
    .map(([id, v]) => ({ ...v, id, categorias: v.categorias ?? {} }))
    .sort((a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0) || a.nombre.localeCompare(b.nombre, 'es'))
}

function mismasCategorias(a: Record<string, boolean> | undefined, b: Record<string, boolean> | undefined): boolean {
  const ka = Object.keys(a ?? {}).filter((k) => a![k] === true).sort()
  const kb = Object.keys(b ?? {}).filter((k) => b![k] === true).sort()
  return ka.length === kb.length && ka.every((k, i) => k === kb[i])
}

/** Cadena desde la categoría del producto hasta la raíz: la más específica primero. */
function cadenaCategorias(p: Producto, categorias?: Record<string, Categoria>): string[] {
  const out: string[] = []
  const add = (id: string | null | undefined) => {
    if (id && !out.includes(id)) out.push(id)
  }
  add(p.catId)
  let cur = categorias && p.catId ? categorias[p.catId]?.parentId : null
  const vistos = new Set<string>()
  while (cur && !vistos.has(cur)) {
    vistos.add(cur)
    add(cur)
    cur = categorias?.[cur]?.parentId
  }
  for (const c of [...(p.catPath ?? [])].reverse()) add(c)
  return out
}

export type DatosGondolas = {
  categorias: Record<string, Categoria>
  productos: readonly Producto[]
  gondolas?: Record<string, GondolaConfig> | null
  promos?: readonly Promo[]
}

/**
 * Ubicación principal del producto en el showroom.
 * 1. producto.gondola activa. 2. categoría más específica (empate: orden). 3. respaldo.
 * Con el nodo vacío conserva exactamente el algoritmo histórico.
 */
export function resolverGondolaProducto(
  p: Producto,
  categorias: Record<string, Categoria> | undefined,
  guardadas?: Record<string, GondolaConfig> | null,
  preparadas?: GondolaConfig[],
): string {
  const lista = preparadas ?? listarGondolas(guardadas)
  const activas = new Map(lista.filter((g) => !g.archivada).map((g) => [g.id, g]))
  if (p.gondola && activas.has(p.gondola)) return p.gondola

  const respaldo = lista.find((g) => !g.archivada && g.rol === 'respaldo')?.id ?? activas.get('accesorios')?.id ?? 'accesorios'
  if (!hayGondolasGuardadas(guardadas)) {
    const legacy = resolverGondolaPrincipal(p, categorias)
    return activas.has(legacy) ? legacy : respaldo
  }

  for (const c of cadenaCategorias(p, categorias)) {
    const matches = lista.filter((g) => !g.archivada && g.rol !== 'ofertas' && g.categorias?.[c] === true)
    if (!matches.length) continue
    const bici = matches.find((g) => g.id === 'camaras-bicis')
    const moto = matches.find((g) => g.id === 'camaras-motos')
    if (bici && moto) return esCamaraDeMoto(textoProducto(p)) ? moto.id : bici.id
    // Las categorías genéricas de respaldo no impiden usar las reglas históricas por texto.
    const especifica = matches.filter((g) => g.rol !== 'respaldo')
    if (especifica.length) return especifica[0].id
  }

  // Conserva la clasificación histórica por nombre mientras esa góndola fija mantenga sus categorías iniciales.
  const legacy = resolverGondolaPrincipal(p, categorias)
  if (legacy !== 'accesorios') {
    const g = activas.get(legacy)
    if (g?.fija && mismasCategorias(g.categorias, gondolasPorDefecto()[legacy]?.categorias)) {
      // Solo si el resultado histórico vino de una regla por texto o de un ancestro no asignado.
      const directas = gondolasPorDefecto()[legacy]?.categorias ?? {}
      const porCategoriaHistorica = cadenaCategorias(p, categorias).some((c) => directas[c])
      if (!porCategoriaHistorica) return legacy
    }
  }
  return respaldo
}

function productosParaShowroom(productos: readonly Producto[], categorias: Record<string, Categoria>): Producto[] {
  const mapaCats = new Map(Object.entries(categorias))
  return productos.filter((p) => {
    if (!productoPublico(p, mapaCats)) return false
    return categorias[p.catId]?.tipo !== 'enlace'
  })
}

export function mapearProductosAGondolas(
  productos: readonly Producto[],
  categorias: Record<string, Categoria>,
  promos: readonly Promo[],
  ahora = Date.now(),
  guardadas?: Record<string, GondolaConfig> | null,
): Record<GondolaId, Producto[]> & Record<string, Producto[]> {
  const lista = listarGondolas(guardadas)
  const resultado = Object.fromEntries(GONDOLAS.map((g) => [g.id, [] as Producto[]])) as Record<GondolaId, Producto[]> & Record<string, Producto[]>
  for (const g of lista) if (!resultado[g.id]) resultado[g.id] = []

  const visibles = productosParaShowroom(productos, categorias)
    .sort((a, b) => (a.orden ?? 9999) - (b.orden ?? 9999) || a.nombre.localeCompare(b.nombre, 'es'))
  const ofertas = lista.filter((g) => !g.archivada && g.rol === 'ofertas')

  for (const p of visibles) {
    const gondola = resolverGondolaProducto(p, categorias, guardadas, lista)
    const destinos = new Set<string>([gondola])
    if (!(p.gondola && gondola === p.gondola) && hayGondolasGuardadas(guardadas)) {
      // Un producto se ve en TODAS las góndolas que incluyen su categoría (o un ancestro)
      // y además en la que tendría sin las góndolas creadas por Noe (su lugar de siempre).
      const cadena = cadenaCategorias(p, categorias)
      for (const g of lista) {
        if (g.archivada || g.rol === 'ofertas' || g.rol === 'respaldo' || g.fija) continue
        if (cadena.some((c) => g.categorias?.[c] === true)) destinos.add(g.id)
      }
      const fijas = lista.filter((g) => g.fija)
      const fijasGuardadas = Object.fromEntries(fijas.map((g) => [g.id, g]))
      destinos.add(resolverGondolaProducto({ ...p, gondola: undefined }, categorias, fijasGuardadas, fijas))
    }
    for (const id of destinos) {
      if (!resultado[id]) resultado[id] = []
      resultado[id].push(p)
    }

    const precioRes = resolverPrecio(p, [...promos], ahora)
    if (precioRes.promo) {
      for (const o of ofertas) if (!destinos.has(o.id)) resultado[o.id].push(p)
    }
  }
  return resultado
}

function visiblesDe(datos: DatosGondolas): Map<string, number> {
  const categorias = datos.categorias ?? {}
  const lista = listarGondolas(datos.gondolas)
  const counts = new Map<string, number>()
  const ofertas = lista.filter((g) => !g.archivada && g.rol === 'ofertas')
  for (const p of productosParaShowroom(datos.productos ?? [], categorias)) {
    const id = resolverGondolaProducto(p, categorias, datos.gondolas, lista)
    counts.set(id, (counts.get(id) ?? 0) + 1)
    if (ofertas.length && datos.promos && resolverPrecio(p, [...datos.promos]).promo) {
      for (const o of ofertas) if (o.id !== id) counts.set(o.id, (counts.get(o.id) ?? 0) + 1)
    }
  }
  return counts
}

/** Góndolas creadas desde el Admin, activas y con productos públicos. */
export function calcularGondolasDinamicas(datos: DatosGondolas): GondolaDinamica[] {
  if (!hayGondolasGuardadas(datos.gondolas)) return []
  const counts = visiblesDe(datos)
  return listarGondolas(datos.gondolas)
    .filter((g) => !esGondolaFija(g) && !g.archivada && (counts.get(g.id) ?? 0) > 0)
    .map((g, slot) => ({
      id: g.id,
      label: g.nombre,
      catId: Object.keys(g.categorias ?? {}).find((c) => g.categorias[c]) ?? '',
      orden: Number(g.orden) || 0,
      slot,
    }))
}

export function esGondolaFija(g: GondolaConfig): boolean {
  return GONDOLAS.some((f) => f.id === g.id)
}

/**
 * Secciones visibles, con los nombres editados. Sin nodo guardado mantiene las 14 fijas
 * exactamente como antes. Con configuración guardada oculta las archivadas y las vacías.
 */
export function calcularSeccionesShowroom(datos: DatosGondolas | null | undefined): (GondolaMeta | GondolaDinamica)[] {
  if (!datos || !hayGondolasGuardadas(datos.gondolas)) return [...GONDOLAS]
  const counts = visiblesDe(datos)
  const dinamicas = new Map<string, GondolaDinamica>()
  calcularGondolasDinamicas(datos).forEach((d) => dinamicas.set(d.id, d))
  const out: (GondolaMeta | GondolaDinamica)[] = []
  for (const g of listarGondolas(datos.gondolas)) {
    if (g.archivada || !(counts.get(g.id) ?? 0)) continue
    const fija = GONDOLAS.find((f) => f.id === g.id)
    if (fija) out.push(fija.label === g.nombre ? fija : { ...fija, label: g.nombre, short: g.nombre })
    else {
      const d = dinamicas.get(g.id)
      if (d) out.push(d)
    }
  }
  return out
}

/** Ubicación principal para el buscador. Ofertas solo se suma como exposición adicional. */
export function ubicacionGondolaProducto(p: Producto, datos: DatosGondolas): { id: string; label: string; href: string } | null {
  const lista = listarGondolas(datos.gondolas)
  let id = resolverGondolaProducto(p, datos.categorias, datos.gondolas, lista)
  let g = lista.find((x) => x.id === id)
  if (g?.rol === 'ofertas') {
    const copia: Producto = { ...p }
    delete copia.gondola
    // Evita que la ubicación principal sea Ofertas.
    const sinOfertas: Record<string, GondolaConfig> = Object.fromEntries(
      lista.map((x) => [x.id, x.rol === 'ofertas' ? { ...x, archivada: true } : x]),
    )
    if (hayGondolasGuardadas(datos.gondolas)) id = resolverGondolaProducto(copia, datos.categorias, sinOfertas)
    else id = resolverGondolaPrincipal(copia, datos.categorias)
    g = lista.find((x) => x.id === id)
  }
  if (!g || g.archivada) {
    const respaldo = lista.find((x) => !x.archivada && x.rol === 'respaldo')
    if (!respaldo) return null
    g = respaldo
    id = respaldo.id
  }
  return { id, label: g.nombre, href: '/?gondola=' + encodeURIComponent(id) }
}
