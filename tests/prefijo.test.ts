import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'node:test'

function tsEn(dir: string): string[] {
  const out: string[] = []
  for (const nombre of readdirSync(dir)) {
    const path = join(dir, nombre)
    if (statSync(path).isDirectory()) out.push(...tsEn(path))
    else if (nombre.endsWith('.ts')) out.push(path)
  }
  return out
}

describe('prefijo y panel separado', () => {
  it('solo db.ts abre ref y siempre pasa por nodo()', () => {
    const archivos = [...tsEn('netlify/functions'), ...tsEn('scripts')]
    for (const archivo of archivos) {
      const texto = readFileSync(archivo, 'utf8')
      if (archivo.endsWith('netlify/functions/_lib/db.ts')) {
        assert.match(texto, /nodo\(/)
        const usos = texto.match(/\.ref\([^)]*\)/g) || []
        assert.ok(usos.length > 0)
        for (const uso of usos) assert.match(uso, /ruta\(/, uso)
      } else {
        assert.equal(texto.includes('.ref('), false, archivo)
      }
    }
  })

  it('la tienda no publica el panel y /admin es 404', () => {
    const tienda = readFileSync('netlify.toml', 'utf8')
    assert.match(tienda, /from = "\/admin"/)
    assert.match(tienda, /status = 404/)
    assert.equal(tienda.includes('ADMIN_PATH'), false)
    assert.equal(readFileSync('vite.config.ts', 'utf8').includes('ADMIN_PATH'), false)
    assert.equal(readFileSync('public/robots.txt', 'utf8').includes('/admin'), false)
    assert.equal(readFileSync('index.html', 'utf8').includes('/admin'), false)
    assert.match(readFileSync('admin/index.html', 'utf8'), /noindex/)
    assert.match(readFileSync('netlify.admin.toml', 'utf8'), /X-Robots-Tag = "noindex, nofollow"/)
    assert.match(readFileSync('package.json', 'utf8'), /build:admin/)
  })
})
