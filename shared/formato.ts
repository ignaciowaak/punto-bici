/** Formato de precios y fechas para Argentina. */

export function formatPrecio(n: number, simbolo = '$'): string {
  const formatted = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(Math.round(n))
  return simbolo + formatted.replace(/\s/g, '')
}

export function horaCorta(hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(':')
  const h = String(Number(hRaw))
  const m = mRaw ?? '00'
  return m === '00' ? `${h} h` : `${h}:${m} h`
}

export function fechaCorta(ms: number): string {
  const partes = new Intl.DateTimeFormat('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    day: '2-digit',
    month: '2-digit',
  }).formatToParts(new Date(ms))
  const dia = partes.find((p) => p.type === 'day')?.value ?? ''
  const mes = partes.find((p) => p.type === 'month')?.value ?? ''
  return `${Number(dia)}/${mes}`
}

export function tpl(texto: string, vars: Record<string, string | number>): string {
  return texto.replace(/\{(\w+)\}/g, (_, k: string) => (vars[k] == null ? '' : String(vars[k])))
}

export function slugify(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 70)
}
