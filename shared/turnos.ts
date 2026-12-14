/** Textos compartidos de turnos (tienda, panel y Worker). */
const SERVICIOS: Record<string, string> = {
  completo: 'Service completo', basico: 'Service básico', presupuesto: 'Presupuesto', frenos: 'Frenos',
  transmision: 'Transmisión', ruedas: 'Ruedas', cubierta: 'Cubierta', otro: 'Otro',
}
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

export const servicioTurno = (s = '') => SERVICIOS[s] || s

export function fechaTurno(dia = ''): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dia)
  if (!m) return dia
  return DIAS[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()] + ' ' + m[3] + '/' + m[2]
}

/** Celular guardado (10 dígitos, sin 0 ni 15) a formato internacional de WhatsApp: 549 + característica + número. */
export function telefonoWhatsapp(tel = ''): string {
  let d = tel.replace(/\D/g, '')
  if (d.startsWith('549')) return d
  if (d.startsWith('54')) d = d.slice(2)
  if (d.startsWith('0')) d = d.slice(1)
  if (d.length === 7) d = '223' + d
  return '549' + d
}

/** Nombre completo: los turnos nuevos guardan nombre y apellido por separado; los viejos, todo en «nombre». */
export function nombreCompleto(t: { nombre?: string; apellido?: string }): string {
  return [t.nombre, t.apellido].map((x) => String(x || '').trim()).filter(Boolean).join(' ')
}
export const fechaValida = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + 'T12:00:00Z'))
export const horaValida = (s: unknown): s is string => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s)
/** Día y hora definitivos si existen; si no, lo que pidió el cliente. */
export const fechaDelTurno = (t: { fecha?: string; dia?: string }) => t.fecha || t.dia || ''
