/** Envío de correos transaccionales por Brevo (plan gratis). Sin BREVO_API_KEY o BREVO_SENDER_EMAIL no envía. */
export type Correo = { tipo: string; para?: string; asunto: string; texto: string; html?: string }

export async function enviarCorreo(mensaje: Correo): Promise<boolean> {
  const apiKey = (process.env.BREVO_API_KEY || '').trim()
  const senderEmail = (process.env.BREVO_SENDER_EMAIL || '').trim()
  const senderName = (process.env.BREVO_SENDER_NAME || '').trim() || 'Punto Bici'
  if (!apiKey || !senderEmail) {
    console.info('correo-omitido', mensaje.tipo, !apiKey ? 'sin BREVO_API_KEY' : 'sin BREVO_SENDER_EMAIL')
    return false
  }
  if (!mensaje.para) return false
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: mensaje.para }],
        subject: mensaje.asunto,
        htmlContent: mensaje.html || '<p>' + mensaje.texto + '</p>',
        textContent: mensaje.texto,
      }),
    })
    if (!res.ok) {
      console.error('correo-error', mensaje.tipo, res.status, (await res.text().catch(() => '')).slice(0, 200))
      return false
    }
    return true
  } catch (e) {
    console.error('correo-error', mensaje.tipo, String(e))
    return false
  }
}

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)
const ars = (n: number) => '$' + new Intl.NumberFormat('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n || 0)

const MEDIOS: Record<string, string> = {
  credit_card: 'Tarjeta de crédito',
  debit_card: 'Tarjeta de débito',
  account_money: 'Dinero en cuenta de Mercado Pago',
  bank_transfer: 'Transferencia bancaria',
  ticket: 'Pago en efectivo',
  atm: 'Cajero automático',
  prepaid_card: 'Tarjeta prepaga',
  digital_currency: 'Dinero en cuenta',
}

export type PedidoCorreo = {
  id: string
  creado?: number
  estado: string
  cliente?: { nombre?: string; email?: string }
  items?: { nombre: string; cantidad: number; precio: number; varianteNombre?: string }[]
  envio?: number
  total?: number
  entrega?: { tipo?: string }
  mp?: { medio?: string; metodo?: string }
}

/** HTML tipo comprobante con la marca Punto Bici. */
export function htmlPedido(p: PedidoCorreo, titulo: string, estadoTexto: string, siguiente: string): { html: string; texto: string } {
  const fecha = new Intl.DateTimeFormat('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(new Date(p.creado || Date.now()))
  const medio = p.mp?.medio ? (MEDIOS[p.mp.medio] || p.mp.medio) + (p.mp.metodo ? ' (' + p.mp.metodo + ')' : '') : 'Mercado Pago'
  const entrega = p.entrega?.tipo === 'envio' ? 'Envío a domicilio' : 'Retiro en sucursal'
  const filas = (p.items ?? [])
    .map(
      (it) => '<tr>' +
        '<td style="padding:8px 6px;border-bottom:1px solid #E5E5E5">' + esc(it.nombre) + (it.varianteNombre ? ' (' + esc(it.varianteNombre) + ')' : '') + '</td>' +
        '<td style="padding:8px 6px;border-bottom:1px solid #E5E5E5;text-align:center">' + it.cantidad + '</td>' +
        '<td style="padding:8px 6px;border-bottom:1px solid #E5E5E5;text-align:right">' + ars(it.precio) + '</td>' +
        '<td style="padding:8px 6px;border-bottom:1px solid #E5E5E5;text-align:right">' + ars(it.precio * it.cantidad) + '</td></tr>',
    )
    .join('')
  const envio = p.envio && p.envio > 0
    ? '<tr><td colspan="3" style="padding:6px;text-align:right;color:#555">Envío</td><td style="padding:6px;text-align:right">' + ars(p.envio) + '</td></tr>'
    : ''
  const html = '<!doctype html><html lang="es-AR"><body style="margin:0;background:#F3F3F3;font-family:Arial,Helvetica,sans-serif;color:#1A1A1A">' +
'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F3F3;padding:24px 0"><tr><td align="center">' +
'<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:10px;overflow:hidden">' +
'<tr><td style="background:#0D0D0D;padding:18px 24px;color:#ffffff;font-size:24px;font-weight:bold;letter-spacing:1px">PUNTO <span style="color:#D00A0A">BICI</span><div style="font-size:11px;font-weight:normal;color:#D4D4D4;letter-spacing:2px">BICICLETERÍA</div></td></tr>' +
'<tr><td style="height:4px;background:#D00A0A"></td></tr>' +
'<tr><td style="padding:24px">' +
'<h1 style="margin:0 0 8px;font-size:22px">' + esc(titulo) + '</h1>' +
'<p style="margin:0 0 16px"><span style="display:inline-block;background:#E8F5EC;color:#17692F;padding:6px 12px;border-radius:99px;font-weight:bold">' + esc(estadoTexto) + '</span></p>' +
'<p style="margin:0 0 16px">Hola ' + esc(p.cliente?.nombre || '') + ', ' + esc(siguiente) + '</p>' +
'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;margin-bottom:16px">' +
'<tr><td style="padding:3px 0;color:#555">Pedido</td><td style="padding:3px 0;text-align:right;font-weight:bold">' + esc(p.id) + '</td></tr>' +
'<tr><td style="padding:3px 0;color:#555">Fecha</td><td style="padding:3px 0;text-align:right">' + esc(fecha) + ' (hora de Argentina)</td></tr>' +
'<tr><td style="padding:3px 0;color:#555">Medio de pago</td><td style="padding:3px 0;text-align:right">' + esc(medio) + '</td></tr>' +
'<tr><td style="padding:3px 0;color:#555">Entrega</td><td style="padding:3px 0;text-align:right">' + esc(entrega) + '</td></tr>' +
'</table>' +
'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;border-collapse:collapse">' +
'<tr style="background:#F3F3F3"><th align="left" style="padding:8px 6px">Producto</th><th style="padding:8px 6px">Cant.</th><th align="right" style="padding:8px 6px">Unitario</th><th align="right" style="padding:8px 6px">Importe</th></tr>' +
filas + envio +
'<tr><td colspan="3" style="padding:10px 6px;text-align:right;font-weight:bold;font-size:16px">Total</td><td style="padding:10px 6px;text-align:right;font-weight:bold;font-size:16px;color:#D00A0A">' + ars(p.total || 0) + ' ARS</td></tr>' +
'</table></td></tr>' +
'<tr><td style="background:#0D0D0D;color:#D4D4D4;padding:14px 24px;font-size:12px;text-align:center">Punto Bici · Neuquén 2176 (Colón y Neuquén), Mar del Plata</td></tr>' +
'</table></td></tr></table></body></html>'
  const texto = titulo + '\nPedido ' + p.id + '\nFecha: ' + fecha + '\nEstado: ' + estadoTexto + '\n' +
    (p.items ?? []).map((it) => '- ' + it.nombre + ' x' + it.cantidad + ' ' + ars(it.precio) + ' = ' + ars(it.precio * it.cantidad)).join('\n') +
    '\nTotal: ' + ars(p.total || 0) + ' ARS\nMedio de pago: ' + medio + '\n' + siguiente
  return { html, texto }
}
