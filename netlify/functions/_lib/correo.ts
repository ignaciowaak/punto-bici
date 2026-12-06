/** I1: el envío real (Resend u otro) queda para cuando haya cuenta. Hoy solo deja el gancho. */
export type Correo = { tipo: string; para?: string; asunto: string; texto: string }

export async function enviarCorreo(mensaje: Correo): Promise<void> {
  if (!process.env.CORREO_ACTIVO) return
  console.info('correo-pendiente', mensaje.tipo, mensaje.asunto)
}
