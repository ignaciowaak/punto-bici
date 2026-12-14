/** Horario de atención en la cabecera: cinta que se desplaza despacio. Lee config.horarios (editable en el panel). */
import { el } from './dom.ts'
import { estadoLocal, horariosPorDia, partesAR, type Horarios } from '../shared/horas.ts'

const CORTO = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const hh = (s: string) => s.replace(/^0/, '').replace(':00', '')

/** Agrupa días seguidos con el mismo horario: "Mié a Vie 8:30 a 19". */
export function resumenHorario(h: Horarios): string {
  const dias = horariosPorDia(h)
  const partes: string[] = []
  for (let i = 0; i < dias.length; ) {
    let j = i
    const f = dias[i].franja
    while (j + 1 < dias.length && dias[j + 1].franja.abre === f.abre && dias[j + 1].franja.cierra === f.cierra) j++
    const nombre = i === j ? CORTO[dias[i].weekday] : CORTO[dias[i].weekday] + ' a ' + CORTO[dias[j].weekday]
    partes.push(nombre + ' ' + (f.abre && f.cierra ? hh(f.abre) + ' a ' + hh(f.cierra) : 'cerrado'))
    i = j + 1
  }
  return partes.join('  ·  ')
}

export function cintaHorario(h: Horarios, cierres: Record<string, { motivo: string }> = {}): HTMLElement {
  const e = estadoLocal(partesAR(), h, cierres)
  const abierto = e.codigo === 'abierto' || e.codigo === 'por_cerrar'
  const estado = abierto ? 'Abierto ahora' : 'Cerrado'
  const texto = 'Horario de atención:  ' + resumenHorario(h)
  const grupo = (oculto: boolean) => el('span', { class: 'hh-grupo', 'aria-hidden': oculto ? 'true' : undefined }, [el('span', { class: 'hh-txt' }, [texto])])
  const cinta = el('div', { class: 'hh-cinta' }, [
    el('span', { class: 'hh-estado' + (abierto ? ' hh-abierto' : '') }, [el('i', { 'aria-hidden': 'true' }), estado]),
    el('div', { class: 'hh-ventana' }, [el('div', { class: 'hh-pista' }, [grupo(false), grupo(true)])]),
    // Botón de arrepentimiento (Res. 424/2020): discreto pero visible en la primera pantalla, fijo en la cabecera.
    el('a', { class: 'hh-arrep', href: '/arrepentimiento' }, ['Arrepentimiento']),
  ])
  cinta.setAttribute('role', 'note')
  cinta.setAttribute('aria-label', estado + '. ' + texto.replace(/\s+/g, ' '))
  return cinta
}
