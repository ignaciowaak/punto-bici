const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DOMINIOS = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'live.com', 'icloud.com', 'yahoo.com.ar', 'hotmail.com.ar']

export function emailValido(email: string): boolean {
  return EMAIL.test(email.trim().toLowerCase())
}

function lev(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return row[b.length]
}

export function sugerirEmail(email: string): string | null {
  const m = email.trim().toLowerCase().match(/^([^@]+)@(.+)$/)
  if (!m) return null
  if (DOMINIOS.includes(m[2])) return null
  let best: string | null = null
  let bestD = 2
  for (const c of DOMINIOS) {
    const d = lev(m[2], c)
    if (d > 0 && d <= bestD) {
      bestD = d
      best = c
    }
  }
  return best ? `${m[1]}@${best}` : null
}

export function limpiarTelefono(input: string): string {
  let d = input.replace(/\D/g, '')
  if (d.startsWith('54')) d = d.slice(2)
  if (d.startsWith('9') && d.length >= 11) d = d.slice(1)
  if (d.startsWith('0')) d = d.slice(1)
  if (d.length > 10) {
    for (const i of [2, 3, 4]) {
      if (d.slice(i, i + 2) === '15' && d.length - 2 >= 10 && d.length - 2 <= 13) {
        d = d.slice(0, i) + d.slice(i + 2)
        break
      }
    }
  }
  return d
}

export function telefonoValido(d: string): boolean {
  return /^\d{10,13}$/.test(d)
}

export function nombreValido(s: string): boolean {
  const t = s.trim()
  return t.length >= 2 && t.length <= 60 && /^[\p{L}\s'.-]+$/u.test(t)
}

export function dniLimpio(s: string): string {
  return s.replace(/\D/g, '')
}

export function dniValido(s: string): boolean {
  return /^\d{7,8}$/.test(dniLimpio(s))
}

export function enmascararDni(s: string): string {
  const d = dniLimpio(s)
  return d.length < 3 ? '***' : `***${d.slice(-3)}`
}

export function textoCorto(valor: unknown, max: number): string | null {
  if (typeof valor !== 'string') return null
  const t = valor.trim()
  if (t.length > max) return null
  return t
}
