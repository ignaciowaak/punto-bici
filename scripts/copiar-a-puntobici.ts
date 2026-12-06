export {}
/**
 * Copia, una sola vez, los nodos de Punto Bici que quedaron en la raíz
 * (config, catalogo, etc.) debajo de /puntobici.
 * No borra la raíz. No se ejecuta en el armado del sitio.
 *
 *   npm run migrar:raiz -- --dry-run
 *   npm run migrar:raiz
 */
const CLAVES = ['config', 'categorias', 'catalogo', 'detalle', 'promociones', 'indiceBusqueda', 'redirecciones', 'banners']
const dryRun = process.argv.includes('--dry-run')
const base = process.env.FIREBASE_DATABASE_URL?.replace(/\/$/, '')

if (!base) {
  console.error('Falta FIREBASE_DATABASE_URL')
  process.exit(1)
}

for (const clave of CLAVES) {
  const res = await fetch(`${base}/${clave}.json`)
  if (!res.ok) {
    console.error(`No se pudo leer /${clave} (${res.status})`)
    process.exit(1)
  }
  const data = await res.json()
  if (data == null) {
    console.log(`omitir /${clave} (no está en la raíz)`)
    continue
  }
  console.log(`${dryRun ? '[dry-run] ' : ''}copiar /${clave} → /puntobici/${clave}`)
  if (dryRun) continue
  const put = await fetch(`${base}/puntobici/${clave}.json`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!put.ok) {
    console.error(`No se pudo escribir /puntobici/${clave}`)
    process.exit(1)
  }
}
console.log(dryRun ? 'Simulación. No se escribió nada.' : 'Copia lista. Los nodos de la raíz no se borraron.')
