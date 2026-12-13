import { crearCargadorMedios, esDataVideo, NODO_MEDIOS } from '../shared/medios.ts'
import { nodo } from '../shared/raiz.ts'

/** Convierte un data:video en blob: (los celulares lo reproducen mejor). Si falla, queda el data:. */
export function dataAObjetoUrl(data: string): string {
  if (!esDataVideo(data) || typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return data
  try {
    const coma = data.indexOf(',')
    const mime = data.slice(5, data.indexOf(';'))
    const bin = atob(data.slice(coma + 1))
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    return URL.createObjectURL(new Blob([bytes], { type: mime }))
  } catch {
    return data
  }
}

/** Tienda: lee «medios/{id}/data» por REST (público), solo cuando hace falta mostrarlo. */
export function resolverMediosTienda(baseDatos: string) {
  const base = baseDatos.replace(/\/$/, '')
  return crearCargadorMedios(async (id) => {
    const res = await fetch(base + '/' + nodo(NODO_MEDIOS + '/' + id + '/data') + '.json')
    if (!res.ok) return null
    const v = await res.json()
    return typeof v === 'string' ? v : null
  }, dataAObjetoUrl)
}
