import { initializeApp } from 'firebase/app'
import { getAuth, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth'
import { get, getDatabase, ref, set, update } from 'firebase/database'
import { el, foco, vaciar } from '../src/dom.ts'
import { modal, toast } from './ui/dialogo.ts'
import './css/tokens.css'
import './estilos.css'
import { catPathDe, claveRedireccion, puedeArchivar, recalcularRutas, renumerarHermanos, siguienteOrden } from '../shared/arbol.ts'
import { accionesPanel, etiquetaPedido } from '../shared/pedidos.ts'
import { validarCuotas } from '../shared/pago-estado.ts'
import { regenerarIndice } from '../shared/buscar.ts'
import { urlEntrega } from '../shared/cloudinary.ts'
import { slugify } from '../shared/formato.ts'
import { nodo } from '../shared/raiz.ts'
import type { Categoria, Config, Producto, Promo } from '../shared/tipos.ts'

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
  box.append(el('p', {}, ['Las cuentas se crean en Firebase Authentication, no desde acá.']))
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
  root.append(box)
}

function apiUrl(path: string) {
  const base = String(import.meta.env.VITE_API_ORIGIN || '').replace(/\/$/, '')
  return `${base}${path}`
}

function campo(label: string, name: string, type = 'text', value = '') {
  return el('label', { class: 'campo' }, [el('span', {}, [label]), el('input', { name, type, value })])
}

async function leer() {
  const [config, categorias, catalogo, promociones, banners, pedidos, turnos, avisos, arrepentimientos, visitas, dias, customers, redirecciones] = await Promise.all([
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
  ])
  return {
    config: (config.val() || {}) as Config,
    categorias: (categorias.val() || {}) as Record<string, Categoria>,
    catalogo: (catalogo.val() || {}) as Record<string, Producto>,
    promociones: (promociones.val() || {}) as Record<string, Promo>,
    banners: (banners.val() || {}) as Record<string, { id: string; texto?: string; titulo?: string; href?: string; ubicacion?: string; activa?: boolean; orden?: number }>,
    pedidos: (pedidos.val() || {}) as Record<string, { id: string; estado: string; total?: number; cliente?: { nombre?: string; email?: string }; creado?: number; items?: { id: string; nombre: string; cantidad: number }[] }>,
    turnos: (turnos.val() || {}) as Record<string, { id: string; nombre?: string; servicio?: string; estado?: string; telefono?: string }>,
    avisos: (avisos.val() || {}) as Record<string, { productoId?: string; contacto?: string }>,
    arrepentimientos: (arrepentimientos.val() || {}) as Record<string, { codigo?: string; pedido?: string; email?: string; estado?: string }>,
    visitas: (visitas.val() || {}) as Record<string, number>,
    dias: (dias.val() || {}) as Record<string, { pedidos?: number; ingresos?: number }>,
    customers: (customers.val() || {}) as Record<string, { email?: string }>,
    redirecciones: (redirecciones.val() || {}) as Record<string, string>,
  }
}

const SECCIONES: [string, [string, string][]][] = [
  ['', [['/', 'Inicio']]],
  ['Ventas', [['/pedidos', 'Pedidos'], ['/turnos', 'Turnos']]],
  ['Catálogo', [['/productos', 'Productos'], ['/categorias', 'Categorías'], ['/promociones', 'Promociones']]],
  ['Tienda', [['/banners', 'Publicidad'], ['/contenido', 'Contenido']]],
]

function asegurarShell() {
  if (document.querySelector('.ad-nav')) return
  vaciar(root)
  const nav = el('nav', { class: 'ad-nav sobre-oscuro', 'aria-label': 'Principal' })
  nav.append(el('p', { class: 'ad-marca' }, ['PUNTO BICI', el('small', {}, ['Panel'])]))
  for (const [rotulo, links] of SECCIONES) {
    if (rotulo) nav.append(el('div', { class: 'ad-rotulo' }, [rotulo.toUpperCase()]))
    for (const [href, texto] of links) {
      const a = el('a', { href }, [texto])
      a.addEventListener('click', (ev) => {
        ev.preventDefault()
        history.pushState({}, '', href)
        void pintar()
      })
      nav.append(a)
    }
  }
  const salir = el('button', { class: 'ad-salir', type: 'button' }, ['Salir'])
  salir.addEventListener('click', () => signOut(auth))
  nav.append(salir)
  const header = el('header', { class: 'ad-header' })
  header.append(el('strong', {}, ['Punto Bici']))
  const tienda = String(import.meta.env.VITE_API_ORIGIN || '').replace(/\/$/, '') || '/'
  header.append(el('a', { href: tienda, target: '_blank', rel: 'noopener', 'aria-label': 'Ver tienda (se abre en una pestaña nueva)' }, ['Ver tienda']))
  const main = el('main', { id: 'contenido', class: 'ad-contenido' })
  const bottom = el('nav', { class: 'ad-bottom', 'aria-label': 'Secciones' })
  for (const [href, texto] of [['/', 'Inicio'], ['/pedidos', 'Pedidos'], ['/productos', 'Productos'], ['/turnos', 'Turnos'], ['/categorias', 'Más']] as [string, string][]) {
    const a = el('a', { href }, [texto])
    a.addEventListener('click', (ev) => {
      ev.preventDefault()
      history.pushState({}, '', href)
      void pintar()
    })
    bottom.append(a)
  }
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
  const y = main.scrollTop
  vaciar(main)
  const seccion = activo === '/' ? 'Inicio' : (activo.split('/').filter(Boolean)[0] || 'Inicio')
  const titulo = seccion.charAt(0).toUpperCase() + seccion.slice(1)
  document.title = `${titulo} · Panel Punto Bici`
  const migas = el('nav', { class: 'ad-migas', 'aria-label': 'Miguitas' })
  const inicio = el('a', { href: '/' }, ['Inicio'])
  inicio.addEventListener('click', (ev) => {
    ev.preventDefault()
    history.pushState({}, '', '/')
    void pintar()
  })
  migas.append(el('ol', {}, [el('li', {}, [inicio]), el('li', { 'aria-hidden': 'true' }, ['/']), el('li', { 'aria-current': 'page' }, [titulo])]))
  main.append(migas, contenido)
  main.scrollTop = y
  const h = main.querySelector('h1')
  if (h instanceof HTMLElement) foco(h)
}

function rutaAdmin() {
  let path = location.pathname
  if (path.endsWith('/index.html')) path = path.slice(0, -'/index.html'.length)
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1)
  return path || '/'
}

async function pintar() {
  const path = rutaAdmin()
  const data = await leer()
  if (path.startsWith('/productos')) return layout(path, await vistaProductos(data))
  if (path.startsWith('/categorias')) return layout(path, vistaCategorias(data))
  if (path.startsWith('/promociones')) return layout(path, vistaPromos(data))
  if (path.startsWith('/banners')) return layout(path, vistaBanners(data))
  if (path.startsWith('/contenido')) return layout(path, vistaContenido(data))
  if (path.startsWith('/pedidos')) return layout(path, vistaPedidos(data))
  if (path.startsWith('/turnos')) return layout(path, vistaTurnos(data))
  layout(path, vistaInicio(data))
}

window.addEventListener('popstate', () => { if (user) void pintar() })

function vistaInicio(data: Awaited<ReturnType<typeof leer>>) {
  const box = el('div')
  const visitas = Object.values(data.visitas).reduce((a, n) => a + Number(n || 0), 0)
  const pedidos = Object.values(data.pedidos)
  const pagados = pedidos.filter((p) => ['pagado', 'preparando', 'listo', 'entregado', 'pagado_revisar_stock'].includes(p.estado))
  const ingresos = pagados.reduce((a, p) => a + (p.total || 0), 0)
  const clientes = new Set(pagados.map((p) => p.cliente?.email).filter(Boolean))
  box.append(el('h1', {}, ['Inicio']))
  const qMp = new URLSearchParams(location.search)
  if (qMp.get('mp')) {
    const motivo = qMp.get('motivo') || ''
    const textos: Record<string, string> = {
      state: 'El permiso venció o ya se usó. Empezá de nuevo con «Conectar Mercado Pago».',
      token: 'Mercado Pago no nos devolvió la autorización. Probá de nuevo.',
      guardar: 'Mercado Pago autorizó la cuenta, pero no pudimos guardar la conexión. Probá de nuevo.',
      config: 'Falta configurar la integración con Mercado Pago en el servidor.',
    }
    if (qMp.get('mp') === 'conectado') toast('Mercado Pago quedó conectado. La tienda ya puede cobrar.')
    else box.prepend(el('p', { class: 'aviso', role: 'alert' }, [textos[motivo] || 'No se pudo conectar Mercado Pago. Probá de nuevo desde esta pantalla.']))
    history.replaceState({}, '', location.pathname)
  }
  box.append(tarjetaMercadoPago())
  const grid = el('div', { class: 'grid' })
  for (const [n, lab] of [
    [String(visitas), 'Visitas'],
    [String(pedidos.length), 'Pedidos'],
    [String(clientes.size || Object.keys(data.customers).length), 'Clientes'],
    ['$' + ingresos.toLocaleString('es-AR'), 'Ingresos'],
  ] as const) {
    grid.append(el('article', { class: 'card' }, [el('div', { class: 'num' }, [n]), el('div', {}, [lab])]))
  }
  box.append(grid)
  const dias = Object.entries(data.visitas).sort(([a], [b]) => a.localeCompare(b)).slice(-14)
  const max = Math.max(1, ...dias.map(([, n]) => Number(n)))
  const chart = el('div', { class: 'card' })
  chart.append(el('h2', {}, ['Visitas por día']))
  for (const [dia, n] of dias) {
    const row = el('div', { class: 'fila' })
    row.append(el('span', { style: 'width:110px' }, [dia]))
    const bar = el('div', { class: 'bar', style: 'flex:1' })
    bar.append(el('i', { style: `width:${Math.round((Number(n) / max) * 100)}%` }))
    row.append(bar, el('span', {}, [String(n)]))
    chart.append(row)
  }
  if (!dias.length) chart.append(el('p', {}, ['Todavía no hay visitas registradas.']))
  box.append(chart)
  const top = new Map<string, number>()
  for (const p of pagados) for (const it of p.items ?? []) top.set(it.nombre, (top.get(it.nombre) || 0) + it.cantidad)
  const ranking = [...top.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  const card = el('div', { class: 'card' })
  card.append(el('h2', {}, ['Productos más vendidos']))
  if (!ranking.length) card.append(el('p', {}, ['Cuando haya pagos aprobados, aparecen acá.']))
  for (const [nombre, cant] of ranking) card.append(el('div', {}, [`${nombre} · ${cant}`]))
  box.append(card)
  const backup = el('button', { class: 'btn sec', type: 'button' }, ['Descargar backup JSON'])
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

function tarjetaMercadoPago() {
  const card = el('div', { class: 'card' })
  card.append(el('h2', {}, ['Mercado Pago']))
  const q = new URLSearchParams(location.search)
  if (q.get('mp') === 'conectado') card.append(el('p', {}, ['La cuenta quedó conectada.']))
  if (q.get('mp') === 'error') card.append(el('p', { class: 'aviso' }, ['No se pudo conectar. Probá de nuevo desde este panel.']))
  const estado = el('p', {}, ['Consultando la conexión…'])
  card.append(estado)
  const fila = el('div', { class: 'fila' })
  const conectar = el('button', { class: 'btn', type: 'button' }, ['Conectar Mercado Pago'])
  const reconectar = el('button', { class: 'btn', type: 'button' }, ['Reconectar'])
  const desconectar = el('button', { class: 'btn sec', type: 'button' }, ['Desconectar'])
  fila.append(conectar, reconectar, desconectar)
  card.append(fila)
  const aviso = el('p')
  card.append(aviso)
  conectar.hidden = true
  reconectar.hidden = true
  desconectar.hidden = true
  const pintarEstado = (data: { conectado?: boolean; reconectar?: boolean; userId?: string; nickname?: string; email?: string; vence?: number; alerta?: string }) => {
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
    const cuando = data.vence ? new Date(data.vence).toLocaleDateString('es-AR') : ''
    const cuenta = [data.nickname, data.email].filter(Boolean).join(' · ')
    estado.textContent = `Conectado${data.userId ? ` · cuenta ${data.userId}` : ''}${cuenta ? ` · ${cuenta}` : ''}${cuando ? ` · vence ${cuando}` : ''}`
    conectar.hidden = true
    reconectar.hidden = true
    desconectar.hidden = false
  }
  const cargar = async () => {
    const token = await user?.getIdToken()
    const res = await fetch(apiUrl('/api/mp-conexion'), { headers: { Authorization: `Bearer ${token}` } })
    if (!res.ok) {
      estado.textContent = 'No pudimos leer el estado de Mercado Pago.'
      conectar.hidden = false
      return
    }
    pintarEstado((await res.json()) as { conectado?: boolean; reconectar?: boolean; userId?: string; nickname?: string; email?: string; vence?: number })
  }
  const irAMercadoPago = async (boton: HTMLButtonElement) => {
    boton.disabled = true
    const token = await user?.getIdToken()
    const res = await fetch(apiUrl('/api/mp-oauth-start'), { method: 'POST', headers: { Authorization: `Bearer ${token}` } })
    const data = (await res.json().catch(() => ({}))) as { url?: string }
    if (!res.ok || !data.url) {
      estado.textContent = 'No se pudo iniciar la conexión.'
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
    const res = await fetch(apiUrl('/api/mp-desconectar'), { method: 'POST', headers: { Authorization: `Bearer ${token}` } })
    if (!res.ok) {
      estado.textContent = 'No se pudo desconectar.'
      return
    }
    await cargar()
  })
  void cargar()
  return card
}

async function vistaProductos(data: Awaited<ReturnType<typeof leer>>) {
  const id = rutaAdmin().split('/')[2]
  if (id) return editorProducto(data, id === 'nuevo' ? null : id)
  const box = el('div')
  box.append(el('h1', {}, ['Productos']))
  const nuevo = el('a', { class: 'btn', href: '/productos/nuevo' }, ['Nuevo'])
  nuevo.addEventListener('click', (ev) => {
    ev.preventDefault()
    history.pushState({}, '', '/productos/nuevo')
    pintar()
  })
  box.append(nuevo)
  const table = el('table')
  table.append(el('tr', {}, [el('th', {}, ['Nombre']), el('th', {}, ['Precio']), el('th', {}, ['Stock']), el('th', {}, ['Visible'])]))
  for (const p of Object.values(data.catalogo)) {
    const tr = el('tr')
    const precio = el('input', { value: String(p.precio), inputmode: 'numeric', 'aria-label': `Precio de ${p.nombre}` }) as HTMLInputElement
    const sumar = el('input', { value: '1', inputmode: 'numeric', 'aria-label': `Unidades a sumar de ${p.nombre}` }) as HTMLInputElement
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
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ accion: 'reponer', id: p.id, cantidad }),
      })
      if (!res.ok) toast('No pudimos sumar el stock.')
      else toast(`Sumaste ${cantidad} unidades a «${p.nombre}».`)
      pintar()
    })
    const stockCelda = el('div', { class: 'fila' }, [String(p.stock), sumar, reponer])
    const guardar = el('button', { class: 'btn', type: 'button' }, ['Guardar'])
    guardar.addEventListener('click', async () => {
      const antes = p.precio
      await update(ref(db, nodo(`catalogo/${p.id}`)), { precio: Number(precio.value) })
      await publicarIndice()
      toast(`Precio de «${p.nombre}» guardado.`)
      const des = el('button', { class: 'btn sec', type: 'button' }, ['Deshacer'])
      des.addEventListener('click', async () => {
        await update(ref(db, nodo(`catalogo/${p.id}`)), { precio: antes })
        await publicarIndice()
        pintar()
      })
      tr.append(el('td', {}, [des]))
    })
    const ed = el('a', { href: `/productos/${p.id}` }, [p.nombre])
    ed.addEventListener('click', (ev) => {
      ev.preventDefault()
      history.pushState({}, '', `/productos/${p.id}`)
      pintar()
    })
    tr.append(el('td', {}, [ed]), el('td', {}, [precio]), el('td', {}, [stockCelda]), el('td', {}, [p.visible === false ? 'No' : 'Sí']), el('td', {}, [guardar]))
    table.append(tr)
  }
  box.append(table)
  return box
}

function editorProducto(data: Awaited<ReturnType<typeof leer>>, id: string | null) {
  const p = id ? data.catalogo[id] : null
  const box = el('form', { class: 'card' })
  box.append(el('h1', {}, [p ? p.nombre : 'Nuevo producto']))
  box.append(campo('Nombre', 'nombre', 'text', p?.nombre || ''))
  box.append(campo('Precio de lista', 'precio', 'number', String(p?.precio || '')))
  box.append(campo('Stock', 'stock', 'number', String(p?.stock ?? 0)))
  box.append(campo('Slug', 'slug', 'text', p?.slug || ''))
  box.append(campo('Código', 'codigo', 'text', p?.codigo || ''))
  box.append(campo('Dato corto', 'dato', 'text', p?.dato || ''))
  box.append(campo('Descripción corta', 'descripcionCorta', 'text', p?.descripcionCorta || ''))
  const sel = el('select', { name: 'catId' })
  for (const c of Object.values(data.categorias).filter((c) => c.tipo !== 'enlace' && !c.archivado)) {
    const o = el('option', { value: c.id }, [c.ruta])
    if (p?.catId === c.id) o.setAttribute('selected', '')
    sel.append(o)
  }
  box.append(el('label', { class: 'campo' }, [el('span', {}, ['Categoría (hoja)']), sel]))
  const vis = el('input', { type: 'checkbox', name: 'visible' }) as HTMLInputElement
  if (p?.visible !== false) vis.checked = true
  box.append(el('label', {}, [vis, ' Visible']))
  const dest = el('input', { type: 'checkbox', name: 'destacado' }) as HTMLInputElement
  if (p?.destacado) dest.checked = true
  box.append(el('label', {}, [dest, ' Destacado']))
  box.append(el('p', { class: 'aviso' }, ['Las fotos se comprimen en el navegador y se suben a Cloudinary. En la base solo se guarda el enlace (secure_url) y el public_id.']))
  const fotosQuitadas: string[] = []
  const fotosActuales: { publicId?: string; url?: string; alt?: string; orden?: number }[] = (p?.fotos ?? []).map((f) => ({
    publicId: f.publicId,
    url: f.url,
    alt: f.alt,
    orden: f.orden,
  }))
  const listaFotos = el('div')
  const estado = el('p')
  const pintarFotos = () => {
    vaciar(listaFotos)
    if (!fotosActuales.length) listaFotos.append(el('p', {}, ['Sin foto. En la tienda se ve «Foto próximamente».']))
    fotosActuales.forEach((foto, index) => {
      const fila = el('div', { class: 'fila' })
      const src = urlEntrega({ url: foto.url, publicId: foto.publicId, cloud: data.config.cloudinary?.cloudName, tamano: 'mini' })
      if (src) fila.append(el('img', { src, alt: foto.alt || p?.nombre || '', width: '72', height: '72' }))
      const alt = el('input', { value: foto.alt || '', 'aria-label': 'Texto alternativo' }) as HTMLInputElement
      alt.addEventListener('change', () => {
        fotosActuales[index].alt = alt.value
      })
      const reemplazar = el('input', { type: 'file', accept: 'image/*', 'aria-label': 'Reemplazar foto' }) as HTMLInputElement
      reemplazar.addEventListener('change', async () => {
        const archivo = reemplazar.files?.[0]
        if (!archivo) return
        try {
          const subida = await subirCloudinary(archivo, foto.publicId)
          const anterior = foto.publicId
          fotosActuales[index] = { publicId: subida.publicId, url: subida.url, alt: alt.value || p?.nombre || '', orden: index }
          if (anterior && anterior !== subida.publicId) fotosQuitadas.push(anterior)
          pintarFotos()
        } catch (err) {
          estado.textContent = err instanceof Error ? err.message : 'No se pudo reemplazar la foto.'
        }
      })
      const quitar = el('button', { class: 'btn sec', type: 'button' }, ['Quitar'])
      quitar.addEventListener('click', () => {
        if (foto.publicId) fotosQuitadas.push(foto.publicId)
        fotosActuales.splice(index, 1)
        pintarFotos()
        toast('Foto quitada. Se borra de Cloudinary cuando guardes el producto.')
      })
      fila.append(alt, reemplazar, quitar)
      listaFotos.append(fila)
    })
  }
  pintarFotos()
  box.append(listaFotos)
  const file = el('input', { type: 'file', accept: 'image/*', 'aria-label': 'Subir foto' }) as HTMLInputElement
  box.append(file)
  box.append(estado)
  box.append(el('button', { class: 'btn', type: 'submit' }, ['Guardar']))
  box.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    const fd = new FormData(box)
    const nombre = String(fd.get('nombre') || '').trim()
    const catId = String(fd.get('catId') || '')
    const nuevoId = p?.id || 'pb' + Date.now().toString().slice(-8)
    const slug = slugify(String(fd.get('slug') || nombre)) || nuevoId
    const catPath: string[] = []
    let cur: string | null | undefined = catId
    const guard = new Set<string>()
    while (cur && data.categorias[cur] && !guard.has(cur)) {
      guard.add(cur)
      catPath.unshift(cur)
      cur = data.categorias[cur].parentId
    }
    const fotos = fotosActuales.map((f, orden) => ({ publicId: f.publicId, url: f.url, alt: f.alt || nombre, orden }))
    if (file.files?.[0]) {
      try {
        const subida = await subirCloudinary(file.files[0])
        fotos.push({ publicId: subida.publicId, url: subida.url, alt: nombre, orden: fotos.length })
        if (subida.cloudName) await update(ref(db, nodo('config/cloudinary')), { cloudName: subida.cloudName })
      } catch (err) {
        estado.textContent = err instanceof Error ? err.message : 'No se pudo subir la foto.'
        return
      }
    }
    const producto: Producto = {
      ...(p ?? { id: nuevoId, variantes: undefined }),
      id: nuevoId,
      nombre,
      slug,
      precio: Number(fd.get('precio')),
      stock: Number(fd.get('stock')),
      codigo: String(fd.get('codigo') || ''),
      dato: String(fd.get('dato') || ''),
      descripcionCorta: String(fd.get('descripcionCorta') || ''),
      catId,
      catPath,
      visible: vis.checked,
      destacado: dest.checked,
      fotos,
      actualizado: Date.now(),
    }
    await set(ref(db, nodo(`catalogo/${nuevoId}`)), producto)
    for (const publicId of fotosQuitadas) {
      try {
        await borrarCloudinary(publicId)
      } catch {
        toast('La foto ya no está en el producto, pero no pudimos borrarla de Cloudinary. Queda sin usar.')
      }
    }
    await publicarIndice()
    toast('Producto guardado.')
    history.pushState({}, '', `/productos/${nuevoId}`)
    pintar()
  })
  return box
}

async function subirCloudinary(file: File, publicId?: string): Promise<{ publicId: string; url: string; cloudName: string }> {
  const token = await user?.getIdToken()
  const firma = await fetch(apiUrl('/api/cloudinary-sign'), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(publicId ? { publicId } : {}),
  })
  const data = await firma.json().catch(() => ({}))
  if (!firma.ok) throw new Error('Cloudinary no está configurado. Cargá las variables en el entorno y reintentá. No se subió nada.')
  const blob = await comprimir(file)
  const fd = new FormData()
  fd.set('file', blob, 'foto.webp')
  fd.set('api_key', data.apiKey)
  fd.set('timestamp', String(data.timestamp))
  fd.set('signature', data.signature)
  if (data.publicId) {
    fd.set('public_id', data.publicId)
    fd.set('overwrite', 'true')
  } else {
    fd.set('folder', data.folder)
  }
  const up = await fetch(`https://api.cloudinary.com/v1_1/${data.cloudName}/image/upload`, { method: 'POST', body: fd })
  const img = await up.json()
  if (!up.ok || !img.secure_url || !img.public_id) throw new Error('Cloudinary rechazó la foto.')
  return { publicId: img.public_id, url: img.secure_url, cloudName: data.cloudName }
}

async function borrarCloudinary(publicId: string) {
  const token = await user?.getIdToken()
  const res = await fetch(apiUrl('/api/cloudinary-borrar'), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ publicId }),
  })
  if (!res.ok) throw new Error('No se pudo borrar la foto en Cloudinary.')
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

function vistaCategorias(data: Awaited<ReturnType<typeof leer>>) {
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
    pintar()
  })
  box.append(form)
  return box
}

function vistaContenido(data: Awaited<ReturnType<typeof leer>>) {
  const box = el('div')
  box.append(el('h1', {}, ['Contenido del sitio']))
  const n = data.config.negocio
  const form = el('form', { class: 'card' })
  form.append(el('h2', {}, ['Negocio']))
  form.append(campo('Nombre', 'nombre', 'text', n.nombre))
  form.append(campo('Dirección', 'direccion', 'text', n.direccion))
  form.append(campo('WhatsApp (549…)', 'whatsapp', 'text', n.whatsapp || ''))
  form.append(campo('Teléfono', 'telefono', 'text', n.telefono || ''))
  form.append(campo('Email', 'email', 'text', n.email || ''))
  form.append(campo('CUIT', 'cuit', 'text', n.cuit || ''))
  form.append(campo('Razón social', 'razonSocial', 'text', n.razonSocial || ''))
  form.append(campo('Logo línea 1', 'linea1', 'text', data.config.logo?.linea1 || ''))
  form.append(campo('Logo acento', 'acento', 'text', data.config.logo?.acento || ''))
  form.append(campo('Logo bajada', 'bajada', 'text', data.config.logo?.bajada || ''))
  form.append(el('h2', {}, ['Horarios']))
  form.append(campo('Lun a vie abre', 'lvA', 'text', data.config.horarios.lun_vie.abre))
  form.append(campo('Lun a vie cierra', 'lvC', 'text', data.config.horarios.lun_vie.cierra))
  form.append(campo('Sábado abre', 'saA', 'text', data.config.horarios.sab.abre))
  form.append(campo('Sábado cierra', 'saC', 'text', data.config.horarios.sab.cierra))
  form.append(campo('Domingo abre', 'doA', 'text', data.config.horarios.dom.abre))
  form.append(campo('Domingo cierra', 'doC', 'text', data.config.horarios.dom.cierra))
  form.append(el('h2', {}, ['Aviso superior']))
  const avisoOn = el('input', { type: 'checkbox', name: 'avisoActivo' }) as HTMLInputElement
  avisoOn.checked = data.config.aviso?.activo !== false && Boolean(data.config.aviso?.texto)
  form.append(el('label', {}, [avisoOn, ' Mostrar el aviso']))
  form.append(campo('Texto', 'aviso', 'text', data.config.aviso?.texto || ''))
  form.append(el('h2', {}, ['Nota de envío']))
  form.append(campo('Nota', 'notaEnvio', 'text', data.config.envio?.nota || ''))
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
      },
      logo: { ...(data.config.logo ?? {}), linea1: String(fd.get('linea1')), acento: String(fd.get('acento')), bajada: String(fd.get('bajada')) },
      horarios: {
        lun_vie: { abre: String(fd.get('lvA')), cierra: String(fd.get('lvC')) },
        sab: { abre: String(fd.get('saA')), cierra: String(fd.get('saC')) },
        dom: { abre: String(fd.get('doA')), cierra: String(fd.get('doC')) },
      },
      aviso: { activo: fd.get('avisoActivo') === 'on', texto: String(fd.get('aviso')) },
      envio: { ...data.config.envio, nota: String(fd.get('notaEnvio')) },
      pagos: {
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
  const textos = el('form', { class: 'card' })
  textos.append(el('h2', {}, ['Textos de la tienda']))
  const area = el('textarea', { name: 'textos', style: 'min-height:240px' }) as HTMLTextAreaElement
  area.value = JSON.stringify(data.config.textos, null, 2)
  textos.append(area)
  textos.append(el('button', { class: 'btn', type: 'submit' }, ['Guardar textos']))
  textos.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    let parsed: Record<string, string>
    try {
      const valor = JSON.parse(area.value) as unknown
      if (!valor || typeof valor !== 'object' || Array.isArray(valor)) throw new Error('forma')
      parsed = valor as Record<string, string>
    } catch {
      textos.append(el('p', { class: 'alerta' }, ['Esos textos no se pudieron leer. Revisá que sea un objeto JSON.']))
      return
    }
    await update(ref(db, nodo('config')), { textos: parsed, version: Date.now() })
    pintar()
  })
  box.append(textos)
  const hero = el('div', { class: 'card' })
  hero.append(el('h2', {}, ['Hero']))
  for (const s of data.config.hero ?? []) hero.append(el('p', {}, [`${s.titulo} → ${s.botonHref || ''}`]))
  box.append(hero)
  return box
}

function vistaPedidos(data: Awaited<ReturnType<typeof leer>>) {
  const box = el('div')
  box.append(el('h1', {}, ['Pedidos']))
  const table = el('table')
  table.append(el('caption', { class: 'sr' }, ['Pedidos']))
  const head = el('thead')
  head.append(el('tr', {}, [el('th', { scope: 'col' }, ['N°']), el('th', { scope: 'col' }, ['Fecha']), el('th', { scope: 'col' }, ['Cliente']), el('th', { scope: 'col' }, ['Estado']), el('th', { scope: 'col' }, ['Total']), el('th', { scope: 'col' }, ['Acción'])]))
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
    tr.append(el('th', { scope: 'row' }, [p.id]), el('td', {}, [cuando]), el('td', {}, [p.cliente?.nombre || '']), el('td', {}, [etiquetaPedido(p.estado)]), el('td', {}, [total]), el('td', {}, [acc]))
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
  const siguiente: Record<string, string> = { nuevo: 'contactado', contactado: 'hecho' }
  const etiqueta: Record<string, string> = { nuevo: 'Marcar contactado', contactado: 'Marcar hecho' }
  if (!Object.keys(data.turnos).length) box.append(el('p', {}, ['No hay turnos nuevos. Cuando alguien pida uno desde la tienda, aparece acá.']))
  for (const t of Object.values(data.turnos)) {
    const fila = el('div', { class: 'card' })
    fila.append(el('p', {}, [`${t.id} · ${t.nombre || ''} · ${t.servicio || ''} · ${t.estado || 'nuevo'}`]))
    const paso = siguiente[t.estado || 'nuevo']
    if (paso) {
      const b = el('button', { class: 'btn', type: 'button' }, [etiqueta[t.estado || 'nuevo']])
      b.addEventListener('click', async () => {
        const token = await user?.getIdToken()
        const res = await fetch(apiUrl('/api/admin-accion'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ accion: 'turno', id: t.id, estado: paso }),
        })
        if (res.ok) toast(`Turno ${t.id}: marcado como ${paso}.`)
        else toast('No pudimos actualizar el turno.')
        pintar()
      })
      fila.append(b)
    }
    box.append(fila)
  }
  box.append(el('h2', {}, ['Avisos de stock']))
  if (!Object.keys(data.avisos).length) box.append(el('p', {}, ['Nadie pidió que le avisemos todavía.']))
  for (const a of Object.values(data.avisos)) box.append(el('div', {}, [`${a.productoId} · ${a.contacto}`]))
  box.append(el('h2', {}, ['Arrepentimientos']))
  box.append(el('p', { class: 'aviso' }, ['Por ahora el estado se gestiona fuera del panel.']))
  if (!Object.keys(data.arrepentimientos).length) box.append(el('p', {}, ['No hay arrepentimientos. Si un cliente usa el botón de arrepentimiento, lo ves acá.']))
  for (const a of Object.values(data.arrepentimientos)) box.append(el('div', {}, [`${a.codigo} · ${a.pedido} · ${a.email}`]))
  return box
}
