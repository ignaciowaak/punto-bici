import { urlEntrega } from '../shared/cloudinary.ts'
import type { FotoRef } from '../shared/tipos.ts'

export function urlFoto(foto: FotoRef | undefined, cloud: string | undefined, ancho: number): string {
  if (!foto) return ''
  return urlEntrega({ url: foto.url, publicId: foto.publicId, cloud, ancho })
}

export function srcsetFoto(foto: FotoRef | undefined, cloud: string | undefined, anchos: number[]): string {
  return anchos
    .map((w) => {
      const u = urlFoto(foto, cloud, w)
      return u ? `${u} ${w}w` : ''
    })
    .filter(Boolean)
    .join(', ')
}
