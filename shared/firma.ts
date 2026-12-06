/** Manifiesto de la firma x-signature de Mercado Pago. El HMAC vive en la función. */
export function manifiestoFirma(dataId: string, requestId: string | undefined, ts: string): string {
  const id = /^[A-Za-z0-9]+$/.test(dataId) ? dataId.toLowerCase() : dataId
  let texto = `id:${id};`
  if (requestId) texto += `request-id:${requestId};`
  return `${texto}ts:${ts};`
}

export function partesFirma(header: string): { ts?: string; v1?: string } {
  const out: { ts?: string; v1?: string } = {}
  for (const part of header.split(',')) {
    const [k, ...rest] = part.trim().split('=')
    if (!k) continue
    const v = rest.join('=').trim()
    if (k === 'ts' || k === 'v1') out[k] = v
  }
  return out
}
