export type EstadoPago = {
  payments?: Record<string, string>
  estado?: string
  stockDescontado?: boolean
  stockDevuelto?: boolean
  stockClaimId?: string
  total?: number
}

export function clavePago(pid: string, status: string): string {
  return `${pid}:${status}`
}

export type DecisionPago =
  | { accion: 'duplicado' }
  | { accion: 'descontar'; clave: string; estado: 'pagado' }
  | { accion: 'ya'; clave: string; estado: string }
  | { accion: 'revisar_monto'; clave: string }
  | { accion: 'devolver'; clave: string }
  | { accion: 'cancelar'; clave: string }
  | { accion: 'pendiente'; clave: string }
  | { accion: 'ignorar'; clave: string }

export function validarCuotas(activo: boolean, cantidad: number | null): string | null {
  if (!activo) return null
  if (cantidad == null || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 24) {
    return 'Poné la cantidad de cuotas (de 1 a 24) o apagá la opción.'
  }
  return null
}

/** Línea de cuotas para la ficha y la tarjeta. Sin cantidad cargada, no se muestra. */
export function cuotasParaMostrar(cuotas?: { activo?: boolean; cantidad?: number; sinInteres?: boolean } | null): { n: number; sinInteres: boolean } | null {
  if (!cuotas?.activo) return null
  const n = Number(cuotas.cantidad)
  if (!Number.isFinite(n) || n < 1) return null
  return { n: Math.min(24, Math.round(n)), sinInteres: Boolean(cuotas.sinInteres) }
}

function yaCobrado(prev: EstadoPago): boolean {
  if (prev.stockDescontado) return true
  return Object.keys(prev.payments ?? {}).some((k) => k.endsWith(':approved'))
}

/** Cuotas que se le piden a Checkout Pro. Sin la opción activa, el pago es en un solo cargo. */
export function cuotasParaCheckout(cuotas?: { activo?: boolean; cantidad?: number } | null): number {
  if (!cuotas?.activo) return 1
  const n = Math.round(Number(cuotas.cantidad))
  if (!Number.isFinite(n)) return 1
  return Math.min(24, Math.max(1, n))
}

export function decidirPago(
  prev: EstadoPago,
  pago: { id: string; status: string; amount?: number; currency?: string },
): DecisionPago {
  const clave = clavePago(pago.id, pago.status)
  if (prev.payments?.[clave]) return { accion: 'duplicado' }
  const cobrado = yaCobrado(prev)
  if (pago.status === 'approved') {
    const monto = Math.round(Number(pago.amount ?? NaN))
    const total = Math.round(Number(prev.total ?? NaN))
    if (pago.currency !== 'ARS' || !Number.isFinite(monto) || monto !== total) {
      if (cobrado) return { accion: 'ignorar', clave }
      return { accion: 'revisar_monto', clave }
    }
    if (prev.stockDescontado) return { accion: 'ya', clave, estado: prev.estado || 'pagado' }
    return { accion: 'descontar', clave, estado: 'pagado' }
  }
  if (pago.status === 'refunded' || pago.status === 'charged_back') {
    if (prev.stockClaimId && prev.stockClaimId !== pago.id) return { accion: 'ignorar', clave }
    if (!prev.stockClaimId && cobrado && !prev.payments?.[`${pago.id}:approved`]) return { accion: 'ignorar', clave }
    return { accion: 'devolver', clave }
  }
  if (cobrado) return { accion: 'ignorar', clave }
  if (pago.status === 'rejected' || pago.status === 'cancelled') return { accion: 'cancelar', clave }
  return { accion: 'pendiente', clave }
}
