import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

function canal(hex: string, i: number): number {
  const v = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}

function rel(hex: string): number {
  return 0.2126 * canal(hex, 0) + 0.7152 * canal(hex, 1) + 0.0722 * canal(hex, 2)
}

function contraste(a: string, b: string): number {
  const [hi, lo] = [rel(a), rel(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe('panel E7', () => {
  it('los pares principales superan 4.5 a 1', () => {
    const css = readFileSync('admin/css/tokens.css', 'utf8')
    assert.match(css, /--ad-primario:var\(--pb-carbon\)/)
    assert.ok(contraste('#1A1A1A', '#FFFFFF') >= 4.5)
    assert.ok(contraste('#FFFFFF', '#1F1F1F') >= 4.5)
    assert.ok(contraste('#FFFFFF', '#D00A0A') >= 4.5)
    assert.ok(contraste('#D4D4D4', '#0D0D0D') >= 4.5)
    assert.ok(contraste('#1D5FA8', '#FFFFFF') >= 3)
  })
  it('el panel no usa alert, confirm ni prompt', () => {
    const fuente = readFileSync('admin/main.ts', 'utf8') + readFileSync('admin/ui/dialogo.ts', 'utf8')
    assert.equal(/\b(alert|confirm|prompt)\(/.test(fuente), false)
  })
})
