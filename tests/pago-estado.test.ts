import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { readFileSync } from 'node:fs'
import { cuotasParaCheckout, decidirPago } from '../shared/pago-estado.ts'
import { dniValido } from '../shared/validar.ts'
import { nodo } from '../shared/raiz.ts'

describe('webhook de pago', () => {
  const base = { payments: {}, estado: 'pendiente_pago', stockDescontado: false, total: 34000 }
  it('aprueba y después no repite el mismo estado', () => {
    const primero = decidirPago(base, { id: '9', status: 'in_process', amount: 34000, currency: 'ARS' })
    assert.equal(primero.accion, 'pendiente')
    const aprobado = decidirPago(
      { ...base, payments: { '9:in_process': 'in_process' } },
      { id: '9', status: 'approved', amount: 34000, currency: 'ARS' },
    )
    assert.equal(aprobado.accion, 'descontar')
    const repetido = decidirPago(
      { ...base, stockDescontado: true, payments: { '9:approved': 'approved' } },
      { id: '9', status: 'approved', amount: 34000, currency: 'ARS' },
    )
    assert.equal(repetido.accion, 'duplicado')
  })
  it('un reembolso posterior se procesa y un monto distinto no se da por pago', () => {
    const reembolso = decidirPago(
      { ...base, stockDescontado: true, payments: { '9:approved': 'approved' } },
      { id: '9', status: 'refunded', amount: 34000, currency: 'ARS' },
    )
    assert.equal(reembolso.accion, 'devolver')
  })
  it('un intento posterior no cancela un pedido ya cobrado', () => {
    const pagado = { ...base, estado: 'preparando', stockDescontado: true, stockClaimId: '111', payments: { '111:approved': 'approved' }, total: 34000 }
    assert.equal(decidirPago(pagado, { id: '222', status: 'rejected', amount: 34000, currency: 'ARS' }).accion, 'ignorar')
    assert.equal(decidirPago(pagado, { id: '222', status: 'in_process', amount: 34000, currency: 'ARS' }).accion, 'ignorar')
    assert.equal(decidirPago(pagado, { id: '222', status: 'in_mediation', amount: 34000, currency: 'ARS' }).accion, 'ignorar')
    assert.equal(decidirPago(pagado, { id: '222', status: 'authorized', amount: 34000, currency: 'ARS' }).accion, 'ignorar')
    const segundo = decidirPago(pagado, { id: '222', status: 'approved', amount: 34000, currency: 'ARS' })
    assert.equal(segundo.accion, 'ya')
    if (segundo.accion === 'ya') assert.equal(segundo.estado, 'preparando')
    assert.equal(decidirPago(pagado, { id: '222', status: 'refunded', amount: 34000, currency: 'ARS' }).accion, 'ignorar')
    const propio = decidirPago(pagado, { id: '111', status: 'refunded', amount: 34000, currency: 'ARS' })
    assert.equal(propio.accion, 'devolver')
    const mal = decidirPago(base, { id: '9', status: 'approved', amount: 1, currency: 'ARS' })
    assert.equal(mal.accion, 'revisar_monto')
    const otraVez = decidirPago(
      { ...base, payments: { '9:approved': 'approved' } },
      { id: '9', status: 'approved', amount: 1, currency: 'ARS' },
    )
    assert.equal(otraVez.accion, 'duplicado')
  })
  it('las cuotas salen del panel y no parten el precio', () => {
    assert.equal(cuotasParaCheckout({ activo: false, cantidad: 12 }), 1)
    assert.equal(cuotasParaCheckout({ activo: true, cantidad: 3 }), 3)
    assert.equal(cuotasParaCheckout({ activo: true, cantidad: 99 }), 24)
    const tienda = readFileSync('src/tienda.ts', 'utf8')
    assert.equal(tienda.includes('/ cuotas') || tienda.includes('/cuotas'), false)
    assert.match(readFileSync('data/semilla.ts', 'utf8'), /Hasta \{n\} cuotas sin interés con Mercado Pago/)
  })
  // Efectivo y transferencia se muestran como medios de pago (pedido de Ignacio, 12/12/2026); no hay descuento de contado ni estado reservado.
  it('no hay descuento de contado ni estado reservado', () => {
    const archivos = [
      'src/tienda.ts',
      'admin/main.ts',
      'data/semilla.ts',
      'netlify/functions/crear-pedido.ts',
      'shared/tipos.ts',
      'index.html',
    ]
    const prohibido = /reservado|pagar en el local|descuento por efectivo|precioTransfer/i
    for (const archivo of archivos) assert.equal(prohibido.test(readFileSync(archivo, 'utf8')), false, archivo)
  })
})

describe('reglas y proyecto', () => {
  it('las reglas de la raíz no se despliegan desde CI', () => {
    const reglas = JSON.parse(readFileSync('database.rules.json', 'utf8'))
    assert.equal(reglas.rules.pedidos['.write'], false)
    assert.equal(reglas.rules.admins['.write'], false)
    assert.equal(reglas.rules.mpConexion['.write'], false)
    assert.equal(reglas.rules.mpConexion['.read'], false)
    assert.equal(reglas.rules.oauthMp['.read'], false)
    assert.equal(reglas.rules.$other['.write'], false)
    assert.equal(Object.hasOwn(reglas.rules, 'puntobici'), false)
    const ci = readFileSync('.github/workflows/ci.yml', 'utf8')
    assert.equal(ci.includes('firebase deploy'), false)
    assert.equal(ci.includes('npm run seed'), false)
    const firebase = readFileSync('firebase.json', 'utf8')
    assert.equal(firebase.includes('database'), false)
    assert.equal(nodo('catalogo'), 'catalogo')
    assert.equal(readFileSync('admin/main.ts', 'utf8').includes('update(ref(db),'), false)
    assert.equal(readFileSync('src/tienda.ts', 'utf8').includes("t('buscarEnToda')"), false)
  })
  it('el DNI son 7 u 8 números', () => {
    assert.equal(dniValido('30123456'), true)
    assert.equal(dniValido('30.123.456'), true)
    assert.equal(dniValido('123'), false)
  })
  it('el código público no deja el proyecto viejo escrito', () => {
    const archivos = ['src/estado.ts', 'admin/main.ts', 'netlify/functions/_lib/db.ts']
    for (const archivo of archivos) {
      assert.equal(readFileSync(archivo, 'utf8').includes('the-pic-c437e'), false)
    }
  })
})
