/**
 * Carga el contenido de ejemplo en Realtime Database.
 * No sube fotos. Con cuenta de servicio usa el Admin SDK; si no, escribe por REST
 * (solo funciona mientras las reglas lo permitan).
 */
import { writeFileSync } from 'node:fs'
import { construirSemilla } from '../data/semilla.ts'
import { nodo } from '../shared/raiz.ts'

const DB = process.env.FIREBASE_DATABASE_URL?.replace(/\/$/, '')
if (!DB) {
  console.error('Falta FIREBASE_DATABASE_URL')
  process.exit(1)
}

async function put(path: string, value: unknown) {
  const res = await fetch(`${DB}/${path}.json`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(value),
  })
  if (!res.ok) {
    const txt = await res.text()
    throw new Error(`PUT ${path} → ${res.status} ${txt.slice(0, 200)}`)
  }
}

const semilla = construirSemilla()
const nodos: [string, unknown][] = [
  ['config', semilla.config],
  ['categorias', semilla.categorias],
  ['catalogo', semilla.catalogo],
  ['detalle', semilla.detalle],
  ['promociones', semilla.promociones],
  ['indiceBusqueda', semilla.indiceBusqueda],
  ['redirecciones', semilla.redirecciones],
  ['banners', semilla.banners],
]

if (process.argv.includes('--dump')) {
  writeFileSync('/tmp/pb-semilla.json', JSON.stringify(semilla))
  console.log('dump /tmp/pb-semilla.json')
  process.exit(0)
}

for (const [path, value] of nodos) {
  await put(nodo(path), value)
  console.log('ok', path)
}
console.log('Listo. No se escribieron fotos ni pedidos.')
