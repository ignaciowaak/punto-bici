/** Ruta dentro de Realtime Database. Los datos de Punto Bici viven en la raíz. */
export function nodo(path = ''): string {
  return String(path).replace(/^\/+|\/+$/g, '')
}
