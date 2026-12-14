/** Turnos de taller: avisos por email (Brevo) y Web Push al aprobar, rechazar y recordar. */
import { dbGet, dbSet, dbTx } from './db.ts'
import { enviarCorreo } from './correo.ts'
import { enviarPush, type Suscripcion } from './webpush.ts'
import { fechaDelTurno, fechaTurno, nombreCompleto, servicioTurno } from '../../../shared/turnos.ts'

export type Turno = {
  id: string
  creado?: number
  estado?: string
  servicio?: string
  bici?: string
  dia?: string
  franja?: string
  comentario?: string
  nombre?: string
  apellido?: string
  marca?: string
  fecha?: string
  hora?: string
  telefono?: string
  email?: string
  clave?: string
  push?: Suscripcion | null
  avisos?: Record<string, number>
}
export type TipoAviso = 'aprobado' | 'rechazado' | 'diaAntes' | 'manana' | 'reprogramado'

const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)

/** Fecha YYYY-MM-DD en Argentina (UTC-3, sin horario de verano), con desplazamiento en días. */
export function fechaAR(desplazamiento = 0, ahora = Date.now()): string {
  return new Date(ahora - 3 * 3600_000 + desplazamiento * 86400_000).toISOString().slice(0, 10)
}

/** Día y hora para mostrar: la fecha definitiva si existe; si no, lo que pidió el cliente. */
function cuandoDe(t: Turno): string {
  if (t.fecha) return fechaTurno(t.fecha) + (t.hora ? ' a las ' + t.hora + ' hs' : '')
  return fechaTurno(t.dia) + (t.franja ? ' (' + t.franja.toLowerCase() + ')' : '')
}

function textos(t: Turno, tipo: TipoAviso) {
  const cuando = cuandoDe(t)
  const serv = servicioTurno(t.servicio)
  switch (tipo) {
    case 'aprobado':
      return { asunto: 'Tu turno en Punto Bici está confirmado', titulo: '¡Turno confirmado!', linea: 'Te esperamos el ' + cuando + ' para ' + serv.toLowerCase() + '. Traé la bici a Colón y Neuquén.', push: 'Te esperamos el ' + cuando + '.' }
    case 'reprogramado':
      return { asunto: 'Tu turno en Punto Bici fue reprogramado', titulo: 'Turno reprogramado', linea: 'Cambiamos tu turno de ' + serv.toLowerCase() + ': ahora te esperamos el ' + cuando + '. Si no te sirve, escribinos por WhatsApp.', push: 'Nuevo día y hora: ' + cuando + '.' }
    case 'rechazado':
      return { asunto: 'Sobre tu pedido de turno en Punto Bici', titulo: 'No pudimos darte ese turno', linea: 'Perdón, para el ' + cuando + ' no tenemos lugar. Escribinos por WhatsApp o pedí otro día desde la web y te buscamos un hueco.', push: 'Ese día no tenemos lugar. Pedí otro desde la web.' }
    case 'diaAntes':
      return { asunto: 'Mañana es tu turno en Punto Bici', titulo: 'Mañana te esperamos', linea: 'Te recordamos tu turno de ' + serv.toLowerCase() + ' mañana, ' + cuando + '.', push: 'Mañana, ' + cuando + '. ¡Te esperamos!' }
    default:
      return { asunto: 'Hoy es tu turno en Punto Bici', titulo: 'Hoy te esperamos', linea: 'Hoy es tu turno de ' + serv.toLowerCase() + (t.hora ? ' a las ' + t.hora + ' hs' : ' (' + (t.franja || '').toLowerCase() + ')') + '. Te esperamos en Colón y Neuquén.', push: 'Hoy es tu turno' + (t.hora ? ' a las ' + t.hora + ' hs' : '') + '. ¡Te esperamos!' }
  }
}

function htmlTurno(t: Turno, titulo: string, linea: string): string {
  const fila = (k: string, v?: string) => (v ? '<tr><td style="padding:4px 0;color:#555">' + k + '</td><td style="padding:4px 0;text-align:right;font-weight:bold">' + esc(v) + '</td></tr>' : '')
  return '<!doctype html><html lang="es-AR"><body style="margin:0;background:#F3F3F3;font-family:Arial,Helvetica,sans-serif;color:#1A1A1A">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F3F3;padding:24px 0"><tr><td align="center">' +
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:10px;overflow:hidden">' +
    '<tr><td style="background:#0D0D0D;padding:18px 24px;color:#ffffff;font-size:24px;font-weight:bold;letter-spacing:1px">PUNTO <span style="color:#D00A0A">BICI</span><div style="font-size:11px;font-weight:normal;color:#D4D4D4;letter-spacing:2px">TALLER</div></td></tr>' +
    '<tr><td style="height:4px;background:#D00A0A"></td></tr>' +
    '<tr><td style="padding:24px"><h1 style="margin:0 0 12px;font-size:22px">' + esc(titulo) + '</h1>' +
    '<p style="margin:0 0 16px">Hola ' + esc(nombreCompleto(t)) + ', ' + esc(linea) + '</p>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">' +
    fila('Turno', t.id) + fila('Nombre', nombreCompleto(t)) + fila('Día', fechaTurno(fechaDelTurno(t))) + fila('Hora', t.hora ? t.hora + ' hs' : t.franja) + fila('Servicio', servicioTurno(t.servicio)) + fila('Bici', [t.bici, t.marca].filter(Boolean).join(' · ')) +
    '</table></td></tr>' +
    '<tr><td style="background:#0D0D0D;color:#D4D4D4;padding:14px 24px;font-size:12px;text-align:center">Punto Bici · Neuquén 2176 (Colón y Neuquén), Mar del Plata</td></tr>' +
    '</table></td></tr></table></body></html>'
}

/** Manda email y push a la vez. Borra la suscripción si el servicio de push responde 404/410. */
export async function notificarTurno(t: Turno, tipo: TipoAviso): Promise<{ email: boolean; push: boolean }> {
  const x = textos(t, tipo)
  const url = (process.env.STORE_URL || 'https://punto-bici.pages.dev').replace(/\/$/, '') + '/servicios'
  const [email, push] = await Promise.all([
    t.email ? enviarCorreo({ tipo: 'turno-' + tipo, para: t.email, asunto: x.asunto, texto: 'Hola ' + nombreCompleto(t) + ', ' + x.linea + ' Turno ' + t.id + (t.marca ? ' · Bici: ' + t.marca : '') + '.', html: htmlTurno(t, x.titulo, x.linea) }) : Promise.resolve(false),
    tipo !== 'rechazado' && t.push ? enviarPush(t.push, { titulo: 'Punto Bici · ' + x.titulo, cuerpo: x.push, url, tag: 'turno-' + t.id }) : Promise.resolve(null),
  ])
  if (push?.borrar) await dbSet('turnos/' + t.id + '/push', null).catch(() => {})
  return { email, push: !!push?.ok }
}

/** Cron: recordatorio del día anterior (18 h) o de la mañana (8 h). Marca antes de enviar para no repetir nunca. */
export async function recordatoriosTurnos(tipo: 'diaAntes' | 'manana', ahora = Date.now()): Promise<number> {
  const objetivo = fechaAR(tipo === 'diaAntes' ? 1 : 0, ahora)
  const todos = (await dbGet<Record<string, Turno>>('turnos')) || {}
  let enviados = 0
  for (const t of Object.values(todos)) {
    if (!t || t.estado !== 'aprobado' || fechaDelTurno(t) !== objetivo || t.avisos?.[tipo]) continue
    if (!t.email && !t.push) continue
    let marcado = false
    const tx = await dbTx<Turno>('turnos/' + t.id, (cur) => {
      if (!cur || cur.estado !== 'aprobado' || cur.avisos?.[tipo]) return undefined
      marcado = true
      return { ...cur, avisos: { ...(cur.avisos || {}), [tipo]: Date.now() } }
    })
    if (!tx.committed || !marcado || !tx.value) continue
    await notificarTurno(tx.value, tipo)
    enviados++
  }
  return enviados
}
