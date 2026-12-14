/** Panel: lista de turnos con Aprobar (día y hora definitivos) / Rechazar, reprogramar y WhatsApp manual. */
import { el } from '../src/dom.ts'
import { fechaDelTurno, fechaTurno, nombreCompleto, servicioTurno, telefonoWhatsapp } from '../shared/turnos.ts'
import './turnos.css'

export type TurnoAdmin = {
  id: string; creado?: number; estado?: string; servicio?: string; bici?: string; marca?: string; dia?: string; franja?: string; fecha?: string; hora?: string
  comentario?: string; nombre?: string; apellido?: string; telefono?: string; email?: string; push?: unknown; avisos?: Record<string, number>
}
export type Extra = { fecha?: string; hora?: string }
const ORDEN: Record<string, number> = { pendiente: 0, nuevo: 1, aprobado: 2, contactado: 3, hecho: 4, rechazado: 5, cancelado: 6 }
const ETIQUETA: Record<string, string> = { pendiente: 'Pendiente', nuevo: 'Nuevo', aprobado: 'Aprobado', contactado: 'Contactado', hecho: 'Hecho', rechazado: 'Rechazado', cancelado: 'Cancelado' }

/** Hora sugerida según la franja que pidió el cliente. */
const horaSugerida = (franja = '') => (/tarde/i.test(franja) ? '15:00' : '09:30')

export function enlaceWhatsapp(t: TurnoAdmin): string {
  const cuando = t.fecha ? fechaTurno(t.fecha) + (t.hora ? ' a las ' + t.hora + ' hs' : '') : fechaTurno(t.dia) + (t.franja ? ' (' + t.franja.toLowerCase() + ')' : '')
  const msg = 'Hola ' + (t.nombre || '') + ', te escribimos de Punto Bici por tu turno ' + t.id + ' del ' + cuando + '.'
  return 'https://wa.me/' + telefonoWhatsapp(t.telefono) + '?text=' + encodeURIComponent(msg)
}

export function listaTurnos(turnos: Record<string, TurnoAdmin>, accion: (id: string, estado: string, extra?: Extra) => Promise<void>): HTMLElement {
  const lista = el('div', { class: 'tu-lista' })
  const items = Object.values(turnos).filter(Boolean).sort((a, b) => (ORDEN[a.estado || 'nuevo'] ?? 9) - (ORDEN[b.estado || 'nuevo'] ?? 9) || String(fechaDelTurno(a)).localeCompare(String(fechaDelTurno(b))) || (b.creado || 0) - (a.creado || 0))
  const pendientes = items.filter((t) => t.estado === 'pendiente' || !t.estado || t.estado === 'nuevo').length
  lista.append(el('p', { class: 'tu-resumen' }, [pendientes ? pendientes + (pendientes === 1 ? ' turno por aprobar.' : ' turnos por aprobar.') : 'No hay turnos por aprobar.']))
  for (const t of items) {
    const estado = t.estado || 'nuevo'
    const card = el('div', { class: 'card tu-card tu-' + estado })
    card.append(el('div', { class: 'tu-cabeza' }, [el('strong', {}, [t.id]), el('span', { class: 'tu-estado' }, [ETIQUETA[estado] || estado])]))
    card.append(el('p', { class: 'tu-cuando' }, [servicioTurno(t.servicio) + ' · ' + (t.bici || '') + (t.marca ? ' ' + t.marca : '')]))
    if (t.fecha) card.append(el('p', { class: 'tu-fecha' }, ['Confirmado: ' + fechaTurno(t.fecha) + (t.hora ? ' · ' + t.hora + ' hs' : '')]))
    card.append(el('p', { class: 'tu-pedido' }, ['Pidió: ' + fechaTurno(t.dia) + (t.franja ? ' · ' + t.franja : '')]))
    card.append(el('p', { class: 'tu-datos' }, [(nombreCompleto(t) || 'Sin nombre') + (t.telefono ? ' · ' + t.telefono : '') + (t.email ? ' · ' + t.email : '') + (t.push ? ' · avisos en el navegador activos' : '')]))
    if (t.comentario) card.append(el('p', { class: 'tu-nota' }, ['“' + t.comentario + '”']))
    const botones = el('div', { class: 'tu-botones' })
    const panel = el('form', { class: 'tu-panel', hidden: true })
    const inFecha = el('input', { type: 'date', required: 'true', value: fechaDelTurno(t), 'aria-label': 'Día de la visita' }) as HTMLInputElement
    const inHora = el('input', { type: 'time', required: 'true', value: t.hora || horaSugerida(t.franja), 'aria-label': 'Hora de la visita' }) as HTMLInputElement
    const ok = el('button', { class: 'btn', type: 'submit' }, ['Confirmar y avisar'])
    const cancelar = el('button', { class: 'btn sec', type: 'button' }, ['Cancelar'])
    const titulo = el('p', { class: 'tu-panel-t' }, ['Día y hora definitivos de la visita'])
    panel.append(titulo, el('div', { class: 'tu-panel-f' }, [el('label', {}, ['Día', inFecha]), el('label', {}, ['Hora', inHora])]), el('div', { class: 'tu-botones' }, [ok, cancelar]))
    let modo = 'aprobado'
    const abrir = (m: string, txt: string) => { modo = m; ok.textContent = txt; panel.hidden = false; inFecha.focus() }
    cancelar.addEventListener('click', () => { panel.hidden = true })
    panel.addEventListener('submit', async (ev) => {
      ev.preventDefault()
      if (!inFecha.value || !inHora.value) return
      card.querySelectorAll('button').forEach((x) => x.setAttribute('disabled', 'true'))
      await accion(t.id, modo, { fecha: inFecha.value, hora: inHora.value })
    })
    const boton = (texto: string, clase: string, nuevo: string, confirmar?: string) => {
      const b = el('button', { class: clase, type: 'button' }, [texto])
      b.addEventListener('click', async () => {
        if (confirmar && !confirm(confirmar)) return
        botones.querySelectorAll('button').forEach((x) => x.setAttribute('disabled', 'true'))
        await accion(t.id, nuevo)
      })
      botones.append(b)
    }
    const abre = (texto: string, clase: string, m: string, txt: string) => {
      const b = el('button', { class: clase, type: 'button' }, [texto])
      b.addEventListener('click', () => abrir(m, txt))
      botones.append(b)
    }
    if (estado === 'pendiente' || estado === 'nuevo') {
      abre('Aprobar', 'btn', 'aprobado', 'Aprobar y avisar')
      boton('Rechazar', 'btn sec', 'rechazado', '¿Rechazar el turno ' + t.id + '? Le mandamos un email avisando.')
    }
    if (estado === 'nuevo') boton('Marcar contactado', 'btn sec', 'contactado')
    if (estado === 'aprobado') abre('Cambiar día u hora', 'btn sec', 'reprogramar', 'Guardar y avisar')
    if (estado === 'aprobado' || estado === 'contactado') boton('Marcar hecho', 'btn sec', 'hecho')
    if (t.telefono) botones.append(el('a', { class: 'btn sec tu-wa', href: enlaceWhatsapp(t), target: '_blank', rel: 'noopener' }, ['WhatsApp']))
    card.append(botones, panel)
    if (t.telefono) card.append(el('p', { class: 'tu-ayuda' }, ['WhatsApp abre el chat con un mensaje listo; lo mandás vos.']))
    lista.append(card)
  }
  return lista
}
