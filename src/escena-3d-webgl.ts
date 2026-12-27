/**
 * Motor WebGL PBR 3D real (Three.js) para la portada de Punto Bici.
 * Cargado de forma asíncrona solo en portada para mantener liviano el bundle inicial.
 *
 * - Entorno metálico de estudio: PMREMGenerator + RoomEnvironment (reflejos reales, cero rellenos planos).
 * - Iluminación 3 puntos + luz puntual dinámica rojo Punto Bici (#D00A0A) que sube al entrar en Zona Roja.
 * - Acto 1: Piñón cassette CNC real de 3 coronas escalonadas (24T / 18T / 14T) con valles en U, calados de alivio,
 *   lockring rojo anodizado (#b80808, clearcoat 1.0), medallón central con logo de Punto Bici, cadena roller 3D
 *   escultórica negro pavonado/rojo anodizado envolviendo el cassette y esfera de Fibonacci 3D de bloques gruesos.
 * - Actos 1-4: Bloques fotográficos 3D sólidos (depth 0.16) en estudio grafito oscuro #171920 + bloque hero Acto 4.
 * - Actos 2-4: Gran ola horizontal continua de cadena roller en acero plateado/cromo brillante en 4 InstancedMesh.
 */
import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  Material,
  MeshBasicMaterial,
  MathUtils,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Path,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Quaternion,
  SRGBColorSpace,
  Scene,
  Shape,
  Texture,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { getDatos, onCambio } from './estado.ts'
import { urlFoto } from './img.ts'
import { ordenarFotos } from '../shared/galeria.ts'

export interface EstadoScroll3D {
  tSec: number
  pRueda: number
  entradaEscena: number
  darkMix: number
  redMix: number
  footRelease: number
  velScroll: number
  esMovil: boolean
}

export interface ControladorEscena3D {
  resize(vw: number, vh: number): void
  render(estado: EstadoScroll3D): void
  dispose(): void
}

interface ProductoVisual3D {
  id: string
  titulo: string
  precioTexto: string
  fotoUrl: string
}

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smoothstep = (e0: number, e1: number, x: number) => {
  const diff = e1 - e0
  const t = Math.abs(diff) < 0.0001 ? (x >= e1 ? 1 : 0) : clamp((x - e0) / diff)
  return t * t * (3 - 2 * t)
}
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3)

/**
 * Normaliza/genera UVs válidos en [0, 1] para geometrías extruidas o procedurales.
 * Indispensable para que MeshPhysicalMaterial.anisotropy genere reflejos direccionales limpios.
 */
function normalizarUVs(geo: BufferGeometry, modo: 'radial' | 'planar' = 'planar'): BufferGeometry {
  geo.computeBoundingBox()
  const bb = geo.boundingBox
  const pos = geo.getAttribute('position')
  if (!bb || !pos) return geo

  const sizeX = Math.max(1e-5, bb.max.x - bb.min.x)
  const sizeY = Math.max(1e-5, bb.max.y - bb.min.y)
  const maxR = Math.max(1e-5, Math.hypot(sizeX * 0.5, sizeY * 0.5))
  const uvs = new Float32Array(pos.count * 2)

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    if (modo === 'radial') {
      const ang = Math.atan2(y, x)
      const r = Math.hypot(x, y) / maxR
      uvs[i * 2] = (ang + Math.PI) / (Math.PI * 2)
      uvs[i * 2 + 1] = clamp(r, 0, 1)
    } else {
      uvs[i * 2] = (x - bb.min.x) / sizeX
      uvs[i * 2 + 1] = (y - bb.min.y) / sizeY
    }
  }

  geo.setAttribute('uv', new BufferAttribute(uvs, 2))
  return geo
}

/**
 * Construye una corona real de piñón cassette CNC de bicicleta:
 * - Valles semicirculares en U calibrados para asentar rodillos de cadena.
 * - Flancos convergentes y puntas finas achaflanadas (perfil real Shimano/SRAM CNC).
 * - Ventanas/calados radiales de alivio CNC en el spider.
 * - UVs radiales para cepillado concéntrico con anisotropy.
 */
function crearGeometriaCoronaCassette(
  teeth: number,
  outerR: number,
  innerBoreR: number,
  depth: number,
  spiderWindows: number,
  drillHoles: number,
): ExtrudeGeometry {
  const step = (Math.PI * 2) / teeth
  const toothHeight = Math.min(outerR * 0.145, ((Math.PI * outerR) / teeth) * 0.92)
  const rootR = outerR - toothHeight
  const pitchR = rootR + toothHeight * 0.42
  const shoulderR = rootR + toothHeight * 0.78

  const shape = new Shape()

  for (let i = 0; i < teeth; i++) {
    const aBase = i * step
    // Valle en U semicircular centrado en aBase (5 puntos suaves de concavidad)
    const u0 = aBase - step * 0.2
    const u1 = aBase - step * 0.12
    const u2 = aBase
    const u3 = aBase + step * 0.12
    const u4 = aBase + step * 0.2

    // Punta fina achaflanada centrada en aBase + step * 0.5
    const tShoulderL = aBase + step * 0.36
    const tTipL = aBase + step * 0.455
    const tTipR = aBase + step * 0.545
    const tShoulderR = aBase + step * 0.64

    const rU0 = rootR + toothHeight * 0.26
    const rU1 = rootR + toothHeight * 0.055
    const rU2 = rootR

    const p0x = Math.cos(u0) * rU0
    const p0y = Math.sin(u0) * rU0
    if (i === 0) shape.moveTo(p0x, p0y)
    else shape.lineTo(p0x, p0y)

    shape.lineTo(Math.cos(u1) * rU1, Math.sin(u1) * rU1)
    shape.lineTo(Math.cos(u2) * rU2, Math.sin(u2) * rU2)
    shape.lineTo(Math.cos(u3) * rU1, Math.sin(u3) * rU1)
    shape.lineTo(Math.cos(u4) * rU0, Math.sin(u4) * rU0)

    // Subida de flanco -> hombro -> cresta fina achaflanada -> bajada
    shape.lineTo(Math.cos(aBase + step * 0.27) * pitchR, Math.sin(aBase + step * 0.27) * pitchR)
    shape.lineTo(Math.cos(tShoulderL) * shoulderR, Math.sin(tShoulderL) * shoulderR)
    shape.lineTo(Math.cos(tTipL) * outerR, Math.sin(tTipL) * outerR)
    shape.lineTo(Math.cos(tTipR) * outerR, Math.sin(tTipR) * outerR)
    shape.lineTo(Math.cos(tShoulderR) * shoulderR, Math.sin(tShoulderR) * shoulderR)
    shape.lineTo(Math.cos(aBase + step * 0.73) * pitchR, Math.sin(aBase + step * 0.73) * pitchR)
  }
  shape.closePath()

  // Agujero central para el núcleo/freehub
  const bore = new Path()
  bore.absarc(0, 0, innerBoreR, 0, Math.PI * 2, true)
  shape.holes.push(bore)

  // Ventanas radiales CNC esculpidas tipo spider
  const rWinIn = innerBoreR + (rootR - innerBoreR) * 0.24
  const rWinOut = innerBoreR + (rootR - innerBoreR) * 0.74
  if (spiderWindows > 0 && rWinOut - rWinIn > outerR * 0.14) {
    const winStep = (Math.PI * 2) / spiderWindows
    const halfSpanIn = winStep * 0.24
    const halfSpanOut = winStep * 0.31
    for (let i = 0; i < spiderWindows; i++) {
      const mid = i * winStep + winStep * 0.5
      const win = new Path()
      const aIn0 = mid - halfSpanIn
      const aIn1 = mid + halfSpanIn
      const aOut0 = mid - halfSpanOut
      const aOut1 = mid + halfSpanOut

      const segs = 6
      win.moveTo(Math.cos(aOut1) * rWinOut, Math.sin(aOut1) * rWinOut)
      for (let s = 1; s <= segs; s++) {
        const a = lerp(aOut1, aOut0, s / segs)
        win.lineTo(Math.cos(a) * rWinOut, Math.sin(a) * rWinOut)
      }
      win.lineTo(Math.cos(aIn0) * rWinIn, Math.sin(aIn0) * rWinIn)
      for (let s = 1; s <= segs; s++) {
        const a = lerp(aIn0, aIn1, s / segs)
        win.lineTo(Math.cos(a) * rWinIn, Math.sin(a) * rWinIn)
      }
      win.closePath()
      shape.holes.push(win)
    }
  }

  // Perforaciones circulares CNC adicionales de alivio
  if (drillHoles > 0) {
    const rDrillDist = innerBoreR + (rootR - innerBoreR) * 0.52
    const rDrill = Math.min((rootR - innerBoreR) * 0.18, outerR * 0.055)
    if (rDrill > 0.015) {
      const dStep = (Math.PI * 2) / drillHoles
      for (let i = 0; i < drillHoles; i++) {
        const a = i * dStep
        const h = new Path()
        h.absarc(Math.cos(a) * rDrillDist, Math.sin(a) * rDrillDist, rDrill, 0, Math.PI * 2, true)
        shape.holes.push(h)
      }
    }
  }

  const geo = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.28,
    bevelSize: Math.min(depth * 0.22, toothHeight * 0.12),
    bevelSegments: 3,
    curveSegments: 16,
  })
  geo.center()
  return normalizarUVs(geo, 'radial') as ExtrudeGeometry
}

/**
 * Construye la tuerca lockring roja anodizada CNC con muescas estriadas reales para llave de piñón.
 */
function crearGeometriaLockring(outerR: number, innerR: number, depth: number): ExtrudeGeometry {
  const shape = new Shape()
  const outerKnurls = 24
  for (let i = 0; i < outerKnurls; i++) {
    const step = (Math.PI * 2) / outerKnurls
    const a0 = i * step
    const a1 = a0 + step * 0.35
    const a2 = a0 + step * 0.65
    const rHigh = outerR
    const rLow = outerR * 0.965
    if (i === 0) shape.moveTo(Math.cos(a0) * rHigh, Math.sin(a0) * rHigh)
    else shape.lineTo(Math.cos(a0) * rHigh, Math.sin(a0) * rHigh)
    shape.lineTo(Math.cos(a1) * rHigh, Math.sin(a1) * rHigh)
    shape.lineTo(Math.cos(a2) * rLow, Math.sin(a2) * rLow)
  }
  shape.closePath()

  // Estrías internas de 12 dientes (tipo llave Shimano HG)
  const hole = new Path()
  const splines = 12
  for (let i = splines; i >= 0; i--) {
    const step = (Math.PI * 2) / splines
    const a0 = i * step
    const a1 = a0 - step * 0.28
    const a2 = a0 - step * 0.5
    const a3 = a0 - step * 0.78
    const rIn = innerR * 0.92
    const rOut = innerR
    if (i === splines) {
      hole.moveTo(Math.cos(a0) * rOut, Math.sin(a0) * rOut)
    } else {
      hole.lineTo(Math.cos(a0) * rOut, Math.sin(a0) * rOut)
    }
    if (i > 0) {
      hole.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut)
      hole.lineTo(Math.cos(a2) * rIn, Math.sin(a2) * rIn)
      hole.lineTo(Math.cos(a3) * rIn, Math.sin(a3) * rIn)
    }
  }
  hole.closePath()
  shape.holes.push(hole)

  const geo = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.24,
    bevelSize: outerR * 0.032,
    bevelSegments: 3,
    curveSegments: 16,
  })
  geo.center()
  return normalizarUVs(geo, 'radial') as ExtrudeGeometry
}

/**
 * Construye una placa real de cadena de bicicleta en forma de 8 (cintura cóncava + lóbulos circulares + agujeros de perno).
 * Eje largo en +X (de -pitch/2 a +pitch/2), plano de placa en XY, espesor en Z.
 * Incluye UVs explícitos para MeshPhysicalMaterial.anisotropy.
 */
function crearGeometriaPlacaCadena(
  pitch: number,
  lobeR: number,
  waistHalfH: number,
  thickness: number,
  pinHoleR: number,
): ExtrudeGeometry {
  const halfP = pitch * 0.5
  const shape = new Shape()

  const ang = 0.72
  const xR = halfP - Math.cos(ang) * lobeR
  const yR = Math.sin(ang) * lobeR

  shape.moveTo(xR, yR)
  shape.quadraticCurveTo(0, waistHalfH, -xR, yR)

  const leftStart = ang
  const leftEnd = Math.PI * 2 - ang
  const lobeSegs = 14
  for (let i = 1; i <= lobeSegs; i++) {
    const a = lerp(leftStart, leftEnd, i / lobeSegs)
    shape.lineTo(-halfP + Math.cos(a) * lobeR, Math.sin(a) * lobeR)
  }

  shape.quadraticCurveTo(0, -waistHalfH, xR, -yR)

  const rightStart = -(Math.PI - ang)
  const rightEnd = Math.PI - ang
  for (let i = 1; i <= lobeSegs; i++) {
    const a = lerp(rightStart, rightEnd, i / lobeSegs)
    shape.lineTo(halfP + Math.cos(a) * lobeR, Math.sin(a) * lobeR)
  }
  shape.closePath()

  const hLeft = new Path()
  hLeft.absarc(-halfP, 0, pinHoleR, 0, Math.PI * 2, true)
  shape.holes.push(hLeft)

  const hRight = new Path()
  hRight.absarc(halfP, 0, pinHoleR, 0, Math.PI * 2, true)
  shape.holes.push(hRight)

  const geo = new ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.28,
    bevelSize: lobeR * 0.09,
    bevelSegments: 2,
    curveSegments: 12,
  })
  geo.center()
  return normalizarUVs(geo, 'planar') as ExtrudeGeometry
}

/**
 * Construye un perno remachado cromado con extremos achaflanados (eje en Z).
 */
function crearGeometriaPernoRemachado(radius: number, length: number): BufferGeometry {
  const halfL = length * 0.5
  const chamfer = Math.min(radius * 0.45, length * 0.14)
  const headR = radius * 1.14
  const pts = [
    new Vector2(0.0001, -halfL),
    new Vector2(radius * 0.72, -halfL),
    new Vector2(headR, -halfL + chamfer),
    new Vector2(radius, -halfL + chamfer * 1.9),
    new Vector2(radius, halfL - chamfer * 1.9),
    new Vector2(headR, halfL - chamfer),
    new Vector2(radius * 0.72, halfL),
    new Vector2(0.0001, halfL),
  ]
  const geo = new LatheGeometry(pts, 14)
  geo.rotateX(Math.PI * 0.5)
  return geo
}

/**
 * Construye un respaldo metálico rectangular con esquinas redondeadas y biselado para las tarjetas 3D.
 */
function crearGeometriaBackingTarjeta(w: number, h: number, r: number, depth: number): ExtrudeGeometry {
  const hw = w * 0.5
  const hh = h * 0.5
  const s = new Shape()
  s.moveTo(-hw + r, -hh)
  s.lineTo(hw - r, -hh)
  s.quadraticCurveTo(hw, -hh, hw, -hh + r)
  s.lineTo(hw, hh - r)
  s.quadraticCurveTo(hw, hh, hw - r, hh)
  s.lineTo(-hw + r, hh)
  s.quadraticCurveTo(-hw, hh, -hw, hh - r)
  s.lineTo(-hw, -hh + r)
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh)
  s.closePath()

  const bevelThickness = Math.min(depth * 0.22, 0.028)
  const geo = new ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize: Math.min(r * 0.22, 0.024),
    bevelSegments: 2,
    curveSegments: 8,
  })
  geo.center()
  return normalizarUVs(geo, 'planar') as ExtrudeGeometry
}

/**
 * Crea la textura base de alta definición (512x512, SRGBColorSpace) del medallón central Punto Bici.
 */
function dibujarMedallonLogo(canvas: HTMLCanvasElement, imgLogo?: HTMLImageElement | null) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const W = canvas.width
  const H = canvas.height
  const cx = W * 0.5
  const cy = H * 0.5

  const bg = ctx.createRadialGradient(cx, cy * 0.85, W * 0.04, cx, cy, W * 0.5)
  bg.addColorStop(0, '#22262e')
  bg.addColorStop(0.75, '#111318')
  bg.addColorStop(1, '#08090c')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = '#b80808'
  ctx.lineWidth = W * 0.032
  ctx.beginPath()
  ctx.arc(cx, cy, W * 0.44, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(230,234,242,0.45)'
  ctx.lineWidth = W * 0.008
  ctx.beginPath()
  ctx.arc(cx, cy, W * 0.39, 0, Math.PI * 2)
  ctx.stroke()

  if (imgLogo && imgLogo.naturalWidth > 0 && imgLogo.naturalHeight > 0) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, W * 0.37, 0, Math.PI * 2)
    ctx.clip()
    const maxBox = W * 0.64
    const ratio = Math.min(maxBox / imgLogo.naturalWidth, maxBox / imgLogo.naturalHeight)
    const dw = imgLogo.naturalWidth * ratio
    const dh = imgLogo.naturalHeight * ratio
    ctx.drawImage(imgLogo, cx - dw * 0.5, cy - dh * 0.5, dw, dh)
    ctx.restore()
    return
  }

  ctx.save()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  ctx.strokeStyle = '#d00a0a'
  ctx.lineWidth = W * 0.022
  ctx.beginPath()
  ctx.arc(cx, cy - H * 0.17, W * 0.085, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = '#e6eaf2'
  ctx.beginPath()
  ctx.arc(cx, cy - H * 0.17, W * 0.024, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#f5f7fa'
  ctx.font = 'italic 800 84px "Barlow Semi Condensed", Inter, system-ui, sans-serif'
  ctx.fillText('PUNTO', cx, cy + H * 0.03)

  ctx.fillStyle = '#d00a0a'
  ctx.font = 'italic 800 90px "Barlow Semi Condensed", Inter, system-ui, sans-serif'
  ctx.fillText('BICI', cx, cy + H * 0.21)

  ctx.fillStyle = 'rgba(230,234,242,0.65)'
  ctx.font = '700 22px Inter, system-ui, sans-serif'
  ctx.fillText('MAR DEL PLATA', cx, cy + H * 0.34)
  ctx.restore()
}

/**
 * Envuelve texto en un máximo de 2 líneas dentro de un ancho dado.
 */
function envolverTexto2Lineas(ctx: CanvasRenderingContext2D, texto: string, maxW: number): string[] {
  const words = texto.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ['Punto Bici']
  const lines: string[] = []
  let cur = words[0]
  for (let i = 1; i < words.length; i++) {
    const test = cur + ' ' + words[i]
    if (ctx.measureText(test).width <= maxW) {
      cur = test
    } else if (lines.length === 0) {
      lines.push(cur)
      cur = words[i]
    } else {
      cur = test
    }
  }
  if (lines.length < 2) lines.push(cur)
  const lastIdx = lines.length - 1
  let last = lines[lastIdx]
  while (last.length > 4 && ctx.measureText(last).width > maxW) {
    last = last.slice(0, -2) + '…'
  }
  lines[lastIdx] = last
  return lines
}

/**
 * Dibuja una tarjeta vertical premium para la esfera de Fibonacci (384x480):
 * foto de producto a todo color sobre fondo claro neutro + banda inferior oscura #0d0f14
 * con el título real en blanco bold grande (hasta 2 líneas) y precio discreto.
 */
function dibujarFondoEstudioGrafito(ctx: CanvasRenderingContext2D, W: number, photoH: number) {
  ctx.fillStyle = '#171920'
  ctx.fillRect(0, 0, W, photoH)
  const rad = ctx.createRadialGradient(
    W * 0.5,
    photoH * 0.46,
    W * 0.08,
    W * 0.5,
    photoH * 0.5,
    Math.max(W, photoH) * 0.72,
  )
  rad.addColorStop(0, '#242834')
  rad.addColorStop(0.58, '#171920')
  rad.addColorStop(1, '#111319')
  ctx.fillStyle = rad
  ctx.fillRect(0, 0, W, photoH)
}

function dibujarTileEsfera(
  canvas: HTMLCanvasElement,
  prod: ProductoVisual3D,
  img?: HTMLImageElement | null,
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const W = canvas.width
  const H = canvas.height
  const bandaH = Math.round(H * 0.27)
  const photoH = H - bandaH

  // Estudio oscuro grafito #171920 con viñeta radial: evita fotos lavadas/quemadas
  dibujarFondoEstudioGrafito(ctx, W, photoH)

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const pad = Math.round(W * 0.055)
    const boxW = W - pad * 2
    const boxH = photoH - pad * 2
    // "contain": el producto completo con contraste firme y sin recortes
    const scale = Math.min(boxW / img.naturalWidth, boxH / img.naturalHeight)
    const dw = img.naturalWidth * scale
    const dh = img.naturalHeight * scale
    ctx.save()
    ctx.beginPath()
    ctx.rect(pad * 0.5, pad * 0.5, W - pad, photoH - pad)
    ctx.clip()
    ctx.filter = 'contrast(1.08) saturate(1.08)'
    ctx.drawImage(img, (W - dw) * 0.5, pad + (boxH - dh) * 0.5, dw, dh)
    ctx.filter = 'none'
    // Viñeta perimetral sutil para integrar bordes claros al estudio grafito
    const edgeVig = ctx.createRadialGradient(
      W * 0.5,
      photoH * 0.5,
      Math.min(W, photoH) * 0.28,
      W * 0.5,
      photoH * 0.5,
      Math.max(W, photoH) * 0.68,
    )
    edgeVig.addColorStop(0, 'rgba(17, 19, 25, 0)')
    edgeVig.addColorStop(1, 'rgba(17, 19, 25, 0.34)')
    ctx.fillStyle = edgeVig
    ctx.fillRect(0, 0, W, photoH)
    ctx.restore()
  } else {
    ctx.fillStyle = '#20242f'
    ctx.beginPath()
    ctx.arc(W * 0.5, photoH * 0.5, W * 0.22, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#b80808'
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.arc(W * 0.5, photoH * 0.5, W * 0.14, 0, Math.PI * 2)
    ctx.stroke()
  }

  // Acento rojo anodizado fino separando foto y placa de título
  ctx.fillStyle = '#b80808'
  ctx.fillRect(0, photoH - 5, W, 5)

  // Banda inferior oscura de alto contraste
  ctx.fillStyle = '#0d0f14'
  ctx.fillRect(0, photoH, W, bandaH)

  const precio = prod.precioTexto && prod.precioTexto !== 'PUNTO BICI' ? prod.precioTexto : ''
  const padX = 18
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'

  ctx.fillStyle = '#ffffff'
  ctx.font = '800 40px "Barlow Semi Condensed", Inter, system-ui, sans-serif'
  const lines = envolverTexto2Lineas(ctx, prod.titulo, W - padX * 2)
  const dosLineas = lines.length > 1
  if (dosLineas) {
    ctx.fillText(lines[0], padX, photoH + 44)
    ctx.fillText(lines[1], padX, photoH + 86)
  } else {
    ctx.fillText(lines[0], padX, photoH + (precio ? 52 : 76))
  }

  // Precio solo si entra limpio debajo de un título de una línea (nunca achica el título)
  if (precio && !dosLineas) {
    ctx.fillStyle = '#ff4a4a'
    ctx.font = '700 24px Inter, system-ui, sans-serif'
    ctx.fillText(precio, padX, H - 12)
  }

  // Marco interior fino de estudio
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
  ctx.lineWidth = 3
  ctx.strokeRect(2, 2, W - 4, H - 4)
}

/**
 * Dibuja una tarjeta/bloque fotográfico 3D de alta definición (512x640) en estudio grafito #171920.
 */
function dibujarTarjetaProducto(
  canvas: HTMLCanvasElement,
  prod: ProductoVisual3D,
  img?: HTMLImageElement | null,
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const W = canvas.width
  const H = canvas.height
  const photoH = Math.round(H * 0.72)

  dibujarFondoEstudioGrafito(ctx, W, photoH)

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const pad = Math.round(W * 0.05)
    const boxW = W - pad * 2
    const boxH = photoH - pad * 2
    const scale = Math.min(boxW / img.naturalWidth, boxH / img.naturalHeight)
    const dw = img.naturalWidth * scale
    const dh = img.naturalHeight * scale
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, W, photoH)
    ctx.clip()
    ctx.filter = 'contrast(1.08) saturate(1.08)'
    ctx.drawImage(img, (W - dw) * 0.5, pad + (boxH - dh) * 0.5, dw, dh)
    ctx.filter = 'none'
    const edgeVig = ctx.createRadialGradient(
      W * 0.5,
      photoH * 0.5,
      Math.min(W, photoH) * 0.3,
      W * 0.5,
      photoH * 0.5,
      Math.max(W, photoH) * 0.7,
    )
    edgeVig.addColorStop(0, 'rgba(17, 19, 25, 0)')
    edgeVig.addColorStop(1, 'rgba(17, 19, 25, 0.32)')
    ctx.fillStyle = edgeVig
    ctx.fillRect(0, 0, W, photoH)
    ctx.restore()
  } else {
    ctx.fillStyle = '#20242f'
    ctx.beginPath()
    ctx.arc(W * 0.5, photoH * 0.5, W * 0.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(184,8,8,0.7)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(W * 0.5, photoH * 0.5, W * 0.14, 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.fillStyle = '#b80808'
  ctx.fillRect(0, photoH, W, 6)

  const plateGrad = ctx.createLinearGradient(0, photoH + 6, 0, H)
  plateGrad.addColorStop(0, '#14171f')
  plateGrad.addColorStop(1, '#0b0d12')
  ctx.fillStyle = plateGrad
  ctx.fillRect(0, photoH + 6, W, H - photoH - 6)

  ctx.fillStyle = '#ff4a4a'
  ctx.font = '800 22px Inter, system-ui, sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(prod.precioTexto || 'PUNTO BICI · CATÁLOGO', 28, photoH + 22)

  ctx.fillStyle = '#ffffff'
  ctx.font = '800 32px "Barlow Semi Condensed", Inter, system-ui, sans-serif'
  const lines = envolverTexto2Lineas(ctx, prod.titulo, W - 56)
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 28, photoH + 56 + idx * 38)
  })

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'
  ctx.lineWidth = 4
  ctx.strokeRect(2, 2, W - 4, H - 4)
}

function formatearPrecioCorto(precio: number): string {
  if (!Number.isFinite(precio) || precio <= 0) return 'PUNTO BICI'
  const entero = Math.round(precio)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return '$' + entero
}

/**
 * Extrae productos reales de Punto Bici desde el catálogo en memoria (estado.ts) y/o el DOM.
 */
function obtenerProductosReales(): ProductoVisual3D[] {
  const resultado: ProductoVisual3D[] = []
  const vistos = new Set<string>()

  const d = getDatos()
  if (d && Array.isArray(d.productos) && d.productos.length > 0) {
    const cloud = d.config?.cloudinary?.cloudName ?? ''
    const ordenados = [...d.productos]
      .filter((p) => p.visible !== false && Array.isArray(p.fotos) && p.fotos.length > 0)
      .sort((a, b) => (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0))

    for (const p of ordenados) {
      const fotos = ordenarFotos(p.fotos)
      const fotoUrl = urlFoto(fotos[0], cloud, 'mini')
      if (!fotoUrl || vistos.has(fotoUrl)) continue
      vistos.add(fotoUrl)
      resultado.push({
        id: p.id,
        titulo: p.nombre || 'Repuesto Punto Bici',
        precioTexto: formatearPrecioCorto(p.precio),
        fotoUrl,
      })
      if (resultado.length >= 30) break
    }
  }

  if (resultado.length < 6 && typeof document !== 'undefined') {
    const imgs = document.querySelectorAll<HTMLImageElement>(
      'main img, .tarjeta img, .card img, .galeria-h img, [data-producto] img',
    )
    imgs.forEach((img, idx) => {
      if (resultado.length >= 30) return
      const src = img.currentSrc || img.getAttribute('src') || ''
      if (!src || src.includes('logo') || src.includes('favicon') || vistos.has(src)) return
      const card = img.closest('article, a, .tarjeta, .card, li')
      const tituloEl = card?.querySelector('h2, h3, h4, .nombre, .titulo, strong')
      const titulo = (tituloEl?.textContent || img.alt || 'Punto Bici').trim()
      if (!titulo) return
      vistos.add(src)
      resultado.push({
        id: 'dom-' + idx,
        titulo,
        precioTexto: 'PUNTO BICI',
        fotoUrl: src,
      })
    })
  }

  return resultado
}

/**
 * Busca la URL real del logo de Punto Bici en el catálogo o en el DOM.
 */
function obtenerUrlLogo(): string {
  const d = getDatos()
  if (d) {
    const dz = d.config?.diseno
    const logoRef =
      dz?.logoModo === 'texto'
        ? undefined
        : dz?.logoModo === 'imagen' && dz.logo
          ? dz.logo
          : d.config?.logo
    const cloud = d.config?.cloudinary?.cloudName ?? ''
    const u = urlFoto(logoRef ?? undefined, cloud, 'mini')
    if (u) return u
  }
  if (typeof document !== 'undefined') {
    const domLogo = document.querySelector<HTMLImageElement>('img.logo-img, .logo img')
    const src = domLogo?.currentSrc || domLogo?.getAttribute('src') || ''
    if (src) return src
  }
  return '/icon-192.png'
}

interface SlotTileEsfera {
  canvas: HTMLCanvasElement
  texture: CanvasTexture
  material: MeshBasicMaterial
  group: Group
  baseDir: Vector3
  phase: number
}

interface SlotTarjeta3D {
  canvas: HTMLCanvasElement
  texture: CanvasTexture
  material: MeshBasicMaterial
  group: Group
  index: number
}

const FALLBACK_PRODUCTOS: ProductoVisual3D[] = [
  { id: 'fb-1', titulo: 'Transmisión & Piñones CNC', precioTexto: 'PUNTO BICI', fotoUrl: '' },
  { id: 'fb-2', titulo: 'Cadenas & Platos MTB', precioTexto: 'PUNTO BICI', fotoUrl: '' },
  { id: 'fb-3', titulo: 'Frenos Hidráulicos', precioTexto: 'PUNTO BICI', fotoUrl: '' },
  { id: 'fb-4', titulo: 'Cubiertas & Cámaras', precioTexto: 'PUNTO BICI', fotoUrl: '' },
  { id: 'fb-5', titulo: 'Accesorios & Luces LED', precioTexto: 'PUNTO BICI', fotoUrl: '' },
  { id: 'fb-6', titulo: 'Service Completo Taller', precioTexto: 'PUNTO BICI', fotoUrl: '' },
]

export function crearEscena3D(canvas: HTMLCanvasElement): ControladorEscena3D | null {
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
  } catch {
    return null
  }

  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.04
  renderer.outputColorSpace = SRGBColorSpace
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth <= 768 ? 1.5 : 2))

  const scene = new Scene()

  // Entorno metálico de estudio PBR (reflejos reales de softboxes)
  const pmrem = new PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()
  const roomEnv = new RoomEnvironment()
  const envRT = pmrem.fromScene(roomEnv, 0.035)
  scene.environment = envRT.texture
  roomEnv.dispose()
  pmrem.dispose()

  const CAMERA_Z = 10.5
  const camera = new PerspectiveCamera(40, 1, 0.1, 100)
  camera.position.set(0, 0, CAMERA_Z)

  // ── Iluminación de estudio (preservada para Director Cine) ──
  // Key 3/4 alta: esculpe biseles CNC y curvatura sin aplanar el frente
  const keyLight = new DirectionalLight(0xf5f8ff, 2.4)
  keyLight.position.set(6, 8, 5)
  scene.add(keyLight)

  // Rim trasera opuesta: recorta siluetas en metal oscuro y tarjetas 3D; vira a carmesí en Zona Roja
  const rimLight = new DirectionalLight(0xd8e6ff, 2.1)
  rimLight.position.set(-6, 4, -5)
  scene.add(rimLight)
  const rimColorFrio = new Color(0xd8e6ff)
  const rimColorCarmesi = new Color(0xff2424)

  // Fill suave para conservar drama y profundidad de biseles
  const fillLight = new DirectionalLight(0x9aa4b2, 0.4)
  fillLight.position.set(0, -6, 4)
  scene.add(fillLight)

  // Luz roja dinámica que baña los biseles metálicos con reflejos carmesí en Zona Roja
  const redPointLight = new PointLight(0xd00a0a, 0.8, 26, 1.4)
  redPointLight.position.set(2.5, -2.0, 5.2)
  scene.add(redPointLight)

  const redRimLight = new PointLight(0xff1e1e, 0.0, 22, 1.5)
  redRimLight.position.set(-4.0, 2.6, 3.8)
  scene.add(redRimLight)

  // Registro centralizado para dispose() exhaustivo
  const geometries: BufferGeometry[] = []
  const materials: Material[] = []
  const textures: Texture[] = []
  const trackGeo = <T extends BufferGeometry>(g: T): T => {
    geometries.push(g)
    return g
  }
  const trackMat = <T extends Material>(m: T): T => {
    materials.push(m)
    return m
  }
  const trackTex = <T extends Texture>(t: T): T => {
    textures.push(t)
    return t
  }

  // ── Materiales PBR físicos (MeshPhysicalMaterial) ──
  const matGunmetal = trackMat(
    new MeshPhysicalMaterial({
      color: 0x16191f,
      metalness: 0.9,
      roughness: 0.27,
      anisotropy: 0.85,
      envMapIntensity: 1.2,
    }),
  )
  const matBrushedSteel = trackMat(
    new MeshPhysicalMaterial({
      color: 0x9aa3b2,
      metalness: 0.95,
      roughness: 0.18,
      anisotropy: 0.9,
      envMapIntensity: 1.6,
    }),
  )
  const matChrome = trackMat(
    new MeshPhysicalMaterial({
      color: 0xe6eaf2,
      metalness: 0.98,
      roughness: 0.08,
      envMapIntensity: 1.85,
    }),
  )
  const matRedAnodized = trackMat(
    new MeshPhysicalMaterial({
      color: 0xb80808,
      metalness: 0.58,
      roughness: 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      specularColor: new Color(0xffd6d6),
      envMapIntensity: 1.35,
    }),
  )
  // Cadena escultórica Acto 1: placas exteriores negro pavonado + placas internas rojo anodizado (#b80808)
  const matAct1ChainOuter = trackMat(
    new MeshPhysicalMaterial({
      color: 0x161920,
      metalness: 0.92,
      roughness: 0.2,
      anisotropy: 0.85,
      clearcoat: 0.45,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.55,
    }),
  )
  const matAct1ChainInner = trackMat(
    new MeshPhysicalMaterial({
      color: 0xb80808,
      metalness: 0.6,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      specularColor: new Color(0xffd6d6),
      envMapIntensity: 1.45,
    }),
  )
  const matAct1ChainHardware = trackMat(
    new MeshPhysicalMaterial({
      color: 0xc8d0de,
      metalness: 0.97,
      roughness: 0.1,
      anisotropy: 0.8,
      envMapIntensity: 1.9,
    }),
  )
  // Cadena principal Actos 2–4: acero plateado/cromo brillante para la gran ola horizontal continua
  const matChainSilverOuter = trackMat(
    new MeshPhysicalMaterial({
      color: 0xdce1ea,
      metalness: 0.96,
      roughness: 0.14,
      anisotropy: 0.85,
      envMapIntensity: 1.9,
    }),
  )
  const matChainSilverInner = trackMat(
    new MeshPhysicalMaterial({
      color: 0xc2cad8,
      metalness: 0.95,
      roughness: 0.18,
      anisotropy: 0.85,
      envMapIntensity: 1.75,
    }),
  )
  // Cromo brillante de rodillos y pernos de cadena (no altera el cromo del cassette)
  const matChainChrome = trackMat(
    new MeshPhysicalMaterial({
      color: 0xeef2f8,
      metalness: 0.98,
      roughness: 0.06,
      envMapIntensity: 2.1,
    }),
  )
  const matDarkBore = trackMat(
    new MeshStandardMaterial({
      color: 0x101216,
      metalness: 0.82,
      roughness: 0.36,
      envMapIntensity: 0.9,
    }),
  )

  // ── ACTO 1: Piñón Cassette REAL de bicicleta (3 coronas escalonadas CNC + lockring rojo + logo) ──
  const wheelGroup = new Group()
  scene.add(wheelGroup)

  const wheelRadius = 1.42

  // Corona trasera 24T (gunmetal pavonado CNC con 8 ventanas spider + 8 aligeramientos)
  const corona24Geo = trackGeo(
    crearGeometriaCoronaCassette(24, wheelRadius * 1.06, wheelRadius * 0.34, 0.095, 8, 8),
  )
  const corona24Mesh = new Mesh(corona24Geo, matGunmetal)
  corona24Mesh.position.z = -0.19
  wheelGroup.add(corona24Mesh)

  // Separador metálico entre 24T y 18T
  const spacerRearGeo = trackGeo(
    new CylinderGeometry(wheelRadius * 0.45, wheelRadius * 0.47, 0.085, 36),
  )
  spacerRearGeo.rotateX(Math.PI * 0.5)
  const spacerRearMesh = new Mesh(spacerRearGeo, matChrome)
  spacerRearMesh.position.z = -0.095
  wheelGroup.add(spacerRearMesh)

  // Corona intermedia 18T (acero cepillado CNC con 6 ventanas spider)
  const corona18Geo = trackGeo(
    crearGeometriaCoronaCassette(18, wheelRadius * 0.82, wheelRadius * 0.34, 0.09, 6, 0),
  )
  const corona18Mesh = new Mesh(corona18Geo, matBrushedSteel)
  corona18Mesh.position.z = 0.0
  corona18Mesh.rotation.z = Math.PI / 18
  wheelGroup.add(corona18Mesh)

  // Separador metálico entre 18T y 14T
  const spacerFrontGeo = trackGeo(
    new CylinderGeometry(wheelRadius * 0.4, wheelRadius * 0.42, 0.08, 36),
  )
  spacerFrontGeo.rotateX(Math.PI * 0.5)
  const spacerFrontMesh = new Mesh(spacerFrontGeo, matBrushedSteel)
  spacerFrontMesh.position.z = 0.09
  wheelGroup.add(spacerFrontMesh)

  // Corona delantera 14T (gunmetal pavonado CNC con 6 perforaciones de alivio)
  const corona14Geo = trackGeo(
    crearGeometriaCoronaCassette(14, wheelRadius * 0.6, wheelRadius * 0.33, 0.085, 0, 6),
  )
  const corona14Mesh = new Mesh(corona14Geo, matGunmetal)
  corona14Mesh.position.z = 0.18
  corona14Mesh.rotation.z = Math.PI / 14
  wheelGroup.add(corona14Mesh)

  // Núcleo freehub interno oscuro pasante
  const boreGeo = trackGeo(
    new CylinderGeometry(wheelRadius * 0.32, wheelRadius * 0.33, 0.56, 32),
  )
  boreGeo.rotateX(Math.PI * 0.5)
  const boreMesh = new Mesh(boreGeo, matDarkBore)
  boreMesh.position.z = 0.02
  wheelGroup.add(boreMesh)

  // Aro biselado cromado enmarcando el lockring
  const ringGeo = trackGeo(new TorusGeometry(wheelRadius * 0.385, wheelRadius * 0.024, 14, 48))
  const ringMesh = new Mesh(ringGeo, matChrome)
  ringMesh.position.z = 0.265
  wheelGroup.add(ringMesh)

  // Tuerca Lockring roja anodizada (#b80808, clearcoat: 1.0) con estrías CNC reales
  const lockringGeo = trackGeo(
    crearGeometriaLockring(wheelRadius * 0.37, wheelRadius * 0.24, 0.085),
  )
  const lockringMesh = new Mesh(lockringGeo, matRedAnodized)
  lockringMesh.position.z = 0.3
  wheelGroup.add(lockringMesh)

  // 6 micro-bulones cromados mecanizados en el collar del lockring
  const boltGeo = trackGeo(
    new CylinderGeometry(wheelRadius * 0.022, wheelRadius * 0.022, 0.06, 6),
  )
  boltGeo.rotateX(Math.PI * 0.5)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const bolt = new Mesh(boltGeo, matChrome)
    bolt.position.set(Math.cos(a) * wheelRadius * 0.315, Math.sin(a) * wheelRadius * 0.315, 0.33)
    wheelGroup.add(bolt)
  }

  // Medallón central con Logo de Punto Bici (SRGBColorSpace + carga dinámica del logo real)
  const logoCanvas = document.createElement('canvas')
  logoCanvas.width = 512
  logoCanvas.height = 512
  dibujarMedallonLogo(logoCanvas, null)
  const logoTex = trackTex(new CanvasTexture(logoCanvas))
  logoTex.colorSpace = SRGBColorSpace
  logoTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())

  const matLogoMedallion = trackMat(
    new MeshPhysicalMaterial({
      map: logoTex,
      metalness: 0.22,
      roughness: 0.22,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.1,
    }),
  )
  const medallionGeo = trackGeo(new CircleGeometry(wheelRadius * 0.245, 48))
  const medallionMesh = new Mesh(medallionGeo, matLogoMedallion)
  medallionMesh.position.z = 0.352
  wheelGroup.add(medallionMesh)

  const medallionRimGeo = trackGeo(
    new TorusGeometry(wheelRadius * 0.248, wheelRadius * 0.015, 12, 40),
  )
  const medallionRimMesh = new Mesh(medallionRimGeo, matChrome)
  medallionRimMesh.position.z = 0.354
  wheelGroup.add(medallionRimMesh)

  // ── ENTREGABLE 2A: Esfera 3D de Fibonacci con bloques 3D sólidos (depth 0.16) ──
  const sphereGroup = new Group()
  scene.add(sphereGroup)

  // Capacidad 28 nodos: cáscara esférica densa con todos los productos reales (cicla limpio si hay menos)
  const SPHERE_COUNT = 28
  const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))
  const tileW = 1.0
  const tileH = 1.25
  const tileDepth = 0.16
  // Bloque 3D sólido gunmetal oscuro biselado (depth 0.16, espesor total ~0.216 con biseles)
  const tileFrameGeo = trackGeo(
    crearGeometriaBackingTarjeta(tileW + 0.07, tileH + 0.07, 0.07, tileDepth),
  )
  // Anillo/canto perimetral rojo anodizado (clearcoat 1.0) visible por los 4 laterales al girar
  const tileTrimGeo = trackGeo(
    crearGeometriaBackingTarjeta(tileW + 0.13, tileH + 0.13, 0.085, 0.065),
  )
  const tilePhotoGeo = trackGeo(new PlaneGeometry(tileW * 0.95, tileH * 0.95))
  const tileSlots: SlotTileEsfera[] = []
  const maxAniso = renderer.capabilities.getMaxAnisotropy()

  for (let i = 0; i < SPHERE_COUNT; i++) {
    const y = 1 - (i / (SPHERE_COUNT - 1)) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = GOLDEN_ANGLE * i
    const baseDir = new Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).normalize()

    const tileCanvas = document.createElement('canvas')
    tileCanvas.width = 384
    tileCanvas.height = 480
    const fbProd = FALLBACK_PRODUCTOS[i % FALLBACK_PRODUCTOS.length]
    dibujarTileEsfera(tileCanvas, fbProd, null)

    const tex = trackTex(new CanvasTexture(tileCanvas))
    tex.colorSpace = SRGBColorSpace
    tex.anisotropy = maxAniso

    // Sin iluminación ni tone mapping: estudio grafito #171920 y producto nítidos desde cualquier ángulo
    const photoMat = trackMat(
      new MeshBasicMaterial({
        map: tex,
        toneMapped: false,
      }),
    )

    const g = new Group()
    const trimMesh = new Mesh(tileTrimGeo, matRedAnodized)
    const frameMesh = new Mesh(tileFrameGeo, matGunmetal)
    const frontMesh = new Mesh(tilePhotoGeo, photoMat)
    frontMesh.position.z = tileDepth * 0.5 + 0.03
    const backMesh = new Mesh(tilePhotoGeo, photoMat)
    backMesh.position.z = -(tileDepth * 0.5 + 0.03)
    backMesh.rotation.y = Math.PI

    g.add(trimMesh, frameMesh, frontMesh, backMesh)
    sphereGroup.add(g)

    tileSlots.push({
      canvas: tileCanvas,
      texture: tex,
      material: photoMat,
      group: g,
      baseDir,
      phase: i * 0.47,
    })
  }

  // ── ENTREGABLE 2B: Bloques fotográficos 3D sólidos (depth 0.16) para la secuencia de scroll ──
  const cardsGroup = new Group()
  scene.add(cardsGroup)

  const CARD_COUNT = 6
  const cardW = 1.18
  const cardH = 1.48
  const cardDepth = 0.16
  const cardBackingGeo = trackGeo(crearGeometriaBackingTarjeta(cardW, cardH, 0.09, cardDepth))
  const cardTrimGeo = trackGeo(
    crearGeometriaBackingTarjeta(cardW + 0.06, cardH + 0.06, 0.105, 0.065),
  )
  const cardFaceGeo = trackGeo(new PlaneGeometry(cardW * 0.92, cardH * 0.93))
  const cardSlots: SlotTarjeta3D[] = []

  for (let i = 0; i < CARD_COUNT; i++) {
    const cCanvas = document.createElement('canvas')
    cCanvas.width = 512
    cCanvas.height = 640
    const fbProd = FALLBACK_PRODUCTOS[i % FALLBACK_PRODUCTOS.length]
    dibujarTarjetaProducto(cCanvas, fbProd, null)

    const tex = trackTex(new CanvasTexture(cCanvas))
    tex.colorSpace = SRGBColorSpace
    tex.anisotropy = maxAniso

    const faceMat = trackMat(
      new MeshBasicMaterial({
        map: tex,
        toneMapped: false,
      }),
    )

    const g = new Group()
    const trim = new Mesh(cardTrimGeo, matRedAnodized)
    const backing = new Mesh(cardBackingGeo, matGunmetal)
    const face = new Mesh(cardFaceGeo, faceMat)
    face.position.z = cardDepth * 0.5 + 0.03
    const backFace = new Mesh(cardFaceGeo, faceMat)
    backFace.position.z = -(cardDepth * 0.5 + 0.03)
    backFace.rotation.y = Math.PI

    g.add(trim, backing, face, backFace)
    cardsGroup.add(g)

    cardSlots.push({
      canvas: cCanvas,
      texture: tex,
      material: faceMat,
      group: g,
      index: i,
    })
  }

  // ── ENTREGABLE 3B: Gran Bloque Hero 3D protagonista para el Acto 4 de cierre ──
  const heroBlockGroup = new Group()
  heroBlockGroup.name = 'heroBlockGroup'
  heroBlockGroup.visible = false
  scene.add(heroBlockGroup)

  const heroW = 1.9
  const heroH = 2.35
  const heroDepth = 0.22
  const heroBackingGeo = trackGeo(crearGeometriaBackingTarjeta(heroW, heroH, 0.13, heroDepth))
  const heroTrimGeo = trackGeo(
    crearGeometriaBackingTarjeta(heroW + 0.08, heroH + 0.08, 0.145, 0.09),
  )
  const heroFaceGeo = trackGeo(new PlaneGeometry(heroW * 0.93, heroH * 0.93))

  const heroCanvas = document.createElement('canvas')
  heroCanvas.width = 512
  heroCanvas.height = 640
  dibujarTarjetaProducto(heroCanvas, FALLBACK_PRODUCTOS[0], null)

  const heroTex = trackTex(new CanvasTexture(heroCanvas))
  heroTex.colorSpace = SRGBColorSpace
  heroTex.anisotropy = maxAniso

  const heroFaceMat = trackMat(
    new MeshBasicMaterial({
      map: heroTex,
      toneMapped: false,
    }),
  )

  const heroTrimMesh = new Mesh(heroTrimGeo, matRedAnodized)
  const heroBackingMesh = new Mesh(heroBackingGeo, matGunmetal)
  const heroFrontMesh = new Mesh(heroFaceGeo, heroFaceMat)
  heroFrontMesh.position.z = heroDepth * 0.5 + 0.032
  const heroBackMesh = new Mesh(heroFaceGeo, heroFaceMat)
  heroBackMesh.position.z = -(heroDepth * 0.5 + 0.032)
  heroBackMesh.rotation.y = Math.PI
  heroBlockGroup.add(heroTrimMesh, heroBackingMesh, heroFrontMesh, heroBackMesh)

  // ── Carga asíncrona y sincronización con catálogo real + DOM (CORS seguro) ──
  let disposed = false
  let ultimaFirmaProductos = ''
  let ultimaUrlLogo = ''
  const imgCache = new Map<string, HTMLImageElement | null>()

  function cargarImagenSegura(url: string, cb: (img: HTMLImageElement | null) => void) {
    if (!url) {
      cb(null)
      return
    }
    if (imgCache.has(url)) {
      cb(imgCache.get(url) ?? null)
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.decoding = 'async'
    img.onload = () => {
      if (disposed) return
      imgCache.set(url, img)
      cb(img)
    }
    img.onerror = () => {
      if (disposed) return
      imgCache.set(url, null)
      cb(null)
    }
    img.src = url
  }

  function sincronizarLogoYCatalogo() {
    if (disposed) return

    const logoUrl = obtenerUrlLogo()
    if (logoUrl && logoUrl !== ultimaUrlLogo) {
      ultimaUrlLogo = logoUrl
      cargarImagenSegura(logoUrl, (img) => {
        if (disposed || !img) return
        dibujarMedallonLogo(logoCanvas, img)
        logoTex.needsUpdate = true
      })
    }

    const reales = obtenerProductosReales()
    const fuente = reales.length > 0 ? reales : FALLBACK_PRODUCTOS
    const firma = fuente.map((p) => p.id + '|' + p.fotoUrl).join(';')
    if (firma === ultimaFirmaProductos) return
    ultimaFirmaProductos = firma

    for (let i = 0; i < tileSlots.length; i++) {
      const slot = tileSlots[i]
      const prod = fuente[i % fuente.length]
      dibujarTileEsfera(slot.canvas, prod, imgCache.get(prod.fotoUrl) ?? null)
      slot.texture.needsUpdate = true
      if (prod.fotoUrl) {
        cargarImagenSegura(prod.fotoUrl, (img) => {
          if (disposed || !img) return
          dibujarTileEsfera(slot.canvas, prod, img)
          slot.texture.needsUpdate = true
        })
      }
    }

    for (let i = 0; i < cardSlots.length; i++) {
      const slot = cardSlots[i]
      const prod = fuente[i % fuente.length]
      dibujarTarjetaProducto(slot.canvas, prod, imgCache.get(prod.fotoUrl) ?? null)
      slot.texture.needsUpdate = true
      if (prod.fotoUrl) {
        cargarImagenSegura(prod.fotoUrl, (img) => {
          if (disposed || !img) return
          dibujarTarjetaProducto(slot.canvas, prod, img)
          slot.texture.needsUpdate = true
        })
      }
    }

    const heroProd = fuente.find((p) => Boolean(p.fotoUrl)) ?? fuente[0]
    dibujarTarjetaProducto(heroCanvas, heroProd, imgCache.get(heroProd.fotoUrl) ?? null)
    heroTex.needsUpdate = true
    if (heroProd.fotoUrl) {
      cargarImagenSegura(heroProd.fotoUrl, (img) => {
        if (disposed || !img) return
        dibujarTarjetaProducto(heroCanvas, heroProd, img)
        heroTex.needsUpdate = true
      })
    }
  }

  sincronizarLogoYCatalogo()
  const desuscribirEstado = onCambio(() => sincronizarLogoYCatalogo())

  let domObserver: MutationObserver | null = null
  let domCheckTimer = 0
  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
    domObserver = new MutationObserver(() => {
      if (disposed || domCheckTimer) return
      domCheckTimer = window.setTimeout(() => {
        domCheckTimer = 0
        sincronizarLogoYCatalogo()
        if (obtenerProductosReales().length >= 6 && domObserver) {
          domObserver.disconnect()
          domObserver = null
        }
      }, 350)
    })
    const target = document.getElementById('app') || document.body
    if (target) domObserver.observe(target, { childList: true, subtree: true })
  }

  // ── ENTREGABLE 3: Cadena REAL de bicicleta (roller chain) en 4 InstancedMesh ──
  const CHAIN_PITCH = 0.34
  const outerPlateGeo = trackGeo(
    crearGeometriaPlacaCadena(CHAIN_PITCH, 0.176, 0.074, 0.046, 0.05),
  )
  const innerPlateGeo = trackGeo(
    crearGeometriaPlacaCadena(CHAIN_PITCH, 0.16, 0.066, 0.04, 0.052),
  )
  const rollerGeo = trackGeo(new CylinderGeometry(0.104, 0.104, 0.104, 18))
  rollerGeo.rotateX(Math.PI * 0.5)
  const pinGeo = trackGeo(crearGeometriaPernoRemachado(0.056, 0.36))

  // Apilado lateral mecánico: rodillo (±0.046) < placa interna (±0.068) < placa externa (±0.104) < perno (±0.1275)
  const INNER_PLATE_Z = 0.076
  const OUTER_PLATE_Z = 0.122

  const MAX_PLATES = 540
  const MAX_JOINTS = 540

  // Cadena principal Actos 2–4: acero plateado/cromo brillante
  const outerPlatesMesh = new InstancedMesh(outerPlateGeo, matChainSilverOuter, MAX_PLATES)
  const innerPlatesMesh = new InstancedMesh(innerPlateGeo, matChainSilverInner, MAX_PLATES)
  const rollersMesh = new InstancedMesh(rollerGeo, matChainChrome, MAX_JOINTS)
  const pinsMesh = new InstancedMesh(pinGeo, matChainChrome, MAX_JOINTS)

  outerPlatesMesh.frustumCulled = false
  innerPlatesMesh.frustumCulled = false
  rollersMesh.frustumCulled = false
  pinsMesh.frustumCulled = false
  outerPlatesMesh.count = 0
  innerPlatesMesh.count = 0
  rollersMesh.count = 0
  pinsMesh.count = 0

  scene.add(outerPlatesMesh, innerPlatesMesh, rollersMesh, pinsMesh)

  // Cadena escultórica Acto 1: negro pavonado + placas internas rojo anodizado envolviendo el cassette CNC
  const ACT1_MAX_PLATES = 120
  const ACT1_MAX_JOINTS = 120
  const act1ChainGroup = new Group()
  act1ChainGroup.name = 'act1ChainGroup'
  const act1OuterPlatesMesh = new InstancedMesh(outerPlateGeo, matAct1ChainOuter, ACT1_MAX_PLATES)
  const act1InnerPlatesMesh = new InstancedMesh(innerPlateGeo, matAct1ChainInner, ACT1_MAX_PLATES)
  const act1RollersMesh = new InstancedMesh(rollerGeo, matAct1ChainHardware, ACT1_MAX_JOINTS)
  const act1PinsMesh = new InstancedMesh(pinGeo, matAct1ChainHardware, ACT1_MAX_JOINTS)
  act1OuterPlatesMesh.frustumCulled = false
  act1InnerPlatesMesh.frustumCulled = false
  act1RollersMesh.frustumCulled = false
  act1PinsMesh.frustumCulled = false
  act1ChainGroup.add(act1OuterPlatesMesh, act1InnerPlatesMesh, act1RollersMesh, act1PinsMesh)
  scene.add(act1ChainGroup)

  // Variables reutilizables (cero GC en el loop 60fps)
  let halfH = 3.8
  let halfW = 3.8
  const tmpMatrix = new Matrix4()
  const tmpPos = new Vector3()
  const tmpPosNext = new Vector3()
  const tmpMid = new Vector3()
  const tmpOffsetPos = new Vector3()
  const tmpQuat = new Quaternion()
  const tmpScale = new Vector3()
  const tmpBasis = new Matrix4()
  const prevTangent = new Vector3()
  const curTangent = new Vector3()
  const segTangent = new Vector3()
  const frameNormal = new Vector3()
  const frameBinormal = new Vector3()
  const rotAxis = new Vector3()
  const twistQuat = new Quaternion()
  const refUpZ = new Vector3(0, 0, 1)
  const refUpY = new Vector3(0, 1, 0)
  const tmpLookTarget = new Vector3()

  const curvePts5 = [
    new Vector3(),
    new Vector3(),
    new Vector3(),
    new Vector3(),
    new Vector3(),
  ]

  // Curva pooleada: se reasigna el array de puntos de control y se recalculan longitudes de arco por cadena
  const curveCadena = new CatmullRomCurve3(curvePts5, false, 'centripetal', 0.5)
  curveCadena.arcLengthDivisions = 64

  // Precomputa una sola vez el lazo 3D cerrado de la cadena negro/rojo envolviendo el cassette CNC en Acto 1
  {
    const haloCtrlPts: Vector3[] = []
    const haloSegs = 12
    const rx = wheelRadius * 1.24
    const ry = wheelRadius * 1.18
    for (let i = 0; i < haloSegs; i++) {
      const a = (i / haloSegs) * Math.PI * 2
      haloCtrlPts.push(new Vector3(Math.cos(a) * rx, Math.sin(a) * ry, Math.sin(a * 2) * 0.34))
    }
    const haloCurve = new CatmullRomCurve3(haloCtrlPts, true, 'centripetal', 0.5)
    haloCurve.arcLengthDivisions = 96
    const haloLen = haloCurve.getLength()
    const haloScale = 0.78
    const haloPitch = CHAIN_PITCH * haloScale
    const rawPitches = Math.max(8, Math.round(haloLen / haloPitch))
    // Número par de pasos para alternar perfectamente placas exteriores negras e internas rojas sin costura
    const totalPitches = Math.min(ACT1_MAX_JOINTS, rawPitches & ~1)

    let a1Outer = 0
    let a1Inner = 0
    let a1Rollers = 0
    let a1Pins = 0

    haloCurve.getTangentAt(0, prevTangent).normalize()
    const initUp = Math.abs(prevTangent.z) < 0.9 ? refUpZ : refUpY
    frameNormal.crossVectors(initUp, prevTangent).normalize()
    frameBinormal.crossVectors(prevTangent, frameNormal).normalize()

    for (let i = 0; i < totalPitches; i++) {
      const u = i / totalPitches
      const uNext = ((i + 1) % totalPitches) / totalPitches
      haloCurve.getPointAt(u, tmpPos)
      haloCurve.getPointAt(uNext, tmpPosNext)
      haloCurve.getTangentAt(u, curTangent).normalize()

      const dot = clamp(prevTangent.dot(curTangent), -1, 1)
      if (dot < 0.99999) {
        rotAxis.crossVectors(prevTangent, curTangent)
        const axisLen = rotAxis.length()
        if (axisLen > 1e-5) {
          rotAxis.divideScalar(axisLen)
          twistQuat.setFromAxisAngle(rotAxis, Math.acos(dot))
          frameNormal.applyQuaternion(twistQuat).normalize()
        }
      }
      frameBinormal.crossVectors(curTangent, frameNormal).normalize()
      prevTangent.copy(curTangent)

      tmpBasis.makeBasis(curTangent, frameNormal, frameBinormal)
      tmpQuat.setFromRotationMatrix(tmpBasis)
      tmpScale.set(haloScale, haloScale, haloScale)
      tmpMatrix.compose(tmpPos, tmpQuat, tmpScale)
      if (a1Rollers < ACT1_MAX_JOINTS) act1RollersMesh.setMatrixAt(a1Rollers++, tmpMatrix)
      if (a1Pins < ACT1_MAX_JOINTS) act1PinsMesh.setMatrixAt(a1Pins++, tmpMatrix)

      tmpMid.addVectors(tmpPos, tmpPosNext).multiplyScalar(0.5)
      segTangent.subVectors(tmpPosNext, tmpPos)
      const segLen = segTangent.length()
      if (segLen > 1e-5) segTangent.divideScalar(segLen)
      else segTangent.copy(curTangent)

      frameNormal.crossVectors(frameBinormal, segTangent).normalize()
      frameBinormal.crossVectors(segTangent, frameNormal).normalize()
      tmpBasis.makeBasis(segTangent, frameNormal, frameBinormal)
      tmpQuat.setFromRotationMatrix(tmpBasis)

      const isOuter = (i & 1) === 0
      const zOff = (isOuter ? OUTER_PLATE_Z : INNER_PLATE_Z) * haloScale
      tmpScale.set(segLen / CHAIN_PITCH, haloScale, haloScale)

      tmpOffsetPos.copy(tmpMid).addScaledVector(frameBinormal, zOff)
      tmpMatrix.compose(tmpOffsetPos, tmpQuat, tmpScale)
      if (isOuter) {
        if (a1Outer < ACT1_MAX_PLATES) act1OuterPlatesMesh.setMatrixAt(a1Outer++, tmpMatrix)
      } else {
        if (a1Inner < ACT1_MAX_PLATES) act1InnerPlatesMesh.setMatrixAt(a1Inner++, tmpMatrix)
      }

      tmpOffsetPos.copy(tmpMid).addScaledVector(frameBinormal, -zOff)
      tmpMatrix.compose(tmpOffsetPos, tmpQuat, tmpScale)
      if (isOuter) {
        if (a1Outer < ACT1_MAX_PLATES) act1OuterPlatesMesh.setMatrixAt(a1Outer++, tmpMatrix)
      } else {
        if (a1Inner < ACT1_MAX_PLATES) act1InnerPlatesMesh.setMatrixAt(a1Inner++, tmpMatrix)
      }
    }

    act1OuterPlatesMesh.count = a1Outer
    act1InnerPlatesMesh.count = a1Inner
    act1RollersMesh.count = a1Rollers
    act1PinsMesh.count = a1Pins
    act1OuterPlatesMesh.instanceMatrix.needsUpdate = true
    act1InnerPlatesMesh.instanceMatrix.needsUpdate = true
    act1RollersMesh.instanceMatrix.needsUpdate = true
    act1PinsMesh.instanceMatrix.needsUpdate = true
  }

  let countOuter = 0
  let countInner = 0
  let countRollers = 0
  let countPins = 0

  /**
   * Coloca una cadena roller real de bicicleta a lo largo de una curva CatmullRomCurve3 usando
   * marcos de transporte paralelo (Bishop):
   * - Cada unión lleva rodillo cilíndrico cromado + perno remachado pasante.
   * - Los tramos pares llevan 2 placas exteriores en 8 (gunmetal pavonado, anisotropy 0.85).
   * - Los tramos impares llevan 2 placas internas en 8 (acero cepillado, anisotropy 0.90).
   */
  function agregarCadenaRoller(
    puntos: Vector3[],
    reveal: number,
    linkScale: number,
    phaseOffset = 0,
  ) {
    if (reveal <= 0.01) return
    curveCadena.points = puntos
    curveCadena.updateArcLengths()
    const totalLen = curveCadena.getLength()
    const pitch = CHAIN_PITCH * linkScale
    const totalPitches = Math.max(2, Math.floor(totalLen / pitch))
    const visiblePitches = Math.min(totalPitches, Math.floor(totalPitches * clamp(reveal)))
    if (visiblePitches <= 0) return

    curveCadena.getTangentAt(0, prevTangent).normalize()
    const refUp = Math.abs(prevTangent.z) < 0.9 ? refUpZ : refUpY
    frameNormal.crossVectors(refUp, prevTangent).normalize()
    frameBinormal.crossVectors(prevTangent, frameNormal).normalize()

    for (let i = 0; i <= visiblePitches; i++) {
      const u = clamp(i / totalPitches, 0.0005, 0.9995)
      curveCadena.getPointAt(u, tmpPos)
      curveCadena.getTangentAt(u, curTangent).normalize()

      const dot = clamp(prevTangent.dot(curTangent), -1, 1)
      if (dot < 0.99999) {
        rotAxis.crossVectors(prevTangent, curTangent)
        const axisLen = rotAxis.length()
        if (axisLen > 1e-5) {
          rotAxis.divideScalar(axisLen)
          const angle = Math.acos(dot)
          twistQuat.setFromAxisAngle(rotAxis, angle)
          frameNormal.applyQuaternion(twistQuat).normalize()
        }
      }
      frameBinormal.crossVectors(curTangent, frameNormal).normalize()
      prevTangent.copy(curTangent)

      let s = linkScale
      if (reveal < 0.99 && i >= visiblePitches - 1) {
        s *= smoothstep(0, 1, (visiblePitches - i + 0.5) * 0.65)
      }

      // 1) Rodillo cromado + perno remachado en la unión i
      tmpBasis.makeBasis(curTangent, frameNormal, frameBinormal)
      tmpQuat.setFromRotationMatrix(tmpBasis)
      tmpScale.set(s, s, s)
      tmpMatrix.compose(tmpPos, tmpQuat, tmpScale)

      if (countRollers < MAX_JOINTS) {
        rollersMesh.setMatrixAt(countRollers++, tmpMatrix)
      }
      if (countPins < MAX_JOINTS) {
        pinsMesh.setMatrixAt(countPins++, tmpMatrix)
      }

      // 2) Par de placas (exteriores en pares, internas en impares) entre unión i y unión i+1
      if (i < visiblePitches) {
        const uNext = clamp((i + 1) / totalPitches, 0.0005, 0.9995)
        curveCadena.getPointAt(uNext, tmpPosNext)
        tmpMid.addVectors(tmpPos, tmpPosNext).multiplyScalar(0.5)
        segTangent.subVectors(tmpPosNext, tmpPos)
        const segLen = segTangent.length()
        if (segLen > 1e-5) {
          segTangent.divideScalar(segLen)
        } else {
          segTangent.copy(curTangent)
        }

        frameNormal.crossVectors(frameBinormal, segTangent).normalize()
        frameBinormal.crossVectors(segTangent, frameNormal).normalize()
        tmpBasis.makeBasis(segTangent, frameNormal, frameBinormal)
        tmpQuat.setFromRotationMatrix(tmpBasis)

        const isOuter = ((i + phaseOffset) & 1) === 0
        const zOff = (isOuter ? OUTER_PLATE_Z : INNER_PLATE_Z) * s
        const lenScaleX = segLen / CHAIN_PITCH
        tmpScale.set(lenScaleX, s, s)

        tmpOffsetPos.copy(tmpMid).addScaledVector(frameBinormal, zOff)
        tmpMatrix.compose(tmpOffsetPos, tmpQuat, tmpScale)
        if (isOuter) {
          if (countOuter < MAX_PLATES) outerPlatesMesh.setMatrixAt(countOuter++, tmpMatrix)
        } else {
          if (countInner < MAX_PLATES) innerPlatesMesh.setMatrixAt(countInner++, tmpMatrix)
        }

        tmpOffsetPos.copy(tmpMid).addScaledVector(frameBinormal, -zOff)
        tmpMatrix.compose(tmpOffsetPos, tmpQuat, tmpScale)
        if (isOuter) {
          if (countOuter < MAX_PLATES) outerPlatesMesh.setMatrixAt(countOuter++, tmpMatrix)
        } else {
          if (countInner < MAX_PLATES) innerPlatesMesh.setMatrixAt(countInner++, tmpMatrix)
        }
      }
    }
  }

  // Estado suavizado con inercia para que el scroll se sienta físico y sedoso
  let smPRueda = 0
  let smEntrada = 0
  let smDark = 0
  let smRed = 0
  let smFoot = 0
  let smVel = 0
  let smEsferaP = 0
  let ubicacionEl: HTMLElement | null = null
  let iniciado = false

  function resize(vw: number, vh: number) {
    const w = Math.max(1, vw)
    const h = Math.max(1, vh)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, vw <= 768 ? 1.5 : 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const fovRad = MathUtils.degToRad(camera.fov)
    halfH = Math.tan(fovRad * 0.5) * CAMERA_Z
    halfW = halfH * camera.aspect
  }

  // ── Ciclo de vida del contexto WebGL: pausar render si el navegador pierde el contexto ──
  let contextoPerdido = false
  // Idle GPU: el canvas se limpia una sola vez mientras la escena está inactiva/fuera de viewport
  let estaLimpio = false
  const alPerderContexto = (e: Event) => {
    // preventDefault habilita que el navegador intente restaurar el contexto.
    e.preventDefault()
    contextoPerdido = true
  }
  const alRestaurarContexto = () => {
    if (disposed) return
    contextoPerdido = false
    estaLimpio = false
    // Three.js recrea sus recursos internos al restaurar; forzamos re-subida de datos dinámicos.
    for (const t of textures) t.needsUpdate = true
    outerPlatesMesh.instanceMatrix.needsUpdate = true
    innerPlatesMesh.instanceMatrix.needsUpdate = true
    rollersMesh.instanceMatrix.needsUpdate = true
    pinsMesh.instanceMatrix.needsUpdate = true
    act1OuterPlatesMesh.instanceMatrix.needsUpdate = true
    act1InnerPlatesMesh.instanceMatrix.needsUpdate = true
    act1RollersMesh.instanceMatrix.needsUpdate = true
    act1PinsMesh.instanceMatrix.needsUpdate = true
  }
  canvas.addEventListener('webglcontextlost', alPerderContexto, false)
  canvas.addEventListener('webglcontextrestored', alRestaurarContexto, false)

  function render(estado: EstadoScroll3D) {
    if (disposed || contextoPerdido) return
    if (!iniciado) {
      smPRueda = estado.pRueda
      smEntrada = estado.entradaEscena
      smDark = estado.darkMix
      smRed = estado.redMix
      smFoot = estado.footRelease
      smVel = estado.velScroll
      smEsferaP = estado.pRueda
      iniciado = true
    } else {
      const k = 0.22
      smPRueda = lerp(smPRueda, estado.pRueda, k)
      smEntrada = lerp(smEntrada, estado.entradaEscena, k)
      smDark = lerp(smDark, estado.darkMix, k)
      smRed = lerp(smRed, estado.redMix, k)
      smFoot = lerp(smFoot, estado.footRelease, k)
      smVel = lerp(smVel, estado.velScroll, 0.14)
      // Inercia más pesada para la rotación orbital de la esfera de productos
      smEsferaP = lerp(smEsferaP, smPRueda, 0.08)
    }

    // Cámara: dolly y tilt sutiles según velocidad de scroll (peso fílmico)
    const velCam = clamp(smVel / 45, -1, 1)
    camera.position.z = CAMERA_Z + velCam * 0.32
    camera.position.y = velCam * 0.1
    camera.rotation.x = -velCam * 0.022

    if (smEntrada <= 0.004 || smFoot >= 0.994) {
      wheelGroup.visible = false
      act1ChainGroup.visible = false
      sphereGroup.visible = false
      cardsGroup.visible = false
      heroBlockGroup.visible = false
      outerPlatesMesh.count = 0
      innerPlatesMesh.count = 0
      rollersMesh.count = 0
      pinsMesh.count = 0
      if (!estaLimpio) {
        renderer.clear()
        estaLimpio = true
      }
      return
    }
    estaLimpio = false

    const t = estado.tSec
    const esMovil = estado.esMovil
    const W = halfW
    const H = halfH

    // Entorno de estudio modulado por acto: 1.0 estudio claro → 0.62 oscuro/rojo (rims de acento sin lavar)
    const actoOscuro = Math.max(smDark, smRed)
    scene.environmentIntensity = lerp(1.0, 0.62, actoOscuro)
    // Rim: acero frío → carmesí de marca en Zona Roja
    rimLight.color.copy(rimColorFrio).lerp(rimColorCarmesi, smRed)

    // Intensidad de luz roja dinámica: sube dramáticamente en Zona Roja (#D00A0A)
    redPointLight.intensity = lerp(0.8, 16.0, smRed)
    redPointLight.position.set(Math.sin(t * 0.7) * W * 0.45, -H * 0.25 + Math.cos(t * 0.5) * 0.8, 4.8)
    redRimLight.intensity = lerp(0.0, 12.0, smRed)
    redRimLight.position.set(-W * 0.55, H * 0.35, 3.6)

    // ── ACTO 1: Ensamble 3D del piñón cassette CNC + Esfera de Fibonacci de productos ──
    const wheelExit = smoothstep(0.8, 0.99, smPRueda)
    const wheelVis = smEntrada * (1 - wheelExit)

    if (wheelVis > 0.01) {
      wheelGroup.visible = true
      const assembleP = smoothstep(0.0, 0.54, smPRueda)
      // Encuadre Acto 1 para 28 tarjetas verticales 1.0×1.25: en móvil manda el ancho (W),
      // en escritorio manda el alto y el subtítulo inferior "Repuestos · Accesorios · Taller".
      const baseScale = esMovil ? Math.min(W * 0.3, 0.54) : Math.min(W * 0.13, 0.8)
      const curScale = baseScale * (0.45 + 0.55 * easeOutCubic(smEntrada)) * (1 - wheelExit * 0.35)

      wheelGroup.scale.setScalar(curScale)
      wheelGroup.position.set(
        0,
        lerp(0, H * 0.72, wheelExit),
        lerp(0.6, -3.5, wheelExit),
      )

      wheelGroup.rotation.z = -smEsferaP * Math.PI * 3.0 - t * 0.18
      wheelGroup.rotation.x = Math.sin(t * 0.85 + smPRueda * 2.2) * 0.22 + 0.18
      wheelGroup.rotation.y = Math.cos(t * 0.7 + smPRueda * 1.8) * 0.3

      // Contrarrotación suave del medallón para mantener legible el logo Punto Bici
      medallionMesh.rotation.z = -wheelGroup.rotation.z * 0.85

      // Cadena escultórica negro pavonado + rojo anodizado envolviendo el piñón CNC en Acto 1
      act1ChainGroup.visible = true
      act1ChainGroup.position.copy(wheelGroup.position)
      act1ChainGroup.scale.setScalar(curScale * (0.9 + 0.1 * assembleP))
      // Órbita armónica vinculada al scroll con inercia (smEsferaP), contraria al giro del cassette
      act1ChainGroup.rotation.z = smEsferaP * Math.PI * 2.2 + t * 0.28
      act1ChainGroup.rotation.x = 0.46 + Math.sin(t * 0.75 + smEsferaP * 1.6) * 0.16
      act1ChainGroup.rotation.y = -0.34 + Math.cos(t * 0.65 + smEsferaP * 1.4) * 0.2

      sphereGroup.visible = true
      sphereGroup.position.copy(wheelGroup.position)
      sphereGroup.rotation.y = t * 0.22 + smEsferaP * Math.PI * 1.4
      sphereGroup.rotation.x = Math.sin(t * 0.35) * 0.18 + 0.12
      // Cáscara más amplia para alojar 28 tarjetas ~2x más grandes sin amontonarse sobre el cassette
      const sphereRadius = (esMovil ? 2.15 : 2.1) * 0.88 * curScale * (0.85 + 0.25 * assembleP)
      const tileScale = curScale * (esMovil ? 0.72 : 0.78) * 0.88 * (0.35 + 0.65 * easeOutCubic(wheelVis))

      // Acto 1→2: explosión radial 3D de los 28 productos (reversible: se reensamblan al subir)
      const explodeP = smoothstep(0.5, 0.9, smPRueda)
      const explodeReach = esMovil ? 7.2 : 9.6

      for (let i = 0; i < tileSlots.length; i++) {
        const slot = tileSlots[i]
        const breathe = 1 + Math.sin(t * 1.3 + slot.phase) * 0.045
        // Stagger repartido por índice sobre las 28 tarjetas (máx. 0.18), nulo al inicio: reversible
        const stagger = (i / Math.max(1, tileSlots.length - 1)) * 0.18
        const fly = easeOutCubic(clamp((explodeP - stagger) / (1 - stagger)))
        // Los productos del frente (z+) salen más hacia cámara: perspectiva cinematográfica
        const depthBoost = 1 + Math.max(0, slot.baseDir.z) * 0.6
        const radial = sphereRadius * breathe + fly * explodeReach * depthBoost
        slot.group.position.copy(slot.baseDir).multiplyScalar(radial)
        slot.group.position.z += fly * (slot.baseDir.z * 1.8 + Math.max(0, slot.baseDir.z) * 1.2)
        tmpLookTarget.copy(slot.group.position).multiplyScalar(2)
        slot.group.lookAt(tmpLookTarget)
        slot.group.rotation.z += fly * (i % 2 === 0 ? 0.7 : -0.7)
        slot.group.scale.setScalar(tileScale * (1 + fly * 0.3))
      }
    } else {
      wheelGroup.visible = false
      act1ChainGroup.visible = false
      sphereGroup.visible = false
    }

    // ── Tarjetas fotográficas 3D con título acompañando la transición al catálogo/Zona Negra ──
    // Actos 2–4: visibles hasta el final de Zona Roja; salen solo con el footer
    const cardsIn = smoothstep(0.55, 0.92, smPRueda)
    const cardsAlpha = cardsIn * (1 - smoothstep(0.55, 0.96, smFoot))
    if (cardsAlpha > 0.02) {
      cardsGroup.visible = true
      const cardScaleBase = (esMovil ? 0.46 : 0.66) * easeOutCubic(cardsAlpha)
      // Recorrido limpio: columnas laterales + franja baja, nunca el centro (precios/títulos/wordmark)
      // Zona Roja (taller + section.ta "Todo para tu bici, en un solo lugar"):
      // las 6 tarjetas 3D flotantes bajan a las esquinas inferiores y se achican, sin apagarse,
      // lejos del h2 "TODO PARA TU BICI, EN UN SOLO LUGAR" y su subtítulo.
      // Arranca en smRed 0.04 (Zona Oscura intacta) y termina en 0.16; reversible al subir.
      const despejeRojo = smoothstep(0.04, 0.16, smRed)
      const edgeX = W * (esMovil ? 0.86 : 0.88)
      const drift = smPRueda * 0.9 + smDark * 1.2 + smRed * 0.8

      for (let i = 0; i < cardSlots.length; i++) {
        const slot = cardSlots[i]
        const lane = i % 3 // 0,1: columna lateral · 2: franja baja
        slot.group.visible = true
        const side = i < 3 ? -1 : 1
        const phase = drift + i * 1.05 + t * 0.18
        const bob = Math.sin(phase)
        let cx: number
        let cy: number
        if (lane === 2) {
          cx = side * W * (esMovil ? 0.5 : 0.56) + bob * W * 0.06
          cy = -H * (esMovil ? 0.8 : 0.78) + Math.cos(phase * 0.8) * H * 0.04
        } else {
          cx = side * edgeX + bob * W * 0.015
          cy = (lane === 0 ? H * 0.34 : -H * 0.3) + bob * H * 0.1
        }
        // Zona Roja: destino en esquina inferior, escalonado por carril y con balanceo corto
        const esquinaX = side * W * (esMovil ? 0.94 : 0.96)
        const esquinaY = -H * (esMovil ? 0.86 : 0.88) + lane * H * 0.025 + bob * H * 0.015
        cx = lerp(cx, esquinaX + side * lane * W * 0.012, despejeRojo)
        cy = lerp(cy, esquinaY, despejeRojo)
        cy += easeOutCubic(smFoot) * (H * 1.8)
        // Profundidad cinematográfica: alterna adelante/atrás del plano medio
        const cz = Math.cos(phase * 0.7 + i) * 1.35 - 0.4

        slot.group.position.set(cx, cy, cz)
        slot.group.rotation.set(
          Math.sin(t * 0.6 + i) * 0.06,
          -side * 0.42,
          side * 0.04 + bob * 0.03,
        )
        const depthScale = lerp(0.74, 1.06, clamp((cz + 2.0) / 3.2))
        const escalaRojo = lerp(1, esMovil ? 0.5 : 0.55, despejeRojo)
        slot.group.scale.setScalar(cardScaleBase * depthScale * escalaRojo)
      }
    } else {
      cardsGroup.visible = false
    }

    // ── ACTOS 2-5: Cadena REAL de bicicleta (roller chain) en primer plano ──
    countOuter = 0
    countInner = 0
    countRollers = 0
    countPins = 0

    const linkScale = esMovil ? 1.0 : 1.08
    const inertia = clamp(smVel * 0.018, -0.55, 0.55)
    const releaseLift = easeOutCubic(smFoot) * (H * 2.5)
    const releaseZ = -easeOutCubic(smFoot) * 2.2

    // ACTOS 2–4: Gran ola horizontal continua de cadena roller en acero plateado/cromo brillante
    const waveReveal = smoothstep(0.48, 0.88, smPRueda) * (1 - smoothstep(0.7, 0.98, smFoot))
    if (waveReveal > 0.01) {
      const wavePhase = t * 1.55 + smPRueda * 2.2 + smDark * 1.8 + smRed * 2.0
      const ampY = (esMovil ? 0.28 : 0.42) + Math.abs(inertia) * 0.35
      // Altura base suave: arranca acompañando la salida del cassette y desciende a franja baja limpia en Actos 3-4
      // Zona Roja: la ola baja a la franja inferior y reduce amplitud para no cruzar el h2/subtítulo de section.ta
      const rojoOla = smoothstep(0.04, 0.3, smRed)
      const baseY =
        lerp(-H * 0.42, -H * 0.72, Math.max(smDark, smRed)) - rojoOla * H * (esMovil ? 0.1 : 0.08) + releaseLift
      const ampOla = ampY * lerp(1, esMovil ? 0.55 : 0.6, rojoOla)
      const zBase = 1.65 + releaseZ

      curvePts5[0].set(-W * 1.28, baseY + Math.sin(wavePhase) * ampOla * 0.65, zBase - 0.35)
      curvePts5[1].set(-W * 0.62, baseY - Math.cos(wavePhase + 0.7) * ampOla + inertia * 0.25, zBase + 0.55)
      curvePts5[2].set(0, baseY + Math.sin(wavePhase + 1.4) * ampOla * 0.85, zBase + 0.85)
      curvePts5[3].set(W * 0.62, baseY + Math.cos(wavePhase + 2.1) * ampOla - inertia * 0.25, zBase + 0.5)
      curvePts5[4].set(W * 1.28, baseY - Math.sin(wavePhase + 2.8) * ampOla * 0.65, zBase - 0.25)

      agregarCadenaRoller(curvePts5, waveReveal, linkScale * (esMovil ? 1.04 : 1.12), 0)
    }

    // ACTO 4 (Zona Roja): Gran bloque 3D protagonista a la derecha listo para encuadre de Director Cine
    // Cierre: entra tarde en Zona Roja (después de section.ta) y sale con el footer, sin saltos
    // Salida antes de Horarios + Mapa (#ubicacion, justo antes del footer): smFoot recién arranca con el footer,
    // así que se lee el top de #ubicacion y el bloque termina en escala 0 antes de que esa sección entre en pantalla.
    if (!ubicacionEl || !ubicacionEl.isConnected) ubicacionEl = document.getElementById('ubicacion')
    const vhPx = Math.max(1, window.innerHeight)
    const salidaMapa = ubicacionEl
      ? smoothstep(vhPx * 1.6, vhPx * 1.08, ubicacionEl.getBoundingClientRect().top)
      : 0
    const salidaCierre = Math.max(salidaMapa, smoothstep(0.0, 0.2, smFoot))
    const heroVis = smoothstep(0.62, 0.92, smRed) * (1 - salidaCierre)
    if (heroVis > 0.01) {
      const heroEase = easeOutCubic(heroVis)
      heroBlockGroup.visible = true
      const heroScale = (esMovil ? 0.5 : 0.86) * heroEase * (1 + Math.sin(t * 0.9) * 0.022)
      // Móvil: centrado en la franja baja libre, por encima de la ola; escritorio: a la derecha, equilibra el CTA
      const heroX = esMovil ? 0 : W * 0.56
      const heroY = esMovil ? -H * 0.5 : -H * 0.04
      heroBlockGroup.position.set(
        heroX,
        lerp(heroY - H * 0.3, heroY, heroEase) + Math.sin(t * 0.9) * 0.06 + releaseLift * 0.65,
        0.75 + releaseZ,
      )
      heroBlockGroup.rotation.set(
        0.08 + Math.cos(t * 0.45) * 0.05 + velCam * 0.05,
        (esMovil ? -0.22 : -0.38) + Math.sin(t * 0.55) * 0.08 + velCam * 0.08,
        -0.03 + Math.sin(t * 0.4) * 0.02,
      )
      heroBlockGroup.scale.setScalar(heroScale)
    } else {
      heroBlockGroup.visible = false
    }

    outerPlatesMesh.count = countOuter
    innerPlatesMesh.count = countInner
    rollersMesh.count = countRollers
    pinsMesh.count = countPins
    outerPlatesMesh.instanceMatrix.needsUpdate = true
    innerPlatesMesh.instanceMatrix.needsUpdate = true
    rollersMesh.instanceMatrix.needsUpdate = true
    pinsMesh.instanceMatrix.needsUpdate = true

    renderer.render(scene, camera)
  }

  function dispose() {
    if (disposed) return
    disposed = true
    canvas.removeEventListener('webglcontextlost', alPerderContexto, false)
    canvas.removeEventListener('webglcontextrestored', alRestaurarContexto, false)
    desuscribirEstado()
    if (domObserver) {
      domObserver.disconnect()
      domObserver = null
    }
    if (domCheckTimer) {
      window.clearTimeout(domCheckTimer)
      domCheckTimer = 0
    }
    imgCache.clear()
    for (const g of geometries) g.dispose()
    for (const m of materials) m.dispose()
    for (const t of textures) t.dispose()
    envRT.dispose()
    // Libera los buffers de instancias de cada InstancedMesh (placas, rodillos y pernos de las cadenas).
    outerPlatesMesh.dispose()
    innerPlatesMesh.dispose()
    rollersMesh.dispose()
    pinsMesh.dispose()
    act1OuterPlatesMesh.dispose()
    act1InnerPlatesMesh.dispose()
    act1RollersMesh.dispose()
    act1PinsMesh.dispose()
    scene.environment = null
    renderer.dispose()
    renderer.forceContextLoss()
  }

  return { resize, render, dispose }
}
