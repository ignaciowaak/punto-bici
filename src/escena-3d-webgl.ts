/**
 * Motor WebGL PBR 3D real (Three.js) para la portada de Punto Bici.
 * Cargado de forma asíncrona solo en portada para mantener liviano el bundle inicial.
 *
 * - Entorno metálico de estudio: PMREMGenerator + RoomEnvironment (reflejos reales, cero rellenos planos).
 * - Iluminación 3 puntos + luz puntual dinámica rojo Punto Bici (#D00A0A) que sube al entrar en Zona Roja.
 * - Acto 1: Piñón cassette CNC real de 3 coronas escalonadas (24T / 18T / 14T) con valles en U, calados de alivio,
 *   lockring rojo anodizado (#b80808, clearcoat 1.0) y medallón central con logo de Punto Bici, rodeado por una
 *   esfera de Fibonacci 3D con fotos reales del catálogo.
 * - Actos 1-3: Tarjetas fotográficas 3D con título y backing metálico biselado sincronizadas al scroll.
 * - Actos 2-5: Cadena roller real de bicicleta (placas exteriores en 8 pavonadas con anisotropía, placas internas
 *   cepilladas, rodillos cilíndricos cromados y pernos remachados) en 4 InstancedMesh sobre marcos Bishop.
 */
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Euler,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  Material,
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
 * Construye una púa/fragmento CNC biselado que vuela desde el espacio y se ensambla en el cassette.
 */
function crearGeometriaPua(size: number): ExtrudeGeometry {
  const s = new Shape()
  s.moveTo(-size * 0.34, 0)
  s.lineTo(-size * 0.2, size * 0.66)
  s.lineTo(0, size * 1.12)
  s.lineTo(size * 0.2, size * 0.66)
  s.lineTo(size * 0.34, 0)
  s.closePath()

  const geo = new ExtrudeGeometry(s, {
    depth: size * 0.18,
    bevelEnabled: true,
    bevelThickness: size * 0.06,
    bevelSize: size * 0.042,
    bevelSegments: 2,
  })
  geo.center()
  return normalizarUVs(geo, 'planar') as ExtrudeGeometry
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

  const geo = new ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.45,
    bevelSize: r * 0.22,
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
    } else {
      lines.push(cur)
      cur = words[i]
      if (lines.length === 1) break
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
 * Dibuja un mosaico cuadrado para la esfera de Fibonacci (256x256).
 */
function dibujarTileEsfera(
  canvas: HTMLCanvasElement,
  prod: ProductoVisual3D,
  img?: HTMLImageElement | null,
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const W = canvas.width
  const H = canvas.height

  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#1a1e26')
  bg.addColorStop(1, '#0e1015')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight)
    const dw = img.naturalWidth * scale
    const dh = img.naturalHeight * scale
    ctx.drawImage(img, (W - dw) * 0.5, (H - dh) * 0.5, dw, dh)

    const vig = ctx.createLinearGradient(0, H * 0.55, 0, H)
    vig.addColorStop(0, 'rgba(10,12,16,0)')
    vig.addColorStop(1, 'rgba(10,12,16,0.78)')
    ctx.fillStyle = vig
    ctx.fillRect(0, H * 0.55, W, H * 0.45)
  } else {
    ctx.fillStyle = '#b80808'
    ctx.fillRect(0, 0, W, 10)
    ctx.fillStyle = 'rgba(230,234,242,0.12)'
    ctx.beginPath()
    ctx.arc(W * 0.5, H * 0.42, W * 0.22, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.strokeStyle = 'rgba(230,234,242,0.28)'
  ctx.lineWidth = 4
  ctx.strokeRect(2, 2, W - 4, H - 4)

  ctx.fillStyle = '#f4f6fa'
  ctx.font = '700 22px Inter, system-ui, sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'bottom'
  const lines = envolverTexto2Lineas(ctx, prod.titulo, W - 28)
  ctx.fillText(lines[0], 14, H - 14)
}

/**
 * Dibuja una tarjeta fotográfica 3D de alta definición (512x640) con foto + placa de título.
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

  ctx.fillStyle = '#12151b'
  ctx.fillRect(0, 0, W, H)

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, W, photoH)
    ctx.clip()
    const scale = Math.max(W / img.naturalWidth, photoH / img.naturalHeight)
    const dw = img.naturalWidth * scale
    const dh = img.naturalHeight * scale
    ctx.drawImage(img, (W - dw) * 0.5, (photoH - dh) * 0.5, dw, dh)
    ctx.restore()
  } else {
    const g = ctx.createLinearGradient(0, 0, W, photoH)
    g.addColorStop(0, '#1e232d')
    g.addColorStop(1, '#101318')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, photoH)
    ctx.strokeStyle = 'rgba(184,8,8,0.55)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(W * 0.5, photoH * 0.5, W * 0.16, 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.fillStyle = '#b80808'
  ctx.fillRect(0, photoH, W, 6)

  const plateGrad = ctx.createLinearGradient(0, photoH + 6, 0, H)
  plateGrad.addColorStop(0, '#171b22')
  plateGrad.addColorStop(1, '#0d0f14')
  ctx.fillStyle = plateGrad
  ctx.fillRect(0, photoH + 6, W, H - photoH - 6)

  ctx.fillStyle = '#e02424'
  ctx.font = '800 20px Inter, system-ui, sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(prod.precioTexto || 'PUNTO BICI · CATÁLOGO', 28, photoH + 22)

  ctx.fillStyle = '#f5f7fb'
  ctx.font = '700 30px "Barlow Semi Condensed", Inter, system-ui, sans-serif'
  const lines = envolverTexto2Lineas(ctx, prod.titulo, W - 56)
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 28, photoH + 56 + idx * 38)
  })

  ctx.strokeStyle = 'rgba(230,234,242,0.22)'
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
      if (resultado.length >= 24) break
    }
  }

  if (resultado.length < 6 && typeof document !== 'undefined') {
    const imgs = document.querySelectorAll<HTMLImageElement>(
      'main img, .tarjeta img, .card img, .galeria-h img, [data-producto] img',
    )
    imgs.forEach((img, idx) => {
      if (resultado.length >= 24) return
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

interface DatosPua {
  mesh: Mesh
  angle: number
  targetR: number
  scatterPos: Vector3
  scatterRot: Euler
  delay: number
}

interface SlotTileEsfera {
  canvas: HTMLCanvasElement
  texture: CanvasTexture
  material: MeshStandardMaterial
  group: Group
  baseDir: Vector3
  phase: number
}

interface SlotTarjeta3D {
  canvas: HTMLCanvasElement
  texture: CanvasTexture
  material: MeshStandardMaterial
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

  // 24 púas/fragmentos CNC 3D que vuelan desde el espacio y se ensamblan en la corona externa
  const shardGeo = trackGeo(crearGeometriaPua(0.36))
  const shards: DatosPua[] = []
  const totalShards = 24
  for (let i = 0; i < totalShards; i++) {
    const angle = (i / totalShards) * Math.PI * 2
    const mat = i % 6 === 0 ? matRedAnodized : i % 2 === 0 ? matChrome : matGunmetal
    const mesh = new Mesh(shardGeo, mat)
    const dist = 3.25 + (i % 4) * 1.12
    const zScatter = ((i % 5) - 2) * 1.48
    shards.push({
      mesh,
      angle,
      targetR: wheelRadius * 1.1,
      scatterPos: new Vector3(
        Math.cos(angle + (i % 2 === 0 ? 0.28 : -0.24)) * dist,
        Math.sin(angle + (i % 2 === 0 ? 0.28 : -0.24)) * dist,
        zScatter,
      ),
      scatterRot: new Euler(
        (i % 2 === 0 ? 1 : -1) * (1.8 + (i % 3) * 0.7),
        (i % 3 === 0 ? -1 : 1) * (1.5 + (i % 4) * 0.6),
        angle - Math.PI * 0.5 + (i % 2 === 0 ? 2.4 : -2.2),
      ),
      delay: (i % 6) * 0.042,
    })
    wheelGroup.add(mesh)
  }

  // ── ENTREGABLE 2A: Esfera 3D de Fibonacci con fotos reales de productos ──
  const sphereGroup = new Group()
  scene.add(sphereGroup)

  const SPHERE_COUNT = 18
  const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))
  const tileFrameGeo = trackGeo(normalizarUVs(new BoxGeometry(0.54, 0.54, 0.036), 'planar'))
  const tilePhotoGeo = trackGeo(new PlaneGeometry(0.47, 0.47))
  const tileSlots: SlotTileEsfera[] = []

  for (let i = 0; i < SPHERE_COUNT; i++) {
    const y = 1 - (i / (SPHERE_COUNT - 1)) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = GOLDEN_ANGLE * i
    const baseDir = new Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).normalize()

    const tileCanvas = document.createElement('canvas')
    tileCanvas.width = 256
    tileCanvas.height = 256
    const fbProd = FALLBACK_PRODUCTOS[i % FALLBACK_PRODUCTOS.length]
    dibujarTileEsfera(tileCanvas, fbProd, null)

    const tex = trackTex(new CanvasTexture(tileCanvas))
    tex.colorSpace = SRGBColorSpace
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())

    const photoMat = trackMat(
      new MeshStandardMaterial({
        map: tex,
        roughness: 0.3,
        metalness: 0.08,
        envMapIntensity: 0.9,
      }),
    )

    const g = new Group()
    const frameMesh = new Mesh(tileFrameGeo, matGunmetal)
    const frontMesh = new Mesh(tilePhotoGeo, photoMat)
    frontMesh.position.z = 0.02
    const backMesh = new Mesh(tilePhotoGeo, photoMat)
    backMesh.position.z = -0.02
    backMesh.rotation.y = Math.PI

    g.add(frameMesh, frontMesh, backMesh)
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

  // ── ENTREGABLE 2B: Tarjetas fotográficas 3D con título para la secuencia de scroll ──
  const cardsGroup = new Group()
  scene.add(cardsGroup)

  const CARD_COUNT = 6
  const cardW = 1.18
  const cardH = 1.48
  const cardBackingGeo = trackGeo(crearGeometriaBackingTarjeta(cardW, cardH, 0.09, 0.045))
  const cardTrimGeo = trackGeo(normalizarUVs(new BoxGeometry(cardW * 0.88, 0.028, 0.068), 'planar'))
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
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())

    const faceMat = trackMat(
      new MeshStandardMaterial({
        map: tex,
        roughness: 0.28,
        metalness: 0.06,
        envMapIntensity: 0.85,
      }),
    )

    const g = new Group()
    const backing = new Mesh(cardBackingGeo, matGunmetal)
    const trim = new Mesh(cardTrimGeo, matRedAnodized)
    trim.position.set(0, cardH * 0.505, 0.01)
    const face = new Mesh(cardFaceGeo, faceMat)
    face.position.z = 0.046

    g.add(backing, trim, face)
    cardsGroup.add(g)

    cardSlots.push({
      canvas: cCanvas,
      texture: tex,
      material: faceMat,
      group: g,
      index: i,
    })
  }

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
    crearGeometriaPlacaCadena(CHAIN_PITCH, 0.132, 0.082, 0.03, 0.044),
  )
  const innerPlateGeo = trackGeo(
    crearGeometriaPlacaCadena(CHAIN_PITCH, 0.12, 0.072, 0.026, 0.046),
  )
  const rollerGeo = trackGeo(new CylinderGeometry(0.088, 0.088, 0.092, 16))
  rollerGeo.rotateX(Math.PI * 0.5)
  const pinGeo = trackGeo(crearGeometriaPernoRemachado(0.044, 0.255))

  // Apilado lateral mecánico: rodillo (±0.046) < placa interna (±0.068) < placa externa (±0.104) < perno (±0.1275)
  const INNER_PLATE_Z = 0.068
  const OUTER_PLATE_Z = 0.104

  const MAX_PLATES = 540
  const MAX_JOINTS = 540

  const outerPlatesMesh = new InstancedMesh(outerPlateGeo, matGunmetal, MAX_PLATES)
  const innerPlatesMesh = new InstancedMesh(innerPlateGeo, matBrushedSteel, MAX_PLATES)
  const rollersMesh = new InstancedMesh(rollerGeo, matChrome, MAX_JOINTS)
  const pinsMesh = new InstancedMesh(pinGeo, matChrome, MAX_JOINTS)

  outerPlatesMesh.frustumCulled = false
  innerPlatesMesh.frustumCulled = false
  rollersMesh.frustumCulled = false
  pinsMesh.frustumCulled = false
  outerPlatesMesh.count = 0
  innerPlatesMesh.count = 0
  rollersMesh.count = 0
  pinsMesh.count = 0

  scene.add(outerPlatesMesh, innerPlatesMesh, rollersMesh, pinsMesh)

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

  const curvePts3 = [new Vector3(), new Vector3(), new Vector3()]
  const curvePts4 = [
    new Vector3(),
    new Vector3(),
    new Vector3(),
    new Vector3(),
  ]
  const curvePts5 = [
    new Vector3(),
    new Vector3(),
    new Vector3(),
    new Vector3(),
    new Vector3(),
  ]

  // Curva pooleada: se reasigna el array de puntos de control y se recalculan longitudes de arco por cadena
  const curveCadena = new CatmullRomCurve3(curvePts3, false, 'centripetal', 0.5)
  curveCadena.arcLengthDivisions = 48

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
      sphereGroup.visible = false
      cardsGroup.visible = false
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
      const baseScale = esMovil ? Math.min(W * 0.4, 0.88) : Math.min(W * 0.2, 1.12)
      const curScale = baseScale * (0.45 + 0.55 * easeOutCubic(smEntrada)) * (1 - wheelExit * 0.35)

      wheelGroup.scale.setScalar(curScale)
      wheelGroup.position.set(
        0,
        lerp(0, H * 0.72, wheelExit) - (esMovil ? 0.12 : 0.08),
        lerp(0.6, -3.5, wheelExit),
      )

      wheelGroup.rotation.z = -smPRueda * Math.PI * 3.0 - t * 0.18
      wheelGroup.rotation.x = Math.sin(t * 0.85 + smPRueda * 2.2) * 0.22 + 0.18
      wheelGroup.rotation.y = Math.cos(t * 0.7 + smPRueda * 1.8) * 0.3

      // Contrarrotación suave del medallón para mantener legible el logo Punto Bici
      medallionMesh.rotation.z = -wheelGroup.rotation.z * 0.85

      for (let i = 0; i < shards.length; i++) {
        const s = shards[i]
        const localP = easeOutCubic(clamp((assembleP - s.delay) / (1 - s.delay)))
        const tx = Math.cos(s.angle) * s.targetR
        const ty = Math.sin(s.angle) * s.targetR

        s.mesh.position.set(
          lerp(s.scatterPos.x, tx, localP),
          lerp(s.scatterPos.y, ty, localP),
          lerp(s.scatterPos.z, -0.19, localP),
        )
        s.mesh.rotation.set(
          lerp(s.scatterRot.x, 0, localP),
          lerp(s.scatterRot.y, 0, localP),
          lerp(s.scatterRot.z, s.angle - Math.PI * 0.5, localP),
        )
        s.mesh.scale.setScalar(lerp(0.65, 1.0, localP))
      }

      sphereGroup.visible = true
      sphereGroup.position.copy(wheelGroup.position)
      sphereGroup.rotation.y = t * 0.22 + smEsferaP * Math.PI * 1.4
      sphereGroup.rotation.x = Math.sin(t * 0.35) * 0.18 + 0.12
      const sphereRadius = (esMovil ? 2.15 : 2.95) * curScale * (0.85 + 0.25 * assembleP)
      const tileScale = curScale * (esMovil ? 0.76 : 0.92) * (0.35 + 0.65 * easeOutCubic(wheelVis))

      // Acto 1→2: explosión radial 3D de los 18 productos (reversible: se reensamblan al subir)
      const explodeP = smoothstep(0.5, 0.9, smPRueda)
      const explodeReach = esMovil ? 6.2 : 8.4

      for (let i = 0; i < tileSlots.length; i++) {
        const slot = tileSlots[i]
        const breathe = 1 + Math.sin(t * 1.3 + slot.phase) * 0.045
        const stagger = (i % 6) * 0.03
        const fly = easeOutCubic(clamp((explodeP - stagger) / (1 - stagger)))
        // Los productos del frente (z+) salen más hacia cámara: perspectiva cinematográfica
        const depthBoost = 1 + Math.max(0, slot.baseDir.z) * 0.45
        const radial = sphereRadius * breathe + fly * explodeReach * depthBoost
        slot.group.position.copy(slot.baseDir).multiplyScalar(radial)
        slot.group.position.z += fly * slot.baseDir.z * 1.6
        tmpLookTarget.copy(slot.group.position).multiplyScalar(2)
        slot.group.lookAt(tmpLookTarget)
        slot.group.rotation.z += fly * (i % 2 === 0 ? 0.9 : -0.9)
        slot.group.scale.setScalar(tileScale * (1 + fly * 0.35))
      }
    } else {
      wheelGroup.visible = false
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
      // las 6 tarjetas 3D flotantes se desvanecen a escala 0 en escritorio y móvil.
      // Arranca en smRed 0.04 (Zona Oscura intacta) y termina en 0.16, antes del h2 de section.ta.
      const despejeRojo = smoothstep(0.04, 0.16, smRed)
      const edgeX = W * (esMovil ? 0.86 : 0.88)
      const drift = smPRueda * 0.9 + smDark * 1.2 + smRed * 0.8

      for (let i = 0; i < cardSlots.length; i++) {
        const slot = cardSlots[i]
        const lane = i % 3 // 0,1: columna lateral · 2: franja baja
        const visZona = 1 - despejeRojo
        if (visZona <= 0.001) {
          slot.group.visible = false
          slot.group.scale.setScalar(0)
          continue
        }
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
        slot.group.scale.setScalar(cardScaleBase * depthScale * visZona)
      }
    } else {
      cardsGroup.visible = false
    }

    // ── ACTOS 2-5: Cadena REAL de bicicleta (roller chain) en primer plano ──
    countOuter = 0
    countInner = 0
    countRollers = 0
    countPins = 0

    const linkScale = esMovil ? 0.78 : 0.96
    const inertia = clamp(smVel * 0.018, -0.55, 0.55)
    const releaseLift = easeOutCubic(smFoot) * (H * 2.5)
    const releaseZ = -easeOutCubic(smFoot) * 2.2

    // ACTO 2: 3 cadenas disparadas desde el cassette central hacia izq, der y abajo
    const shootP = smoothstep(0.48, 0.92, smPRueda)
    const shootFade = 1 - smoothstep(0.86, 1.0, smPRueda)
    if (shootP > 0.01 && shootFade > 0.02) {
      const wy = wheelGroup.position.y
      const wWave = Math.sin(t * 2.1) * 0.24
      const shootReveal = shootP * shootFade

      curvePts3[0].set(-0.35, wy, 0.2)
      curvePts3[1].set(-W * 0.55, wy + 0.32 + wWave, 1.15)
      curvePts3[2].set(-W * 1.25, wy - 0.38 - wWave * 0.6, 1.85)
      agregarCadenaRoller(curvePts3, shootReveal, linkScale, 0)

      curvePts3[0].set(0.35, wy, 0.2)
      curvePts3[1].set(W * 0.55, wy - 0.28 - wWave, 1.15)
      curvePts3[2].set(W * 1.25, wy + 0.36 + wWave * 0.6, 1.85)
      agregarCadenaRoller(curvePts3, shootReveal, linkScale, 1)

      curvePts3[0].set(-0.2, wy - 0.45, 0.2)
      curvePts3[1].set(-W * 0.62 + wWave * 0.4, lerp(wy - 0.6, -H * 0.95, 0.55), 1.3)
      curvePts3[2].set(-W * 1.2 - wWave * 0.3, -H * 1.3, 2.0)
      agregarCadenaRoller(curvePts3, shootReveal, linkScale, 0)
    }

    // ACTO 3 (Zona Negra #0D0D0D): Cadena roller escultórica cruzando en primer plano
    const darkChainAlpha = smoothstep(0.35, 0.85, smDark) * (1 - smoothstep(0.18, 0.82, smRed))
    if (darkChainAlpha > 0.01) {
      const sw1 = Math.sin(t * 1.65) * 0.14 + inertia * 0.4
      const sw2 = Math.cos(t * 1.35 + 1.0) * 0.14 - inertia * 0.3
      const zFront = 1.65 + releaseZ

      curvePts4[0].set(-W * 1.2, -H * 0.66 + sw1 * 0.45 + releaseLift, zFront - 0.3)
      curvePts4[1].set(-W * 0.38, -H * 0.8 + sw2 * 0.65 + releaseLift, zFront + 0.6)
      curvePts4[2].set(W * 0.36, -H * 0.84 + sw1 * 0.7 + releaseLift, zFront + 0.8)
      curvePts4[3].set(W * 1.2, -H * 0.68 + sw2 * 0.45 + releaseLift, zFront - 0.15)
      agregarCadenaRoller(curvePts4, darkChainAlpha, linkScale * (esMovil ? 1.02 : 1.08), 0)

      curvePts3[0].set(W * 1.18, H * 0.72 - sw2 * 0.4 + releaseLift, zFront - 0.6)
      curvePts3[1].set(W * 0.95, H * 0.25 + sw1 * 0.45 + releaseLift, zFront + 0.2)
      curvePts3[2].set(W * 1.16, -H * 0.18 - sw1 * 0.35 + releaseLift, zFront - 0.3)
      agregarCadenaRoller(curvePts3, darkChainAlpha, linkScale * 0.86, 1)
    }

    // ACTO 4 (Zona Roja #D00A0A -> #7C0505): Cadenas serpenteantes verticales y horizontales
    const redChainAlpha = smoothstep(0.12, 0.75, smRed)
    if (redChainAlpha > 0.01) {
      const rw1 = Math.sin(t * 1.75) * 0.16 + inertia * 0.45
      const rw2 = Math.cos(t * 1.45 + 0.9) * 0.14 - inertia * 0.35
      const zRed = 1.7 + releaseZ
      const edgeX = esMovil ? W * 0.88 : W * 0.84
      // Móvil: la cadena izquierda sale casi fuera del borde para no pasar detrás de
      // la "T" de "TODO", la "S" de "Service" ni la "a" de "asesoramiento" (section.ta)
      const bordeIzqX = esMovil ? W * 1.14 : edgeX
      const vaivenIzq = esMovil ? 0.3 : 1

      curvePts4[0].set(-bordeIzqX + rw1 * 0.4 * vaivenIzq, H * 1.25 + releaseLift, zRed - 0.3)
      curvePts4[1].set(-bordeIzqX + 0.28 * vaivenIzq + rw2 * 0.5 * vaivenIzq, H * 0.36 + releaseLift, zRed + 0.45)
      curvePts4[2].set(-bordeIzqX - 0.16 * vaivenIzq + rw1 * 0.5 * vaivenIzq, -H * 0.38 + releaseLift, zRed + 0.35)
      curvePts4[3].set(-bordeIzqX + 0.18 * vaivenIzq + rw2 * 0.4 * vaivenIzq, -H * 1.25 + releaseLift, zRed - 0.2)
      agregarCadenaRoller(curvePts4, redChainAlpha, linkScale * 0.96, 0)

      curvePts5[0].set(-W * 1.2, -H * 0.78 + rw2 * 0.4 + releaseLift, zRed + 0.2)
      curvePts5[1].set(-W * 0.22, -H * 0.86 - rw1 * 0.45 + releaseLift, zRed + 0.65)
      curvePts5[2].set(edgeX - 0.12 + rw1 * 0.4, -H * 0.74 + releaseLift, zRed + 0.5)
      curvePts5[3].set(edgeX + 0.14 - rw2 * 0.4, H * 0.38 + releaseLift, zRed + 0.25)
      curvePts5[4].set(edgeX - 0.08 + rw1 * 0.3, H * 1.25 + releaseLift, zRed - 0.3)
      agregarCadenaRoller(curvePts5, redChainAlpha, linkScale * 0.94, 1)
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
    scene.environment = null
    renderer.dispose()
    renderer.forceContextLoss()
  }

  return { resize, render, dispose }
}
