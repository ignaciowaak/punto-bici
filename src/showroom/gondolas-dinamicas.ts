import * as THREE from 'three'
import type { GondolaDinamica } from './mapa-categorias.ts'
import type { ProductoGondola } from './datos-gondolas.ts'

export type SlotGondola = {
  position: THREE.Vector3
  rotationY: number
}

/** Producto mínimo para poblar estantes: alcanza con lo que trae el catálogo del showroom. */
export type ProductoEstante = Pick<ProductoGondola, 'id' | 'nombre'> & { imageUrl?: string }

/** Medidas de la góndola dinámica (mismas proporciones que las góndolas de pared fijas). */
export const GONDOLA_DINAMICA = { W: 84, H: 88, D: 20, FLOOR: 30 } as const

/**
 * Slots libres reales del local (unidades cm, piso del salón y = 30).
 *
 * Los tres están sobre el lateral derecho del mostrador, mirando al pasillo derecho
 * (rotationY = +PI/2 => frente hacia +X, hacia las góndolas de la pared derecha).
 * Huella de cada uno: x 736..756, largo 84 sobre Z.
 * - Pasillo libre al frente (x 756..852, pared derecha): 96 cm.
 * - Detrás (x 736) quedan el mostrador (termina en x 734) o el paso central.
 * - No pisan anillos de piso, recorrido de Nacho, silla, taller, bicis ni góndolas fijas.
 * Entran 3 de forma limpia; si hay más categorías dinámicas quedan solo en las listas HTML.
 */
export function slotsLibres(): SlotGondola[] {
  const { FLOOR } = GONDOLA_DINAMICA
  const ry = Math.PI / 2
  return [
    { position: new THREE.Vector3(746, FLOOR, -1318), rotationY: ry },
    { position: new THREE.Vector3(746, FLOOR, -1175), rotationY: ry },
    { position: new THREE.Vector3(746, FLOOR, -985), rotationY: ry },
  ]
}

// ---------------------------------------------------------------- recursos compartidos
type Recursos = {
  whiteShelf: THREE.MeshStandardMaterial
  shelfBack: THREE.MeshStandardMaterial
  redMatte: THREE.MeshPhysicalMaterial
  black: THREE.MeshStandardMaterial
  hit: THREE.MeshBasicMaterial
  lado: THREE.BoxGeometry
  fondo: THREE.BoxGeometry
  estante: THREE.BoxGeometry
  zocalo: THREE.BoxGeometry
  signBox: THREE.BoxGeometry
  signPlane: THREE.PlaneGeometry
  hitBox: THREE.BoxGeometry
  cajaFoto: THREE.BoxGeometry
  frenteFoto: THREE.PlaneGeometry
  cajaMarca: THREE.BoxGeometry[]
  matsCaja: THREE.MeshStandardMaterial[]
  neumatico: THREE.TorusGeometry
  llanta: THREE.TorusGeometry
  linterna: THREE.CylinderGeometry
  lente: THREE.CylinderGeometry
  llave: THREE.BoxGeometry
  prenda: THREE.BoxGeometry
  prendaManga: THREE.BoxGeometry
  candadoCuerpo: THREE.BoxGeometry
  candadoArco: THREE.TorusGeometry
  bolso: THREE.BoxGeometry
  bolsoTapa: THREE.BoxGeometry
  botella: THREE.CylinderGeometry
  tapaBotella: THREE.CylinderGeometry
  cadena: THREE.TorusGeometry
  metal: THREE.MeshStandardMaterial
  goma: THREE.MeshStandardMaterial
  tela: THREE.MeshStandardMaterial[]
  plastico: THREE.MeshStandardMaterial[]
  luz: THREE.MeshStandardMaterial
}

let recursos: Recursos | null = null

function R(): Recursos {
  if (recursos) return recursos
  const { W, H, D } = GONDOLA_DINAMICA
  const sw = W * 0.94
  const sh = (sw * 160) / 1024
  const std = (color: string, roughness: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })
  recursos = {
    whiteShelf: std('#e5d8c4', 0.6),
    shelfBack: std('#e6d8c3', 0.74),
    redMatte: new THREE.MeshPhysicalMaterial({ color: '#85030f', roughness: 0.7, specularIntensity: 0.35 }),
    black: std('#181818', 0.52, 0.22),
    hit: new THREE.MeshBasicMaterial({ visible: false }),
    lado: new THREE.BoxGeometry(1.6, H, D),
    fondo: new THREE.BoxGeometry(W, H, 1.2),
    estante: new THREE.BoxGeometry(W, 1.4, D),
    zocalo: new THREE.BoxGeometry(W, 4, D - 1.5),
    signBox: new THREE.BoxGeometry(sw, sh, 1),
    signPlane: new THREE.PlaneGeometry(sw, sh),
    hitBox: new THREE.BoxGeometry(W, H + sh + 4, D),
    cajaFoto: new THREE.BoxGeometry(15, 17, 5),
    frenteFoto: new THREE.PlaneGeometry(13.4, 15.2),
    cajaMarca: [new THREE.BoxGeometry(14, 9, 9), new THREE.BoxGeometry(12, 11, 8), new THREE.BoxGeometry(16, 7.5, 9)],
    matsCaja: [std('#d9c7a3', 0.84), new THREE.MeshPhysicalMaterial({ color: '#78030e', roughness: 0.74, specularIntensity: 0.3 }), std('#2b2b2e', 0.68), std('#e3d8c6', 0.68)],
    neumatico: new THREE.TorusGeometry(7.2, 1.9, 8, 24),
    llanta: new THREE.TorusGeometry(5.2, 0.55, 6, 24),
    linterna: new THREE.CylinderGeometry(2.2, 2.4, 11, 12),
    lente: new THREE.CylinderGeometry(2.6, 2.2, 2, 12),
    llave: new THREE.BoxGeometry(2.2, 13, 0.8),
    prenda: new THREE.BoxGeometry(15, 3.2, 11),
    prendaManga: new THREE.BoxGeometry(4, 2.6, 9),
    candadoCuerpo: new THREE.BoxGeometry(7, 6, 2.4),
    candadoArco: new THREE.TorusGeometry(2.6, 0.7, 6, 14, Math.PI),
    bolso: new THREE.BoxGeometry(15, 10, 8),
    bolsoTapa: new THREE.BoxGeometry(15.4, 2.2, 8.4),
    botella: new THREE.CylinderGeometry(2.6, 2.8, 12, 12),
    tapaBotella: new THREE.CylinderGeometry(1.3, 1.3, 2, 10),
    cadena: new THREE.TorusGeometry(5.4, 1.3, 6, 20),
    metal: std('#c9ccd1', 0.3, 0.9),
    goma: std('#1c1c1e', 0.92),
    tela: [std('#7c030e', 0.86), std('#24211f', 0.86), std('#304f78', 0.86)],
    plastico: [std('#b0060c', 0.45), std('#1a1b1f', 0.45), std('#d5ae50', 0.5)],
    luz: std('#202022', 0.4, 0.3),
  }
  return recursos
}

function marcarCompartido(o: THREE.Object3D) {
  o.userData.compartido = true
}

// ---------------------------------------------------------------- cartel
function texturaCartel(texto: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 160
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#151515'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#C8102E'
    ctx.fillRect(0, canvas.height - 18, canvas.width, 18)
    ctx.fillStyle = '#fff'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const up = texto.toUpperCase()
    let size = 82
    ctx.font = '900 ' + size + 'px Arial, Helvetica, sans-serif'
    while (ctx.measureText(up).width > canvas.width - 64 && size > 28) {
      size -= 4
      ctx.font = '900 ' + size + 'px Arial, Helvetica, sans-serif'
    }
    ctx.fillText(up, canvas.width / 2, canvas.height / 2 - 4)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

// ---------------------------------------------------------------- fotos (lazy + caché)
type EntradaFoto = { tex: THREE.Texture | null; refs: number; estado: 'cargando' | 'ok' | 'error'; esperando: Set<(t: THREE.Texture | null) => void> }
const cacheFotos = new Map<string, EntradaFoto>()
let loader: THREE.TextureLoader | null = null

/** Miniatura chica: si es Cloudinary, fuerza w_256. */
export function urlMiniatura(url: string): string {
  const marca = '/image/upload/'
  const i = url.indexOf(marca)
  if (!url.startsWith('https://res.cloudinary.com/') || i < 0) return url
  const partes = url.slice(i + marca.length).split('/')
  while (partes.length > 1 && (partes[0].includes('_') || partes[0].includes(',')) && !/^v\d+$/.test(partes[0])) partes.shift()
  return url.slice(0, i + marca.length) + 'f_auto,q_auto,c_limit,w_256/' + partes.join('/')
}

function adquirirFoto(url: string, cb: (t: THREE.Texture | null) => void): EntradaFoto {
  let e = cacheFotos.get(url)
  if (!e) {
    e = { tex: null, refs: 0, estado: 'cargando', esperando: new Set() }
    cacheFotos.set(url, e)
    const entrada = e
    if (!loader) {
      loader = new THREE.TextureLoader()
      loader.setCrossOrigin('anonymous')
    }
    loader.load(
      url,
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = 4
        entrada.tex = t
        entrada.estado = 'ok'
        for (const f of entrada.esperando) f(t)
        entrada.esperando.clear()
      },
      undefined,
      () => {
        entrada.estado = 'error'
        for (const f of entrada.esperando) f(null)
        entrada.esperando.clear()
      },
    )
  }
  e.refs++
  if (e.estado === 'ok') cb(e.tex)
  else if (e.estado === 'error') cb(null)
  else e.esperando.add(cb)
  return e
}

function liberarFoto(url: string) {
  const e = cacheFotos.get(url)
  if (!e) return
  e.refs--
  if (e.refs <= 0) {
    e.tex?.dispose()
    e.esperando.clear()
    cacheFotos.delete(url)
  }
}

/** Solo diagnóstico/QA: cantidad de texturas de producto en caché. */
export function fotosEnCache(): number {
  return cacheFotos.size
}

// ---------------------------------------------------------------- props por categoría
export type TipoProp = 'rueda' | 'linterna' | 'llave' | 'prenda' | 'candado' | 'bolso' | 'botella' | 'cadena' | 'caja'

export function tipoPropParaCategoria(texto: string): TipoProp {
  const t = texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  if (/cubierta|llanta|neumatic|rueda|rodado|camara/.test(t)) return 'rueda'
  if (/luz|luces|linterna|farol|ilumin/.test(t)) return 'linterna'
  if (/herramient|llave|taller|inflador|bomba/.test(t)) return 'llave'
  if (/ropa|indument|guante|remera|camiseta|calza|short|gorra|medias/.test(t)) return 'prenda'
  if (/candado|seguridad|traba|linga/.test(t)) return 'candado'
  if (/bolso|alforja|mochila|bolsa|canasto/.test(t)) return 'bolso'
  if (/lubric|limpieza|aceite|desengras|botella|bidon/.test(t)) return 'botella'
  if (/cadena/.test(t)) return 'cadena'
  return 'caja'
}

function malla(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat)
  m.position.set(x, y, z)
  m.castShadow = true
  m.receiveShadow = true
  marcarCompartido(m)
  return m
}

/** Prop procedural apoyado en y=0, centrado en x/z. Geometrías y materiales compartidos. */
function crearProp(tipo: TipoProp, variante: number): THREE.Group {
  const r = R()
  const g = new THREE.Group()
  const v = Math.abs(variante)
  switch (tipo) {
    case 'rueda': {
      const t = malla(r.neumatico, r.goma, 0, 9.1, 0)
      g.add(t, malla(r.llanta, r.metal, 0, 9.1, 0))
      break
    }
    case 'linterna': {
      const cuerpo = malla(r.linterna, r.luz, 0, 5.5, 0)
      g.add(cuerpo, malla(r.lente, r.plastico[v % 3], 0, 12, 0))
      break
    }
    case 'llave': {
      const a = malla(r.llave, r.metal, -1.6, 6.5, 0)
      a.rotation.z = 0.18
      const b = malla(r.llave, r.metal, 1.8, 6.5, 0.6)
      b.rotation.z = -0.22
      g.add(a, b)
      break
    }
    case 'prenda': {
      g.add(malla(r.prenda, r.tela[v % 3], 0, 1.6, 0))
      g.add(malla(r.prenda, r.tela[(v + 1) % 3], 0, 4.8, 0))
      g.add(malla(r.prendaManga, r.tela[v % 3], 5.2, 3.2, 0.4))
      break
    }
    case 'candado': {
      g.add(malla(r.candadoCuerpo, r.plastico[v % 2], 0, 3, 0))
      g.add(malla(r.candadoArco, r.metal, 0, 6, 0))
      break
    }
    case 'bolso': {
      g.add(malla(r.bolso, r.tela[(v + 1) % 3], 0, 5, 0))
      g.add(malla(r.bolsoTapa, r.tela[0], 0, 10.4, 0))
      break
    }
    case 'botella': {
      g.add(malla(r.botella, r.plastico[v % 3], 0, 6, 0))
      g.add(malla(r.tapaBotella, r.black, 0, 13, 0))
      break
    }
    case 'cadena': {
      const c = malla(r.cadena, r.metal, 0, 1.3, 0)
      c.rotation.x = Math.PI / 2
      const c2 = malla(r.cadena, r.metal, 0.6, 3.6, 0.3)
      c2.rotation.x = Math.PI / 2
      g.add(c, c2)
      break
    }
    default: {
      const geo = r.cajaMarca[v % 3]
      const alto = (geo.parameters as { height: number }).height
      g.add(malla(geo, r.matsCaja[v % 4], 0, alto / 2, 0))
      if (v % 2 === 0) {
        const geo2 = r.cajaMarca[(v + 1) % 3]
        const alto2 = (geo2.parameters as { height: number }).height
        g.add(malla(geo2, r.matsCaja[(v + 2) % 4], 0.6, alto + alto2 / 2, 0))
      }
    }
  }
  return g
}

/** Caja con la foto real del producto al frente. Si la foto falla queda la caja de marca (prop genérico). */
function crearCajaFoto(p: ProductoEstante, variante: number, urls: string[]): THREE.Group {
  const r = R()
  const g = new THREE.Group()
  g.add(malla(r.cajaFoto, r.matsCaja[variante % 2 === 0 ? 3 : 0], 0, 8.5, 0))
  const url = urlMiniatura(p.imageUrl ?? '')
  if (!url) return g
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.62 })
  const frente = new THREE.Mesh(r.frenteFoto, mat)
  frente.position.set(0, 8.6, 2.56)
  frente.visible = false
  marcarCompartido(frente)
  g.add(frente)
  urls.push(url)
  g.userData.fotoUrl = url
  adquirirFoto(url, (t) => {
    if (!t || g.userData.descartado) return
    mat.map = t
    mat.needsUpdate = true
    frente.visible = true
  })
  g.userData.fotoMat = mat
  return g
}

const MAX_PIEZAS = 12
const MIN_PIEZAS = 9
const NIVELES = [4.7, 31.7, 58.7]

function firmaProductos(productos: readonly ProductoEstante[]): string {
  let s = ''
  for (let i = 0; i < Math.min(productos.length, MAX_PIEZAS); i++) s += productos[i].id + '|' + (productos[i].imageUrl ?? '') + ';'
  return s + '#' + productos.length
}

function limpiarProductos(g: THREE.Group) {
  const previo = g.userData.productosGrupo as THREE.Group | undefined
  if (!previo) return
  previo.traverse((o) => {
    o.userData.descartado = true
    const mat = o.userData.fotoMat as THREE.Material | undefined
    mat?.dispose()
    if (o instanceof THREE.InstancedMesh) o.dispose()
  })
  for (const url of (previo.userData.fotoUrls as string[] | undefined) ?? []) liberarFoto(url)
  g.remove(previo)
  delete g.userData.productosGrupo
}

/**
 * Llena los estantes de una góndola dinámica con piezas 3D de su categoría.
 * - Hasta 12 piezas: cajas con la foto real del producto; sin foto (o si falla) prop de la categoría.
 * - Mezcla props de la categoría y completa con ellos si hay pocos productos: nunca queda vacía.
 * - Idempotente: si los productos no cambiaron no reconstruye nada.
 */
export function poblarGondolaDinamica(g: THREE.Group, productos: readonly ProductoEstante[] = []): void {
  const firma = firmaProductos(productos)
  if (g.userData.firmaProductos === firma && g.userData.productosGrupo) return
  limpiarProductos(g)
  g.userData.firmaProductos = firma

  const section = String(g.userData.section ?? '')
  const tipo = tipoPropParaCategoria(String(g.userData.label ?? '') + ' ' + section.replace(/^cat-/, ' ').replace(/-/g, ' '))
  const lista = productos.slice(0, MAX_PIEZAS)
  const total = Math.min(MAX_PIEZAS, Math.max(MIN_PIEZAS, lista.length))
  const cont = new THREE.Group()
  cont.name = 'productos_' + section
  const urls: string[] = []

  // Plan: productos (foto o prop) + 1 prop de categoría intercalado cada 3 piezas cuando hay lugar.
  type Pieza = { clase: 'foto' | 'prop'; p?: ProductoEstante }
  const plan: Pieza[] = []
  let ip = 0
  while (plan.length < total) {
    if (ip < lista.length) {
      const p = lista[ip++]
      plan.push(p.imageUrl ? { clase: 'foto', p } : { clase: 'prop', p })
      if (ip % 3 === 0 && ip < lista.length && plan.length < total - 1 && lista.length < total) plan.push({ clase: 'prop' })
    } else {
      plan.push({ clase: 'prop' })
    }
  }

  const porNivel = Math.ceil(plan.length / NIVELES.length)
  const { W } = GONDOLA_DINAMICA
  plan.forEach((pieza, i) => {
    const nivel = Math.min(NIVELES.length - 1, Math.floor(i / porNivel))
    const enNivel = Math.min(porNivel, plan.length - nivel * porNivel)
    const k = i - nivel * porNivel
    const paso = (W - 14) / enNivel
    const x = -(W - 14) / 2 + paso * (k + 0.5)
    const piezaObj = pieza.clase === 'foto' && pieza.p ? crearCajaFoto(pieza.p, i, urls) : crearProp(tipo, i)
    piezaObj.position.set(x, NIVELES[nivel], 1.2)
    piezaObj.rotation.y = ((i % 3) - 1) * 0.08
    if (pieza.p) piezaObj.userData.productoId = pieza.p.id
    cont.add(piezaObj)
  })
  cont.userData.fotoUrls = urls
  cont.traverse((o) => {
    o.userData.section = section
  })
  g.add(cont)
  g.userData.productosGrupo = cont
  g.userData.tipoProp = tipo
}

// ---------------------------------------------------------------- góndola
/**
 * Góndola paramétrica para categorías dinámicas, mismo estilo que las 14 fijas.
 * El tercer parámetro es opcional: si viene, puebla los estantes.
 */
export function crearGondolaDinamica(def: GondolaDinamica, slot: SlotGondola, productos?: readonly ProductoEstante[]): THREE.Group {
  const r = R()
  const { W, H, D } = GONDOLA_DINAMICA
  const g = new THREE.Group()
  g.name = 'gondola_' + def.id
  g.userData.section = def.id
  g.userData.dinamica = true
  g.userData.slot = def.slot
  g.userData.label = def.label
  g.position.copy(slot.position)
  g.rotation.y = slot.rotationY

  for (const s of [-1, 1]) {
    const p = malla(r.lado, r.whiteShelf, s * (W / 2 - 0.8), H / 2, 0)
    g.add(p)
  }
  g.add(malla(r.fondo, r.shelfBack, 0, H / 2, -D / 2 + 0.6))
  for (const y of [4, 31, 58, H - 1.2]) g.add(malla(r.estante, r.whiteShelf, 0, y, 0))
  g.add(malla(r.zocalo, r.redMatte, 0, 2, 0))

  const sw = W * 0.94
  const sh = (sw * 160) / 1024
  const tex = texturaCartel(def.label)
  const signMat = new THREE.MeshBasicMaterial({ map: tex })
  const sign = new THREE.Mesh(r.signPlane, signMat)
  sign.position.set(0, H + sh * 0.56, D / 2 - 0.5)
  marcarCompartido(sign)
  g.add(sign)
  const signBox = malla(r.signBox, r.black, 0, H + sh * 0.56, D / 2 - 1.1)
  g.add(signBox)

  const hit = new THREE.Mesh(r.hitBox, r.hit)
  hit.position.set(0, (H + sh + 4) / 2, 0)
  hit.userData.section = def.id
  marcarCompartido(hit)
  g.add(hit)

  const anchor = new THREE.Object3D()
  anchor.name = 'ancla_' + def.id
  anchor.position.set(0, H + sh + 8, D / 2 + 4)
  g.add(anchor)
  g.userData.highlightAnchor = anchor
  g.userData.labelAnchor = anchor
  g.userData.sign = sign
  g.userData.signBox = signBox
  g.userData.island = false

  poblarGondolaDinamica(g, productos ?? [])

  g.traverse((o) => {
    if (o instanceof THREE.Mesh) o.userData.section = def.id
  })
  return g
}

/**
 * Libera solo lo propio de esta góndola: textura/material del cartel, materiales de foto
 * y referencias a fotos en caché. Geometrías y materiales compartidos no se tocan.
 */
export function disposeGondolaDinamica(g: THREE.Object3D) {
  if (g instanceof THREE.Group) limpiarProductos(g)
  const sign = g.userData.sign as THREE.Mesh | undefined
  if (sign) {
    const mat = sign.material as THREE.MeshBasicMaterial
    mat.map?.dispose()
    mat.dispose()
  }
  g.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    if (o.userData.compartido) return
    o.geometry?.dispose()
  })
}
