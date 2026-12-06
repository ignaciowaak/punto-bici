export type EstadoPago = {
  payments?: Record<string, string>
  estado?: string
  stockDescontado?: boolean
  stockDevuelto?: boolean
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
  if (pago.status !== 'approved' && prev.payments?.[clave]) return { accion: 'duplicado' }
  if (pago.status === 'approved') {
    const monto = Math.round(Number(pago.amount ?? NaN))
    const total = Math.round(Number(prev.total ?? NaN))
    if (pago.currency !== 'ARS' || !Number.isFinite(monto) || monto !== total) {
      if (prev.payments?.[clave]) return { accion: 'duplicado' }
      return { accion: 'revisar_monto', clave }
    }
    if (prev.payments?.[clave] && prev.stockDescontado) return { accion: 'duplicado' }
    if (prev.stockDescontado) return { accion: 'ya', clave, estado: 'pagado' }
    return { accion: 'descontar', clave, estado: 'pagado' }
  }
  if (pago.status === 'refunded' || pago.status === 'charged_back') return { accion: 'devolver', clave }
  if (pago.status === 'rejected' || pago.status === 'cancelled') return { accion: 'cancelar', clave }
  return { accion: 'pendiente', clave }
}
