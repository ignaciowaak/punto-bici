/** Sin dependencias de Node: lo usa el navegador de la tienda. */
export function estadoBotonPago(entrada: { ok: boolean; disponible?: boolean } | null): 'cobrar' | 'cortar' {
  if (entrada?.ok && entrada.disponible === true) return 'cobrar'
  return 'cortar'
}
