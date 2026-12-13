import { urlEntrega, type TamanoFoto } from '../shared/cloudinary.ts'
import type { FotoRef } from '../shared/tipos.ts'

export function urlFoto(foto: FotoRef | undefined, cloud: string | undefined, tamano: TamanoFoto = 'mini'): string {
  if (!foto) return ''
  return urlEntrega({ url: foto.url, publicId: foto.publicId, cloud, tamano })
}

export function srcsetFoto(foto: FotoRef | undefined, cloud: string | undefined): string {
  const pares: [TamanoFoto, number][] = [
    ['mini', 400],
    ['grande', 900],
    ['zoom', 1200],
  ]
  return pares
    .map(([tamano, ancho]) => {
      const u = urlFoto(foto, cloud, tamano)
      return u ? `${u} ${ancho}w` : ''
    })
    .filter(Boolean)
    .join(', ')
}
