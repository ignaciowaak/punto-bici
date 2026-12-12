import type { Diseno } from './tipos.ts'

export const HEX = /^#[0-9A-Fa-f]{6}$/

export type Paleta = { id: string; nombre: string; colorPrincipal: string; colorFondo: string; colorTexto: string; colorOscuro: string }

/** Combinaciones listas: se eligen con un toque en «Diseño y marca». */
export const PALETAS: Paleta[] = [
  { id: 'punto-bici', nombre: 'Punto Bici', colorPrincipal: '#D00A0A', colorFondo: '#FFFFFF', colorTexto: '#1A1A1A', colorOscuro: '#0D0D0D' },
  { id: 'bosque', nombre: 'Bosque', colorPrincipal: '#1F7A4D', colorFondo: '#F7F8F3', colorTexto: '#16241C', colorOscuro: '#12301F' },
  { id: 'oceano', nombre: 'Océano', colorPrincipal: '#1D5FA8', colorFondo: '#F5F8FC', colorTexto: '#13233A', colorOscuro: '#0E2240' },
  { id: 'energia', nombre: 'Energía', colorPrincipal: '#C2410C', colorFondo: '#FFF8F1', colorTexto: '#2A1A10', colorOscuro: '#231510' },
  { id: 'violeta', nombre: 'Violeta', colorPrincipal: '#6D28D9', colorFondo: '#FAF7FF', colorTexto: '#1E1530', colorOscuro: '#1B1033' },
  { id: 'grafito', nombre: 'Grafito', colorPrincipal: '#111827', colorFondo: '#F4F4F5', colorTexto: '#18181B', colorOscuro: '#27272A' },
]

export type Fuente = { id: string; nombre: string; pila: string; soloTitulos?: boolean; cursiva?: boolean }

/** Fuentes legibles. Inter y Barlow vienen con la tienda; el resto usa las del dispositivo. */
export const FUENTES: Fuente[] = [
  { id: 'inter', nombre: 'Moderna', pila: "Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif" },
  { id: 'sistema', nombre: 'Del celular', pila: "system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif" },
  { id: 'redondeada', nombre: 'Redondeada', pila: "ui-rounded,'SF Pro Rounded','Nunito','Varela Round','Arial Rounded MT Bold',system-ui,sans-serif" },
  { id: 'editorial', nombre: 'Editorial', pila: "ui-serif,Georgia,'Times New Roman',serif" },
  { id: 'geometrica', nombre: 'Geométrica', pila: "'Avenir Next',Avenir,'Century Gothic',Futura,Montserrat,system-ui,sans-serif" },
  { id: 'deportiva', nombre: 'Deportiva', pila: "'Barlow Semi Condensed','Arial Narrow',system-ui,sans-serif", soloTitulos: true, cursiva: true },
]

export const TAMANOS: Record<NonNullable<Diseno['tamano']>, { nombre: string; escala: number }> = {
  compacto: { nombre: 'Compacto', escala: 0.92 },
  normal: { nombre: 'Normal', escala: 1 },
  grande: { nombre: 'Grande', escala: 1.12 },
}

export const DISENO_BASE: Required<Pick<Diseno, 'colorPrincipal' | 'colorFondo' | 'colorTexto' | 'colorOscuro' | 'fuente' | 'fuenteTitulos' | 'tamano'>> = {
  colorPrincipal: '#D00A0A',
  colorFondo: '#FFFFFF',
  colorTexto: '#1A1A1A',
  colorOscuro: '#0D0D0D',
  fuente: 'inter',
  fuenteTitulos: 'deportiva',
  tamano: 'normal',
}

function canales(hex: string): [number, number, number] {
  return [0, 1, 2].map((i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)) as [number, number, number]
}

function aHex(c: number[]): string {
  return '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase()
}

/** Mezcla un color con otro (0 = el primero, 1 = el segundo). */
export function mezclar(a: string, b: string, t: number): string {
  const x = canales(a)
  const y = canales(b)
  return aHex(x.map((v, i) => v + (y[i] - v) * t))
}

function lum(hex: string): number {
  const f = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  const [r, g, b] = canales(hex)
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

export function contraste(a: string, b: string): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Blanco o casi negro, el que se lea mejor sobre ese color. */
export function textoSobre(fondo: string): string {
  return contraste('#FFFFFF', fondo) >= contraste('#1A1A1A', fondo) ? '#FFFFFF' : '#1A1A1A'
}

export function fuentePorId(id: string | undefined): Fuente | undefined {
  return FUENTES.find((f) => f.id === id)
}

/** Variables CSS que aplica la tienda (y la vista previa del panel). Sin diseño guardado, no cambia nada. */
export function variablesDiseno(d: Diseno | null | undefined): Record<string, string> {
  const v: Record<string, string> = {}
  if (!d) return v
  if (d.colorPrincipal && HEX.test(d.colorPrincipal)) {
    v['--pb-rojo'] = d.colorPrincipal
    v['--pb-rojo-hover'] = mezclar(d.colorPrincipal, '#000000', 0.18)
    v['--pb-rojo-activo'] = mezclar(d.colorPrincipal, '#000000', 0.3)
    v['--pb-rojo-tinte'] = mezclar(d.colorPrincipal, '#FFFFFF', 0.9)
    v['--pb-sobre-rojo'] = textoSobre(d.colorPrincipal)
  }
  if (d.colorFondo && HEX.test(d.colorFondo)) v['--pb-fondo'] = d.colorFondo
  if (d.colorTexto && HEX.test(d.colorTexto)) v['--pb-tinta'] = d.colorTexto
  if (d.colorOscuro && HEX.test(d.colorOscuro)) {
    v['--pb-negro'] = d.colorOscuro
    v['--pb-carbon'] = mezclar(d.colorOscuro, '#FFFFFF', 0.08)
  }
  const texto = fuentePorId(d.fuente)
  if (texto && !texto.soloTitulos) v['--fuente-texto'] = texto.pila
  const titulos = fuentePorId(d.fuenteTitulos)
  if (titulos) {
    v['--fuente-titulo'] = titulos.pila
    v['--titulo-estilo'] = titulos.cursiva ? 'italic' : 'normal'
  }
  if (d.tamano && TAMANOS[d.tamano]) v['--pb-escala'] = String(TAMANOS[d.tamano].escala)
  return v
}
