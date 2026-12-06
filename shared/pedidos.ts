/** Transiciones que acepta el servidor. El panel no muestra otras. */
export const SIGUIENTE: Record<string, string[]> = {
  pendiente_pago: ['cancelado'],
  pagado: ['preparando', 'cancelado', 'reembolsado'],
  pagado_revisar_stock: ['preparando', 'cancelado', 'reembolsado'],
  pagado_revisar_monto: ['preparando', 'cancelado', 'reembolsado'],
  preparando: ['listo', 'cancelado'],
  listo: ['entregado', 'cancelado'],
  entregado: [],
  cancelado: [],
  reembolsado: [],
}

export const ETIQUETA_PEDIDO: Record<string, string> = {
  pendiente_pago: 'Pendiente de pago',
  pagado: 'Para preparar',
  pagado_revisar_stock: 'Revisar stock',
  pagado_revisar_monto: 'Revisar monto',
  preparando: 'Preparando',
  listo: 'Listo',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
  reembolsado: 'Reembolsado',
}

export function etiquetaPedido(estado: string): string {
  return ETIQUETA_PEDIDO[estado] || estado
}

/** El paso principal de la fila. El resto de SIGUIENTE son secundarias. */
export function accionPrincipal(estado: string): string | null {
  if (estado === 'pagado' || estado === 'pagado_revisar_stock' || estado === 'pagado_revisar_monto') return 'preparando'
  if (estado === 'preparando') return 'listo'
  if (estado === 'listo') return 'entregado'
  return null
}

export function accionesPanel(estado: string): string[] {
  const permitidas = SIGUIENTE[estado] ?? []
  const principal = accionPrincipal(estado)
  const resto = permitidas.filter((e) => e !== principal)
  return principal ? [principal, ...resto] : resto
}
