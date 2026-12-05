/**
 * Sube a Cloudinary las imágenes embebidas en Realtime Database y, si un
 * producto no tiene foto, genera la imagen de ejemplo y la sube.
 * En la base solo quedan public_id y secure_url.
 *
 * Las credenciales salen de CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y
 * CLOUDINARY_API_SECRET. No están en el código.
 *
 *   npm run migrate:images -- --dry-run
 *   npm run migrate:images
 */
import sharp from 'sharp'
import { esImagenEmbebida, esUrlCloudinary, planificarMigracion, type PlanMigracion } from '../shared/cloudinary.ts'
import { credencialesCloudinary, firmarCloudinary } from '../netlify/functions/_lib/cloudinary.ts'
import { dbGet, dbSet } from '../netlify/functions/_lib/db.ts'

const dryRun = process.argv.includes('--dry-run')

type ProductoDb = { id?: string; nombre?: string; fotos?: unknown }

function buscarEmbebidas(node: unknown, path: string, out: { path: string; dataUrl: string }[]) {
  if (esImagenEmbebida(node)) {
    out.push({ path, dataUrl: node })
    return
  }
  if (!node || typeof node !== 'object') return
  for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
    if (k === 'url' && esUrlCloudinary(typeof v === 'string' ? v : '')) continue
    buscarEmbebidas(v, path ? `${path}/${k}` : k, out)
  }
}

function svgProducto(nombre: string): string {
  const seguro = nombre.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c] || c)
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
  <rect width="800" height="800" fill="#ffffff"/>
  <circle cx="400" cy="300" r="120" fill="none" stroke="#1A1A1A" stroke-width="8"/>
  <circle cx="400" cy="300" r="16" fill="#D00A0A"/>
  <text x="400" y="520" text-anchor="middle" font-family="Arial, sans-serif" font-size="36" fill="#1A1A1A">${seguro}</text>
</svg>`
}

async function webpDesdeSvg(svg: string): Promise<Buffer> {
  return sharp(Buffer.from(svg)).resize(800, 800).webp({ quality: 70 }).toBuffer()
}

async function subir(buffer: Buffer, publicId: string, filename: string): Promise<{ publicId: string; url: string }> {
  const cred = credencialesCloudinary()
  if (!cred) throw new Error('Faltan CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY o CLOUDINARY_API_SECRET.')
  const timestamp = Math.round(Date.now() / 1000)
  const signature = firmarCloudinary({ overwrite: 'true', public_id: publicId, timestamp }, cred.secret)
  const fd = new FormData()
  fd.set('file', new Blob([new Uint8Array(buffer)]), filename)
  fd.set('api_key', cred.apiKey)
  fd.set('timestamp', String(timestamp))
  fd.set('public_id', publicId)
  fd.set('overwrite', 'true')
  fd.set('signature', signature)
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cred.cloud}/image/upload`, { method: 'POST', body: fd })
  const data = (await res.json().catch(() => ({}))) as { public_id?: string; secure_url?: string; error?: { message?: string } }
  if (!res.ok || !data.secure_url || !data.public_id) {
    throw new Error(data.error?.message || `Cloudinary respondió ${res.status}`)
  }
  return { publicId: data.public_id, url: data.secure_url }
}

function linea(item: PlanMigracion) {
  console.log(`${dryRun ? '[dry-run] ' : ''}${item.accion}  ${item.destino}  →  ${item.publicId}`)
  console.log(`           ${item.motivo}`)
}

const catalogo = (await dbGet<Record<string, ProductoDb>>('catalogo')) ?? {}
const raiz = (await dbGet<unknown>('')) ?? {}
const embebidas: { path: string; dataUrl: string }[] = []
buscarEmbebidas(raiz, '', embebidas)
const plan = planificarMigracion({ catalogo, embebidas })

console.log(dryRun ? 'Simulación. No se sube nada y no se escribe la base.' : 'Migración de fotos a Cloudinary.')
for (const item of plan) linea(item)
const subidas = plan.filter((p) => p.accion !== 'omitir')
console.log(`Total: ${plan.length}. A subir: ${subidas.length}. Ya en Cloudinary: ${plan.length - subidas.length}.`)

if (dryRun) process.exit(0)
if (!credencialesCloudinary()) {
  console.error('Faltan CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY o CLOUDINARY_API_SECRET en el entorno.')
  process.exit(1)
}

const porPath = new Map(embebidas.map((e) => [e.path, e.dataUrl]))
for (const item of subidas) {
  if (item.accion === 'subir-embebida') {
    const dataUrl = porPath.get(item.destino)
    if (!dataUrl) continue
    const bin = Buffer.from(await (await fetch(dataUrl)).arrayBuffer())
    const subida = await subir(bin, item.publicId, 'foto')
    await dbSet(item.destino, { publicId: subida.publicId, url: subida.url })
    console.log(`guardado ${item.destino}`)
    continue
  }
  const nombre = item.nombre || item.productoId || 'Producto'
  const webp = await webpDesdeSvg(svgProducto(nombre))
  const subida = await subir(webp, item.publicId, `${item.productoId}.webp`)
  const fotos = [{ publicId: subida.publicId, url: subida.url, alt: nombre, orden: 0 }]
  await dbSet(`catalogo/${item.productoId}/fotos`, fotos)
  console.log(`guardado catalogo/${item.productoId}/fotos`)
}

const cloud = credencialesCloudinary()?.cloud
if (cloud) await dbSet('config/cloudinary/cloudName', cloud)
console.log('Listo. En la base solo quedaron public_id y secure_url.')
