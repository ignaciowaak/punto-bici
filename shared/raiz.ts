/**
 * Prefijo de los datos en Realtime Database.
 * PB_DB_ROOT vacío (el default) usa la raíz. Con `puntobici`, todo queda bajo /puntobici.
 * En el navegador se lee VITE_PB_DB_ROOT, el mismo valor.
 */
function leerPrefijo(): string {
  let desdeNode: string | undefined
  if (typeof process !== 'undefined' && process.env && typeof process.env.PB_DB_ROOT === 'string') {
    desdeNode = process.env.PB_DB_ROOT
  }
  const desdeVite = (import.meta as { env?: { VITE_PB_DB_ROOT?: string } }).env?.VITE_PB_DB_ROOT
  const raw = (desdeNode ?? desdeVite ?? '').trim()
  return raw.replace(/^\/+|\/+$/g, '')
}

export function nodo(path = ''): string {
  const limpio = String(path).replace(/^\/+/, '').replace(/\/+$/, '')
  const raiz = leerPrefijo()
  if (!raiz) return limpio
  return limpio ? `${raiz}/${limpio}` : raiz
}
