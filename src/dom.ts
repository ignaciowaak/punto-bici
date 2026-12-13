/** Prefijo de publicación ('' en la raíz, '/punto-bici' en GitHub Pages). */
export const BASE = String(import.meta.env?.BASE_URL || '/').replace(/\/$/, '')

/** Agrega el prefijo a una ruta interna absoluta ("/productos"). */
export function conBase(p: string): string {
  if (!BASE || !p.startsWith('/') || p.startsWith('//') || p === BASE || p.startsWith(BASE + '/')) return p
  return BASE + p
}

/** Saca el prefijo de una ruta del navegador. */
export function sinBase(p: string): string {
  if (BASE && (p === BASE || p.startsWith(BASE + '/'))) return p.slice(BASE.length) || '/'
  return p
}

/** Ruta actual sin el prefijo. */
export function ruta(): string {
  return sinBase(location.pathname)
}

// Respaldo de 404.html en GitHub Pages: vuelve a la ruta pedida.
if (typeof location !== 'undefined') {
  const r = new URLSearchParams(location.search).get('__r')
  if (r && r.startsWith('/')) history.replaceState(null, '', r)
}

/* Archivos guardados en Firebase (rtdb-media://id): se piden aparte y se ponen cuando llegan. */
type ResolverMedio = (valor: string) => Promise<string>
let resolverMedio: ResolverMedio | null = null
const PREFIJO_MEDIO = 'rtdb-media://'

export function usarResolverMedios(fn: ResolverMedio) {
  resolverMedio = fn
}

/** Pone src/poster/href. Si es una referencia a un archivo de Firebase, la resuelve sin trabar la página. */
export function ponerUrl(node: Element, attr: string, valor: string) {
  if (valor.startsWith(PREFIJO_MEDIO)) {
    node.setAttribute('data-medio-' + attr, valor)
    node.removeAttribute(attr)
    resolverMedio?.(valor)
      .then((url) => {
        if (url && node.getAttribute('data-medio-' + attr) === valor) node.setAttribute(attr, url)
      })
      .catch(() => node.setAttribute('data-medio-error', '1'))
    return
  }
  node.removeAttribute('data-medio-' + attr)
  node.setAttribute(attr, attr === 'href' || attr === 'src' ? conBase(valor) : valor)
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number | boolean | null | undefined> = {},
  kids: Array<Node | string | null | false | undefined> = [],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue
    if (k === 'class') node.className = String(v)
    else if (k === 'for') node.setAttribute('for', String(v))
    else if (v === true) node.setAttribute(k, '')
    else if ((k === 'href' || k === 'src' || k === 'poster') && typeof v === 'string') ponerUrl(node, k, v)
    else node.setAttribute(k, String(v))
  }
  for (const kid of kids) {
    if (kid == null || kid === false) continue
    node.append(kid instanceof Node ? kid : document.createTextNode(kid))
  }
  return node
}

export function vaciar(node: HTMLElement) {
  while (node.firstChild) node.removeChild(node.firstChild)
}

export function foco(node: HTMLElement) {
  node.setAttribute('tabindex', '-1')
  node.focus()
}

export function atraparFoco(contenedor: HTMLElement, alCerrar: () => void): () => void {
  const previo = document.activeElement as HTMLElement | null
  const sel = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
  const lista = () => [...contenedor.querySelectorAll<HTMLElement>(sel)].filter((e) => !e.hasAttribute('disabled') && e.tabIndex !== -1)
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      alCerrar()
      return
    }
    if (e.key !== 'Tab') return
    const items = lista()
    if (!items.length) return
    const primero = items[0]
    const ultimo = items[items.length - 1]
    if (e.shiftKey && document.activeElement === primero) {
      e.preventDefault()
      ultimo.focus()
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault()
      primero.focus()
    }
  }
  contenedor.addEventListener('keydown', onKey)
  lista()[0]?.focus()
  return () => {
    contenedor.removeEventListener('keydown', onKey)
    previo?.focus()
  }
}
