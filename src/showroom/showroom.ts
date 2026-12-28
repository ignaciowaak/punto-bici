import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { formatPrecio } from '../../shared/formato.ts'
import { conBase } from '../dom.ts'
import type { CatalogoShowroom, ProductoGondola } from './datos-gondolas.ts'
import { crearEscenaShowroom, STAFF_DIALOG, V } from './escena-showroom.ts'
import { detectarGondolaEnNodo, esGondolaId, GONDOLAS, gondolaPorId, type GondolaId } from './gondolas.ts'
import './showroom.css'

export type OpcionesShowroom = {
  catalogoInicial: CatalogoShowroom
  onAgregar?: (producto: ProductoGondola, boton: HTMLButtonElement) => void
  onAbrirCarrito?: () => void
  gondolaInicial?: GondolaId | null
}

export type ShowroomHandle = {
  dispose: () => void
  actualizarCatalogo: (catalogo: CatalogoShowroom) => void
}

type ModoCamara = 'loading' | 'exterior' | 'moving' | 'interior' | 'section' | 'staff'

type TweenCamara = {
  p0: THREE.Vector3
  t0: THREE.Vector3
  p1: THREE.Vector3
  t1: THREE.Vector3
  via: THREE.Vector3 | null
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
    btn.textContent = 'Agregado ✓'
    window.setTimeout(() => {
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
  let activa: GondolaId = opciones.gondolaInicial ?? 'ofertas'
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
    for (const g of GONDOLAS) {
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
    if (obj instanceof THREE.InstancedMesh) {
      obj.geometry?.dispose()
      if (Array.isArray(obj.material)) obj.material.forEach(disposeMaterial)
      else if (obj.material) disposeMaterial(obj.material)
      obj.dispose()
      return
    }
    if (obj instanceof THREE.Mesh) {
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
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = +(Q.get('exp') || 0.94)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  // DOM overlays dentro de .sr-stage
  const loadEl = document.createElement('div')
  loadEl.className = 'sr-load'
  loadEl.innerHTML = '<div>Cargando Punto Bici 3D…</div><div class="sr-load-bar"><div class="sr-load-fill"></div></div>'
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
  const btnBack = document.createElement('button')
  btnBack.type = 'button'
  btnBack.textContent = '← Vista general'
  const btnStaff = document.createElement('button')
  btnStaff.type = 'button'
  btnStaff.className = 'sr-red'
  btnStaff.textContent = 'Noe y Juan'
  const btnExit = document.createElement('button')
  btnExit.type = 'button'
  btnExit.className = 'sr-dark'
  btnExit.textContent = 'Salir a la calle'
  navEl.append(btnBack, btnStaff, btnExit)

  const dialogEl = document.createElement('div')
  dialogEl.className = 'sr-dialog'
  dialogEl.setAttribute('role', 'dialog')
  dialogEl.setAttribute('aria-label', 'Bienvenida Punto Bici')
  dialogEl.innerHTML = `
    <div class="sr-dlg-top">
      <div class="sr-dlg-tabs">
        <button type="button" class="sr-dlg-tab noe active" data-staff="noe"><span class="sr-dot"></span>Noe · Atención</button>
        <button type="button" class="sr-dlg-tab juan" data-staff="juan"><span class="sr-dot"></span>Juan · Taller</button>
      </div>
      <button type="button" class="sr-dlg-close" aria-label="Cerrar diálogo">×</button>
    </div>
    <div class="sr-dlg-role"></div>
    <p class="sr-dlg-text"></p>
    <div class="sr-dlg-actions">
      <button type="button" class="sr-primary" data-sr-offers>Ver Ofertas</button>
      <a href="${conBase('/productos')}">Ver catálogo completo</a>
      <button type="button" data-sr-dismiss>Seguir recorriendo</button>
    </div>
  `

  const catbarEl = document.createElement('div')
  catbarEl.className = 'sr-catbar'
  catbarEl.setAttribute('aria-label', 'Góndolas del local')

  const drawerEl = document.createElement('aside')
  drawerEl.className = 'sr-drawer'
  drawerEl.setAttribute('aria-label', 'Productos de la góndola')
  drawerEl.innerHTML = `
    <header>
      <div>
        <h2 data-sr-dtitle>Góndola</h2>
        <div class="sr-sub" data-sr-dsub>Fotos y precios reales de Punto Bici</div>
      </div>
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

  stage.append(loadEl, ctxMsg, pillEl, navEl, dialogEl, catbarEl, drawerEl, attribEl)
  container.innerHTML = ''
  container.appendChild(stage)

  const dlgRole = dialogEl.querySelector<HTMLElement>('.sr-dlg-role')!
  const dlgText = dialogEl.querySelector<HTMLElement>('.sr-dlg-text')!
  const dTitle = drawerEl.querySelector<HTMLElement>('[data-sr-dtitle]')!
  const dSub = drawerEl.querySelector<HTMLElement>('[data-sr-dsub]')!
  const dList = drawerEl.querySelector<HTMLElement>('[data-sr-list]')!
  const dClose = drawerEl.querySelector<HTMLButtonElement>('.sr-close')!
  const dCartBtn = drawerEl.querySelector<HTMLButtonElement>('.sr-foot-cta')!

  // ---------- Scene, environment & lighting (fiel a e56b0c5) ----------
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#d6e2ef')
  let pmrem = new THREE.PMREMGenerator(renderer)
  let envRT = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = envRT.texture
  scene.environmentIntensity = +(Q.get('env') || 0.34)

  const hemi = new THREE.HemisphereLight(0xfff7ec, 0x8e867d, 0.55)
  scene.add(hemi)

  const sun = new THREE.DirectionalLight(0xfff1dc, 2.35)
  sun.position.set(1250, 700, -250)
  sun.target.position.set(690, 100, -1000)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -900, right: 900, top: 900, bottom: -900, near: 10, far: 3000 })
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.6
  scene.add(sun, sun.target)

  const ceilKey = new THREE.SpotLight(0xfff6e9, 0, 720, Math.PI * 0.44, 0.55, 1.15)
  ceilKey.position.set(665, 185, -1040)
  ceilKey.target.position.set(665, 30, -1180)
  ceilKey.castShadow = true
  ceilKey.shadow.mapSize.set(2048, 2048)
  ceilKey.shadow.camera.near = 20
  ceilKey.shadow.camera.far = 650
  ceilKey.shadow.bias = -0.0006
  ceilKey.shadow.normalBias = 0.8
  ceilKey.shadow.radius = 3.5
  scene.add(ceilKey, ceilKey.target)

  const counterSpot = new THREE.SpotLight(0xfff4e4, 0, 560, Math.PI * 0.36, 0.52, 1.15)
  counterSpot.position.set(665, 185, -1245)
  counterSpot.target.position.set(665, 48, -1330)
  counterSpot.castShadow = true
  counterSpot.shadow.mapSize.set(1024, 1024)
  counterSpot.shadow.camera.near = 15
  counterSpot.shadow.camera.far = 480
  counterSpot.shadow.bias = -0.0006
  counterSpot.shadow.normalBias = 0.7
  counterSpot.shadow.radius = 3
  scene.add(counterSpot, counterSpot.target)

  const fillFront = new THREE.PointLight(0xfff5e8, 0, 620, 1.25)
  fillFront.position.set(665, 174, -950)
  scene.add(fillFront)

  const fillLeft = new THREE.PointLight(0xfff4e6, 0, 520, 1.3)
  fillLeft.position.set(555, 174, -1220)
  scene.add(fillLeft)

  const fillRight = new THREE.PointLight(0xfff4e6, 0, 520, 1.3)
  fillRight.position.set(775, 174, -1220)
  scene.add(fillRight)

  const fillBack = new THREE.PointLight(0xfff5e8, 0, 520, 1.3)
  fillBack.position.set(665, 174, -1415)
  scene.add(fillBack)

  const lights = { hemi, sun, ceilKey, counterSpot, fillFront, fillLeft, fillRight, fillBack }

  const escena = crearEscenaShowroom(scene)
  const { FLOOR, DOOR, EXT, INT, STAFF_CAM, shelfGroups, gondolas, bikeGroups, staffGroups, staffRefs, doorMeshes } = escena

  const camera = new THREE.PerspectiveCamera(42, 1, 1, 8000)
  camera.position.copy(EXT.pos)
  camera.lookAt(EXT.tgt)

  const resize = () => {
    const w = Math.max(1, stage.clientWidth)
    const h = Math.max(1, stage.clientHeight)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  resize()

  let mode: ModoCamara = 'loading'
  let tween: TweenCamara | null = null
  const camTarget = EXT.tgt.clone()
  let activeStaff: 'noe' | 'juan' = 'noe'
  let drawerSection: GondolaId | null = null
  let disposed = false
  let contextLost = false
  let rafId = 0

  // ---------- Category bar ----------
  const catBtns = new Map<string, HTMLButtonElement>()
  const staffPill = document.createElement('button')
  staffPill.type = 'button'
  staffPill.className = 'staff-pill'
  staffPill.textContent = 'Noe y Juan'
  staffPill.addEventListener('click', () => focusStaff(activeStaff))
  catbarEl.appendChild(staffPill)
  catBtns.set('__staff', staffPill)

  for (const s of GONDOLAS) {
    const b = document.createElement('button')
    b.type = 'button'
    if (s.promo) b.classList.add('promo')
    b.addEventListener('click', () => focusSection(s.id))
    catbarEl.appendChild(b)
    catBtns.set(s.id, b)
  }

  function actualizarContadoresPills() {
    for (const s of GONDOLAS) {
      const b = catBtns.get(s.id)
      if (!b) continue
      const n = catalogo[s.id]?.length ?? 0
      b.innerHTML = ''
      b.append(document.createTextNode(s.short))
      if (n > 0) {
        const cnt = document.createElement('span')
        cnt.className = 'sr-cnt'
        cnt.textContent = String(n)
        b.appendChild(cnt)
      }
    }
  }
  actualizarContadoresPills()

  function setActivePill(id: string | null) {
    for (const [k, b] of catBtns) b.classList.toggle('active', k === id)
  }

  function showStaffDialog(who: 'noe' | 'juan' = 'noe') {
    activeStaff = STAFF_DIALOG[who] ? who : 'noe'
    dlgRole.textContent = STAFF_DIALOG[activeStaff].role
    dlgText.textContent = STAFF_DIALOG[activeStaff].text
    dialogEl.querySelectorAll<HTMLButtonElement>('.sr-dlg-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.staff === activeStaff)
    })
    dialogEl.classList.add('show')
  }

  function hideStaffDialog() {
    dialogEl.classList.remove('show')
  }

  function closeDrawer() {
    drawerSection = null
    drawerEl.classList.remove('open')
  }

  function openCatalog(id: GondolaId) {
    drawerSection = id
    const sec = gondolaPorId(id)
    const items = catalogo[id] ?? []
    dTitle.textContent = sec?.label ?? id
    dSub.textContent = items.length === 1 ? '1 producto disponible' : `${items.length} productos en esta góndola`
    dList.innerHTML = ''
    if (!items.length) {
      const empty = document.createElement('div')
      empty.style.cssText = 'padding:18px 0;color:#666;font-size:13px'
      empty.textContent = 'Sin productos cargados en esta góndola por ahora.'
      dList.appendChild(empty)
    } else {
      for (const item of items) {
        dList.appendChild(crearFilaProducto(item, opciones.onAgregar))
      }
    }
    drawerEl.classList.add('open')
  }

  function ease(t: number) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  }

  function flyTo(pos: THREE.Vector3, tgt: THREE.Vector3, ms: number, via: THREE.Vector3 | null, done?: () => void) {
    tween = {
      p0: camera.position.clone(),
      t0: camTarget.clone(),
      p1: pos.clone(),
      t1: tgt.clone(),
      via: via ? via.clone() : null,
      start: performance.now(),
      ms,
      done,
    }
  }

  function applyLighting(m: ModoCamara) {
    const inside = m !== 'exterior'
    const mult = +(Q.get('il') || 1)
    ceilKey.intensity = inside ? 2900 * mult : 700 * mult
    counterSpot.intensity = inside ? 2200 * mult : 400 * mult
    fillFront.intensity = inside ? 1450 * mult : 300 * mult
    fillLeft.intensity = inside ? 1300 * mult : 0
    fillRight.intensity = inside ? 1300 * mult : 0
    fillBack.intensity = inside ? 1400 * mult : 0
  }

  function setMode(m: ModoCamara) {
    mode = m
    const inStore = m === 'interior' || m === 'section' || m === 'staff'
    navEl.style.display = inStore ? 'flex' : 'none'
    catbarEl.style.display = inStore ? 'flex' : 'none'
    pillEl.classList.toggle('show', m === 'exterior')
    applyLighting(m)
  }

  function enterStore() {
    if (mode !== 'exterior') return
    setMode('moving')
    flyTo(INT.pos, INT.tgt, 2200, V(DOOR.x, 94, -790), () => {
      setMode('interior')
      setActivePill(null)
      showStaffDialog('noe')
    })
  }

  function goInterior() {
    closeDrawer()
    setActivePill(null)
    setMode('moving')
    flyTo(INT.pos, INT.tgt, 1200, null, () => setMode('interior'))
  }

  function goExterior() {
    closeDrawer()
    hideStaffDialog()
    setActivePill(null)
    setMode('moving')
    flyTo(EXT.pos, EXT.tgt, 2000, V(DOOR.x, 100, -760), () => setMode('exterior'))
  }

  function focusStaff(who: 'noe' | 'juan' = 'noe') {
    closeDrawer()
    setActivePill('__staff')
    setMode('moving')
    flyTo(STAFF_CAM.pos, STAFF_CAM.tgt, 1200, null, () => {
      setMode('staff')
      showStaffDialog(who)
    })
  }

  function focusSection(id: GondolaId, bikeObj: THREE.Object3D | null = null) {
    hideStaffDialog()
    if (id === 'bicicletas') {
      const bk = bikeObj || bikeGroups[0]
      if (!bk) {
        openCatalog('bicicletas')
        return
      }
      const c = new THREE.Vector3()
      bk.getWorldPosition(c)
      const dir = new THREE.Vector3(665 - c.x, 0, -1100 - c.z).normalize()
      const pos = c.clone().add(dir.multiplyScalar(92))
      pos.y = FLOOR + 48
      const tgt = c.clone()
      tgt.y = FLOOR + 24
      setActivePill('bicicletas')
      setMode('moving')
      flyTo(pos, tgt, 1200, null, () => {
        setMode('section')
        openCatalog('bicicletas')
      })
      return
    }
    const g = gondolas[id]
    if (!g) {
      openCatalog(id)
      return
    }
    const c = new THREE.Vector3()
    g.getWorldPosition(c)
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(g.quaternion)
    const dist = g.userData.island ? 108 : 122
    const pos = c.clone().add(fwd.multiplyScalar(dist))
    pos.y = FLOOR + (g.userData.island ? 52 : 62)
    const side = new THREE.Vector3(1, 0, 0).applyQuaternion(g.quaternion)
    pos.add(side.clone().multiplyScalar(22))
    const tgt = c.clone().add(side.clone().multiplyScalar(22))
    tgt.y = FLOOR + (g.userData.island ? 34 : 54)
    setActivePill(id)
    setMode('moving')
    flyTo(pos, tgt, 1200, null, () => {
      setMode('section')
      openCatalog(id)
    })
  }

  // ---------- Load GLB ----------
  const loader = new GLTFLoader()
  loader.setMeshoptDecoder(MeshoptDecoder)
  const glbUrl = conBase('/showroom-3d/showroom-pb.glb')
  loader.load(
    glbUrl,
    (gltf) => {
      if (disposed) return
      escena.aplicarMaterialesGLB(gltf.scene)
      scene.add(gltf.scene)
      escena.addBrandOverlays()
      escena.buildInterior()
      loadEl.hidden = true
      camera.position.copy(EXT.pos)
      camera.lookAt(EXT.tgt)
      setMode('exterior')
      if (opciones.gondolaInicial) {
        camera.position.copy(INT.pos)
        camTarget.copy(INT.tgt)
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

  // ---------- Events & Raycasting ----------
  const ray = new THREE.Raycaster()
  let downAt: [number, number] | null = null

  function ndcFromEvent(e: PointerEvent): THREE.Vector2 {
    const rect = canvas.getBoundingClientRect()
    const w = Math.max(1, rect.width)
    const h = Math.max(1, rect.height)
    return new THREE.Vector2(((e.clientX - rect.left) / w) * 2 - 1, -((e.clientY - rect.top) / h) * 2 + 1)
  }

  const onPointerDown = (e: PointerEvent) => {
    downAt = [e.clientX, e.clientY]
  }
  const onPointerUp = (e: PointerEvent) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 8) return
    ray.setFromCamera(ndcFromEvent(e), camera)
    if (mode === 'exterior') {
      if (ray.intersectObjects(doorMeshes, false).length) enterStore()
    } else if (mode === 'interior' || mode === 'section' || mode === 'staff') {
      const staffHit = ray.intersectObjects(staffGroups, true)
      if (staffHit.length) {
        const who = staffHit[0].object.userData.staff
        if (who === 'noe' || who === 'juan') {
          focusStaff(who)
          return
        }
      }
      const bikeHit = ray.intersectObjects(bikeGroups, true)
      if (bikeHit.length) {
        let grp: THREE.Object3D = bikeHit[0].object
        while (grp.parent && !bikeGroups.includes(grp as THREE.Group)) grp = grp.parent
        focusSection('bicicletas', grp)
        return
      }
      const hits = ray.intersectObjects(shelfGroups, true)
      if (hits.length) {
        const id = detectarGondolaEnNodo(hits[0].object)
        if (id) focusSection(id)
      }
    }
  }
  const onPointerMove = (e: PointerEvent) => {
    if (mode !== 'exterior' && mode !== 'interior' && mode !== 'section' && mode !== 'staff') {
      canvas.style.cursor = 'default'
      return
    }
    ray.setFromCamera(ndcFromEvent(e), camera)
    const hit =
      mode === 'exterior'
        ? ray.intersectObjects(doorMeshes, false).length
        : ray.intersectObjects(staffGroups, true).length ||
          ray.intersectObjects(bikeGroups, true).length ||
          ray.intersectObjects(shelfGroups, true).length
    canvas.style.cursor = hit ? 'pointer' : 'default'
  }

  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointermove', onPointerMove)

  pillEl.addEventListener('click', enterStore)
  btnBack.addEventListener('click', goInterior)
  btnStaff.addEventListener('click', () => focusStaff(activeStaff))
  btnExit.addEventListener('click', goExterior)
  dClose.addEventListener('click', closeDrawer)
  dCartBtn.addEventListener('click', () => {
    closeDrawer()
    opciones.onAbrirCarrito?.()
  })

  dialogEl.querySelectorAll<HTMLButtonElement>('.sr-dlg-tab').forEach((b) => {
    b.addEventListener('click', () => {
      const who = b.dataset.staff
      if (who === 'noe' || who === 'juan') showStaffDialog(who)
    })
  })
  dialogEl.querySelector('.sr-dlg-close')?.addEventListener('click', hideStaffDialog)
  dialogEl.querySelector('[data-sr-dismiss]')?.addEventListener('click', hideStaffDialog)
  dialogEl.querySelector('[data-sr-offers]')?.addEventListener('click', () => {
    hideStaffDialog()
    focusSection('ofertas')
  })

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (drawerSection) closeDrawer()
      else if (dialogEl.classList.contains('show')) hideStaffDialog()
    }
  }
  window.addEventListener('keydown', onKeyDown)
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

  // ---------- Overlays & Render loop ----------
  function project(v: THREE.Vector3) {
    const p = v.clone().project(camera)
    return {
      x: ((p.x + 1) / 2) * stage.clientWidth,
      y: ((1 - p.y) / 2) * stage.clientHeight,
    }
  }

  function updateOverlays(t: number) {
    const glow = escena.getGlow()
    if (mode === 'exterior') {
      const p = project(V(DOOR.x, DOOR.y + 18, DOOR.z))
      pillEl.style.left = `${p.x}px`
      pillEl.style.top = `${p.y}px`
      if (glow && glow.material instanceof THREE.MeshBasicMaterial) {
        glow.material.opacity = 0.1 + 0.08 * Math.sin(t / 350)
      }
    } else if (glow && glow.material instanceof THREE.MeshBasicMaterial) {
      glow.material.opacity = 0
    }
  }

  function animate(t: number) {
    if (disposed || contextLost || document.hidden) {
      rafId = 0
      return
    }
    rafId = requestAnimationFrame(animate)
    const wantFov = mode === 'exterior' ? 42 : 58
    if (Math.abs(camera.fov - wantFov) > 0.05) {
      camera.fov += (wantFov - camera.fov) * 0.06
      camera.updateProjectionMatrix()
    }
    if (tween) {
      const k = Math.min(1, (t - tween.start) / tween.ms)
      const e = ease(k)
      if (tween.via) {
        const a = tween.p0.clone().lerp(tween.via, e)
        const b = tween.via.clone().lerp(tween.p1, e)
        camera.position.copy(a.lerp(b, e))
      } else {
        camera.position.lerpVectors(tween.p0, tween.p1, e)
      }
      camTarget.lerpVectors(tween.t0, tween.t1, e)
      if (k >= 1) {
        const d = tween.done
        tween = null
        d?.()
      }
    }
    const sec = t * 0.001
    if (staffRefs.noe) {
      staffRefs.noe.upper.position.y = 34 + Math.sin(sec * 2.1) * 0.35
      staffRefs.noe.head.rotation.y = Math.sin(sec * 0.9) * 0.1
      staffRefs.noe.rightArm.rotation.z = 2.42 + Math.sin(sec * 3.8) * 0.18
    }
    if (staffRefs.juan) {
      staffRefs.juan.upper.position.y = 34 + Math.sin(sec * 1.9 + 1.2) * 0.35
      staffRefs.juan.head.rotation.y = Math.sin(sec * 0.8 + 0.8) * 0.09
      staffRefs.juan.rightArm.rotation.x = -0.35 + Math.sin(sec * 1.8) * 0.08
    }

    camera.lookAt(camTarget)
    updateOverlays(t)
    renderer.render(scene, camera)
  }

  if (!document.hidden) rafId = requestAnimationFrame(animate)

  function actualizarCatalogo(nuevo: CatalogoShowroom) {
    if (disposed) return
    if (fallbackHandle) {
      fallbackHandle.actualizarCatalogo(nuevo)
      return
    }
    catalogo = nuevo
    actualizarContadoresPills()
    if (drawerSection) openCatalog(drawerSection)
  }

  // API pública para QA y pases coordinados (compatibilidad con e56b0c5)
  const apiPublica: Record<string, unknown> = {
    scene,
    camera,
    renderer,
    lights,
    gondolas,
    bikes: bikeGroups,
    staff: staffRefs,
    sections: GONDOLAS,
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
    canvas.removeEventListener('pointerdown', onPointerDown)
    canvas.removeEventListener('pointerup', onPointerUp)
    canvas.removeEventListener('pointermove', onPointerMove)
    canvas.removeEventListener('webglcontextlost', onContextLost)
    canvas.removeEventListener('webglcontextrestored', onContextRestored)
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('resize', resize)
    document.removeEventListener('visibilitychange', onVisibility)
    ro?.disconnect()
    ro = null

    disposeScene(scene)
    scene.environment = null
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
      limpiarWebGL()
      fallbackHandle?.dispose()
      fallbackHandle = null
      container.innerHTML = ''
    },
  }
}
