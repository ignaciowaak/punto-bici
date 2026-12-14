/** Panel: lista de turnos con Aprobar / Rechazar y WhatsApp manual. */
import { el } from '../src/dom.ts'
import { fechaTurno, servicioTurno, telefonoWhatsapp } from '../shared/turnos.ts'
import './turnos.css'

export type TurnoAdmin = {
  id: string; creado?: number; estado?: string; servicio?: string; bici?: string; dia?: string; franja?: string
  comentario?: string; nombre?: string; telefono?: string; email?: string; push?: unknown; avisos?: Record<string, number>
}
const ORDEN: Record<string, number> = { pendiente: 0, nuevo: 1, aprobado: 2, contactado: 3, hecho: 4, rechazado: 5, cancelado: 6 }
const ETIQUETA: Record<string, string> = { pendiente: 'Pendiente', nuevo: 'Nuevo', aprobado: 'Aprobado', contactado: 'Contactado', hecho: 'Hecho', rechazado: 'Rechazado', cancelado: 'Cancelado' }

export function enlaceWhatsapp(t: TurnoAdmin): string {
  const msg = 'Hola ' + (t.nombre || '') + ', te escribimos de Punto Bici por tu turno ' + t.id + ' del ' + fechaTurno(t.dia) + (t.franja ? ' (' + t.franja.toLowerCase() + ')' : '') + '.'
  return 'https://wa.me/' + telefonoWhatsapp(t.telefono) + '?text=' + encodeURIComponent(msg)
}

export function listaTurnos(turnos: Record<string, TurnoAdmin>, accion: (id: string, estado: string) => Promise<void>): HTMLElement {
  const lista = el('div', { class: 'tu-lista' })
  const items = Object.values(turnos).filter(Boolean).sort((a, b) => (ORDEN[a.estado || 'nuevo'] ?? 9) - (ORDEN[b.estado || 'nuevo'] ?? 9) || String(a.dia || '').localeCompare(String(b.dia || '')) || (b.creado || 0) - (a.creado || 0))
  const pendientes = items.filter((t) => t.estado === 'pendiente' || !t.estado || t.estado === 'nuevo').length
  lista.append(el('p', { class: 'tu-resumen' }, [pendientes ? pendientes + (pendientes === 1 ? ' turno por aprobar.' : ' turnos por aprobar.') : 'No hay turnos por aprobar.']))
  for (const t of items) {
    const estado = t.estado || 'nuevo'
    const card = el('div', { class: 'card tu-card tu-' + estado })
    card.append(el('div', { class: 'tu-cabeza' }, [el('strong', {}, [t.id]), el('span', { class: 'tu-estado' }, [ETIQUETA[estado] || estado])]))
    card.append(el('p', { class: 'tu-cuando' }, [fechaTurno(t.dia) + (t.franja ? ' · ' + t.franja : '') + ' · ' + servicioTurno(t.servicio) + (t.bici ? ' · ' + t.bici : '')]))
    card.append(el('p', { class: 'tu-datos' }, [(t.nombre || '') + (t.telefono ? ' · ' + t.telefono : '') + (t.email ? ' · ' + t.email : '') + (t.push ? ' · avisos en el navegador activos' : '')]))
    if (t.comentario) card.append(el('p', { class: 'tu-nota' }, ['“' + t.comentario + '”']))
    const botones = el('div', { class: 'tu-botones' })
    const boton = (texto: string, clase: string, nuevo: string, confirmar?: string) => {
      const b = el('button', { class: clase, type: 'button' }, [texto])
      b.addEventListener('click', async () => {
        if (confirmar && !confirm(confirmar)) return
        botones.querySelectorAll('button').forEach((x) => x.setAttribute('disabled', 'true'))
        await accion(t.id, nuevo)
      })
      botones.append(b)
    }
    if (estado === 'pendiente' || estado === 'nuevo') {
      boton('Aprobar', 'btn', 'aprobado')
      boton('Rechazar', 'btn sec', 'rechazado', '¿Rechazar el turno ' + t.id + '? Le mandamos un email avisando.')
    }
    if (estado === 'nuevo') boton('Marcar contactado', 'btn sec', 'contactado')
    if (estado === 'aprobado' || estado === 'contactado') boton('Marcar hecho', 'btn sec', 'hecho')
    if (t.telefono) botones.append(el('a', { class: 'btn sec tu-wa', href: enlaceWhatsapp(t), target: '_blank', rel: 'noopener' }, ['WhatsApp']))
    card.append(botones)
    if (t.telefono) card.append(el('p', { class: 'tu-ayuda' }, ['WhatsApp abre el chat con un mensaje listo; lo mandás vos.']))
    lista.append(card)
  }
  return lista
}
