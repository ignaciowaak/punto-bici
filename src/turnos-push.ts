/** Avisos del turno: después de pedirlo, ofrece activar notificaciones (Web Push) o explica cómo hacerlo en iPhone. */
import { el } from './dom.ts'

const VAPID_PUBLICA = 'BMCtXiGKusjpTPLTmQQZxqP8mInoNCCW0Gi2KD4dSGBx6SSXitPgRdKZvuOY4UNfTYSKyRhG4eLwL7tyHZNYXLA'
const base = () => String(import.meta.env?.BASE_URL || '/')

const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0))

export function esIos(): boolean {
  return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}
export function instalada(): boolean {
  return (navigator as Navigator & { standalone?: boolean }).standalone === true || matchMedia('(display-mode: standalone)').matches
}
function soportaPush(): boolean {
  return isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
}

/** Muestra el cartel rojo y negro debajo del mensaje de éxito. */
export function ofrecerAvisos(api: string, id: string, clave: string, despuesDe: Element) {
  const caja = el('div', { class: 'tp-aviso', role: 'status' })
  const estado = el('p', { class: 'tp-texto' })
  despuesDe.after(caja)
  if (esIos() && !instalada()) {
    caja.append(
      el('p', { class: 'tp-titulo' }, ['Te avisamos por email cuando lo confirmemos']),
      el('p', { class: 'tp-texto' }, ['Para recibir avisos en iPhone, tocá Compartir → Agregar a inicio.']),
    )
    return
  }
  if (!clave || !soportaPush() || Notification.permission === 'denied') {
    caja.append(el('p', { class: 'tp-titulo' }, ['Te avisamos por email cuando lo confirmemos']))
    return
  }
  const si = el('button', { class: 'btn btn-rojo', type: 'button' }, ['Sí, avisame'])
  const no = el('button', { class: 'btn tp-no', type: 'button' }, ['No, gracias'])
  caja.append(
    el('p', { class: 'tp-titulo' }, ['¿Te avisamos acá cuando confirmemos tu turno?']),
    el('p', { class: 'tp-texto' }, ['También te recordamos el día anterior y esa mañana. Por email te llega igual.']),
    el('div', { class: 'tp-botones' }, [si, no]),
    estado,
  )
  no.addEventListener('click', () => caja.replaceChildren(el('p', { class: 'tp-titulo' }, ['Listo, te avisamos por email.'])))
  si.addEventListener('click', async () => {
    si.setAttribute('disabled', 'true')
    estado.textContent = 'Activando avisos…'
    try {
      const permiso = await Notification.requestPermission()
      if (permiso !== 'granted') {
        caja.replaceChildren(el('p', { class: 'tp-titulo' }, ['Sin problema, te avisamos por email.']))
        return
      }
      await navigator.serviceWorker.register(base() + 'sw.js', { scope: base() })
      const reg = await navigator.serviceWorker.ready
      const sus = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(VAPID_PUBLICA) }))
      const res = await fetch(api + '/api/turno-push', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, clave, suscripcion: sus.toJSON() }) })
      if (!res.ok) throw new Error(String(res.status))
      caja.replaceChildren(el('p', { class: 'tp-titulo' }, ['¡Avisos activados!']), el('p', { class: 'tp-texto' }, ['Te avisamos acá y por email cuando confirmemos el turno.']))
    } catch {
      si.removeAttribute('disabled')
      estado.textContent = 'No pudimos activar los avisos. Igual te escribimos por email.'
    }
  })
}
