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
