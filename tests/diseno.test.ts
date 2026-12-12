import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { PALETAS, contraste, mezclar, textoSobre, variablesDiseno } from '../shared/diseno.ts'

describe('diseño de la tienda', () => {
  it('sin diseño guardado no cambia nada', () => {
    assert.deepEqual(variablesDiseno(undefined), {})
    assert.deepEqual(variablesDiseno({}), {})
  })
  it('aplica colores, fuente y tamaño', () => {
    const v = variablesDiseno({ colorPrincipal: '#1F7A4D', colorFondo: '#F7F8F3', colorTexto: '#16241C', colorOscuro: '#12301F', fuente: 'editorial', fuenteTitulos: 'inter', tamano: 'grande' })
    assert.equal(v['--pb-rojo'], '#1F7A4D')
    assert.equal(v['--pb-fondo'], '#F7F8F3')
    assert.equal(v['--pb-tinta'], '#16241C')
    assert.equal(v['--pb-negro'], '#12301F')
    assert.match(v['--fuente-texto'], /Georgia/)
    assert.equal(v['--titulo-estilo'], 'normal')
    assert.equal(v['--pb-escala'], '1.12')
  })
  it('ignora valores inválidos', () => {
    const v = variablesDiseno({ colorPrincipal: 'red', fuente: 'deportiva', tamano: 'enorme' as never })
    assert.deepEqual(v, {})
  })
  it('las paletas listas se leen bien', () => {
    for (const p of PALETAS) {
      assert.ok(contraste(p.colorTexto, p.colorFondo) >= 4.5, p.nombre)
      assert.ok(contraste(textoSobre(p.colorPrincipal), p.colorPrincipal) >= 4.5, p.nombre)
    }
    assert.equal(mezclar('#000000', '#FFFFFF', 0.5), '#808080')
  })
})
