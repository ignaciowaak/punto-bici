export type GondolaId =
  | 'ofertas'
  | 'cascos'
  | 'infladores'
  | 'sillitas'
  | 'frenos'
  | 'camaras-bicis'
  | 'camaras-motos'
  | 'pedales'
  | 'ruedas'
  | 'ejes'
  | 'bolilleros'
  | 'transmision'
  | 'accesorios'
  | 'bicicletas'

export type GondolaMeta = {
  id: GondolaId
  label: string
  short: string
  kind: string
  promo?: boolean
  isBikes?: boolean
  nodeName: string
  anchorName: string
}

export const GONDOLAS: readonly GondolaMeta[] = [
  { id: 'ofertas', label: 'Ofertas', short: 'Ofertas', kind: 'offers', promo: true, nodeName: 'gondola_ofertas', anchorName: 'anchor_ofertas' },
  { id: 'cascos', label: 'Cascos', short: 'Cascos', kind: 'helmets', nodeName: 'gondola_cascos', anchorName: 'anchor_cascos' },
  { id: 'infladores', label: 'Infladores', short: 'Infladores', kind: 'pumps', nodeName: 'gondola_infladores', anchorName: 'anchor_infladores' },
  { id: 'sillitas', label: 'Sillitas de Bicis', short: 'Sillitas', kind: 'saddles', nodeName: 'gondola_sillitas', anchorName: 'anchor_sillitas' },
  { id: 'frenos', label: 'Frenos y Cambios', short: 'Frenos/Cambios', kind: 'brakes', nodeName: 'gondola_frenos', anchorName: 'anchor_frenos' },
  { id: 'camaras-bicis', label: 'Cámaras de Bicis', short: 'Cám. Bicis', kind: 'tubes_bike', nodeName: 'gondola_camaras-bicis', anchorName: 'anchor_camaras-bicis' },
  { id: 'camaras-motos', label: 'Cámaras de Motos', short: 'Cám. Motos', kind: 'tubes_moto', nodeName: 'gondola_camaras-motos', anchorName: 'anchor_camaras-motos' },
  { id: 'pedales', label: 'Pedales', short: 'Pedales', kind: 'pedals', nodeName: 'gondola_pedales', anchorName: 'anchor_pedales' },
  { id: 'ruedas', label: 'Ruedas y Cubiertas', short: 'Ruedas', kind: 'wheels', nodeName: 'gondola_ruedas', anchorName: 'anchor_ruedas' },
  { id: 'ejes', label: 'Ejes y Mazas', short: 'Ejes/Mazas', kind: 'hubs', nodeName: 'gondola_ejes', anchorName: 'anchor_ejes' },
  { id: 'bolilleros', label: 'Bolilleros y Cajas', short: 'Bolilleros', kind: 'bearings', nodeName: 'gondola_bolilleros', anchorName: 'anchor_bolilleros' },
  { id: 'transmision', label: 'Transmisión y Cadenas', short: 'Transmisión', kind: 'drive', nodeName: 'gondola_transmision', anchorName: 'anchor_transmision' },
  { id: 'accesorios', label: 'Accesorios y Taller', short: 'Accesorios', kind: 'acc', nodeName: 'gondola_accesorios', anchorName: 'anchor_accesorios' },
  { id: 'bicicletas', label: 'Bicicletas', short: 'Bicicletas', kind: 'bikes', isBikes: true, nodeName: 'gondola_bicicletas', anchorName: 'anchor_bicicletas' },
] as const

const SET_IDS = new Set<string>(GONDOLAS.map((g) => g.id))
const MAP_META = new Map<GondolaId, GondolaMeta>(GONDOLAS.map((g) => [g.id, g]))

export function esGondolaId(valor: unknown): valor is GondolaId {
  return typeof valor === 'string' && SET_IDS.has(valor)
}

const nombresEditados = new Map<GondolaId, GondolaMeta>()

export function actualizarNombresGondolasFijas(nombres: ReadonlyMap<string, string>) {
  nombresEditados.clear()
  for (const g of GONDOLAS) {
    const n = nombres.get(g.id)
    if (n && n !== g.label) nombresEditados.set(g.id, { ...g, label: n, short: n })
  }
}

export function gondolaPorId(id: string): GondolaMeta | undefined {
  return esGondolaId(id) ? nombresEditados.get(id) ?? MAP_META.get(id) : undefined
}

export type NodoEscena = {
  name?: string
  userData?: Record<string, unknown>
  parent?: NodoEscena | null
  children?: readonly NodoEscena[]
}

function idDesdeNombreNodo(nombre: string | undefined): string | null {
  if (!nombre || !nombre.startsWith('gondola_')) return null
  const candidato = nombre.slice('gondola_'.length)
  if (esGondolaId(candidato)) return candidato
  if (esSeccionDinamica(candidato)) return candidato
  return null
}

function esSeccionDinamica(valor: unknown): valor is string {
  return typeof valor === 'string' && ((valor.startsWith('cat-') && valor.length > 4) || (valor.startsWith('g-') && valor.length > 2))
}

/**
 * Orden de detección en runtime:
 * 1. Nombre exacto `gondola_<id>` en el nodo o en un ancestro.
 * 2. `userData.section` en el nodo o en un ancestro.
 */
export function detectarGondolaEnNodo(nodo: NodoEscena | null | undefined): string | null {
  if (!nodo) return null
  let cur: NodoEscena | null | undefined = nodo
  while (cur) {
    const porNombre = idDesdeNombreNodo(cur.name)
    if (porNombre) return porNombre
    cur = cur.parent
  }
  cur = nodo
  while (cur) {
    const sec = cur.userData?.section
    if (esGondolaId(sec) || esSeccionDinamica(sec)) return sec
    cur = cur.parent
  }
  return null
}

export function buscarNodosGondola<T extends NodoEscena>(raiz: T): Partial<Record<GondolaId, T>> {
  const hallados: Partial<Record<GondolaId, T>> = {}
  const recorrer = (n: T) => {
    const porNombre = idDesdeNombreNodo(n.name)
    if (porNombre && esGondolaId(porNombre) && !hallados[porNombre]) hallados[porNombre] = n
    else {
      const sec = n.userData?.section
      if (esGondolaId(sec) && !hallados[sec]) hallados[sec] = n
    }
    if (n.children) {
      for (const h of n.children) recorrer(h as T)
    }
  }
  recorrer(raiz)
  return hallados
}
