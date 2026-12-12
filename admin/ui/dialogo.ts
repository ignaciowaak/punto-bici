import { atraparFoco, el } from '../../src/dom.ts'

export function modal(opts: { titulo: string; cuerpo: string; confirmar: string; peligro?: boolean }): Promise<boolean> {
  return new Promise((resolve) => {
    const velo = el('div', { class: 'ad-modal', role: 'dialog', 'aria-modal': 'true' })
    const box = el('div', { class: 'ad-dialogo' })
    const titulo = el('h2', { id: 'ad-modal-titulo' }, [opts.titulo])
    const cuerpo = el('p', { id: 'ad-modal-cuerpo' }, [opts.cuerpo])
    velo.setAttribute('aria-labelledby', 'ad-modal-titulo')
    velo.setAttribute('aria-describedby', 'ad-modal-cuerpo')
    const acciones = el('div', { class: 'fila', style: 'justify-content:flex-end' })
    const cancelar = el('button', { class: 'btn sec', type: 'button' }, ['Cancelar'])
    const ok = el('button', { class: opts.peligro ? 'ad-btn ad-btn--peligro' : 'btn', type: 'button' }, [opts.confirmar])
    const cerrar = (valor: boolean) => {
      soltar()
      velo.remove()
      resolve(valor)
    }
    cancelar.addEventListener('click', () => cerrar(false))
    ok.addEventListener('click', () => cerrar(true))
    acciones.append(cancelar, ok)
    box.append(titulo, cuerpo, acciones)
    velo.append(box)
    document.body.append(velo)
    const soltar = atraparFoco(box, () => cerrar(false))
    cancelar.focus()
  })
}

export function toast(texto: string, accion?: { texto: string; alHacer: () => void }) {
  document.querySelectorAll('.ad-toast').forEach((v) => v.remove())
  const n = el('div', { class: 'ad-toast', role: 'status' }, [texto])
  if (accion) {
    const b = el('button', { class: 'ad-toast-accion', type: 'button' }, [accion.texto])
    b.addEventListener('click', () => {
      n.remove()
      accion.alHacer()
    })
    n.append(b)
  }
  document.body.append(n)
  window.setTimeout(() => n.remove(), accion ? 8000 : 5000)
}
