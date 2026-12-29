import { el } from '../../src/dom.ts'
import { slugify } from '../../shared/formato.ts'
import type { Categoria, GondolaConfig } from '../../shared/tipos.ts'
import { gondolasPorDefecto, hayGondolasGuardadas, listarGondolas } from '../../src/showroom/mapa-categorias.ts'
import { toast } from './dialogo.ts'

type Opciones = {
  gondolas: Record<string, GondolaConfig>
  errorLectura: boolean
  categorias: Record<string, Categoria>
  /** Escribe el conjunto completo en gondolas. */
  escribir: (gondolas: Record<string, GondolaConfig>, cambios: Record<string, GondolaConfig>, inicial: boolean) => Promise<void>
  publicar: () => Promise<void>
  refrescar: () => void
}

/** Vista simple para administrar las góndolas del showroom. No escribe nada hasta pulsar Guardar. */
export function vistaGondolasAdmin(o: Opciones): HTMLElement {
  const box = el('div')
  box.append(el('h1', {}, ['Góndolas']))
  box.append(el('p', {}, ['Elegí qué categorías se muestran en cada góndola del local 3D. Una góndola sin productos no aparece en la tienda.']))
  if (o.errorLectura) {
    box.append(el('p', { class: 'aviso', role: 'alert' }, ['No se pudieron leer las góndolas. Revisá los permisos de la base de datos antes de guardar.']))
    return box
  }

  let guardado = o.gondolas
  let editando: string | null = null
  let creando = false
  const contenido = el('div')
  box.append(contenido)

  const actuales = () => listarGondolas(guardado)

  async function guardar(cambios: Record<string, GondolaConfig>, inicializar = false) {
    const inicial = !hayGondolasGuardadas(guardado)
    const completas: Record<string, GondolaConfig> = {
      ...(inicial ? gondolasPorDefecto() : guardado),
      ...cambios,
    }
    const limpio = JSON.parse(JSON.stringify(completas)) as Record<string, GondolaConfig>
    await o.escribir(limpio, JSON.parse(JSON.stringify(cambios)) as Record<string, GondolaConfig>, inicial || inicializar)
    guardado = limpio
    await o.publicar()
  }

  function boton(texto: string, accion: () => void | Promise<void>, secundario = true): HTMLButtonElement {
    const b = el('button', { class: secundario ? 'btn sec' : 'btn', type: 'button', style: 'margin:3px' }, [texto])
    b.addEventListener('click', async () => {
      b.disabled = true
      try {
        await accion()
      } catch (err) {
        toast(mensajeError(err))
      } finally {
        b.disabled = false
      }
    })
    return b
  }

  function categoriasOrdenadas(): { raiz: Categoria; items: { c: Categoria; nivel: number }[] }[] {
    const todas = Object.values(o.categorias).filter((c) => !c.archivado && c.tipo !== 'enlace')
    const orden = (a: Categoria, b: Categoria) => (a.orden ?? 0) - (b.orden ?? 0) || a.nombre.localeCompare(b.nombre, 'es')
    const vistos = new Set<string>()
    const grupos: { raiz: Categoria; items: { c: Categoria; nivel: number }[] }[] = []
    const raices = todas.filter((c) => !c.parentId || !o.categorias[c.parentId]).sort(orden)
    for (const raiz of raices) {
      const items: { c: Categoria; nivel: number }[] = []
      const recorrer = (c: Categoria, nivel: number) => {
        if (vistos.has(c.id)) return
        vistos.add(c.id)
        items.push({ c, nivel })
        for (const h of todas.filter((x) => x.parentId === c.id).sort(orden)) recorrer(h, nivel + 1)
      }
      recorrer(raiz, 0)
      grupos.push({ raiz, items })
    }
    return grupos
  }

  function formulario(): HTMLElement {
    const g = editando ? actuales().find((x) => x.id === editando) : undefined
    const form = el('form', { class: 'card', style: 'margin-top:16px' })
    form.append(el('h2', {}, [g ? 'Editar «' + g.nombre + '»' : 'Nueva góndola']))
    const siguiente = actuales().reduce((m, x) => Math.max(m, Number(x.orden) || 0), -1) + 1
    const nombre = el('input', { name: 'nombre', type: 'text', required: true, minlength: '2', maxlength: '80', value: g?.nombre ?? '' }) as HTMLInputElement
    const orden = el('input', { name: 'orden', type: 'number', step: '1', min: '0', value: String(g?.orden ?? siguiente) }) as HTMLInputElement
    form.append(el('label', { class: 'campo' }, [el('span', {}, ['Nombre de la góndola']), nombre]))
    form.append(el('label', { class: 'campo' }, [el('span', {}, ['Orden (el número más bajo va primero)']), orden]))

    const fieldset = el('fieldset', { style: 'border:0;padding:0;margin:16px 0' })
    fieldset.append(el('legend', {}, [el('strong', {}, ['¿Qué categorías van en esta góndola?'])]))
    fieldset.append(el('p', {}, ['Si marcás una categoría, también entran sus subcategorías, salvo que una subcategoría esté marcada en otra góndola.']))
    if (g?.rol === 'ofertas') fieldset.append(el('p', {}, ['Las promociones vigentes aparecen solas en esta góndola.']))
    if (g?.rol === 'respaldo') fieldset.append(el('p', {}, ['Acá también van los productos que no pertenecen a ninguna otra góndola.']))
    if (g?.id === 'camaras-bicis' || g?.id === 'camaras-motos') {
      fieldset.append(el('p', {}, ['Si las dos góndolas de cámaras comparten una categoría, las cámaras de moto van a Cámaras de Motos y las demás a Cámaras de Bicis.']))
    }

    const lista = actuales()
    for (const grupo of categoriasOrdenadas()) {
      const abierto = grupo.items.some(({ c }) => g?.categorias?.[c.id])
      const det = el('details', { open: abierto, style: 'padding:8px 0;border-bottom:1px solid #e5e5e5' })
      det.append(el('summary', { style: 'cursor:pointer;font-weight:700;padding:6px 0' }, [grupo.raiz.nombre]))
      for (const { c, nivel } of grupo.items) {
        const input = el('input', { type: 'checkbox', name: 'categorias', value: c.id, checked: Boolean(g?.categorias?.[c.id]) }) as HTMLInputElement
        const otras = lista.filter((x) => x.id !== g?.id && !x.archivada && x.categorias?.[c.id]).map((x) => x.nombre)
        const label = el('label', { style: 'display:flex;align-items:center;gap:8px;padding:5px 0;padding-left:' + (nivel * 20 + 4) + 'px;cursor:pointer' }, [
          input,
          el('span', {}, [c.nombre]),
        ])
        if (otras.length) label.append(el('small', { style: 'opacity:.7' }, ['(también en ' + otras.join(', ') + ')']))
        det.append(label)
      }
      fieldset.append(det)
    }
    form.append(fieldset)

    const guardarBtn = el('button', { class: 'btn', type: 'submit' }, ['Guardar góndola']) as HTMLButtonElement
    const cancelar = boton('Cancelar', () => {
      editando = null
      creando = false
      dibujar()
    })
    form.append(guardarBtn, cancelar)
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault()
      const n = nombre.value.trim()
      const num = Number(orden.value)
      if (n.length < 2 || n.length > 80) {
        toast('Escribí un nombre de 2 a 80 letras.')
        return
      }
      if (orden.value.trim() === '' || !Number.isFinite(num) || num < 0) {
        toast('Escribí un número de orden igual o mayor que cero.')
        return
      }
      const categorias: Record<string, boolean> = {}
      form.querySelectorAll<HTMLInputElement>('input[name="categorias"]:checked').forEach((i) => {
        categorias[i.value] = true
      })
      // Conservar selecciones de categorías que no se muestran en el formulario.
      if (g) {
        const mostradas = new Set([...form.querySelectorAll<HTMLInputElement>('input[name="categorias"]')].map((i) => i.value))
        for (const [cid, v] of Object.entries(g.categorias ?? {})) {
          if (v && !mostradas.has(cid)) categorias[cid] = true
        }
      }
      let id = g?.id
      if (!id) {
        const base = 'g-' + ((slugify(n) || 'gondola').slice(0, 55).replace(/-+$/g, '') || 'gondola')
        id = base
        let i = 2
        const ocupados = new Set(actuales().map((x) => x.id))
        while (ocupados.has(id)) id = base + '-' + i++
      }
      const nueva: GondolaConfig = {
        ...(g ?? { fija: false }),
        id,
        nombre: n,
        orden: Math.round(num),
        categorias,
      }
      guardarBtn.disabled = true
      try {
        await guardar({ [id]: nueva })
        toast('Góndola guardada. Ya se ve en la tienda.')
        editando = null
        creando = false
        o.refrescar()
      } catch (err) {
        toast(mensajeError(err))
        guardarBtn.disabled = false
      }
    })
    return form
  }

  function dibujar() {
    contenido.replaceChildren()
    if (!hayGondolasGuardadas(guardado)) {
      const aviso = el('div', { class: 'card', style: 'margin-bottom:16px' })
      aviso.append(el('p', {}, ['La tienda está usando las 14 góndolas iniciales. Guardalas para poder administrarlas acá.']))
      aviso.append(boton('Guardar góndolas iniciales', async () => {
        await guardar({}, true)
        toast('Góndolas iniciales guardadas.')
        o.refrescar()
      }, false))
      contenido.append(aviso)
    }

    if (creando || editando) {
      contenido.append(formulario())
    } else {
      contenido.append(boton('+ Nueva góndola', () => {
        creando = true
        dibujar()
        contenido.querySelector<HTMLInputElement>('input[name="nombre"]')?.focus()
      }, false))
    }

    const lista = actuales()
    for (const archivadas of [false, true]) {
      const grupo = lista.filter((g) => Boolean(g.archivada) === archivadas)
      if (archivadas && grupo.length) contenido.append(el('h2', {}, ['Archivadas']))
      for (const g of grupo) {
        const fila = el('div', { class: 'card', style: 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:10px' })
        const nombres = Object.keys(g.categorias ?? {})
          .filter((id) => g.categorias[id])
          .map((id) => o.categorias[id]?.nombre)
          .filter((n): n is string => Boolean(n))
        const detalle = g.rol === 'ofertas'
          ? 'Productos con promoción vigente'
          : nombres.length
            ? nombres.join(', ')
            : 'Sin categorías seleccionadas'
        fila.append(el('div', { style: 'flex:1 1 260px;min-width:0' }, [
          el('strong', {}, [g.nombre]),
          el('small', { style: 'margin-left:8px' }, ['Orden ' + g.orden]),
          el('p', { style: 'margin:6px 0 0;overflow-wrap:anywhere' }, [detalle]),
        ]))
        const acciones = el('div')
        if (!g.archivada) {
          acciones.append(boton('Editar', () => {
            editando = g.id
            creando = false
            dibujar()
            contenido.scrollIntoView({ block: 'start', behavior: 'smooth' })
          }))
        }
        acciones.append(boton(g.archivada ? 'Restaurar' : 'Archivar', async () => {
          await guardar({ [g.id]: { ...g, archivada: !g.archivada } })
          toast(g.archivada ? 'Góndola restaurada.' : 'Góndola archivada.')
          o.refrescar()
        }))
        fila.append(acciones)
        contenido.append(fila)
      }
    }
  }

  dibujar()
  return box
}

function mensajeError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err ?? '')
  if (/permission[_ ]denied/i.test(msg)) return 'No tenés permiso para guardar góndolas. Cerrá sesión, volvé a entrar con la cuenta de administrador y probá de nuevo.'
  if (/network|offline|failed to fetch/i.test(msg)) return 'No hay conexión. Revisá internet y probá de nuevo.'
  return 'No se pudo guardar la góndola. Probá de nuevo en un momento.'
}
