import { iniciarAnimaciones, limpiarAnimaciones } from './animaciones.ts'
import { iniciarAnimacionScroll, marcarAparicion, seccionRuedaScroll } from './animacion-scroll.ts'
import { iniciarCadenaOfertas, seccionCadenaOfertas } from './cadena-ofertas.ts'
import { activarVisor } from './visor-fotos.ts'
import { volarAlCarrito } from './carrito-elastico.ts'
import { galeriaDesdeCatalogo, normalizarAnimaciones } from '../shared/animaciones-config.ts'
import type { AnimacionesConfig } from '../shared/tipos.ts'
import { atraparFoco, conBase, el, foco, ruta, sinBase, vaciar } from './dom.ts'
import { cintaHorario } from './horario-header.ts'
import { armarCatalogoShowroom, suscribirCatalogoShowroom } from './showroom/datos-gondolas.ts'
import { esGondolaId } from './showroom/gondolas.ts'
import { calcularGondolasDinamicas, ubicacionGondolaProducto } from './showroom/mapa-categorias.ts'

const API = String(import.meta.env?.VITE_API_ORIGIN || '').replace(/\/$/, '')
import { icono } from './iconos.ts'
import { srcsetFoto, urlFoto } from './img.ts'
import {
  agregarCarrito,
  cantidadCarrito,
  cargarDatos,
  cargarDetalle,
  carritoEnMemoria,
  cambiarCantidad,
  getCarrito,
  getDatos,
  getError,
  onCambio,
  productoPorId,
  quitarItem,
  restaurarItem,
  stockDeProducto,
  vaciarCarrito,
  type ItemCarrito,
} from './estado.ts'
import { resolverAlcance, urlSinAmbito } from '../shared/alcance.ts'
import { claveRedireccion, listaCategorias, hijosDe, porId, visibleEnTienda, camino, descendientes, productoPublico } from '../shared/arbol.ts'
import { estadoBotonPago } from '../shared/estado-pago.ts'
import { cuotasParaMostrar } from '../shared/pago-estado.ts'
import { buscarIndice, stockTotal } from '../shared/buscar.ts'
import { etiquetaPromo, resolverPrecio } from '../shared/promos.ts'
import { formatPrecio, horaCorta, fechaCorta, tpl } from '../shared/formato.ts'
import { estadoLocal, partesAR, franjaDelDia, horariosPorDia } from '../shared/horas.ts'
import { ofrecerAvisos } from './turnos-push.ts'
import { linkSeguro } from '../shared/links.ts'
import { variablesDiseno } from '../shared/diseno.ts'
import { cotizar, TOPE_CANTIDAD } from '../shared/pedido.ts'
import { emailValido, limpiarTelefono, nombreValido, sugerirEmail, telefonoValido } from '../shared/validar.ts'
import type { Categoria, FotoRef, Producto } from '../shared/tipos.ts'
import { indiceCircular, mediosProducto, ordenarFotos } from '../shared/galeria.ts'
import { posterVideo, urlEntregaVideo } from '../shared/cloudinary.ts'

let desmontar = () => {}
let sinAlcance = false
let ultimaRuta = ''
let borrador = ''
let soltarFoco: (() => void) | null = null
let cartAbierto = false
let menuAbierto = false
let megaId: string | null = null
const vistos = new Map<string, number>()

function t(clave: string): string {
  return getDatos()?.config.textos?.[clave] ?? ''
}
function tx(clave: string, vars: Record<string, string | number>): string {
  return tpl(t(clave), vars)
}
function cloud() {
  return getDatos()?.config.cloudinary?.cloudName ?? ''
}
function formatoWa(n: string): string {
  const d = n.replace(/\D/g, '').replace(/^549/, '')
  return d.length === 10 ? `${d.slice(0, 4)} ${d.slice(4)}` : d
}

function wa(texto: string): string {
  const n = (getDatos()?.config.negocio.whatsapp ?? '').replace(/\D/g, '')
  if (!n) return '/contacto'
  return `https://wa.me/${n}?text=${encodeURIComponent(texto)}`
}
/** WhatsApp con mensaje armado para consultar compatibilidad y colocación de repuestos. */
function waCompat(nombre?: string, codigo?: string): string {
  if (!nombre) return wa('Hola! Quiero consultar la compatibilidad y la colocación de un repuesto para mi bici.')
  return wa(`Hola! Quiero consultar la compatibilidad y la colocación de ${nombre}${codigo ? ` (${codigo})` : ''} para mi bici: ${location.href}`)
}

/** Medios de pago visibles. Se editan en el panel («Datos del negocio»); efectivo y transferencia están pendientes de confirmación final. */
function mediosPago(): string[] {
  const m = getDatos()?.config.pagos?.medios
  return m && m.length ? m : ['Mercado Pago']
}

const VALORES_FILTRO: Record<string, string> = {
  'disco-mecanico': 'Disco mecánico',
  'disco-hidraulico': 'Disco hidráulico',
  'v-brake': 'V-Brake',
  universal: 'Universal',
  delantero: 'Delantero',
  trasero: 'Trasero',
  acolchonado: 'Acolchonado',
  deportivo: 'Deportivo',
}

function etiquetaFiltro(clave: string): string {
  const n = getDatos()?.config.filtrosNombres?.[clave]
  if (n) return n
  const s = clave.replace(/[-_]+/g, ' ')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function etiquetaValor(clave: string, valor: string): string {
  if (VALORES_FILTRO[valor]) return VALORES_FILTRO[valor]
  if (clave === 'velocidades' && /^\d+$/.test(valor)) return `${valor} velocidades`
  const s = valor.replace(/[-_]+/g, ' ').trim()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Chips «Con stock» y «En oferta»: suman o sacan ?stock=1 / ?oferta=1 de la URL actual. */
function chipsStockOferta(): HTMLElement {
  const box = el('div', { class: 'chips-rapidos' })
  for (const [param, texto] of [['stock', 'Con stock'], ['oferta', 'En oferta']] as const) {
    const p = new URLSearchParams(location.search)
    const activo = p.get(param) === '1'
    if (activo) p.delete(param)
    else p.set(param, '1')
    const qs = p.toString()
    box.append(el('a', { class: 'chip' + (activo ? ' activo' : ''), href: ruta() + (qs ? '?' + qs : ''), 'aria-pressed': String(activo) }, [activo ? '✓ ' + texto : texto]))
  }
  return box
}

function tablaHorarios(): HTMLElement {
  const tabla = el('table', { class: 'tabla horarios' })
  const hoy = partesAR().weekday
  for (const { weekday, nombre, franja } of horariosPorDia(getDatos()!.config.horarios)) {
    const tr = el('tr')
    if (weekday === hoy) tr.className = 'horario-hoy'
    tr.append(el('th', { scope: 'row' }, [nombre + (weekday === hoy ? ' · ' + t('hoy') : '')]))
    tr.append(el('td', {}, [`${franja.abre} a ${franja.cierra}`]))
    tabla.append(tr)
  }
  return tabla
}

/** Eyebrow editorial de las cabeceras de la home (estilos en src/animacion-scroll.css). */
function kickerHome(texto: string): HTMLElement {
  return el('p', { class: 'pb-kicker', 'aria-hidden': 'true' }, [texto])
}

function seccionUbicacion(titulo = 'Dónde estamos'): HTMLElement {
  const n = getDatos()!.config.negocio
  const sec = el('section', { class: 'seccion ubicacion', id: 'ubicacion' })
  sec.append(kickerHome('Visitanos'), el('h2', { class: 'titulo' }, [titulo]))
  const grid = el('div', { class: 'ubicacion-grid' })
  const info = el('div', { class: 'ubicacion-info' })
  info.append(el('p', { class: 'ubicacion-dir' }, [icono('map-pin', 22), el('strong', {}, [n.direccion])]))
  const est = textoAbierto()
  info.append(el('p', {}, [el('i', { class: `punto ${est.clase}`, 'aria-hidden': 'true' }), est.texto]))
  const acciones = el('div', { class: 'ubicacion-acciones' })
  const mapa = linkSeguro(n.mapaUrl || '')
  if (mapa) acciones.append(el('a', { class: 'btn btn-rojo', href: mapa, 'data-externo': '1', target: '_blank', rel: 'noopener' }, [icono('map-pin', 18), 'Abrir en Google Maps']))
  acciones.append(el('a', { class: 'btn btn-wa', href: wa(t('whatsappGeneral')) }, [icono('whatsapp', 18), t('whatsapp')]))
  const ig = linkSeguro(n.redes?.ig || '')
  if (ig) {
    const usuario = '@' + (ig.replace(/\/+$/, '').split('/').pop() || 'instagram')
    acciones.append(el('a', { class: 'btn btn-sec', href: ig, 'data-externo': '1', target: '_blank', rel: 'noopener' }, [icono('instagram', 18), usuario]))
  }
  info.append(acciones)
  info.append(el('h3', {}, [t('horariosTitulo')]))
  info.append(tablaHorarios())
  grid.append(info)
  const embed = linkSeguro(n.mapaEmbed || '')
  if (embed) grid.append(el('iframe', { class: 'mapa-embed', src: embed, title: 'Mapa: ' + n.direccion, loading: 'lazy', referrerpolicy: 'no-referrer-when-downgrade', allowfullscreen: true }))
  sec.append(grid)
  return sec
}

function seccionResenas(): HTMLElement | null {
  const r = getDatos()!.config.resenas
  if (!r?.puntaje || !r.cantidad) return null
  const url = linkSeguro(r.url || '')
  const sec = el('section', { class: 'seccion', id: 'resenas' })
  sec.append(kickerHome('Reseñas'), el('h2', { class: 'titulo' }, ['Lo que dicen en Google']))
  const puntaje = Number(r.puntaje).toFixed(1).replace('.', ',')
  const badge = el(url ? 'a' : 'div', { class: 'badge-google', href: url || undefined, 'data-externo': url ? '1' : undefined, target: url ? '_blank' : undefined, rel: url ? 'noopener' : undefined })
  badge.append(el('span', { class: 'estrellas', 'aria-hidden': 'true' }, ['★★★★★']), el('strong', {}, [`${puntaje} estrellas · ${r.cantidad} reseñas`]), el('span', {}, ['en Google']))
  sec.append(badge)
  const lista = el('div', { class: 'resenas' })
  for (const op of r.testimonios ?? []) {
    const card = el('article', { class: 'resena' })
    const n = Math.max(1, Math.min(5, op.estrellas ?? 5))
    card.append(el('div', { class: 'estrellas', 'aria-label': `${n} de 5 estrellas` }, ['★'.repeat(n)]))
    card.append(el('p', {}, [op.texto]))
    card.append(el('div', { class: 'resena-autor' }, [el('strong', {}, [op.nombre]), op.detalle ? el('small', {}, [op.detalle]) : null]))
    lista.append(card)
  }
  if (lista.childElementCount) sec.append(lista)
  if (url) sec.append(el('p', {}, [el('a', { href: url, 'data-externo': '1', target: '_blank', rel: 'noopener' }, ['Ver todas las reseñas en Google'])]))
  return sec
}

/** Cadena de bici con las ofertas colgadas: mismos productos y criterio que «Ofertas y promociones». Sin ofertas, no se muestra. */
function seccionCadenaHome(): HTMLElement | null {
  const ofertas = productosConPromo().slice(0, 8)
  return seccionCadenaOfertas(ofertas.length, (i) => colganteOferta(ofertas[i % ofertas.length]))
}

function colganteOferta(p: Producto): HTMLElement {
  const precio = resolverPrecio(p, getDatos()!.promos)
  const card = el('a', { class: 'cadena-ofertas__card', href: `/producto/${p.slug}` })
  card.append(fotoBox(p, 'mini'))
  const cat = getDatos()!.categorias[p.catId]
  if (cat) card.append(el('span', { class: 'pb-card-cat' }, [cat.nombreCorto || cat.nombre]))
  if (etiquetaPromo(precio) === 'oferta') card.append(el('span', { class: 'badge' }, [tx('ofertaBadge', { n: precio.porcentaje })]))
  card.append(el('div', { class: 'nombre-prod' }, [p.nombre]))
  const variantes = p.variantes ? Object.values(p.variantes) : []
  const precioEl = el('div', { class: 'precio' })
  precioEl.append(variantes.length ? `Desde ${formatPrecio(Math.min(...variantes.map((v) => v.precio ?? p.precio)))}` : formatPrecio(precio.precio))
  if (!variantes.length && precio.precio < precio.lista) precioEl.append(el('span', { class: 'antes' }, [formatPrecio(precio.lista)]))
  card.append(precioEl)
  return card
}

function seccionTaller(): HTMLElement {
  const s = getDatos()!.config.servicios
  const completo = s?.paquetes?.find((p) => p.id === 'completo')
  const sec = el('section', { class: 'seccion', id: 'taller' })
  const banda = el('div', { class: 'banda-service' })
  banda.append(kickerHome('Servicio técnico'), el('h2', { class: 'titulo', style: 'color:#fff' }, ['Taller y reparaciones']))
  const grid = el('div', { class: 'taller-grid' })
  grid.append(el('div', { class: 'taller-card' }, [
    el('strong', {}, ['Service completo']),
    el('div', { class: 'taller-precio' }, [completo?.precioDesde ? formatPrecio(completo.precioDesde) : t('desdePrecio')]),
    el('small', {}, [completo?.nota || 'Mano de obra. Los repuestos se cotizan aparte.']),
  ]))
  grid.append(el('div', { class: 'taller-card' }, [
    el('strong', {}, ['Presupuesto']),
    el('div', { class: 'taller-precio' }, ['Sin cargo']),
    el('small', {}, ['Te decimos qué necesita tu bici y cuánto sale.']),
  ]))
  banda.append(grid)
  const acciones = el('div', { class: 'taller-acciones' })
  acciones.append(el('a', { class: 'btn btn-rojo', href: '/servicios/turno' }, [t('pedirTurnoBtn')]))
  acciones.append(el('a', { class: 'btn btn-wa', href: waCompat() }, [icono('whatsapp', 18), 'Consultar compatibilidad y colocación']))
  acciones.append(el('a', { href: '/servicios', style: 'color:#fff' }, ['Ver todos los servicios']))
  banda.append(acciones)
  sec.append(banda)
  return sec
}

function esExterno(href: string) {
  return href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')
}

export function arrancar() {
  const skip = document.querySelector('.skip')
  if (skip) skip.textContent = 'Saltar al contenido'
  document.body.addEventListener('click', onClick)
  document.body.addEventListener('submit', onSubmit)
  window.addEventListener('popstate', () => pintar())
  onCambio(() => {
    document.querySelectorAll<HTMLElement>('[data-carrito]').forEach((btn) => {
      const n = cantidadCarrito()
      let badge = btn.querySelector('.contador')
      if (!n) badge?.remove()
      else {
        if (!badge) {
          badge = el('span', { class: 'contador' })
          btn.append(badge)
        }
        badge.textContent = String(n)
      }
      btn.setAttribute('aria-label', `${t('carritoBtn')} ${n}`)
    })
    if (document.getElementById('drawer-carrito')) abrirCarrito(false)
  })
  let compacto = false
  window.addEventListener('scroll', () => {
    const on = window.scrollY > 8
    if (on !== compacto) {
      compacto = on
      document.body.classList.toggle('compacto', on)
    }
  })
  if (!sessionStorage.getItem('pb_visita')) {
    sessionStorage.setItem('pb_visita', '1')
    // La visita solo se registra contra una API del mismo origen: si VITE_API_ORIGIN apunta a otro host
    // (p. ej. la tienda en Cloudflare Pages → punto-bici.netlify.app) el POST falla por CORS y ensucia consola/red.
    let apiMismoOrigen = true
    try {
      apiMismoOrigen = !API || new URL(API, location.origin).origin === location.origin
    } catch {
      apiMismoOrigen = false
    }
    if (apiMismoOrigen) fetch(API + '/api/registrar-visita', { method: 'POST' }).catch(() => {})
  }
  void cargarDatos().then(() => pintar())
  pintar()
}

function onClick(e: MouseEvent) {
  const target = e.target as HTMLElement
  const a = target.closest('a')
  if (a instanceof HTMLAnchorElement && a.href && !a.hasAttribute('data-externo')) {
    const url = new URL(a.href, location.origin)
    if (url.origin === location.origin && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault()
      navegar(sinBase(url.pathname) + url.search + url.hash)
      return
    }
  }
  const agregar = target.closest<HTMLElement>('[data-agregar]')
  if (agregar) {
    e.preventDefault()
    const id = agregar.dataset.agregar!
    const p = productoPorId(id)
    if (!p) return
    agregarCarrito(id, undefined, 1)
    festejarAgregado(agregar, p, agregar.closest<HTMLElement>('.card'))
    toast(tx('agregarAviso', { nombre: p.nombre }), t('verCarrito'), () => abrirCarrito(true))
    return
  }
  if (target.closest('[data-carrito]')) {
    e.preventDefault()
    abrirCarrito(true)
  }
  if (target.closest('[data-menu]')) {
    e.preventDefault()
    abrirMenu()
  }
  if (target.closest('[data-cerrar]')) {
    cerrarPaneles()
  }
  const flecha = target.closest<HTMLButtonElement>('[data-flecha]')
  if (flecha) {
    e.preventDefault()
    e.stopPropagation()
    const id = flecha.dataset.flecha!
    if (window.innerWidth >= 1024) {
      megaId = megaId === id ? null : id
      pintarMega()
      flecha.focus()
    } else {
      const sub = document.getElementById('sub-' + id)
      const abierto = sub?.hasAttribute('hidden')
      const padre = flecha.dataset.padre || ''
      document.querySelectorAll<HTMLElement>('[data-subde="' + padre + '"]').forEach((n) => n.setAttribute('hidden', ''))
      document.querySelectorAll<HTMLButtonElement>(`[data-flecha][data-padre="${padre}"]`).forEach((b) => {
        if (b === flecha) return
        b.setAttribute('aria-expanded', 'false')
        b.setAttribute('aria-label', tx('mostrarSub', { nombre: b.dataset.nombre || '' }))
      })
      if (abierto) sub?.removeAttribute('hidden')
      const exp = !sub?.hasAttribute('hidden')
      flecha.setAttribute('aria-expanded', String(exp))
      flecha.setAttribute('aria-label', tx(exp ? 'ocultarSub' : 'mostrarSub', { nombre: flecha.dataset.nombre || '' }))
    }
  }
  if (target.closest('[data-sin-alcance]')) {
    e.preventDefault()
    sinAlcance = true
    const limpia = urlSinAmbito(ruta(), location.search)
    if (limpia !== ruta() + location.search) navegar(limpia, true)
    else pintar()
  }
  const sug = target.closest<HTMLElement>('[data-sug]')
  if (sug?.dataset.sug) {
    e.preventDefault()
    navegar(sug.dataset.sug)
  }
}

function onSubmit(e: Event) {
  const form = e.target as HTMLFormElement
  if (form.id === 'busca' || form.id === 'busca-movil') {
    e.preventDefault()
    const q = borrador.trim()
    const amb = alcanceActual()
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (amb) params.set('ambito', amb.slug)
    navegar('/buscar' + (params.toString() ? `?${params}` : ''))
  }
}

function navegar(url: string, reemplazar = false) {
  if (url === ruta() + location.search) {
    cerrarPaneles()
    return
  }
  if (reemplazar) history.replaceState({}, '', conBase(url))
  else history.pushState({}, '', conBase(url))
  cerrarPaneles()
  pintar()
  window.scrollTo(0, 0)
}

function pintar() {
  limpiarAnimaciones()
  desmontar()
  desmontar = () => {}
  soltarFoco?.()
  soltarFoco = null
  const app = document.getElementById('app')
  if (!app) return
  vaciar(app)
  const datos = getDatos()
  if (!datos && !getError()) {
    app.append(el('main', { id: 'contenido' }, [el('p', { class: 'contenedor' }, [t('cargando') || 'Cargando…'])]))
    return
  }
  if (!datos) {
    app.append(
      el('main', { id: 'contenido', class: 'contenedor pagina' }, [
        el('h1', { class: 'h1' }, [t('errorCarga') || 'No pudimos cargar la tienda.']),
        el('button', { class: 'btn btn-rojo', type: 'button' }, [t('reintentar') || 'Reintentar']),
      ]),
    )
    app.querySelector('button')?.addEventListener('click', () => void cargarDatos())
    return
  }
  if (ruta() !== ultimaRuta) {
    sinAlcance = false
    ultimaRuta = ruta()
  }
  const redir = redireccion()
  if (redir) {
    navegar(redir, true)
    return
  }
  aplicarColores()
  const minimo = esMinimo()
  document.body.classList.toggle('minimo', minimo)
  document.body.classList.toggle('sin-bottom', minimo || esFicha())
  const aviso = document.getElementById('aviso')
  if (aviso) {
    vaciar(aviso)
    if (!minimo && datos.config.aviso?.activo && datos.config.aviso.texto && !sessionStorage.getItem('pb_aviso_off')) {
      const bar = el('div', { class: 'aviso-top', role: 'status' })
      bar.append(el('span', {}, [datos.config.aviso.texto]), el('button', { class: 'btn btn-sec', type: 'button' }, [t('cerrar')]))
      bar.querySelector('button')?.addEventListener('click', () => {
        sessionStorage.setItem('pb_aviso_off', '1')
        vaciar(aviso)
      })
      aviso.append(bar)
    }
  }
  if (!navigator.onLine) app.append(el('div', { class: 'aviso-top', role: 'status' }, [t('sinConexionBanner')]))
  app.append(minimo ? shellMinimo() : shell())
  const main = el('main', { id: 'contenido' })
  app.append(main)
  renderPagina(main)
  document.body.classList.toggle('en-showroom', ruta() === '/')
  if (ruta() !== '/') {
    iniciarAnimaciones(main, ruta())
    iniciarAnimacionScroll(main)
    iniciarCadenaOfertas(main)
  }
  if (!minimo) {
    app.append(footer())
    app.append(bottom())
  }
  if (esFicha()) app.append(barraFicha())
  document.title = tituloDoc()
  const desc = document.querySelector('meta[name="description"]')
  if (desc) desc.setAttribute('content', descripcionDoc())
  const canon = document.querySelector('link[rel="canonical"]') || document.head.appendChild(document.createElement('link'))
  canon.setAttribute('rel', 'canonical')
  canon.setAttribute('href', location.origin + location.pathname)
  const robots = document.querySelector('meta[name="robots"]') || document.head.appendChild(document.createElement('meta'))
  robots.setAttribute('name', 'robots')
  const noindex = /\/(checkout|pago|pedido|buscar)/.test(ruta()) || location.search.length > 0
  robots.setAttribute('content', noindex ? 'noindex' : 'index,follow')
  requestAnimationFrame(() => foco(main))
}

function esMinimo() {
  return ruta() === '/checkout' || ruta().startsWith('/pago/')
}
function esFicha() {
  return ruta().startsWith('/producto/')
}

function aplicarColores() {
  const c = getDatos()?.config.colores ?? {}
  const root = document.documentElement
  if (c.rojo && /^#[0-9A-Fa-f]{6}$/.test(c.rojo)) root.style.setProperty('--pb-rojo', c.rojo)
  if (c.negro && /^#[0-9A-Fa-f]{6}$/.test(c.negro)) root.style.setProperty('--pb-negro', c.negro)
  if (c.carbon && /^#[0-9A-Fa-f]{6}$/.test(c.carbon)) root.style.setProperty('--pb-carbon', c.carbon)
  if (c.tinta && /^#[0-9A-Fa-f]{6}$/.test(c.tinta)) root.style.setProperty('--pb-tinta', c.tinta)
  if (c.wa && /^#[0-9A-Fa-f]{6}$/.test(c.wa)) root.style.setProperty('--pb-wa', c.wa)
  for (const [k, v] of Object.entries(variablesDiseno(getDatos()?.config.diseno))) root.style.setProperty(k, v)
}

function textoAbierto(): { texto: string; clase: string } {
  const d = getDatos()!
  const e = estadoLocal(partesAR(), d.config.horarios, d.config.cierres ?? {})
  if (e.codigo === 'abierto') return { texto: tx('abierto', { hora: horaCorta(e.hasta || '') }), clase: '' }
  if (e.codigo === 'por_cerrar') return { texto: tx('cierraPronto', { hora: horaCorta(e.hasta || '') }), clase: 'pronto' }
  if (e.codigo === 'feriado') {
    const [cuando, hora] = (e.cuando || 'mañana|08:30').split('|')
    return { texto: tx('feriado', { motivo: (e.motivo || '').toLowerCase(), cuando, hora: horaCorta(hora || '08:30') }), clase: 'cerrado' }
  }
  if (e.cuando === 'hoy') return { texto: tx('cerradoHoy', { hora: horaCorta(e.abre || '08:30') }), clase: 'cerrado' }
  const [cuando, hora] = (e.cuando || 'mañana|08:30').split('|')
  return { texto: tx('cerradoCuando', { cuando, hora: horaCorta(hora || '08:30') }), clase: 'cerrado' }
}

function logo(): HTMLElement {
  const d = getDatos()!
  const a = el('a', { class: 'logo', href: '/', 'aria-label': d.config.negocio.nombre })
  const dz = d.config.diseno
  const logoRef = dz?.logoModo === 'texto' ? undefined : dz?.logoModo === 'imagen' && dz.logo ? dz.logo : d.config.logo
  const foto = urlFoto(logoRef ?? undefined, cloud(), 'mini')
  if (foto) {
    // Cualquier formato (PNG, JPG, SVG, WebP…): se ajusta a la barra sin deformarse (ver .logo-img).
    const img = el('img', { src: foto, alt: logoRef?.alt || d.config.negocio.nombre, class: 'logo-img', decoding: 'async', fetchpriority: 'high' })
    a.append(img)
    return a
  }
  const marca = el('span', { class: 'logo-marca' })
  const linea = el('strong')
  const txt = { ...(d.config.logo ?? {}), ...(dz?.marca ?? {}) }
  linea.append(txt.linea1 || d.config.negocio.nombre)
  if (txt.acento) linea.append(el('span', {}, [txt.acento]))
  marca.append(linea)
  if (txt.bajada) marca.append(el('small', {}, [txt.bajada]))
  a.append(icono('bike', 28), marca)
  return a
}

function buscaBox(desk: boolean): HTMLElement {
  const amb = alcanceActual()
  const wrap = el('form', { class: 'busca', id: desk ? 'busca' : 'busca-movil', role: 'search' })
  if (!desk) wrap.id = 'busca-movil'
  if (desk) wrap.id = 'busca'
  const inputId = desk ? 'q' : 'q-movil'
  if (amb) {
    const chip = el('span', { class: 'chip-alcance' })
    chip.append(tx('alcance', { nombre: amb.nombreCorto || amb.nombre }))
    chip.append(el('button', { type: 'button', 'data-sin-alcance': '1', 'aria-label': t('quitarAlcance') }, ['×']))
    wrap.append(chip)
  }
  const input = el('input', {
    id: inputId,
    type: 'search',
    name: 'q',
    autocomplete: 'off',
    role: 'combobox',
    'aria-expanded': 'false',
    'aria-controls': desk ? 'lista-sug' : 'lista-sug-m',
    'aria-autocomplete': 'list',
    placeholder: amb ? tx('buscarEn', { nombre: amb.nombreCorto || amb.nombre }) : t('buscarPlaceholder'),
    value: borrador,
  }) as HTMLInputElement
  wrap.append(input)
  wrap.append(el('button', { class: 'icono-btn', type: 'submit', 'aria-label': t('buscar') }, [icono('search', 22)]))
  const panel = el('div', { class: 'sugerencias oculto', id: desk ? 'lista-sug' : 'lista-sug-m', role: 'listbox' })
  wrap.append(panel)
  let timer = 0
  let activo = -1
  const cerrar = () => {
    panel.classList.add('oculto')
    input.setAttribute('aria-expanded', 'false')
    activo = -1
  }
  const pintarSug = () => {
    vaciar(panel)
    const q = input.value.trim()
    if (q.length < 2) {
      cerrar()
      return
    }
    const d = getDatos()!
    const ambNow = alcanceActual()
    const ids = ambNow ? descendientes(listaCategorias(d.categorias), ambNow.id) : null
    const res = buscarIndice(d.indice, q, d.config.sinonimos, {
      ambitoIds: ids,
      categorias: listaCategorias(d.categorias).filter((c) => c.tipo !== 'enlace'),
    })
    panel.classList.remove('oculto')
    input.setAttribute('aria-expanded', 'true')
    if (res.correccion) {
      const href = `/buscar?q=${encodeURIComponent(res.correccion)}${ambNow ? `&ambito=${ambNow.slug}` : ''}`
      panel.append(el('button', { type: 'button', class: 'sug-item', 'data-sug': href }, [tx('quisisteDecir', { q: res.correccion })]))
    }
    res.items.slice(0, 6).forEach((it, i) => {
      const b = el('a', { class: 'sug-item', href: `/producto/${it.slug}`, role: 'option', id: `sug-${i}` })
      const txt = el('span')
      txt.append(el('strong', {}, [it.nombre]))
      txt.append(el('small', {}, [` ${it.catNombre} · ${formatPrecio(it.precio)}`]))
      b.append(txt)
      panel.append(b)
      const ubicacion = enlaceGondolaBusqueda(d.productos.find((p) => p.id === it.id))
      if (ubicacion) {
        ubicacion.style.padding = '0 12px 8px'
        panel.append(ubicacion)
      }
    })
    res.categorias.slice(0, 4).forEach((c) => {
      panel.append(el('a', { class: 'sug-item', href: `/categoria/${c.ruta}`, role: 'option' }, [`${c.nombre}${c.padre ? ' · ' + c.padre : ''}`]))
    })
    const hrefTodos = `/buscar?q=${encodeURIComponent(q)}${ambNow ? `&ambito=${ambNow.slug}` : ''}`
    const n = res.items.length
    panel.append(
      el('a', { class: 'sug-item', href: hrefTodos }, [
        ambNow ? tx('verResultadosAmbito', { n, q, nombre: ambNow.nombre }) : tx('verResultados', { n, q }),
      ]),
    )
    if (ambNow) panel.append(el('a', { class: 'sug-item', href: `/buscar?q=${encodeURIComponent(q)}` }, [tx('buscarEnToda', { q })]))
    const vivos = panel.querySelectorAll('[role="option"],a,button')
    input.setAttribute('aria-label', tx('sugerencias', { n: vivos.length }))
  }
  input.addEventListener('input', () => {
    borrador = input.value
    window.clearTimeout(timer)
    timer = window.setTimeout(pintarSug, 150)
  })
  input.addEventListener('keydown', (ev) => {
    const opts = [...panel.querySelectorAll<HTMLElement>('a,button')]
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault()
      if (!opts.length) return
      activo = ev.key === 'ArrowDown' ? Math.min(opts.length - 1, activo + 1) : Math.max(0, activo - 1)
      opts.forEach((o, i) => o.setAttribute('aria-selected', String(i === activo)))
      opts[activo]?.focus()
    }
    if (ev.key === 'Escape') cerrar()
  })
  if (!desk) {
    /* el form móvil no debe duplicar el id busca */
  }
  const onDoc = (ev: MouseEvent) => {
    if (!wrap.contains(ev.target as Node)) cerrar()
  }
  document.addEventListener('click', onDoc)
  desmontar = ((prev) => () => {
    prev()
    document.removeEventListener('click', onDoc)
    window.clearTimeout(timer)
  })(desmontar)
  return wrap
}

function shell(): HTMLElement {
  const d = getDatos()!
  const est = textoAbierto()
  const frag = el('div')
  const barra = el('div', { class: 'barra sobre-oscuro' })
  const estTxt = el('span')
  estTxt.append(el('i', { class: `punto ${est.clase}`, 'aria-hidden': 'true' }))
  estTxt.append(est.texto)
  barra.append(estTxt)
  barra.append(el('span', { class: 'resto' }, [d.config.negocio.direccion]))
  const redes = el('span', { class: 'resto', style: 'margin-left:auto;display:flex;gap:8px' })
  redes.append(...redesLinks())
  barra.append(redes)
  frag.append(barra)
  const cab = el('header', { class: 'cabecera sobre-oscuro' })
  // Tres zonas: izquierda (menú / buscador), logo al centro y a la derecha cuenta y carrito.
  const fila = el('div', { class: 'fila-header fila-centrada' })
  const izq = el('div', { class: 'fh-izq' })
  izq.append(el('button', { class: 'icono-btn menu-btn', type: 'button', 'data-menu': '1', 'aria-label': t('menu') }, [icono('menu')]))
  const deskBusca = el('div', { class: 'busca-desk', style: 'flex:1;display:none' })
  izq.append(deskBusca)
  fila.append(izq)
  fila.append(logo())
  const der = el('div', { class: 'fh-der' })
  der.append(el('a', { class: 'cuenta-desk', href: '/pedido' }, [icono('user', 20), t('miPedido')]))
  der.append(el('a', { class: 'icono-btn cuenta-movil', href: '/pedido', 'aria-label': t('miPedido') }, [icono('user')]))
  const cart = el('button', { class: 'icono-btn', type: 'button', 'data-carrito': '1', 'aria-label': `${t('carritoBtn')} ${cantidadCarrito()}` })
  cart.append(icono('shopping-cart'))
  if (cantidadCarrito()) cart.append(el('span', { class: 'contador' }, [String(cantidadCarrito())]))
  der.append(cart)
  fila.append(der)
  cab.append(fila)
  const movil = el('div', { class: 'busca-wrap' })
  movil.append(buscaBox(false))
  cab.append(movil)
  cab.append(cintaHorario(d.config.horarios, d.config.cierres ?? {}))
  frag.append(cab)
  frag.append(navDesk())
  requestAnimationFrame(() => {
    const slot = document.querySelector('.busca-desk')
    if (slot && !slot.childElementCount && window.matchMedia('(min-width: 1024px)').matches) {
      slot.append(buscaBox(true))
      ;(slot as HTMLElement).style.display = 'block'
    }
  })
  return frag
}

function shellMinimo(): HTMLElement {
  const cab = el('header', { class: 'cabecera sobre-oscuro' })
  const fila = el('div', { class: 'fila-header contenedor' })
  fila.append(logo())
  fila.append(el('strong', { style: 'margin-left:12px' }, [t('compraSegura')]))
  fila.append(el('a', { href: '/productos', style: 'margin-left:auto;color:#fff' }, [t('volverCarrito')]))
  cab.append(fila)
  return cab
}

function hijosVisibles(parent: string | null): Categoria[] {
  const d = getDatos()!
  const lista = listaCategorias(d.categorias)
  const mapa = porId(d.categorias)
  return hijosDe(lista, parent).filter((c) => visibleEnTienda(c, lista, d.productos, mapa))
}

function navDesk(): HTMLElement {
  const nav = el('nav', { class: 'nav-desk', 'aria-label': t('principal') })
  const cont = el('div', { class: 'contenedor', style: 'position:relative' })
  const deps = hijosVisibles(null)
  for (const dep of deps) {
    const item = el('div', { class: 'nav-item' })
    const href = dep.tipo === 'enlace' ? linkSeguro(dep.href) || '/' : `/categoria/${dep.ruta}`
    const link = el('a', { href }, [dep.nombreCorto || dep.nombre])
    if (ruta() === href || ruta().startsWith(href + '/')) link.setAttribute('aria-current', 'page')
    item.append(link)
    const hijos = dep.tipo === 'enlace' ? [] : hijosVisibles(dep.id)
    if (hijos.length) {
      item.append(
        el('button', {
          type: 'button',
          class: 'flecha',
          'data-flecha': dep.id,
          'data-nombre': dep.nombre,
          'aria-expanded': String(megaId === dep.id),
          'aria-controls': 'mega',
          'aria-label': tx(megaId === dep.id ? 'ocultarSub' : 'mostrarSub', { nombre: dep.nombre }),
        }, [icono('chevron-down', 18)]),
      )
    }
    cont.append(item)
  }
  for (const extra of getDatos()!.config.navExtra ?? []) {
    if (extra.href === '/' || extra.href === '/productos') continue
    cont.append(el('a', { href: extra.href, style: 'font-weight:600;text-decoration:none;padding:8px;min-height:44px;display:inline-flex;align-items:center' }, [extra.texto]))
  }
  const w = wa(t('whatsappGeneral'))
  cont.append(el('a', { class: 'btn btn-wa', href: w, style: 'margin-left:auto' }, [icono('whatsapp', 18), t('whatsapp')]))
  nav.append(cont)
  const mega = el('div', { id: 'mega', class: 'mega oculto' })
  nav.append(mega)
  nav.addEventListener('mouseenter', () => {}, true)
  let abrirT = 0
  let cerrarT = 0
  nav.addEventListener('mouseover', (ev) => {
    const item = (ev.target as HTMLElement).closest('.nav-item')
    const id = item?.querySelector<HTMLElement>('[data-flecha]')?.dataset.flecha
    if (!id) return
    window.clearTimeout(cerrarT)
    window.clearTimeout(abrirT)
    abrirT = window.setTimeout(() => {
      megaId = id
      pintarMega()
    }, 120)
  })
  nav.addEventListener('mouseleave', () => {
    window.clearTimeout(abrirT)
    cerrarT = window.setTimeout(() => {
      megaId = null
      pintarMega()
    }, 250)
  })
  nav.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && megaId) {
      ev.preventDefault()
      const id = megaId
      megaId = null
      pintarMega()
      document.querySelector<HTMLButtonElement>(`[data-flecha="${id}"]`)?.focus()
    }
  })
  desmontar = ((prev) => () => {
    prev()
    window.clearTimeout(abrirT)
    window.clearTimeout(cerrarT)
  })(desmontar)
  requestAnimationFrame(pintarMega)
  return nav
}

function pintarMega() {
  const mega = document.getElementById('mega')
  if (!mega) return
  vaciar(mega)
  document.querySelectorAll<HTMLButtonElement>('.nav-desk [data-flecha]').forEach((b) => {
    const on = b.dataset.flecha === megaId
    b.setAttribute('aria-expanded', String(on))
  })
  if (!megaId) {
    mega.classList.add('oculto')
    return
  }
  const dep = getDatos()?.categorias[megaId]
  if (!dep) return
  mega.classList.remove('oculto')
  const cont = el('div', { class: 'contenedor' })
  cont.append(el('a', { class: 'ver-todo', href: `/categoria/${dep.ruta}` }, [tx('verTodo', { nombre: dep.nombre })]))
  const grid = el('div', { class: 'mega-grid' })
  const izq = el('div')
  const der = el('div', { id: 'mega-der' })
  const hijos = hijosVisibles(dep.id)
  const mostrarDer = (id: string) => {
    izq.querySelectorAll<HTMLButtonElement>('[data-mega]').forEach((b) => {
      const on = b.dataset.mega === id
      b.setAttribute('aria-expanded', String(on))
      b.setAttribute('aria-label', tx(on ? 'ocultarSub' : 'mostrarSub', { nombre: b.dataset.nombre || '' }))
    })
    vaciar(der)
    const cat = getDatos()!.categorias[id]
    der.append(el('a', { class: 'ver-todo', href: `/categoria/${cat.ruta}` }, [tx('verTodo', { nombre: cat.nombre })]))
    const box = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px' })
    for (const n of hijosVisibles(id)) box.append(el('a', { href: `/categoria/${n.ruta}`, style: 'min-height:44px;display:inline-flex;align-items:center;padding:0 8px' }, [n.nombre]))
    der.append(box)
  }
  hijos.forEach((h, i) => {
    const fila = el('div', { class: 'fila-cat' })
    fila.append(el('a', { href: `/categoria/${h.ruta}` }, [h.nombre]))
    if (hijosVisibles(h.id).length) {
      fila.append(
        el('button', {
          type: 'button',
          class: 'flecha',
          'data-mega': h.id,
          'data-nombre': h.nombre,
          'aria-label': tx('mostrarSub', { nombre: h.nombre }),
          'aria-expanded': 'false',
        }, [icono('chevron-right', 18)]),
      )
      fila.querySelector('button')?.addEventListener('click', () => mostrarDer(h.id))
      fila.addEventListener('mouseenter', () => mostrarDer(h.id))
    }
    izq.append(fila)
    if (i === 0 && hijosVisibles(h.id).length) requestAnimationFrame(() => mostrarDer(h.id))
  })
  grid.append(izq, der)
  cont.append(grid)
  mega.append(cont)
}

function bottom(): HTMLElement {
  const nav = el('nav', { class: 'bottom', 'aria-label': t('secciones') })
  for (const item of getDatos()!.config.navInferior ?? []) {
    const a = el('a', { href: item.href })
    if (ruta() === item.href) a.classList.add('activo')
    a.append(icono(item.icono || 'circle', 22))
    a.append(item.texto)
    nav.append(a)
  }
  return nav
}

function footer(): HTMLElement {
  const d = getDatos()!
  const f = el('footer', { class: 'footer' })
  const cont = el('div', { class: 'contenedor footer-grid' })
  const tienda = el('div')
  tienda.append(el('h3', {}, [t('categorias') || 'Tienda']))
  for (const dep of hijosVisibles(null)) {
    const href = dep.tipo === 'enlace' ? linkSeguro(dep.href) || '/' : `/categoria/${dep.ruta}`
    tienda.append(el('div', {}, [el('a', { href }, [dep.nombre])]))
    if (dep.tipo !== 'enlace') {
      for (const h of hijosVisibles(dep.id)) tienda.append(el('div', {}, [el('a', { href: `/categoria/${h.ruta}` }, [h.nombre])]))
    }
  }
  const ayuda = el('div')
  ayuda.append(el('h3', {}, ['Ayuda']))
  const links: [string, string][] = [
    ['Cómo comprar', '/como-comprar'],
    ['Envíos y retiro', '/envios-y-retiro'],
    ['Medios de pago', '/medios-de-pago'],
    ['Cambios y garantía', '/cambios-y-garantia'],
    ['Preguntas frecuentes', '/preguntas-frecuentes'],
    [t('seguirPedido'), '/pedido'],
  ]
  for (const [texto, href] of links) ayuda.append(el('div', {}, [el('a', { href }, [texto])]))
  const local = el('div')
  local.append(el('h3', {}, [d.config.negocio.nombre]))
  local.append(el('p', {}, [d.config.negocio.direccion]))
  local.append(el('p', {}, [textoAbierto().texto]))
  if (linkSeguro(d.config.negocio.mapaUrl || '')) local.append(el('p', {}, [el('a', { href: linkSeguro(d.config.negocio.mapaUrl || '') || '/contacto', 'data-externo': '1', target: '_blank', rel: 'noopener' }, ['Abrir en Google Maps'])]))
  if (d.config.negocio.whatsapp) local.append(el('p', {}, [el('a', { href: wa(t('whatsappGeneral')) }, ['WhatsApp ' + formatoWa(d.config.negocio.whatsapp)])]))
  if (linkSeguro(d.config.negocio.redes?.ig || '')) local.append(el('p', {}, [el('a', { href: linkSeguro(d.config.negocio.redes?.ig || '') || '/', 'data-externo': '1', target: '_blank', rel: 'noopener' }, ['Instagram @' + ((d.config.negocio.redes?.ig || '').replace(/\/+$/, '').split('/').pop() || '')])]))
  if (d.config.negocio.telefono) local.append(el('p', {}, [el('a', { href: `tel:${d.config.negocio.telefono}` }, [d.config.negocio.telefono])]))
  if (d.config.negocio.email) local.append(el('p', {}, [el('a', { href: `mailto:${d.config.negocio.email}` }, [d.config.negocio.email])]))
  const legales = el('div')
  legales.append(el('h3', {}, ['Legales']))
  legales.append(el('p', {}, [el('a', { class: 'pie-arrep', href: '/arrepentimiento' }, [t('arrepentimiento')])]))
  legales.append(el('p', {}, [el('a', { href: '/terminos' }, [d.config.legales?.terminos?.titulo || 'Términos'])]))
  legales.append(el('p', {}, [el('a', { href: '/privacidad' }, [d.config.legales?.privacidad?.titulo || 'Privacidad'])]))
  legales.append(el('p', {}, [el('a', { href: 'https://www.argentina.gob.ar/produccion/defensadelconsumidor', 'data-externo': '1', target: '_blank', rel: 'noopener' }, [t('defensa')])]))
  if (d.config.negocio.razonSocial || d.config.negocio.cuit) {
    legales.append(el('p', {}, [`${d.config.negocio.razonSocial || ''} ${d.config.negocio.cuit ? 'CUIT ' + d.config.negocio.cuit : ''}`]))
  }
  cont.append(tienda, ayuda, local, legales)
  f.append(cont)
  const fin = el('div', { class: 'contenedor', style: 'margin-top:24px;font-size:13px' })
  fin.append(el('p', {}, ['Medios de pago: ' + mediosPago().join(' · ')]))
  fin.append(el('p', {}, [t('preciosFinales') + ' ' + t('derechos')]))
  f.append(fin)
  return f
}

function redesLinks(): Node[] {
  const r = getDatos()?.config.negocio.redes
  const out: Node[] = []
  const mapa: [string, string, string][] = [
    [r?.ig || '', 'instagram', 'Instagram'],
    [r?.fb || '', 'facebook', 'Facebook'],
    [r?.tiktok || '', 'tiktok', 'TikTok'],
  ]
  for (const [href, ic, nombre] of mapa) {
    const seguro = linkSeguro(href)
    if (!seguro) continue
    const a = el('a', { href: seguro, 'data-externo': '1', target: '_blank', rel: 'noopener', 'aria-label': nombre })
    a.append(icono(ic, 18), el('span', { class: 'sr' }, [nombre]))
    out.push(a)
  }
  return out
}

function alcanceActual(): Categoria | null {
  const d = getDatos()
  if (!d) return null
  return resolverAlcance({
    pathname: ruta(),
    search: location.search,
    categorias: Object.values(d.categorias),
    sinAlcance,
  })
}

function categoriaActual(): Categoria | null {
  const m = ruta().match(/^\/categoria\/(.+)$/)
  if (!m) return null
  const d = getDatos()
  if (!d) return null
  return Object.values(d.categorias).find((c) => c.ruta === decodeURIComponent(m[1])) ?? null
}

function redireccion(): string | null {
  const r = ruta()
  if (r === '/showroom-3d' || r === '/showroom-3d/') {
    return '/' + location.search + location.hash
  }
  const m = r.match(/^\/categoria\/(.+)$/)
  if (!m || !getDatos()) return null
  const rutaCat = decodeURIComponent(m[1])
  if (Object.values(getDatos()!.categorias).some((c) => c.ruta === rutaCat)) return null
  const map = getDatos()!.redirecciones
  const cola = rutaCat.split('/').pop() || ''
  return map[claveRedireccion(rutaCat)] || map[rutaCat] || map[claveRedireccion(cola)] || map[cola] || null
}

/** visor: al tocar la foto se abre el visor a pantalla completa con estas fotos (por defecto, todas las del producto). */
function fotoBox(p: Producto | { fotos?: Producto['fotos']; nombre: string }, tamano: 'mini' | 'grande' = 'mini', prioridad = false, visor?: { fotos?: FotoRef[] }): HTMLElement {
  const box = el('div', { class: 'foto' })
  const foto = ordenarFotos(p.fotos)[0]
  const url = urlFoto(foto, cloud(), tamano)
  const borrosa = urlFoto(foto, cloud(), 'borrosa')
  if (!url) {
    const ph = el('div', { class: 'ph-foto' })
    ph.append(icono('bike', 32), el('span', {}, [t('fotoPronto')]))
    box.append(ph)
    return box
  }
  if (borrosa) {
    const fondo = el('img', { src: borrosa, alt: '', width: '32', height: '32', 'aria-hidden': 'true', style: 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(0)' })
    box.append(fondo)
  }
  const img = el('img', {
    src: url,
    alt: foto?.alt || p.nombre,
    width: tamano === 'grande' ? '900' : '400',
    height: tamano === 'grande' ? '900' : '400',
    decoding: 'async',
    srcset: srcsetFoto(foto, cloud()),
    sizes: tamano === 'grande' ? '(min-width:1024px) 50vw, 100vw' : '(min-width:1024px) 200px, 45vw',
  })
  if (visor) {
    activarVisor(img, () => {
      const todas = visor.fotos ?? ordenarFotos(p.fotos)
      const lista = todas.map((f) => ({ src: urlFoto(f, cloud(), 'zoom'), alt: f.alt || p.nombre }))
      return { lista, inicio: Math.max(0, todas.indexOf(foto)) }
    })
  } else {
    img.addEventListener('click', () => {
      const zoom = urlFoto(foto, cloud(), 'zoom')
      if (zoom) img.setAttribute('src', zoom)
    })
  }
  if (!prioridad) img.setAttribute('loading', 'lazy')
  else img.setAttribute('fetchpriority', 'high')
  box.append(img)
  // Sacar el fondo borroso cuando la foto nítida ya cargó (si no, se ve en los bordes por object-fit:contain).
  const sacarFondo = () => box.querySelector('img[aria-hidden]')?.remove()
  if (img.complete && img.naturalWidth > 0) sacarFondo()
  else img.addEventListener('load', sacarFondo, { once: true })
  return box
}

function tarjeta(p: Producto, i: number): HTMLElement {
  const d = getDatos()!
  const precio = resolverPrecio(p, d.promos)
  const badge = etiquetaPromo(precio)
  const card = el('article', { class: 'card' })
  const linkFoto = el('a', { href: `/producto/${p.slug}` })
  linkFoto.append(fotoBox(p, 'mini', i < 4, {}))
  card.append(linkFoto)
  if (badge === 'oferta') card.append(el('span', { class: 'badge' }, [tx('ofertaBadge', { n: precio.porcentaje })]))
  else if (badge === 'combo' || p.combo) card.append(el('span', { class: 'badge' }, [t('comboBadge')]))
  else if (p.actualizado && Date.now() - p.actualizado < 30 * 86400000) card.append(el('span', { class: 'badge', style: 'background:#0D0D0D' }, [t('nuevoBadge')]))
  card.append(el('a', { class: 'nombre-prod', href: `/producto/${p.slug}` }, [p.nombre]))
  card.append(el('div', { class: 'dato' }, [p.dato || '']))
  const precioEl = el('div', { class: 'precio' })
  const variantes = p.variantes ? Object.values(p.variantes) : []
  const desde = variantes.length ? Math.min(...variantes.map((v) => v.precio ?? p.precio)) : precio.precio
  precioEl.append(variantes.length ? `Desde ${formatPrecio(desde)}` : formatPrecio(precio.precio))
  if (!variantes.length && precio.precio < precio.lista) precioEl.append(el('span', { class: 'antes' }, [formatPrecio(precio.lista)]))
  card.append(precioEl)
  const cuotas = cuotasParaMostrar(d.config.pagos?.cuotas)
  if (cuotas) card.append(el('div', { class: 'dato' }, [cuotas.sinInteres ? tx('cuotasSin', { n: cuotas.n }) : tx('cuotas', { n: cuotas.n })]))
  if (precio.promo?.hasta && precio.precio < precio.lista) card.append(el('div', { class: 'hasta' }, [tx('hastaEl', { fecha: fechaCorta(precio.promo.hasta) })]))
  const umbral = d.config.stock?.umbralBajo ?? 3
  const stock = stockTotal(p)
  if (stock > 0 && stock <= umbral) card.append(el('div', { class: 'stock-bajo' }, [t('ultimas')]))
  if (stock <= 0) card.append(el('div', { class: 'dato' }, [t('sinStock')]))
  if (variantes.length) card.append(el('a', { class: 'btn btn-oscuro btn-block', href: `/producto/${p.slug}` }, [t('elegirOpciones')]))
  else if (stock <= 0) card.append(el('a', { class: 'btn btn-sec btn-block', href: `/producto/${p.slug}` }, [t('avisar')]))
  else card.append(el('button', { class: 'btn btn-rojo btn-block', type: 'button', 'data-agregar': p.id }, [t('agregar')]))
  return card
}

function renderPagina(main: HTMLElement) {
  const path = ruta()
  if (path === '/') return paginaInicio(main)
  if (path === '/productos') return paginaLista(main, null)
  if (path.startsWith('/categoria/')) return paginaCategoria(main)
  if (path.startsWith('/producto/')) return paginaProducto(main)
  if (path === '/buscar') return paginaBuscar(main)
  if (path === '/ofertas') return paginaOfertas(main)
  if (path === '/servicios') return paginaServicios(main)
  if (path === '/servicios/turno') return paginaTurno(main)
  if (path === '/contacto') return paginaContacto(main)
  if (path === '/nosotros') return paginaNosotros(main)
  if (path === '/checkout') return paginaCheckout(main)
  if (path.startsWith('/pago/')) return paginaPago(main)
  if (path === '/pedido') return paginaPedido(main)
  if (path === '/arrepentimiento') return paginaArrepentimiento(main)
  if (path === '/como-comprar') return paginaProsa(main, 'como')
  const legales: Record<string, string> = {
    '/terminos': 'terminos',
    '/privacidad': 'privacidad',
    '/cambios-y-garantia': 'cambios',
    '/envios-y-retiro': 'envios',
    '/medios-de-pago': 'medios',
    '/preguntas-frecuentes': 'faq',
  }
  if (legales[path]) return paginaLegal(main, legales[path])
  pagina404(main)
}

function gondolaDesdeUrl(): string | null {
  const d = getDatos()
  const dinamica = (id: string | null): id is string =>
    Boolean(id && d && calcularGondolasDinamicas(d).some((g) => g.id === id))
  const desdeQuery = new URLSearchParams(location.search).get('gondola')
  if (esGondolaId(desdeQuery) || dinamica(desdeQuery)) return desdeQuery
  const hash = location.hash.replace(/^#/, '')
  const desdeHash = new URLSearchParams(hash).get('gondola')
  if (esGondolaId(desdeHash) || dinamica(desdeHash)) return desdeHash
  return null
}

function enlaceGondolaBusqueda(p: Producto | undefined): HTMLElement | null {
  const d = getDatos()
  if (!d || !p) return null
  const u = ubicacionGondolaProducto(p, d)
  if (!u) return null
  return el('a', {
    class: 'busqueda-gondola',
    href: u.href,
    style: 'display:block;font-size:13px;line-height:1.35;margin:4px 0;color:inherit;text-decoration:underline;text-underline-offset:2px',
  }, ['Está en la góndola ' + u.label])
}

function paginaInicio(main: HTMLElement) {
  const d = getDatos()!
  const host = el('div', { class: 'sr-host' })
  main.append(host)

  let cancelado = false
  let detenerSuscripcion: (() => void) | null = null
  let showroomHandle: { dispose: () => void; actualizarCatalogo: (cat: ReturnType<typeof armarCatalogoShowroom>) => void } | null = null
  let altoRO: ResizeObserver | null = null
  let drawerMO: MutationObserver | null = null

  const medirAltoShowroom = () => {
    const stage = host.querySelector<HTMLElement>('.sr-stage') ?? host
    const top = Math.max(0, Math.round(stage.getBoundingClientRect().top + window.scrollY))
    const bottom = document.querySelector<HTMLElement>('.bottom')
    let bottomH = 0
    if (bottom) {
      const cs = getComputedStyle(bottom)
      if (cs.display !== 'none' && cs.visibility !== 'hidden') {
        const rect = bottom.getBoundingClientRect()
        bottomH = Math.max(0, Math.round(window.innerHeight - rect.top))
      }
    }
    host.style.setProperty('--sr-top', top + 'px')
    host.style.setProperty('--sr-bottom', bottomH + 'px')
  }

  const syncDrawerOculto = () => {
    const drawer = host.querySelector<HTMLElement>('.sr-drawer')
    if (!drawer) return
    const abierto = drawer.classList.contains('open')
    drawer.setAttribute('aria-hidden', abierto ? 'false' : 'true')
    drawer.inert = !abierto
  }

  const onDlgFocusIn = (e: FocusEvent) => {
    const target = e.target
    if (!(target instanceof HTMLElement)) return
    if (!target.closest('.sr-dlg')) return
    target.focus({ preventScroll: true })
    if (window.scrollY !== 0) window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const onDlgClick = (e: MouseEvent) => {
    const target = e.target
    if (!(target instanceof Element)) return
    if (!target.closest('.sr-dlg-next, .sr-dlg-x')) return
    const btn = target.closest<HTMLElement>('.sr-dlg-next, .sr-dlg-x')
    btn?.focus({ preventScroll: true })
    if (window.scrollY !== 0) window.scrollTo({ top: 0, behavior: 'instant' })
    requestAnimationFrame(() => {
      if (window.scrollY !== 0) window.scrollTo({ top: 0, behavior: 'instant' })
    })
  }

  host.addEventListener('focusin', onDlgFocusIn)
  host.addEventListener('click', onDlgClick)

  desmontar = () => {
    cancelado = true
    detenerSuscripcion?.()
    detenerSuscripcion = null
    altoRO?.disconnect()
    altoRO = null
    drawerMO?.disconnect()
    drawerMO = null
    host.removeEventListener('focusin', onDlgFocusIn)
    host.removeEventListener('click', onDlgClick)
    window.removeEventListener('resize', medirAltoShowroom)
    showroomHandle?.dispose()
    showroomHandle = null
  }

  const catalogoInicial = armarCatalogoShowroom(d)
  const gondolaInicial = gondolaDesdeUrl()

  void import('./showroom/showroom.ts').then(({ montarShowroom }) => {
    if (cancelado) return
    showroomHandle = montarShowroom(host, {
      catalogoInicial,
      gondolaInicial,
      onAgregar(prod) {
        agregarCarrito(prod.id, undefined, 1)
        pulso()
        toast(tx('agregarAviso', { nombre: prod.nombre }), t('verCarrito'), () => abrirCarrito(true))
      },
      onAbrirCarrito() {
        abrirCarrito(true)
      },
    })
    detenerSuscripcion = suscribirCatalogoShowroom((cat) => {
      showroomHandle?.actualizarCatalogo(cat)
    })
    medirAltoShowroom()
    syncDrawerOculto()
    if ('ResizeObserver' in window) {
      altoRO = new ResizeObserver(() => medirAltoShowroom())
      altoRO.observe(document.documentElement)
      const cab = document.querySelector('header.cabecera')
      if (cab) altoRO.observe(cab)
      const barra = document.querySelector('.bottom')
      if (barra) altoRO.observe(barra)
      altoRO.observe(host)
    }
    window.addEventListener('resize', medirAltoShowroom)
    const drawer = host.querySelector('.sr-drawer')
    if (drawer) {
      drawerMO = new MutationObserver(() => syncDrawerOculto())
      drawerMO.observe(drawer, { attributes: true, attributeFilter: ['class'] })
    }
  })

  if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' })
}

function paginaInicioCarrusel(main: HTMLElement) {
  const d = getDatos()!
  const hero = el('section', { class: 'hero', role: 'region', 'aria-roledescription': 'carrusel', 'aria-label': 'Destacados' })
  const track = el('div', { class: 'hero-track' })
  const slides = (d.config.hero ?? []).filter((s) => s.activo !== false).slice(0, 3)
  slides.forEach((s, i) => {
    const slide = el('article', { class: 'slide', role: 'group', 'aria-roledescription': 'diapositiva', 'aria-label': `${i + 1} de ${slides.length}` })
    if (i > 0) slide.setAttribute('inert', '')
    const img = urlFoto(s.imagen, cloud(), 'zoom')
    const foto = el('img', { class: 'slide-portada revelar', src: img || '/img/portada-local.jpg', alt: s.alt || '', width: '1536', height: '1024', decoding: 'async' })
    if (i > 0) foto.setAttribute('loading', 'lazy')
    slide.append(foto)
    const box = el('div', { class: 'slide-texto', style: 'max-width:640px' })
    const titulo = i === 0 ? el('h1', { class: 'revelar' }, [s.titulo]) : el('h2', { class: 'revelar' }, [s.titulo])
    box.append(titulo)
    if (s.subtitulo) box.append(el('p', { class: 'revelar' }, [s.subtitulo]))
    const acciones = el('div', { class: 'revelar', style: 'display:flex;gap:12px;flex-wrap:wrap;align-items:center' })
    if (s.boton && s.botonHref) acciones.append(el('a', { class: 'btn btn-rojo btn-lg', href: linkSeguro(s.botonHref) || '/' }, [s.boton]))
    if (s.enlace && s.enlaceHref) acciones.append(el('a', { href: linkSeguro(s.enlaceHref) || '/', style: 'color:#fff' }, [s.enlace]))
    box.append(acciones)
    slide.append(box)
    track.append(slide)
  })
  hero.append(track)
  const ui = el('div', { class: 'hero-ui' })
  const ir = (i: number) => {
    const ancho = track.clientWidth
    track.scrollTo({ left: ancho * i, behavior: 'smooth' })
  }
  slides.forEach((_, i) => {
    ui.append(el('button', { type: 'button', class: 'punto-slide', 'aria-label': `Ir a la diapositiva ${i + 1}`, 'aria-current': i === 0 ? 'true' : 'false' }))
  })
  ui.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => ir(i)))
  const flechas = el('div', { class: 'flechas-hero' })
  const prev = el('button', { type: 'button', class: 'icono-btn', 'aria-label': 'Anterior' }, [icono('chevron-left')])
  const next = el('button', { type: 'button', class: 'icono-btn', 'aria-label': 'Siguiente' }, [icono('chevron-right')])
  let idx = 0
  const sync = () => {
    idx = Math.round(track.scrollLeft / Math.max(1, track.clientWidth))
    ;[...track.children].forEach((c, i) => {
      if (i === idx) c.removeAttribute('inert')
      else c.setAttribute('inert', '')
    })
    ui.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', String(i === idx)))
  }
  prev.addEventListener('click', () => ir(Math.max(0, idx - 1)))
  next.addEventListener('click', () => ir(Math.min(slides.length - 1, idx + 1)))
  track.addEventListener('scroll', sync)
  hero.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowRight') ir(Math.min(slides.length - 1, idx + 1))
    if (ev.key === 'ArrowLeft') ir(Math.max(0, idx - 1))
  })
  flechas.append(prev, next)
  hero.append(flechas, ui)
  const side = el('div', { class: 'hero-side' })
  for (const at of (d.config.atajos ?? []).slice(0, 3)) {
    side.append(el('a', { href: hrefAtajo(at.href, at.accion) }, [el('strong', {}, [at.titulo]), el('div', {}, [at.texto || ''])]))
  }
  hero.append(side)
  main.append(hero)
  revelarAlEntrar(hero)
  // El foco inicial en <main> desplazaba la página y cortaba el borde superior de la foto: volver arriba al cargar.
  if (window.scrollY === 0) requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' })))
}

/** Departamentos y lo más buscado: orientación temprana, junto a los atajos. */
function seccionDepartamentos(): HTMLElement {
  const d = getDatos()!
  const secCats = el('section', { class: 'seccion' })
  secCats.append(kickerHome('Catálogo'), el('h2', { class: 'titulo' }, [t('departamentos')]))
  const tira = el('div', { class: 'tira' })
  for (const dep of hijosVisibles(null).filter((c) => c.tipo !== 'enlace')) {
  const a = el('a', { class: 'cat-card', href: `/categoria/${dep.ruta}` })
  a.append(icono(dep.icono || 'bike', 28), dep.nombreCorto || dep.nombre)
  tira.append(a)
  }
  secCats.append(el('div', { class: 'tira-wrap' }, [tira]))
  const kMas = kickerHome('Lo más pedido')
  kMas.style.marginTop = '36px'
  secCats.append(kMas, el('h2', { class: 'titulo' }, [t('masBuscados')]))
  const tira2 = el('div', { class: 'tira' })
  const rep = d.categorias.repuestos
  if (rep) {
  for (const h of hijosVisibles(rep.id)) {
    const a = el('a', { class: 'cat-card', href: `/categoria/${h.ruta}` })
    a.append(icono(h.icono || 'wrench', 28), h.nombre)
    tira2.append(a)
  }
  }
  secCats.append(el('div', { class: 'tira-wrap' }, [tira2]))
  return secCats

  }

function restoInicio(main: HTMLElement, cont: HTMLElement, anim: AnimacionesConfig) {
  const d = getDatos()!
  // Orden de la home: rueda → cadena de ofertas → destacados → taller y confianza → galería → reseñas → ubicación.
  // La cadena y la galería ocupan todo el ancho: cortan el contenedor y siguen con uno nuevo.
  const cadena = seccionCadenaHome()
  if (cadena) {
    main.append(cont)
    main.append(cadena)
    cont = el('div', { class: 'contenedor' })
  }
  const dest = d.productos.filter((p) => p.destacado && p.visible !== false).sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)).slice(0, 6)
  const secD = el('section', { class: 'seccion' })
  secD.append(kickerHome('Selección'), el('h2', { class: 'titulo' }, [t('destacados')]))
  const grid = el('div', { class: 'grilla destacados' })
  dest.forEach((p, i) => grid.append(tarjeta(p, i)))
  secD.append(grid)
  secD.append(el('p', {}, [el('a', { class: 'btn btn-sec', href: '/productos', style: 'margin-top:16px' }, [t('verTodos')])]))
  cont.append(secD)
  bannersEn(cont, 'home')
  cont.append(seccionTaller())
  const apiladas = anim.tarjetasApiladas.activo ? seccionTarjetasApiladas(anim) : null
  if (apiladas) cont.append(apiladas)
  const secC = el('section', { class: 'seccion' })
  secC.append(kickerHome('Paso a paso'), el('h2', { class: 'titulo' }, [t('comoTitulo')]))
  const pasos = el('div', { class: 'pasos' })
  ;(d.config.comoComprar ?? []).forEach((p, i) => {
    const card = el('article', { class: 'paso' })
    card.append(el('div', { class: 'paso-num' }, [String(i + 1)]))
    card.append(el('h3', { style: 'margin:0' }, [p.titulo]))
    card.append(el('p', {}, [p.texto]))
    pasos.append(card)
  })
  secC.append(pasos)
  cont.append(secC)
  const secT = el('section', { class: 'seccion', id: 'confianza' })
  const conf = el('div', { class: 'confianza' })
  if ((d.config.confianza ?? []).length) secT.append(kickerHome('Por qué elegirnos'), el('h2', { class: 'titulo' }, ['Comprá con confianza']))
  for (const c of d.config.confianza ?? []) {
    const card = el('article', { class: 'conf' })
    card.append(icono(c.icono || 'shield', 28))
    card.append(el('h3', { style: 'margin:8px 0 4px' }, [c.titulo]))
    card.append(el('p', { style: 'margin:0' }, [c.texto]))
    conf.append(card)
  }
  secT.append(conf)
  cont.append(secT)
  const galeria = anim.galeriaHorizontal.activo ? seccionGaleriaHorizontal(anim) : null
  if (galeria) {
    main.append(cont)
    main.append(galeria)
    cont = el('div', { class: 'contenedor' })
  }
  const resenas = seccionResenas()
  if (resenas) cont.append(resenas)
  cont.append(seccionUbicacion())
  main.append(cont)
  jsonldLocal()
}

/* ───────── Animaciones administrables (config/animaciones) ───────── */

let animCache: { fuente: unknown; cfg: AnimacionesConfig } | null = null
function animaciones(): AnimacionesConfig {
  const fuente = getDatos()?.config.animaciones
  if (!animCache || animCache.fuente !== fuente) animCache = { fuente, cfg: normalizarAnimaciones(fuente) }
  return animCache.cfg
}

function fotoPortadaActual(): string {
  const s = (getDatos()?.config.hero ?? []).find((x) => x.activo !== false && (x.imagen?.url || x.imagen?.publicId))
  return (s && urlFoto(s.imagen, cloud(), 'zoom')) || '/img/portada-local.jpg'
}

/** Portada protagonista: video a pantalla completa (o la foto del local) con velo cinematográfico, puntos clave y chips. */
function seccionHeroCine(anim: AnimacionesConfig): HTMLElement {
  const h = anim.heroVideo
  const d = getDatos()!
  const hero = el('section', { class: 'hero hero-cine', 'aria-label': 'Portada' })
  const media = el('div', { class: 'hc-media' })
  const foto = h.posterUrl ? urlFoto({ url: h.posterUrl }, cloud(), 'zoom') || h.posterUrl : fotoPortadaActual()
  const video = h.videoUrl ? urlEntregaVideo({ url: h.videoUrl }, window.innerWidth < 768 ? 960 : 1600) : ''
  // La foto queda siempre debajo: si el video tarda o falla, nunca se ve una caja negra.
  media.append(el('img', { class: 'hc-foto' + (video ? '' : ' hc-fondo') + (foto.endsWith('/portada-local.jpg') ? ' hc-local' : ''), src: foto, alt: '', width: '1536', height: '1024', decoding: 'async', fetchpriority: 'high' }))
  if (video) {
    const v = el('video', { class: 'hc-fondo', src: video, poster: h.posterUrl ? foto : posterVideo({ url: h.videoUrl }, 1280) || foto, muted: true, loop: true, playsinline: true, autoplay: !matchMedia('(prefers-reduced-motion: reduce)').matches, preload: 'metadata', 'aria-hidden': 'true', disablepictureinpicture: true })
    media.append(v)
  }
  media.append(el('div', { class: 'hc-velo', 'aria-hidden': 'true' }))
  hero.append(media)
  const cont = el('div', { class: 'hc-contenido contenedor' })
  cont.append(el('p', { class: 'hc-eyebrow hc-anim' }, [(d.config.negocio.nombre || 'Punto Bici') + ' · ' + (d.config.negocio.ciudad || 'Mar del Plata')]))
  cont.append(el('h1', { class: 'hc-anim' }, [h.titular || d.config.hero?.[0]?.titulo || d.config.negocio.nombre || 'Punto Bici']))
  if (h.subtitulo) cont.append(el('p', { class: 'hc-sub hc-anim' }, [h.subtitulo]))
  const acciones = el('div', { class: 'hc-acciones hc-anim' })
  const href = linkSeguro(h.botonHref)
  if (h.botonTexto && href) acciones.append(el('a', { class: 'btn btn-rojo btn-lg', href }, [h.botonTexto, icono('arrow-right', 18)]))
  const s0 = d.config.hero?.[0]
  if (s0?.enlace && s0.enlaceHref && linkSeguro(s0.enlaceHref)) acciones.append(el('a', { class: 'hc-secundario', href: linkSeguro(s0.enlaceHref)! }, [s0.enlace]))
  if (acciones.childElementCount) cont.append(acciones)
  const chips = (h.chips ?? []).filter((c) => linkSeguro(c.href))
  if (chips.length) {
    const lista = el('ul', { class: 'hc-chips hc-anim', 'aria-label': 'Accesos rápidos' })
    const actual = ruta() + location.search
    for (const c of chips) {
      const a = el('a', { class: 'hc-chip', href: linkSeguro(c.href)! }, [c.etiqueta])
      if (c.href === actual) a.setAttribute('aria-current', 'page')
      lista.append(el('li', {}, [a]))
    }
    cont.append(lista)
  }
  hero.append(cont)
  const puntos = (h.puntosClave ?? []).filter(Boolean)
  if (puntos.length) {
    const ul = el('ul', { class: 'hc-puntos hc-anim', 'aria-label': 'Por qué Punto Bici' })
    puntos.forEach((p) => ul.append(el('li', {}, [p])))
    hero.append(el('div', { class: 'hc-puntos-wrap' }, [el('div', { class: 'contenedor' }, [ul])]))
  }
  if (video) hero.append(el('button', { class: 'hc-pausa', type: 'button', 'aria-label': 'Pausar video de portada', 'aria-pressed': 'false' }, [icono('pause', 18), icono('play', 18)]))
  return hero
}

/** Franja cinematográfica: al scrollear se desliza de costado (GSAP). Sin animación: carrusel nativo con scroll-snap. */
function seccionGaleriaHorizontal(anim: AnimacionesConfig): HTMLElement | null {
  const g = anim.galeriaHorizontal
  const d = getDatos()!
  let items = g.items ?? []
  if (!items.length) {
    items = galeriaDesdeCatalogo(
      productosVisibles(),
      (p) => urlFoto(ordenarFotos(p.fotos)[0], cloud(), 'grande'),
      (p) => formatPrecio(resolverPrecio(p, d.promos).precio),
      { fotoLocal: '/img/portada-local.jpg' },
    )
  }
  if (!items.length) return null
  const sec = el('section', { class: 'gh', 'aria-labelledby': 'gh-titulo' })
  const cab = el('div', { class: 'gh-cab contenedor' })
  cab.append(kickerHome('Galería'), el('h2', { class: 'titulo', id: 'gh-titulo' }, [g.titulo || 'Destacados']))
  if (g.subtitulo) cab.append(el('p', { class: 'gh-sub' }, [g.subtitulo]))
  cab.append(el('div', { class: 'gh-progreso', 'aria-hidden': 'true' }, [el('i')]))
  sec.append(cab)
  const ventana = el('div', { class: 'gh-ventana' })
  const pista = el('ul', { class: 'gh-pista', role: 'list' })
  items.forEach((it, i) => {
    const li = el('li', { class: 'gh-item' })
    const href = it.href ? linkSeguro(it.href) : null
    const tarjeta = href ? el('a', { class: 'gh-card', href }) : el('div', { class: 'gh-card' })
    const src = it.imagenUrl.startsWith('https://') ? urlFoto({ url: it.imagenUrl }, cloud(), 'grande') || it.imagenUrl : it.imagenUrl
    const img = el('img', { src, alt: it.titulo || '', width: '900', height: '1125', decoding: 'async' })
    if (i > 2) img.setAttribute('loading', 'lazy')
    tarjeta.append(el('div', { class: 'gh-foto' }, [img]))
    const txt = el('div', { class: 'gh-texto' })
    txt.append(el('span', { class: 'gh-num', 'aria-hidden': 'true' }, [String(i + 1).padStart(2, '0')]))
    if (it.titulo) txt.append(el('strong', {}, [it.titulo]))
    if (it.subtitulo) txt.append(el('span', { class: 'gh-bajada' }, [it.subtitulo]))
    tarjeta.append(txt)
    li.append(tarjeta)
    pista.append(li)
  })
  ventana.append(pista)
  sec.append(ventana)
  return sec
}

/** Tarjetas que se apilan al scrollear: la de atrás se achica y se apaga un poco (CSS scroll-driven + respaldo GSAP). */
function seccionTarjetasApiladas(anim: AnimacionesConfig): HTMLElement | null {
  const cfg = anim.tarjetasApiladas
  const items = cfg.items ?? []
  if (!items.length) return null
  const sec = el('section', { class: 'ta', 'aria-labelledby': 'ta-titulo' })
  sec.append(kickerHome('Punto Bici'), el('h2', { class: 'titulo', id: 'ta-titulo' }, [cfg.titulo || 'Punto Bici']))
  if (cfg.subtitulo) sec.append(el('p', { class: 'ta-sub' }, [cfg.subtitulo]))
  const lista = el('ol', { class: 'ta-lista', role: 'list', style: '--ta-n:' + items.length })
  items.forEach((it, i) => {
    const li = el('li', { class: 'ta-card', style: '--ta-i:' + i + ';--ta-acento:' + (it.acento || '#D00A0A') })
    const cuerpo = el('article', { class: 'ta-cuerpo' + (it.imagenUrl ? ' ta-con-foto' : '') })
    const txt = el('div', { class: 'ta-texto' })
    if (it.insignia) txt.append(el('span', { class: 'ta-insignia' }, [it.insignia]))
    txt.append(el('h3', {}, [it.titulo]))
    if (it.descripcion) txt.append(el('p', {}, [it.descripcion]))
    const href = it.href ? (it.href === '/contacto' && /whatsapp/i.test(it.titulo + ' ' + (it.botonTexto || '')) ? wa(t('whatsappGeneral')) : linkSeguro(it.href)) : null
    if (it.botonTexto && href) txt.append(el('a', { class: 'btn btn-lg ta-btn', href }, [it.botonTexto, icono('arrow-right', 18)]))
    cuerpo.append(txt)
    if (it.imagenUrl) cuerpo.append(el('div', { class: 'ta-foto' }, [el('img', { src: urlFoto({ url: it.imagenUrl }, cloud(), 'grande') || it.imagenUrl, alt: '', loading: 'lazy', decoding: 'async', width: '900', height: '700' })]))
    else cuerpo.append(el('div', { class: 'ta-marca', 'aria-hidden': 'true' }, [String(i + 1).padStart(2, '0')]))
    li.append(cuerpo)
    lista.append(li)
  })
  sec.append(lista)
  return sec
}

/** Imagen del producto para el vuelo al carrito (la miniatura que ya se ve en pantalla). */
function imagenParaVolar(cerca: HTMLElement | null, p: Producto): string {
  const img = cerca?.querySelector<HTMLImageElement>('.foto img:not([aria-hidden]), .galeria img, img')
  if (img?.currentSrc || img?.src) return img.currentSrc || img.src
  return urlFoto(ordenarFotos(p.fotos)[0], cloud(), 'mini')
}

function festejarAgregado(origen: HTMLElement | null, p: Producto, contexto: HTMLElement | null) {
  if (animaciones().carritoElastico.activo) volarAlCarrito(origen, imagenParaVolar(contexto, p))
  else pulso()
}

function hrefAtajo(href: string, accion?: string) {
  if (accion === 'whatsapp') return wa(t('whatsappGeneral'))
  return linkSeguro(href) || '/contacto'
}

function bannersEn(parent: HTMLElement, ubicacion: string) {
  const ahora = Date.now()
  const items = (getDatos()?.banners ?? [])
    .filter((b) => b.activa && b.ubicacion === ubicacion && (!b.desde || b.desde <= ahora) && (!b.hasta || b.hasta >= ahora))
    .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
  for (const b of items) {
    const href = linkSeguro(b.href || '') || ''
    const box = el(href ? 'a' : 'aside', { class: 'aviso-top', href: href || undefined, style: 'margin-top:16px;border-radius:14px;text-decoration:none' })
    const img = urlFoto(b.imagen, cloud(), 'zoom')
    if (img) box.append(el('img', { src: img, alt: b.imagen?.alt || b.titulo || '', width: '640', height: '200' }))
    const txt = el('div')
    if (b.titulo) txt.append(el('strong', {}, [b.titulo]))
    txt.append(el('div', {}, [b.texto]))
    box.append(txt)
    if (href) box.addEventListener('click', () => fetch(API + '/api/registrar-clic', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: b.id }) }).catch(() => {}))
    parent.append(box)
  }
}

function productosVisibles(catId?: string | null): Producto[] {
  const d = getDatos()!
  const mapa = porId(d.categorias)
  return d.productos.filter((p) => {
    if (!productoPublico(p, mapa)) return false
    if (!catId) return true
    return p.catId === catId || (p.catPath ?? []).includes(catId)
  })
}

function productosConPromo(): Producto[] {
  const d = getDatos()!
  return productosVisibles().filter((p) => resolverPrecio(p, d.promos).promo)
}

function paginaLista(main: HTMLElement, cat: Categoria | null) {
  const d = getDatos()!
  const params = new URLSearchParams(location.search)
  let items = productosVisibles(cat?.id)
  const qf = (params.get('qf') || '').trim()
  if (qf) {
    const ids = new Set(buscarIndice(d.indice, qf, d.config.sinonimos, { ambitoIds: cat ? descendientes(listaCategorias(d.categorias), cat.id) : null }).items.map((i) => i.id))
    items = items.filter((p) => ids.has(p.id))
  }
  const filtros = ['rodado', 'marca', ...(cat ? filtrosHeredados(cat) : [])]
  for (const f of filtros) {
    const val = params.get(f)
    if (!val) continue
    items = items.filter((p) => {
      if (f === 'marca') return (p.marca || '') === val
      const attr = p.attrs?.[f]
      if (Array.isArray(attr)) return attr.includes(val)
      return attr === val
    })
  }
  if (params.get('stock') === '1') items = items.filter((p) => stockTotal(p) > 0)
  if (params.get('oferta') === '1') items = items.filter((p) => !!resolverPrecio(p, d.promos).promo)
  const orden = params.get('orden') || 'destacados'
  items.sort((a, b) => {
    const sa = stockTotal(a) > 0 ? 0 : 1
    const sb = stockTotal(b) > 0 ? 0 : 1
    if (sa !== sb) return sa - sb
    if (orden === 'precio-asc') return resolverPrecio(a, d.promos).precio - resolverPrecio(b, d.promos).precio
    if (orden === 'precio-desc') return resolverPrecio(b, d.promos).precio - resolverPrecio(a, d.promos).precio
    if (orden === 'nuevos') return (b.actualizado ?? 0) - (a.actualizado ?? 0)
    return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) || (a.orden ?? 0) - (b.orden ?? 0)
  })
  const cont = el('div', { class: 'contenedor pagina' })
  if (cat) cont.append(migas(cat))
  cont.append(el('h1', { class: 'h1' }, [cat ? cat.nombre : t('verTodos')]))
  const vivos = el('p', { 'aria-live': 'polite' }, [tx('resultados', { n: items.length })])
  cont.append(vivos)
  if (cat) {
    const form = el('form', { class: 'campo' })
    form.append(el('label', { for: 'qf' }, [tx('filtrarEn', { nombre: cat.nombreCorto || cat.nombre })]))
    const input = el('input', { id: 'qf', name: 'qf', value: qf, type: 'search' }) as HTMLInputElement
    form.append(input)
    form.addEventListener('submit', (ev) => {
      ev.preventDefault()
      const p = new URLSearchParams(location.search)
      if (input.value.trim()) p.set('qf', input.value.trim())
      else p.delete('qf')
      navegar(`${ruta()}?${p}`)
    })
    cont.append(form)
    const chips = el('div', { class: 'tira' })
    for (const h of hijosVisibles(cat.id)) chips.append(el('a', { class: 'chip', href: `/categoria/${h.ruta}` }, [h.nombre]))
    cont.append(chips)
  }
  const barraF = el('div', { class: 'filtros' })
  const sel = el('select', { 'aria-label': t('ordenar') }) as HTMLSelectElement
  for (const [val, lab] of [
    ['destacados', t('ordenDestacados')],
    ['precio-asc', t('ordenMenor')],
    ['precio-desc', t('ordenMayor')],
    ['nuevos', t('ordenNuevos')],
  ] as const) {
    const o = el('option', { value: val }, [lab])
    if (orden === val) o.setAttribute('selected', '')
    sel.append(o)
  }
  sel.addEventListener('change', () => {
    const p = new URLSearchParams(location.search)
    p.set('orden', sel.value)
    navegar(`${ruta()}?${p}`)
  })
  barraF.append(sel)
  barraF.append(chipsStockOferta())
  const valores = (clave: string) => {
    const set = new Set<string>()
    for (const p of productosVisibles(cat?.id)) {
      if (clave === 'marca' && p.marca) set.add(p.marca)
      const attr = p.attrs?.[clave]
      if (typeof attr === 'string') set.add(attr)
      if (Array.isArray(attr)) attr.forEach((v) => set.add(v))
    }
    return [...set]
  }
  for (const f of [...new Set(filtros)]) {
    const vals = valores(f)
    if (vals.length) barraF.append(el('span', { class: 'filtro-nombre' }, [etiquetaFiltro(f) + ':']))
    for (const val of vals) {
      const activo = params.get(f) === val
      const btn = el('button', { type: 'button', class: 'chip' + (activo ? ' activo' : ''), 'aria-pressed': String(activo) }, [etiquetaValor(f, val)])
      btn.addEventListener('click', () => {
        const p = new URLSearchParams(location.search)
        if (activo) p.delete(f)
        else p.set(f, val)
        navegar(`${ruta()}?${p}`)
      })
      barraF.append(btn)
    }
  }
  cont.append(barraF)
  if (!items.length) {
    const texto = qf ? tx('sinResultados', { q: qf }) : params.toString() ? t('sinFiltros') : cat?.nombre ? t('vacioCategoria') : t('sinFiltros')
    cont.append(el('p', {}, [texto]))
    if (qf || params.toString()) cont.append(el('a', { class: 'btn btn-sec', href: ruta() }, [t('limpiar') || 'Limpiar']))
  }
  const paginaSize = 24
  let mostrados = paginaSize
  const grid = el('div', { class: 'grilla lista' })
  const pintarGrid = () => {
    vaciar(grid)
    items.slice(0, mostrados).forEach((p, i) => grid.append(tarjeta(p, i)))
  }
  pintarGrid()
  cont.append(grid)
  if (items.length > paginaSize) {
    const mas = el('button', { class: 'btn btn-sec', type: 'button', style: 'margin-top:16px' }, [tx('cargarMas', { n: Math.min(24, items.length - mostrados) })])
    const info = el('p', {}, [tx('mostrando', { a: Math.min(mostrados, items.length), b: items.length })])
    mas.addEventListener('click', () => {
      const antes = mostrados
      mostrados += 24
      pintarGrid()
      info.textContent = tx('mostrando', { a: Math.min(mostrados, items.length), b: items.length })
      const card = grid.children[antes] as HTMLElement | undefined
      card?.querySelector('a')?.focus()
      if (mostrados >= items.length) mas.remove()
    })
    cont.append(mas, info)
  }
  main.append(cont)
}

function filtrosHeredados(cat: Categoria): string[] {
  const d = getDatos()!
  const mapa = porId(d.categorias)
  const out: string[] = []
  for (const c of camino(mapa, cat.id)) for (const f of c.filtros ?? []) if (!out.includes(f)) out.push(f)
  return out
}

function migas(cat: Categoria): HTMLElement {
  const d = getDatos()!
  const mapa = porId(d.categorias)
  const nav = el('nav', { class: 'migas', 'aria-label': t('migas') })
  nav.append(el('a', { href: '/' }, ['Inicio']))
  for (const c of camino(mapa, cat.id)) {
    nav.append(' › ')
    nav.append(el('a', { href: `/categoria/${c.ruta}` }, [c.nombre]))
  }
  return nav
}

function paginaCategoria(main: HTMLElement) {
  const cat = categoriaActual()
  if (!cat || cat.archivado) return pagina404(main)
  if (cat.visible === false) {
    const cont = el('div', { class: 'contenedor pagina' })
    cont.append(el('h1', { class: 'h1' }, [t('noDisponible')]))
    cont.append(el('a', { class: 'btn btn-rojo', href: '/productos' }, [t('verProductos')]))
    main.append(cont)
    return
  }
  const d = getDatos()!
  const lista = listaCategorias(d.categorias)
  const mapa = porId(d.categorias)
  if (cat.tipo !== 'enlace' && !visibleEnTienda(cat, lista, d.productos, mapa) && cat.visible) {
    const cont = el('div', { class: 'contenedor pagina' })
    cont.append(el('h1', { class: 'h1' }, [cat.nombre]))
    cont.append(el('p', {}, [t('vacioCategoria')]))
    main.append(cont)
    return
  }
  paginaLista(main, cat)
}

/** Galería de la ficha: foto grande, miniaturas, flechas, teclado y deslizar. Las fotos van primero y después los videos. */
function galeriaProducto(p: Producto): HTMLElement {
  const medios = mediosProducto(p)
  if (medios.length <= 1 && medios[0]?.tipo !== 'video') return fotoBox(p, 'grande', true, {})
  const nube = cloud()
  const soloFotos = medios.flatMap((m) => (m.tipo === 'foto' ? [m.foto] : []))
  const gal = el('div', { class: 'galeria', role: 'region', 'aria-roledescription': 'galería', 'aria-label': 'Fotos y videos de ' + p.nombre, tabindex: '0' })
  const escena = el('div', { class: 'galeria-escena' })
  const contador = el('span', { class: 'galeria-contador', 'aria-live': 'polite' })
  const tira = el('div', { class: 'galeria-tira', role: 'tablist', 'aria-label': 'Elegir foto o video' })
  let actual = 0
  const varios = medios.length > 1
  const mostrar = (i: number, desdeUsuario = false) => {
    actual = indiceCircular(i, 0, medios.length)
    for (const v of escena.querySelectorAll('video')) v.pause()
    vaciar(escena)
    const m = medios[actual]
    if (m.tipo === 'foto') escena.append(fotoBox({ nombre: p.nombre, fotos: [m.foto] }, 'grande', actual === 0, { fotos: soloFotos }))
    else {
      const box = el('div', { class: 'foto foto-video' })
      const poster = posterVideo({ url: m.video.url, publicId: m.video.publicId, cloud: nube, poster: m.video.poster })
      box.append(el('video', {
        src: urlEntregaVideo({ url: m.video.url, publicId: m.video.publicId, cloud: nube }),
        poster: poster || null,
        controls: true,
        playsinline: true,
        preload: 'metadata',
        'aria-label': m.video.titulo || 'Video de ' + p.nombre,
      }))
      escena.append(box)
    }
    if (varios) {
      escena.append(contador)
      contador.textContent = actual + 1 + ' / ' + medios.length
    }
    ;[...tira.children].forEach((b, j) => {
      b.setAttribute('aria-selected', String(j === actual))
      b.classList.toggle('activa', j === actual)
    })
    if (desdeUsuario) {
      const mini = tira.children[actual] as HTMLElement | undefined
      if (mini) tira.scrollTo({ left: mini.offsetLeft - tira.clientWidth / 2 + mini.clientWidth / 2, behavior: 'smooth' })
    }
  }
  const marco = el('div', { class: 'galeria-marco' }, [escena])
  gal.append(marco)
  if (varios) {
    const flecha = (dir: -1 | 1) => {
      const b = el('button', { class: 'galeria-flecha galeria-flecha--' + (dir < 0 ? 'ant' : 'sig'), type: 'button', 'aria-label': dir < 0 ? 'Anterior' : 'Siguiente' }, [icono(dir < 0 ? 'chevron-left' : 'chevron-right', 22)])
      b.addEventListener('click', () => mostrar(actual + dir, true))
      return b
    }
    marco.append(flecha(-1), flecha(1))
    medios.forEach((m, j) => {
      const etiqueta = m.tipo === 'foto' ? 'Foto ' + (j + 1) : 'Video: ' + (m.video.titulo || p.nombre)
      const b = el('button', { class: 'galeria-mini' + (m.tipo === 'video' ? ' galeria-mini--video' : ''), type: 'button', role: 'tab', 'aria-label': etiqueta })
      const src = m.tipo === 'foto' ? urlFoto(m.foto, nube, 'mini') : posterVideo({ url: m.video.url, publicId: m.video.publicId, cloud: nube, poster: m.video.poster }, 200)
      if (src) b.append(el('img', { src, alt: '', loading: 'lazy', decoding: 'async', width: '80', height: '80' }))
      if (m.tipo === 'video') b.append(el('span', { class: 'galeria-play', 'aria-hidden': 'true' }, [icono('play', 18)]))
      b.addEventListener('click', () => mostrar(j, true))
      tira.append(b)
    })
    gal.append(tira)
    gal.addEventListener('keydown', (ev) => {
      if ((ev.target as HTMLElement).tagName === 'VIDEO') return
      if (ev.key === 'ArrowLeft') mostrar(actual - 1, true)
      else if (ev.key === 'ArrowRight') mostrar(actual + 1, true)
      else return
      ev.preventDefault()
    })
    let x0 = 0
    let y0 = 0
    escena.addEventListener('touchstart', (ev) => {
      x0 = ev.touches[0].clientX
      y0 = ev.touches[0].clientY
    }, { passive: true })
    escena.addEventListener('touchend', (ev) => {
      const dx = ev.changedTouches[0].clientX - x0
      const dy = ev.changedTouches[0].clientY - y0
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) mostrar(actual + (dx < 0 ? 1 : -1), true)
    }, { passive: true })
  }
  mostrar(0)
  return gal
}

function paginaProducto(main: HTMLElement) {
  const slug = decodeURIComponent(ruta().split('/').pop() || '')
  const p = getDatos()?.productos.find((x) => x.slug === slug)
  if (!p || p.visible === false) return pagina404(main)
  const d = getDatos()!
  const precio = resolverPrecio(p, d.promos)
  const cat = d.categorias[p.catId]
  const cont = el('div', { class: 'contenedor pagina' })
  if (cat) {
    const m = migas(cat)
    m.append(' › ')
    m.append(el('span', {}, [p.nombre]))
    cont.append(m)
  }
  const ficha = el('div', { class: 'ficha' })
  ficha.append(galeriaProducto(p))
  const info = el('div')
  if (p.marca) info.append(el('div', { class: 'dato' }, [p.marca]))
  info.append(el('h1', { class: 'h1' }, [p.nombre]))
  if (p.codigo) info.append(el('div', { class: 'dato' }, [p.codigo]))
  const precioEl = el('div', { class: 'precio', style: 'font-size:32px' })
  precioEl.append(formatPrecio(precio.precio))
  if (precio.precio < precio.lista) precioEl.append(el('span', { class: 'antes' }, [formatPrecio(precio.lista)]))
  info.append(precioEl)
  const badge = etiquetaPromo(precio)
  if (badge === 'oferta') info.append(el('div', { class: 'hasta' }, [tx('ofertaBadge', { n: precio.porcentaje })]))
  if (precio.promo?.hasta && precio.precio < precio.lista) info.append(el('div', { class: 'hasta' }, [tx('hastaEl', { fecha: fechaCorta(precio.promo.hasta) })]))
  const cuotas = cuotasParaMostrar(d.config.pagos?.cuotas)
  if (cuotas) info.append(el('div', {}, [cuotas.sinInteres ? tx('cuotasSin', { n: cuotas.n }) : tx('cuotas', { n: cuotas.n })]))
  const stock = stockTotal(p)
  const umbral = d.config.stock?.umbralBajo ?? 3
  if (stock > 0 && stock <= umbral) info.append(el('div', { class: 'stock-bajo' }, [tx('ultimasQuedan', { n: stock })]))
  if (stock <= 0) info.append(el('div', {}, [t('sinStock')]))
  let variante = ''
  if (p.variantes && Object.keys(p.variantes).length) {
    const grupo = el('div', { class: 'selector', role: 'radiogroup', 'aria-label': t('elegirVariante') })
    for (const [id, v] of Object.entries(p.variantes)) {
      const b = el('button', { type: 'button', 'aria-pressed': 'false' }, [v.stock <= 0 ? `${v.nombre} · ${t('sinStock')}` : v.nombre]) as HTMLButtonElement
      if (v.stock <= 0) b.disabled = true
      b.addEventListener('click', () => {
        variante = id
        grupo.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', 'false'))
        b.setAttribute('aria-pressed', 'true')
      })
      grupo.append(b)
    }
    info.append(el('div', { class: 'dato' }, [t('elegirVariante')]))
    info.append(grupo)
    const err = el('div', { class: 'error', id: 'err-var' })
    info.append(err)
  }
  const cant = el('input', { type: 'number', value: '1', min: '1', max: String(Math.min(TOPE_CANTIDAD, Math.max(1, stock))), inputmode: 'numeric', 'aria-label': t('cantidad') }) as HTMLInputElement
  const step = el('div', { class: 'stepper' })
  const menos = el('button', { type: 'button', 'aria-label': '−' }, ['−'])
  const mas = el('button', { type: 'button', 'aria-label': '+' }, ['+'])
  menos.addEventListener('click', () => (cant.value = String(Math.max(1, Number(cant.value) - 1))))
  mas.addEventListener('click', () => {
    const max = Math.min(TOPE_CANTIDAD, variante ? p.variantes?.[variante]?.stock || 0 : stock)
    const n = Math.min(max, Number(cant.value) + 1)
    cant.value = String(Math.max(1, n))
    if (Number(cant.value) >= max) info.append(el('div', { class: 'dato' }, [tx('maximo', { n: max })]))
  })
  step.append(menos, cant, mas)
  info.append(step)
  const msg = el('div', { id: 'msg-add' })
  const btn = el('button', { class: 'btn btn-rojo btn-lg btn-block', type: 'button' }, [stock <= 0 ? t('avisar') : t('agregarCarrito')])
  btn.addEventListener('click', () => {
    if (stock <= 0) {
      const contacto = prompt(t('avisar'))
      if (contacto) void fetch(API + '/api/avisar-stock', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productoId: p.id, contacto, empresa: '' }) })
      return
    }
    if (p.variantes && Object.keys(p.variantes).length && !variante) {
      const err = document.getElementById('err-var')
      if (err) err.textContent = t('elegirRodado')
      info.querySelector<HTMLButtonElement>('.selector button')?.focus()
      return
    }
    btn.disabled = true
    btn.textContent = t('agregando')
    agregarCarrito(p.id, variante || undefined, Math.max(1, Number(cant.value) || 1))
    festejarAgregado(btn, p, document.querySelector<HTMLElement>('.ficha'))
    btn.textContent = t('agregado')
    toast(tx('agregarAviso', { nombre: p.nombre }), t('verCarrito'), () => abrirCarrito(true))
    setTimeout(() => {
      btn.disabled = false
      btn.textContent = t('agregarCarrito')
    }, 1500)
  })
  info.append(btn, msg)
  info.append(el('a', { class: 'btn btn-wa btn-block', href: wa(tx('whatsappProducto', { nombre: p.nombre, codigo: p.codigo || p.id, link: location.href })) }, [t('consultarWhatsapp')]))
  info.append(el('a', { class: 'btn btn-sec btn-block', href: waCompat(p.nombre, p.codigo || p.id), style: 'margin-top:8px' }, [icono('wrench', 18), 'Consultar compatibilidad y colocación']))
  info.append(el('p', {}, [t('retiroGratis') + ' · ' + d.config.negocio.direccion]))
  info.append(el('p', {}, [t('garantia')]))
  ficha.append(info)
  cont.append(ficha)
  const detHolder = el('div', { class: 'seccion prosa' })
  cont.append(detHolder)
  void cargarDetalle(p.id).then((det) => {
    detHolder.append(el('h2', { class: 'titulo' }, [t('descripcion')]))
    detHolder.append(el('p', {}, [det?.descripcion || p.descripcionCorta || '']))
    if (det?.specs?.length) {
      const table = el('table', { class: 'tabla' })
      for (const s of det.specs) {
        const tr = el('tr')
        tr.append(el('th', { scope: 'row' }, [s.nombre]), el('td', {}, [s.valor]))
        table.append(tr)
      }
      detHolder.append(el('h2', { class: 'titulo' }, [t('especificaciones')]))
      detHolder.append(table)
    }
    detHolder.append(el('h2', { class: 'titulo' }, [t('compatibilidad')]))
    if (det?.compat) detHolder.append(el('p', {}, [det.compat]))
    detHolder.append(el('p', {}, [el('a', { class: 'btn btn-wa', href: waCompat(p.nombre, p.codigo || p.id) }, [icono('whatsapp', 18), '¿Le sirve a tu bici? Consultá compatibilidad y colocación'])]))
    detHolder.append(el('h2', { class: 'titulo' }, [t('enviosGarantia')]))
    detHolder.append(el('p', {}, [t('garantia') + ' ' + t('cambios10')]))
  })
  const rel = productosVisibles(p.catId).filter((x) => x.id !== p.id).slice(0, 4)
  if (rel.length) {
    cont.append(el('h2', { class: 'titulo' }, [t('tambien')]))
    const g = el('div', { class: 'grilla' })
    rel.forEach((x, i) => g.append(tarjeta(x, i)))
    cont.append(g)
  }
  main.append(cont)
  const script = el('script', { type: 'application/ld+json' })
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.nombre,
    sku: p.codigo,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'ARS',
      price: precio.precio,
      availability: stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  })
  main.append(script)
}

function barraFicha(): HTMLElement {
  const slug = decodeURIComponent(ruta().split('/').pop() || '')
  const p = getDatos()?.productos.find((x) => x.slug === slug)
  const bar = el('div', { class: 'ficha-bar' })
  if (!p) return bar
  const precio = resolverPrecio(p, getDatos()!.promos)
  bar.append(el('strong', { class: 'precio' }, [formatPrecio(precio.precio)]))
  const btn = el('button', { class: 'btn btn-rojo btn-lg', type: 'button', style: 'flex:1' }, [t('agregarCarrito')])
  btn.addEventListener('click', () => {
    if (p.variantes && Object.keys(p.variantes).length) {
      document.querySelector<HTMLElement>('.selector')?.scrollIntoView({ block: 'center' })
      document.querySelector<HTMLElement>('.selector button')?.focus()
      return
    }
    agregarCarrito(p.id, undefined, 1)
    festejarAgregado(btn, p, document.querySelector<HTMLElement>('.ficha'))
    toast(tx('agregarAviso', { nombre: p.nombre }), t('verCarrito'), () => abrirCarrito(true))
  })
  bar.append(btn)
  return bar
}

function paginaBuscar(main: HTMLElement) {
  const d = getDatos()!
  const params = new URLSearchParams(location.search)
  const q = params.get('q') || ''
  const ambito = params.get('ambito')
  const cat = ambito ? Object.values(d.categorias).find((c) => c.slug === ambito) : undefined
  const ids = cat ? descendientes(listaCategorias(d.categorias), cat.id) : null
  const res = q ? buscarIndice(d.indice, q, d.config.sinonimos, { ambitoIds: ids, categorias: listaCategorias(d.categorias) }) : { items: [], correccion: null, categorias: [] }
  const cont = el('div', { class: 'contenedor pagina' })
  cont.append(el('h1', { class: 'h1' }, [q ? `«${q}»` : t('buscar')]))
  if (cat) {
    const chip = el('p')
    chip.append(tx('alcance', { nombre: cat.nombre }) + ' ')
    chip.append(el('a', { href: `/buscar?q=${encodeURIComponent(q)}` }, [tx('buscarEnToda', { q })]))
    cont.append(chip)
  }
  if (!d.indice || !Object.keys(d.indice).length) cont.append(el('p', {}, [t('sinConexion')]))
  if (res.correccion) {
    const href = `/buscar?q=${encodeURIComponent(res.correccion)}${ambito ? `&ambito=${ambito}` : ''}`
    cont.append(el('p', {}, [tx('quisisteDecir', { q: res.correccion }) + ' ', el('a', { href }, [t('verCorreccion')])]))
  }
  if (q && !res.items.length) {
    cont.append(el('p', {}, [cat ? tx('sinResultadosAmbito', { q, nombre: cat.nombre }) : tx('sinResultados', { q })]))
    cont.append(el('p', {}, [t('sinResultadosAyuda')]))
    if (cat) cont.append(el('p', {}, [el('a', { class: 'btn btn-sec', href: `/buscar?q=${encodeURIComponent(q)}` }, [tx('buscarEnToda', { q })])]))
    const cats = el('div', { class: 'tira' })
    for (const c of hijosVisibles(cat?.id || null).slice(0, 8)) cats.append(el('a', { class: 'chip', href: `/categoria/${c.ruta}` }, [c.nombre]))
    cont.append(cats)
    cont.append(el('a', { class: 'btn btn-wa', href: wa(tx('whatsappBusqueda', { q })) }, [t('consultarWhatsapp')]))
    const dest = el('div', { class: 'grilla' })
    productosVisibles().filter((p) => p.destacado).slice(0, 4).forEach((p, i) => dest.append(tarjeta(p, i)))
    cont.append(el('h2', { class: 'titulo' }, [t('destacados')]), dest)
  } else {
    const mapa = new Map(d.productos.map((p) => [p.id, p]))
    const grid = el('div', { class: 'grilla' })
    const encontrados = res.items
      .map((it) => mapa.get(it.id))
      .filter((p): p is Producto => !!p)
      .filter((p) => params.get('stock') !== '1' || stockTotal(p) > 0)
      .filter((p) => params.get('oferta') !== '1' || !!resolverPrecio(p, d.promos).promo)
    encontrados.forEach((p, i) => {
      const card = tarjeta(p, i)
      const ubicacion = enlaceGondolaBusqueda(p)
      if (ubicacion) card.append(ubicacion)
      grid.append(card)
    })
    if (q) cont.append(el('div', { class: 'filtros' }, [chipsStockOferta()]))
    cont.append(el('p', { 'aria-live': 'polite' }, [tx('resultados', { n: encontrados.length })]))
    cont.append(grid)
  }
  main.append(cont)
}

function paginaOfertas(main: HTMLElement) {
  const params = new URLSearchParams(location.search)
  const tipo = params.get('tipo') || 'todas'
  let items = productosConPromo()
  if (tipo === 'combos') items = items.filter((p) => resolverPrecio(p, getDatos()!.promos).promo?.tipo === 'combo')
  if (tipo === 'ofertas') items = items.filter((p) => {
    const r = resolverPrecio(p, getDatos()!.promos)
    return r.precio < r.lista
  })
  items.sort((a, b) => resolverPrecio(b, getDatos()!.promos).porcentaje - resolverPrecio(a, getDatos()!.promos).porcentaje)
  const cont = el('div', { class: 'contenedor pagina' })
  cont.append(el('h1', { class: 'h1' }, [t('ofertasTitulo')]))
  const filtros = el('div', { class: 'filtros' })
  for (const [id, lab] of [
    ['todas', t('todas')],
    ['ofertas', t('ofertasTitulo')],
    ['combos', t('combos')],
  ] as const) {
    filtros.append(el('a', { class: 'chip' + (tipo === id ? ' activo' : ''), href: `/ofertas?tipo=${id}` }, [lab]))
  }
  cont.append(filtros)
  if (!items.length) {
    cont.append(el('p', {}, [t('sinOfertas')]))
    cont.append(el('a', { class: 'btn btn-rojo', href: '/productos' }, [t('mirarProductos')]))
  } else {
    const g = el('div', { class: 'grilla' })
    items.forEach((p, i) => g.append(tarjeta(p, i)))
    cont.append(g)
  }
  main.append(cont)
}

function paginaServicios(main: HTMLElement) {
  const s = getDatos()!.config.servicios
  const cont = el('div', { class: 'contenedor pagina' })
  cont.append(el('h1', { class: 'h1' }, [t('serviceTitulo')]))
  cont.append(el('p', {}, [s?.intro || '']))
  cont.append(el('a', { class: 'btn btn-rojo', href: '/servicios/turno' }, [t('pedirTurnoBtn')]))
  cont.append(' ')
  cont.append(el('a', { class: 'btn btn-wa', href: waCompat() }, [icono('whatsapp', 18), 'Consultar compatibilidad y colocación']))
  const grid = el('div', { class: 'grilla', style: 'margin-top:24px' })
  for (const p of s?.paquetes ?? []) {
    const card = el('article', { class: 'card' })
    card.append(el('h2', {}, [p.nombre]))
    card.append(el('p', {}, [p.resumen]))
    const ul = el('ul')
    for (const i of p.incluye) ul.append(el('li', {}, [i]))
    card.append(ul)
    card.append(el('p', { class: 'precio' }, [p.precioDesde ? formatPrecio(p.precioDesde) : p.id === 'presupuesto' ? 'Sin cargo' : t('desdePrecio')]))
    if (p.nota && p.nota !== 'Sin cargo.') card.append(el('p', { class: 'dato' }, [p.nota]))
    card.append(el('a', { class: 'btn btn-rojo btn-block', href: `/servicios/turno?servicio=${p.id}` }, [p.id === 'presupuesto' ? t('pedirPresupuesto') : t('pedirTurnoBtn')]))
    grid.append(card)
  }
  cont.append(grid)
  if (s?.otros?.length) cont.append(el('p', {}, [s.otros.join(' · ')]))
  main.append(cont)
}

function paginaTurno(main: HTMLElement) {
  const cont = el('div', { class: 'contenedor pagina prosa' })
  cont.append(el('h1', { class: 'h1' }, [t('pedirTurnoBtn')]))
  cont.append(el('p', {}, [getDatos()?.config.servicios?.intro || '']))
  const form = el('form', { id: 'turno' })
  form.append(campoSelect(t('queNecesitas'), 'servicio', ['completo', 'basico', 'presupuesto', 'frenos', 'transmision', 'ruedas', 'cubierta', 'otro']))
  form.append(campoSelect(t('tipoBici'), 'bici', ['MTB', 'Ruta', 'Urbana', 'Infantil', 'Eléctrica', 'Otra']))
  const dias = proximosDias()
  const selDia = el('select', { name: 'dia', required: 'true' }) as HTMLSelectElement
  for (const dia of dias) selDia.append(el('option', { value: dia.valor }, [dia.texto]))
  form.append(el('label', { class: 'campo' }, [el('span', {}, [t('diaPreferido')]), selDia]))
  form.append(campoSelect(t('franja'), 'franja', [t('manana'), t('tarde')]))
  form.append(el('label', { class: 'campo' }, [el('span', {}, [t('queLePasa')]), el('textarea', { name: 'comentario', maxlength: '300' })]))
  form.append(el('label', { class: 'campo' }, [el('span', {}, ['Marca de la bici']), el('input', { name: 'marca', required: 'true', maxlength: '40', autocomplete: 'off', placeholder: 'Ej: Venzo, Trek, Specialized' })]))
  form.append(el('label', { class: 'campo' }, [el('span', {}, ['Nombre']), el('input', { name: 'nombre', required: 'true', autocomplete: 'given-name', maxlength: '60' })]))
  form.append(el('label', { class: 'campo' }, [el('span', {}, ['Apellido']), el('input', { name: 'apellido', required: 'true', autocomplete: 'family-name', maxlength: '60' })]))
  form.append(el('label', { class: 'campo' }, [el('span', {}, [t('celular')]), el('input', { name: 'telefono', required: 'true', inputmode: 'tel', autocomplete: 'tel' })]))
  form.append(el('label', { class: 'campo' }, [el('span', {}, ['Email']), el('input', { name: 'email', type: 'email', required: 'true', autocomplete: 'email', maxlength: '120' })]))
  form.append(el('label', { class: 'sr' }, [t('honeypot'), el('input', { name: 'empresa', tabindex: '-1', autocomplete: 'off' })]))
  form.append(el('button', { class: 'btn btn-rojo btn-lg', type: 'submit' }, [t('pedirTurnoBtn')]))
  form.append(el('p', {}, [el('a', { class: 'btn btn-wa', href: wa(t('whatsappGeneral')) }, [t('enviarWhatsapp')])]))
  const pre = new URLSearchParams(location.search).get('servicio')
  if (pre) (form.querySelector('[name=servicio]') as HTMLSelectElement).value = pre
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    const fd = new FormData(form)
    const body = Object.fromEntries(fd.entries())
    const res = await fetch(API + '/api/solicitar-turno', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const data = await res.json().catch(() => ({}))
    const box = el('div', { class: res.ok ? 'ok' : 'alerta', role: 'status' })
    box.textContent = res.ok ? `${t('turnoOk')} ${data.id || ''}` : t('turnoError')
    form.before(box)
    if (res.ok) {
      form.hidden = true
      ofrecerAvisos(API, String(data.id || ''), String(data.clave || ''), box)
    }
  })
  cont.append(form)
  main.append(cont)
}

function proximosDias() {
  const out: { valor: string; texto: string }[] = []
  const base = partesAR()
  const cierres = getDatos()?.config.cierres ?? {}
  for (let i = 0; i < 14; i++) {
    const [y, m, d0] = base.fecha.split('-').map(Number)
    const dt = new Date(Date.UTC(y, m - 1, d0 + i))
    const fecha = dt.toISOString().slice(0, 10)
    if (cierres[fecha]) continue
    const wd = dt.getUTCDay()
    const nombre = t('dia' + wd)
    const extra = wd === 0 ? ' ' + t('domingoNota') : ''
    out.push({ valor: fecha, texto: `${nombre} ${fecha.slice(8)}/${fecha.slice(5, 7)}${extra}` })
  }
  return out
}

function campoSelect(label: string, name: string, opciones: string[]) {
  const sel = el('select', { name, required: 'true' })
  for (const o of opciones) sel.append(el('option', { value: o }, [o]))
  return el('label', { class: 'campo' }, [el('span', {}, [label]), sel])
}

function paginaContacto(main: HTMLElement) {
  const n = getDatos()!.config.negocio
  const cont = el('div', { class: 'contenedor pagina' })
  cont.append(el('h1', { class: 'h1' }, ['Contacto']))
  cont.append(el('p', {}, [textoAbierto().texto]))
  cont.append(el('a', { class: 'btn btn-wa btn-lg', href: wa(t('whatsappGeneral')) }, [icono('whatsapp', 18), n.whatsapp ? t('whatsapp') + ' · ' + formatoWa(n.whatsapp) : t('whatsapp')]))
  if (!n.whatsapp) cont.append(el('p', {}, [t('sinNumero')]))
  if (n.telefono) cont.append(el('p', {}, [el('a', { href: `tel:${n.telefono}` }, [n.telefono])]))
  if (n.email) cont.append(el('p', {}, [el('a', { href: `mailto:${n.email}` }, [n.email])]))
  const redes = el('div', { class: 'redes' })
  redes.append(...redesLinks())
  cont.append(redes)
  cont.append(seccionUbicacion(t('dondeEstamos')))
  for (const [fecha, c] of Object.entries(getDatos()!.config.cierres ?? {})) cont.append(el('p', {}, [`${fecha}: ${c.motivo}`]))
  main.append(cont)
  jsonldLocal()
}

function paginaNosotros(main: HTMLElement) {
  const n = getDatos()!.config.nosotros
  const cont = el('div', { class: 'contenedor pagina prosa' })
  cont.append(el('h1', { class: 'h1' }, [n?.titulo || '']))
  for (const p of n?.parrafos ?? []) cont.append(el('p', {}, [p]))
  cont.append(el('a', { class: 'btn btn-wa', href: wa(t('whatsappGeneral')) }, [t('whatsapp')]))
  cont.append(seccionUbicacion())
  main.append(cont)
}

function paginaProsa(main: HTMLElement, cual: string) {
  const cont = el('div', { class: 'contenedor pagina prosa' })
  if (cual === 'como') {
    cont.append(el('h1', { class: 'h1' }, [t('comoTitulo')]))
    ;(getDatos()?.config.comoComprar ?? []).forEach((p, i) => {
      cont.append(el('h2', {}, [`${i + 1}. ${p.titulo}`]))
      cont.append(el('p', {}, [p.texto]))
    })
  }
  main.append(cont)
}

function paginaLegal(main: HTMLElement, id: string) {
  const cont = el('div', { class: 'contenedor pagina prosa' })
  if (id === 'faq') {
    cont.append(el('h1', { class: 'h1' }, ['Preguntas frecuentes']))
    for (const f of getDatos()?.config.faq ?? []) {
      cont.append(el('h2', {}, [f.q]))
      cont.append(el('p', {}, [f.a]))
    }
  } else {
    const doc = getDatos()?.config.legales?.[id]
    cont.append(el('h1', { class: 'h1' }, [doc?.titulo || '']))
    if (doc?.actualizado) cont.append(el('p', { class: 'dato' }, [doc.actualizado]))
    for (const b of doc?.bloques ?? []) cont.append(el('p', {}, [b.texto]))
  }
  main.append(cont)
}

function pagina404(main: HTMLElement) {
  const cont = el('div', { class: 'contenedor pagina' })
  cont.append(el('h1', { class: 'h1' }, [t('paginaNoExiste')]))
  cont.append(el('p', {}, [t('paginaNoExisteTexto')]))
  cont.append(el('a', { class: 'btn btn-rojo', href: '/' }, [t('irInicio')]))
  const tira = el('div', { class: 'tira', style: 'margin-top:16px' })
  for (const c of hijosVisibles(null)) {
    const href = c.tipo === 'enlace' ? linkSeguro(c.href) || '/' : `/categoria/${c.ruta}`
    tira.append(el('a', { class: 'chip', href }, [c.nombreCorto || c.nombre]))
  }
  cont.append(tira)
  cont.append(el('p', {}, [el('a', { class: 'btn btn-wa', href: wa(tx('whatsapp404', { url: location.href })) }, [t('consultarWhatsapp')])]))
  main.append(cont)
}

function paginaArrepentimiento(main: HTMLElement) {
  const cont = el('div', { class: 'contenedor pagina prosa' })
  cont.append(el('h1', { class: 'h1' }, [t('arrepentimiento')]))
  cont.append(el('p', {}, [t('arrepIntro')]))
  const form = el('form')
  form.append(el('label', { class: 'campo' }, [el('span', {}, [t('numeroPedido')]), el('input', { name: 'pedido', required: 'true' })]))
  form.append(el('label', { class: 'campo' }, [el('span', {}, [t('nombre')]), el('input', { name: 'nombre', required: 'true' })]))
  form.append(el('label', { class: 'campo' }, [el('span', {}, [t('email')]), el('input', { name: 'email', type: 'email', required: 'true' })]))
  form.append(el('label', { class: 'campo' }, [el('span', {}, ['Producto/s (opcional)']), el('textarea', { name: 'productos' })]))
  form.append(el('label', { class: 'sr' }, [t('honeypot'), el('input', { name: 'empresa', tabindex: '-1' })]))
  form.append(el('button', { class: 'btn btn-rojo btn-lg', type: 'submit' }, [t('solicitarRevocacion')]))
  form.append(el('p', {}, [t('codigo24')]))
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    const body = Object.fromEntries(new FormData(form).entries())
    const res = await fetch(API + '/api/arrepentimiento', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const data = await res.json().catch(() => ({}))
    const box = el('div', { class: res.ok ? 'ok' : 'alerta', role: 'status' })
    box.textContent = res.ok ? tx('arrepOk', { codigo: data.codigo || '' }) : t('turnoError')
    form.before(box)
  })
  cont.append(form)
  main.append(cont)
}

function paginaPedido(main: HTMLElement) {
  const cont = el('div', { class: 'contenedor pagina prosa' })
  cont.append(el('h1', { class: 'h1' }, [t('seguirPedido')]))
  const form = el('form')
  form.append(el('label', { class: 'campo' }, [el('span', {}, [t('numeroPedido')]), el('input', { name: 'pedido', required: 'true' })]))
  form.append(el('label', { class: 'campo' }, [el('span', {}, [t('email')]), el('input', { name: 'email', type: 'email', required: 'true' })]))
  form.append(el('label', { class: 'campo' }, [el('span', {}, [t('ultimosDni') || 'Últimos 3 números del DNI']), el('input', { name: 'dni', inputmode: 'numeric', maxlength: '3', required: 'true' })]))
  form.append(el('button', { class: 'btn btn-rojo', type: 'submit' }, [t('verPedido')]))
  const out = el('div')
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    const fd = new FormData(form)
    const res = await fetch(`${API}/api/estado-pedido?pedido=${encodeURIComponent(String(fd.get('pedido')))}&email=${encodeURIComponent(String(fd.get('email')))}&dni=${encodeURIComponent(String(fd.get('dni') || ''))}`)
    const data = await res.json().catch(() => ({}))
    vaciar(out)
    if (!res.ok) out.append(el('p', { class: 'alerta' }, [t('noEncontramosPedido')]))
    else out.append(el('p', { class: 'ok' }, [`${data.id} · ${etiquetaEstado(data.estado)}`]))
  })
  cont.append(form, out)
  main.append(cont)
}

function etiquetaEstado(estado: string): string {
  const map: Record<string, string> = {
    pendiente_pago: t('estadoPendiente'),
    pagado: t('estadoPagado'),
    pagado_revisar_stock: t('estadoRevisar'),
    preparando: t('estadoPreparando'),
    listo: t('estadoListo'),
    entregado: t('estadoEntregado'),
    cancelado: t('estadoCancelado'),
    reembolsado: t('estadoReembolso'),
  }
  return map[estado] || estado
}

function claveCheckout(): string {
  const previa = sessionStorage.getItem('pb_clave_checkout')
  if (previa && previa.length >= 16 && previa.length <= 80) return previa
  const clave = crypto.randomUUID()
  sessionStorage.setItem('pb_clave_checkout', clave)
  return clave
}

function widgetTurnstile(form: HTMLElement) {
  const site = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined
  if (!site) return
  form.append(el('div', { class: 'cf-turnstile', 'data-sitekey': site }))
  if (document.querySelector('script[data-turnstile]')) return
  const s = document.createElement('script')
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'
  s.async = true
  s.dataset.turnstile = '1'
  document.head.append(s)
}

function paginaCheckout(main: HTMLElement) {
  const d = getDatos()!
  const cont = el('div', { class: 'contenedor pagina' })
  if (!getCarrito().length) {
    cont.append(el('h1', { class: 'h1' }, [t('carrito')]))
    cont.append(el('p', {}, [t('carritoVacio')]))
    cont.append(el('a', { class: 'btn btn-rojo', href: '/productos' }, [t('verProductos')]))
    main.append(cont)
    return
  }
  if (carritoEnMemoria()) cont.append(el('p', { class: 'nota-ejemplo' }, [t('localStorageOff')]))
  const pendiente = sessionStorage.getItem('pb_pedido_pendiente')
  if (pendiente) {
    const p = JSON.parse(pendiente) as { id: string; initPoint?: string }
    const box = el('div', { class: 'alerta' })
    box.append(tx('pedidoSinPagar', { id: p.id }) + ' ')
    if (p.initPoint) box.append(el('a', { href: p.initPoint, 'data-externo': '1' }, [t('retomarPago')]))
    box.append(' ')
    const cancel = el('button', { class: 'btn btn-sec', type: 'button' }, [t('cancelarPedido')])
    cancel.addEventListener('click', () => {
      sessionStorage.removeItem('pb_pedido_pendiente')
      box.remove()
    })
    box.append(cancel)
    cont.append(box)
  }
  cont.append(el('h1', { class: 'h1' }, [t('compraSegura')]))
  const layout = el('div', { class: 'checkout' })
  const form = el('form', { id: 'checkout' })
  form.append(el('h2', {}, ['1. ' + t('nombre')]))
  form.append(campoInput(t('nombre'), 'nombre', 'text', 'name'))
  form.append(campoInput(t('email'), 'email', 'email', 'email'))
  form.append(campoInput(t('celular'), 'telefono', 'tel', 'tel'))
  form.append(campoInput(t('dni') || 'DNI', 'dni', 'text', 'off'))
  form.append(el('p', { class: 'dato' }, [t('consentimientoDni') || 'El DNI se usa solo para identificar el pedido (Ley 25.326).']))
  const recuerda = el('label', { class: 'campo' })
  const chk = el('input', { type: 'checkbox', name: 'recordar' }) as HTMLInputElement
  recuerda.append(chk, ' ', t('recordar'))
  form.append(recuerda)
  form.append(el('h2', {}, ['2. ' + t('entrega')]))
  const retiro = el('label', { class: 'opcion' })
  const rIn = el('input', { type: 'radio', name: 'entrega', value: 'retiro', checked: 'true' }) as HTMLInputElement
  retiro.append(rIn, el('strong', {}, [` ${t('retiro')} · ${t('gratis')}`]))
  retiro.append(el('div', {}, [d.config.negocio.direccion + ' · ' + textoAbierto().texto]))
  const envio = el('label', { class: 'opcion' })
  const eIn = el('input', { type: 'radio', name: 'entrega', value: 'envio' }) as HTMLInputElement
  envio.append(eIn, el('strong', {}, [` ${t('envioDomicilio')}`]))

  const dir = el('div', { id: 'dir', class: 'oculto' })
  dir.append(campoInput(t('calle'), 'calle', 'text', 'address-line1'))
  dir.append(campoInput(t('piso'), 'piso', 'text', 'address-line2'))
  const sel = el('select', { name: 'barrio' })
  sel.append(el('option', { value: '' }, [t('elegiBarrio')]))
  const zonas = Object.values(d.config.envio?.zonas ?? {})
  for (const z of zonas) {
    for (const b of z.barrios) sel.append(el('option', { value: b }, [`${b} · ${z.nombre} · ${formatPrecio(z.costo)}`]))
  }
  dir.append(el('label', { class: 'campo' }, [el('span', {}, [t('barrio')]), sel]))
  dir.append(el('p', {}, [el('a', { href: wa(t('barrioNoEsta')) }, [t('barrioNoEsta')])]))
  envio.append(dir)
  form.append(retiro)
  // Hoy solo retiro en el local. Si se cargan zonas de envío en el panel, vuelve a aparecer la opción de envío.
  if (zonas.length) form.append(envio)
  form.append(el('p', { class: 'dato' }, ['Medios de pago: ' + mediosPago().join(' · ')]))
  form.append(el('h2', {}, ['3.']))
  form.append(el('label', { class: 'campo' }, [el('span', {}, [t('nota')]), el('textarea', { name: 'nota' })]))
  const err = el('div', { id: 'err-check', role: 'alert' })
  form.append(err)
  const pagar = el('button', { class: 'btn btn-rojo btn-lg btn-block', type: 'submit' }, [t('pagar')])
  form.append(pagar)
  pagar.disabled = true
  const cortarPagos = () => {
    if (form.querySelector('[data-pagos-off]')) return
    const avisoPagos = el('p', { class: 'alerta', 'data-pagos-off': '1' })
    avisoPagos.append(t('pagosNoDisponibles') || 'Pagos no disponibles por el momento', ' ')
    const lineas = getCarrito().map((it) => `- ${it.cantidad} x ${productoPorId(it.id)?.nombre || it.id}`).join('\n')
    avisoPagos.append(el('a', { class: 'btn btn-wa', href: wa(`Hola! Quiero reservar este pedido para retirar en el local y pagar en efectivo o por transferencia:\n${lineas}`), 'data-externo': '1' }, ['Reservar por WhatsApp']))
    pagar.before(avisoPagos)
    pagar.disabled = true
  }
  void fetch(API + '/api/pagos-disponibles')
    .then(async (r) => {
      const data = (await r.json().catch(() => ({}))) as { disponible?: boolean }
      if (estadoBotonPago({ ok: r.ok, disponible: data.disponible }) === 'cobrar') pagar.disabled = false
      else cortarPagos()
    })
    .catch(() => cortarPagos())
  form.append(el('label', { class: 'sr' }, [t('honeypot') || 'Sitio web', el('input', { name: 'empresa', tabindex: '-1', autocomplete: 'off' })]))
  widgetTurnstile(form)
  form.append(el('p', {}, [t('pagoSeguro')]))
  form.append(el('p', {}, [t('aceptas') + ' ', el('a', { href: '/terminos' }, ['Términos']), ' · ', el('a', { href: '/privacidad' }, ['Privacidad'])]))
  const resumen = el('aside', { class: 'resumen' })
  const pintarResumen = () => {
    vaciar(resumen)
    resumen.append(el('h2', {}, [t('resumen')]))
    const cot = cotizar({
      items: getCarrito().map((it) => ({ ...it, precioVisto: undefined })),
      entrega: { tipo: eIn.checked ? 'envio' : 'retiro', barrio: (sel.value || undefined) as string },
      productos: d.productos,
      promos: d.promos,
      config: d.config,
    })
    for (const l of cot.lineas) {
      const row = el('div', { class: 'mini' })
      const p = productoPorId(l.id)
      if (p) row.append(fotoBox(p, 'mini'))
      row.append(el('div', {}, [`${l.nombre} × ${l.cantidad}`, el('div', {}, [formatPrecio(l.precio * l.cantidad)])]))
      resumen.append(row)
    }
    resumen.append(el('p', {}, [`${t('subtotal')}: ${formatPrecio(cot.subtotal)}`]))
    resumen.append(el('p', {}, [`${t('envio')}: ${formatPrecio(cot.envio)}${d.config.envio.ejemplo && cot.envio ? ' (' + t('envioEjemplo') + ')' : ''}`]))
    const total = el('p', { 'aria-live': 'polite' })
    total.append(el('strong', {}, [`${t('total')}: ${formatPrecio(cot.total)}`]))
    resumen.append(total)
    resumen.append(el('p', { class: 'dato' }, [t('iva')]))
    pagar.textContent = tx('pagarConTotal', { total: formatPrecio(cot.total) })
  }
  rIn.addEventListener('change', () => {
    dir.classList.add('oculto')
    pintarResumen()
  })
  eIn.addEventListener('change', () => {
    dir.classList.remove('oculto')
    pintarResumen()
  })
  sel.addEventListener('change', pintarResumen)
  pintarResumen()
  const guardado = localStorage.getItem('pb_cliente')
  if (guardado) {
    const c = JSON.parse(guardado) as Record<string, string>
    for (const [k, v] of Object.entries(c)) {
      const input = form.querySelector<HTMLInputElement>(`[name=${k}]`)
      if (input) input.value = v
    }
  }
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    const fd = new FormData(form)
    const nombre = String(fd.get('nombre') || '')
    const email = String(fd.get('email') || '')
    const tel = limpiarTelefono(String(fd.get('telefono') || ''))
    const problemas: { id: string; msg: string }[] = []
    if (!nombreValido(nombre)) problemas.push({ id: 'nombre', msg: t('errorNombre') })
    if (!emailValido(email)) problemas.push({ id: 'email', msg: t('errorEmail') })
    else if (sugerirEmail(email)) problemas.push({ id: 'email', msg: tx('quisoDecirEmail', { email: sugerirEmail(email)! }) })
    if (!telefonoValido(tel)) problemas.push({ id: 'telefono', msg: t('errorCelular') })
    const dni = String(fd.get('dni') || '').replace(/\D/g, '')
    if (!/^\d{7,8}$/.test(dni)) problemas.push({ id: 'dni', msg: t('errorDni') || 'Escribí el DNI, de 7 u 8 números, sin puntos.' })
    if (eIn.checked && !sel.value) problemas.push({ id: 'barrio', msg: t('errorBarrio') })
    if (eIn.checked && String(fd.get('calle') || '').trim().length < 3) problemas.push({ id: 'calle', msg: t('errorCalle') })
    vaciar(err)
    form.querySelectorAll('.error').forEach((n) => n.remove())
    if (problemas.length) {
      err.append(el('p', {}, [problemas.map((p) => p.msg).join(' ')]))
      const primero = form.querySelector<HTMLElement>(`[name=${problemas[0].id}]`)
      primero?.focus()
      return
    }
    if (chk.checked) localStorage.setItem('pb_cliente', JSON.stringify({ nombre, email, telefono: tel }))
    pagar.disabled = true
    pagar.textContent = t('preparandoPago')
    const lento = window.setTimeout(() => {
      pagar.disabled = false
      pagar.textContent = t('pagar')
      err.textContent = t('pagoTarda')
    }, 12000)
    const cot = cotizar({
      items: getCarrito(),
      entrega: { tipo: eIn.checked ? 'envio' : 'retiro', barrio: sel.value },
      productos: d.productos,
      promos: d.promos,
      config: d.config,
    })
    let res: Response
    try {
      res = await fetch(API + '/api/crear-pedido', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: getCarrito().map((it) => ({ ...it, precioVisto: precioVisto(it) })),
          cliente: { nombre, email, telefono: tel, dni },
          entrega: { tipo: eIn.checked ? 'envio' : 'retiro', calle: fd.get('calle'), piso: fd.get('piso'), barrio: sel.value, indicaciones: '' },
          nota: fd.get('nota'),
          clave: claveCheckout(),
          empresa: String(fd.get('empresa') || ''),
          turnstile: String(fd.get('cf-turnstile-response') || ''),
          envioVisto: cot.envio,
        }),
      })
    } catch {
      // Sin conexión con el servidor de pagos: no se rompe el checkout, se ofrece WhatsApp.
      window.clearTimeout(lento)
      pagar.textContent = t('pagar')
      cortarPagos()
      return
    }
    window.clearTimeout(lento)
    const data = await res.json().catch(() => ({}))
    if (res.status === 409) {
      sessionStorage.removeItem('pb_clave_checkout')
      err.textContent = t('cambiosCheckout')
      pagar.disabled = false
      return
    }
    if (data.ignorado) {
      pagar.disabled = false
      pagar.textContent = t('pagar')
      return
    }
    if (data.error === 'pagos_no_disponibles') {
      cortarPagos()
      return
    }
    if (!res.ok || !data.initPoint) {
      err.textContent = t('errorPago')
      pagar.disabled = false
      pagar.textContent = t('pagar')
      return
    }
    sessionStorage.setItem('pb_pedido_pendiente', JSON.stringify({ id: data.pedidoId, email, initPoint: data.initPoint, token: data.token }))
    location.href = data.initPoint
  })
  layout.append(form, resumen)
  cont.append(layout)
  main.append(cont)
}

function campoInput(label: string, name: string, type: string, auto: string) {
  return el('label', { class: 'campo' }, [el('span', {}, [label]), el('input', { name, type, autocomplete: auto, required: name === 'piso' ? undefined : 'true' })])
}

function precioVisto(it: ItemCarrito): number {
  const p = productoPorId(it.id)
  if (!p) return 0
  const base = it.variante && p.variantes?.[it.variante]?.precio != null ? p.variantes[it.variante].precio! : p.precio
  return resolverPrecio({ ...p, precio: base }, getDatos()!.promos).precio
}

function paginaPago(main: HTMLElement) {
  const cont = el('div', { class: 'contenedor pagina pago-estado' })
  const cual = ruta().split('/')[2]
  const params = new URLSearchParams(location.search)
  const guardado = sessionStorage.getItem('pb_pedido_pendiente')
  const local = guardado ? (JSON.parse(guardado) as { id?: string; email?: string; token?: string }) : {}
  const pedido = params.get('pedido') || params.get('external_reference') || local.id || ''
  const token = params.get('t') || local.token || ''
  const estadoMp = params.get('status') || params.get('collection_status') || ''
  const circulo = el('div', { class: 'circulo', style: 'background:#E8F5EC' }, [icono('loader-circle', 32)])
  const titulo = el('h1', { class: 'h1' }, [t('confirmando')])
  const texto = el('p', { 'aria-live': 'polite' }, [t('confirmando')])
  const detalle = el('div', { class: 'pago-detalle', style: 'max-width:520px;margin:16px auto 0;text-align:left' })
  cont.append(circulo, titulo, texto, detalle)
  main.append(cont)
  const ars = (n: number) => '$' + new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(n || 0)
  type DatosPedido = { id?: string; estado?: string; total?: number; entrega?: string; items?: { nombre: string; cantidad: number; precio: number }[] }
  const mostrarDetalle = (data: DatosPedido, estadoTexto: string) => {
    vaciar(detalle)
    const caja = el('div', { style: 'border:1px solid #E5E5E5;border-radius:12px;padding:16px;background:#fff' })
    const fila = (k: string, v: string, fuerte = false) => {
      const f = el('div', { style: 'display:flex;justify-content:space-between;gap:12px;padding:4px 0' + (fuerte ? ';font-weight:700' : '') })
      f.append(el('span', {}, [k]), el('span', {}, [v]))
      caja.append(f)
    }
    if (pedido || data.id) fila('Número de pedido', data.id || pedido, true)
    fila('Estado', estadoTexto, true)
    for (const it of data.items ?? []) fila(`${it.cantidad} × ${it.nombre}`, ars(it.precio * it.cantidad))
    if (typeof data.total === 'number') fila('Total', `${ars(data.total)} ARS`, true)
    detalle.append(caja)
  }
  const acciones = (reintentar = false) => {
    const fila = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:16px' })
    if (reintentar) fila.append(el('a', { class: 'btn btn-rojo', href: '/checkout' }, [t('reintentarPago')]))
    fila.append(el('a', { class: 'btn btn-sec', href: '/pedido' }, [t('seguirPedido')]))
    fila.append(el('a', { class: 'btn btn-sec', href: '/' }, ['Volver a la tienda']))
    detalle.append(fila)
  }
  const terminarCirculo = (ok: boolean) => {
    vaciar(circulo)
    circulo.append(icono(ok ? 'check' : 'loader-circle', 32))
    if (!ok) circulo.style.background = '#FFF3DC'
  }
  let n = 0
  const tick = async () => {
    n++
    const q = new URLSearchParams()
    if (pedido) q.set('pedido', pedido)
    if (token) q.set('t', token)
    if (local.email) q.set('email', local.email)
    const paymentId = params.get('payment_id') || params.get('collection_id')
    if (paymentId && /^\d+$/.test(paymentId)) q.set('payment_id', paymentId)
    let res: Response | null = null
    let data: DatosPedido = {}
    try {
      res = await fetch(API + '/api/estado-pedido?' + q.toString())
      data = (await res.json().catch(() => ({}))) as DatosPedido
    } catch {
      res = null
    }
    const ok = Boolean(res?.ok)
    if (ok && ['pagado', 'pagado_revisar_stock', 'pagado_revisar_monto', 'preparando', 'listo', 'entregado'].includes(data.estado || '')) {
      terminarCirculo(true)
      titulo.textContent = t('pagoOkTitulo')
      const listo = data.estado === 'listo'
      const estadoTexto = listo ? 'Listo para retirar en sucursal' : data.estado === 'entregado' ? 'Entregado' : 'En proceso'
      texto.textContent = listo
        ? 'Tu pedido está listo para retirar en la sucursal.'
        : data.entrega === 'envio'
          ? 'Recibimos tu pago. Tu pedido está en proceso; te avisamos cuando salga el envío.'
          : 'Recibimos tu pago. Tu pedido está en proceso; te avisamos cuando esté listo para retirar en la sucursal.'
      mostrarDetalle(data, estadoTexto)
      acciones()
      vaciarCarrito()
      sessionStorage.removeItem('pb_pedido_pendiente')
      return
    }
    if (ok && (data.estado === 'cancelado' || data.estado === 'reembolsado' || (cual === 'error' && estadoMp === 'rejected'))) {
      terminarCirculo(false)
      titulo.textContent = t('pagoErrorTitulo')
      texto.textContent = t('pagoErrorTexto')
      mostrarDetalle(data, 'Pago no completado')
      acciones(true)
      return
    }
    const maxIntentos = cual === 'error' ? 3 : 10
    if (n >= maxIntentos) {
      terminarCirculo(false)
      if (cual === 'error') {
        titulo.textContent = t('pagoErrorTitulo')
        texto.textContent = t('pagoErrorTexto')
        mostrarDetalle(ok ? data : {}, 'Pago no completado')
        acciones(true)
        return
      }
      const aprobadoSegunMp = estadoMp === 'approved' || cual === 'exito'
      titulo.textContent = aprobadoSegunMp ? '¡Gracias! Recibimos tu pago' : cual === 'pendiente' ? t('pagoPendTitulo') : t('enRevision')
      texto.textContent = aprobadoSegunMp
        ? 'Mercado Pago aprobó el pago y lo estamos registrando. Guardá tu número de pedido; te vamos a escribir por email con el detalle.'
        : cual === 'pendiente'
          ? t('pagoPendTexto')
          : 'Tu pago todavía no figura acreditado. Si ya pagaste, guardá tu número de pedido y consultá el estado en unos minutos.'
      mostrarDetalle(ok ? data : {}, aprobadoSegunMp ? 'Pago aprobado por Mercado Pago · en confirmación' : 'Pendiente de confirmación')
      acciones()
      return
    }
    setTimeout(() => void tick(), 3000)
  }
  void tick()
}

function abrirMenu() {
  menuAbierto = true
  const d = getDatos()
  if (!d) return
  const velo = el('div', { class: 'velo', 'data-cerrar': '1' })
  const drawer = el('aside', { class: 'drawer', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('menu') })
  const head = el('header')
  head.append(el('strong', {}, [d.config.negocio.nombre]))
  head.append(el('button', { class: 'btn btn-sec', type: 'button', 'data-cerrar': '1' }, [t('cerrar')]))
  const cuerpo = el('div', { class: 'cuerpo' })
  const pintarNodo = (c: Categoria, padre: string) => {
    const hijos = c.tipo === 'enlace' ? [] : hijosVisibles(c.id)
    const fila = el('div', { class: 'fila-cat' })
    const href = c.tipo === 'enlace' ? linkSeguro(c.href) || '/' : `/categoria/${c.ruta}`
    fila.append(el('a', { href }, [c.nombre]))
    if (hijos.length) {
      fila.append(
        el('button', {
          type: 'button',
          class: 'flecha',
          'data-flecha': c.id,
          'data-padre': padre,
          'data-nombre': c.nombre,
          'aria-expanded': 'false',
          'aria-controls': 'sub-' + c.id,
          'aria-label': tx('mostrarSub', { nombre: c.nombre }),
        }, [icono('chevron-down', 18)]),
      )
    }
    cuerpo.append(fila)
    if (hijos.length) {
      const sub = el('div', { id: 'sub-' + c.id, 'data-subde': padre, hidden: 'true', class: 'subcat' })
      sub.append(el('a', { class: 'ver-todo', href: `/categoria/${c.ruta}` }, [tx('verTodo', { nombre: c.nombre })]))
      cuerpo.append(sub)
      for (const h of hijos) {
        const hijos2 = hijosVisibles(h.id)
        const f2 = el('div', { class: 'fila-cat' })
        f2.append(el('a', { href: `/categoria/${h.ruta}` }, [h.nombre]))
        if (hijos2.length) {
          f2.append(
            el('button', {
              type: 'button',
              class: 'flecha',
              'data-flecha': h.id,
              'data-padre': c.id,
              'data-nombre': h.nombre,
              'aria-expanded': 'false',
              'aria-controls': 'sub-' + h.id,
              'aria-label': tx('mostrarSub', { nombre: h.nombre }),
            }, [icono('chevron-down', 18)]),
          )
        }
        sub.append(f2)
        if (hijos2.length) {
          const sub2 = el('div', { id: 'sub-' + h.id, 'data-subde': c.id, hidden: 'true', class: 'subcat' })
          sub2.append(el('a', { class: 'ver-todo', href: `/categoria/${h.ruta}` }, [tx('verTodo', { nombre: h.nombre })]))
          for (const n of hijos2) sub2.append(el('a', { href: `/categoria/${n.ruta}`, style: 'display:flex;min-height:44px;align-items:center' }, [n.nombre]))
          sub.append(sub2)
        }
      }
    }
  }
  for (const dep of hijosVisibles(null)) pintarNodo(dep, 'raiz')
  for (const extra of d.config.navExtra ?? []) {
    if (extra.href === '/') continue
    cuerpo.append(el('a', { href: extra.href, style: 'display:flex;min-height:52px;align-items:center;font-weight:600' }, [extra.texto]))
  }
  cuerpo.append(el('a', { href: '/pedido', style: 'display:flex;min-height:52px;align-items:center' }, [t('seguirPedido')]))
  cuerpo.append(el('a', { class: 'btn btn-wa btn-block', href: wa(t('whatsappGeneral')) }, [t('whatsapp')]))
  cuerpo.append(el('p', {}, [textoAbierto().texto]))
  drawer.append(head, cuerpo)
  document.body.append(velo, drawer)
  document.body.classList.add('sin-scroll')
  soltarFoco = atraparFoco(drawer, cerrarPaneles)
}

function abrirCarrito(focoAlAbrir: boolean) {
  cartAbierto = true
  document.getElementById('drawer-carrito')?.remove()
  const d = getDatos()
  const drawer = el('aside', { id: 'drawer-carrito', class: 'carrito', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('carrito') })
  const head = el('header')
  head.append(el('strong', {}, [`${t('carrito')} (${cantidadCarrito()})`]))
  head.append(el('button', { class: 'btn btn-sec', type: 'button', 'data-cerrar': '1' }, [t('cerrar')]))
  const cuerpo = el('div', { class: 'cuerpo' })
  if (!getCarrito().length) {
    cuerpo.append(el('p', {}, [t('carritoVacio')]))
    cuerpo.append(el('a', { class: 'btn btn-rojo', href: '/productos' }, [t('verProductos')]))
  } else if (d) {
    const cot = cotizar({
      items: getCarrito().map((it) => ({ ...it, precioVisto: vistos.get(it.id + (it.variante || '')) })),
      entrega: { tipo: 'retiro' },
      productos: d.productos,
      promos: d.promos,
      config: d.config,
    })
    if (cot.cambios.length) {
      const aviso = el('div', { class: 'alerta', role: 'alert' })
      for (const c of cot.cambios) {
        if (c.tipo === 'precio') aviso.append(el('div', {}, [tx('precioCambio', { nombre: c.nombre, antes: formatPrecio(c.antes || 0), ahora: formatPrecio(c.ahora || 0) })]))
        if (c.tipo === 'stock') aviso.append(el('div', {}, [tx('stockAjustado', { n: c.ahora || 0, nombre: c.nombre })]))
        if (c.tipo === 'agotado') aviso.append(el('div', {}, [tx('seAgoto', { nombre: c.nombre })]))
      }
      cuerpo.append(aviso)
    }
    for (const it of getCarrito()) {
      const p = productoPorId(it.id)
      if (!p) continue
      vistos.set(it.id + (it.variante || ''), precioVisto(it))
      const row = el('div', { class: 'linea' })
      row.append(fotoBox(p, 'mini'))
      const info = el('div')
      info.append(el('strong', {}, [p.nombre]))
      if (it.variante) info.append(el('div', { class: 'dato' }, [p.variantes?.[it.variante]?.nombre || '']))
      const stock = stockDeProducto(p, it.variante)
      info.append(el('div', {}, [formatPrecio(precioVisto(it))]))
      const step = el('div', { class: 'stepper' })
      const menos = el('button', { type: 'button' }, ['−'])
      const mas = el('button', { type: 'button' }, ['+'])
      menos.addEventListener('click', () => cambiarCantidad(it.id, it.variante, it.cantidad - 1))
      mas.addEventListener('click', () => cambiarCantidad(it.id, it.variante, Math.min(it.cantidad + 1, Math.min(TOPE_CANTIDAD, stock))))
      step.append(menos, el('span', {}, [String(it.cantidad)]), mas)
      const quitar = el('button', { type: 'button', class: 'btn btn-sec' }, [t('quitar')])
      quitar.addEventListener('click', () => {
        const prev = quitarItem(it.id, it.variante)
        if (prev) toast(tx('quitaste', { nombre: p.nombre }), t('deshacer'), () => restaurarItem(prev))
      })
      info.append(step, quitar)
      if (stock <= 0) info.append(el('div', {}, [t('sinStock')]))
      row.append(info)
      cuerpo.append(row)
    }
    const cot2 = cotizar({ items: getCarrito(), entrega: { tipo: 'retiro' }, productos: d.productos, promos: d.promos, config: d.config })
    cuerpo.append(el('p', {}, [`${t('subtotal')}: ${formatPrecio(cot2.subtotal)}`]))
    cuerpo.append(el('p', {}, [t('envioDespues')]))
    cuerpo.append(el('p', {}, [t('retiroGratis')]))
    if (cot2.lineas.length) cuerpo.append(el('a', { class: 'btn btn-rojo btn-lg btn-block', href: '/checkout' }, [t('iniciarCompra')]))
    else cuerpo.append(el('a', { class: 'btn btn-rojo btn-block', href: '/productos' }, [t('verProductos')]))
    cuerpo.append(el('p', {}, [el('a', { href: '/productos' }, [t('seguirComprando')])]))
    cuerpo.append(el('p', {}, [t('pagasCon')]))
  }
  drawer.append(head, cuerpo)
  document.body.append(drawer)
  document.body.classList.add('sin-scroll')
  if (focoAlAbrir) soltarFoco = atraparFoco(drawer, cerrarPaneles)
}

function cerrarPaneles() {
  cartAbierto = false
  menuAbierto = false
  megaId = null
  soltarFoco?.()
  soltarFoco = null
  document.getElementById('drawer-carrito')?.remove()
  document.querySelectorAll('.drawer,.velo').forEach((n) => n.remove())
  document.body.classList.remove('sin-scroll')
}

function toast(mensaje: string, accion: string, fn: () => void) {
  const host = document.getElementById('toast')
  if (!host) return
  vaciar(host)
  const box = el('div', { class: 'toast', role: 'status' })
  box.append(el('span', {}, [mensaje]))
  const b = el('button', { class: 'btn btn-sec', type: 'button' }, [accion])
  b.addEventListener('click', () => {
    fn()
    vaciar(host)
  })
  const x = el('button', { class: 'btn', type: 'button', 'aria-label': t('cerrar') }, ['×'])
  x.addEventListener('click', () => vaciar(host))
  box.append(b, x)
  host.append(box)
  const timer = window.setTimeout(() => vaciar(host), 5000)
  box.addEventListener('mouseenter', () => window.clearTimeout(timer))
}

function pulso() {
  document.querySelector('.contador')?.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 300 })
}

function tituloDoc(): string {
  const d = getDatos()
  const base = d?.config.negocio.nombre || 'Punto Bici'
  if (ruta() === '/') return d?.config.seo?.inicio?.titulo || base
  if (ruta().startsWith('/producto/')) {
    const slug = decodeURIComponent(ruta().split('/').pop() || '')
    const p = d?.productos.find((x) => x.slug === slug)
    return p ? `${p.seoTitulo || p.nombre} | ${base}` : base
  }
  const cat = categoriaActual()
  if (cat) return `${cat.nombre} en Mar del Plata | ${base}`
  return base
}

function descripcionDoc(): string {
  const d = getDatos()
  if (ruta() === '/') return d?.config.seo?.inicio?.descripcion || ''
  const cat = categoriaActual()
  if (cat) return `${cat.nombre} en ${d?.config.negocio.ciudad || ''}. ${t('retiroGratis')}`
  return d?.config.seo?.inicio?.descripcion || ''
}

function jsonldLocal() {
  const n = getDatos()?.config.negocio
  if (!n) return
  const prev = document.getElementById('jsonld-local')
  prev?.remove()
  const s = document.createElement('script')
  s.id = 'jsonld-local'
  s.type = 'application/ld+json'
  s.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BikeStore',
    name: n.nombre,
    address: { '@type': 'PostalAddress', streetAddress: n.direccion, addressLocality: n.ciudad, addressRegion: n.provincia, addressCountry: 'AR' },
    telephone: n.telefono || undefined,
    hasMap: n.mapaUrl || undefined,
    sameAs: n.redes?.ig ? [n.redes.ig] : undefined,
    openingHoursSpecification: horariosPorDia(getDatos()!.config.horarios).map((d) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.weekday],
      opens: d.franja.abre,
      closes: d.franja.cierra,
    })),
  })
  document.head.append(s)
}

void menuAbierto
void franjaDelDia

// Aparición progresiva de la portada: cada elemento se revela al entrar en pantalla, con un leve escalonamiento.
function revelarAlEntrar(hero: HTMLElement) {
  const items = [...hero.querySelectorAll<HTMLElement>('.revelar')]
  const mostrar = (n: HTMLElement) => n.classList.add('visible')
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach(mostrar)
    return
  }
  const orden = new Map<Element, number>()
  hero.querySelectorAll('.slide').forEach((sl) => sl.querySelectorAll('.revelar').forEach((n, k) => orden.set(n, k)))
  items.forEach((n) => { n.style.transitionDelay = `${(orden.get(n) ?? 0) * 140}ms` })
  const io = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue
      mostrar(e.target as HTMLElement)
      io.unobserve(e.target)
    }
  }, { threshold: 0.2 })
  items.forEach((n) => io.observe(n))
}
