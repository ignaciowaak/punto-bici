import { initializeApp } from 'firebase/app'
import { getAuth, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth'
import { get, getDatabase, ref, set, update } from 'firebase/database'
import { atraparFoco, conBase, el, foco, sinBase, vaciar } from '../src/dom.ts'
import { icono } from '../src/iconos.ts'
import { modal, toast } from './ui/dialogo.ts'
import { vistaGondolasAdmin } from './ui/gondolas-admin.ts'
import { listarGondolas } from '../src/showroom/mapa-categorias.ts'
import type { GondolaConfig } from '../shared/tipos.ts'
import { activarVisor } from '../src/visor-fotos.ts'
import { listaTurnos, type TurnoAdmin } from './turnos.ts'
import '../src/visor-fotos.css'
import './css/tokens.css'
import './estilos.css'
import { catPathDe, claveRedireccion, puedeArchivar, recalcularRutas, renumerarHermanos, siguienteOrden } from '../shared/arbol.ts'
import { accionesPanel, etiquetaPedido } from '../shared/pedidos.ts'
import { validarCuotas } from '../shared/pago-estado.ts'
import { regenerarIndice } from '../shared/buscar.ts'
import { MENSAJE_FALTA_CLOUDINARY, armarSubidaUnsigned, esUrlImagen, esUrlVideo, faltaCloudinary, mensajeErrorSubida, posterVideo, resolverCloudinary, urlEntrega, urlEntregaVideo, validarCloudName, validarUploadPreset, type CloudinaryConfig, type TipoSubida } from '../shared/cloudinary.ts'
import { convieneComprimir, moverItem, ordenarFotos, quitarItem, tipoArchivo, videosDe } from '../shared/galeria.ts'
import { DISENO_BASE, FUENTES, PALETAS, TAMANOS, contraste, variablesDiseno } from '../shared/diseno.ts'
import { etiquetaPromo, resolverPrecio } from '../shared/promos.ts'
import { slugify } from '../shared/formato.ts'
import { nodo } from '../shared/raiz.ts'
import { ACENTOS, ANIMACIONES_POR_DEFECTO, LIMITES, alternarSeccion, hrefSeguro, idNuevo, mover, normalizarAnimaciones, paraGuardar, quitar } from '../shared/animaciones-config.ts'
import type { AnimacionesConfig } from '../shared/tipos.ts'
import type { Atajo, Categoria, Config, Diseno, FotoRef, HeroSlide, Producto, Promo, VideoProducto } from '../shared/tipos.ts'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const db = getDatabase(app)
const root = document.getElementById('app')!

let user: User | null = null
let categoriaEnEdicion: string | null = null
let promoEnEdicion: string | null = null

onAuthStateChanged(auth, async (u) => {
  user = u
  if (!u) return pintarLogin()
  const flag = await get(ref(db, nodo(`admins/${u.uid}`)))
  if (flag.val() !== true) {
    await signOut(auth)
    return pintarLogin('sin-permiso', u.uid)
  }
  pintar()
})

function pintarLogin(error = '', uid = '') {
  vaciar(root)
  const box = el('form', { class: 'card login' })
  box.append(el('p', { class: 'ad-marca' }, ['PUNTO BICI']))
  box.append(el('h1', {}, ['Ingresar al panel']))
  const aviso = el('p', { role: 'alert' })
  if (error === 'sin-permiso') {
    aviso.textContent = 'Esta cuenta no tiene permiso para administrar la tienda.'
    const det = el('details')
    det.append(el('summary', {}, ['Detalle técnico']))
    det.append(el('p', {}, [`Falta admins/${uid} = true.`]))
    box.append(aviso, det)
  } else if (error) {
    aviso.textContent = error
    box.append(aviso)
  }
  const email = el('input', { name: 'email', type: 'email', autocomplete: 'username', required: 'true' }) as HTMLInputElement
  const pass = el('input', { name: 'pass', type: 'password', autocomplete: 'current-password', required: 'true' }) as HTMLInputElement
  box.append(el('label', { class: 'campo' }, [el('span', {}, ['Email']), email]))
  box.append(el('label', { class: 'campo' }, [el('span', {}, ['Contraseña']), pass]))
  box.append(el('button', { class: 'btn', type: 'submit' }, ['Ingresar']))
  const reset = el('button', { class: 'btn sec', type: 'button' }, ['Olvidé mi contraseña'])
  reset.addEventListener('click', async () => {
    if (!email.value) {
      aviso.textContent = 'Escribí tu email para mandarte el enlace.'
      if (!aviso.parentElement) box.prepend(aviso)
      return
    }
    await sendPasswordResetEmail(auth, email.value)
    aviso.removeAttribute('role')
    aviso.textContent = 'Si el email está registrado, te mandamos un correo para cambiar la contraseña.'
    if (!aviso.parentElement) box.prepend(aviso)
  })
  box.append(reset)
  box.append(el('p', {}, ['¿No tenés acceso? Pedilo a quien administra la tienda.']))
  box.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    try {
      await signInWithEmailAndPassword(auth, email.value, pass.value)
    } catch {
      aviso.setAttribute('role', 'alert')
      aviso.textContent = 'Email o contraseña incorrectos. Revisalos y probá de nuevo.'
      if (!aviso.parentElement) box.prepend(aviso)
    }
  })
  root.append(el('div', { class: 'login-wrap' }, [box]))
}

function apiUrl(path: string) {
  const base = String(import.meta.env.VITE_API_ORIGIN || '').replace(/\/$/, '')
  return `${base}${path}`
}

function campo(label: string, name: string, type = 'text', value = '') {
  return el('label', { class: 'campo' }, [el('span', {}, [label]), el('input', { name, type, value })])
}

async function leer() {
  let gondolasError = false
  const [config, categorias, catalogo, promociones, banners, pedidos, turnos, avisos, arrepentimientos, visitas, dias, customers, redirecciones, gondolas] = await Promise.all([
    get(ref(db, nodo('config'))),
    get(ref(db, nodo('categorias'))),
    get(ref(db, nodo('catalogo'))),
    get(ref(db, nodo('promociones'))),
    get(ref(db, nodo('banners'))),
    get(ref(db, nodo('pedidos'))),
    get(ref(db, nodo('turnos'))),
    get(ref(db, nodo('avisos'))),
    get(ref(db, nodo('arrepentimientos'))),
    get(ref(db, nodo('metrics/visitas'))),
    get(ref(db, nodo('metrics/dias'))),
    get(ref(db, nodo('customers'))),
    get(ref(db, nodo('redirecciones'))),
    get(ref(db, nodo('gondolas'))).catch(() => {
      gondolasError = true
      return null
    }),
  ])
  return {
    config: (config.val() || {}) as Config,
    categorias: (categorias.val() || {}) as Record<string, Categoria>,
    catalogo: (catalogo.val() || {}) as Record<string, Producto>,
    promociones: (promociones.val() || {}) as Record<string, Promo>,
    banners: (banners.val() || {}) as Record<string, { id: string; texto?: string; titulo?: string; href?: string; ubicacion?: string; activa?: boolean; orden?: number }>,
    pedidos: (pedidos.val() || {}) as Record<string, { id: string; estado: string; total?: number; cliente?: { nombre?: string; email?: string }; creado?: number; items?: { id: string; nombre: string; cantidad: number; precio?: number }[] }>,
    turnos: (turnos.val() || {}) as Record<string, TurnoAdmin>,
    avisos: (avisos.val() || {}) as Record<string, { productoId?: string; contacto?: string }>,
    arrepentimientos: (arrepentimientos.val() || {}) as Record<string, { codigo?: string; pedido?: string; email?: string; estado?: string }>,
    visitas: (visitas.val() || {}) as Record<string, number>,
    dias: (dias.val() || {}) as Record<string, { pedidos?: number; ingresos?: number }>,
    customers: (customers.val() || {}) as Record<string, { email?: string }>,
    redirecciones: (redirecciones.val() || {}) as Record<string, string>,
    gondolas: (gondolas?.val() || {}) as Record<string, GondolaConfig>,
    gondolasError,
  }
}

type Datos = Awaited<ReturnType<typeof leer>>
type ItemNav = [href: string, texto: string, icono: string]

const SECCIONES: [string, ItemNav[]][] = [
  ['', [['/', 'Inicio', 'house']]],
  ['Ventas', [['/pedidos', 'Pedidos', 'package'], ['/turnos', 'Turnos y avisos', 'wrench']]],
  ['Catálogo', [['/productos', 'Productos', 'bike'], ['/categorias', 'Categorías', 'layout-grid'], ['/gondolas', 'Góndolas', 'package'], ['/promociones', 'Promociones', 'tag']]],
  ['Tienda', [['/diseno', 'Diseño y marca', 'sliders-horizontal'], ['/portada', 'Portada y textos', 'image'], ['/animaciones', 'Animaciones', 'sparkles'], ['/banners', 'Publicidad', 'star'], ['/contenido', 'Datos del negocio', 'store'], ['/mercadopago', 'Mercado Pago', 'credit-card']]],
]
const TITULOS: Record<string, string> = Object.fromEntries(SECCIONES.flatMap(([, items]) => items.map(([h, t]) => [h, t])))

function ir(href: string) {
  history.pushState({}, '', conBase(href))
  void pintar()
}

function enlace(href: string, kids: (Node | string)[], attrs: Record<string, string> = {}) {
  const a = el('a', { href, ...attrs }, kids)
  a.addEventListener('click', (ev) => {
    ev.preventDefault()
    ir(href)
  })
  return a
}

/** Dirección pública de la tienda (VITE_API_ORIGIN es la de las funciones, no la de la tienda). */
function urlTienda() {
  return String(import.meta.env.VITE_STORE_URL || 'https://punto-bici.pages.dev/').replace(/\/?$/, '/')
}

function abrirMas() {
  const velo = el('div', { class: 'ad-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'hoja-titulo' })
  const hoja = el('div', { class: 'ad-dialogo ad-hoja' })
  const cerrar = () => {
    soltar()
    velo.remove()
  }
  hoja.append(el('h2', { id: 'hoja-titulo' }, ['Todas las secciones']))
  const grid = el('div', { class: 'hoja-grid' })
  for (const [, items] of SECCIONES) {
    for (const [href, texto, ic] of items) {
      const a = el('a', { href, class: 'hoja-item' }, [icono(ic, 22), texto])
      a.addEventListener('click', (ev) => {
        ev.preventDefault()
        cerrar()
        ir(href)
      })
      grid.append(a)
    }
  }
  grid.append(el('a', { href: urlTienda(), class: 'hoja-item', target: '_blank', rel: 'noopener' }, [icono('eye', 22), 'Ver tienda']))
  const salir = el('button', { class: 'hoja-item', type: 'button' }, [icono('log-out', 22), 'Salir'])
  salir.addEventListener('click', () => {
    cerrar()
    void signOut(auth)
  })
  grid.append(salir)
  const x = el('button', { class: 'btn sec', type: 'button', style: 'width:100%;margin-top:12px' }, ['Cerrar'])
  x.addEventListener('click', cerrar)
  hoja.append(grid, x)
  velo.append(hoja)
  velo.addEventListener('click', (ev) => {
    if (ev.target === velo) cerrar()
  })
  document.body.append(velo)
  const soltar = atraparFoco(hoja, cerrar)
  x.focus()
}

function asegurarShell() {
  if (document.querySelector('.ad-nav')) return
  vaciar(root)
  const nav = el('nav', { class: 'ad-nav sobre-oscuro', 'aria-label': 'Principal' })
  nav.append(el('p', { class: 'ad-marca' }, ['PUNTO BICI', el('small', {}, ['Panel'])]))
  for (const [rotulo, links] of SECCIONES) {
    if (rotulo) nav.append(el('div', { class: 'ad-rotulo' }, [rotulo.toUpperCase()]))
    for (const [href, texto, ic] of links) nav.append(enlace(href, [icono(ic, 18), texto]))
  }
  const salir = el('button', { class: 'ad-salir', type: 'button' }, ['Salir'])
  salir.addEventListener('click', () => signOut(auth))
  nav.append(salir)
  const header = el('header', { class: 'ad-header' })
  header.append(el('strong', {}, ['Punto Bici']))
  header.append(el('a', { href: urlTienda(), target: '_blank', rel: 'noopener', 'aria-label': 'Ver tienda (se abre en una pestaña nueva)' }, [icono('eye', 18), 'Ver tienda']))
  const main = el('main', { id: 'contenido', class: 'ad-contenido' })
  const bottom = el('nav', { class: 'ad-bottom', 'aria-label': 'Secciones' })
  for (const [href, texto, ic] of [['/', 'Inicio', 'house'], ['/productos', 'Productos', 'bike'], ['/pedidos', 'Pedidos', 'package'], ['/diseno', 'Diseño', 'sliders-horizontal']] as ItemNav[]) {
    bottom.append(enlace(href, [icono(ic, 22), el('span', {}, [texto])]))
  }
  const mas = el('button', { type: 'button', 'aria-haspopup': 'dialog' }, [icono('menu', 22), el('span', {}, ['Más'])])
  mas.addEventListener('click', abrirMas)
  bottom.append(mas)
  root.append(el('div', { class: 'ad-app' }, [nav, el('div', { class: 'ad-main' }, [header, main])]), bottom)
}

function layout(activo: string, contenido: Node) {
  asegurarShell()
  document.querySelectorAll<HTMLAnchorElement>('.ad-nav a, .ad-bottom a').forEach((a) => {
    const href = a.getAttribute('href') || ''
    const on = href === '/' ? activo === '/' : activo === href || activo.startsWith(href + '/')
    if (on) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  })
  const main = document.getElementById('contenido')!
  vaciar(main)
  const seg = '/' + (activo.split('/').filter(Boolean)[0] || '')
  const titulo = TITULOS[seg] || 'Inicio'
  document.title = titulo + ' · Panel Punto Bici'
  if (activo !== '/') {
    const migas = el('nav', { class: 'ad-migas', 'aria-label': 'Miguitas' })
    migas.append(el('ol', {}, [el('li', {}, [enlace('/', ['Inicio'])]), el('li', { 'aria-current': 'page' }, [titulo])]))
    main.append(migas)
  }
  main.append(contenido)
  window.scrollTo(0, 0)
  const h = main.querySelector('h1')
  if (h instanceof HTMLElement) foco(h)
}

function rutaAdmin() {
  let path = sinBase(location.pathname)
  if (path.endsWith('/index.html')) path = path.slice(0, -'/index.html'.length)
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1)
  return path || '/'
}

async function pintar() {
  const path = rutaAdmin()
  let data: Datos
  try {
    data = await leer()
    cloudinaryGuardada = data.config.cloudinary
  } catch {
    const box = el('div', { class: 'card estado-vacio' })
    box.append(el('h1', {}, ['No pudimos cargar el panel']))
    box.append(el('p', {}, ['Revisá la conexión a internet y probá de nuevo.']))
    const re = el('button', { class: 'btn', type: 'button' }, ['Reintentar'])
    re.addEventListener('click', () => void pintar())
    box.append(re)
    return layout(path, box)
  }
  if (path.startsWith('/productos')) return layout(path, await vistaProductos(data))
  if (path.startsWith('/categorias')) return layout(path, vistaCategorias(data))
  if (path.startsWith('/gondolas')) return layout(path, vistaGondolasAdmin({
    gondolas: data.gondolas,
    errorLectura: data.gondolasError,
    categorias: data.categorias,
    escribir: async (completas, cambios, inicial) => {
      // Releer antes de la primera escritura para no pisar góndolas guardadas desde otra pestaña.
      if (inicial) {
        const actual = await get(ref(db, nodo('gondolas')))
        if (actual.exists()) {
          await update(ref(db, nodo('gondolas')), cambios)
          return
        }
        await set(ref(db, nodo('gondolas')), completas)
      } else {
        await update(ref(db, nodo('gondolas')), cambios)
      }
    },
    publicar: publicarIndice,
    refrescar: () => { void pintar() },
  }))
  if (path.startsWith('/promociones')) return layout(path, vistaPromos(data))
  if (path.startsWith('/banners')) return layout(path, vistaBanners(data))
  if (path.startsWith('/contenido')) return layout(path, vistaContenido(data))
  if (path.startsWith('/diseno')) return layout(path, vistaDiseno(data))
  if (path.startsWith('/portada')) return layout(path, vistaPortada(data))
  if (path.startsWith('/animaciones')) return layout(path, vistaAnimaciones(data))
  if (path.startsWith('/mercadopago')) return layout(path, vistaMercadoPago())
  if (path.startsWith('/pedidos')) return layout(path, vistaPedidos(data))
  if (path.startsWith('/turnos')) return layout(path, vistaTurnos(data))
  layout(path, vistaInicio(data))
}

window.addEventListener('popstate', () => { if (user) void pintar() })

function vistaInicio(data: Datos) {
  const box = el('div', { class: 'inicio' })
  const visitas = Object.values(data.visitas).reduce((a, n) => a + Number(n || 0), 0)
  const pedidos = Object.values(data.pedidos)
  const pagados = pedidos.filter((p) => ['pagado', 'preparando', 'listo', 'entregado', 'pagado_revisar_stock'].includes(p.estado))
  const ingresos = pagados.reduce((a, p) => a + (p.total || 0), 0)
  const clientes = new Set(pagados.map((p) => p.cliente?.email).filter(Boolean))
  const paraPreparar = pedidos.filter((p) => p.estado === 'pagado' || p.estado === 'pagado_revisar_stock').length
  const turnosNuevos = Object.values(data.turnos).filter((t) => !t.estado || t.estado === 'nuevo' || t.estado === 'pendiente').length
  const sinStock = Object.values(data.catalogo).filter((p) => p.visible !== false && Number(p.stock) <= 0).length
  box.append(el('h1', {}, ['¿Qué querés hacer hoy?']))
  box.append(el('p', { class: 'ad-ayuda' }, ['Tocá una tarjeta y te guiamos paso a paso. Nada cambia en la tienda hasta que toques «Guardar».']))
  const qMp = new URLSearchParams(location.search)
  if (qMp.get('mp')) {
    const motivo = qMp.get('motivo') || ''
    const textos: Record<string, string> = {
      state: 'El permiso venció o ya se usó. Empezá de nuevo con «Conectar con Mercado Pago».',
      token: 'Mercado Pago no nos devolvió la autorización. Probá de nuevo.',
      guardar: 'Mercado Pago autorizó la cuenta, pero no pudimos guardar la conexión. Probá de nuevo.',
      config: 'Falta configurar la integración con Mercado Pago en el servidor.',
      cancelado: 'Cancelaste la autorización en Mercado Pago. Podés intentarlo de nuevo cuando quieras.',
    }
    if (qMp.get('mp') === 'conectado') toast('Mercado Pago quedó conectado. La tienda ya puede cobrar.')
    else box.append(el('p', { class: 'aviso', role: 'alert' }, [textos[motivo] || 'No se pudo conectar Mercado Pago. Probá de nuevo desde esta pantalla.']))
    history.replaceState({}, '', location.pathname)
    box.append(tarjetaMercadoPago())
  }
  const acciones: [string, string, string, string, string?][] = [
    ['/productos/nuevo', 'Subir un producto', 'Foto, nombre y precio en 3 pasos.', 'plus', 'destacada'],
    ['/productos', 'Editar productos y stock', sinStock ? sinStock + ' sin stock' : 'Precios, stock y fotos.', 'bike'],
    ['/diseno', 'Cambiar diseño y marca', 'Logo, colores y tipo de letra.', 'sliders-horizontal'],
    ['/portada', 'Editar portada y textos', 'Lo primero que ve quien entra.', 'image'],
    ['/pedidos', 'Ver pedidos', paraPreparar ? paraPreparar + ' para preparar' : 'Ventas y envíos.', 'package'],
    ['/categorias', 'Categorías', 'El menú de la tienda.', 'layout-grid'],
    ['/promociones', 'Promociones', 'Ofertas y combos.', 'tag'],
    ['/turnos', 'Turnos de service', turnosNuevos ? turnosNuevos + ' por aprobar' : 'Pedidos de service.', 'wrench'],
    ['/mercadopago', 'Mercado Pago', 'Conectá la cuenta para cobrar.', 'credit-card'],
  ]
  const grid = el('div', { class: 'acciones' })
  for (const [href, titulo, texto, ic, extra] of acciones) {
    grid.append(enlace(href, [el('span', { class: 'accion-ico', 'aria-hidden': 'true' }, [icono(ic, 26)]), el('strong', {}, [titulo]), el('small', {}, [texto])], { class: 'accion' + (extra ? ' accion--' + extra : '') }))
  }
  box.append(grid)
  box.append(el('h2', { class: 'ad-subtitulo' }, ['Cómo viene la tienda']))
  const metricas = el('div', { class: 'grid metricas' })
  for (const [n, lab] of [
    [String(visitas), 'Visitas'],
    [String(pedidos.length), 'Pedidos'],
    [String(clientes.size || Object.keys(data.customers).length), 'Clientes'],
    ['$' + ingresos.toLocaleString('es-AR'), 'Ingresos'],
  ] as const) {
    metricas.append(el('article', { class: 'card' }, [el('div', { class: 'num' }, [n]), el('div', {}, [lab])]))
  }
  box.append(metricas)
  const dias = Object.entries(data.visitas).sort(([a], [b]) => a.localeCompare(b)).slice(-14)
  const max = Math.max(1, ...dias.map(([, n]) => Number(n)))
  const chart = el('details', { class: 'card' })
  chart.append(el('summary', {}, ['Visitas por día']))
  for (const [dia, n] of dias) {
    const row = el('div', { class: 'fila' })
    row.append(el('span', { style: 'width:110px' }, [dia]))
    const bar = el('div', { class: 'bar', style: 'flex:1' })
    bar.append(el('i', { style: 'width:' + Math.round((Number(n) / max) * 100) + '%' }))
    row.append(bar, el('span', {}, [String(n)]))
    chart.append(row)
  }
  if (!dias.length) chart.append(el('p', {}, ['Todavía no hay visitas registradas.']))
  box.append(chart)
  const top = new Map<string, number>()
  for (const p of pagados) for (const it of p.items ?? []) top.set(it.nombre, (top.get(it.nombre) || 0) + it.cantidad)
  const ranking = [...top.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  const card = el('details', { class: 'card' })
  card.append(el('summary', {}, ['Productos más vendidos']))
  if (!ranking.length) card.append(el('p', {}, ['Cuando haya pagos aprobados, aparecen acá.']))
  for (const [nombre, cant] of ranking) card.append(el('div', {}, [nombre + ' · ' + cant]))
  box.append(card)
  const backup = el('button', { class: 'btn sec', type: 'button' }, ['Descargar copia de seguridad'])
  backup.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ config: data.config, categorias: data.categorias, catalogo: data.catalogo, promociones: data.promociones, banners: data.banners }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'punto-bici-backup.json'
    a.click()
  })
  box.append(backup)
  return box
}

function vistaMercadoPago() {
  const box = el('div')
  box.append(el('h1', {}, ['Mercado Pago']))
  box.append(el('p', { class: 'ad-ayuda' }, ['Con la cuenta conectada, el botón «Pagar con Mercado Pago» del carrito cobra directo a tu cuenta.']))
  box.append(tarjetaMercadoPago())
  return box
}

type EstadoConexionMp = { conectado?: boolean; reconectar?: boolean; userId?: string; nickname?: string; email?: string; vence?: number; conectadoEn?: number; liveMode?: boolean; alerta?: string }

/** Solo se sale hacia la página oficial de autorización de Mercado Pago. */
function esUrlAutorizacionMp(url: string): boolean {
  return /^https:\/\/auth\.mercadopago\.com(\.[a-z]{2})?\/authorization\?/.test(url)
}

/** Estado legible de la cuenta conectada. Nunca muestra tokens: el servidor no los manda. */
function textoConexionMp(data: EstadoConexionMp): string {
  const fecha = (n?: number) => (n ? new Date(n).toLocaleDateString('es-AR') : '')
  const cuenta = [data.nickname, data.email].filter(Boolean).join(' · ')
  const partes = ['Conectado']
  if (data.userId) partes.push('cuenta ' + data.userId)
  if (cuenta) partes.push(cuenta)
  if (data.conectadoEn) partes.push('desde ' + fecha(data.conectadoEn))
  if (data.vence) partes.push('el permiso se renueva solo (vence ' + fecha(data.vence) + ')')
  if (data.liveMode === false) partes.push('modo prueba')
  return partes.join(' · ')
}

function tarjetaMercadoPago() {
  const card = el('div', { class: 'card' })
  card.append(el('h2', {}, ['Mercado Pago']))
  const q = new URLSearchParams(location.search)
  if (q.get('mp') === 'conectado') card.append(el('p', {}, ['La cuenta quedó conectada.']))
  if (q.get('mp') === 'error') card.append(el('p', { class: 'aviso' }, ['No se pudo conectar. Probá de nuevo desde este panel.']))
  const estado = el('p', {}, ['Consultando la conexión…'])
  card.append(estado)
  const fila = el('div', { class: 'fila' })
  const conectar = el('button', { class: 'btn', type: 'button' }, ['Conectar con Mercado Pago'])
  const reconectar = el('button', { class: 'btn', type: 'button' }, ['Reconectar'])
  const desconectar = el('button', { class: 'btn sec', type: 'button' }, ['Desconectar'])
  fila.append(conectar, reconectar, desconectar)
  card.append(fila)
  const aviso = el('p')
  card.append(aviso)
  const nota = el('p', { class: 'ad-ayuda' }, [
    'Al conectar, te llevamos a la página oficial de Mercado Pago: entrás con tu cuenta (DNI o email, contraseña y la verificación que te pida) y aceptás. La tienda nunca ve tu contraseña. Desconectar borra el permiso guardado acá; si además querés quitarle el acceso desde tu cuenta, entrá en Mercado Pago a Seguridad › Aplicaciones conectadas (',
    el('a', { href: 'https://www.mercadopago.com.ar/ayuda/26873', target: '_blank', rel: 'noopener noreferrer' }, ['cómo hacerlo']),
    ').',
  ])
  card.append(nota)
  conectar.hidden = true
  reconectar.hidden = true
  desconectar.hidden = true
  const pintarEstado = (data: EstadoConexionMp) => {
    aviso.textContent = data.alerta || ''
    if (data.reconectar) {
      estado.textContent = 'Mercado Pago pidió volver a autorizar la cuenta. Hasta que lo hagas, la tienda no puede cobrar.'
      conectar.hidden = true
      desconectar.hidden = true
      reconectar.hidden = false
      return
    }
    if (!data.conectado) {
      estado.textContent = 'Todavía no conectaste Mercado Pago. Sin esto, la tienda no puede cobrar.'
      conectar.hidden = false
      reconectar.hidden = true
      desconectar.hidden = true
      return
    }
    estado.textContent = textoConexionMp(data)
    conectar.hidden = true
    reconectar.hidden = true
    desconectar.hidden = false
  }
  const cargar = async () => {
    const token = await user?.getIdToken()
    const res = await fetch(apiUrl('/api/mp-conexion'), { headers: { Authorization: `Bearer ${token}` } }).catch(() => null)
    if (!res?.ok) {
      estado.textContent = 'No pudimos leer el estado de Mercado Pago.'
      conectar.hidden = false
      return
    }
    pintarEstado((await res.json()) as EstadoConexionMp)
  }
  const irAMercadoPago = async (boton: HTMLButtonElement) => {
    boton.disabled = true
    const token = await user?.getIdToken()
    const res = await fetch(apiUrl('/api/mp-oauth-start'), { method: 'POST', headers: { Authorization: `Bearer ${token}` } }).catch(() => null)
    const data = (await res?.json().catch(() => ({}))) as { url?: string; error?: string } | undefined
    if (!res?.ok || !data?.url || !esUrlAutorizacionMp(data.url)) {
      estado.textContent = data?.error === 'mp_no_configurado' ? 'Falta configurar la integración con Mercado Pago en el servidor.' : 'No se pudo iniciar la conexión.'
      boton.disabled = false
      return
    }
    location.href = data.url
  }
  conectar.addEventListener('click', () => void irAMercadoPago(conectar))
  reconectar.addEventListener('click', () => void irAMercadoPago(reconectar))
  desconectar.addEventListener('click', async () => {
    const sigue = await modal({
      titulo: '¿Desconectar Mercado Pago?',
      cuerpo: 'La tienda va a dejar de cobrar: los clientes van a ver «Pagos no disponibles por el momento». Los carritos no se pierden y los pedidos ya pagados no cambian. Podés volver a conectar cuando quieras.',
      confirmar: 'Desconectar',
      peligro: true,
    })
    if (!sigue) return
    const token = await user?.getIdToken()
    const res = await fetch(apiUrl('/api/mp-desconectar'), { method: 'POST', headers: { Authorization: `Bearer ${token}` } }).catch(() => null)
    if (!res?.ok) {
      estado.textContent = 'No se pudo desconectar.'
      return
    }
    await cargar()
  })
  void cargar()
  return card
}


/* —— Piezas comunes de los asistentes —— */

function ayuda(texto: string) {
  return el('p', { class: 'ad-ayuda' }, [texto])
}

function campoGuiado(opts: { label: string; ayuda?: string; input: HTMLElement; zona?: string }) {
  const lab = el('label', { class: 'campo' }, [el('span', {}, [opts.label]), opts.input])
  if (opts.ayuda) lab.append(el('small', { class: 'campo-ayuda' }, [opts.ayuda]))
  if (opts.zona) lab.dataset.zona = opts.zona
  return lab
}

function entrada(valor: string, attrs: Record<string, string> = {}) {
  const i = el('input', { type: 'text', ...attrs }) as HTMLInputElement
  i.value = valor
  return i
}

/** Pasos numerados con Atrás / Siguiente. */
function pasos(nombres: string[], dibujar: (i: number, panel: HTMLElement) => void, alFinal: HTMLElement) {
  let actual = 0
  const ol = el('ol', { class: 'pasos' })
  const panel = el('div', { class: 'paso-panel' })
  const nav = el('div', { class: 'asis-nav' })
  const atras = el('button', { class: 'btn sec', type: 'button' }, ['Atrás'])
  const sig = el('button', { class: 'btn', type: 'button' }, ['Siguiente'])
  nav.append(atras, sig, alFinal)
  const botones = nombres.map((n, i) => {
    const b = el('button', { type: 'button' }, [el('span', { class: 'paso-num' }, [String(i + 1)]), el('span', { class: 'paso-txt' }, [n])])
    b.addEventListener('click', () => mostrar(i))
    ol.append(el('li', {}, [b]))
    return b
  })
  const mostrar = (i: number) => {
    actual = Math.max(0, Math.min(nombres.length - 1, i))
    botones.forEach((b, j) => {
      if (j === actual) b.setAttribute('aria-current', 'step')
      else b.removeAttribute('aria-current')
      b.classList.toggle('hecho', j < actual)
    })
    vaciar(panel)
    panel.append(el('h2', { class: 'paso-titulo' }, ['Paso ' + (actual + 1) + ' de ' + nombres.length + ' · ' + nombres[actual]]))
    dibujar(actual, panel)
    atras.hidden = actual === 0
    sig.hidden = actual === nombres.length - 1
    alFinal.classList.toggle('sec', actual !== nombres.length - 1)
  }
  atras.addEventListener('click', () => mostrar(actual - 1))
  sig.addEventListener('click', () => {
    mostrar(actual + 1)
    ol.scrollIntoView({ block: 'nearest' })
  })
  return { ol, panel, nav, mostrar, actual: () => actual }
}

/** Marco de celular con las variables de diseño de la tienda. */
function marcoTienda(diseno: Diseno | undefined) {
  const pv = el('div', { class: 'pv' })
  for (const [k, v] of Object.entries(variablesDiseno(diseno))) pv.style.setProperty(k, v)
  return pv
}

function logoPrevia(config: Config, diseno: Diseno | undefined, logoSrc?: string) {
  const box = el('div', { class: 'pv-logo' })
  const modo = diseno?.logoModo
  const src = logoSrc || (modo === 'texto' ? '' : urlEntrega({ url: (modo === 'imagen' ? diseno?.logo : config.logo)?.url, publicId: (modo === 'imagen' ? diseno?.logo : config.logo)?.publicId, cloud: config.cloudinary?.cloudName, tamano: 'mini' }))
  if (src && modo !== 'texto') {
    box.append(el('img', { src, alt: 'Logo' }))
    return box
  }
  const txt = { ...(config.logo ?? {}), ...(diseno?.marca ?? {}) }
  const s = el('strong', {}, [txt.linea1 || config.negocio?.nombre || 'Tu tienda'])
  if (txt.acento) s.append(el('span', {}, [txt.acento]))
  box.append(icono('bike', 22), el('div', {}, [s, txt.bajada ? el('small', {}, [txt.bajada]) : '']))
  return box
}

const formato$ = (n: number) => '$' + Math.round(n || 0).toLocaleString('es-AR')

function tarjetaPrevia(p: Producto, promos: Promo[], foto: string, umbral = 3) {
  const precio = resolverPrecio(p, promos)
  const badge = etiquetaPromo(precio)
  const card = el('article', { class: 'pv-card' })
  const imgPrevia = foto ? el('img', { src: foto, alt: '' }) : null
  if (imgPrevia) activarVisor(imgPrevia, () => ({ lista: [{ src: foto }], inicio: 0 }))
  card.append(imgPrevia ?? el('div', { class: 'pv-sinfoto' }, ['Foto próximamente']))
  if (badge === 'oferta') card.append(el('span', { class: 'pv-badge' }, ['-' + precio.porcentaje + '%']))
  else if (badge === 'combo' || p.combo) card.append(el('span', { class: 'pv-badge' }, ['Combo']))
  card.append(el('strong', { class: 'pv-nombre' }, [p.nombre || 'Nombre del producto']))
  if (p.dato) card.append(el('small', { class: 'pv-dato' }, [p.dato]))
  const pr = el('div', { class: 'pv-precio' }, [formato$(precio.precio)])
  if (precio.precio < precio.lista) pr.append(el('s', {}, [formato$(precio.lista)]))
  card.append(pr)
  if (p.stock > 0 && p.stock <= umbral) card.append(el('small', { class: 'pv-ultimas' }, ['¡Últimas unidades!']))
  if (p.stock <= 0) card.append(el('small', { class: 'pv-dato' }, ['Sin stock']), el('span', { class: 'pv-btn pv-btn--sec' }, ['Avisame cuando llegue']))
  else card.append(el('span', { class: 'pv-btn' }, ['Agregar al carrito']))
  return card
}

/* ───── Cloudinary: subida directa con upload preset sin firmar (no hay servidor en GitHub Pages) ───── */
let cloudinaryGuardada: CloudinaryConfig | undefined
const cloudinaryEntorno: CloudinaryConfig = { cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME, uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET }
const cloudinaryActual = () => resolverCloudinary(cloudinaryGuardada, cloudinaryEntorno)
const cloudinaryListo = () => faltaCloudinary(cloudinaryActual()).length === 0

/** Aviso con acceso directo a la configuración, cuando quieren subir sin tener Cloudinary listo. */
function avisoCloudinary(destino: HTMLElement) {
  vaciar(destino)
  destino.append(MENSAJE_FALTA_CLOUDINARY + ' ', enlace('/contenido', ['Configurar ahora'], { class: 'enlace-config' }))
}

/** Elegir una imagen: subir desde el celular o la compu, o pegar un enlace https. */
function selectorImagen(alElegir: (img: { archivo?: File; previa?: string; url?: string }) => void, multiple = false, accept = 'image/*,.svg') {
  const box = el('div', { class: 'selector-img' })
  const file = el('input', { type: 'file', accept, class: 'sr', ...(multiple ? { multiple: 'true' } : {}) }) as HTMLInputElement
  const subir = el('label', { class: 'btn' }, [icono('image', 18), multiple ? 'Subir fotos desde el celular o la compu' : 'Subir imagen', file])
  const err = el('small', { class: 'campo-error', role: 'alert' })
  file.addEventListener('change', () => {
    const archivos = [...(file.files ?? [])]
    file.value = ''
    if (!archivos.length) return
    if (!cloudinaryListo()) return avisoCloudinary(err)
    vaciar(err)
    for (const archivo of archivos) {
      if (tipoArchivo(archivo) !== 'image') {
        err.textContent = '«' + archivo.name + '» no es una imagen. Usá PNG, JPG, WebP, SVG o AVIF.'
        continue
      }
      const lector = new FileReader()
      lector.onload = () => alElegir({ archivo, previa: String(lector.result) })
      lector.readAsDataURL(archivo)
    }
  })
  const url = entrada('', { inputmode: 'url', placeholder: 'https://res.cloudinary.com/…', 'aria-label': 'Enlace de la imagen' })
  const usar = el('button', { class: 'btn sec', type: 'button' }, ['Usar enlace'])
  usar.addEventListener('click', () => {
    const v = url.value.trim()
    if (!esUrlImagen(v)) {
      err.textContent = 'Pegá un enlace que empiece con https:// (por ejemplo de Cloudinary: https://res.cloudinary.com/…). Si la foto está en tu celular, usá «Subir».'
      return
    }
    vaciar(err)
    url.value = ''
    alElegir({ url: v })
  })
  const det = el('details', { class: 'pegar-url' }, [el('summary', {}, ['O pegar un enlace']), el('div', { class: 'fila' }, [url, usar])])
  box.append(subir, det, err)
  return box
}

/** Elegir videos: subir MP4/WebM/MOV o pegar un enlace de video. */
function selectorVideo(alElegir: (v: { archivo?: File; previa?: string; url?: string; titulo?: string }) => void) {
  const box = el('div', { class: 'selector-img' })
  const file = el('input', { type: 'file', accept: 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v', class: 'sr', multiple: 'true' }) as HTMLInputElement
  const subir = el('label', { class: 'btn sec' }, [icono('play', 18), 'Subir videos (MP4, WebM o MOV)', file])
  const err = el('small', { class: 'campo-error', role: 'alert' })
  file.addEventListener('change', () => {
    const archivos = [...(file.files ?? [])]
    file.value = ''
    if (!archivos.length) return
    if (!cloudinaryListo()) return avisoCloudinary(err)
    vaciar(err)
    for (const archivo of archivos) {
      if (tipoArchivo(archivo) !== 'video') {
        err.textContent = '«' + archivo.name + '» no es un video. Usá MP4, WebM o MOV.'
        continue
      }
      if (archivo.size > 100 * 1024 * 1024) {
        err.textContent = '«' + archivo.name + '» pesa más de 100 MB. Recortalo o bajale la calidad y probá de nuevo.'
        continue
      }
      alElegir({ archivo, previa: URL.createObjectURL(archivo), titulo: archivo.name.replace(/\.[^.]+$/, '') })
    }
  })
  const url = entrada('', { inputmode: 'url', placeholder: 'https://res.cloudinary.com/…/video/upload/… o .mp4', 'aria-label': 'Enlace del video' })
  const usar = el('button', { class: 'btn sec', type: 'button' }, ['Usar enlace'])
  usar.addEventListener('click', () => {
    const v = url.value.trim()
    if (!esUrlVideo(v)) {
      err.textContent = 'Pegá un enlace de video que empiece con https:// (de Cloudinary o terminado en .mp4, .webm o .mov).'
      return
    }
    vaciar(err)
    url.value = ''
    alElegir({ url: v })
  })
  const det = el('details', { class: 'pegar-url' }, [el('summary', {}, ['O pegar un enlace de video']), el('div', { class: 'fila' }, [url, usar])])
  box.append(subir, det, err)
  return box
}

async function vistaProductos(data: Datos) {
  const id = rutaAdmin().split('/')[2]
  if (id) return asistenteProducto(data, id === 'nuevo' ? null : id)
  const box = el('div')
  box.append(el('div', { class: 'ad-titular' }, [el('h1', {}, ['Productos']), enlace('/productos/nuevo', [icono('plus', 18), 'Subir producto'], { class: 'btn' })]))
  box.append(ayuda('Cambiá el precio y tocá «Guardar», o sumá unidades con «+ Reponer». Para fotos y textos, tocá «Editar».'))
  const productos = Object.values(data.catalogo).sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''))
  if (!productos.length) {
    box.append(el('div', { class: 'card estado-vacio' }, [el('p', {}, ['Todavía no cargaste productos.']), enlace('/productos/nuevo', ['Subir el primero'], { class: 'btn' })]))
    return box
  }
  const buscar = entrada('', { type: 'search', placeholder: 'Buscar por nombre…', 'aria-label': 'Buscar producto' })
  box.append(el('div', { class: 'campo buscador' }, [buscar]))
  const lista = el('div', { class: 'pl-lista' })
  const umbral = data.config.stock?.umbralBajo ?? 3
  for (const p of productos) {
    const item = el('article', { class: 'pl-item' })
    item.dataset.nombre = (p.nombre || '').toLowerCase()
    const f = p.fotos?.[0]
    const src = f ? urlEntrega({ url: f.url, publicId: f.publicId, cloud: data.config.cloudinary?.cloudName, tamano: 'mini' }) : ''
    const imgLista = src ? el('img', { class: 'pl-foto', src, alt: '', width: '64', height: '64', loading: 'lazy' }) : null
    if (imgLista) {
      activarVisor(imgLista, () => ({
        lista: ordenarFotos(p.fotos).map((x) => ({ src: urlEntrega({ url: x.url, publicId: x.publicId, cloud: data.config.cloudinary?.cloudName, tamano: 'grande' }), alt: p.nombre })),
        inicio: 0,
      }))
    }
    item.append(imgLista ?? el('div', { class: 'pl-foto pl-sinfoto' }, [icono('image', 22)]))
    const info = el('div', { class: 'pl-info' })
    info.append(enlace('/productos/' + p.id, [p.nombre], { class: 'pl-nombre' }))
    const badges = el('div', { class: 'fila pl-badges' })
    badges.append(el('span', { class: 'ad-badge ' + (p.visible === false ? 'ad-badge--neutro' : 'ad-badge--exito') }, [p.visible === false ? 'Archivado' : 'En la tienda']))
    if (p.stock <= 0) badges.append(el('span', { class: 'ad-badge ad-badge--error' }, ['Sin stock']))
    else if (p.stock <= umbral) badges.append(el('span', { class: 'ad-badge ad-badge--aviso' }, ['Quedan ' + p.stock]))
    else badges.append(el('span', { class: 'ad-badge ad-badge--neutro' }, [p.stock + ' en stock']))
    info.append(badges)
    const precio = entrada(String(p.precio), { inputmode: 'numeric', 'aria-label': 'Precio de ' + p.nombre })
    const guardar = el('button', { class: 'btn sec', type: 'button' }, ['Guardar'])
    guardar.addEventListener('click', async () => {
      const nuevo = Math.round(Number(precio.value))
      if (!(nuevo > 0)) {
        toast('Poné un precio mayor a 0.')
        return
      }
      const antes = p.precio
      await update(ref(db, nodo('catalogo/' + p.id)), { precio: nuevo })
      await publicarIndice()
      toast('Precio de «' + p.nombre + '» guardado.', {
        texto: 'Deshacer',
        alHacer: async () => {
          await update(ref(db, nodo('catalogo/' + p.id)), { precio: antes })
          await publicarIndice()
          void pintar()
        },
      })
    })
    const sumar = entrada('1', { inputmode: 'numeric', 'aria-label': 'Unidades a sumar de ' + p.nombre, class: 'pl-cant' })
    const reponer = el('button', { class: 'btn sec', type: 'button' }, ['+ Reponer'])
    reponer.addEventListener('click', async () => {
      const cantidad = Math.round(Number(sumar.value))
      if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 999) {
        toast('Poné un número de 1 a 999.')
        return
      }
      const token = await user?.getIdToken()
      const res = await fetch(apiUrl('/api/admin-accion'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ accion: 'reponer', id: p.id, cantidad }),
      })
      if (!res.ok) toast('No pudimos sumar el stock.')
      else toast('Sumaste ' + cantidad + ' unidades a «' + p.nombre + '».')
      void pintar()
    })
    const archivar = el('button', { class: 'btn sec', type: 'button' }, [p.visible === false ? 'Volver a mostrar' : 'Archivar'])
    archivar.addEventListener('click', async () => {
      if (p.visible !== false) {
        const ok = await modal({ titulo: '¿Archivar «' + p.nombre + '»?', cuerpo: 'Deja de verse en la tienda y en la búsqueda. No se borra: lo podés volver a mostrar cuando quieras.', confirmar: 'Archivar' })
        if (!ok) return
      }
      await update(ref(db, nodo('catalogo/' + p.id)), { visible: p.visible === false, actualizado: Date.now() })
      await publicarIndice()
      toast(p.visible === false ? 'Volvió a la tienda.' : 'Producto archivado.')
      void pintar()
    })
    const acciones = el('div', { class: 'pl-acciones' })
    acciones.append(
      el('div', { class: 'pl-grupo' }, [el('span', {}, ['Precio']), precio, guardar]),
      el('div', { class: 'pl-grupo' }, [el('span', {}, ['Stock']), sumar, reponer]),
      el('div', { class: 'pl-grupo' }, [enlace('/productos/' + p.id, [icono('pencil', 16), 'Editar'], { class: 'btn sec' }), archivar]),
    )
    item.append(info, acciones)
    lista.append(item)
  }
  buscar.addEventListener('input', () => {
    const q = buscar.value.trim().toLowerCase()
    lista.querySelectorAll<HTMLElement>('.pl-item').forEach((it) => {
      it.hidden = Boolean(q) && !(it.dataset.nombre || '').includes(q)
    })
  })
  box.append(lista)
  return box
}

type FotoBorrador = { publicId?: string; url?: string; alt?: string; previa?: string; archivo?: File }
type VideoBorrador = { publicId?: string; url?: string; titulo?: string; poster?: string; previa?: string; archivo?: File }

function asistenteProducto(data: Datos, id: string | null) {
  const p = id ? data.catalogo[id] : null
  const box = el('div', { class: 'asistente' })
  box.append(enlace('/productos', [icono('arrow-left', 16), 'Volver a productos'], { class: 'ad-volver' }))
  if (id && !p) {
    box.append(el('h1', {}, ['No encontramos ese producto']), el('p', {}, ['Puede que lo hayan borrado. Volvé a la lista.']))
    return box
  }
  const pid = p?.id || 'pb' + Date.now().toString().slice(-8)
  const promoId = 'of-' + pid
  const propia = data.promociones[promoId]
  const cats = Object.values(data.categorias).filter((c) => c.tipo !== 'enlace' && !c.archivado).sort((a, b) => a.ruta.localeCompare(b.ruta))
  const b = {
    nombre: p?.nombre || '',
    catId: p?.catId || cats[0]?.id || '',
    gondola: p?.gondola || '',
    dato: p?.dato || '',
    descripcionCorta: p?.descripcionCorta || '',
    slug: p?.slug || '',
    codigo: p?.codigo || '',
    precio: p?.precio ?? 0,
    stock: p?.stock ?? 1,
    combo: Boolean(p?.combo),
    visible: p?.visible !== false,
    destacado: Boolean(p?.destacado),
    oferta: propia && propia.activa && !propia.archivada && propia.tipo === 'porcentaje' ? propia.valor : 0,
    hasta: propia?.hasta ? new Date(propia.hasta - 3 * 3600000).toISOString().slice(0, 10) : '',
  }
  let fotos: FotoBorrador[] = ordenarFotos(p?.fotos).map((f) => ({ publicId: f.publicId, url: f.url, alt: f.alt }))
  let videos: VideoBorrador[] = videosDe(p).map((v) => ({ publicId: v.publicId, url: v.url, titulo: v.titulo, poster: v.poster }))
  const srcFoto = (f: FotoBorrador | undefined, tam: 'mini' | 'grande' = 'mini') => (f ? f.previa || urlEntrega({ url: f.url, publicId: f.publicId, cloud: data.config.cloudinary?.cloudName, tamano: tam }) : '')
  box.append(el('h1', {}, [p ? 'Editar «' + p.nombre + '»' : 'Subir un producto nuevo']))
  const previa = el('aside', { class: 'asis-previa', 'aria-label': 'Vista previa' })
  const pintarPrevia = () => {
    vaciar(previa)
    previa.append(el('p', { class: 'pv-rotulo' }, [icono('eye', 16), 'Así lo ve el cliente en el catálogo']))
    const pv = marcoTienda(data.config.diseno)
    const borrador = { ...(p ?? {}), id: pid, nombre: b.nombre, dato: b.dato, precio: b.precio, stock: b.stock, combo: b.combo, catId: b.catId, catPath: p?.catPath ?? [b.catId] } as Producto
    const otras = Object.values(data.promociones).filter((x) => x.id !== promoId)
    if (b.oferta > 0) otras.push({ id: promoId, nombre: 'Oferta', tipo: 'porcentaje', valor: b.oferta, alcance: { productos: [pid] }, activa: true })
    const sec = el('div', { class: 'pv-sec' })
    sec.append(tarjetaPrevia(borrador, otras, srcFoto(fotos[0]), data.config.stock?.umbralBajo ?? 3))
    pv.append(sec)
    previa.append(pv)
    if (!b.visible) previa.append(el('p', { class: 'aviso' }, ['Está archivado: no se ve en la tienda.']))
    const r = resolverPrecio(borrador, otras)
    if (r.promo && r.promo.id !== promoId) previa.append(el('p', { class: 'ad-ayuda' }, ['También le aplica la promo «' + (r.promo.nombreVisible || r.promo.nombre) + '».']))
  }
  const estado = el('p', { class: 'campo-error', role: 'alert' })
  const guardar = el('button', { class: 'btn', type: 'button' }, [p ? 'Guardar cambios' : 'Publicar producto'])
  const flujo = pasos(['Fotos y videos', 'Nombre y categoría', 'Precio y stock'], (i, panel) => {
    if (i === 0) {
      panel.append(ayuda('La primera foto es la portada: se ve en la grilla del catálogo y en la búsqueda. Todas (y los videos) aparecen en la galería de la ficha del producto.'))
      const lista = el('div', { class: 'fotos-lista' })
      let arrastrada = -1
      const boton = (txt: string, ico: string, accion: () => void, deshabilitado = false) => {
        const btn = el('button', { class: 'btn sec', type: 'button', 'aria-label': txt, title: txt }, [icono(ico, 16)])
        if (deshabilitado) btn.setAttribute('disabled', 'true')
        btn.addEventListener('click', accion)
        return btn
      }
      const dibujarFotos = () => {
        vaciar(lista)
        if (!fotos.length) lista.append(el('p', { class: 'estado-vacio' }, ['Todavía no hay fotos. Sin foto, en la tienda se ve «Foto próximamente».']))
        fotos.forEach((f, idx) => {
          const item = el('div', { class: 'foto-item', draggable: 'true' })
          item.addEventListener('dragstart', () => (arrastrada = idx))
          item.addEventListener('dragover', (ev) => ev.preventDefault())
          item.addEventListener('drop', (ev) => {
            ev.preventDefault()
            if (arrastrada < 0 || arrastrada === idx) return
            fotos = moverItem(fotos, arrastrada, idx)
            arrastrada = -1
            dibujarFotos()
            pintarPrevia()
          })
          const imgFoto = el('img', { src: srcFoto(f), alt: 'Foto ' + (idx + 1) })
          activarVisor(imgFoto, () => ({ lista: fotos.map((x, k) => ({ src: srcFoto(x, 'grande'), alt: 'Foto ' + (k + 1) })), inicio: idx }))
          item.append(imgFoto)
          item.append(el('span', { class: 'ad-badge ' + (idx === 0 ? 'ad-badge--info' : 'foto-num') }, [idx === 0 ? 'Portada' : String(idx + 1)]))
          const mover = (a: number) => () => {
            fotos = moverItem(fotos, idx, a)
            dibujarFotos()
            pintarPrevia()
          }
          const acc = el('div', { class: 'fila' })
          acc.append(boton('Mover a la izquierda', 'chevron-left', mover(idx - 1), idx === 0), boton('Mover a la derecha', 'chevron-right', mover(idx + 1), idx === fotos.length - 1))
          const quitar = el('button', { class: 'btn sec', type: 'button' }, ['Quitar'])
          quitar.addEventListener('click', () => {
            fotos = quitarItem(fotos, idx)
            dibujarFotos()
            pintarPrevia()
          })
          acc.append(quitar)
          item.append(acc)
          if (idx > 0) {
            const principal = el('button', { class: 'btn sec', type: 'button' }, ['Poner de portada'])
            principal.addEventListener('click', mover(0))
            item.append(principal)
          }
          lista.append(item)
        })
      }
      dibujarFotos()
      panel.append(lista, selectorImagen((img) => {
        fotos.push(img)
        dibujarFotos()
        pintarPrevia()
      }, true))
      panel.append(el('small', { class: 'campo-ayuda' }, ['Podés elegir varias a la vez. Ordenalas con las flechas o arrastrándolas. Se suben a Cloudinary cuando tocás «' + guardar.textContent + '».']))
      panel.append(el('h3', { class: 'sub-videos' }, ['Videos (opcional)']))
      const listaV = el('div', { class: 'fotos-lista' })
      const dibujarVideos = () => {
        vaciar(listaV)
        if (!videos.length) listaV.append(el('p', { class: 'estado-vacio' }, ['Sin videos. Se ven en la galería de la ficha, después de las fotos.']))
        videos.forEach((v, idx) => {
          const item = el('div', { class: 'foto-item' })
          const src = v.previa || urlEntregaVideo({ url: v.url, publicId: v.publicId, cloud: cloudinaryActual().cloudName }, 480)
          const poster = v.previa ? '' : posterVideo({ url: v.url, publicId: v.publicId, cloud: cloudinaryActual().cloudName, poster: v.poster }, 400)
          item.append(el('video', { src, ...(poster ? { poster } : {}), muted: 'true', playsinline: 'true', preload: 'metadata', controls: 'true', class: 'video-previa' }))
          item.append(el('small', { class: 'video-nombre' }, [v.titulo || 'Video ' + (idx + 1)]))
          const mover = (a: number) => () => {
            videos = moverItem(videos, idx, a)
            dibujarVideos()
          }
          const acc = el('div', { class: 'fila' })
          acc.append(boton('Mover a la izquierda', 'chevron-left', mover(idx - 1), idx === 0), boton('Mover a la derecha', 'chevron-right', mover(idx + 1), idx === videos.length - 1))
          const quitar = el('button', { class: 'btn sec', type: 'button' }, ['Quitar'])
          quitar.addEventListener('click', () => {
            videos = quitarItem(videos, idx)
            dibujarVideos()
          })
          acc.append(quitar)
          item.append(acc)
          listaV.append(item)
        })
      }
      dibujarVideos()
      panel.append(listaV, selectorVideo((v) => {
        videos.push(v)
        dibujarVideos()
      }))
    }
    if (i === 1) {
      const nombre = entrada(b.nombre, { maxlength: '80', autocomplete: 'off' })
      nombre.addEventListener('input', () => {
        b.nombre = nombre.value
        pintarPrevia()
      })
      panel.append(campoGuiado({ label: 'Nombre', ayuda: 'Se ve en la tarjeta, en la ficha y en la búsqueda. Ej: «Bicicleta MTB Rodado 29».', input: nombre }))
      const sel = el('select') as HTMLSelectElement
      for (const c of cats) {
        const o = el('option', { value: c.id }, [c.ruta.split('/').join(' › ')])
        if (c.id === b.catId) o.selected = true
        sel.append(o)
      }
      sel.addEventListener('change', () => {
        b.catId = sel.value
        pintarPrevia()
      })
      panel.append(campoGuiado({ label: 'Categoría', ayuda: 'La sección del menú donde aparece el producto.', input: sel }))
      const selGondola = el('select', { name: 'gondola' }) as HTMLSelectElement
      selGondola.append(el('option', { value: '' }, ['Automática según categoría']))
      const activas = listarGondolas(data.gondolas).filter((g) => !g.archivada)
      for (const g of activas) selGondola.append(el('option', { value: g.id }, [g.nombre]))
      if (b.gondola && !activas.some((g) => g.id === b.gondola)) {
        selGondola.append(el('option', { value: b.gondola }, ['Góndola archivada o no disponible']))
      }
      selGondola.value = b.gondola
      selGondola.addEventListener('change', () => { b.gondola = selGondola.value })
      panel.append(campoGuiado({ label: 'Góndola (opcional)', ayuda: 'Dónde se muestra el producto en el local 3D. No cambia la categoría del menú.', input: selGondola }))
      const dato = entrada(b.dato, { maxlength: '80' })
      dato.addEventListener('input', () => {
        b.dato = dato.value
        pintarPrevia()
      })
      panel.append(campoGuiado({ label: 'Dato corto (opcional)', ayuda: 'Una línea chica debajo del nombre en la tarjeta. Ej: «21 cambios · frenos a disco».', input: dato }))
      const desc = el('textarea', { maxlength: '400', rows: '3' }) as HTMLTextAreaElement
      desc.value = b.descripcionCorta
      desc.addEventListener('input', () => {
        b.descripcionCorta = desc.value
      })
      panel.append(campoGuiado({ label: 'Descripción corta', ayuda: 'Se lee en la ficha del producto, cuando el cliente lo abre.', input: desc }))
      const slug = entrada(b.slug, { placeholder: 'se arma sola desde el nombre' })
      slug.addEventListener('input', () => (b.slug = slug.value))
      const codigo = entrada(b.codigo)
      codigo.addEventListener('input', () => (b.codigo = codigo.value))
      panel.append(el('details', { class: 'avanzado' }, [el('summary', {}, ['Opciones avanzadas']), campoGuiado({ label: 'Dirección web (slug)', input: slug }), campoGuiado({ label: 'Código interno', input: codigo })]))
    }
    if (i === 2) {
      const precio = entrada(b.precio ? String(b.precio) : '', { inputmode: 'numeric', placeholder: 'Ej: 250000' })
      precio.addEventListener('input', () => {
        b.precio = Math.round(Number(precio.value.replace(/\D/g, ''))) || 0
        pintarPrevia()
      })
      panel.append(campoGuiado({ label: 'Precio', ayuda: 'El precio normal, sin descuento. Solo números.', input: precio }))
      const oferta = entrada(b.oferta ? String(b.oferta) : '', { inputmode: 'numeric', placeholder: '0 = sin oferta' })
      oferta.addEventListener('input', () => {
        b.oferta = Math.max(0, Math.min(90, Math.round(Number(oferta.value)) || 0))
        pintarPrevia()
      })
      const hasta = el('input', { type: 'date', value: b.hasta }) as HTMLInputElement
      hasta.addEventListener('input', () => (b.hasta = hasta.value))
      panel.append(el('div', { class: 'fila-campos' }, [
        campoGuiado({ label: 'Oferta: % de descuento', ayuda: 'En la tarjeta se ve el precio tachado y la etiqueta «-X%».', input: oferta }),
        campoGuiado({ label: 'Oferta hasta (opcional)', input: hasta }),
      ]))
      const combo = el('input', { type: 'checkbox' }) as HTMLInputElement
      combo.checked = b.combo
      combo.addEventListener('change', () => {
        b.combo = combo.checked
        pintarPrevia()
      })
      panel.append(el('label', { class: 'interruptor' }, [combo, el('span', {}, ['Es un combo ', el('small', {}, ['(muestra la etiqueta «Combo»)'])])]))
      const stock = entrada(String(b.stock), { inputmode: 'numeric' })
      stock.addEventListener('input', () => {
        b.stock = Math.max(0, Math.round(Number(stock.value)) || 0)
        pintarPrevia()
      })
      panel.append(campoGuiado({ label: 'Stock (unidades disponibles)', ayuda: 'Con 0 se ve «Sin stock» y el botón «Avisame». Con pocas, «¡Últimas unidades!».', input: stock }))
      const vis = el('input', { type: 'checkbox' }) as HTMLInputElement
      vis.checked = b.visible
      vis.addEventListener('change', () => {
        b.visible = vis.checked
        pintarPrevia()
      })
      const dest = el('input', { type: 'checkbox' }) as HTMLInputElement
      dest.checked = b.destacado
      dest.addEventListener('change', () => (b.destacado = dest.checked))
      panel.append(el('label', { class: 'interruptor' }, [vis, el('span', {}, ['Mostrar en la tienda'])]), el('label', { class: 'interruptor' }, [dest, el('span', {}, ['Destacar en el inicio'])]))
    }
    panel.append(estado)
  }, guardar)
  guardar.addEventListener('click', async () => {
    const nombre = b.nombre.trim()
    if (nombre.length < 2) {
      flujo.mostrar(1)
      estado.textContent = 'Falta el nombre del producto (mínimo 2 letras).'
      return
    }
    if (!(b.precio > 0)) {
      flujo.mostrar(2)
      estado.textContent = 'Poné un precio mayor a 0.'
      return
    }
    guardar.disabled = true
    guardar.setAttribute('aria-busy', 'true')
    const textoAntes = guardar.textContent
    guardar.textContent = 'Guardando…'
    try {
      const finales: FotoRef[] = []
      for (const f of fotos) {
        if (f.archivo) {
          guardar.textContent = 'Subiendo foto ' + (finales.length + 1) + ' de ' + fotos.length + '…'
          const subida = await subirCloudinary(f.archivo, 'image', { carpeta: 'punto-bici/productos' })
          finales.push({ publicId: subida.publicId, url: subida.url, alt: nombre, orden: finales.length })
        } else finales.push({ publicId: f.publicId, url: f.url, alt: f.alt || nombre, orden: finales.length })
      }
      const finalesVideos: VideoProducto[] = []
      for (const v of videos) {
        if (v.archivo) {
          guardar.textContent = 'Subiendo video ' + (finalesVideos.length + 1) + ' de ' + videos.length + '…'
          const subida = await subirCloudinary(v.archivo, 'video', { carpeta: 'punto-bici/videos' })
          finalesVideos.push({ url: subida.url, publicId: subida.publicId, titulo: v.titulo || nombre, orden: finalesVideos.length })
        } else if (v.url) finalesVideos.push({ url: v.url, publicId: v.publicId, poster: v.poster, titulo: v.titulo || nombre, orden: finalesVideos.length })
      }
      guardar.textContent = 'Guardando…'
      const catPath: string[] = []
      let cur: string | null | undefined = b.catId
      const guard = new Set<string>()
      while (cur && data.categorias[cur] && !guard.has(cur)) {
        guard.add(cur)
        catPath.unshift(cur)
        cur = data.categorias[cur].parentId
      }
      const producto: Producto = {
        ...(p ?? { id: pid }),
        id: pid,
        nombre,
        slug: slugify(b.slug || nombre) || pid,
        precio: b.precio,
        stock: b.stock,
        codigo: b.codigo,
        dato: b.dato,
        descripcionCorta: b.descripcionCorta,
        catId: b.catId,
        catPath,
        visible: b.visible,
        destacado: b.destacado,
        combo: b.combo,
        fotos: finales,
        videos: finalesVideos,
        actualizado: Date.now(),
      }
      if (b.gondola) producto.gondola = b.gondola
      else delete producto.gondola
      await set(ref(db, nodo('catalogo/' + pid)), JSON.parse(JSON.stringify(producto)))
      // La ficha del cliente lee la descripción larga de detalle/<id>: si se editó el texto, se actualiza ahí también.
      if (p && (p.descripcionCorta || '') !== b.descripcionCorta) await update(ref(db, nodo('detalle/' + pid)), { descripcion: b.descripcionCorta })
      if (b.oferta > 0) {
        await set(ref(db, nodo('promociones/' + promoId)), {
          id: promoId,
          nombre: ('Oferta ' + nombre).slice(0, 80),
          tipo: 'porcentaje',
          valor: b.oferta,
          hasta: b.hasta ? Date.parse(b.hasta + 'T23:59:00-03:00') : null,
          alcance: { productos: [pid] },
          activa: true,
          prioridad: 2,
          archivada: false,
          actualizado: Date.now(),
        })
      } else if (propia?.activa) await update(ref(db, nodo('promociones/' + promoId)), { activa: false, actualizado: Date.now() })
      // Sin servidor no se borra el archivo en Cloudinary: solo se quita del producto.
      await publicarIndice()
      toast(p ? 'Cambios guardados. Ya se ven en la tienda.' : 'Producto publicado. Ya está en la tienda.')
      ir('/productos')
    } catch (err) {
      estado.textContent = err instanceof Error ? err.message : 'No pudimos guardar. Probá de nuevo.'
      guardar.disabled = false
      guardar.removeAttribute('aria-busy')
      guardar.textContent = textoAntes
    }
  })
  const cuerpo = el('div', { class: 'asis-cuerpo' })
  cuerpo.append(el('div', { class: 'card asis-panel' }, [flujo.ol, flujo.panel, flujo.nav]), previa)
  box.append(cuerpo)
  flujo.mostrar(0)
  pintarPrevia()
  return box
}

/** Sube directo a Cloudinary desde el navegador con un upload preset sin firmar. No usa secretos. */
async function subirCloudinary(file: File, tipo: TipoSubida = 'image', opts: { carpeta?: string; comprimir?: boolean } = {}): Promise<{ publicId: string; url: string; cloudName: string }> {
  try {
    const snap = await get(ref(db, nodo('config/cloudinary')))
    if (snap.exists()) cloudinaryGuardada = snap.val() as CloudinaryConfig
  } catch {
    /* sin conexión: usamos lo que ya teníamos */
  }
  const cfg = cloudinaryActual()
  if (faltaCloudinary(cfg).length) throw new Error(MENSAJE_FALTA_CLOUDINARY)
  const { url, campos } = armarSubidaUnsigned({ cloudName: cfg.cloudName, uploadPreset: cfg.uploadPreset, tipo, carpeta: opts.carpeta })
  const fd = new FormData()
  if (tipo === 'image' && opts.comprimir !== false && convieneComprimir(file)) {
    const blob = await comprimir(file).catch(() => file)
    fd.set('file', blob, blob === file ? file.name : 'foto.webp')
  } else fd.set('file', file, file.name)
  for (const [k, v] of Object.entries(campos)) fd.set(k, v)
  let up: Response
  try {
    up = await fetch(url, { method: 'POST', body: fd })
  } catch {
    throw new Error('No pudimos conectar con Cloudinary. Revisá internet y probá de nuevo. No se guardó nada.')
  }
  const res = await up.json().catch(() => ({}))
  if (!up.ok || !res.secure_url || !res.public_id) throw new Error(mensajeErrorSubida(up.status, res?.error?.message))
  return { publicId: res.public_id, url: res.secure_url, cloudName: cfg.cloudName }
}

async function comprimir(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const max = 1600
  const escala = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * escala))
  canvas.height = Math.max(1, Math.round(bitmap.height * escala))
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.8))
  return blob || file
}

async function publicarIndice() {
  const data = await leer()
  const cats = recalcularRutas(data.categorias)
  const productos = Object.values(data.catalogo).map((p) => {
    const catPath: string[] = []
    let cur: string | null | undefined = p.catId
    const guard = new Set<string>()
    while (cur && cats[cur] && !guard.has(cur)) {
      guard.add(cur)
      catPath.unshift(cur)
      cur = cats[cur].parentId
    }
    return { ...p, catPath }
  })
  const indice = regenerarIndice(productos, cats, data.config.sinonimos, Object.values(data.promociones))
  await set(ref(db, nodo('indiceBusqueda')), indice)
  await update(ref(db, nodo('config')), { version: Date.now() })
}

function idsBajo(cats: Record<string, Categoria>, id: string): Set<string> {
  const ids = new Set<string>([id])
  let sumo = true
  while (sumo) {
    sumo = false
    for (const c of Object.values(cats)) {
      if (c.parentId && ids.has(c.parentId) && !ids.has(c.id)) {
        ids.add(c.id)
        sumo = true
      }
    }
  }
  return ids
}

function nivelesExtra(cats: Record<string, Categoria>, id: string): number {
  let max = 0
  const bajar = (pid: string, n: number) => {
    if (n > max) max = n
    for (const c of Object.values(cats)) if (c.parentId === pid && !c.archivado) bajar(c.id, n + 1)
  }
  bajar(id, 0)
  return max
}

function vistaCategorias(data: Datos) {
  const box = el('div')
  box.append(el('h1', {}, ['Categorías']))
  box.append(el('p', {}, ['Máximo 3 niveles. Las vacías no se muestran en la tienda. No se archiva una rama con productos o hijos.']))
  const lista = el('div')
  const dibujar = (parent: string | null, nivel: number) => {
    const hijos = Object.values(data.categorias)
      .filter((c) => (c.parentId || null) === parent && !c.archivado)
      .sort((a, b) => a.orden - b.orden)
    for (const c of hijos) {
      const fila = el('div', { class: 'fila', style: `padding-left:${nivel * 16}px` })
      const productos = Object.values(data.catalogo).filter((p) => (p.catPath ?? []).includes(c.id) || p.catId === c.id).length
      fila.append(el('strong', {}, [c.nombreCorto || c.nombre]))
      fila.append(el('span', {}, [` /${c.ruta} · nivel ${c.profundidad} · ${c.tipo === 'enlace' ? 'enlace' : productos + ' productos'}`]))
      if (!productos && c.tipo !== 'enlace') fila.append(el('span', { class: 'aviso' }, ['Sin productos (oculta en la tienda)']))
      const subir = el('button', { class: 'btn sec', type: 'button' }, ['Subir'])
      subir.addEventListener('click', () => moverOrden(data, c, -1))
      const bajar = el('button', { class: 'btn sec', type: 'button' }, ['Bajar'])
      bajar.addEventListener('click', () => moverOrden(data, c, 1))
      const editar = el('button', { class: 'btn sec', type: 'button' }, ['Editar'])
      editar.addEventListener('click', () => {
        categoriaEnEdicion = c.id
        pintar()
      })
      const ocultar = el('button', { class: 'btn sec', type: 'button' }, [c.visible === false ? 'Mostrar' : 'Ocultar'])
      ocultar.addEventListener('click', async () => {
        if (c.visible === false) {
          await update(ref(db, nodo(`categorias/${c.id}`)), { visible: true, ocultarProductos: false })
          await publicarIndice()
          pintar()
          return
        }
        const dlg = el('div', { class: 'card', role: 'group', 'aria-label': `Ocultar ${c.nombre}` })
        dlg.append(el('p', {}, [`¿Cómo querés ocultar «${c.nombre}»?`]))
        dlg.append(el('p', {}, ['Solo ocultar del menú: la categoría deja de verse. Sus productos siguen en la tienda.']))
        dlg.append(el('p', {}, ['Ocultar también sus productos: dejan de verse en la tienda y en la búsqueda.']))
        const solo = el('button', { class: 'btn sec', type: 'button' }, ['Solo ocultar del menú'])
        const ambos = el('button', { class: 'btn sec', type: 'button' }, ['Ocultar también sus productos'])
        solo.addEventListener('click', async () => {
          await update(ref(db, nodo(`categorias/${c.id}`)), { visible: false, ocultarProductos: false })
          await publicarIndice()
          pintar()
        })
        ambos.addEventListener('click', async () => {
          await update(ref(db, nodo(`categorias/${c.id}`)), { visible: false, ocultarProductos: true })
          await publicarIndice()
          pintar()
        })
        dlg.append(solo, ambos)
        fila.append(dlg)
      })
      const archivar = el('button', { class: 'btn sec', type: 'button' }, ['Archivar'])
      archivar.addEventListener('click', async () => {
        const puede = puedeArchivar(c.id, data.categorias, Object.values(data.catalogo))
        if (!puede.ok) {
          void modal({ titulo: `No se puede archivar «${c.nombre}»`, cuerpo: `Tiene ${puede.productos} productos y ${puede.hijas} subcategorías. Movelos antes de seguir.`, confirmar: 'Entendido' })
          return
        }
        await update(ref(db, nodo(`categorias/${c.id}`)), { archivado: true, visible: false })
        await publicarIndice()
        pintar()
      })
      fila.append(subir, bajar, editar, ocultar, archivar)
      lista.append(fila)
      if (nivel < 2) dibujar(c.id, nivel + 1)
    }
  }
  dibujar(null, 0)
  box.append(lista)
  const editando = categoriaEnEdicion ? data.categorias[categoriaEnEdicion] : null
  const form = el('form', { class: 'card' })
  form.append(el('h2', {}, [editando ? `Editar ${editando.nombre}` : 'Nueva categoría']))
  form.append(campo('Nombre', 'nombre', 'text', editando?.nombre || ''))
  form.append(campo('Slug (vacío = desde el nombre)', 'slug', 'text', editando?.slug || ''))
  const padre = el('select', { name: 'parentId' })
  const optRaiz = el('option', { value: '' }, ['Nivel superior'])
  if (!editando?.parentId) optRaiz.setAttribute('selected', '')
  padre.append(optRaiz)
  const extra = editando ? nivelesExtra(data.categorias, editando.id) : 0
  const prohibidos = editando ? idsBajo(data.categorias, editando.id) : new Set<string>()
  for (const c of Object.values(data.categorias).filter((c) => !c.archivado && c.tipo !== 'enlace')) {
    if (prohibidos.has(c.id)) continue
    if (c.profundidad + 1 + extra > 3) continue
    const o = el('option', { value: c.id }, [c.ruta])
    if (editando?.parentId === c.id) o.setAttribute('selected', '')
    padre.append(o)
  }
  form.append(el('label', { class: 'campo' }, [el('span', {}, ['Padre']), padre]))
  form.append(campo('Ícono (nombre Lucide)', 'icono', 'text', editando?.icono || 'bike'))
  form.append(el('button', { class: 'btn', type: 'submit' }, [editando ? 'Guardar cambios' : 'Guardar categoría']))
  if (editando) {
    const cancelar = el('button', { class: 'btn sec', type: 'button' }, ['Cancelar'])
    cancelar.addEventListener('click', () => {
      categoriaEnEdicion = null
      pintar()
    })
    form.append(cancelar)
  }
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    const fd = new FormData(form)
    const nombre = String(fd.get('nombre') || '').trim()
    if (nombre.length < 2) return
    const parentId = String(fd.get('parentId') || '') || null
    const parent = parentId ? data.categorias[parentId] : null
    const profundidad = parent ? parent.profundidad + 1 : 1
    if (profundidad + extra > 3) {
      toast('El menú admite hasta 3 niveles. Para afinar (talle, rodado), usá un filtro.')
      return
    }
    const slug = slugify(String(fd.get('slug') || nombre))
    const id = editando?.id || slug
    if (!slug || Object.values(data.categorias).some((c) => c.slug === slug && c.id !== id)) {
      toast('Esa dirección ya la usa otra categoría. Probá con otra.')
      return
    }
    const cat: Categoria = {
      ...(editando ?? {}),
      id,
      nombre,
      nombreCorto: editando?.nombreCorto && editando.nombreCorto !== editando.nombre ? editando.nombreCorto : nombre,
      slug,
      parentId,
      ruta: parent ? `${parent.ruta}/${slug}` : slug,
      orden: editando?.orden ?? siguienteOrden(Object.values(data.categorias).filter((h) => (h.parentId || null) === parentId && !h.archivado)),
      visible: editando?.visible !== false,
      tipo: editando?.tipo === 'enlace' ? 'enlace' : 'arbol',
      href: editando?.tipo === 'enlace' ? editando.href : undefined,
      icono: String(fd.get('icono') || ''),
      filtros: editando?.filtros ?? [],
      profundidad,
      archivado: false,
    }
    const baseCats = editando?.tipo === 'enlace'
      ? { ...data.categorias, [id]: { ...editando, nombre: cat.nombre, nombreCorto: cat.nombreCorto, visible: cat.visible } }
      : { ...data.categorias, [id]: cat }
    const todas = recalcularRutas(baseCats)
    const cambiosCat: Record<string, Categoria> = {}
    for (const [cid, nueva] of Object.entries(todas)) {
      const vieja = data.categorias[cid]
      if (!vieja || vieja.ruta !== nueva.ruta || vieja.parentId !== nueva.parentId || vieja.nombre !== nueva.nombre || vieja.orden !== nueva.orden || vieja.profundidad !== nueva.profundidad || vieja.slug !== nueva.slug || vieja.visible !== nueva.visible || cid === id) {
        cambiosCat[cid] = JSON.parse(JSON.stringify(nueva)) as Categoria
      }
    }
    if (Object.keys(cambiosCat).length) await update(ref(db, nodo('categorias')), cambiosCat)
    const redirs = { ...data.redirecciones }
    let huboRedir = false
    for (const vieja of Object.values(data.categorias)) {
      const nueva = todas[vieja.id]
      if (nueva && vieja.ruta && nueva.ruta !== vieja.ruta) {
        redirs[claveRedireccion(vieja.ruta)] = `/categoria/${nueva.ruta}`
        huboRedir = true
      }
    }
    if (huboRedir) await update(ref(db, nodo('redirecciones')), redirs)
    const paths: Record<string, string[]> = {}
    for (const p of Object.values(data.catalogo)) {
      const caminoIds = catPathDe(todas, p.catId)
      if (JSON.stringify(caminoIds) !== JSON.stringify(p.catPath ?? [])) paths[`${p.id}/catPath`] = caminoIds
    }
    if (Object.keys(paths).length) await update(ref(db, nodo('catalogo')), paths)
    categoriaEnEdicion = null
    await publicarIndice()
    pintar()
  })
  box.append(form)
  return box
}

async function moverOrden(data: Awaited<ReturnType<typeof leer>>, c: Categoria, delta: number) {
  const hermanos = Object.values(data.categorias)
    .filter((h) => (h.parentId || null) === (c.parentId || null) && !h.archivado)
    .sort((a, b) => a.orden - b.orden)
  const i = hermanos.findIndex((h) => h.id === c.id)
  const j = i + delta
  if (j < 0 || j >= hermanos.length) return
  const a = hermanos[i]
  const b = hermanos[j]
  const ordenados = hermanos.slice()
  const tmp = ordenados[i]
  ordenados[i] = ordenados[j]
  ordenados[j] = tmp
  const numeros = renumerarHermanos(ordenados)
  const cambios: Record<string, number> = {}
  for (const [id, n] of Object.entries(numeros)) cambios[`${id}/orden`] = n
  await update(ref(db, nodo('categorias')), cambios)
  await update(ref(db, nodo('config')), { version: Date.now() })
  pintar()
}

function vistaPromos(data: Awaited<ReturnType<typeof leer>>) {
  const box = el('div')
  box.append(el('h1', {}, ['Promociones']))
  box.append(el('p', {}, ['Si dos promociones aplican al mismo producto, en la tienda queda la que deja el precio más bajo. No se acumulan.']))
  const table = el('table')
  for (const p of Object.values(data.promociones).filter((p) => !p.archivada)) {
    const tr = el('tr')
    const editar = el('button', { class: 'btn sec', type: 'button' }, ['Editar'])
    editar.addEventListener('click', () => {
      promoEnEdicion = p.id
      pintar()
    })
    const pausa = el('button', { class: 'btn sec', type: 'button' }, [p.activa ? 'Desactivar' : 'Activar'])
    pausa.addEventListener('click', async () => {
      await update(ref(db, nodo(`promociones/${p.id}`)), { activa: !p.activa, actualizado: Date.now() })
      await publicarIndice()
      pintar()
    })
    const archivar = el('button', { class: 'btn sec', type: 'button' }, ['Archivar'])
    archivar.addEventListener('click', async () => {
      await update(ref(db, nodo(`promociones/${p.id}`)), { archivada: true, activa: false, actualizado: Date.now() })
      if (promoEnEdicion === p.id) promoEnEdicion = null
      await publicarIndice()
      pintar()
    })
    tr.append(el('td', {}, [p.nombre]), el('td', {}, [p.tipo]), el('td', {}, [String(p.valor)]), el('td', {}, [p.activa ? 'Activa' : 'Inactiva']), el('td', {}, [editar, pausa, archivar]))
    table.append(tr)
  }
  box.append(table)
  const edit = promoEnEdicion ? data.promociones[promoEnEdicion] : null
  const form = el('form', { class: 'card' })
  form.append(el('h2', {}, [edit ? `Editar ${edit.nombre}` : 'Nueva promoción']))
  form.append(campo('Nombre interno', 'nombre', 'text', edit?.nombre || ''))
  form.append(campo('Nombre visible', 'nombreVisible', 'text', edit?.nombreVisible || ''))
  const tipo = el('select', { name: 'tipo' })
  for (const [val, lab] of [['porcentaje', 'Porcentaje'], ['precio_fijo', 'Precio fijo'], ['combo', 'Combo']] as const) {
    const o = el('option', { value: val }, [lab])
    if ((edit?.tipo || 'porcentaje') === val) o.setAttribute('selected', '')
    tipo.append(o)
  }
  form.append(el('label', { class: 'campo' }, [el('span', {}, ['Tipo']), tipo]))
  form.append(campo('Valor (porcentaje o precio)', 'valor', 'number', edit ? String(edit.valor) : '10'))
  const hastaValor = edit?.hasta ? new Date(edit.hasta).toISOString().slice(0, 10) : ''
  form.append(campo('Hasta (AAAA-MM-DD, vacío = sin fin)', 'hasta', 'text', hastaValor))
  const cats = el('fieldset', { class: 'card' })
  cats.append(el('legend', {}, ['Categorías']))
  for (const c of Object.values(data.categorias).filter((c) => !c.archivado && c.tipo !== 'enlace')) {
    const input = el('input', { type: 'checkbox', name: 'categorias', value: c.id }) as HTMLInputElement
    input.checked = Boolean(edit?.alcance.categorias?.includes(c.id))
    cats.append(el('label', {}, [input, ` ${c.nombre}`]))
  }
  const prods = el('fieldset', { class: 'card' })
  prods.append(el('legend', {}, ['Productos']))
  for (const p of Object.values(data.catalogo)) {
    const input = el('input', { type: 'checkbox', name: 'productos', value: p.id }) as HTMLInputElement
    input.checked = Boolean(edit?.alcance.productos?.includes(p.id))
    prods.append(el('label', {}, [input, ` ${p.nombre}`]))
  }
  form.append(cats, prods)
  const activa = el('input', { type: 'checkbox', name: 'activa' }) as HTMLInputElement
  activa.checked = edit ? edit.activa : true
  form.append(el('label', {}, [activa, ' Activa']))
  form.append(el('button', { class: 'btn', type: 'submit' }, [edit ? 'Guardar cambios' : 'Guardar promoción']))
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    const fd = new FormData(form)
    const id = edit?.id || 'promo' + Date.now().toString().slice(-6)
    const hasta = String(fd.get('hasta') || '')
    const promo: Promo = {
      id,
      nombre: String(fd.get('nombre') || 'Promoción'),
      nombreVisible: String(fd.get('nombreVisible') || ''),
      tipo: String(fd.get('tipo')) as Promo['tipo'],
      valor: Number(fd.get('valor') || 0),
      desde: edit?.desde ?? null,
      hasta: hasta ? Date.parse(hasta + 'T23:59:00-03:00') : null,
      alcance: {
        productos: fd.getAll('productos').map(String),
        categorias: fd.getAll('categorias').map(String),
      },
      activa: activa.checked,
      prioridad: edit?.prioridad ?? 1,
      archivada: false,
      actualizado: Date.now(),
    }
    await set(ref(db, nodo(`promociones/${id}`)), promo)
    promoEnEdicion = null
    await publicarIndice()
    pintar()
  })
  box.append(form)
  return box
}

function vistaBanners(data: Awaited<ReturnType<typeof leer>>) {
  const box = el('div')
  box.append(el('h1', {}, ['Publicidad']))
  box.append(el('p', {}, ['Franjas, avisos del inicio o listados. La imagen se sube a Cloudinary cuando la cuenta esté lista.']))
  for (const b of Object.values(data.banners)) box.append(el('div', { class: 'card' }, [`${b.titulo || ''} · ${b.ubicacion} · ${b.activa ? 'activa' : 'inactiva'}`, el('div', {}, [b.texto || ''])]))
  const form = el('form', { class: 'card' })
  form.append(campo('Título', 'titulo'))
  form.append(campo('Texto', 'texto'))
  form.append(campo('Link interno o https', 'href', 'text', '/'))
  const ubi = el('select', { name: 'ubicacion' })
  for (const u of ['barra', 'home', 'listado', 'popup']) ubi.append(el('option', { value: u }, [u]))
  form.append(el('label', { class: 'campo' }, [el('span', {}, ['Ubicación']), ubi]))
  form.append(el('button', { class: 'btn', type: 'submit' }, ['Publicar']))
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    const fd = new FormData(form)
    const id = 'b' + Date.now().toString().slice(-6)
    await set(ref(db, nodo(`banners/${id}`)), {
      id,
      titulo: String(fd.get('titulo') || ''),
      texto: String(fd.get('texto') || ''),
      href: String(fd.get('href') || ''),
      ubicacion: String(fd.get('ubicacion') || 'home'),
      activa: true,
      orden: 10,
    })
    await update(ref(db, nodo('config')), { version: Date.now() })
    pintar()
  })
  box.append(form)
  return box
}

/** Cloud name y upload preset sin firmar, guardados en config/cloudinary. */
function formCloudinary(config: Config) {
  const actual = config.cloudinary ?? {}
  const form = el('form', { class: 'card', id: 'cloudinary' })
  const listo = cloudinaryListo()
  form.append(el('h2', {}, ['Fotos y videos (Cloudinary) ', el('span', { class: 'ad-badge ' + (listo ? 'ad-badge--exito' : 'ad-badge--aviso') }, [listo ? 'Listo' : 'Falta configurar'])]))
  form.append(ayuda('Las fotos (logo, portada, productos) y los videos se suben directo a tu cuenta de Cloudinary, sin servidor.'))
  // Precarga lo que realmente se usa para subir: Firebase → variables de entorno → w8tmvcpi / Puntobici.
  const precarga = resolverCloudinary(actual, cloudinaryEntorno)
  form.append(campo('Cloud name', 'cloudName', 'text', precarga.cloudName))
  form.append(campo('Upload preset (sin firmar)', 'uploadPreset', 'text', precarga.uploadPreset))
  form.append(el('small', { class: 'campo-ayuda' }, ['Cómo crearlo: en Cloudinary, Settings → Upload → Upload presets → «Add upload preset», elegí «Signing mode: Unsigned», guardá y copiá su nombre acá.']))
  const err = el('p', { class: 'campo-error', role: 'alert' })
  form.append(err, el('button', { class: 'btn', type: 'submit' }, ['Guardar Cloudinary']))
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    const fd = new FormData(form as HTMLFormElement)
    const cloudName = String(fd.get('cloudName') || '').trim()
    const uploadPreset = String(fd.get('uploadPreset') || '').trim()
    if (!validarCloudName(cloudName)) {
      err.textContent = 'El «Cloud name» tiene solo letras, números, guiones o guiones bajos (lo ves arriba a la izquierda en Cloudinary).'
      return
    }
    if (!validarUploadPreset(uploadPreset)) {
      err.textContent = 'El «Upload preset» tiene solo letras, números, guiones o guiones bajos.'
      return
    }
    err.textContent = ''
    await update(ref(db, nodo('config/cloudinary')), { cloudName, uploadPreset })
    cloudinaryGuardada = { ...(cloudinaryGuardada ?? {}), cloudName, uploadPreset }
    toast('Cloudinary guardado. Ya podés subir fotos y videos.')
    void pintar()
  })
  return form
}

function vistaContenido(data: Awaited<ReturnType<typeof leer>>) {
  const box = el('div')
  box.append(el('h1', {}, ['Datos del negocio']))
  box.append(ayuda('Datos legales, ubicación, horarios, reseñas, medios de pago, taller y cuotas. El logo, los colores y los textos están en «Diseño y marca»; la portada y los avisos, en «Portada y textos».'))
  const n = data.config.negocio
  const h = data.config.horarios
  const pendientes = el('div', { class: 'card' })
  pendientes.append(el('h2', {}, ['Pendiente de confirmar']))
  const ul = el('ul')
  ul.append(el('li', {}, ['Envíos: hoy la tienda muestra solo «Retiro en el local». Más adelante se pueden sumar zonas y tarifas de envío (config → envio → zonas); con zonas cargadas vuelve a aparecer la opción de envío en el checkout.']))
  ul.append(el('li', {}, ['Medios de pago: efectivo y transferencia figuran en la tienda, pendientes de confirmación final. Mercado Pago se conecta desde «Mercado Pago»; mientras no esté conectado, el checkout ofrece reservar por WhatsApp.']))
  ul.append(el('li', {}, ['Políticas: falta cargar razón social y CUIT (abajo). Cambios y devoluciones: 30 días.']))
  ul.append(el('li', {}, [cloudinaryListo() ? 'Fotos y videos: listo, se suben directo a Cloudinary.' : 'Fotos y videos: falta cargar el «Upload preset» de Cloudinary (abajo, en «Fotos y videos»). Mientras tanto se pueden pegar enlaces.']))
  pendientes.append(ul)
  box.append(pendientes)
  box.append(formCloudinary(data.config))
  const form = el('form', { class: 'card' })
  form.append(el('h2', {}, ['Negocio']))
  form.append(campo('Nombre', 'nombre', 'text', n.nombre))
  form.append(campo('Dirección', 'direccion', 'text', n.direccion))
  form.append(campo('WhatsApp (549…)', 'whatsapp', 'text', n.whatsapp || ''))
  form.append(campo('Teléfono', 'telefono', 'text', n.telefono || ''))
  form.append(campo('Email', 'email', 'text', n.email || ''))
  form.append(campo('Instagram (link)', 'ig', 'text', n.redes?.ig || ''))
  form.append(campo('Link de Google Maps', 'mapaUrl', 'text', n.mapaUrl || ''))
  form.append(campo('Mapa embebido (URL con output=embed)', 'mapaEmbed', 'text', n.mapaEmbed || ''))
  form.append(campo('CUIT (pendiente)', 'cuit', 'text', n.cuit || ''))
  form.append(campo('Razón social (pendiente)', 'razonSocial', 'text', n.razonSocial || ''))
  form.append(el('h2', {}, ['Horarios por día']))
  form.append(el('p', {}, ['Formato 09:30. Cada día tiene su horario.']))
  const dias: [string, string, { abre: string; cierra: string }][] = [
    ['lun', 'Lunes', h.dias?.lun ?? h.lun_vie],
    ['mar', 'Martes', h.dias?.mar ?? h.lun_vie],
    ['mie', 'Miércoles', h.dias?.mie ?? h.lun_vie],
    ['jue', 'Jueves', h.dias?.jue ?? h.lun_vie],
    ['vie', 'Viernes', h.dias?.vie ?? h.lun_vie],
    ['sab', 'Sábado', h.dias?.sab ?? h.sab],
    ['dom', 'Domingo', h.dias?.dom ?? h.dom],
  ]
  for (const [k, nombre, f] of dias) {
    form.append(el('div', { class: 'fila-campos' }, [campo(nombre + ' abre', k + 'A', 'text', f.abre), campo(nombre + ' cierra', k + 'C', 'text', f.cierra)]))
  }
  form.append(el('h2', {}, ['Reseñas de Google']))
  form.append(campo('Puntaje (ej: 5)', 'resPuntaje', 'text', data.config.resenas?.puntaje != null ? String(data.config.resenas.puntaje) : ''))
  form.append(campo('Cantidad de reseñas', 'resCantidad', 'number', data.config.resenas?.cantidad != null ? String(data.config.resenas.cantidad) : ''))
  form.append(campo('Link a las reseñas', 'resUrl', 'text', data.config.resenas?.url || ''))
  form.append(el('h2', {}, ['Medios de pago y taller']))
  form.append(campo('Medios de pago (separados por coma)', 'medios', 'text', (data.config.pagos?.medios ?? []).join(', ')))
  const completo = data.config.servicios?.paquetes?.find((p) => p.id === 'completo')
  form.append(campo('Precio del service completo (mano de obra)', 'precioService', 'number', completo?.precioDesde ? String(completo.precioDesde) : ''))
  form.append(el('h2', {}, ['Cuotas en la ficha']))
  form.append(el('p', {}, ['Si lo activás, el producto dice «Hasta N cuotas…» con Mercado Pago. No se calcula el monto de cada cuota. El pago sigue siendo online.']))
  const cuotasOn = el('input', { type: 'checkbox', name: 'cuotasActivo' }) as HTMLInputElement
  cuotasOn.checked = Boolean(data.config.pagos?.cuotas?.activo)
  form.append(el('label', { class: 'campo' }, [cuotasOn, ' Mostrar la línea de cuotas']))
  form.append(campo('Cantidad de cuotas', 'cuotasCantidad', 'number', data.config.pagos?.cuotas?.cantidad ? String(data.config.pagos?.cuotas?.cantidad) : ''))
  const sinInteres = el('input', { type: 'checkbox', name: 'cuotasSin' }) as HTMLInputElement
  sinInteres.checked = Boolean(data.config.pagos?.cuotas?.sinInteres)
  form.append(el('label', { class: 'campo' }, [sinInteres, ' Sin interés']))
  form.append(el('button', { class: 'btn', type: 'submit' }, ['Guardar contenido']))
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    const fd = new FormData(form)
    const cuotasActivas = fd.get('cuotasActivo') === 'on'
    const cuotasN = fd.get('cuotasCantidad') === '' || fd.get('cuotasCantidad') == null ? null : Math.round(Number(fd.get('cuotasCantidad')))
    const errorCuotas = validarCuotas(cuotasActivas, cuotasN)
    if (errorCuotas) {
      form.append(el('p', { role: 'alert' }, [errorCuotas]))
      return
    }
    const hora = (k: string, previa: string) => {
      const v = String(fd.get(k) || '').trim()
      return /^\d{1,2}:\d{2}$/.test(v) ? v.padStart(5, '0') : previa
    }
    const nuevosDias: Record<string, { abre: string; cierra: string }> = {}
    for (const [k, , f] of dias) nuevosDias[k] = { abre: hora(k + 'A', f.abre), cierra: hora(k + 'C', f.cierra) }
    const puntaje = Number(String(fd.get('resPuntaje') || '').replace(',', '.'))
    const cantidad = Math.round(Number(fd.get('resCantidad') || 0))
    const medios = String(fd.get('medios') || '').split(',').map((m) => m.trim()).filter(Boolean)
    const precioService = Math.round(Number(fd.get('precioService') || 0))
    const servicios = data.config.servicios
      ? { ...data.config.servicios, paquetes: (data.config.servicios.paquetes ?? []).map((p) => (p.id === 'completo' ? { ...p, precioDesde: precioService > 0 ? precioService : null } : p)) }
      : undefined
    await update(ref(db, nodo('config')), {
      version: Date.now(),
      negocio: {
        ...n,
        nombre: String(fd.get('nombre')),
        direccion: String(fd.get('direccion')),
        whatsapp: String(fd.get('whatsapp')),
        telefono: String(fd.get('telefono')),
        email: String(fd.get('email')),
        cuit: String(fd.get('cuit')),
        razonSocial: String(fd.get('razonSocial')),
        legalesPendiente: !(String(fd.get('cuit')).trim() && String(fd.get('razonSocial')).trim()),
        mapaUrl: String(fd.get('mapaUrl') || ''),
        mapaEmbed: String(fd.get('mapaEmbed') || ''),
        redes: { ...(n.redes ?? {}), ig: String(fd.get('ig') || '') },
      },
      horarios: {
        lun_vie: nuevosDias.vie,
        sab: nuevosDias.sab,
        dom: nuevosDias.dom,
        dias: nuevosDias,
      },
      resenas: {
        ...(data.config.resenas ?? {}),
        puntaje: puntaje > 0 && puntaje <= 5 ? puntaje : null,
        cantidad: cantidad > 0 ? cantidad : null,
        url: String(fd.get('resUrl') || ''),
      },
      ...(servicios ? { servicios } : {}),
      pagos: {
        ...(data.config.pagos ?? {}),
        medios,
        cuotas: {
          activo: cuotasActivas,
          cantidad: cuotasActivas ? cuotasN : null,
          sinInteres: fd.get('cuotasSin') === 'on',
        },
      },
    })
    pintar()
  })
  box.append(form)
  return box
}


function vistaDiseno(data: Datos) {
  const config = data.config
  const d: Diseno = { ...DISENO_BASE, logoModo: config.logo?.url || config.logo?.publicId ? 'imagen' : 'texto', ...(config.diseno ?? {}) }
  d.marca = { linea1: config.logo?.linea1 || '', acento: config.logo?.acento || '', bajada: config.logo?.bajada || '', ...(config.diseno?.marca ?? {}) }
  if (!d.logo && (config.logo?.url || config.logo?.publicId)) d.logo = { url: config.logo.url, publicId: config.logo.publicId, alt: config.logo.alt }
  let logoNuevo: { archivo?: File; previa?: string } | null = null
  let nombreTienda = config.negocio?.nombre || ''
  const textos: Record<string, string> = { ...(config.textos ?? {}) }
  const box = el('div', { class: 'asistente' })
  box.append(el('h1', {}, ['Diseño y marca']))
  box.append(ayuda('Elegí cómo se ve tu tienda. A la derecha (o abajo en el celular) ves el cambio al instante. Se publica cuando tocás «Guardar cambios».'))
  const previa = el('aside', { class: 'asis-previa', 'aria-label': 'Vista previa' })
  const muestra = Object.values(data.catalogo).find((p) => p.visible !== false && p.fotos?.length) || Object.values(data.catalogo)[0]
  const pintarPrevia = () => {
    vaciar(previa)
    previa.append(el('p', { class: 'pv-rotulo' }, [icono('eye', 16), 'Vista previa de la tienda']))
    const pv = marcoTienda(d)
    if (config.aviso?.activo && config.aviso.texto) pv.append(el('div', { class: 'pv-aviso' }, [config.aviso.texto]))
    pv.append(el('div', { class: 'pv-head' }, [logoPrevia({ ...config, negocio: { ...config.negocio, nombre: nombreTienda } }, d, logoNuevo?.previa), icono('shopping-cart', 20)]))
    const s = config.hero?.[0]
    const hero = el('div', { class: 'pv-hero' })
    const himg = s?.imagen ? urlEntrega({ url: s.imagen.url, publicId: s.imagen.publicId, cloud: config.cloudinary?.cloudName, tamano: 'grande' }) : ''
    if (himg) hero.style.backgroundImage = 'linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.35)),url("' + himg + '")'
    hero.append(el('h3', {}, [s?.titulo || 'Título de la portada']))
    if (s?.subtitulo) hero.append(el('p', {}, [s.subtitulo]))
    hero.append(el('span', { class: 'pv-btn' }, [s?.boton || 'Ver productos']))
    pv.append(hero)
    const sec = el('div', { class: 'pv-sec' })
    sec.append(el('h4', { class: 'pv-titulo' }, [textos.departamentos || 'Departamentos']))
    sec.append(el('p', { class: 'pv-texto' }, ['Así se lee el texto común de la tienda, con su tamaño y tipo de letra.']))
    if (muestra) {
      const f = muestra.fotos?.[0]
      sec.append(tarjetaPrevia(muestra, Object.values(data.promociones), f ? urlEntrega({ url: f.url, publicId: f.publicId, cloud: config.cloudinary?.cloudName, tamano: 'mini' }) : '', config.stock?.umbralBajo ?? 3))
    }
    pv.append(sec)
    previa.append(pv)
    const c = contraste(d.colorTexto || '#1A1A1A', d.colorFondo || '#FFFFFF')
    if (c < 4.5) previa.append(el('p', { class: 'aviso' }, ['Ojo: el texto se lee poco sobre ese fondo. Probá un texto más oscuro o un fondo más claro.']))
  }
  const guardar = el('button', { class: 'btn', type: 'button' }, ['Guardar cambios'])
  const estado = el('p', { class: 'campo-error', role: 'alert' })
  const flujo = pasos(['Logo', 'Colores', 'Letra', 'Textos'], (i, panel) => {
    if (i === 0) {
      panel.append(ayuda('El logo va arriba a la izquierda en todas las páginas de la tienda.'))
      const modos = el('div', { class: 'opciones', role: 'radiogroup', 'aria-label': 'Tipo de logo' })
      for (const [val, txt] of [['texto', 'Usar texto'], ['imagen', 'Usar una imagen']] as const) {
        const r = el('input', { type: 'radio', name: 'logoModo', value: val }) as HTMLInputElement
        r.checked = d.logoModo === val
        r.addEventListener('change', () => {
          d.logoModo = val
          flujo.mostrar(0)
          pintarPrevia()
        })
        modos.append(el('label', { class: 'opcion' }, [r, el('span', {}, [txt])]))
      }
      panel.append(modos)
      if (d.logoModo === 'imagen') {
        const actual = logoNuevo?.previa || (d.logo ? urlEntrega({ url: d.logo.url, publicId: d.logo.publicId, cloud: config.cloudinary?.cloudName, tamano: 'mini' }) : '')
        if (actual) panel.append(el('div', { class: 'logo-actual' }, [el('img', { src: actual, alt: 'Logo actual' })]))
        panel.append(selectorImagen((img) => {
          if (img.url) {
            d.logo = { url: img.url, alt: nombreTienda }
            logoNuevo = null
          } else logoNuevo = img
          flujo.mostrar(0)
          pintarPrevia()
        }))
        panel.append(el('small', { class: 'campo-ayuda' }, ['Sirve cualquier formato de imagen (PNG, JPG, WebP, SVG, AVIF…). Se ajusta solo a la barra, sin deformarse ni cortarse. Ideal: horizontal y con fondo transparente.']))
      } else {
        const m = d.marca!
        for (const [k, lab, ay] of [['linea1', 'Nombre en el logo', 'Ej: «PUNTO»'], ['acento', 'Palabra en color', 'Va pegada y en el color principal. Ej: «BICI»'], ['bajada', 'Bajada chica (opcional)', 'Una línea fina abajo. Ej: «MAR DEL PLATA»']] as const) {
          const inp = entrada(m[k] || '', { maxlength: '30' })
          inp.addEventListener('input', () => {
            m[k] = inp.value
            pintarPrevia()
          })
          panel.append(campoGuiado({ label: lab, ayuda: ay, input: inp }))
        }
      }
    }
    if (i === 1) {
      panel.append(ayuda('Elegí una combinación lista con un toque, o ajustá cada color a mano.'))
      const grid = el('div', { class: 'paletas' })
      for (const pal of PALETAS) {
        const bt = el('button', { type: 'button', class: 'paleta', 'aria-pressed': String(d.paleta === pal.id) }, [
          el('span', { class: 'paleta-muestras', 'aria-hidden': 'true' }, [pal.colorOscuro, pal.colorPrincipal, pal.colorFondo].map((c) => el('i', { style: 'background:' + c }))),
          pal.nombre,
        ])
        bt.addEventListener('click', () => {
          Object.assign(d, { paleta: pal.id, colorPrincipal: pal.colorPrincipal, colorFondo: pal.colorFondo, colorTexto: pal.colorTexto, colorOscuro: pal.colorOscuro })
          flujo.mostrar(1)
          pintarPrevia()
        })
        grid.append(bt)
      }
      panel.append(grid)
      for (const [k, lab, ay] of [
        ['colorPrincipal', 'Color principal', 'Botones «Agregar al carrito», ofertas y detalles.'],
        ['colorOscuro', 'Color de la barra de arriba', 'La cabecera con el logo y la barra de avisos.'],
        ['colorFondo', 'Color de fondo', 'El fondo de las páginas.'],
        ['colorTexto', 'Color del texto', 'Títulos y textos comunes.'],
      ] as const) {
        const inp = el('input', { type: 'color', value: (d[k] as string) || '#000000' }) as HTMLInputElement
        inp.addEventListener('input', () => {
          d[k] = inp.value.toUpperCase()
          d.paleta = 'propia'
          pintarPrevia()
        })
        panel.append(campoGuiado({ label: lab, ayuda: ay, input: el('div', { class: 'color-fila' }, [inp, el('code', {}, [(d[k] as string) || ''])]) }))
      }
    }
    if (i === 2) {
      panel.append(ayuda('Todas son fáciles de leer en el celular. Tocá una y mirá la vista previa.'))
      const grupo = (titulo: string, campo: 'fuente' | 'fuenteTitulos', lista: typeof FUENTES) => {
        const g = el('fieldset', { class: 'opciones' })
        g.append(el('legend', {}, [titulo]))
        for (const f of lista) {
          const r = el('input', { type: 'radio', name: campo, value: f.id }) as HTMLInputElement
          r.checked = d[campo] === f.id
          r.addEventListener('change', () => {
            d[campo] = f.id
            pintarPrevia()
          })
          g.append(el('label', { class: 'opcion' }, [r, el('span', { style: 'font-family:' + f.pila + (f.cursiva ? ';font-style:italic;font-weight:800' : '') }, [f.nombre])]))
        }
        return g
      }
      panel.append(grupo('Letra de los textos', 'fuente', FUENTES.filter((f) => !f.soloTitulos)))
      panel.append(grupo('Letra de los títulos', 'fuenteTitulos', FUENTES))
      const t = el('fieldset', { class: 'opciones opciones--fila' })
      t.append(el('legend', {}, ['Tamaño del texto']))
      for (const [id, info] of Object.entries(TAMANOS)) {
        const r = el('input', { type: 'radio', name: 'tamano', value: id }) as HTMLInputElement
        r.checked = d.tamano === id
        r.addEventListener('change', () => {
          d.tamano = id as Diseno['tamano']
          pintarPrevia()
        })
        t.append(el('label', { class: 'opcion' }, [r, el('span', {}, [info.nombre])]))
      }
      panel.append(t)
    }
    if (i === 3) {
      panel.append(ayuda('El nombre de la tienda y los textos fijos que se ven en botones, títulos y avisos.'))
      const nom = entrada(nombreTienda, { maxlength: '80' })
      nom.addEventListener('input', () => {
        nombreTienda = nom.value
        pintarPrevia()
      })
      panel.append(campoGuiado({ label: 'Nombre de la tienda', ayuda: 'Aparece en la pestaña del navegador, en el pie y cuando compartís el link.', input: nom }))
      const buscar = entrada('', { type: 'search', placeholder: 'Buscar un texto…', 'aria-label': 'Buscar un texto' })
      panel.append(el('div', { class: 'campo buscador' }, [buscar]))
      const lista = el('div', { class: 'textos-lista' })
      for (const k of Object.keys(textos).sort()) {
        const inp = entrada(textos[k], { maxlength: '2000' })
        inp.addEventListener('input', () => {
          textos[k] = inp.value
          if (k === 'departamentos') pintarPrevia()
        })
        const lab = campoGuiado({ label: k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()), input: inp })
        lab.dataset.buscar = (k + ' ' + textos[k]).toLowerCase()
        lista.append(lab)
      }
      buscar.addEventListener('input', () => {
        const q = buscar.value.trim().toLowerCase()
        lista.querySelectorAll<HTMLElement>('.campo').forEach((c) => (c.hidden = Boolean(q) && !(c.dataset.buscar || '').includes(q)))
      })
      panel.append(lista)
    }
    panel.append(estado)
  }, guardar)
  const volver = el('button', { class: 'btn sec', type: 'button' }, ['Volver al diseño original'])
  volver.addEventListener('click', async () => {
    const ok = await modal({ titulo: '¿Volver al diseño original?', cuerpo: 'Vuelven los colores rojo y negro, la letra y el tamaño de siempre. El logo y los textos no cambian.', confirmar: 'Volver al original' })
    if (!ok) return
    Object.assign(d, DISENO_BASE, { paleta: 'punto-bici' })
    flujo.mostrar(flujo.actual())
    pintarPrevia()
  })
  guardar.addEventListener('click', async () => {
    if (!nombreTienda.trim()) {
      flujo.mostrar(3)
      estado.textContent = 'La tienda necesita un nombre.'
      return
    }
    guardar.disabled = true
    guardar.setAttribute('aria-busy', 'true')
    guardar.textContent = 'Guardando…'
    try {
      if (d.logoModo === 'imagen' && logoNuevo?.archivo) {
        const subida = await subirCloudinary(logoNuevo.archivo, 'image', { carpeta: 'punto-bici/marca', comprimir: false })
        d.logo = { publicId: subida.publicId, url: subida.url, alt: nombreTienda }
        logoNuevo = null
      }
      const limpio = JSON.parse(JSON.stringify({ ...d, actualizado: Date.now() })) as Diseno
      await update(ref(db, nodo('config')), { diseno: limpio, textos, 'negocio/nombre': nombreTienda.trim(), version: Date.now() })
      toast('Diseño guardado. Ya se ve en la tienda.')
      void pintar()
    } catch (err) {
      estado.textContent = err instanceof Error ? err.message : 'No pudimos guardar. Probá de nuevo.'
      guardar.disabled = false
      guardar.removeAttribute('aria-busy')
      guardar.textContent = 'Guardar cambios'
    }
  })
  flujo.nav.append(volver)
  const cuerpo = el('div', { class: 'asis-cuerpo' })
  cuerpo.append(el('div', { class: 'card asis-panel' }, [flujo.ol, flujo.panel, flujo.nav]), previa)
  box.append(cuerpo)
  flujo.mostrar(0)
  pintarPrevia()
  return box
}

function vistaPortada(data: Datos) {
  const config = data.config
  const s0: HeroSlide = { id: 'h1', titulo: '', activo: true, ...(config.hero?.[0] ?? {}) }
  const atajos: Atajo[] = (config.atajos ?? []).slice(0, 3).map((a) => ({ ...a }))
  while (atajos.length < 3) atajos.push({ id: 'a' + (atajos.length + 1), titulo: '', href: '/productos' })
  const v = {
    avisoActivo: config.aviso?.activo !== false && Boolean(config.aviso?.texto),
    avisoTexto: config.aviso?.texto || '',
    notaEnvio: config.envio?.nota || '',
    gratisDesde: config.envio?.gratisDesde ? String(config.envio.gratisDesde) : '',
    whatsapp: config.negocio?.whatsapp || '',
    telefono: config.negocio?.telefono || '',
    direccion: config.negocio?.direccion || '',
  }
  let heroNueva: { archivo?: File; previa?: string } | null = null
  const box = el('div', { class: 'asistente' })
  box.append(el('h1', {}, ['Portada, avisos y textos']))
  box.append(ayuda('Lo primero que ve quien entra a la tienda. Cuando tocás un campo, en la vista previa se marca qué parte cambia.'))
  const previa = el('aside', { class: 'asis-previa', 'aria-label': 'Vista previa' })
  let zonaOn = ''
  const pintarPrevia = () => {
    vaciar(previa)
    previa.append(el('p', { class: 'pv-rotulo' }, [icono('eye', 16), 'Así queda la página de inicio']))
    const pv = marcoTienda(config.diseno)
    const zona = (id: string, nombre: string, kids: (Node | string)[], clase = '') => {
      const z = el('div', { class: 'pv-zona ' + clase + (zonaOn === id ? ' on' : ''), 'data-nombre': nombre }, kids)
      return z
    }
    pv.append(zona('barra', 'Barra de avisos', [v.avisoActivo && v.avisoTexto ? v.avisoTexto : '(barra de avisos apagada)'], 'pv-aviso' + (v.avisoActivo ? '' : ' pv-apagado')))
    pv.append(el('div', { class: 'pv-head' }, [logoPrevia(config, config.diseno), icono('shopping-cart', 20)]))
    const h = zona('hero', 'Portada', [], 'pv-hero')
    const himg = heroNueva?.previa || (s0.imagen ? urlEntrega({ url: s0.imagen.url, publicId: s0.imagen.publicId, cloud: config.cloudinary?.cloudName, tamano: 'grande' }) : '')
    if (himg) h.style.backgroundImage = 'linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.35)),url("' + himg + '")'
    h.append(el('h3', {}, [s0.titulo || 'Título de la portada']))
    if (s0.subtitulo) h.append(el('p', {}, [s0.subtitulo]))
    if (s0.boton) h.append(el('span', { class: 'pv-btn' }, [s0.boton]))
    pv.append(h)
    pv.append(zona('atajos', 'Atajos', atajos.filter((a) => a.titulo).map((a) => el('div', { class: 'pv-atajo' }, [el('strong', {}, [a.titulo]), a.texto ? el('small', {}, [a.texto]) : ''])), 'pv-atajos'))
    pv.append(zona('envios', 'Envíos', [el('strong', {}, ['Envíos']), el('small', {}, [v.notaEnvio || 'Sin nota de envíos']), v.gratisDesde ? el('small', {}, ['Gratis desde ' + formato$(Number(v.gratisDesde))]) : ''], 'pv-sec pv-info'))
    pv.append(zona('contacto', 'Contacto', [el('strong', {}, ['Contacto']), el('small', {}, [v.direccion || 'Dirección']), el('small', {}, [v.whatsapp ? 'WhatsApp ' + v.whatsapp : 'Sin WhatsApp']), v.telefono ? el('small', {}, ['Tel. ' + v.telefono]) : ''], 'pv-sec pv-info pv-pie'))
    previa.append(pv)
    const on = pv.querySelector('.pv-zona.on')
    if (on && matchMedia('(min-width:1024px)').matches) on.scrollIntoView({ block: 'nearest' })
  }
  const marcar = (lab: HTMLElement, zona: string) => {
    lab.addEventListener('focusin', () => {
      zonaOn = zona
      pintarPrevia()
    })
    return lab
  }
  const texto = (valor: string, alCambiar: (s: string) => void, attrs: Record<string, string> = {}) => {
    const i = entrada(valor, attrs)
    i.addEventListener('input', () => {
      alCambiar(i.value)
      pintarPrevia()
    })
    return i
  }
  const guardar = el('button', { class: 'btn', type: 'button' }, ['Guardar cambios'])
  const estado = el('p', { class: 'campo-error', role: 'alert' })
  const flujo = pasos(['Barra de avisos', 'Portada', 'Atajos', 'Envíos', 'Contacto'], (i, panel) => {
    if (i === 0) {
      panel.append(ayuda('La franja finita arriba de todo. Sirve para avisos cortos: «Envíos gratis en MdP», «Cerrado el feriado».'))
      const on = el('input', { type: 'checkbox' }) as HTMLInputElement
      on.checked = v.avisoActivo
      on.addEventListener('change', () => {
        v.avisoActivo = on.checked
        zonaOn = 'barra'
        pintarPrevia()
      })
      panel.append(marcar(el('label', { class: 'interruptor' }, [on, el('span', {}, ['Mostrar la barra de avisos'])]), 'barra'))
      panel.append(marcar(campoGuiado({ label: 'Texto del aviso', input: texto(v.avisoTexto, (s) => (v.avisoTexto = s), { maxlength: '140' }) }), 'barra'))
    }
    if (i === 1) {
      panel.append(ayuda('El cartel grande de la página de inicio: imagen, título, frase y botón.'))
      const imgActual = heroNueva?.previa || (s0.imagen ? urlEntrega({ url: s0.imagen.url, publicId: s0.imagen.publicId, cloud: config.cloudinary?.cloudName, tamano: 'mini' }) : '')
      const zonaImg = marcar(el('div', { class: 'campo', tabindex: '-1' }, [el('span', {}, ['Imagen de portada'])]), 'hero')
      if (imgActual) zonaImg.append(el('div', { class: 'logo-actual' }, [el('img', { src: imgActual, alt: '' })]))
      zonaImg.append(selectorImagen((img) => {
        if (img.url) {
          s0.imagen = { url: img.url, alt: s0.titulo }
          heroNueva = null
        } else heroNueva = img
        zonaOn = 'hero'
        flujo.mostrar(1)
        pintarPrevia()
      }))
      zonaImg.append(el('small', { class: 'campo-ayuda' }, ['Mejor una foto horizontal. Le ponemos un velo oscuro para que el texto se lea.']))
      panel.append(zonaImg)
      panel.append(marcar(campoGuiado({ label: 'Título', ayuda: 'Corto y en mayúsculas queda mejor. Ej: «TODO PARA TU BICI».', input: texto(s0.titulo, (s) => (s0.titulo = s), { maxlength: '60' }) }), 'hero'))
      panel.append(marcar(campoGuiado({ label: 'Frase de abajo', input: texto(s0.subtitulo || '', (s) => (s0.subtitulo = s), { maxlength: '140' }) }), 'hero'))
      panel.append(el('div', { class: 'fila-campos' }, [
        marcar(campoGuiado({ label: 'Texto del botón', input: texto(s0.boton || '', (s) => (s0.boton = s), { maxlength: '30' }) }), 'hero'),
        marcar(campoGuiado({ label: 'A dónde lleva', ayuda: 'Ej: /productos, /ofertas o /servicios', input: texto(s0.botonHref || '/productos', (s) => (s0.botonHref = s)) }), 'hero'),
      ]))
    }
    if (i === 2) {
      panel.append(ayuda('Tres accesos rápidos debajo de la portada. Ej: «Service» → /servicios.'))
      atajos.forEach((a, idx) => {
        const g = el('fieldset', { class: 'grupo' }, [el('legend', {}, ['Atajo ' + (idx + 1)])])
        g.append(marcar(campoGuiado({ label: 'Título', input: texto(a.titulo, (s) => (a.titulo = s), { maxlength: '40' }) }), 'atajos'))
        g.append(marcar(campoGuiado({ label: 'Texto chico', input: texto(a.texto || '', (s) => (a.texto = s), { maxlength: '80' }) }), 'atajos'))
        g.append(marcar(campoGuiado({ label: 'A dónde lleva', input: texto(a.href, (s) => (a.href = s)) }), 'atajos'))
        panel.append(g)
      })
    }
    if (i === 3) {
      panel.append(ayuda('Se lee en el carrito y en la ficha de cada producto, donde dice cómo llega la compra.'))
      panel.append(marcar(campoGuiado({ label: 'Nota de envíos', input: texto(v.notaEnvio, (s) => (v.notaEnvio = s), { maxlength: '200' }) }), 'envios'))
      panel.append(marcar(campoGuiado({ label: 'Envío gratis desde ($, opcional)', input: texto(v.gratisDesde, (s) => (v.gratisDesde = s.replace(/\D/g, '')), { inputmode: 'numeric' }) }), 'envios'))
    }
    if (i === 4) {
      panel.append(ayuda('Va en el pie de la tienda y en el botón verde de WhatsApp.'))
      panel.append(marcar(campoGuiado({ label: 'WhatsApp', ayuda: 'Con código de país, sin espacios. Ej: 5492231234567', input: texto(v.whatsapp, (s) => (v.whatsapp = s), { inputmode: 'tel', maxlength: '20' }) }), 'contacto'))
      panel.append(marcar(campoGuiado({ label: 'Teléfono', input: texto(v.telefono, (s) => (v.telefono = s), { inputmode: 'tel' }) }), 'contacto'))
      panel.append(marcar(campoGuiado({ label: 'Dirección del local', input: texto(v.direccion, (s) => (v.direccion = s)) }), 'contacto'))
    }
    panel.append(estado)
  }, guardar)
  guardar.addEventListener('click', async () => {
    guardar.disabled = true
    guardar.setAttribute('aria-busy', 'true')
    guardar.textContent = 'Guardando…'
    try {
      if (heroNueva?.archivo) {
        const subida = await subirCloudinary(heroNueva.archivo, 'image', { carpeta: 'punto-bici/portada' })
        s0.imagen = { publicId: subida.publicId, url: subida.url, alt: s0.titulo }
        heroNueva = null
      }
      const hero = [...(config.hero ?? [])]
      hero[0] = s0
      const nuevosAtajos = [...atajos.filter((a) => a.titulo.trim()), ...(config.atajos ?? []).slice(3)]
      await update(ref(db, nodo('config')), JSON.parse(JSON.stringify({
        aviso: { activo: v.avisoActivo, texto: v.avisoTexto },
        hero,
        atajos: nuevosAtajos,
        'envio/nota': v.notaEnvio,
        'envio/gratisDesde': v.gratisDesde ? Number(v.gratisDesde) : null,
        'negocio/whatsapp': v.whatsapp.replace(/\D/g, ''),
        'negocio/telefono': v.telefono,
        'negocio/direccion': v.direccion,
        version: Date.now(),
      })))
      toast('Portada guardada. Ya se ve en la tienda.')
      void pintar()
    } catch (err) {
      estado.textContent = err instanceof Error ? err.message : 'No pudimos guardar. Probá de nuevo.'
      guardar.disabled = false
      guardar.removeAttribute('aria-busy')
      guardar.textContent = 'Guardar cambios'
    }
  })
  const cuerpo = el('div', { class: 'asis-cuerpo' })
  cuerpo.append(el('div', { class: 'card asis-panel' }, [flujo.ol, flujo.panel, flujo.nav]), previa)
  box.append(cuerpo)
  flujo.mostrar(0)
  pintarPrevia()
  return box
}

function productosPedido(items?: { nombre: string; cantidad: number; precio?: number }[]) {
  const ul = el('ul', { style: 'margin:0;padding-left:1.1em' })
  const pesos = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })
  for (const it of items ?? []) ul.append(el('li', {}, [it.nombre + ' × ' + it.cantidad + (it.precio ? ' · ' + pesos.format(it.precio) : '')]))
  return ul
}

function vistaPedidos(data: Awaited<ReturnType<typeof leer>>) {
  const box = el('div')
  box.append(el('h1', {}, ['Pedidos']))
  const table = el('table', { class: 'tabla-tarjetas' })
  table.append(el('caption', { class: 'sr' }, ['Pedidos']))
  const head = el('thead')
  head.append(el('tr', {}, [el('th', { scope: 'col' }, ['N°']), el('th', { scope: 'col' }, ['Fecha']), el('th', { scope: 'col' }, ['Cliente']), el('th', { scope: 'col' }, ['Productos']), el('th', { scope: 'col' }, ['Estado']), el('th', { scope: 'col' }, ['Total']), el('th', { scope: 'col' }, ['Acción'])]))
  table.append(head)
  const body = el('tbody')
  for (const p of Object.values(data.pedidos).sort((a, b) => (b.creado || 0) - (a.creado || 0))) {
    const tr = el('tr')
    const acc = el('div', { class: 'fila' })
    for (const est of accionesPanel(p.estado)) {
      const b = el('button', { class: est === 'cancelado' || est === 'reembolsado' ? 'btn sec' : 'btn', type: 'button' }, [etiquetaPedido(est)])
      b.addEventListener('click', async () => {
        if (est === 'cancelado' || est === 'reembolsado') {
          const ok = await modal({
            titulo: est === 'cancelado' ? `¿Cancelar el pedido ${p.id}?` : `¿Marcar ${p.id} como reembolsado?`,
            cuerpo: est === 'cancelado'
              ? 'El pedido pasa a “Cancelado”. Si ya se había descontado el stock, se devuelve solo. Esto no devuelve la plata: hacelo desde tu cuenta de Mercado Pago.'
              : 'Solo marca el pedido y devuelve el stock. No mueve plata: primero devolvé el pago desde Mercado Pago.',
            confirmar: est === 'cancelado' ? 'Cancelar pedido' : 'Marcar reembolsado',
            peligro: true,
          })
          if (!ok) return
        }
        const token = await user?.getIdToken()
        const res = await fetch(apiUrl('/api/admin-accion'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ accion: 'pedido', id: p.id, estado: est }),
        })
        if (res.status === 409) toast('El pedido ya cambió de estado. Actualizamos la lista.')
        else if (res.ok && est === 'preparando') toast(`Pedido ${p.id}: ahora está en preparación.`)
        pintar()
      })
      acc.append(b)
    }
    const cuando = p.creado ? new Date(p.creado).toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''
    const total = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(p.total || 0)
    tr.append(el('th', { scope: 'row', 'data-etiqueta': 'N°' }, [p.id]), el('td', { 'data-etiqueta': 'Fecha' }, [cuando]), el('td', { 'data-etiqueta': 'Cliente' }, [p.cliente?.nombre || '']), el('td', { 'data-etiqueta': 'Productos' }, [productosPedido(p.items)]), el('td', { 'data-etiqueta': 'Estado' }, [el('span', { class: 'ad-badge ad-badge--' + (['entregado', 'listo'].includes(p.estado) ? 'exito' : ['cancelado', 'reembolsado', 'rechazado'].includes(p.estado) ? 'neutro' : p.estado === 'pendiente' ? 'aviso' : 'info') }, [etiquetaPedido(p.estado)])]), el('td', { 'data-etiqueta': 'Total' }, [total]), el('td', { 'data-etiqueta': 'Acción' }, [acc]))
    body.append(tr)
  }
  table.append(body)
  if (!Object.keys(data.pedidos).length) box.append(el('p', {}, ['No hay pedidos todavía.']))
  box.append(table)
  return box
}

function vistaTurnos(data: Awaited<ReturnType<typeof leer>>) {
  const box = el('div')
  box.append(el('h1', {}, ['Turnos de service']))
  if (!Object.keys(data.turnos).length) box.append(el('p', {}, ['No hay turnos nuevos. Cuando alguien pida uno desde la tienda, aparece acá.']))
  else box.append(listaTurnos(data.turnos, async (id, estado, extra) => {
    const token = await user?.getIdToken()
    const res = await fetch(apiUrl('/api/admin-accion'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ accion: 'turno', id, estado, ...extra }),
    })
    const r = (await res.json().catch(() => ({}))) as { email?: boolean; push?: boolean }
    if (!res.ok) toast('No pudimos actualizar el turno.')
    else if (estado === 'aprobado') toast(`Turno ${id} aprobado. Email: ${r.email ? 'enviado' : 'no enviado'} · Aviso al navegador: ${r.push ? 'enviado' : 'no'}.`)
    else if (estado === 'reprogramar') toast(`Turno ${id} reprogramado. Email: ${r.email ? 'enviado' : 'no enviado'} · Aviso al navegador: ${r.push ? 'enviado' : 'no'}.`)
    else if (estado === 'rechazado') toast(`Turno ${id} rechazado. Email: ${r.email ? 'enviado' : 'no enviado'}.`)
    else toast(`Turno ${id}: marcado como ${estado}.`)
    pintar()
  }))
  box.append(el('h2', {}, ['Avisos de stock']))
  if (!Object.keys(data.avisos).length) box.append(el('p', {}, ['Nadie pidió que le avisemos todavía.']))
  for (const a of Object.values(data.avisos)) box.append(el('div', {}, [`${a.productoId} · ${a.contacto}`]))
  box.append(el('h2', {}, ['Arrepentimientos']))
  box.append(el('p', { class: 'aviso' }, ['Por ahora el estado se gestiona fuera del panel.']))
  if (!Object.keys(data.arrepentimientos).length) box.append(el('p', {}, ['No hay arrepentimientos. Si un cliente usa el botón de arrepentimiento, lo ves acá.']))
  for (const a of Object.values(data.arrepentimientos)) box.append(el('div', {}, [`${a.codigo} · ${a.pedido} · ${a.email}`]))
  return box
}

/* ───────── Animaciones de la portada (config/animaciones) ───────── */

type SeccionAnim = 'heroVideo' | 'galeriaHorizontal' | 'tarjetasApiladas' | 'carritoElastico'

function vistaAnimaciones(data: Datos) {
  let cfg: AnimacionesConfig = normalizarAnimaciones(data.config.animaciones)
  const subiendo = new Set<string>()
  const box = el('div', { class: 'asistente anim-panel' })
  box.append(el('h1', {}, ['Animaciones']))
  box.append(ayuda('Los efectos de la página de inicio: la portada con video, la galería que se desliza de costado, las tarjetas que se apilan al bajar y el carrito con rebote. Prendé o apagá cada una y cambiá fotos, textos y orden. Nada se publica hasta que tocás «Guardar cambios».'))
  if (!data.config.animaciones) box.append(el('p', { class: 'ad-ayuda' }, [el('span', { class: 'ad-badge ad-badge--info' }, ['Valores sugeridos']), ' Todavía no guardaste nada: la tienda ya muestra estos textos de ejemplo. Cambialos y guardá.']))
  const cuerpo = el('div', { class: 'anim-secciones' })
  box.append(cuerpo)

  const estado = el('p', { class: 'campo-error', role: 'alert' })
  const guardar = el('button', { class: 'btn', type: 'button' }, ['Guardar cambios'])
  const restablecer = el('button', { class: 'btn sec', type: 'button' }, ['Restablecer valores sugeridos'])
  const barra = el('div', { class: 'anim-acciones' }, [guardar])
  const pie = el('div', { class: 'anim-pie' }, [restablecer, el('small', { class: 'campo-ayuda' }, ['Vuelve a los textos y tarjetas de ejemplo de Punto Bici. No se publica hasta que guardes.'])])

  const boton = (txt: string, ico: string, accion: () => void, deshabilitado = false) => {
    const b = el('button', { class: 'btn sec', type: 'button', 'aria-label': txt, title: txt }, [icono(ico, 16)])
    if (deshabilitado) b.setAttribute('disabled', 'true')
    b.addEventListener('click', accion)
    return b
  }
  const textoCampo = (label: string, valor: string, max: number, alCambiar: (v: string) => void, opts: { ayuda?: string; area?: boolean; placeholder?: string } = {}) => {
    const input = opts.area ? (el('textarea', { maxlength: String(max), rows: '3' }) as HTMLTextAreaElement) : entrada(valor, { maxlength: String(max) })
    input.value = valor
    if (opts.placeholder) input.setAttribute('placeholder', opts.placeholder)
    input.addEventListener('input', () => alCambiar(input.value))
    return campoGuiado({ label, ayuda: opts.ayuda, input })
  }
  const linkCampo = (label: string, valor: string, alCambiar: (v: string) => void, ayudaTxt = 'Ej: /productos, /ofertas, /categoria/repuestos o un enlace https://') => {
    const input = entrada(valor, { maxlength: String(LIMITES.href), inputmode: 'url' })
    const lab = campoGuiado({ label, ayuda: ayudaTxt, input })
    input.addEventListener('input', () => {
      alCambiar(input.value.trim())
      lab.classList.toggle('campo-invalido', Boolean(input.value.trim()) && !hrefSeguro(input.value))
    })
    return lab
  }
  const interruptor = (seccion: SeccionAnim, texto: string) => {
    const on = el('input', { type: 'checkbox' }) as HTMLInputElement
    on.checked = cfg[seccion].activo
    on.addEventListener('change', () => {
      cfg = alternarSeccion(cfg, seccion, on.checked)
      dibujar()
    })
    return el('label', { class: 'interruptor' }, [on, el('span', {}, [texto, el('small', {}, [on.checked ? ' · Prendida' : ' · Apagada'])])])
  }
  const tarjeta = (seccion: SeccionAnim, titulo: string, descripcion: string, ico: string) => {
    const c = el('section', { class: 'card anim-seccion' + (cfg[seccion].activo ? '' : ' anim-apagada'), 'aria-labelledby': 'anim-' + seccion })
    c.append(el('div', { class: 'anim-cab' }, [icono(ico, 22), el('div', {}, [el('h2', { id: 'anim-' + seccion }, [titulo]), el('p', { class: 'ad-ayuda' }, [descripcion])])]))
    c.append(interruptor(seccion, 'Mostrar en la tienda'))
    return c
  }
  /** Sube a Cloudinary con el preset ya configurado (sin pedir nada) y devuelve la URL https. */
  const subir = async (clave: string, archivo: File, tipo: 'image' | 'video', alListo: (url: string) => void) => {
    subiendo.add(clave)
    dibujar()
    try {
      const r = await subirCloudinary(archivo, tipo, { carpeta: 'punto-bici/animaciones' })
      alListo(r.url)
      toast(tipo === 'video' ? 'Video subido. Guardá los cambios para publicarlo.' : 'Foto subida. Guardá los cambios para publicarla.')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'No pudimos subir el archivo. Probá de nuevo.')
    } finally {
      subiendo.delete(clave)
      dibujar()
    }
  }
  const cargando = (clave: string) => (subiendo.has(clave) ? el('p', { class: 'ad-ayuda anim-subiendo', role: 'status' }, [icono('loader-circle', 16), 'Subiendo…']) : null)

  const dibujarHero = () => {
    const h = cfg.heroVideo
    const c = tarjeta('heroVideo', 'Portada con video', 'Video a pantalla completa con titular grande, puntos clave y botones redondos (chips). Sin video, se ve la foto del local con efecto de cine.', 'play')
    const g = el('div', { class: 'anim-campos' })
    // Video
    const zonaV = el('div', { class: 'campo' }, [el('span', {}, ['Video de fondo (opcional)'])])
    if (h.videoUrl) {
      zonaV.append(el('div', { class: 'foto-item anim-media' }, [
        el('video', { src: urlEntregaVideo({ url: h.videoUrl }, 480), muted: 'true', playsinline: 'true', preload: 'metadata', controls: 'true', class: 'video-previa' }),
        el('div', { class: 'fila' }, [(() => { const q = el('button', { class: 'btn sec', type: 'button' }, ['Quitar video']); q.addEventListener('click', () => { cfg.heroVideo.videoUrl = ''; dibujar() }); return q })()]),
      ]))
    }
    const cv = cargando('hero-video')
    if (cv) zonaV.append(cv)
    else zonaV.append(selectorVideo((v) => {
      if (v.archivo) void subir('hero-video', v.archivo, 'video', (url) => (cfg.heroVideo.videoUrl = url))
      else if (v.url) {
        cfg.heroVideo.videoUrl = v.url
        dibujar()
      }
    }))
    zonaV.append(el('small', { class: 'campo-ayuda' }, ['Ideal: un clip horizontal de 10 a 20 segundos, sin sonido (se reproduce mudo y en loop). Se sube directo desde tu galería.']))
    g.append(zonaV)
    // Poster
    const zonaP = el('div', { class: 'campo' }, [el('span', {}, ['Foto de portada (se ve mientras carga el video o si no hay video)'])])
    if (h.posterUrl) {
      zonaP.append(el('div', { class: 'foto-item anim-media' }, [
        el('img', { src: urlEntrega({ url: h.posterUrl, tamano: 'mini' }) || h.posterUrl, alt: 'Foto de portada' }),
        el('div', { class: 'fila' }, [(() => { const q = el('button', { class: 'btn sec', type: 'button' }, ['Quitar foto']); q.addEventListener('click', () => { cfg.heroVideo.posterUrl = ''; dibujar() }); return q })()]),
      ]))
    } else zonaP.append(el('small', { class: 'campo-ayuda' }, ['Sin foto elegida: se usa la foto de «Portada y textos» (o la del local).']))
    const cp = cargando('hero-poster')
    if (cp) zonaP.append(cp)
    else zonaP.append(selectorImagen((img) => {
      if (img.archivo) void subir('hero-poster', img.archivo, 'image', (url) => (cfg.heroVideo.posterUrl = url))
      else if (img.url) {
        cfg.heroVideo.posterUrl = img.url
        dibujar()
      }
    }))
    g.append(zonaP)
    g.append(textoCampo('Titular', h.titular || '', LIMITES.titular, (v) => (cfg.heroVideo.titular = v), { ayuda: 'Corto y con fuerza. Ej: «Tu bici, lista para rodar».' }))
    g.append(textoCampo('Subtítulo', h.subtitulo || '', LIMITES.subtitulo, (v) => (cfg.heroVideo.subtitulo = v), { area: true }))
    g.append(el('div', { class: 'fila-campos' }, [
      textoCampo('Texto del botón', h.botonTexto || '', LIMITES.boton, (v) => (cfg.heroVideo.botonTexto = v)),
      linkCampo('A dónde lleva el botón', h.botonHref || '', (v) => (cfg.heroVideo.botonHref = v)),
    ]))
    // Puntos clave
    const fsP = el('fieldset', { class: 'grupo' }, [el('legend', {}, ['Puntos clave (abajo de la portada)'])])
    const puntos = h.puntosClave ?? []
    if (!puntos.length) fsP.append(el('p', { class: 'estado-vacio' }, ['Sin puntos clave.']))
    puntos.forEach((p, i) => {
      const input = entrada(p, { maxlength: String(LIMITES.punto), 'aria-label': 'Punto clave ' + (i + 1) })
      input.addEventListener('input', () => (puntos[i] = input.value))
      fsP.append(el('div', { class: 'fila anim-fila' }, [
        input,
        boton('Subir', 'chevron-up', () => { cfg.heroVideo.puntosClave = mover(puntos, i, i - 1); dibujar() }, i === 0),
        boton('Bajar', 'chevron-down', () => { cfg.heroVideo.puntosClave = mover(puntos, i, i + 1); dibujar() }, i === puntos.length - 1),
        boton('Eliminar', 'trash-2', () => { cfg.heroVideo.puntosClave = quitar(puntos, i); dibujar() }),
      ]))
    })
    if (puntos.length < LIMITES.puntos) {
      const mas = el('button', { class: 'btn sec', type: 'button' }, [icono('plus', 16), 'Agregar punto clave'])
      mas.addEventListener('click', () => { cfg.heroVideo.puntosClave = [...puntos, '']; dibujar() })
      fsP.append(mas)
    }
    fsP.append(el('small', { class: 'campo-ayuda' }, ['Ej: «5,0★ en Google · 181 reseñas», «Service completo $39.000», «Neuquén 2176 · Mar del Plata».']))
    g.append(fsP)
    // Chips
    const fsC = el('fieldset', { class: 'grupo' }, [el('legend', {}, ['Chips (botones redondos que llevan a una sección)'])])
    const chips = h.chips ?? []
    if (!chips.length) fsC.append(el('p', { class: 'estado-vacio' }, ['Sin chips.']))
    chips.forEach((ch, i) => {
      const et = entrada(ch.etiqueta, { maxlength: String(LIMITES.chip), 'aria-label': 'Texto del chip ' + (i + 1), placeholder: 'Repuestos' })
      et.addEventListener('input', () => (ch.etiqueta = et.value))
      const hr = entrada(ch.href, { maxlength: String(LIMITES.href), 'aria-label': 'A dónde lleva el chip ' + (i + 1), placeholder: '/categoria/repuestos', inputmode: 'url' })
      hr.addEventListener('input', () => (ch.href = hr.value.trim()))
      fsC.append(el('div', { class: 'fila anim-fila' }, [
        et, hr,
        boton('Mover a la izquierda', 'chevron-left', () => { cfg.heroVideo.chips = mover(chips, i, i - 1); dibujar() }, i === 0),
        boton('Mover a la derecha', 'chevron-right', () => { cfg.heroVideo.chips = mover(chips, i, i + 1); dibujar() }, i === chips.length - 1),
        boton('Eliminar', 'trash-2', () => { cfg.heroVideo.chips = quitar(chips, i); dibujar() }),
      ]))
    })
    if (chips.length < LIMITES.chips) {
      const mas = el('button', { class: 'btn sec', type: 'button' }, [icono('plus', 16), 'Agregar chip'])
      mas.addEventListener('click', () => { cfg.heroVideo.chips = [...chips, { etiqueta: '', href: '/' }]; dibujar() })
      fsC.append(mas)
    }
    g.append(fsC)
    c.append(g)
    return c
  }

  const dibujarGaleria = () => {
    const gcfg = cfg.galeriaHorizontal
    const c = tarjeta('galeriaHorizontal', 'Galería horizontal', 'Una franja oscura con fotos grandes que se desliza de costado mientras bajás. En el celu también se puede deslizar con el dedo.', 'layout-grid')
    const g = el('div', { class: 'anim-campos' })
    g.append(textoCampo('Título', gcfg.titulo || '', LIMITES.titular, (v) => (cfg.galeriaHorizontal.titulo = v)))
    g.append(textoCampo('Subtítulo', gcfg.subtitulo || '', LIMITES.subtitulo, (v) => (cfg.galeriaHorizontal.subtitulo = v)))
    const items = gcfg.items ?? []
    const listaG = el('div', { class: 'fotos-lista anim-lista' })
    if (!items.length) listaG.append(el('p', { class: 'estado-vacio' }, ['Sin fotos propias: la tienda muestra automáticamente la foto del local y los productos destacados. Subí fotos para elegir vos qué se ve.']))
    items.forEach((it, i) => {
      const item = el('div', { class: 'foto-item' })
      item.append(el('img', { src: urlEntrega({ url: it.imagenUrl, tamano: 'mini' }) || it.imagenUrl, alt: it.titulo || 'Foto ' + (i + 1) }))
      item.append(el('span', { class: 'ad-badge foto-num' }, [String(i + 1)]))
      const ti = entrada(it.titulo, { maxlength: String(LIMITES.tituloItem), 'aria-label': 'Título de la foto ' + (i + 1), placeholder: 'Título' })
      ti.addEventListener('input', () => (it.titulo = ti.value))
      const su = entrada(it.subtitulo || '', { maxlength: String(LIMITES.subtituloItem), 'aria-label': 'Bajada de la foto ' + (i + 1), placeholder: 'Bajada (opcional)' })
      su.addEventListener('input', () => (it.subtitulo = su.value))
      const hr = entrada(it.href || '', { maxlength: String(LIMITES.href), 'aria-label': 'Link de la foto ' + (i + 1), placeholder: 'Link: /productos (opcional)', inputmode: 'url' })
      hr.addEventListener('input', () => (it.href = hr.value.trim()))
      item.append(ti, su, hr)
      item.append(el('div', { class: 'fila' }, [
        boton('Mover a la izquierda', 'chevron-left', () => { cfg.galeriaHorizontal.items = mover(items, i, i - 1); dibujar() }, i === 0),
        boton('Mover a la derecha', 'chevron-right', () => { cfg.galeriaHorizontal.items = mover(items, i, i + 1); dibujar() }, i === items.length - 1),
        boton('Eliminar', 'trash-2', () => { cfg.galeriaHorizontal.items = quitar(items, i); dibujar() }),
      ]))
      listaG.append(item)
    })
    g.append(listaG)
    const cg = cargando('galeria')
    if (cg) g.append(cg)
    else if (items.length < LIMITES.items) {
      g.append(selectorImagen((img) => {
        const agregar = (url: string) => {
          const actuales = cfg.galeriaHorizontal.items ?? []
          if (actuales.length >= LIMITES.items) return
          cfg.galeriaHorizontal.items = [...actuales, { id: idNuevo('g'), imagenUrl: url, titulo: '' }]
        }
        if (img.archivo) void subir('galeria', img.archivo, 'image', agregar)
        else if (img.url) {
          agregar(img.url)
          dibujar()
        }
      }, true))
    }
    g.append(el('small', { class: 'campo-ayuda' }, ['Hasta ' + LIMITES.items + ' fotos. Mejor verticales o cuadradas. Ordenalas con las flechas.']))
    c.append(g)
    return c
  }

  const dibujarTarjetas = () => {
    const tcfg = cfg.tarjetasApiladas
    const c = tarjeta('tarjetasApiladas', 'Tarjetas apiladas', 'Tarjetas grandes de colores que se van apilando una arriba de la otra al bajar. Sirven para el service, ofertas, retiro en el local o pasos del taller.', 'package')
    const g = el('div', { class: 'anim-campos' })
    g.append(textoCampo('Título', tcfg.titulo || '', LIMITES.titular, (v) => (cfg.tarjetasApiladas.titulo = v)))
    g.append(textoCampo('Subtítulo', tcfg.subtitulo || '', LIMITES.subtitulo, (v) => (cfg.tarjetasApiladas.subtitulo = v)))
    const items = tcfg.items ?? []
    if (!items.length) g.append(el('p', { class: 'estado-vacio' }, ['Sin tarjetas: la sección no se muestra.']))
    items.forEach((it, i) => {
      const fs = el('fieldset', { class: 'grupo anim-tarjeta', style: '--anim-acento:' + (it.acento || ACENTOS[0]) }, [el('legend', {}, ['Tarjeta ' + (i + 1) + (it.titulo ? ' · ' + it.titulo : '')])])
      fs.append(el('div', { class: 'fila-campos' }, [
        textoCampo('Etiqueta', it.insignia || '', LIMITES.insignia, (v) => (it.insignia = v), { placeholder: 'Ej: Taller' }),
        textoCampo('Título', it.titulo, LIMITES.tituloItem, (v) => (it.titulo = v)),
      ]))
      fs.append(textoCampo('Descripción', it.descripcion, LIMITES.descripcion, (v) => (it.descripcion = v), { area: true }))
      fs.append(el('div', { class: 'fila-campos' }, [
        textoCampo('Texto del botón', it.botonTexto || '', LIMITES.boton, (v) => (it.botonTexto = v), { placeholder: 'Ej: Pedir turno' }),
        linkCampo('A dónde lleva', it.href || '', (v) => (it.href = v)),
      ]))
      const colores = el('div', { class: 'anim-colores', role: 'radiogroup', 'aria-label': 'Color de la tarjeta ' + (i + 1) })
      for (const col of ACENTOS) {
        const b = el('button', { type: 'button', class: 'anim-color', role: 'radio', 'aria-checked': String((it.acento || ACENTOS[0]).toUpperCase() === col), 'aria-label': 'Color ' + col, style: 'background:' + col })
        b.addEventListener('click', () => { it.acento = col; dibujar() })
        colores.append(b)
      }
      fs.append(el('div', { class: 'campo' }, [el('span', {}, ['Color']), colores]))
      const zonaF = el('div', { class: 'campo' }, [el('span', {}, ['Foto (opcional)'])])
      if (it.imagenUrl) {
        zonaF.append(el('div', { class: 'foto-item anim-media' }, [
          el('img', { src: urlEntrega({ url: it.imagenUrl, tamano: 'mini' }) || it.imagenUrl, alt: 'Foto de la tarjeta ' + (i + 1) }),
          el('div', { class: 'fila' }, [(() => { const q = el('button', { class: 'btn sec', type: 'button' }, ['Quitar foto']); q.addEventListener('click', () => { delete it.imagenUrl; dibujar() }); return q })()]),
        ]))
      }
      const cf = cargando('tarjeta-' + it.id)
      if (cf) zonaF.append(cf)
      else zonaF.append(selectorImagen((img) => {
        if (img.archivo) void subir('tarjeta-' + it.id, img.archivo, 'image', (url) => (it.imagenUrl = url))
        else if (img.url) {
          it.imagenUrl = img.url
          dibujar()
        }
      }))
      fs.append(zonaF)
      fs.append(el('div', { class: 'fila' }, [
        boton('Subir', 'chevron-up', () => { cfg.tarjetasApiladas.items = mover(items, i, i - 1); dibujar() }, i === 0),
        boton('Bajar', 'chevron-down', () => { cfg.tarjetasApiladas.items = mover(items, i, i + 1); dibujar() }, i === items.length - 1),
        (() => { const q = el('button', { class: 'btn sec', type: 'button' }, [icono('trash-2', 16), 'Eliminar tarjeta']); q.addEventListener('click', () => { cfg.tarjetasApiladas.items = quitar(items, i); dibujar() }); return q })(),
      ]))
      g.append(fs)
    })
    if (items.length < LIMITES.items) {
      const mas = el('button', { class: 'btn sec', type: 'button' }, [icono('plus', 16), 'Agregar tarjeta'])
      mas.addEventListener('click', () => {
        cfg.tarjetasApiladas.items = [...items, { id: idNuevo('t'), titulo: 'Nueva tarjeta', descripcion: '', acento: ACENTOS[items.length % ACENTOS.length] }]
        dibujar()
      })
      g.append(mas)
    }
    c.append(g)
    return c
  }

  const dibujarCarrito = () => {
    const c = tarjeta('carritoElastico', 'Carrito elástico', 'Al tocar «Agregar al carrito», la foto del producto vuela con rebote hasta el carrito de arriba a la derecha y el número rebota. Si alguien tiene activado «reducir movimiento» en su celu, solo se actualiza el número.', 'shopping-cart')
    return c
  }

  function dibujar() {
    const y = window.scrollY
    const foco = document.activeElement instanceof HTMLElement && box.contains(document.activeElement) ? document.activeElement.getAttribute('aria-label') : null
    vaciar(cuerpo)
    cuerpo.append(dibujarHero(), dibujarGaleria(), dibujarTarjetas(), dibujarCarrito(), pie, estado, barra)
    guardar.disabled = subiendo.size > 0
    window.scrollTo(0, y)
    if (foco) cuerpo.querySelector<HTMLElement>('[aria-label="' + foco.replace(/"/g, '') + '"]')?.focus({ preventScroll: true })
  }

  guardar.addEventListener('click', async () => {
    if (subiendo.size) return
    vaciar(estado)
    const malos: string[] = []
    if (cfg.heroVideo.botonHref && !hrefSeguro(cfg.heroVideo.botonHref)) malos.push('el botón de la portada')
    ;(cfg.heroVideo.chips ?? []).forEach((ch, i) => { if (ch.etiqueta.trim() && !hrefSeguro(ch.href)) malos.push('el chip ' + (i + 1)) })
    ;(cfg.tarjetasApiladas.items ?? []).forEach((t, i) => { if (t.href && !hrefSeguro(t.href)) malos.push('la tarjeta ' + (i + 1)) })
    ;(cfg.galeriaHorizontal.items ?? []).forEach((t, i) => { if (t.href && !hrefSeguro(t.href)) malos.push('la foto ' + (i + 1) + ' de la galería') })
    if (malos.length) {
      estado.textContent = 'Revisá el link de ' + malos.join(', ') + ': tiene que empezar con / (ej: /productos) o con https://.'
      return
    }
    guardar.disabled = true
    guardar.setAttribute('aria-busy', 'true')
    guardar.textContent = 'Guardando…'
    try {
      const limpio = paraGuardar(cfg)
      await update(ref(db, nodo('config')), { animaciones: limpio, version: Date.now() })
      cfg = normalizarAnimaciones(limpio)
      toast('Animaciones guardadas. Ya se ven en la tienda.')
    } catch (err) {
      estado.textContent = err instanceof Error && /permission|denied/i.test(err.message) ? 'No tenés permiso para guardar. Volvé a entrar al panel.' : 'No pudimos guardar. Revisá la conexión y probá de nuevo.'
    } finally {
      guardar.disabled = false
      guardar.removeAttribute('aria-busy')
      guardar.textContent = 'Guardar cambios'
      dibujar()
    }
  })
  restablecer.addEventListener('click', async () => {
    const ok = await modal({ titulo: '¿Volver a los valores sugeridos?', cuerpo: 'Vuelven los textos, puntos clave, chips y tarjetas de ejemplo de Punto Bici, y se prenden las 4 animaciones. No se publica hasta que toques «Guardar cambios».', confirmar: 'Restablecer' })
    if (!ok) return
    cfg = structuredClone(ANIMACIONES_POR_DEFECTO)
    dibujar()
    toast('Listo. Revisá y tocá «Guardar cambios» para publicarlo.')
  })
  dibujar()
  return box
}
