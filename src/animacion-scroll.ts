/**
 * Motor 3D de scroll en 3 capas para la portada de Punto Bici (60fps en iPhone Safari y Chrome).
 *
 * Capa 1: Transiciones continuas de fondo (#ECECEC → #0D0D0D → #D00A0A).
 * Capa 2: Contenido real de la tienda desplazándose detrás de las cadenas.
 * Capa 3: <canvas class="rs-escena-fija"> en primer plano (z-index: 45, pointer-events: none):
 *   - Acto 1: Ensamble 3D de piñón/rueda metálica con 18 fragmentos radiales atados al scroll
 *             y tipografía gigante de contorno "PUNTO BICI" pasando detrás.
 *   - Acto 2: 3 cadenas metálicas 3D disparándose hacia los bordes izquierdo, derecho e inferior.
 *   - Acto 3: Zona oscura (#0D0D0D) con cadena metálica gruesa cruzando en primer plano con
 *             ondulación fluida mientras las tarjetas de productos pasan detrás.
 *   - Acto 4: Zona roja (#D00A0A) con cadena serpenteante (tramos verticales y horizontales)
 *             en primer plano sobre Taller, Cómo comprar, Reseñas y Galería.
 *   - Acto 5: Al llegar al footer, las cadenas se desanclan y suben fuera de pantalla.
 */

const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smoothstep = (e0: number, e1: number, x: number) => {
  const diff = e1 - e0
  const t = Math.abs(diff) < 0.0001 ? (x >= e1 ? 1 : 0) : clamp((x - e0) / diff)
  return t * t * (3 - 2 * t)
}
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3)

interface Punto2D {
  x: number
  y: number
}

interface Fragmento3D {
  angle: number
  dist: number
  size: number
  kind: 'tooth' | 'spoke' | 'plate' | 'red'
  spin: number
  delay: number
}

// 18 fragmentos radiales determinísticos para el ensamble 3D (100% reversible al subir)
const FRAGMENTOS: Fragmento3D[] = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2 + (i % 2 === 0 ? 0.08 : -0.06)
  const kinds: Fragmento3D['kind'][] = ['tooth', 'spoke', 'plate', 'red', 'tooth', 'plate']
  return {
    angle,
    dist: 1.05 + (i % 3) * 0.24,
    size: 0.78 + ((i * 7) % 5) * 0.11,
    kind: kinds[i % kinds.length],
    spin: (i % 2 === 0 ? 1 : -1) * (1.8 + (i % 4) * 0.65),
    delay: (i % 6) * 0.045,
  }
})

let rielEl: HTMLElement | null = null
let canvasEl: HTMLCanvasElement | null = null
let limpiarAnterior: (() => void) | null = null

function asegurarCapaFija(enPortada: boolean): { barra: HTMLElement | null; canvas: HTMLCanvasElement | null } {
  if (!enPortada || sinMovimiento()) {
    rielEl?.remove()
    rielEl = null
    canvasEl?.remove()
    canvasEl = null
    return { barra: null, canvas: null }
  }
  if (!rielEl || !rielEl.isConnected) {
    rielEl?.remove()
    rielEl = document.createElement('div')
    rielEl.className = 'rs-riel'
    rielEl.setAttribute('aria-hidden', 'true')
    document.body.append(rielEl)
  }
  if (!canvasEl || !canvasEl.isConnected) {
    canvasEl?.remove()
    canvasEl = document.createElement('canvas')
    canvasEl.className = 'rs-escena-fija'
    canvasEl.setAttribute('aria-hidden', 'true')
    document.body.append(canvasEl)
  }
  return { barra: rielEl, canvas: canvasEl }
}

/** Interpola RGB entre 3 colores de la marca: gris claro → negro → rojo Punto Bici */
function colorFondo(darkMix: number, redMix: number): string {
  // #ECECEC (236,236,236) -> #0D0D0D (13,13,13)
  let r = lerp(236, 13, darkMix)
  let g = lerp(236, 13, darkMix)
  let b = lerp(236, 13, darkMix)
  // -> #B80909 (184,9,9) centro del degradado #D00A0A..#8E0606
  r = lerp(r, 184, redMix)
  g = lerp(g, 9, redMix)
  b = lerp(b, 9, redMix)
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`
}

/** Evalúa un punto en una curva Catmull-Rom abierta para trayectorias orgánicas de cadena */
function sampleSpline(pts: Punto2D[], stepsPerSeg: number): Punto2D[] {
  const out: Punto2D[] = []
  const n = pts.length
  if (n < 2) return pts
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(n - 1, i + 2)]
    for (let s = 0; s < stepsPerSeg; s++) {
      const t = s / stepsPerSeg
      const t2 = t * t
      const t3 = t2 * t
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3)
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)
      out.push({ x, y })
    }
  }
  out.push(pts[n - 1])
  return out
}

/**
 * Dibuja una cadena metálica articulada 3D de bicicleta a lo largo de una polilínea suave.
 * Incluye sombra proyectada sobre el contenido de la web, eslabones interiores con rodillos,
 * placas exteriores en forma de ocho con brillos especulares metálicos y pernos remachados.
 */
function dibujarCadena3D(
  ctx: CanvasRenderingContext2D,
  controlPts: Punto2D[],
  pitch: number,
  thickness: number,
  alpha: number,
  maxFraction = 1,
) {
  if (alpha <= 0.01 || maxFraction <= 0.01 || controlPts.length < 2) return
  const dense = sampleSpline(controlPts, 14)

  // Calcular longitud acumulada
  const cumLen: number[] = [0]
  let totalLen = 0
  for (let i = 1; i < dense.length; i++) {
    totalLen += Math.hypot(dense[i].x - dense[i - 1].x, dense[i].y - dense[i - 1].y)
    cumLen.push(totalLen)
  }
  const activeLen = totalLen * clamp(maxFraction)
  if (activeLen < pitch * 0.5) return

  // Re-muestrear nodos exactamente a paso = pitch
  const nodes: Punto2D[] = []
  let idx = 0
  for (let d = 0; d <= activeLen; d += pitch) {
    while (idx < cumLen.length - 2 && cumLen[idx + 1] < d) idx++
    const segLen = Math.max(0.0001, cumLen[idx + 1] - cumLen[idx])
    const t = clamp((d - cumLen[idx]) / segLen)
    nodes.push({
      x: lerp(dense[idx].x, dense[idx + 1].x, t),
      y: lerp(dense[idx].y, dense[idx + 1].y, t),
    })
  }
  if (nodes.length < 2) return

  ctx.save()
  ctx.globalAlpha = alpha

  // 1) Sombra suave proyectada para dar sensación real de cadena flotando delante de las tarjetas
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(nodes[0].x + 7, nodes[0].y + 15)
  for (let i = 1; i < nodes.length; i++) ctx.lineTo(nodes[i].x + 7, nodes[i].y + 15)
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.38)'
  ctx.lineWidth = thickness * 1.15
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke()
  ctx.restore()

  const halfW = thickness * 0.5

  // 2) Eslabones interiores (pares): placas internas oscuras + rodillo de acero central
  for (let i = 0; i < nodes.length - 1; i += 2) {
    const a = nodes[i]
    const b = nodes[i + 1]
    const ang = Math.atan2(b.y - a.y, b.x - a.x)
    const len = Math.hypot(b.x - a.x, b.y - a.y)
    ctx.save()
    ctx.translate(a.x, a.y)
    ctx.rotate(ang)

    // Placa interior metálica oscura
    const gIn = ctx.createLinearGradient(0, -halfW * 0.85, 0, halfW * 0.85)
    gIn.addColorStop(0, '#5A5A5A')
    gIn.addColorStop(0.28, '#262626')
    gIn.addColorStop(0.65, '#121212')
    gIn.addColorStop(1, '#3A3A3A')
    ctx.fillStyle = gIn
    ctx.beginPath()
    ctx.roundRect(-halfW * 0.5, -halfW * 0.72, len + halfW, halfW * 1.44, halfW * 0.72)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'
    ctx.lineWidth = 1
    ctx.stroke()

    // Rodillo cilíndrico brillante en el centro del eslabón
    const gRol = ctx.createLinearGradient(0, -halfW * 0.45, 0, halfW * 0.45)
    gRol.addColorStop(0, '#DCDCDC')
    gRol.addColorStop(0.45, '#5C5C5C')
    gRol.addColorStop(1, '#1A1A1A')
    ctx.fillStyle = gRol
    ctx.beginPath()
    ctx.roundRect(len * 0.22, -halfW * 0.44, len * 0.56, halfW * 0.88, halfW * 0.35)
    ctx.fill()

    ctx.restore()
  }

  // 3) Eslabones exteriores (impares): placas "figura de 8" con brillo cromado y pernos
  for (let i = 1; i < nodes.length - 1; i += 2) {
    const a = nodes[i]
    const b = nodes[i + 1]
    const ang = Math.atan2(b.y - a.y, b.x - a.x)
    const len = Math.hypot(b.x - a.x, b.y - a.y)
    ctx.save()
    ctx.translate(a.x, a.y)
    ctx.rotate(ang)

    // Forma de eslabón exterior (cintura entallada tipo cadena real de bici)
    const r = halfW * 0.94
    const waist = halfW * 0.62
    ctx.beginPath()
    ctx.arc(0, 0, r, Math.PI * 0.5, Math.PI * 1.5)
    ctx.quadraticCurveTo(len * 0.5, -waist, len, -r)
    ctx.arc(len, 0, r, -Math.PI * 0.5, Math.PI * 0.5)
    ctx.quadraticCurveTo(len * 0.5, waist, 0, r)
    ctx.closePath()

    const gOut = ctx.createLinearGradient(0, -r, 0, r)
    gOut.addColorStop(0, '#E8E8E8')
    gOut.addColorStop(0.18, '#8E8E8E')
    gOut.addColorStop(0.48, '#2C2C2C')
    gOut.addColorStop(0.82, '#141414')
    gOut.addColorStop(1, '#585858')
    ctx.fillStyle = gOut
    ctx.fill()

    // Bisel metálico exterior
    ctx.strokeStyle = 'rgba(255,255,255,0.42)'
    ctx.lineWidth = 1.15
    ctx.stroke()

    // Línea especular superior
    ctx.beginPath()
    ctx.moveTo(len * 0.14, -waist * 0.62)
    ctx.lineTo(len * 0.86, -waist * 0.62)
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'
    ctx.lineWidth = 1.2
    ctx.stroke()

    // Pernos remachados en ambos extremos
    for (const px of [0, len]) {
      const gPin = ctx.createRadialGradient(px - r * 0.15, -r * 0.18, 0.5, px, 0, r * 0.48)
      gPin.addColorStop(0, '#FFFFFF')
      gPin.addColorStop(0.45, '#7A7A7A')
      gPin.addColorStop(1, '#1A1A1A')
      ctx.fillStyle = gPin
      ctx.beginPath()
      ctx.arc(px, 0, r * 0.46, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#0D0D0D'
      ctx.beginPath()
      ctx.arc(px, 0, r * 0.19, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.restore()
  }

  ctx.restore()
}

/**
 * Dibuja el piñón / rueda metálica 3D central y sus 18 fragmentos radiales volando desde
 * fuera de pantalla para ensamblarse con el scroll (Acto 1 y Acto 2).
 */
function dibujarRueda3D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  baseR: number,
  assembleP: number,
  rotation: number,
  tiltX: number,
  alpha: number,
) {
  if (alpha <= 0.01) return
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(cx, cy)

  // Perspectiva 3D sutil (inclinación vertical con el scroll)
  const scaleY = 1 - Math.abs(tiltX) * 0.16

  // Sombra de contacto flotante detrás del piñón
  ctx.save()
  ctx.scale(1, scaleY)
  const gSh = ctx.createRadialGradient(0, baseR * 0.16, baseR * 0.15, 0, baseR * 0.16, baseR * 1.25)
  gSh.addColorStop(0, 'rgba(0,0,0,0.34)')
  gSh.addColorStop(0.65, 'rgba(0,0,0,0.12)')
  gSh.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = gSh
  ctx.beginPath()
  ctx.arc(0, baseR * 0.16, baseR * 1.25, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // ── 1) Fragmentos radiales 3D volando desde afuera y ensamblándose alrededor del núcleo ──
  for (let i = 0; i < FRAGMENTOS.length; i++) {
    const f = FRAGMENTOS[i]
    const localT = easeOutCubic(clamp((assembleP - f.delay) / (1 - f.delay)))
    const fly = 1 - localT
    const ang = f.angle + rotation * (0.45 + 0.55 * localT) + fly * 0.9
    const targetR = baseR * (f.kind === 'tooth' ? 1.06 : f.kind === 'spoke' ? 0.72 : 0.9)
    const radial = targetR + fly * baseR * 2.55 * f.dist
    const fx = Math.cos(ang) * radial
    const fy = Math.sin(ang) * radial * scaleY

    ctx.save()
    ctx.translate(fx, fy)
    ctx.rotate(ang + fly * f.spin * Math.PI)
    const sc = lerp(1.35, 1, localT) * f.size
    ctx.scale(sc, sc)

    if (f.kind === 'tooth') {
      // Diente mecanizado metálico
      const w = baseR * 0.16
      const h = baseR * 0.14
      const g = ctx.createLinearGradient(-w, -h, w, h)
      g.addColorStop(0, '#E6E6E6')
      g.addColorStop(0.45, '#595959')
      g.addColorStop(1, '#161616')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.moveTo(-w * 0.6, -h * 0.6)
      ctx.lineTo(w * 0.65, -h * 0.34)
      ctx.lineTo(w * 0.65, h * 0.34)
      ctx.lineTo(-w * 0.6, h * 0.6)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'
      ctx.lineWidth = 1
      ctx.stroke()
    } else if (f.kind === 'spoke') {
      // Brazo/rayo metálico biselado
      const len = baseR * 0.44
      const th = baseR * 0.065
      const g = ctx.createLinearGradient(0, -th, 0, th)
      g.addColorStop(0, '#DADADA')
      g.addColorStop(0.5, '#3E3E3E')
      g.addColorStop(1, '#121212')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.roundRect(-len * 0.5, -th, len, th * 2, th)
      ctx.fill()
    } else if (f.kind === 'red') {
      // Fragmento anodizado rojo Punto Bici (#D00A0A)
      const w = baseR * 0.22
      const h = baseR * 0.085
      const g = ctx.createLinearGradient(-w, -h, w, h)
      g.addColorStop(0, '#FF4444')
      g.addColorStop(0.45, '#D00A0A')
      g.addColorStop(1, '#6E0404')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.roundRect(-w * 0.5, -h * 0.5, w, h, h * 0.4)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'
      ctx.lineWidth = 1
      ctx.stroke()
    } else {
      // Placa curva de aro metálico
      const w = baseR * 0.26
      const h = baseR * 0.1
      const g = ctx.createLinearGradient(0, -h, 0, h)
      g.addColorStop(0, '#F0F0F0')
      g.addColorStop(0.4, '#6A6A6A')
      g.addColorStop(1, '#1A1A1A')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 4)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'
      ctx.lineWidth = 1
      ctx.stroke()
    }
    ctx.restore()
  }

  // ── 2) Piñón / rueda metálica 3D central con extrusión de profundidad ──
  const coreScale = lerp(0.72, 1, easeOutCubic(assembleP))
  ctx.save()
  ctx.scale(coreScale, coreScale * scaleY)

  // Capa trasera de extrusión 3D (espesor metálico)
  const depthOffset = Math.max(5, baseR * 0.065)
  ctx.save()
  ctx.translate(0, depthOffset)
  ctx.rotate(rotation)
  dibujarGeometriaPinon(ctx, baseR, true)
  ctx.restore()

  // Capa frontal principal mecanizada
  ctx.rotate(rotation)
  dibujarGeometriaPinon(ctx, baseR, false)

  ctx.restore()
  ctx.restore()
}

function dibujarGeometriaPinon(ctx: CanvasRenderingContext2D, r: number, esFondo3D: boolean) {
  const teeth = 24
  const outerR = r * 1.05
  const rootR = r * 0.91

  // Perfil dentado del piñón
  ctx.beginPath()
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2
    const a1 = ((i + 0.24) / teeth) * Math.PI * 2
    const a2 = ((i + 0.52) / teeth) * Math.PI * 2
    const a3 = ((i + 0.76) / teeth) * Math.PI * 2
    if (i === 0) ctx.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR)
    else ctx.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR)
    ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR)
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR)
    ctx.lineTo(Math.cos(a3) * rootR, Math.sin(a3) * rootR)
  }
  ctx.closePath()

  if (esFondo3D) {
    ctx.fillStyle = '#0B0B0B'
    ctx.fill()
    return
  }

  // Recorte interior con 6 ventanas esculpidas usando regla evenodd (no borra lo que hay detrás)
  const spokes = 6
  for (let i = 0; i < spokes; i++) {
    const aMid = (i / spokes) * Math.PI * 2
    const span = (Math.PI * 2) / spokes
    const aStart = aMid + span * 0.15
    const aEnd = aMid + span * 0.85
    ctx.moveTo(Math.cos(aStart) * r * 0.74, Math.sin(aStart) * r * 0.74)
    ctx.arc(0, 0, r * 0.74, aStart, aEnd)
    ctx.arc(0, 0, r * 0.38, aEnd, aStart, true)
    ctx.closePath()
  }

  // Gradiente metálico cepillado
  const gRim = ctx.createLinearGradient(-r, -r, r, r)
  gRim.addColorStop(0, '#F5F5F5')
  gRim.addColorStop(0.22, '#9A9A9A')
  gRim.addColorStop(0.48, '#282828')
  gRim.addColorStop(0.76, '#757575')
  gRim.addColorStop(1, '#141414')
  ctx.fillStyle = gRim
  ctx.fill('evenodd')
  ctx.strokeStyle = 'rgba(255,255,255,0.48)'
  ctx.lineWidth = 1.4
  ctx.stroke()

  // Bisel interno de las ventanas
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.74, 0, Math.PI * 2)
  ctx.stroke()

  // Anillo anodizado rojo Punto Bici (#D00A0A)
  const gRed = ctx.createLinearGradient(-r * 0.38, -r * 0.38, r * 0.38, r * 0.38)
  gRed.addColorStop(0, '#FF3B3B')
  gRed.addColorStop(0.45, '#D00A0A')
  gRed.addColorStop(1, '#6B0404')
  ctx.fillStyle = gRed
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2)
  ctx.fill()

  // 6 pernos Torx cromados en la maza
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const bx = Math.cos(a) * r * 0.25
    const by = Math.sin(a) * r * 0.25
    ctx.fillStyle = '#E5E5E5'
    ctx.beginPath()
    ctx.arc(bx, by, r * 0.042, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#141414'
    ctx.beginPath()
    ctx.arc(bx, by, r * 0.02, 0, Math.PI * 2)
    ctx.fill()
  }

  // Eje central hueco
  ctx.fillStyle = '#0D0D0D'
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'
  ctx.lineWidth = 1.5
  ctx.stroke()
}

export function iniciarAnimacionScroll(main: HTMLElement) {
  limpiarAnterior?.()
  limpiarAnterior = null

  const ruedaSec = main.querySelector<HTMLElement>('.rueda-scroll')
  const enPortada = Boolean(ruedaSec)
  const { barra, canvas } = asegurarCapaFija(enPortada)

  if (!enPortada || sinMovimiento() || !canvas || !ruedaSec) {
    main.classList.remove('rs-activo')
    return
  }

  main.classList.add('rs-activo')
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const cabecera = document.querySelector<HTMLElement>('.cabecera')
  const footerEl = document.querySelector<HTMLElement>('footer.footer')
  const zonaRojaInicio = main.querySelector<HTMLElement>('.rs-zona-roja')
  const titulos = [...main.querySelectorAll<HTMLElement>('.rs-titulo')]

  let vw = window.innerWidth
  let vh = window.innerHeight
  let dpr = Math.min(window.devicePixelRatio || 1, 2)

  const redimensionar = () => {
    vw = window.innerWidth
    vh = Math.max(1, window.innerHeight)
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(vw * dpr)
    canvas.height = Math.round(vh * dpr)
  }
  redimensionar()

  let rafId = 0
  let vivo = true
  let ultimoScrollY = window.scrollY
  let velScroll = 0

  const loop = (now: number) => {
    if (!vivo) return
    rafId = requestAnimationFrame(loop)
    if (document.hidden) return

    const tSec = now * 0.001
    const sy = window.scrollY
    const rawVel = sy - ultimoScrollY
    ultimoScrollY = sy
    velScroll = lerp(velScroll, clamp(rawVel, -45, 45), 0.14)

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh)
    const avance = clamp(sy / maxScroll)

    // ── Lecturas de geometría ──
    const cabRect = cabecera ? cabecera.getBoundingClientRect() : null
    const cabBottom = cabRect && cabRect.bottom > 0 && cabRect.top <= 4 ? Math.round(cabRect.bottom) : 0
    const rRect = ruedaSec.getBoundingClientRect()
    const redRect = zonaRojaInicio ? zonaRojaInicio.getBoundingClientRect() : null
    const footRect = footerEl ? footerEl.getBoundingClientRect() : null

    // Progreso dentro de .rueda-scroll (0 cuando su top llega a 0, 1 cuando su bottom llega a vh)
    const rSpan = Math.max(1, rRect.height - vh)
    const pRueda = clamp(-rRect.top / rSpan)
    // Entrada suave apenas .rueda-scroll asoma (para no cubrir jamás la foto de portada arriba)
    const entradaEscena = smoothstep(vh * 0.92, vh * 0.15, rRect.top)

    // Transiciones de Capa 1 (fondo dinámico)
    // Acto 3 (negro #0D0D0D): entra en el tramo final de .rueda-scroll
    const darkMix = smoothstep(0.68, 0.98, pRueda)
    // Acto 4 (rojo #D00A0A): entra cuando #taller (inicio de zona roja) sube al 78% del viewport
    const redMix = redRect ? smoothstep(vh * 0.85, vh * 0.25, redRect.top) : 0
    // Acto 5 (footer release): al entrar el footer, las cadenas se desanclan y suben fuera de pantalla
    const footRelease = footRect ? smoothstep(vh * 1.02, vh * 0.22, footRect.top) : 0

    // ── Escrituras DOM mínimas ──
    if (barra) {
      barra.style.setProperty('--rs-avance', avance.toFixed(4))
      barra.style.setProperty('--rs-riel-top', cabBottom + 'px')
    }
    ruedaSec.style.setProperty('--rs-p', pRueda.toFixed(4))
    ruedaSec.style.setProperty('--rs-oscuro', darkMix.toFixed(3))
    main.style.setProperty('--rs-bg', colorFondo(darkMix, redMix))

    // Micro-animación de subrayado en títulos visibles
    for (let i = 0; i < titulos.length; i++) {
      const top = titulos[i].getBoundingClientRect().top
      const sp = clamp((vh * 0.98 - top) / (vh * 0.36))
      titulos[i].style.setProperty('--sp', sp.toFixed(2))
    }

    // ── Renderizado de Capa 3 (<canvas>) ──
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, vw, vh)

    if (entradaEscena <= 0.005 || footRelease >= 0.995) return

    const esMovil = vw < 768
    const pitch = esMovil ? 22 : 28
    const thick = esMovil ? 18 : 23
    const wheelR = esMovil ? Math.min(vw * 0.27, 112) : Math.min(vw * 0.14, 152)
    const cx = vw * 0.5
    const cy = vh * (esMovil ? 0.5 : 0.52)

    // ── ACTO 1 & ACTO 2: Rueda 3D ensamblándose + 3 cadenas disparándose ──
    const wheelExit = smoothstep(0.84, 1.0, pRueda)
    const wheelAlpha = entradaEscena * (1 - wheelExit)
    if (wheelAlpha > 0.01) {
      const assembleP = smoothstep(0.0, 0.54, pRueda)
      const shootP = smoothstep(0.52, 0.95, pRueda)
      const wheelRot = pRueda * Math.PI * 3.2 + tSec * 0.22
      const wheelY = cy - wheelExit * vh * 0.42

      // Acto 2: 3 cadenas metálicas salen disparadas desde el piñón central hacia izq, der y abajo
      if (shootP > 0.01) {
        const wave = Math.sin(tSec * 2.3) * (esMovil ? 12 : 18)
        // Cadena izquierda
        dibujarCadena3D(
          ctx,
          [
            { x: cx - wheelR * 0.4, y: wheelY },
            { x: cx * 0.52, y: wheelY - 26 + wave },
            { x: -30, y: wheelY + 28 - wave * 0.6 },
          ],
          pitch,
          thick,
          wheelAlpha,
          shootP,
        )
        // Cadena derecha
        dibujarCadena3D(
          ctx,
          [
            { x: cx + wheelR * 0.4, y: wheelY },
            { x: cx + cx * 0.48, y: wheelY + 24 - wave },
            { x: vw + 30, y: wheelY - 22 + wave * 0.6 },
          ],
          pitch,
          thick,
          wheelAlpha,
          shootP,
        )
        // Cadena inferior
        dibujarCadena3D(
          ctx,
          [
            { x: cx, y: wheelY + wheelR * 0.4 },
            { x: cx + 28 + wave * 0.7, y: lerp(wheelY + wheelR, vh + 30, 0.48) },
            { x: cx - 18 - wave * 0.5, y: vh + 36 },
          ],
          pitch,
          thick,
          wheelAlpha,
          shootP,
        )
      }

      dibujarRueda3D(ctx, cx, wheelY, wheelR, assembleP, wheelRot, (pRueda - 0.5) * 1.4, wheelAlpha)
    }

    // ── ACTO 3, 4 y 5: Cadenas metálicas persistentes en primer plano sobre las tarjetas ──
    // Aparecen al salir de la rueda y se desanclan hacia arriba al entrar el footer
    const chainZoneAlpha = smoothstep(0.76, 0.98, pRueda) * (1 - footRelease * 0.85)
    if (chainZoneAlpha > 0.01) {
      const releaseOffsetY = -footRelease * vh * 1.15
      const idle1 = Math.sin(tSec * 1.65) * (esMovil ? 11 : 16)
      const idle2 = Math.cos(tSec * 1.35 + 1.1) * (esMovil ? 10 : 15)
      const sagVel = velScroll * 0.65

      // Morfología Acto 3 (horizontal/diagonal cruzando sobre las tarjetas oscuras)
      const p3A: Punto2D[] = [
        { x: -36, y: vh * 0.34 + releaseOffsetY },
        { x: vw * 0.26, y: vh * 0.42 + idle1 + sagVel + releaseOffsetY },
        { x: vw * 0.52, y: vh * 0.49 - idle2 * 0.7 + sagVel * 1.2 + releaseOffsetY },
        { x: vw * 0.78, y: vh * 0.56 + idle1 * 0.8 + sagVel + releaseOffsetY },
        { x: vw + 36, y: vh * 0.62 + releaseOffsetY },
      ]

      // Morfología Acto 4 (serpenteante en S sobre la zona roja: segmento vertical + barrido horizontal)
      const p4A: Punto2D[] = [
        { x: vw * (esMovil ? 0.88 : 0.84), y: -36 + releaseOffsetY },
        { x: vw * (esMovil ? 0.84 : 0.80) + idle2 * 0.7, y: vh * 0.28 + releaseOffsetY },
        { x: vw * 0.54, y: vh * 0.48 + idle1 + sagVel + releaseOffsetY },
        { x: vw * (esMovil ? 0.16 : 0.20) - idle2 * 0.6, y: vh * 0.64 + sagVel + releaseOffsetY },
        { x: vw * (esMovil ? 0.18 : 0.24) + idle1 * 0.5, y: vh + 36 + releaseOffsetY },
      ]

      // Interpolación continua entre Acto 3 y Acto 4 según redMix
      const morphMain: Punto2D[] = p3A.map((pt, i) => ({
        x: lerp(pt.x, p4A[i].x, redMix),
        y: lerp(pt.y, p4A[i].y, redMix),
      }))
      dibujarCadena3D(ctx, morphMain, pitch, thick, chainZoneAlpha, 1)

      // Cadena secundaria en Acto 4 (tramo horizontal colgante que cruza el tercio inferior)
      if (redMix > 0.04) {
        const p4Sec: Punto2D[] = [
          { x: -36, y: vh * 0.76 + releaseOffsetY },
          { x: vw * 0.34, y: vh * 0.82 - idle1 * 0.8 + sagVel + releaseOffsetY },
          { x: vw * 0.68, y: vh * 0.74 + idle2 * 0.8 + sagVel + releaseOffsetY },
          { x: vw + 36, y: vh * 0.80 + releaseOffsetY },
        ]
        dibujarCadena3D(ctx, p4Sec, pitch * 0.96, thick * 0.9, chainZoneAlpha * redMix, 1)
      }
    }
  }

  window.addEventListener('resize', redimensionar, { passive: true })
  rafId = requestAnimationFrame(loop)

  limpiarAnterior = () => {
    vivo = false
    window.removeEventListener('resize', redimensionar)
    if (rafId) cancelAnimationFrame(rafId)
    rafId = 0
  }
}

const RUEDA_SVG = `<svg class="rueda-scroll__rueda" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
<circle cx="100" cy="100" r="95" fill="none" stroke="#0D0D0D" stroke-width="9"/>
<circle cx="100" cy="100" r="87" fill="none" stroke="#D00A0A" stroke-width="3"/>
<g stroke="#222" stroke-width="1.5" opacity=".75">
<line x1="100" y1="14" x2="100" y2="186"/><line x1="14" y1="100" x2="186" y2="100"/>
<line x1="39" y1="39" x2="161" y2="161"/><line x1="161" y1="39" x2="39" y2="161"/>
</g>
<circle cx="100" cy="100" r="16" fill="#0D0D0D"/>
<circle cx="100" cy="100" r="6" fill="#D00A0A"/>
</svg>`

/**
 * Escenario sticky de Acto 1 y Acto 2: tipografía gigante de contorno "PUNTO BICI"
 * pasando por detrás de la rueda 3D metálica renderizada en el canvas fijo.
 */
export function seccionRuedaScroll(): HTMLElement {
  const sec = document.createElement('section')
  sec.className = 'rueda-scroll'
  sec.setAttribute('aria-label', 'Punto Bici — Rodá con nosotros')
  const escena = document.createElement('div')
  escena.className = 'rueda-scroll__escena'

  const fondo = document.createElement('div')
  fondo.className = 'rueda-scroll__fondo'
  fondo.setAttribute('aria-hidden', 'true')

  const marca = document.createElement('div')
  marca.className = 'rueda-scroll__marca'
  marca.setAttribute('aria-hidden', 'true')
  const l1 = document.createElement('span')
  l1.className = 'rueda-scroll__outline'
  l1.textContent = 'PUNTO'
  const l2 = document.createElement('span')
  l2.className = 'rueda-scroll__outline rueda-scroll__outline--rojo'
  l2.textContent = 'BICI'
  const sub = document.createElement('span')
  sub.className = 'rueda-scroll__sub'
  sub.textContent = 'REPUESTOS · ACCESORIOS · TALLER'
  marca.append(l1, l2, sub)

  // Fallback accesible si el usuario tiene prefers-reduced-motion: reduce
  const caja = document.createElement('div')
  caja.innerHTML = RUEDA_SVG
  const frases = document.createElement('div')
  frases.className = 'rueda-scroll__frases'
  const p = document.createElement('p')
  p.textContent = 'Rodá con Punto Bici · Repuestos, accesorios y taller'
  frases.append(p)

  escena.append(fondo, marca, caja.firstElementChild as SVGElement, frases)
  sec.append(escena)
  return sec
}

/**
 * Clasifica las secciones de la portada en las 3 zonas cromáticas (clara, oscura #0D0D0D,
 * roja #D00A0A) y marca los títulos para la coreografía de scroll.
 */
export function marcarAparicion(main: HTMLElement) {
  let fase: 'clara' | 'oscura' | 'roja' = 'clara'

  const asignarZona = (el: HTMLElement) => {
    el.classList.remove('rs-zona-clara', 'rs-zona-oscura', 'rs-zona-roja')
    if (fase === 'clara') el.classList.add('rs-zona-clara')
    else if (fase === 'oscura') el.classList.add('rs-zona-oscura')
    else el.classList.add('rs-zona-roja')
    el.querySelectorAll<HTMLElement>('.titulo').forEach((t) => t.classList.add('rs-titulo'))
  }

  for (const child of [...main.children] as HTMLElement[]) {
    if (child.classList.contains('hero-cine') || child.classList.contains('hero')) {
      continue
    }
    if (child.classList.contains('rueda-scroll')) {
      fase = 'oscura'
      continue
    }
    if (child.classList.contains('contenedor')) {
      for (const sec of [...child.children] as HTMLElement[]) {
        if (sec.id === 'taller' || sec.id === 'resenas') fase = 'roja'
        asignarZona(sec)
      }
      continue
    }
    if (child.classList.contains('gh') || child.classList.contains('ta')) {
      fase = 'roja'
    }
    asignarZona(child)
  }
}
