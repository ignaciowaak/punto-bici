import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { estadoLocal, franjaDelDia, horariosPorDia, partesAR } from '../shared/horas.ts'
import { construirSemilla } from '../data/semilla.ts'

const legado = {
  lun_vie: { abre: '08:30', cierra: '19:00' },
  sab: { abre: '09:30', cierra: '15:00' },
  dom: { abre: '10:30', cierra: '13:00' },
}
const conDias = { ...legado, dias: { lun: { abre: '09:30', cierra: '13:30' }, mar: { abre: '09:30', cierra: '15:30' } } }

describe('horarios por día', () => {
  it('sin «dias» usa lun_vie/sab/dom', () => {
    assert.deepEqual(franjaDelDia(1, legado), legado.lun_vie)
  })
  it('el horario propio del día manda sobre lun_vie', () => {
    assert.deepEqual(franjaDelDia(1, conDias), { abre: '09:30', cierra: '13:30' })
    assert.deepEqual(franjaDelDia(3, conDias), legado.lun_vie)
  })
  it('un lunes a las 14 h ya cerró y un miércoles a las 14 h está abierto', () => {
    assert.equal(estadoLocal(partesAR(new Date('2026-12-07T17:00:00Z')), conDias).codigo, 'cerrado')
    assert.equal(estadoLocal(partesAR(new Date('2026-12-09T17:00:00Z')), conDias).codigo, 'abierto')
  })
  it('lista los 7 días de lunes a domingo', () => {
    const h = horariosPorDia(construirSemilla().config.horarios)
    assert.deepEqual(h.map((d) => d.nombre), ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'])
    assert.deepEqual(h.map((d) => d.franja.abre + '-' + d.franja.cierra), ['09:30-13:30', '09:30-15:30', '08:30-19:00', '08:30-19:00', '08:30-19:00', '09:30-15:00', '10:30-13:00'])
  })
})

describe('contenido real sin textos de prueba', () => {
  it('la semilla no tiene «ejemplo», «Zona Centro» ni «Texto modelo» visibles', () => {
    const s = construirSemilla()
    const textos: string[] = []
    const juntar = (v: unknown): void => {
      if (typeof v === 'string') textos.push(v)
      else if (v && typeof v === 'object') Object.values(v).forEach(juntar)
    }
    juntar({ config: { ...s.config, textos: { ...s.config.textos, errorEmail: '' } }, detalle: s.detalle, catalogo: s.catalogo, banners: s.banners })
    for (const t of textos) assert.doesNotMatch(t, /ejemplo|Zona Centro|Texto modelo/i)
    assert.equal(s.config.negocio.whatsapp, '5492233469795')
    assert.equal(s.config.resenas?.cantidad, 181)
    assert.equal(s.config.resenas?.testimonios?.length, 5)
  })
})
