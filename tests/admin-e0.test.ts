import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { Categoria } from '../shared/tipos.ts'
import { catPathDe, puedeArchivar, renumerarHermanos, siguienteOrden } from '../shared/arbol.ts'
import { accionesPanel, SIGUIENTE } from '../shared/pedidos.ts'
import { validarCuotas } from '../shared/pago-estado.ts'

function cat(parcial: Partial<Categoria> & { id: string }): Categoria {
  return {
    nombre: parcial.id,
    slug: parcial.id,
    ruta: parcial.id,
    orden: 1,
    visible: true,
    tipo: 'arbol',
    profundidad: 1,
    ...parcial,
  }
}

describe('panel E0', () => {
  it('renumera hermanos aunque todos tengan el mismo orden', () => {
    const nums = renumerarHermanos([{ id: 'b' }, { id: 'a' }, { id: 'c' }])
    assert.deepEqual(nums, { b: 1, a: 2, c: 3 })
    assert.equal(siguienteOrden([{ orden: 99 }, { orden: 99 }]), 100)
  })
  it('no archiva una rama con productos o hijas', () => {
    const cats = { frenos: cat({ id: 'frenos' }), pastillas: cat({ id: 'pastillas', parentId: 'frenos', profundidad: 2 }) }
    assert.deepEqual(puedeArchivar('frenos', cats, []), { ok: false, productos: 0, hijas: 1 })
    assert.deepEqual(puedeArchivar('pastillas', cats, [{ catId: 'pastillas', catPath: ['frenos', 'pastillas'] }]), { ok: false, productos: 1, hijas: 0 })
    assert.deepEqual(puedeArchivar('pastillas', cats, []), { ok: true })
  })
  it('reescribe el camino de la categoría', () => {
    const cats = {
      acc: cat({ id: 'acc', slug: 'accesorios' }),
      frenos: cat({ id: 'frenos', parentId: 'acc', slug: 'frenos', profundidad: 2 }),
    }
    assert.deepEqual(catPathDe(cats, 'frenos'), ['acc', 'frenos'])
  })
  it('las acciones del panel están dentro de las transiciones del servidor', () => {
    for (const estado of Object.keys(SIGUIENTE)) {
      for (const accion of accionesPanel(estado)) assert.ok(SIGUIENTE[estado].includes(accion), estado)
    }
    assert.deepEqual(accionesPanel('pagado'), ['preparando', 'cancelado', 'reembolsado'])
    assert.deepEqual(accionesPanel('entregado'), [])
  })
  it('no guarda cuotas activas sin cantidad', () => {
    assert.equal(validarCuotas(true, null), 'Poné la cantidad de cuotas (de 1 a 24) o apagá la opción.')
    assert.equal(validarCuotas(true, 6), null)
    assert.equal(validarCuotas(false, null), null)
  })
})
