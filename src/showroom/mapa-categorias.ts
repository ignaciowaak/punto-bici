import { productoPublico } from '../../shared/arbol.ts'
import { resolverPrecio } from '../../shared/promos.ts'
import type { Categoria, Producto, Promo } from '../../shared/tipos.ts'
import { GONDOLAS, type GondolaId } from './gondolas.ts'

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

export function mapearProductosAGondolas(
  productos: readonly Producto[],
  categorias: Record<string, Categoria>,
  promos: readonly Promo[],
  ahora = Date.now(),
): Record<GondolaId, Producto[]> & Record<string, Producto[]> {
  const resultado = Object.fromEntries(GONDOLAS.map((g) => [g.id, [] as Producto[]])) as Record<GondolaId, Producto[]>

  const mapaCats = new Map(Object.entries(categorias))
  const visibles = productos
    .filter((p) => {
      if (!productoPublico(p, mapaCats)) return false
      const cat = categorias[p.catId]
      if (cat?.tipo === 'enlace') return false
      return true
    })
    .sort((a, b) => (a.orden ?? 9999) - (b.orden ?? 9999) || a.nombre.localeCompare(b.nombre, 'es'))

  const dinamicas = calcularGondolasDinamicas({ categorias, productos: visibles })
  const porDinamica: Record<string, Producto[]> = {}
  for (const g of dinamicas) porDinamica[g.id] = []

  for (const p of visibles) {
    const din = gondolaDinamicaDeProducto(p, categorias, dinamicas)
    if (din) {
      porDinamica[din].push(p)
    } else {
      const gondola = resolverGondolaPrincipal(p, categorias)
      resultado[gondola].push(p)
    }

    const precioRes = resolverPrecio(p, [...promos], ahora)
    if (precioRes.promo) {
      resultado.ofertas.push(p)
    }
  }

  return Object.assign(resultado, porDinamica)
}

/** Raíces ya cubiertas por las 14 góndolas fijas (incluye las que caen en el fallback accesorios). */
export const RAICES_CUBIERTAS = new Set(['bicicletas', 'repuestos', 'accesorios', 'indumentaria', 'servicios', 'ofertas'])

export type GondolaDinamica = {
  id: string
  label: string
  catId: string
  orden: number
  slot: number
}

export function idGondolaDinamica(catId: string): string {
  const slug = catId
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return 'cat-' + (slug || 'categoria')
}

function raizDe(catId: string, categorias: Record<string, Categoria>): Categoria | null {
  let cur: Categoria | undefined = categorias[catId]
  const vistos = new Set<string>()
  while (cur && !vistos.has(cur.id)) {
    vistos.add(cur.id)
    if (!cur.parentId) return cur
    cur = categorias[cur.parentId]
  }
  return null
}

function categoriaVisible(c: Categoria): boolean {
  return c.tipo !== 'enlace' && c.visible !== false && !c.archivado
}

/**
 * Góndolas dinámicas: cada categoría raíz que no está cubierta por las 14 fijas.
 * Sus hijas pertenecen a esa misma góndola. Visible solo si la raíz existe, es visible,
 * no está archivada y tiene al menos un producto público en su rama.
 */
export function calcularGondolasDinamicas(datos: {
  categorias: Record<string, Categoria>
  productos: readonly Producto[]
}): GondolaDinamica[] {
  const categorias = datos.categorias ?? {}
  const mapaCats = new Map(Object.entries(categorias))
  const conProducto = new Set<string>()
  for (const p of datos.productos ?? []) {
    if (!productoPublico(p, mapaCats)) continue
    const cat = categorias[p.catId]
    if (cat?.tipo === 'enlace') continue
    const raiz = raizDe(p.catId, categorias)
    if (raiz) conProducto.add(raiz.id)
  }

  const candidatas = Object.values(categorias).filter((c) => {
    if (c.parentId) return false
    if (RAICES_CUBIERTAS.has(norm(c.id))) return false
    if (!categoriaVisible(c)) return false
    return conProducto.has(c.id)
  })

  candidatas.sort((a, b) => (a.orden ?? 9999) - (b.orden ?? 9999) || a.nombre.localeCompare(b.nombre, 'es'))

  return candidatas.map((c, slot) => ({
    id: idGondolaDinamica(c.id),
    label: c.nombre,
    catId: c.id,
    orden: c.orden ?? 9999,
    slot,
  }))
}

export function gondolaDinamicaDeProducto(
  p: Producto,
  categorias: Record<string, Categoria>,
  dinamicas: readonly GondolaDinamica[],
): string | null {
  if (!dinamicas.length) return null
  const raiz = raizDe(p.catId, categorias)
  if (!raiz) return null
  const hit = dinamicas.find((g) => g.catId === raiz.id)
  return hit ? hit.id : null
}
