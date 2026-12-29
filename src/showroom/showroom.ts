import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { formatPrecio } from '../../shared/formato.ts'
import { getDatos } from '../estado.ts'
import { resolverResenasShowroom } from './resenas.ts'
import { fusionarMallasEstaticas, mostrarGrupoFusionado } from './fusionar-estaticos.ts'
import { buildClientes, type ClienteRef } from './clientes-showroom.ts'
import { buildEntornoNoche, type NocheRef } from './entorno-noche.ts'
import { ajustarNavidadNoche, buildArbolNavidad, buildCampanita, type NavidadRef } from './navidad-campanita.ts'
import { fusionarExtras } from './fusionar-extras.ts'
import { conBase } from '../dom.ts'
import type { CatalogoShowroom, ProductoGondola } from './datos-gondolas.ts'
import { crearAnimadorShowroom, type CharacterId, type NachoState } from './animaciones-showroom.ts'
import { crearAnimacionesExtras, type ExtrasAnimator } from './animaciones-extras.ts'
import { crearEscenaShowroom, V } from './escena-showroom.ts'
import { actualizarNombresGondolasFijas, detectarGondolaEnNodo, esGondolaId, GONDOLAS, gondolaPorId, type GondolaId } from './gondolas.ts'
import { calcularGondolasDinamicas, calcularSeccionesShowroom, hayGondolasGuardadas, type GondolaDinamica } from './mapa-categorias.ts'
import { crearGondolaDinamica, disposeGondolaDinamica, poblarGondolaDinamica, slotsLibres } from './gondolas-dinamicas.ts'
import { encuadrarGondola, LIMITES_SALON, type CajaObstaculo } from './encuadre-gondola.ts'
import './showroom.css'

export type OpcionesShowroom = {
  catalogoInicial: CatalogoShowroom
  onAgregar?: (producto: ProductoGondola, boton: HTMLButtonElement) => void
  onAbrirCarrito?: () => void
  gondolaInicial?: string | null
}

export type ShowroomHandle = {
  dispose: () => void
  actualizarCatalogo: (catalogo: CatalogoShowroom) => void
}

type ModoCamara = 'loading' | 'exterior' | 'moving' | 'interior' | 'section' | 'staff'
type PresetLuz = 'exterior' | 'interior' | 'section' | 'staff'
type PresetGrade = 'exterior' | 'interior' | 'ofertas' | 'staff'

type TweenCamara = {
  p0: THREE.Vector3
  t0: THREE.Vector3
  p1: THREE.Vector3
  t1: THREE.Vector3
  curve: THREE.CatmullRomCurve3 | null
  yaw0: number
  pitch0: number
  dYaw: number
  dPitch: number
  start: number
  ms: number
  done?: () => void
}

declare global {
  interface Window {
    PUNTO_BICI_SHOWROOM?: Record<string, unknown>
  }
}

const SVG_PLACEHOLDER =
  '<svg viewBox="0 0 24 24" fill="none" stroke="#C8102E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6.5" cy="17.5" r="3.5"/><circle cx="17.5" cy="17.5" r="3.5"/><path d="M6.5 17.5 10 9h5l2.5 8.5M10 9l-1.5-3H6m9 3 1.5-3h2"/></svg>'

function crearThumb(p: ProductoGondola): HTMLAnchorElement {
  const link = document.createElement('a')
  link.className = 'sr-thumb'
  link.href = conBase(`/producto/${p.slug}`)
  link.setAttribute('aria-label', p.nombre)
  if (p.imageUrl) {
    const img = document.createElement('img')
    img.src = p.imageUrl
    img.alt = p.alt || p.nombre
    img.loading = 'lazy'
    img.decoding = 'async'
    img.onerror = () => {
      link.innerHTML = SVG_PLACEHOLDER
    }
    link.appendChild(img)
  } else {
    link.innerHTML = SVG_PLACEHOLDER
  }
  return link
}

function crearAccionProducto(
  p: ProductoGondola,
  onAgregar?: (producto: ProductoGondola, boton: HTMLButtonElement) => void,
): HTMLElement {
  if (p.tieneVariantes) {
    const a = document.createElement('a')
    a.className = 'sr-btn-link'
    a.href = conBase(`/producto/${p.slug}`)
    a.textContent = 'Elegir opciones'
    return a
  }
  if (p.stock <= 0) {
    const a = document.createElement('a')
    a.className = 'sr-btn-link sr-sec'
    a.href = conBase(`/producto/${p.slug}`)
    a.textContent = 'Ver producto'
    return a
  }
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'sr-btn-add'
  btn.textContent = 'Agregar'
  btn.addEventListener('click', () => {
    onAgregar?.(p, btn)
    btn.classList.add('added')
    btn.textContent = 'Agregado ✓'
    window.setTimeout(() => {
      btn.classList.remove('added')
      btn.textContent = 'Agregar'
    }, 900)
  })
  return btn
}

function crearFilaProducto(
  p: ProductoGondola,
  onAgregar?: (producto: ProductoGondola, boton: HTMLButtonElement) => void,
): HTMLElement {
  const row = document.createElement('div')
  row.className = 'sr-item'

  const thumb = crearThumb(p)

  const info = document.createElement('div')
  info.className = 'sr-info'
  const nombre = document.createElement('a')
  nombre.className = 'sr-name'
  nombre.href = conBase(`/producto/${p.slug}`)
  nombre.textContent = p.nombre
  info.appendChild(nombre)

  if (p.dato) {
    const sp = document.createElement('span')
    sp.className = 'sr-spec'
    sp.textContent = p.dato
    info.appendChild(sp)
  }

  const badges = document.createElement('div')
  badges.className = 'sr-badges'
  if (p.tienePromo && p.porcentaje > 0) {
    const b = document.createElement('span')
    b.className = 'sr-badge-off'
    b.textContent = `-${p.porcentaje}%`
    badges.appendChild(b)
  } else if (p.esCombo) {
    const b = document.createElement('span')
    b.className = 'sr-badge-off'
    b.textContent = 'Combo'
    badges.appendChild(b)
  }
  if (p.stock <= 0) {
    const b = document.createElement('span')
    b.className = 'sr-badge-out'
    b.textContent = 'Sin stock'
    badges.appendChild(b)
  } else if (p.stockBajo) {
    const b = document.createElement('span')
    b.className = 'sr-badge-low'
    b.textContent = 'Últimas unidades'
    badges.appendChild(b)
  }
  if (badges.childElementCount > 0) info.appendChild(badges)

  const colR = document.createElement('div')
  colR.className = 'sr-col-r'
  const precio = document.createElement('div')
  precio.className = 'sr-price'
  precio.textContent = p.precioTexto
  colR.appendChild(precio)
  if (!p.tieneVariantes && p.tienePromo) {
    const old = document.createElement('div')
    old.className = 'sr-price-old'
    old.textContent = formatPrecio(p.precioLista)
    colR.appendChild(old)
  }
  colR.appendChild(crearAccionProducto(p, onAgregar))

  row.append(thumb, info, colR)
  return row
}

function montarFallbackHTML(
  container: HTMLElement,
  catalogoInicial: CatalogoShowroom,
  opciones: OpcionesShowroom,
  motivo?: string,
): ShowroomHandle {
  let catalogo = catalogoInicial
  let activa: string = opciones.gondolaInicial ?? 'ofertas'
  if (catalogo[activa].length === 0) {
    const primeraConItems = GONDOLAS.find((g) => catalogo[g.id].length > 0)
    if (primeraConItems) activa = primeraConItems.id
  }

  const wrap = document.createElement('section')
  wrap.className = 'sr-fallback'
  wrap.setAttribute('aria-label', 'Showroom Punto Bici')

  const head = document.createElement('div')
  head.className = 'sr-fallback-head'
  const h1 = document.createElement('h1')
  h1.textContent = 'Showroom Punto Bici'
  const p = document.createElement('p')
  p.textContent = motivo || 'Explorá las góndolas del local con fotos y precios reales.'
  head.append(h1, p)

  const tabs = document.createElement('div')
  tabs.className = 'sr-fallback-tabs'
  tabs.setAttribute('role', 'tablist')

  const grid = document.createElement('div')
  grid.className = 'sr-fallback-grid'

  const render = () => {
    tabs.innerHTML = ''
    const datosFb = getDatos()
    const listaFb: { id: string; label: string }[] = calcularSeccionesShowroom(datosFb)
    if (listaFb.length && !listaFb.some((g) => g.id === activa)) activa = listaFb[0].id
    for (const g of listaFb) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.setAttribute('role', 'tab')
      btn.setAttribute('aria-selected', String(g.id === activa))
      if (g.id === activa) btn.classList.add('active')
      const n = catalogo[g.id]?.length ?? 0
      btn.textContent = n > 0 ? `${g.label} (${n})` : g.label
      btn.addEventListener('click', () => {
        activa = g.id
        render()
      })
      tabs.appendChild(btn)
    }

    grid.innerHTML = ''
    const items = catalogo[activa] ?? []
    if (!items.length) {
      const empty = document.createElement('p')
      empty.textContent = 'Sin productos cargados en esta góndola por ahora.'
      grid.appendChild(empty)
      return
    }
    for (const item of items) {
      const card = document.createElement('article')
      card.className = 'sr-fb-card'
      const thumb = crearThumb(item)
      const name = document.createElement('a')
      name.className = 'sr-name'
      name.href = conBase(`/producto/${item.slug}`)
      name.textContent = item.nombre
      const price = document.createElement('div')
      price.className = 'sr-price'
      price.textContent = item.precioTexto
      card.append(thumb, name)
      if (item.dato) {
        const sp = document.createElement('div')
        sp.className = 'sr-spec'
        sp.textContent = item.dato
        card.appendChild(sp)
      }
      card.append(price, crearAccionProducto(item, opciones.onAgregar))
      grid.appendChild(card)
    }
  }

  wrap.append(head, tabs, grid)
  container.innerHTML = ''
  container.appendChild(wrap)
  render()

  let disposed = false
  return {
    actualizarCatalogo(nuevo) {
      if (disposed) return
      catalogo = nuevo
      render()
    },
    dispose() {
      if (disposed) return
      disposed = true
      container.innerHTML = ''
    },
  }
}

function disposeMaterial(mat: THREE.Material) {
  const rec = mat as unknown as Record<string, unknown>
  for (const val of Object.values(rec)) {
    if (val instanceof THREE.Texture) val.dispose()
  }
  mat.dispose()
}

function disposeScene(scene: THREE.Scene) {
  scene.traverse((obj) => {
    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) (obj as THREE.SkinnedMesh).skeleton.dispose()
    if (obj instanceof THREE.InstancedMesh) {
      obj.geometry?.dispose()
      if (Array.isArray(obj.material)) obj.material.forEach(disposeMaterial)
      else if (obj.material) disposeMaterial(obj.material)
      obj.dispose()
      return
    }
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.LineSegments) {
      obj.geometry?.dispose()
      if (Array.isArray(obj.material)) obj.material.forEach(disposeMaterial)
      else if (obj.material) disposeMaterial(obj.material)
    }
  })
}

export function montarShowroom(container: HTMLElement, opciones: OpcionesShowroom): ShowroomHandle {
  let catalogo: CatalogoShowroom = opciones.catalogoInicial
  let fallbackHandle: ShowroomHandle | null = null

  const stage = document.createElement('section')
  stage.className = 'sr-stage'
  stage.dataset.grade = 'exterior'
  stage.setAttribute('aria-label', 'Showroom 3D Punto Bici')

  const canvas = document.createElement('canvas')
  canvas.className = 'sr-canvas'
  stage.appendChild(canvas)

  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  } catch {
    return montarFallbackHTML(container, catalogo, opciones)
  }

  const Q = new URLSearchParams(location.search)
  const EXP_CUSTOM = Q.has('exp')
  const EXP_OVERRIDE = +(Q.get('exp') || 0.98)
  // DPR: móvil (<= 768px) tope 1.5, escritorio tope 2. Se reevalúa en resize.
  const esMovil = () => window.innerWidth <= 768
  const dprObjetivo = () => Math.min(window.devicePixelRatio || 1, esMovil() ? 1.5 : 2)
  let speechSizeDirty = true
  renderer.setPixelRatio(dprObjetivo())
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = EXP_CUSTOM ? EXP_OVERRIDE : 0.98
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.shadowMap.enabled = true
  // three@0.188 eliminó PCFSoftShadowMap (caía a PCFShadowMap con warning): mismo resultado visual sin warning.
  renderer.shadowMap.type = THREE.PCFShadowMap

  // DOM overlays dentro de .sr-stage (UX/UI Valentino 69683d5 + Viñeta Colorista 7f46b4e)
  const vignetteEl = document.createElement('div')
  vignetteEl.className = 'sr-grade-vignette'
  vignetteEl.setAttribute('aria-hidden', 'true')

  const loadEl = document.createElement('div')
  loadEl.className = 'sr-load'
  loadEl.innerHTML = '<div>Cargando Punto Bici…</div><div class="sr-load-bar"><div class="sr-load-fill"></div></div>'
  const loadFill = loadEl.querySelector<HTMLElement>('.sr-load-fill')!

  const ctxMsg = document.createElement('div')
  ctxMsg.className = 'sr-ctx-msg'
  ctxMsg.textContent = 'Restaurando vista 3D…'

  const pillEl = document.createElement('button')
  pillEl.type = 'button'
  pillEl.className = 'sr-pill'
  pillEl.textContent = 'Tocar puerta para entrar'

  const navEl = document.createElement('div')
  navEl.className = 'sr-nav'
  navEl.setAttribute('role', 'toolbar')
  navEl.setAttribute('aria-label', 'Controles del salón')
  const btnBack = document.createElement('button')
  btnBack.type = 'button'
  btnBack.textContent = '← Volver al salón'
  const btnExit = document.createElement('button')
  btnExit.type = 'button'
  btnExit.className = 'sr-red'
  btnExit.textContent = 'Salir afuera'
  navEl.append(btnBack, btnExit)

  const speechNoe = document.createElement('button')
  speechNoe.type = 'button'
  speechNoe.className = 'sr-speech noe'
  speechNoe.setAttribute('aria-label', 'Noe')
  speechNoe.innerHTML = '<span class="who">Noe</span><span class="msg"></span>'
  const speechJuan = document.createElement('button')
  speechJuan.type = 'button'
  speechJuan.className = 'sr-speech juan'
  speechJuan.setAttribute('aria-label', 'Juan')
  speechJuan.innerHTML = '<span class="who">Juan</span><span class="msg"></span>'
  const speechNacho = document.createElement('button')
  speechNacho.type = 'button'
  speechNacho.className = 'sr-speech nacho'
  speechNacho.setAttribute('aria-label', 'Nacho')
  speechNacho.innerHTML = '<span class="who">Nacho</span><span class="msg"></span>'

  const proxTagEl = document.createElement('button')
  proxTagEl.type = 'button'
  proxTagEl.className = 'sr-prox-tag'
  proxTagEl.setAttribute('aria-label', 'Producto destacado cercano')
  proxTagEl.innerHTML =
    '<span class="sr-prox-top"><span class="sr-prox-sec" data-prox-sec></span><span class="sr-prox-badge" data-prox-badge style="display:none"></span></span>' +
    '<span class="sr-prox-name" data-prox-name></span>' +
    '<span class="sr-prox-price" data-prox-price></span>'

  const backdropEl = document.createElement('div')
  backdropEl.className = 'sr-drawer-backdrop'
  backdropEl.setAttribute('aria-hidden', 'true')

  const drawerEl = document.createElement('aside')
  drawerEl.className = 'sr-drawer'
  drawerEl.setAttribute('aria-label', 'Productos de la góndola')
  drawerEl.innerHTML = `
    <header>
      <span class="sr-eyebrow" data-sr-eyebrow>Góndola del salón</span>
      <h2 data-sr-dtitle>Góndola</h2>
      <div class="sr-sub" data-sr-dsub>Fotos y precios reales de Punto Bici</div>
      <button type="button" class="sr-close" aria-label="Cerrar panel">×</button>
    </header>
    <div class="sr-list" data-sr-list></div>
    <div class="sr-foot">
      <button type="button" class="sr-foot-cta">Ver carrito y finalizar compra</button>
      <a class="sr-foot-sec" href="${conBase('/productos')}">Ver catálogo completo →</a>
    </div>
  `

  const attribEl = document.createElement('div')
  attribEl.className = 'sr-attrib'
  attribEl.textContent = 'Showroom base: @ShreyanshChaurasia_13, CC-BY-4.0'

  // ---------- Caja de diálogo estilo videojuego (UX/UI Valentino) ----------
  // Reemplaza los globos sueltos: una sola caja con placa de nombre, máquina de escribir y avance por toque.
  const dlgEl = document.createElement('div')
  dlgEl.className = 'sr-dlg'
  dlgEl.setAttribute('role', 'dialog')
  dlgEl.setAttribute('aria-modal', 'false')
  dlgEl.setAttribute('aria-labelledby', 'sr-dlg-name')
  dlgEl.hidden = true
  dlgEl.innerHTML =
    '<div class="sr-dlg-plate"><span class="sr-dlg-mono" data-dlg-mono aria-hidden="true">N</span>' +
    '<span class="sr-dlg-name" id="sr-dlg-name" data-dlg-name>Nacho</span>' +
    '<span class="sr-dlg-role" data-dlg-role></span></div>' +
    '<button type="button" class="sr-dlg-x" data-dlg-close aria-label="Cerrar diálogo">×</button>' +
    '<p class="sr-dlg-line"><span class="sr-dlg-ghost" data-dlg-ghost aria-hidden="true"></span><span class="sr-dlg-typed" data-dlg-typed aria-live="polite"></span></p>' +
    '<div class="sr-dlg-foot"><span class="sr-dlg-count" data-dlg-count aria-hidden="true"></span>' +
    '<button type="button" class="sr-dlg-next" data-dlg-next>Siguiente <span aria-hidden="true">▸</span></button></div>'

  // ---------- Tarjetas HTML de reseñas de Google (UX/UI Valentino) ----------
  const reviewsEl = document.createElement('section')
  reviewsEl.className = 'sr-reviews'
  reviewsEl.setAttribute('aria-label', 'Reseñas de Google de Punto Bici')
  reviewsEl.hidden = true
  const reviewsHead = document.createElement('div')
  reviewsHead.className = 'sr-reviews-head'
  const reviewsG = document.createElement('span')
  reviewsG.className = 'sr-reviews-g'
  reviewsG.setAttribute('aria-hidden', 'true')
  reviewsG.textContent = 'G'
  const reviewsTitle = document.createElement('span')
  reviewsTitle.className = 'sr-reviews-title'
  reviewsTitle.textContent = 'Reseñas de Google'
  const reviewsScore = document.createElement('span')
  reviewsScore.className = 'sr-reviews-score'
  const reviewsScoreNum = document.createElement('b')
  const reviewsStars = document.createElement('span')
  reviewsStars.className = 'sr-reviews-stars'
  reviewsStars.setAttribute('aria-hidden', 'true')
  reviewsStars.textContent = '★★★★★'
  const reviewsCount = document.createElement('span')
  reviewsScore.append(reviewsScoreNum, document.createTextNode(' '), reviewsStars, reviewsCount)
  const reviewsClose = document.createElement('button')
  reviewsClose.type = 'button'
  reviewsClose.className = 'sr-reviews-close'
  reviewsClose.setAttribute('aria-label', 'Cerrar reseñas')
  reviewsClose.textContent = '✕'
  reviewsHead.append(reviewsG, reviewsTitle, reviewsScore, reviewsClose)
  reviewsEl.setAttribute('role', 'dialog')
  reviewsEl.setAttribute('aria-modal', 'false')
  const reviewsList = document.createElement('div')
  reviewsList.className = 'sr-reviews-list'
  const reviewsAll = document.createElement('a')
  reviewsAll.className = 'sr-reviews-all'
  reviewsAll.target = '_blank'
  reviewsAll.rel = 'noopener'
  reviewsEl.append(reviewsHead, reviewsList, reviewsAll)

  let resenasUrl = ''
  let resenasFirma: string | null = null
  function pintarResenas() {
    const datos = resolverResenasShowroom(getDatos()?.config.resenas)
    const firma = JSON.stringify(datos)
    if (firma === resenasFirma) return
    resenasFirma = firma
    resenasUrl = datos.url
    reviewsScoreNum.textContent = datos.puntajeTexto
    reviewsCount.textContent = datos.cantidad == null ? '' : ' · ' + datos.cantidad + ' reseñas'
    reviewsList.replaceChildren()
    for (const r of datos.testimonios) {
      const card = document.createElement('a')
      card.className = 'sr-review-card'
      if (datos.url) card.href = datos.url
      card.target = '_blank'
      card.rel = 'noopener'
      const top = document.createElement('div')
      top.className = 'sr-review-top'
      const av = document.createElement('span')
      av.className = 'sr-review-avatar'
      av.setAttribute('aria-hidden', 'true')
      av.textContent = r.nombre.trim().charAt(0).toUpperCase()
      const meta = document.createElement('span')
      meta.className = 'sr-review-meta'
      const nm = document.createElement('span')
      nm.className = 'sr-review-name'
      nm.textContent = r.nombre
      const dt = document.createElement('span')
      dt.className = 'sr-review-detail'
      dt.textContent = r.detalle
      meta.append(nm, dt)
      const st = document.createElement('span')
      st.className = 'sr-review-stars'
      st.setAttribute('aria-label', r.estrellas + ' de 5 estrellas')
      st.textContent = '★'.repeat(Math.max(0, Math.min(5, r.estrellas)))
      top.append(av, meta, st)
      const tx = document.createElement('p')
      tx.className = 'sr-review-text'
      tx.textContent = r.texto
      card.append(top, tx)
      reviewsList.appendChild(card)
    }
    if (datos.url) reviewsAll.href = datos.url
    else reviewsAll.removeAttribute('href')
    reviewsAll.replaceChildren(
      document.createTextNode('Ver en Google Maps '),
    )
    const arrow = document.createElement('span')
    arrow.setAttribute('aria-hidden', 'true')
    arrow.textContent = '↗'
    reviewsAll.appendChild(arrow)
  }
  pintarResenas()

  // Tirador del bottom sheet móvil
  const drawerGrip = document.createElement('div')
  drawerGrip.className = 'sr-drawer-grip'
  drawerGrip.setAttribute('aria-hidden', 'true')
  drawerEl.prepend(drawerGrip)

  stage.append(vignetteEl, loadEl, ctxMsg, pillEl, navEl, proxTagEl, speechNoe, speechJuan, speechNacho, reviewsEl, dlgEl, backdropEl, drawerEl, attribEl)
  container.innerHTML = ''
  container.appendChild(stage)

  const dEyebrow = drawerEl.querySelector<HTMLElement>('[data-sr-eyebrow]')!
  const dTitle = drawerEl.querySelector<HTMLElement>('[data-sr-dtitle]')!
  const dSub = drawerEl.querySelector<HTMLElement>('[data-sr-dsub]')!
  const dList = drawerEl.querySelector<HTMLElement>('[data-sr-list]')!
  const dClose = drawerEl.querySelector<HTMLButtonElement>('.sr-close')!
  const dCartBtn = drawerEl.querySelector<HTMLButtonElement>('.sr-foot-cta')!

  // ---------- Scene, Color Grading (7f46b4e) & Warm Lighting Rig (9d2d903) ----------
  const GRADE_BG_EXT = new THREE.Color('#dfe1df')
  const GRADE_BG_INT = new THREE.Color('#14110f')
  const GRADE_FOG_EXT = new THREE.Color('#e4e3dc')
  const GRADE_FOG_INT = new THREE.Color('#3a2d24')
  const GRADE_FOG_CRIMSON = new THREE.Color('#392722')
  const gradeGoal: {
    exp: number
    bg: THREE.Color
    fogColor: THREE.Color
    fogDensity: number
    preset: PresetGrade
  } = {
    exp: EXP_CUSTOM ? EXP_OVERRIDE : 0.98,
    bg: GRADE_BG_EXT.clone(),
    fogColor: GRADE_FOG_EXT.clone(),
    fogDensity: 0.00014,
    preset: 'exterior',
  }

  const scene = new THREE.Scene()
  const bgColor = GRADE_BG_EXT.clone()
  const fog = new THREE.FogExp2(GRADE_FOG_EXT, 0.00014)
  scene.background = bgColor
  scene.fog = fog

  // Reflejos especulares neutros afuera y cálidos adentro.
  const specularMats = new Set<THREE.MeshPhysicalMaterial>()
  const specularGoal = new THREE.Color('#ffffff')
  const specularCurrent = new THREE.Color('#ffffff')

  let pmrem = new THREE.PMREMGenerator(renderer)
  let envRT = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = envRT.texture
  scene.environmentIntensity = +(Q.get('env') || 0.34)

  const hemi = new THREE.HemisphereLight(0xffe2c0, 0xa86a42, 0.62)
  scene.add(hemi)

  const sun = new THREE.DirectionalLight(0xfff1dc, 2.35)
  sun.position.set(1250, 700, -250)
  sun.target.position.set(690, 100, -1000)
  sun.castShadow = true
  const sombraMovil = esMovil()
  sun.shadow.mapSize.set(sombraMovil ? 1024 : 2048, sombraMovil ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -900, right: 900, top: 900, bottom: -900, near: 10, far: 3000 })
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.6
  scene.add(sun, sun.target)

  // Ceiling interior shadow-casting spotlights + warm fill + dynamic track accent + rim (9d2d903)
  const ceilKey = new THREE.SpotLight(0xffd7a3, 0, 740, Math.PI * 0.45, 0.62, 1.18)
  ceilKey.position.set(665, 185, -1040)
  ceilKey.target.position.set(665, 30, -1180)
  ceilKey.castShadow = true
  ceilKey.shadow.mapSize.set(sombraMovil ? 1024 : 2048, sombraMovil ? 1024 : 2048)
  ceilKey.shadow.camera.near = 20
  ceilKey.shadow.camera.far = 660
  ceilKey.shadow.bias = -0.0005
  ceilKey.shadow.normalBias = 0.75
  ceilKey.shadow.radius = 4
  scene.add(ceilKey, ceilKey.target)

  const counterSpot = new THREE.SpotLight(0xffcf94, 0, 580, Math.PI * 0.34, 0.58, 1.16)
  counterSpot.position.set(665, 185, -1240)
  counterSpot.target.position.set(665, 52, -1334)
  counterSpot.castShadow = true
  counterSpot.shadow.mapSize.set(sombraMovil ? 512 : 1024, sombraMovil ? 512 : 1024)
  counterSpot.shadow.camera.near = 15
  counterSpot.shadow.camera.far = 480
  counterSpot.shadow.bias = -0.0005
  counterSpot.shadow.normalBias = 0.68
  counterSpot.shadow.radius = 3.5
  scene.add(counterSpot, counterSpot.target)

  const focusSpot = new THREE.SpotLight(0xffd699, 0, 420, Math.PI * 0.27, 0.68, 1.25)
  focusSpot.position.set(665, 185, -1140)
  focusSpot.target.position.set(665, 68, -1200)
  focusSpot.castShadow = false
  scene.add(focusSpot, focusSpot.target)

  const counterRim = new THREE.PointLight(0xffb97a, 0, 420, 1.35)
  counterRim.position.set(665, 138, -1465)
  scene.add(counterRim)

  const fillFront = new THREE.PointLight(0xffd59e, 0, 620, 1.28)
  fillFront.position.set(665, 174, -950)
  scene.add(fillFront)

  const fillLeft = new THREE.PointLight(0xffd59e, 0, 520, 1.32)
  fillLeft.position.set(555, 174, -1220)
  scene.add(fillLeft)

  const fillRight = new THREE.PointLight(0xffd59e, 0, 520, 1.32)
  fillRight.position.set(775, 174, -1220)
  scene.add(fillRight)

  const fillBack = new THREE.PointLight(0xffd59e, 0, 520, 1.32)
  fillBack.position.set(665, 174, -1415)
  scene.add(fillBack)

  // DC-2: luz natural calida de tarde entrando por la vidriera (sol bajo desde la calle).
  // Proyecta sombras de parantes/marcos sobre el piso: franjas de luz, profundidad.
  const windowSun = new THREE.DirectionalLight(0xffc48a, 0)
  windowSun.position.set(880, 215, -470)
  windowSun.target.position.set(640, 30, -1060)
  windowSun.castShadow = true
  windowSun.shadow.mapSize.set(sombraMovil ? 1024 : 2048, sombraMovil ? 1024 : 2048)
  Object.assign(windowSun.shadow.camera, { left: -330, right: 330, top: 330, bottom: -330, near: 20, far: 1500 })
  windowSun.shadow.bias = -0.00035
  windowSun.shadow.normalBias = 0.5
  windowSun.shadow.radius = 3
  scene.add(windowSun, windowSun.target)
  // El spot del mostrador deja de proyectar sombra para mantener 3 mapas (sol, techo, vidriera).
  counterSpot.castShadow = false

  // DC-2: acentos calidos (~2900K) sin sombra: bicis de exhibicion, Nacho, taller y Resenas de Google.
  const bikeAccentL = new THREE.SpotLight(0xffb46a, 0, 300, Math.PI * 0.2, 0.62, 1.3)
  bikeAccentL.position.set(540, 184, -872)
  bikeAccentL.target.position.set(535, 40, -888)
  scene.add(bikeAccentL, bikeAccentL.target)

  const bikeAccentR = new THREE.SpotLight(0xffb46a, 0, 300, Math.PI * 0.2, 0.62, 1.3)
  bikeAccentR.position.set(792, 184, -872)
  bikeAccentR.target.position.set(795, 40, -888)
  scene.add(bikeAccentR, bikeAccentR.target)

  const bikeAccentBack = new THREE.SpotLight(0xffb46a, 0, 300, Math.PI * 0.2, 0.62, 1.3)
  bikeAccentBack.position.set(798, 184, -1408)
  bikeAccentBack.target.position.set(800, 40, -1426)
  scene.add(bikeAccentBack, bikeAccentBack.target)

  const nachoSpot = new THREE.SpotLight(0xffbe7c, 0, 320, Math.PI * 0.22, 0.6, 1.25)
  nachoSpot.position.set(665, 184, -975)
  nachoSpot.target.position.set(665, 60, -1012)
  scene.add(nachoSpot, nachoSpot.target)

  const tallerSpot = new THREE.SpotLight(0xffb066, 0, 340, Math.PI * 0.26, 0.66, 1.25)
  tallerSpot.position.set(520, 184, -1392)
  tallerSpot.target.position.set(500, 45, -1445)
  scene.add(tallerSpot, tallerSpot.target)

  const reviewsSpot = new THREE.SpotLight(0xffc488, 0, 260, Math.PI * 0.3, 0.7, 1.2)
  reviewsSpot.position.set(665, 186, -1418)
  reviewsSpot.target.position.set(665, 160, -1499)
  scene.add(reviewsSpot, reviewsSpot.target)

  // Rebote calido bajo desde el piso de madera, suave, para que las sombras no queden negras.
  const floorBounce = new THREE.PointLight(0xffb27a, 0, 520, 1.6)
  floorBounce.position.set(665, 46, -1120)
  scene.add(floorBounce)

  const lights = {
    hemi, sun, ceilKey, counterSpot, focusSpot, counterRim, fillFront, fillLeft, fillRight, fillBack,
    windowSun, bikeAccentL, bikeAccentR, bikeAccentBack, nachoSpot, tallerSpot, reviewsSpot, floorBounce,
  }

  const escena = crearEscenaShowroom(scene)
  const { FLOOR, CEIL, DOOR, EXT, INT, shelfGroups, gondolas, bikeGroups, sectionAnchors, staffGroups, staffRefs, doorMeshes } = escena
  const dinamicasGrupo = new Map<string, THREE.Group>()
  const dinamicasPorId = new Map<string, GondolaDinamica>()
  let escenaLista = false

  function seccionesPublicas() {
    return calcularSeccionesShowroom(getDatos())
  }

  function actualizarCartelFijo(grupo: THREE.Group, label: string, original: string, promo: boolean) {
    const anterior = (grupo.userData.labelActual as string | undefined) ?? original
    if (anterior === label) return
    const sign = grupo.userData.sign as THREE.Mesh | undefined
    const material = sign?.material
    const tex = material instanceof THREE.MeshBasicMaterial ? material.map : null
    const cv = tex?.image as HTMLCanvasElement | undefined
    if (!tex || !cv || typeof cv.getContext !== 'function') return
    const g = cv.getContext('2d')
    if (!g) return
    const w = cv.width, h = cv.height
    g.fillStyle = promo ? '#C8102E' : '#151515'
    g.fillRect(0, 0, w, h)
    g.fillStyle = promo ? '#FFD64A' : '#C8102E'
    g.fillRect(0, h - 18, w, 18)
    if (promo) { g.fillStyle = '#FFD64A'; g.fillRect(0, 0, w, 12) }
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const up = promo ? '★ ' + label.toUpperCase() + ' ★' : label.toUpperCase()
    let size = 82
    g.font = '900 ' + size + 'px Arial, Helvetica, sans-serif'
    while (g.measureText(up).width > w - 64 && size > 28) {
      size -= 4
      g.font = '900 ' + size + 'px Arial, Helvetica, sans-serif'
    }
    g.fillText(up, w / 2, h / 2 - 4)
    tex.needsUpdate = true
    grupo.userData.labelActual = label
  }

  function sincronizarGondolasFijas() {
    if (!escenaLista) return
    const datos = getDatos()
    const secciones = new Map(calcularSeccionesShowroom(datos).map((x) => [x.id as string, x]))
    actualizarNombresGondolasFijas(new Map([...secciones].map(([id, x]) => [id, x.label])))
    for (const fija of GONDOLAS) {
      const sec = secciones.get(fija.id)
      const grupos = fija.id === 'bicicletas' ? bikeGroups : gondolas[fija.id] ? [gondolas[fija.id]!] : []
      for (const grupo of grupos) {
        const visible = !hayGondolasGuardadas(datos?.gondolas) || Boolean(sec)
        mostrarGrupoFusionado(grupo, visible)
        if (fija.id !== 'bicicletas') actualizarCartelFijo(grupo, sec?.label ?? fija.label, fija.label, Boolean(fija.promo))
      }
      if (hayGondolasGuardadas(datos?.gondolas) && !sec && drawerSection === fija.id) closeDrawer()
    }
  }

  function sincronizarGondolasDinamicas() {
    const datos = getDatos()
    const defs = datos ? calcularGondolasDinamicas(datos) : []
    const vivos = new Set(defs.map((d) => d.id))
    for (const [id, grupo] of dinamicasGrupo) {
      if (vivos.has(id)) continue
      scene.remove(grupo)
      disposeGondolaDinamica(grupo)
      const i = shelfGroups.indexOf(grupo)
      if (i >= 0) shelfGroups.splice(i, 1)
      dinamicasGrupo.delete(id)
      dinamicasPorId.delete(id)
      if (drawerSection === id) closeDrawer()
    }
    dinamicasPorId.clear()
    for (const d of defs) dinamicasPorId.set(d.id, d)
    if (!escenaLista) return
    sincronizarGondolasFijas()
    const slots = slotsLibres()
    for (const d of defs) {
      const existente = dinamicasGrupo.get(d.id)
      if (existente) {
        if (existente.userData.label !== d.label || existente.userData.slot !== d.slot) {
          scene.remove(existente)
          disposeGondolaDinamica(existente)
          const i = shelfGroups.indexOf(existente)
          if (i >= 0) shelfGroups.splice(i, 1)
          dinamicasGrupo.delete(d.id)
        } else {
          poblarGondolaDinamica(existente, catalogo[d.id] ?? [])
          continue
        }
      }
      const slot = slots[d.slot]
      if (!slot) continue // sin slot: solo listas HTML
      const grupo = crearGondolaDinamica(d, slot, catalogo[d.id] ?? [])
      grupo.userData.label = d.label
      scene.add(grupo)
      shelfGroups.push(grupo)
      dinamicasGrupo.set(d.id, grupo)
    }
  }

  const camera = new THREE.PerspectiveCamera(42, 1, 1, 8000)
  camera.position.copy(EXT.pos)
  camera.lookAt(EXT.tgt)

  const resize = () => {
    const w = Math.max(1, stage.clientWidth)
    const h = Math.max(1, stage.clientHeight)
    const dpr = dprObjetivo()
    if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    speechSizeDirty = true
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  resize()

  let mode: ModoCamara = 'loading'
  let lightPreset: PresetLuz = 'exterior'
  let focusedKey: string | null = null
  let tween: TweenCamara | null = null
  const camTarget = EXT.tgt.clone()
  const camBasePos = EXT.pos.clone()
  const camBaseTgt = EXT.tgt.clone()
  const ptrNdc = { x: 0, y: 0, sx: 0, sy: 0 }
  let drawerSection: string | null = null
  let disposed = false
  let contextLost = false
  let rafId = 0

  const isCompact = () => stage.clientWidth < 680 || camera.aspect < 0.85

  // FOV fijo por formato: sin zoom por modo (nada de 38 ni 54).
  function wantFovFor(_m: PresetLuz): number {
    return isCompact() ? 50 : 42
  }

  // Smooth warm lighting targets (~3150K-3400K)
  const RIM_WARM = new THREE.Color(0xffb97a)
  const RIM_RED = new THREE.Color(0xff4b3e)
  const lightGoal = {
    sun: 2.35,
    hemi: 0.62,
    env: +(Q.get('env') || 0.34),
    ceilKey: 650,
    counterSpot: 420,
    focusSpot: 0,
    counterRim: 0,
    fillFront: 320,
    fillLeft: 0,
    fillRight: 0,
    fillBack: 0,
    windowSun: 0,
    bikeAccent: 0,
    nachoSpot: 0,
    tallerSpot: 0,
    reviewsSpot: 0,
    floorBounce: 0,
    rimColor: RIM_WARM.clone(),
    focusPos: V(665, CEIL - 4, -1140),
    focusTgt: V(665, 68, -1200),
  }

  function aimFocusSpot(targetVec: THREE.Vector3, trackX: number | null = null) {
    const tx = trackX != null ? trackX : targetVec.x < 570 ? 525 : targetVec.x > 760 ? 805 : 665
    const tz = THREE.MathUtils.clamp(targetVec.z + (targetVec.z < -1360 ? 85 : 55), -1410, -890)
    lightGoal.focusPos.set(tx, CEIL - 4, tz)
    lightGoal.focusTgt.copy(targetVec)
  }

  function applyLighting(m: ModoCamara, immediate = false) {
    if (m === 'moving' || m === 'loading') return
    lightPreset = m
    const mult = +(Q.get('il') || 1)
    const envCustom = Q.has('env')
    const envOverride = +(Q.get('env') || 0.34)

    if (m === 'exterior') {
      Object.assign(lightGoal, {
        sun: 2.35,
        hemi: 0.62,
        env: envCustom ? envOverride : 0.34,
        ceilKey: 650 * mult,
        counterSpot: 420 * mult,
        focusSpot: 0,
        counterRim: 0,
        fillFront: 320 * mult,
        fillLeft: 0,
        fillRight: 0,
        fillBack: 0,
        windowSun: 0,
        bikeAccent: 0,
        nachoSpot: 0,
        tallerSpot: 0,
        reviewsSpot: 0,
        floorBounce: 0,
      })
      lightGoal.rimColor.copy(RIM_WARM)
      gradeGoal.exp = EXP_CUSTOM ? EXP_OVERRIDE : 0.98
      gradeGoal.bg.copy(GRADE_BG_EXT)
      gradeGoal.fogColor.copy(GRADE_FOG_EXT)
      gradeGoal.fogDensity = 0.00014
      gradeGoal.preset = 'exterior'
    } else if (m === 'staff') {
      Object.assign(lightGoal, {
        sun: 0.45,
        hemi: 0.3,
        env: envCustom ? envOverride : 0.24,
        ceilKey: 1500 * mult,
        counterSpot: 2800 * mult,
        focusSpot: 3000 * mult,
        counterRim: 960 * mult,
        fillFront: 520 * mult,
        fillLeft: 480 * mult,
        fillRight: 480 * mult,
        fillBack: 560 * mult,
        windowSun: 4.2 * mult,
        bikeAccent: 1500 * mult,
        nachoSpot: 1700 * mult,
        tallerSpot: 1700 * mult,
        reviewsSpot: 1500 * mult,
        floorBounce: 260 * mult,
      })
      lightGoal.rimColor.copy(RIM_RED)
      gradeGoal.exp = EXP_CUSTOM ? EXP_OVERRIDE : 0.97
      gradeGoal.bg.copy(GRADE_BG_INT)
      gradeGoal.fogColor.copy(GRADE_FOG_CRIMSON)
      gradeGoal.fogDensity = 0.00018
      gradeGoal.preset = 'staff'
    } else if (m === 'section') {
      const promo = focusedKey === 'ofertas'
      Object.assign(lightGoal, {
        sun: 0.7,
        hemi: 0.5,
        env: envCustom ? envOverride : 0.4,
        ceilKey: 1900 * mult,
        counterSpot: 1800 * mult,
        focusSpot: 4200 * mult,
        counterRim: (promo ? 940 : 620) * mult,
        fillFront: 900 * mult,
        fillLeft: 860 * mult,
        fillRight: 860 * mult,
        fillBack: 940 * mult,
        windowSun: 3.6 * mult,
        bikeAccent: 2600 * mult,
        nachoSpot: 1500 * mult,
        tallerSpot: 1800 * mult,
        reviewsSpot: 1600 * mult,
        floorBounce: 280 * mult,
      })
      lightGoal.rimColor.copy(promo ? RIM_RED : RIM_WARM)
      gradeGoal.exp = EXP_CUSTOM ? EXP_OVERRIDE : promo ? 0.97 : 0.98
      gradeGoal.bg.copy(GRADE_BG_INT)
      gradeGoal.fogColor.copy(promo ? GRADE_FOG_CRIMSON : GRADE_FOG_INT)
      gradeGoal.fogDensity = 0.0002
      gradeGoal.preset = promo ? 'ofertas' : 'interior'
    } else {
      Object.assign(lightGoal, {
        sun: 0.35,
        hemi: 0.18,
        env: envCustom ? envOverride : 0.12,
        ceilKey: 1150 * mult,
        counterSpot: 2250 * mult,
        focusSpot: 0,
        counterRim: 680 * mult,
        fillFront: 250 * mult,
        fillLeft: 220 * mult,
        fillRight: 220 * mult,
        fillBack: 260 * mult,
        windowSun: 5.2 * mult,
        bikeAccent: 1700 * mult,
        nachoSpot: 1800 * mult,
        tallerSpot: 1900 * mult,
        reviewsSpot: 1700 * mult,
        floorBounce: 300 * mult,
      })
      lightGoal.rimColor.copy(RIM_WARM)
      gradeGoal.exp = EXP_CUSTOM ? EXP_OVERRIDE : 0.98
      gradeGoal.bg.copy(GRADE_BG_INT)
      gradeGoal.fogColor.copy(GRADE_FOG_INT)
      gradeGoal.fogDensity = 0.0002
      gradeGoal.preset = 'interior'
    }

    stage.dataset.grade = gradeGoal.preset
    specularGoal.set(m === 'exterior' ? '#ffffff' : '#fff0dc')
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      for (const mat of mats) {
        if (mat instanceof THREE.MeshPhysicalMaterial) specularMats.add(mat)
      }
    })

    if (immediate) {
      specularCurrent.copy(specularGoal)
      for (const mat of specularMats) mat.specularColor.copy(specularCurrent)
      renderer.toneMappingExposure = gradeGoal.exp
      bgColor.copy(gradeGoal.bg)
      fog.color.copy(gradeGoal.fogColor)
      fog.density = gradeGoal.fogDensity
      sun.intensity = lightGoal.sun
      hemi.intensity = lightGoal.hemi
      scene.environmentIntensity = lightGoal.env
      ceilKey.intensity = lightGoal.ceilKey
      counterSpot.intensity = lightGoal.counterSpot
      focusSpot.intensity = lightGoal.focusSpot
      counterRim.intensity = lightGoal.counterRim
      counterRim.color.copy(lightGoal.rimColor)
      fillFront.intensity = lightGoal.fillFront
      fillLeft.intensity = lightGoal.fillLeft
      fillRight.intensity = lightGoal.fillRight
      fillBack.intensity = lightGoal.fillBack
      windowSun.intensity = lightGoal.windowSun
      bikeAccentL.intensity = bikeAccentR.intensity = bikeAccentBack.intensity = lightGoal.bikeAccent
      nachoSpot.intensity = lightGoal.nachoSpot
      tallerSpot.intensity = lightGoal.tallerSpot
      reviewsSpot.intensity = lightGoal.reviewsSpot
      floorBounce.intensity = lightGoal.floorBounce
      focusSpot.position.copy(lightGoal.focusPos)
      focusSpot.target.position.copy(lightGoal.focusTgt)
    }
  }

  // ---------- Texto flotante estilo juego sobre Noe, Juan y Nacho (mudo, sin audio) ----------
  const STAFF_LINES: Record<CharacterId, string[]> = {
    noe: [
      '¡Hola! Soy Noe, bienvenido a Punto Bici 👋',
      'Recorré el salón: arrastrá para mirar y tocá el piso para acercarte.',
      'Tocá cualquier góndola para ver productos, fotos y precios.',
    ],
    juan: [
      '¡Buenas! Soy Juan, consultame lo que necesites 🚲',
      '¿Buscás repuestos o service? Tocá una góndola y mirá todo.',
      'Las ofertas están en las islas del centro del salón.',
    ],
    nacho: [
      '¡Hola! Soy Nacho, te muestro el local y el taller 🔧',
      'Acercate a cualquier góndola para ver precios reales al instante.',
      'Te espero al fondo en el banco de taller si necesitás service.',
    ],
  }
  const ALL_CHARS: readonly CharacterId[] = ['noe', 'juan', 'nacho']
  let activeStaff: CharacterId = 'noe'
  const speech: Record<CharacterId, HTMLButtonElement> = { noe: speechNoe, juan: speechJuan, nacho: speechNacho }
  const speechIdx: Record<CharacterId, number> = { noe: 0, juan: 0, nacho: 0 }
  const speechTypeTimer: Record<CharacterId, number> = { noe: 0, juan: 0, nacho: 0 }
  let speechVisible = false
  const speechV = new THREE.Vector3()
  const speechDir = new THREE.Vector3()
  let animCtrl: ReturnType<typeof crearAnimadorShowroom> | null = null

  // Estado de la caja de diálogo
  const DLG_NAMES: Record<CharacterId, string> = { noe: 'Noe', juan: 'Juan', nacho: 'Nacho' }
  const DLG_ROLES: Record<CharacterId, string> = { noe: 'Atención', juan: 'Atención', nacho: 'Guía del local' }
  const dlgNameEl = dlgEl.querySelector<HTMLElement>('[data-dlg-name]')!
  const dlgMonoEl = dlgEl.querySelector<HTMLElement>('[data-dlg-mono]')!
  const dlgRoleEl = dlgEl.querySelector<HTMLElement>('[data-dlg-role]')!
  const dlgGhostEl = dlgEl.querySelector<HTMLElement>('[data-dlg-ghost]')!
  const dlgTypedEl = dlgEl.querySelector<HTMLElement>('[data-dlg-typed]')!
  const dlgCountEl = dlgEl.querySelector<HTMLElement>('[data-dlg-count]')!
  const dlgNextBtn = dlgEl.querySelector<HTMLButtonElement>('[data-dlg-next]')!
  const dlgCloseBtn = dlgEl.querySelector<HTMLButtonElement>('[data-dlg-close]')!
  let dlgWho: CharacterId = 'nacho'
  let dlgClosed = false // cerrado por el usuario: no reaparece hasta tocar un personaje
  let dlgTyping = false
  let dlgShown = false
  let dlgSpeakingWho: CharacterId | null = null
  const dlgReducedMotion = () =>
    Boolean(animCtrl?.isReducedMotion()) ||
    (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)

  /**
   * Hook para Animador 3D (sincronizar boca):
   *   window.addEventListener('sr:dialog-speaking', (e) => { const { who, speaking } = e.detail })
   * detail = { who: 'nacho' | 'noe' | 'juan', speaking: boolean, line: number, text: string }
   * speaking:true al empezar la máquina de escribir; speaking:false al terminar, saltar, cerrar u ocultar.
   * Sin audio: el diálogo es mudo.
   */
  function emitSpeaking(who: CharacterId, speaking: boolean) {
    if (speaking) {
      if (dlgSpeakingWho && dlgSpeakingWho !== who) emitSpeaking(dlgSpeakingWho, false)
      if (dlgSpeakingWho === who) return
      dlgSpeakingWho = who
    } else {
      if (dlgSpeakingWho !== who) return
      dlgSpeakingWho = null
    }
    window.dispatchEvent(
      new CustomEvent('sr:dialog-speaking', {
        detail: { who, speaking, line: speechIdx[who], text: STAFF_LINES[who][speechIdx[who]] },
      }),
    )
  }

  function clearSpeechTypewriter(who?: CharacterId) {
    const list: readonly CharacterId[] = who ? [who] : ALL_CHARS
    for (const c of list) {
      if (speechTypeTimer[c]) {
        window.clearInterval(speechTypeTimer[c])
        speechTypeTimer[c] = 0
      }
    }
    if (!who || dlgSpeakingWho === who) {
      dlgTyping = false
      if (dlgSpeakingWho) emitSpeaking(dlgSpeakingWho, false)
    }
  }

  function dlgIsLastLine() {
    return speechIdx[dlgWho] >= STAFF_LINES[dlgWho].length - 1
  }

  function syncDlgChrome() {
    dlgEl.dataset.who = dlgWho
    dlgNameEl.textContent = DLG_NAMES[dlgWho]
    dlgMonoEl.textContent = DLG_NAMES[dlgWho].charAt(0)
    dlgRoleEl.textContent = DLG_ROLES[dlgWho]
    dlgCountEl.textContent = (speechIdx[dlgWho] + 1) + ' / ' + STAFF_LINES[dlgWho].length
    const last = dlgIsLastLine() && !dlgTyping
    dlgNextBtn.innerHTML = last ? 'Cerrar <span aria-hidden="true">×</span>' : 'Siguiente <span aria-hidden="true">▸</span>'
    dlgNextBtn.dataset.action = last ? 'close' : 'next'
    dlgEl.classList.toggle('typing', dlgTyping)
  }

  function finishTyping(who: CharacterId) {
    clearSpeechTypewriter(who)
    dlgTypedEl.textContent = STAFF_LINES[who][speechIdx[who]]
    dlgTyping = false
    animCtrl?.stopTalking(who)
    emitSpeaking(who, false)
    syncDlgChrome()
  }

  function speakLine(who: CharacterId, text: string) {
    clearSpeechTypewriter()
    dlgWho = who
    const el = speech[who]
    const msg = el.querySelector('.msg')
    if (msg) msg.textContent = text
    dlgGhostEl.textContent = text
    const durationMs = Math.max(1100, Math.min(3400, text.length * 42))
    animCtrl?.startTalking(who, durationMs)

    if (dlgReducedMotion()) {
      dlgTypedEl.textContent = text
      dlgTyping = false
      animCtrl?.stopTalking(who)
      syncDlgChrome()
      return
    }
    // Máquina de escribir muda, estilo videojuego
    const chars = Array.from(text)
    let pos = 0
    const stepMs = Math.max(24, Math.floor(durationMs / Math.max(1, chars.length)))
    dlgTypedEl.textContent = ''
    dlgTyping = true
    emitSpeaking(who, true)
    syncDlgChrome()
    speechTypeTimer[who] = window.setInterval(() => {
      if (disposed || (mode !== 'interior' && mode !== 'staff') || isDrawerOrCartOpen()) {
        finishTyping(who)
        return
      }
      pos += 2
      if (pos >= chars.length) {
        window.clearInterval(speechTypeTimer[who])
        speechTypeTimer[who] = 0
        dlgTypedEl.textContent = text
        dlgTyping = false
        animCtrl?.stopTalking(who)
        emitSpeaking(who, false)
        syncDlgChrome()
      } else {
        dlgTypedEl.textContent = chars.slice(0, pos).join('')
      }
    }, stepMs)
  }

  function openDlgLine(who: CharacterId) {
    dlgClosed = false
    speakLine(who, STAFF_LINES[who][speechIdx[who]])
  }

  /** Toque en la caja o botón: termina de escribir; si ya terminó, siguiente línea; en la última, cierra. */
  function advanceDlg() {
    if (dlgTyping) {
      finishTyping(dlgWho)
      return
    }
    if (dlgIsLastLine()) {
      closeDlg()
      return
    }
    speechIdx[dlgWho] = speechIdx[dlgWho] + 1
    speakLine(dlgWho, STAFF_LINES[dlgWho][speechIdx[dlgWho]])
  }

  function closeDlg() {
    dlgClosed = true
    clearSpeechTypewriter()
    animCtrl?.stopTalking()
    hideDlgEl()
  }

  function hideSpeechEl(el: HTMLElement) {
    el.classList.remove('show')
    el.style.display = 'none'
  }
  for (const who of ALL_CHARS) {
    hideSpeechEl(speech[who])
    const el = speech[who]
    const msg = el.querySelector('.msg')
    if (msg) msg.textContent = STAFF_LINES[who][0]
    el.setAttribute('aria-hidden', 'true')
    el.tabIndex = -1
  }

  dlgEl.addEventListener('pointerdown', (e) => e.stopPropagation())
  dlgEl.addEventListener('pointerup', (e) => e.stopPropagation())
  dlgEl.addEventListener('click', (e) => {
    e.stopPropagation()
    const t = e.target as HTMLElement
    if (t.closest('[data-dlg-close]')) {
      closeDlg()
      return
    }
    advanceDlg()
  })
  dlgCloseBtn.addEventListener('keydown', (e) => e.stopPropagation())
  reviewsEl.addEventListener('pointerdown', (e) => e.stopPropagation())
  reviewsEl.addEventListener('pointerup', (e) => e.stopPropagation())

  function cycleStaffSpeech(who: CharacterId = 'noe') {
    const key: CharacterId = STAFF_LINES[who] ? who : 'noe'
    activeStaff = key
    if (!dlgClosed && dlgShown && dlgWho === key) {
      // Mismo personaje ya hablando: el toque avanza como en un juego.
      advanceDlg()
      return
    }
    if (dlgWho !== key || dlgClosed) speechIdx[key] = 0
    openDlgLine(key)
  }

  // Compatibilidad con la API pública: cambia el texto y sincroniza boca muda.
  function showStaffDialog(who: CharacterId = 'noe') {
    const key: CharacterId = STAFF_LINES[who] ? who : 'noe'
    speechIdx[key] = (speechIdx[key] + 1) % STAFF_LINES[key].length
    openDlgLine(key)
  }
  function hideStaffDialog() {
    closeDlg()
  }

  function isDrawerOrCartOpen(): boolean {
    if (drawerSection) return true
    if (document.getElementById('drawer-carrito')) return true
    const cartModal = document.querySelector<HTMLElement>('[data-carrito-abierto="true"], .drawer-carrito.abierto')
    return Boolean(cartModal)
  }

  function hideDlgEl() {
    if (!dlgShown) return
    dlgShown = false
    dlgEl.classList.remove('show')
    dlgEl.hidden = true
    if (dlgTyping) {
      // Al ocultarse por panel/carrito se completa el texto, sin seguir "hablando".
      for (const c of ALL_CHARS) {
        if (speechTypeTimer[c]) {
          window.clearInterval(speechTypeTimer[c])
          speechTypeTimer[c] = 0
        }
      }
      dlgTyping = false
      dlgTypedEl.textContent = STAFF_LINES[dlgWho][speechIdx[dlgWho]]
    }
    if (dlgSpeakingWho) emitSpeaking(dlgSpeakingWho, false)
    animCtrl?.stopTalking()
  }

  function showDlgEl() {
    if (dlgShown) return
    dlgShown = true
    dlgEl.hidden = false
    // reinicia la animación de entrada
    dlgEl.classList.remove('show')
    void dlgEl.offsetWidth
    dlgEl.classList.add('show')
    syncDlgChrome()
  }

  let reviewsShown = false
  function setReviewsOpen(open: boolean) {
    reviewsShown = open
    reviewsEl.hidden = !open
    reviewsEl.classList.toggle('show', open)
    stage.classList.toggle('sr-reviews-open', open)
  }
  const closeReviews = () => {
    if (reviewsShown) setReviewsOpen(false)
  }
  const onReviewsOutside = (e: PointerEvent) => {
    if (reviewsShown && e.target instanceof Node && !reviewsEl.contains(e.target)) {
      closeReviews()
      updateSpeech()
    }
  }
  const onReviewsKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && reviewsShown) {
      closeReviews()
      updateSpeech()
    }
  }
  const onReviewsClose = () => {
    closeReviews()
    updateSpeech()
  }
  reviewsClose.addEventListener('click', onReviewsClose)
  document.addEventListener('pointerdown', onReviewsOutside, true)
  document.addEventListener('keydown', onReviewsKey)

  function updateReviewsPanel(blocked: boolean) {
    if (blocked || mode === 'moving' || mode === 'exterior') closeReviews()
  }

  function updateSpeech() {
    const drawerOpen = isDrawerOrCartOpen()
    updateReviewsPanel(drawerOpen)
    // Solo en el salón libre: nunca sobre la inspección de una góndola ni con el panel o el carrito real abiertos.
    const inside = (mode === 'interior' || mode === 'staff') && !drawerOpen && !reviewsShown
    speechVisible = inside
    if (!inside || dlgClosed) {
      hideDlgEl()
      return
    }
    if (!dlgShown) {
      // Primera aparición en el salón: saludo de Nacho si todavía no habló nadie.
      if (!dlgTypedEl.textContent && !dlgTyping) {
        dlgWho = 'nacho'
        speakLine('nacho', STAFF_LINES.nacho[speechIdx.nacho])
      }
      showDlgEl()
    }
  }

  function setActivePill(_id: string | null) {
    /* barra inferior eliminada a pedido */
  }

  function closeDrawer() {
    drawerSection = null
    drawerEl.classList.remove('open')
    backdropEl.classList.remove('open')
    document.body.classList.remove('sr-drawer-abierto')
  }

  function openCatalog(id: string) {
    drawerSection = id
    animCtrl?.hideProximity()
    const sec = calcularSeccionesShowroom(getDatos()).find((x) => x.id === id) ?? gondolaPorId(id) ?? dinamicasPorId.get(id)
    const items = catalogo[id] ?? []
    dEyebrow.textContent = sec && 'promo' in sec && sec.promo ? 'Promociones vigentes' : sec && 'isBikes' in sec && sec.isBikes ? 'Exhibición del salón' : 'Góndola del salón'
    dTitle.textContent = sec?.label ?? id
    dSub.textContent = items.length === 1 ? '1 producto disponible' : `${items.length} productos con stock y precio real`
    dList.innerHTML = ''
    if (!items.length) {
      const empty = document.createElement('div')
      empty.className = 'sr-empty'
      empty.innerHTML = '<p>Sin productos cargados en esta góndola por ahora.</p>'
      dList.appendChild(empty)
    } else {
      for (const item of items) {
        dList.appendChild(crearFilaProducto(item, opciones.onAgregar))
      }
    }
    drawerEl.classList.add('open')
    backdropEl.classList.add('open')
    document.body.classList.add('sr-drawer-abierto')
  }

  function ease(t: number) {
    return t * t * t * (t * (t * 6 - 15) + 10)
  }

  // Altura única de cámara interior: sin salto vertical al llegar a un punto.
  const CAM_Y = 120
  const MAX_ANG_SPEED = THREE.MathUtils.degToRad(45) // pico de giro máximo
  const SMOOTHERSTEP_PEAK = 1.875
  const INTERIOR_VIEW = { pos: V(665, CAM_Y, -840), tgt: V(665, 84, -1340) }

  function lookAngles(from: THREE.Vector3, to: THREE.Vector3) {
    const dx = to.x - from.x
    const dy = to.y - from.y
    const dz = to.z - from.z
    return {
      yaw: Math.atan2(dx, -dz),
      pitch: Math.atan2(dy, Math.max(1e-6, Math.hypot(dx, dz))),
    }
  }
  function wrapAngle(a: number) {
    return Math.atan2(Math.sin(a), Math.cos(a))
  }


  function segmentHitsNachoSpawn(a: THREE.Vector3, b: THREE.Vector3) {
    const minX = 638, maxX = 692, minZ = -1038, maxZ = -980
    const inside = (x: number, z: number) => x >= minX && x <= maxX && z >= minZ && z <= maxZ
    if (inside(a.x, a.z) || inside(b.x, b.z)) return true
    const dx = b.x - a.x
    const dz = b.z - a.z
    let t0 = 0, t1 = 1
    const clip = (p: number, q: number) => {
      if (Math.abs(p) < 1e-9) return q >= 0
      const r = q / p
      if (p < 0) {
        if (r > t1) return false
        if (r > t0) t0 = r
      } else {
        if (r < t0) return false
        if (r < t1) t1 = r
      }
      return true
    }
    return clip(-dx, a.x - minX) && clip(dx, maxX - a.x) && clip(-dz, a.z - minZ) && clip(dz, maxZ - a.z) && t0 <= t1
  }

  function flyTo(
    pos: THREE.Vector3,
    tgt: THREE.Vector3,
    ms: number,
    via: THREE.Vector3 | THREE.Vector3[] | null,
    done?: () => void,
  ) {
    const pts: THREE.Vector3[] = [camera.position.clone()]
    if (Array.isArray(via)) {
      for (const v of via) if (v) pts.push(v.clone())
    } else if (via) {
      pts.push(via.clone())
    }
    pts.push(pos.clone())
    // Puntos intermedios casi pegados al inicio o al final deforman el parámetro de la curva.
    const clean: THREE.Vector3[] = [pts[0]]
    for (let i = 1; i < pts.length - 1; i++) {
      const v = pts[i]
      if (v.distanceTo(pts[0]) < 25 || v.distanceTo(pts[pts.length - 1]) < 25) continue
      if (v.distanceTo(clean[clean.length - 1]) < 25) continue
      clean.push(v)
    }
    clean.push(pts[pts.length - 1])
    // Nacho espera en (665,-1012), en el eje central entre fondo y la entrada.
    // Si el tramo cruza su huella, desviar por el pasillo derecho para no atravesarlo.
    const routed: THREE.Vector3[] = [clean[0]]
    for (let i = 1; i < clean.length; i++) {
      const a = routed[routed.length - 1]
      const b = clean[i]
      if (segmentHitsNachoSpawn(a, b)) {
        const side = V(716, CAM_Y, -1000)
        if (side.distanceTo(a) >= 25 && side.distanceTo(b) >= 25) routed.push(side)
      }
      routed.push(b)
    }
    const curve = routed.length >= 3 ? new THREE.CatmullRomCurve3(routed, false, 'centripetal', 0.5) : null
    if (curve) curve.arcLengthDivisions = 400
    // Mirada propia en ángulos (yaw/pitch), desacoplada de la posición.
    const a0 = lookAngles(camera.position, camTarget)
    const a1 = lookAngles(pos, tgt)
    const dYaw = wrapAngle(a1.yaw - a0.yaw)
    const dPitch = a1.pitch - a0.pitch
    const swing = Math.hypot(dYaw, dPitch)
    // smootherstep tiene pico de velocidad 1.875x el promedio: alargar para no pasar 45°/s.
    const msForTurn = (SMOOTHERSTEP_PEAK * swing * 1000) / MAX_ANG_SPEED
    tween = {
      p0: camera.position.clone(),
      t0: camTarget.clone(),
      p1: pos.clone(),
      t1: tgt.clone(),
      curve,
      yaw0: a0.yaw,
      pitch0: a0.pitch,
      dYaw,
      dPitch,
      start: performance.now(),
      ms: Math.max(ms, msForTurn),
      done,
    }
  }

  function interiorVia(from: THREE.Vector3, to: THREE.Vector3): THREE.Vector3 | null {
    const crossSides = (from.x < 610 && to.x > 720) || (from.x > 720 && to.x < 610)
    const crossIsland = (from.z > -1040 && to.z < -1140) || (from.z < -1140 && to.z > -1040)
    if (!crossSides && !crossIsland) return null
    const midX = THREE.MathUtils.clamp((from.x + to.x) * 0.5, 560, 770)
    const midZ = crossSides ? -960 : -1185
    return V(midX, CAM_Y, midZ)
  }

  function setMode(m: ModoCamara) {
    const first = mode === 'loading'
    mode = m
    if (m !== 'interior') animCtrl?.hideProximity()
    const inStore = m === 'interior' || m === 'section' || m === 'staff'
    navEl.style.display = inStore ? 'flex' : 'none'
    pillEl.classList.toggle('show', m === 'exterior')
    applyLighting(m, first)
  }

  function enterStore() {
    if (mode !== 'exterior') return
    focusedKey = null
    setMode('moving')
    extrasCtrl?.alEntrar()
    applyLighting('interior')
    flyTo(INTERIOR_VIEW.pos, INTERIOR_VIEW.tgt, 3200, [V(DOOR.x, 96, -775), V(DOOR.x, 92, -830)], () => {
      camBasePos.copy(INTERIOR_VIEW.pos)
      camBaseTgt.copy(INTERIOR_VIEW.tgt)
      setMode('interior')
      setActivePill(null)
      resetWalk(INTERIOR_VIEW.pos, INTERIOR_VIEW.tgt)
      speakLine('nacho', STAFF_LINES.nacho[0])
    })
  }

  function goInterior() {
    closeReviews()
    closeDrawer()
    focusedKey = null
    currentSpot = 'entrada'
    setActivePill(null)
    setMode('moving')
    applyLighting('interior')
    flyTo(INTERIOR_VIEW.pos, INTERIOR_VIEW.tgt, 2400, interiorVia(camera.position, INTERIOR_VIEW.pos), () => {
      camBasePos.copy(INTERIOR_VIEW.pos)
      camBaseTgt.copy(INTERIOR_VIEW.tgt)
      setMode('interior')
      resetWalk(INTERIOR_VIEW.pos, INTERIOR_VIEW.tgt)
    })
  }

  function goExterior() {
    closeReviews()
    closeDrawer()
    walkOn = false
    focusedKey = null
    setActivePill(null)
    setMode('moving')
    applyLighting('exterior')
    flyTo(EXT.pos, EXT.tgt, 3200, [V(DOOR.x, 96, -825), V(DOOR.x, 102, -745)], () => {
      camBasePos.copy(EXT.pos)
      camBaseTgt.copy(EXT.tgt)
      setMode('exterior')
    })
  }

  function focusStaff(who: 'noe' | 'juan' = 'noe') {
    closeDrawer()
    focusedKey = 'staff:' + who
    setActivePill('__staff')
    const compact = isCompact()
    const pos =
      who === 'juan'
        ? V(compact ? 676 : 680, CAM_Y, compact ? -1130 : -1125)
        : V(compact ? 654 : 650, CAM_Y, compact ? -1130 : -1125)
    const tgt = who === 'juan' ? V(686, 84, -1344) : V(644, 84, -1344)
    aimFocusSpot(tgt, 665)
    setMode('moving')
    applyLighting('staff')
    flyTo(pos, tgt, 2800, interiorVia(camera.position, pos), () => {
      camBasePos.copy(pos)
      camBaseTgt.copy(tgt)
      setMode('staff')
    })
  }


  function cajaDe(obj: THREE.Object3D, id: string): CajaObstaculo | null {
    const b = new THREE.Box3().setFromObject(obj)
    if (!Number.isFinite(b.min.x) || b.isEmpty()) return null
    return { id, minX: b.min.x, maxX: b.max.x, minY: b.min.y, maxY: b.max.y, minZ: b.min.z, maxZ: b.max.z }
  }

  function obstaculosEncuadre(objetivo: THREE.Object3D): CajaObstaculo[] {
    const cajas: CajaObstaculo[] = [
      { id: 'pared_izq', minX: 440, maxX: 459, minY: 0, maxY: 200, minZ: -1510, maxZ: -815 },
      { id: 'pared_der', minX: 852, maxX: 890, minY: 0, maxY: 200, minZ: -1510, maxZ: -815 },
      { id: 'pared_fondo', minX: 440, maxX: 890, minY: 0, maxY: 200, minZ: -1515, maxZ: -1501 },
      { id: 'frente', minX: 440, maxX: 890, minY: 0, maxY: 200, minZ: -821, maxZ: -800 },
    ]
    const agregar = (obj: THREE.Object3D | null | undefined, id: string) => {
      if (!obj || obj === objetivo) return
      const caja = cajaDe(obj, id)
      if (caja) cajas.push(caja)
    }
    for (const grupo of shelfGroups) agregar(grupo, grupo.name || 'gondola')
    for (const grupo of dinamicasGrupo.values()) {
      if (shelfGroups.includes(grupo)) continue
      agregar(grupo, grupo.name || 'gondola')
    }
    bikeGroups.forEach((b, i) => agregar(b, b.name || 'bici' + i))
    agregar(scene.getObjectByName('counter_punto_bici'), 'mostrador')
    agregar(scene.getObjectByName('personaje_nacho'), 'nacho')
    agregar(scene.getObjectByName('silla_nacho'), 'silla')
    for (const who of ['noe', 'juan'] as const) {
      const ref = staffRefs[who]
      if (ref) agregar(ref.upper ?? staffGroups[who === 'noe' ? 0 : 1], who)
    }
    return cajas
  }

  function encuadreDinamico(g: THREE.Object3D, centro: THREE.Vector3, frente: THREE.Vector3, compact: boolean) {
    const anclaObj = (g.userData.labelAnchor || g.userData.highlightAnchor) as THREE.Object3D | undefined
    const ancla = new THREE.Vector3()
    if (anclaObj) anclaObj.getWorldPosition(ancla)
    else ancla.set(centro.x + frente.x * 14, FLOOR + 108, centro.z + frente.z * 14)
    const elegido = encuadrarGondola({
      centro: { x: centro.x, y: FLOOR + 62, z: centro.z },
      frente: { x: frente.x, z: frente.z },
      ancla: { x: ancla.x, y: ancla.y, z: ancla.z },
      camY: CAM_Y,
      compact,
      objetivoId: g.name,
      obstaculos: obstaculosEncuadre(g),
      limites: LIMITES_SALON,
    })
    // Validación real: raycast cámara → ancla contra la escena.
    const ray = new THREE.Raycaster()
    const probar = (pos: { x: number; y: number; z: number }) => {
      const desde = new THREE.Vector3(pos.x, pos.y, pos.z)
      const dir = ancla.clone().sub(desde)
      const largo = dir.length()
      if (largo < 1) return false
      ray.set(desde, dir.normalize())
      ray.far = Math.max(1, largo - 4)
      const hits = ray.intersectObjects(scene.children, true)
      return !hits.some((h) => {
        const o = h.object
        if (!o.visible) return false
        const mat = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined
        if (mat && !Array.isArray(mat) && mat.visible === false) return false
        let p: THREE.Object3D | null = o
        while (p) {
          if (p === g) return false
          if (p.name && p.name.startsWith('waypoint')) return false
          if (!p.visible) return false
          p = p.parent
        }
        return true
      })
    }
    if (probar(elegido.pos)) {
      return {
        pos: V(elegido.pos.x, CAM_Y, elegido.pos.z),
        tgt: V(elegido.tgt.x, elegido.tgt.y, elegido.tgt.z),
      }
    }
    // Si el raycast real tapa el elegido, buscar otro candidato oblicuo libre.
    const f = frente.clone().setY(0).normalize()
    let mejor: THREE.Vector3 | null = null
    let mejorDist = -1
    for (const dist of [170, 160, 150, 140, 130, 120, 110]) {
      for (const ang of [0, 18, -18, 32, -32, 46, -46, 58, -58, 70, -70]) {
        const rad = THREE.MathUtils.degToRad(ang)
        const dx = f.x * Math.cos(rad) - f.z * Math.sin(rad)
        const dz = f.x * Math.sin(rad) + f.z * Math.cos(rad)
        const cand = V(centro.x + dx * dist, CAM_Y, centro.z + dz * dist)
        if (cand.x < LIMITES_SALON.minX || cand.x > LIMITES_SALON.maxX || cand.z < LIMITES_SALON.minZ || cand.z > LIMITES_SALON.maxZ) continue
        if (!probar(cand)) continue
        if (dist > mejorDist) {
          mejorDist = dist
          mejor = cand
        }
      }
      if (mejor) break
    }
    const pos = mejor ?? V(elegido.pos.x, CAM_Y, elegido.pos.z)
    return { pos, tgt: V(centro.x, FLOOR + 62, centro.z) }
  }

  function focusSection(id: string, bikeObj: THREE.Object3D | null = null) {
    const datosActuales = getDatos()
    if (hayGondolasGuardadas(datosActuales?.gondolas) && !calcularSeccionesShowroom(datosActuales).some((x) => x.id === id)) return
    walkOn = false
    const compact = isCompact()
    if (id === 'bicicletas') {
      const bk = bikeObj || bikeGroups[0]
      if (!bk) {
        openCatalog('bicicletas')
        return
      }
      focusedKey = 'bicicletas'
      const c = new THREE.Vector3()
      bk.getWorldPosition(c)
      const dir = new THREE.Vector3(665 - c.x, 0, -1100 - c.z).normalize()
      const bikeDist = THREE.MathUtils.clamp(compact ? 200 : 180, compact ? 190 : 170, 520)
      const pos = c.clone().add(dir.multiplyScalar(bikeDist))
      pos.y = CAM_Y
      const tgt = c.clone()
      tgt.y = FLOOR + 24
      aimFocusSpot(tgt)
      setActivePill('bicicletas')
      setMode('moving')
      applyLighting('section')
      flyTo(pos, tgt, 2400, interiorVia(camera.position, pos), () => {
        camBasePos.copy(pos)
        camBaseTgt.copy(tgt)
        setMode('section')
        openCatalog('bicicletas')
      })
      return
    }
    const g = gondolas[id as GondolaId] ?? dinamicasGrupo.get(id)
    if (!g) {
      openCatalog(id)
      return
    }
    focusedKey = id
    const c = new THREE.Vector3()
    g.getWorldPosition(c)
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(g.quaternion)
    const isBackWall = !g.userData.island && Math.abs(fwd.z) > 0.7
    // Distancia mínima 170 desktop / 190 mobile, máxima 520. Sin drawerShift hacia la isla.
    const minDist = compact ? 190 : 170
    const dist = THREE.MathUtils.clamp(
      g.userData.island ? (compact ? 220 : 200) : isBackWall ? (compact ? 210 : 190) : (compact ? 200 : 180),
      minDist,
      520,
    )
    const pos = c.clone().add(fwd.multiplyScalar(dist))
    pos.y = CAM_Y
    const tgt = c.clone()
    tgt.y = FLOOR + (g.userData.island ? 40 : 62)
    // Góndolas laterales frente a las islas: mirarlas en diagonal desde el pasillo, sin entrar en la isla.
    if (id === 'infladores') {
      pos.set(compact ? 700 : 712, CAM_Y, -985)
    } else if (id === 'camaras-bicis') {
      pos.set(compact ? 630 : 618, CAM_Y, -985)
    }
    // Góndolas dinámicas: el frente mira a la pared derecha y la distancia frontal no entra.
    if (g.userData.dinamica) {
      const encuadre = encuadreDinamico(g, c, fwd, compact)
      pos.copy(encuadre.pos)
      tgt.copy(encuadre.tgt)
    }
    aimFocusSpot(V(c.x, tgt.y + 8, c.z))
    setActivePill(id)
    setMode('moving')
    applyLighting('section')
    flyTo(pos, tgt, 2400, interiorVia(camera.position, pos), () => {
      camBasePos.copy(pos)
      camBaseTgt.copy(tgt)
      setMode('section')
      openCatalog(id)
    })
  }

  // ---------- Load GLB (50ce92c: buildInterior + buildFacade + buildBikeRack) ----------
  const loader = new GLTFLoader()
  loader.setMeshoptDecoder(MeshoptDecoder)
  const glbUrl = conBase('/showroom-3d/showroom-pb.glb')
  loader.load(
    glbUrl,
    (gltf) => {
      if (disposed) return
      escena.aplicarMaterialesGLB(gltf.scene)
      // DC-2: el vidrio de la vidriera no proyecta sombra, asi la luz de tarde entra al salon.
      gltf.scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return
        const mats = Array.isArray(o.material) ? o.material : [o.material]
        if (mats.some((m) => m && m.name === 'Dark_Brown_5')) o.castShadow = false
      })
      scene.add(gltf.scene)
      escena.buildExteriorEnv()
      escena.addBrandOverlays()
      escena.buildInterior()
      escena.buildFacade()
      escena.buildBikeRack()
      escena.buildNachoAndChair()
      escena.buildGoogleReviewsWall()
      escena.buildShopPolish()
      buildWaypoints()
      fusionarEstaticosDelShowroom()
      if (sombraMovil) limitarSombrasMovil()
      congelarMatricesEstaticas()
      montarExtrasArtista()
      escenaLista = true
      sincronizarGondolasDinamicas()
      loadEl.hidden = true
      camera.position.copy(EXT.pos)
      camera.lookAt(EXT.tgt)
      camBasePos.copy(EXT.pos)
      camBaseTgt.copy(EXT.tgt)
      setMode('exterior')
      if (opciones.gondolaInicial) {
        camera.position.copy(INTERIOR_VIEW.pos)
        camTarget.copy(INTERIOR_VIEW.tgt)
        camBasePos.copy(INTERIOR_VIEW.pos)
        camBaseTgt.copy(INTERIOR_VIEW.tgt)
        setMode('interior')
        focusSection(opciones.gondolaInicial)
      }
    },
    (ev) => {
      if (disposed) return
      if (ev.total > 0) {
        const pct = Math.min(100, Math.max(15, Math.round((ev.loaded / ev.total) * 100)))
        loadFill.style.width = `${pct}%`
      }
    },
    () => {
      if (disposed) return
      limpiarWebGL()
      fallbackHandle = montarFallbackHTML(
        container,
        catalogo,
        opciones,
        'No pudimos cargar la escena 3D en este dispositivo. Podés recorrer todas las góndolas acá:',
      )
    },
  )


  // ---------- navegación interior: caminar + mirar, acotada al salón (edde6c7) ----------
  const EYE_Y = CAM_Y
  const PITCH_MIN = THREE.MathUtils.degToRad(-20)
  const PITCH_MAX = THREE.MathUtils.degToRad(20)
  const LOOK_DIST = 260
  const PAD = 11
  const WALK_BOUNDS = { minX: 479 + PAD, maxX: 852 - PAD, maxZ: -826 - PAD, minZ: -1481 + PAD }
  const WALK_OBSTACLES = [
    { minX: 569, maxX: 643, minZ: -1093, maxZ: -1067 },
    { minX: 687, maxX: 761, minZ: -1093, maxZ: -1067 },
    { minX: 497, maxX: 573, minZ: -915, maxZ: -855 },
    { minX: 757, maxX: 833, minZ: -915, maxZ: -855 },
    { minX: 762, maxX: 838, minZ: -1454, maxZ: -1396 },
    { minX: 596, maxX: 734, minZ: -1481, maxZ: -1299 },
  ].map((b) => ({ minX: b.minX - PAD, maxX: b.maxX + PAD, minZ: b.minZ - PAD, maxZ: b.maxZ + PAD }))

  let walkOn = false
  const walk = { x: INT.pos.x, y: CAM_Y, z: INT.pos.z, yaw: 0, pitch: 0, yawT: 0, pitchT: 0, goal: null as [number, number] | null }
  const walkKeys = new Set<string>()

  function clampWalk(x: number, z: number): [number, number] {
    x = THREE.MathUtils.clamp(x, WALK_BOUNDS.minX, WALK_BOUNDS.maxX)
    z = THREE.MathUtils.clamp(z, WALK_BOUNDS.minZ, WALK_BOUNDS.maxZ)
    for (let it = 0; it < 3; it++) {
      for (const b of WALK_OBSTACLES) {
        if (x <= b.minX || x >= b.maxX || z <= b.minZ || z >= b.maxZ) continue
        const dl = x - b.minX
        const dr = b.maxX - x
        const dn = z - b.minZ
        const df = b.maxZ - z
        const m = Math.min(dl, dr, dn, df)
        if (m === dl) x = b.minX
        else if (m === dr) x = b.maxX
        else if (m === dn) z = b.minZ
        else z = b.maxZ
      }
      x = THREE.MathUtils.clamp(x, WALK_BOUNDS.minX, WALK_BOUNDS.maxX)
      z = THREE.MathUtils.clamp(z, WALK_BOUNDS.minZ, WALK_BOUNDS.maxZ)
    }
    return [x, z]
  }
  function walkAnglesFrom(pos: THREE.Vector3, tgt: THREE.Vector3) {
    const dx = tgt.x - pos.x
    const dy = tgt.y - pos.y
    const dz = tgt.z - pos.z
    return {
      yaw: Math.atan2(dx, -dz),
      pitch: THREE.MathUtils.clamp(Math.atan2(dy, Math.hypot(dx, dz)), PITCH_MIN, PITCH_MAX),
    }
  }

  // ---------- recorrido guiado por puntos (d92ebb3) ----------
  type SpotId = 'entrada' | 'izquierda' | 'derecha' | 'fondo' | 'islas' | 'resenas'
  const VIEWPOINTS: { id: SpotId; label: string; pos: THREE.Vector3; tgt: THREE.Vector3; mark: THREE.Vector3 }[] = [
    { id: 'entrada', label: 'Entrada', pos: V(665, CAM_Y, -840), tgt: V(665, 84, -1340), mark: V(665, FLOOR, -900) },
    { id: 'izquierda', label: 'Pasillo izquierdo', pos: V(600, CAM_Y, -980), tgt: V(470, 86, -1160), mark: V(628, FLOOR, -1065) },
    { id: 'derecha', label: 'Pasillo derecho', pos: V(730, CAM_Y, -980), tgt: V(860, 86, -1160), mark: V(702, FLOOR, -1065) },
    { id: 'fondo', label: 'Fondo y mostrador', pos: V(665, CAM_Y, -1105), tgt: V(665, 86, -1360), mark: V(665, FLOOR, -1192) },
    { id: 'islas', label: 'Islas centrales', pos: V(665, CAM_Y, -900), tgt: V(665, 72, -1120), mark: V(665, FLOOR, -1048) },
    { id: 'resenas', label: 'Reseñas de Google', pos: V(665, CAM_Y, -960), tgt: V(665, 161, -1497), mark: V(665, FLOOR, -1240) },
  ]
  let currentSpot: SpotId = 'entrada'
  const waypointMeshes: THREE.Group[] = []
  const waypointHits: THREE.Mesh[] = []

  // Objetos 100% estáticos: no recomputar matriz local cada frame. Noe/Juan (upper/head/brazos) y luces siguen dinámicos.
  // Perf: fusionar mallas estáticas por material (menos draw calls, mismo aspecto).
  function fusionarEstaticosDelShowroom() {
    const animados: THREE.Object3D[] = []
    const contenedores: THREE.Object3D[] = [...shelfGroups, ...bikeGroups, ...staffGroups]
    for (const who of ['noe', 'juan'] as const) {
      const ref = staffRefs[who]
      if (!ref) continue
      animados.push(ref.upper, ref.head, ref.mouth, ref.rightArm, ref.leftArm, ...ref.eyes)
    }
    const nacho = escena.getNacho()
    if (nacho) {
      contenedores.push(nacho.root)
      animados.push(nacho.root, nacho.hips, nacho.torso, nacho.head, nacho.mouth, nacho.armL, nacho.armR, nacho.legL, nacho.legR, nacho.forearmL, nacho.forearmR, nacho.shinL, nacho.shinR, ...nacho.eyes)
    }
    const envAnim = escena.getEnvAnim()
    if (envAnim) {
      animados.push(envAnim.clouds, ...envAnim.clouds.children, envAnim.workshopWheel, envAnim.fan, envAnim.fanBlades)
      envAnim.plants.traverse((o) => {
        if (o instanceof THREE.Group) animados.push(o)
      })
    }
    contenedores.push(...waypointMeshes)
    const excluirMallas = new Set<THREE.Object3D>([...doorMeshes, ...waypointHits])
    for (const g of shelfGroups) {
      const sign = g.userData.sign as THREE.Object3D | undefined
      const signBox = g.userData.signBox as THREE.Object3D | undefined
      if (sign) excluirMallas.add(sign)
      if (signBox) excluirMallas.add(signBox)
    }
    const reviews = escena.getGoogleReviews()
    if (reviews) {
      for (const h of reviews.hitMeshes) excluirMallas.add(h)
    }
    // Conservar las primeras mallas de cada bici: el highlight de proximidad toma las 3 primeras.
    for (const grp of bikeGroups) {
      const mats: THREE.Material[] = []
      const seen = new Set<THREE.Material>()
      grp.traverse((o) => {
        if (!(o instanceof THREE.Mesh) || !(o.material instanceof THREE.MeshStandardMaterial) || o.material.visible === false) return
        if (mats.length < 3) {
          excluirMallas.add(o)
          if (!seen.has(o.material)) {
            seen.add(o.material)
            mats.push(o.material)
          }
        }
      })
    }
    const res = fusionarMallasEstaticas(scene, {
      animados,
      contenedores,
      excluirSubarboles: [],
      raicesLocales: [...bikeGroups],
      gruposOcultables: [...shelfGroups, ...bikeGroups],
      excluirMallas,
    })
    if (new URLSearchParams(location.search).has('perf')) {
      ;(window as unknown as { __PB_PERF_MERGE__?: unknown }).__PB_PERF_MERGE__ = res
    }
  }

  // Móvil: solo personajes y piezas grandes siguen proyectando sombra.
  function limitarSombrasMovil() {
    const personajes: THREE.Object3D[] = [...staffGroups]
    const nacho = escena.getNacho()
    if (nacho) personajes.push(nacho.root)
    const esPersonaje = (o: THREE.Object3D) => {
      let p: THREE.Object3D | null = o
      while (p) {
        if (personajes.includes(p)) return true
        p = p.parent
      }
      return false
    }
    const box = new THREE.Box3()
    const size = new THREE.Vector3()
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !o.castShadow) return
      if (esPersonaje(o)) return
      box.setFromObject(o)
      box.getSize(size)
      const grande = Math.max(size.x, size.y, size.z) >= 280
      if (!grande) o.castShadow = false
    })
  }

  // Clientes, noche, arbolito y campanita: se montan DESPUÉS de fusionar y congelar, así quedan dinámicos
  // (fuera de congelarMatricesEstaticas) y sus jerarquías no se fusionan.
  let clientesRef: ClienteRef[] = []
  let nocheRef: NocheRef | null = null
  let navidadRef: NavidadRef = { group: null, luces: null, estrella: null, activo: false }
  let campanitaRef: THREE.Group | null = null
  function montarExtrasArtista() {
    clientesRef = buildClientes(scene, { movil: sombraMovil })
    navidadRef = buildArbolNavidad(scene, FLOOR)
    campanitaRef = buildCampanita(scene)
    nocheRef = buildEntornoNoche(scene, FLOOR)
    const excluirExtras: THREE.Object3D[] = [nocheRef.luna]
    if (navidadRef.estrella) excluirExtras.push(navidadRef.estrella)
    if (navidadRef.luces) excluirExtras.push(navidadRef.luces)
    const badajo = campanitaRef.getObjectByName('campanita_badajo')
    if (badajo) excluirExtras.push(badajo)
    fusionarExtras({
      clientes: clientesRef.map((c) => c.group),
      // El entorno nocturno es una raíz separada: su toggle sigue ocultando todo el grupo.
      decoracion: [...(navidadRef.group ? [navidadRef.group] : []), campanitaRef, nocheRef.group],
      excluir: excluirExtras,
      movil: sombraMovil,
    })
    const aplicarNoche = nocheRef.setNoche
    nocheRef.setNoche = (noche: boolean) => {
      aplicarNoche(noche)
      ajustarNavidadNoche(navidadRef, noche)
    }
    ajustarNavidadNoche(navidadRef, nocheRef.esNoche)
  }

  function congelarMatricesEstaticas() {
    const dinamicos = new Set<THREE.Object3D>()
    for (const who of ['noe', 'juan'] as const) {
      const ref = staffRefs[who]
      if (!ref) continue
      dinamicos.add(ref.upper)
      dinamicos.add(ref.head)
      dinamicos.add(ref.mouth)
      ref.eyes.forEach((eye) => dinamicos.add(eye))
      dinamicos.add(ref.rightArm)
      dinamicos.add(ref.leftArm)
    }
    const nacho = escena.getNacho()
    if (nacho) {
      dinamicos.add(nacho.root)
      dinamicos.add(nacho.hips)
      dinamicos.add(nacho.torso)
      dinamicos.add(nacho.head)
      dinamicos.add(nacho.mouth)
      nacho.eyes.forEach((eye) => dinamicos.add(eye))
      dinamicos.add(nacho.armL)
      dinamicos.add(nacho.armR)
      dinamicos.add(nacho.legL)
      dinamicos.add(nacho.legR)
      dinamicos.add(nacho.forearmL)
      dinamicos.add(nacho.forearmR)
      dinamicos.add(nacho.shinL)
      dinamicos.add(nacho.shinR)
    }
    const envAnim = escena.getEnvAnim()
    if (envAnim) {
      dinamicos.add(envAnim.clouds)
      envAnim.clouds.children.forEach((c) => dinamicos.add(c))
      dinamicos.add(envAnim.plants)
      envAnim.plants.traverse((o) => {
        if (o instanceof THREE.Group) dinamicos.add(o)
      })
      dinamicos.add(envAnim.workshopWheel)
      dinamicos.add(envAnim.fan)
      dinamicos.add(envAnim.fanBlades)
    }
    scene.updateMatrixWorld(true)
    scene.traverse((o) => {
      if (o === scene || dinamicos.has(o)) return
      if ((o as THREE.Light).isLight || (o as THREE.Camera).isCamera) return
      o.updateMatrix()
      o.matrixAutoUpdate = false
    })
  }

  function buildWaypoints() {
    if (waypointMeshes.length) return
    for (const vp of VIEWPOINTS) {
      const g = new THREE.Group()
      g.name = 'waypoint_' + vp.id
      g.userData.waypoint = vp.id
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(8.5, 14.5, 48),
        new THREE.MeshBasicMaterial({ color: '#C8102E', transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false }),
      )
      ring.rotation.x = -Math.PI / 2
      ring.position.y = 0.7
      const glow = new THREE.Mesh(
        new THREE.RingGeometry(14.5, 19.5, 48),
        new THREE.MeshBasicMaterial({ color: '#FFF4DC', transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false }),
      )
      glow.rotation.x = -Math.PI / 2
      glow.position.y = 0.55
      const core = new THREE.Mesh(
        new THREE.CircleGeometry(4.6, 28),
        new THREE.MeshBasicMaterial({ color: '#FFF8EC', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }),
      )
      core.rotation.x = -Math.PI / 2
      core.position.y = 0.8
      const hit = new THREE.Mesh(
        new THREE.CircleGeometry(22, 24),
        new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }),
      )
      hit.rotation.x = -Math.PI / 2
      hit.position.y = 1.1
      hit.userData.waypoint = vp.id
      g.add(ring, glow, core, hit)
      const mk = vp.mark || vp.pos
      g.position.set(mk.x, FLOOR + 0.6, mk.z)
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) o.userData.waypoint = vp.id
      })
      scene.add(g)
      waypointMeshes.push(g)
      waypointHits.push(hit)
    }
    updateWaypointVisibility()
  }

  function updateWaypointVisibility(t = 0) {
    const show = mode === 'interior' && !drawerSection
    const pulse = 0.78 + Math.sin(t * 0.0022) * 0.14
    for (const g of waypointMeshes) {
      const here = g.userData.waypoint === currentSpot
      g.visible = show && !here
      if (g.visible) {
        const ring = g.children[0]
        if (ring instanceof THREE.Mesh && ring.material instanceof THREE.MeshBasicMaterial) ring.material.opacity = pulse
      }
    }
  }

  function spotById(id: string) {
    return VIEWPOINTS.find((v) => v.id === id) || VIEWPOINTS[0]
  }

  function goToSpot(id: string) {
    const vp = spotById(id)
    closeDrawer()
    focusedKey = null
    currentSpot = vp.id
    setMode('moving')
    applyLighting('interior')
    const span = camera.position.distanceTo(vp.pos)
    flyTo(vp.pos, vp.tgt, span > 220 ? 2800 : 2200, interiorVia(camera.position, vp.pos), () => {
      camBasePos.copy(vp.pos)
      camBaseTgt.copy(vp.tgt)
      setMode('interior')
      resetWalk(vp.pos, vp.tgt)
      currentSpot = vp.id
      updateWaypointVisibility()
    })
  }

  function resetWalk(pos: THREE.Vector3, tgt: THREE.Vector3) {
    const [x, z] = clampWalk(pos.x, pos.z)
    const a = walkAnglesFrom(pos, tgt)
    Object.assign(walk, { x, y: pos.y, z, yaw: a.yaw, pitch: a.pitch, yawT: a.yaw, pitchT: a.pitch, goal: null })
    walkOn = true
  }
  function syncWalkFromCamera() {
    const [x, z] = clampWalk(camera.position.x, camera.position.z)
    const a = walkAnglesFrom(camera.position, camTarget)
    Object.assign(walk, { x, y: camera.position.y, z, yaw: a.yaw, pitch: a.pitch, yawT: a.yaw, pitchT: a.pitch, goal: null })
    walkOn = true
  }
  function canNavigate() {
    return !tween && (mode === 'interior' || mode === 'section' || mode === 'staff')
  }
  function ensureWalk() {
    if (walkOn && mode === 'interior') return
    if (mode === 'section' || mode === 'staff') {
      focusedKey = null
      closeDrawer()
      setMode('interior')
    }
    syncWalkFromCamera()
  }
  function lookBy(dx: number, dy: number) {
    if (!canNavigate()) return
    ensureWalk()
    const k = isCompact() ? 0.0032 : 0.0028
    walk.yawT -= dx * k
    walk.pitchT = THREE.MathUtils.clamp(walk.pitchT + dy * k * 0.8, PITCH_MIN, PITCH_MAX)
  }
  function moveWalk(_forward: number, _strafe: number) {
    // recorrido guiado: no hay caminata libre
  }
  function walkToPoint(_x: number, _z: number) {
    // recorrido guiado: el piso no desplaza la cámara
  }
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -FLOOR)
  const floorHit = new THREE.Vector3()
  function tapFloorOrStep(_ndc: THREE.Vector2) {
    // El piso vacío no camina: solo los anillos de punto de vista mueven la cámara.
  }
  function updateWalk(dt: number) {
    // teclado de caminata desactivado: el recorrido es por puntos de vista
    if (false && walkKeys.size && canNavigate()) {
      const sp = 150 * dt
      let f = 0
      let st = 0
      if (walkKeys.has('w') || walkKeys.has('arrowup')) f += sp
      if (walkKeys.has('s') || walkKeys.has('arrowdown')) f -= sp
      if (walkKeys.has('d') || walkKeys.has('arrowright')) st += sp
      if (walkKeys.has('a') || walkKeys.has('arrowleft')) st -= sp
      if (f || st) moveWalk(f, st)
    }
    const kl = 1 - Math.pow(0.004, dt)
    walk.yaw += (walk.yawT - walk.yaw) * kl
    walk.pitch += (walk.pitchT - walk.pitch) * kl
    if (walk.goal) {
      const dx = walk.goal[0] - walk.x
      const dz = walk.goal[1] - walk.z
      const d = Math.hypot(dx, dz)
      if (d < 0.4) {
        walk.x = walk.goal[0]
        walk.z = walk.goal[1]
        walk.goal = null
      } else {
        const step = Math.min(d, Math.max(d * kl, 0), 260 * dt + d * kl * 0.5)
        const nx = walk.x + (dx / d) * Math.min(step, d)
        const nz = walk.z + (dz / d) * Math.min(step, d)
        const [cx, cz] = clampWalk(nx, nz)
        if (Math.hypot(cx - nx, cz - nz) > 0.01 && Math.hypot(cx - walk.x, cz - walk.z) < 0.3) walk.goal = null
        walk.x = cx
        walk.z = cz
      }
    }
    const cp = Math.cos(walk.pitch)
    camera.position.set(walk.x, walk.y, walk.z)
    camTarget.set(
      walk.x + Math.sin(walk.yaw) * cp * LOOK_DIST,
      camera.position.y + Math.sin(walk.pitch) * LOOK_DIST,
      walk.z - Math.cos(walk.yaw) * cp * LOOK_DIST,
    )
    camBasePos.copy(camera.position)
    camBaseTgt.copy(camTarget)
  }

  const navPtrs = new Map<number, { x: number; y: number }>()
  let navDrag: { id: number; x: number; y: number; moved: boolean; button: number } | null = null
  let pinchDist = 0

  const onNavPointerDown = (e: PointerEvent) => {
    navPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (navPtrs.size === 1) navDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, button: e.button }
    if (navPtrs.size === 2) {
      const [a, b] = [...navPtrs.values()]
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y)
      if (navDrag) navDrag.moved = true
    }
  }
  const onNavPointerMove = (e: PointerEvent) => {
    const p = navPtrs.get(e.pointerId)
    if (!p) return
    const px = p.x
    const py = p.y
    p.x = e.clientX
    p.y = e.clientY
    if (!canNavigate()) return
    if (navPtrs.size >= 2) {
      const [a, b] = [...navPtrs.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      /* pellizco no desplaza: recorrido guiado */
      pinchDist = d
      return
    }
    if (!navDrag || navDrag.id !== e.pointerId || navDrag.button === 2) return
    if (!navDrag.moved && Math.hypot(e.clientX - navDrag.x, e.clientY - navDrag.y) <= 8) return
    navDrag.moved = true
    lookBy(e.clientX - px, e.clientY - py)
    canvas.style.cursor = 'grabbing'
  }
  const endNavPtr = (e: PointerEvent) => {
    navPtrs.delete(e.pointerId)
    if (navPtrs.size < 2) pinchDist = 0
    if (navDrag && navDrag.id === e.pointerId) navDrag = null
  }
  const onWheel = (e: WheelEvent) => {
    if (!canNavigate()) return
    e.preventDefault() // la rueda no camina ni hace zoom
  }

  function focoEnCampo(target: EventTarget | null) {
    if (!(target instanceof HTMLElement)) return false
    const tag = target.tagName
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
  }
  const onWalkKeyDown = (ev: KeyboardEvent) => {
    const k = ev.key.toLowerCase()
    if (!['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) return
    if (!canNavigate()) return
    if (drawerSection || focoEnCampo(ev.target) || focoEnCampo(document.activeElement)) return
    ev.preventDefault()
    walkKeys.add(k)
  }
  const onWalkKeyUp = (ev: KeyboardEvent) => {
    walkKeys.delete(ev.key.toLowerCase())
  }
  const onWalkBlur = () => {
    walkKeys.clear()
  }

  // ---------- Events, Parallax & Raycasting ----------
  const ray = new THREE.Raycaster()
  let downAt: [number, number, number] | null = null
  let lastNavTap = -Infinity

  function ndcFromEvent(e: PointerEvent): THREE.Vector2 {
    const rect = canvas.getBoundingClientRect()
    const w = Math.max(1, rect.width)
    const h = Math.max(1, rect.height)
    return new THREE.Vector2(((e.clientX - rect.left) / w) * 2 - 1, -((e.clientY - rect.top) / h) * 2 + 1)
  }

  const onPointerDown = (e: PointerEvent) => {
    downAt = [e.clientX, e.clientY, e.pointerId]
  }
  const onPointerUp = (e: PointerEvent) => {
    if (!downAt || downAt[2] !== e.pointerId) return
    const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 8
    downAt = null
    if (moved || navPtrs.size > 0) return
    const tapNow = performance.now()
    if (tapNow - lastNavTap < 350) return // doble clic/toque: ignorar el segundo toque
    lastNavTap = tapNow
    const ndc = ndcFromEvent(e)
    ray.setFromCamera(ndc, camera)
    if (mode === 'exterior') {
      if (ray.intersectObjects(doorMeshes, false).length) enterStore()
    } else if (mode === 'interior' || mode === 'section' || mode === 'staff') {
      const reviewsRef = escena.getGoogleReviews()
      if (reviewsRef) {
        const revHit = ray.intersectObjects(reviewsRef.hitMeshes, false)
        if (revHit.length) {
          const slot = Number(revHit[0].object.userData.reviewSlot) || 1
          googleReviewsApi.open(slot)
          return
        }
      }
      const nachoRef = escena.getNacho()
      if (nachoRef && ray.intersectObject(nachoRef.root, true).length) {
        animCtrl?.dance()
        cycleStaffSpeech('nacho')
        return
      }
      const staffHit = ray.intersectObjects(staffGroups, true)
      if (staffHit.length) {
        const who = staffHit[0].object.userData.staff
        if (who === 'noe' || who === 'juan') {
          cycleStaffSpeech(who)
          return
        }
      }
      const bikeHit = ray.intersectObjects(bikeGroups.filter((g) => g.visible), true)
      if (bikeHit.length) {
        let grp: THREE.Object3D = bikeHit[0].object
        while (grp.parent && !bikeGroups.includes(grp as THREE.Group)) grp = grp.parent
        focusSection('bicicletas', grp)
        return
      }
      const hits = ray.intersectObjects(shelfGroups.filter((g) => g.visible), true)
      if (hits.length) {
        const id = detectarGondolaEnNodo(hits[0].object)
        if (id) {
          focusSection(id)
          return
        }
      }
      if (mode === 'interior') {
        const wp = ray.intersectObjects(waypointHits, false)
        if (wp.length) {
          const id = wp[0].object.userData.waypoint
          if (typeof id === 'string' && id !== currentSpot) {
            goToSpot(id)
            return
          }
        }
      }
      tapFloorOrStep(ndc)
    }
  }
  const onPointerMove = (e: PointerEvent) => {
    // En touch no hay cursor: evitar raycast + getBoundingClientRect en cada pointermove del arrastre.
    if (e.pointerType !== 'mouse') return
    if (e.pointerType === 'mouse') {
      const rect = canvas.getBoundingClientRect()
      ptrNdc.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1
      ptrNdc.y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1
    }
    if (mode !== 'exterior' && mode !== 'interior' && mode !== 'section' && mode !== 'staff') {
      canvas.style.cursor = 'default'
      return
    }
    ray.setFromCamera(ndcFromEvent(e), camera)
    const reviewsRef = escena.getGoogleReviews()
    const nachoRef = escena.getNacho()
    const hit =
      mode === 'exterior'
        ? ray.intersectObjects(doorMeshes, false).length
        : (reviewsRef ? ray.intersectObjects(reviewsRef.hitMeshes, false).length : 0) ||
          (nachoRef ? ray.intersectObject(nachoRef.root, true).length : 0) ||
          ray.intersectObjects(staffGroups, true).length ||
          ray.intersectObjects(bikeGroups, true).length ||
          ray.intersectObjects(shelfGroups, true).length
    canvas.style.cursor = hit ? 'pointer' : 'default'
  }

  canvas.addEventListener('pointerdown', onNavPointerDown)
  canvas.addEventListener('pointermove', onNavPointerMove)
  canvas.addEventListener('pointerup', endNavPtr)
  canvas.addEventListener('pointercancel', endNavPtr)
  canvas.addEventListener('wheel', onWheel, { passive: false })
  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointermove', onPointerMove)

  pillEl.addEventListener('click', enterStore)
  btnBack.addEventListener('click', goInterior)
  btnExit.addEventListener('click', goExterior)
  dClose.addEventListener('click', closeDrawer)
  backdropEl.addEventListener('click', closeDrawer)
  dCartBtn.addEventListener('click', () => {
    closeDrawer()
    opciones.onAbrirCarrito?.()
  })

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && drawerSection) closeDrawer()
  }
  const blockZoom = (e: Event) => {
    e.preventDefault()
  }
  let lastTouchEnd = 0
  const onTouchEndZoom = (e: TouchEvent) => {
    const now = Date.now()
    if (now - lastTouchEnd < 300) e.preventDefault()
    lastTouchEnd = now
  }
  stage.addEventListener('dblclick', blockZoom, { passive: false })
  stage.addEventListener('gesturestart', blockZoom, { passive: false })
  stage.addEventListener('gesturechange', blockZoom, { passive: false })
  stage.addEventListener('gestureend', blockZoom, { passive: false })
  canvas.addEventListener('touchend', onTouchEndZoom, { passive: false })

  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keydown', onWalkKeyDown)
  window.addEventListener('keyup', onWalkKeyUp)
  window.addEventListener('blur', onWalkBlur)
  window.addEventListener('resize', resize)

  let ro: ResizeObserver | null = null
  if ('ResizeObserver' in window) {
    ro = new ResizeObserver(resize)
    ro.observe(stage)
  }

  // ---------- WebGL Context Lost / Restored & Visibility Pause ----------
  const onContextLost = (e: Event) => {
    e.preventDefault()
    contextLost = true
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    clearSpeechTypewriter()
    animCtrl?.dispose()
    extrasCtrl?.dispose()
    animCtrl = null
    ctxMsg.classList.add('show')
  }

  const onContextRestored = () => {
    if (disposed) return
    contextLost = false
    ctxMsg.classList.remove('show')
    try {
      envRT.dispose()
      pmrem.dispose()
      pmrem = new THREE.PMREMGenerator(renderer)
      envRT = pmrem.fromScene(new RoomEnvironment(), 0.04)
      scene.environment = envRT.texture
    } catch {
      /* fallback sin envMap si el contexto tarda */
    }
    resize()
    if (!document.hidden && !rafId) rafId = requestAnimationFrame(animate)
  }

  canvas.addEventListener('webglcontextlost', onContextLost)
  canvas.addEventListener('webglcontextrestored', onContextRestored)

  const onVisibility = () => {
    if (disposed || contextLost) return
    if (document.hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    } else if (!rafId) {
      rafId = requestAnimationFrame(animate)
    }
  }
  document.addEventListener('visibilitychange', onVisibility)

  // ---------- Overlays & Render loop (9d2d903 + 7f46b4e) ----------
  const overlayProj = new THREE.Vector3()
  const doorPill = new THREE.Vector3(DOOR.x, DOOR.y + 18, DOOR.z)
  let pillX = NaN
  let pillY = NaN

  function updateOverlays(t: number) {
    const glow = escena.getGlow()
    if (mode === 'exterior') {
      const p = overlayProj.copy(doorPill).project(camera)
      const px = ((p.x + 1) / 2) * stage.clientWidth
      const py = ((1 - p.y) / 2) * stage.clientHeight
      if (!(Math.abs(pillX - px) <= 0.5) || !(Math.abs(pillY - py) <= 0.5)) {
        pillX = px
        pillY = py
        pillEl.style.left = `${px}px`
        pillEl.style.top = `${py}px`
      }
      if (glow && glow.material instanceof THREE.MeshBasicMaterial) {
        glow.material.opacity = 0.1 + 0.08 * Math.sin(t / 350)
      }
    } else if (glow && glow.material instanceof THREE.MeshBasicMaterial) {
      glow.material.opacity = 0
    }
  }

  let extrasCtrl: ExtrasAnimator | null = null
  animCtrl = crearAnimadorShowroom({
    camera,
    stage,
    floorY: FLOOR,
    getNacho: escena.getNacho,
    getEnvAnim: escena.getEnvAnim,
    getMouths: escena.getMouths,
    getAbiertoMat: escena.getAbiertoMat,
    staffRefs,
    sectionAnchors,
    getCatalog: () => catalogo,
    isCompact,
    proxTagEl,
    onSelectSection: (id) => focusSection(id),
  })

  const perfDebug = new URLSearchParams(location.search).has('perf')
  let perfFrames = 0
  let animPrev = 0
  function animate(t: number) {
    if (disposed || contextLost || document.hidden) {
      rafId = 0
      animPrev = 0
      return
    }
    rafId = requestAnimationFrame(animate)
    const wantFov = wantFovFor(lightPreset)

    // Smooth warm lighting transitions (9d2d903)
    const lk = 0.085
    sun.intensity += (lightGoal.sun - sun.intensity) * lk
    hemi.intensity += (lightGoal.hemi - hemi.intensity) * lk
    scene.environmentIntensity += (lightGoal.env - scene.environmentIntensity) * lk
    ceilKey.intensity += (lightGoal.ceilKey - ceilKey.intensity) * lk
    counterSpot.intensity += (lightGoal.counterSpot - counterSpot.intensity) * lk
    focusSpot.intensity += (lightGoal.focusSpot - focusSpot.intensity) * lk
    counterRim.intensity += (lightGoal.counterRim - counterRim.intensity) * lk
    counterRim.color.lerp(lightGoal.rimColor, lk)
    fillFront.intensity += (lightGoal.fillFront - fillFront.intensity) * lk
    fillLeft.intensity += (lightGoal.fillLeft - fillLeft.intensity) * lk
    fillRight.intensity += (lightGoal.fillRight - fillRight.intensity) * lk
    fillBack.intensity += (lightGoal.fillBack - fillBack.intensity) * lk
    windowSun.intensity += (lightGoal.windowSun - windowSun.intensity) * lk
    bikeAccentL.intensity += (lightGoal.bikeAccent - bikeAccentL.intensity) * lk
    bikeAccentR.intensity += (lightGoal.bikeAccent - bikeAccentR.intensity) * lk
    bikeAccentBack.intensity += (lightGoal.bikeAccent - bikeAccentBack.intensity) * lk
    nachoSpot.intensity += (lightGoal.nachoSpot - nachoSpot.intensity) * lk
    tallerSpot.intensity += (lightGoal.tallerSpot - tallerSpot.intensity) * lk
    reviewsSpot.intensity += (lightGoal.reviewsSpot - reviewsSpot.intensity) * lk
    floorBounce.intensity += (lightGoal.floorBounce - floorBounce.intensity) * lk
    focusSpot.position.lerp(lightGoal.focusPos, 0.12)
    focusSpot.target.position.lerp(lightGoal.focusTgt, 0.12)

    // Smooth ACESFilmic iris exposure & atmospheric color grade transitions (7f46b4e)
    renderer.toneMappingExposure += (gradeGoal.exp - renderer.toneMappingExposure) * lk
    bgColor.lerp(gradeGoal.bg, lk)
    fog.color.lerp(gradeGoal.fogColor, lk)
    fog.density += (gradeGoal.fogDensity - fog.density) * lk
    if (
      Math.abs(specularCurrent.r - specularGoal.r) +
      Math.abs(specularCurrent.g - specularGoal.g) +
      Math.abs(specularCurrent.b - specularGoal.b) > 0.0001
    ) {
      specularCurrent.lerp(specularGoal, lk)
      for (const mat of specularMats) mat.specularColor.copy(specularCurrent)
    }

    const dtFrame = Math.min(0.05, Math.max(0.001, (t - (animPrev || t)) / 1000))
    animPrev = t

    if (Math.abs(camera.fov - wantFov) > 0.01) {
      camera.fov = THREE.MathUtils.damp(camera.fov, wantFov, 2.5, dtFrame)
      camera.updateProjectionMatrix()
    }

    if (tween) {
      const k = Math.max(0, Math.min(1, (t - tween.start) / tween.ms))
      const e = ease(k)
      if (tween.curve) {
        tween.curve.getPointAt(e, camera.position)
      } else {
        camera.position.lerpVectors(tween.p0, tween.p1, e)
      }
      const yaw = tween.yaw0 + tween.dYaw * e
      const pitch = tween.pitch0 + tween.dPitch * e
      const cp = Math.cos(pitch)
      camTarget.set(
        camera.position.x + Math.sin(yaw) * cp * LOOK_DIST,
        camera.position.y + Math.sin(pitch) * LOOK_DIST,
        camera.position.z - Math.cos(yaw) * cp * LOOK_DIST,
      )
      if (k >= 1) {
        const d = tween.done
        tween = null
        d?.()
      }
    } else if (mode === 'interior' && walkOn) {
      updateWalk(dtFrame)
    } else if (mode === 'exterior') {
      // Exterior 100% estático hasta tocar la puerta
      camera.position.copy(camBasePos)
      camTarget.copy(camBaseTgt)
    } else if (mode === 'section' || mode === 'staff') {
      // Sin respiración ni parallax: encuadre quieto en sección y staff.
      camera.position.copy(camBasePos)
      camTarget.copy(camBaseTgt)
    }

    const sec = t * 0.001
    const drawerOpen = isDrawerOrCartOpen()
    extrasCtrl?.antesLuces()

    camera.lookAt(camTarget)
    animCtrl?.update(dtFrame, sec, mode, drawerOpen)
    if (!extrasCtrl && escenaLista) {
      extrasCtrl = crearAnimacionesExtras({
        stage,
        scene,
        lights,
        getClientes: () => clientesRef,
        getNoche: () => nocheRef,
        getNavidad: () => navidadRef,
        getCampanita: () => campanitaRef,
        getClouds: () => escena.getEnvAnim()?.clouds ?? null,
        isReducedMotion: () => animCtrl?.isReducedMotion() ?? false,
      })
    }
    extrasCtrl?.update(dtFrame, sec, mode)
    updateOverlays(t)
    updateWaypointVisibility(t)
    updateSpeech()
    renderer.render(scene, camera)
    if (perfDebug) {
      perfFrames++
      if (perfFrames === 30 || perfFrames % 120 === 0) {
        const info = renderer.info.render
        ;(window as unknown as { __PB_PERF__?: unknown }).__PB_PERF__ = {
          calls: info.calls,
          triangles: info.triangles,
        }
      }
    }
  }

  if (!document.hidden) rafId = requestAnimationFrame(animate)

  function actualizarCatalogo(nuevo: CatalogoShowroom) {
    if (disposed) return
    if (fallbackHandle) {
      fallbackHandle.actualizarCatalogo(nuevo)
      return
    }
    catalogo = nuevo
    sincronizarGondolasDinamicas()
    pintarResenas()
    animCtrl?.invalidateCatalog()
    if (drawerSection) openCatalog(drawerSection)
  }

  const googleReviewsApi = {
    get group() {
      return escena.getGoogleReviews()?.group ?? null
    },
    get cards() {
      return escena.getGoogleReviews()?.cards ?? []
    },
    get url() {
      return resenasUrl || null
    },
    open(slot?: number) {
      const reviewSlot = slot ?? 1
      window.dispatchEvent(
        new CustomEvent('pb:open-google-reviews', {
          detail: { slot: reviewSlot, url: resenasUrl || null },
        }),
      )
    },
  }

  const onOpenGoogleReviews = () => {
    if (disposed) return
    pintarResenas()
    setReviewsOpen(true)
    reviewsEl.scrollTop = 0
    animCtrl?.hideProximity()
    updateSpeech()
  }
  window.addEventListener('pb:open-google-reviews', onOpenGoogleReviews)

  // API pública para QA y pases coordinados (compatibilidad con 69683d5)
  const apiPublica: Record<string, unknown> = {
    scene,
    camera,
    renderer,
    lights,
    grading: gradeGoal,
    gondolas,
    bikes: bikeGroups,
    anchors: sectionAnchors,
    staff: staffRefs,
    get nacho() {
      return escena.getNacho()
    },
    get mouths() {
      return escena.getMouths()
    },
    get envAnim() {
      return escena.getEnvAnim()
    },
    get clientes() {
      return clientesRef
    },
    get noche() {
      return nocheRef
    },
    get navidad() {
      return navidadRef
    },
    get campanita() {
      return campanitaRef
    },
    googleReviews: googleReviewsApi,
    get sections() {
      return seccionesPublicas()
    },
    get catalog() {
      return catalogo
    },
    setCatalog(itemsByCategory: Partial<Record<GondolaId, ProductoGondola[]>>) {
      if (!itemsByCategory || typeof itemsByCategory !== 'object') return
      const merged = { ...catalogo }
      for (const [k, v] of Object.entries(itemsByCategory)) {
        if (esGondolaId(k) && Array.isArray(v)) merged[k] = v
      }
      actualizarCatalogo(merged)
    },
    focusSection,
    focusStaff,
    enterStore,
    goInterior,
    goExterior,
    showStaffDialog,
    hideStaffDialog,
    goToSpot,
    animations: {
      get nachoState(): NachoState {
        return animCtrl?.getNachoState() ?? 'welcome'
      },
      setNachoState(state: NachoState) {
        animCtrl?.setNachoState(state)
      },
      get talking() {
        return animCtrl?.getTalkingState() ?? { nacho: false, noe: false, juan: false }
      },
      startTalking(who: CharacterId, durationMs = 2000) {
        animCtrl?.startTalking(who, durationMs)
      },
      stopTalking(who?: CharacterId) {
        clearSpeechTypewriter(who)
        animCtrl?.stopTalking(who)
      },
      get reducedMotion() {
        return animCtrl?.isReducedMotion() ?? false
      },
      get proximity() {
        return animCtrl?.getProximity() ?? { id: null, key: null, distance: Infinity, productName: '', priceText: '', visible: false }
      },
      proxTagEl,
      dance() {
        animCtrl?.dance()
      },
      get clientesEstado() {
        return extrasCtrl?.getClientesEstado() ?? []
      },
      get campanita() {
        return extrasCtrl?.getCampanitaEstado() ?? { sonadas: 0, silenciada: false, balanceando: false }
      },
    },
  }
  window.PUNTO_BICI_SHOWROOM = apiPublica

  let webglLimpiado = false
  function limpiarWebGL() {
    if (webglLimpiado) return
    webglLimpiado = true
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    canvas.removeEventListener('pointerdown', onNavPointerDown)
    canvas.removeEventListener('pointermove', onNavPointerMove)
    canvas.removeEventListener('pointerup', endNavPtr)
    canvas.removeEventListener('pointercancel', endNavPtr)
    canvas.removeEventListener('wheel', onWheel)
    canvas.removeEventListener('pointerdown', onPointerDown)
    canvas.removeEventListener('pointerup', onPointerUp)
    canvas.removeEventListener('pointermove', onPointerMove)
    canvas.removeEventListener('webglcontextlost', onContextLost)
    canvas.removeEventListener('webglcontextrestored', onContextRestored)
    stage.removeEventListener('dblclick', blockZoom)
    stage.removeEventListener('gesturestart', blockZoom)
    stage.removeEventListener('gesturechange', blockZoom)
    stage.removeEventListener('gestureend', blockZoom)
    canvas.removeEventListener('touchend', onTouchEndZoom)
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keydown', onWalkKeyDown)
    window.removeEventListener('keyup', onWalkKeyUp)
    window.removeEventListener('blur', onWalkBlur)
    walkKeys.clear()
    window.removeEventListener('resize', resize)
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('pb:open-google-reviews', onOpenGoogleReviews)
    document.removeEventListener('pointerdown', onReviewsOutside, true)
    document.removeEventListener('keydown', onReviewsKey)
    reviewsClose.removeEventListener('click', onReviewsClose)
    setReviewsOpen(false)
    ro?.disconnect()
    ro = null

    for (const grupo of dinamicasGrupo.values()) disposeGondolaDinamica(grupo)
    dinamicasGrupo.clear()
    disposeScene(scene)
    scene.environment = null
    scene.fog = null
    envRT.dispose()
    pmrem.dispose()
    renderer.dispose()
    renderer.forceContextLoss()

    if (window.PUNTO_BICI_SHOWROOM === apiPublica) {
      delete window.PUNTO_BICI_SHOWROOM
    }
  }

  return {
    actualizarCatalogo,
    dispose() {
      if (disposed) return
      disposed = true
      document.body.classList.remove('sr-drawer-abierto')
      limpiarWebGL()
      fallbackHandle?.dispose()
      fallbackHandle = null
      container.innerHTML = ''
    },
  }
}
