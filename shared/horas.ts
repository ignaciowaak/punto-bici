export type PartesAR = {
  anio: number
  mes: number
  dia: number
  hora: number
  minuto: number
  weekday: number
  fecha: string
}

const DIAS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function partesAR(date = new Date()): PartesAR {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    weekday: 'short',
  })
  const map = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]))
  const hora = Number(map.hour) % 24
  const fecha = `${map.year}-${map.month}-${map.day}`
  return {
    anio: Number(map.year),
    mes: Number(map.month),
    dia: Number(map.day),
    hora,
    minuto: Number(map.minute),
    weekday: DIAS.indexOf(map.weekday),
    fecha,
  }
}

export function sumarDias(fecha: string, n: number): { fecha: string; weekday: number } {
  const [y, m, d] = fecha.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + n))
  const fecha2 = dt.toISOString().slice(0, 10)
  return { fecha: fecha2, weekday: dt.getUTCDay() }
}

type Franja = { abre: string; cierra: string }
/** Claves por día de la semana (0 = domingo), como Date.getDay(). */
export const CLAVES_DIA = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'] as const
export type ClaveDia = (typeof CLAVES_DIA)[number]
export const NOMBRES_DIA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
/** lun_vie/sab/dom quedan por compatibilidad; si hay «dias», manda el horario de cada día. */
export type Horarios = { lun_vie: Franja; sab: Franja; dom: Franja; dias?: Partial<Record<ClaveDia, Franja | null>> }

export function franjaDelDia(weekday: number, h: Horarios): Franja {
  const propia = h.dias?.[CLAVES_DIA[weekday]]
  if (propia && propia.abre && propia.cierra) return propia
  if (weekday === 0) return h.dom
  if (weekday === 6) return h.sab
  return h.lun_vie
}

/** Los 7 días de lunes a domingo, con su franja, para mostrar el horario completo. */
export function horariosPorDia(h: Horarios): { weekday: number; nombre: string; franja: Franja }[] {
  return [1, 2, 3, 4, 5, 6, 0].map((weekday) => ({ weekday, nombre: NOMBRES_DIA[weekday], franja: franjaDelDia(weekday, h) }))
}

function minutos(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}

export type EstadoLocal = { codigo: 'abierto' | 'por_cerrar' | 'cerrado' | 'feriado'; hasta?: string; abre?: string; motivo?: string; cuando?: string }

export function estadoLocal(
  p: PartesAR,
  horarios: Horarios,
  cierres: Record<string, { motivo: string }> = {},
): EstadoLocal {
  const cierre = cierres[p.fecha]
  if (cierre) {
    return { codigo: 'feriado', motivo: cierre.motivo, cuando: proximaApertura(p, horarios, cierres) }
  }
  const f = franjaDelDia(p.weekday, horarios)
  const now = p.hora * 60 + p.minuto
  const abre = minutos(f.abre)
  const cierra = minutos(f.cierra)
  if (now < abre) return { codigo: 'cerrado', abre: f.abre, cuando: 'hoy' }
  if (now >= cierra) return { codigo: 'cerrado', cuando: proximaApertura(p, horarios, cierres) }
  if (cierra - now <= 60) return { codigo: 'por_cerrar', hasta: f.cierra }
  return { codigo: 'abierto', hasta: f.cierra }
}

export function proximaApertura(p: PartesAR, horarios: Horarios, cierres: Record<string, { motivo: string }>): string {
  for (let i = 1; i <= 8; i++) {
    const sig = sumarDias(p.fecha, i)
    if (cierres[sig.fecha]) continue
    const f = franjaDelDia(sig.weekday, horarios)
    const nombres = ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado']
    const cuando = i === 1 ? 'mañana' : nombres[sig.weekday]
    return `${cuando}|${f.abre}`
  }
  return 'mañana|08:30'
}
