/**
 * Arte 3D fiel del showroom Punto Bici (e56b0c5 + 50ce92c + 7f46b4e):
 * - 13 góndolas PBR + bicicletas exhibidas + Noe y Juan + luminarias de techo
 * - Fachada real (piedra laja procedural, voladizo rojo, cartel luminoso, marcos negros, bicicletero exterior)
 * - Interior cálido (yeso procedural, maderas/cerámicos cálidos) y paleta roja calibrada para ACESFilmic
 * Encapsulado en fábrica para lifecycle WebGL limpio y dispose sin leaks.
 */
import * as THREE from 'three'
import { GONDOLAS, type GondolaId, type GondolaMeta } from './gondolas.ts'
import {
  buildExteriorEnv as buildExteriorEnvImpl,
  buildNachoAndChair as buildNachoAndChairImpl,
  buildGoogleReviewsWall as buildGoogleReviewsWallImpl,
  buildShopPolish as buildShopPolishImpl,
  type NachoRig,
  type GoogleReviewsRef,
  type EnvAnimRef,
} from './escena-entorno.ts'

export type { NachoRig, GoogleReviewsRef, EnvAnimRef }

export type SectionAnchorRef = {
  id: GondolaId
  group: THREE.Group
  groups?: THREE.Group[]
  anchor: THREE.Object3D
  anchors?: THREE.Object3D[]
  localOffset: THREE.Vector3
}

export type StaffRef = {
  group: THREE.Group
  upper: THREE.Group
  head: THREE.Group
  mouth: THREE.Mesh
  eyes: THREE.Group[]
  rightArm: THREE.Group
  leftArm: THREE.Group
  isFemale: boolean
}

export const STAFF_DIALOG: Record<'noe' | 'juan', { role: string; text: string }> = {
  noe: {
    role: 'Noe · Atención al cliente · Punto Bici',
    text: '¡Hola! ¿Cómo están? Me llamo Noe y esta es la web de Punto Bici. ¡Podés consultarme cualquier cosa!',
  },
  juan: {
    role: 'Juan · Taller & Repuestos · Punto Bici',
    text: '¡Buenas! Soy Juan, del taller de Punto Bici. Tocá cualquier góndola para ver repuestos, precios y fotos reales, o agregá directo al carrito.',
  },
}

export function V(x: number, y: number, z: number) {
  return new THREE.Vector3(x, y, z)
}

export function crearEscenaShowroom(scene: THREE.Scene) {
  const doorMeshes: THREE.Mesh[] = []
  let glowMesh: THREE.Mesh | null = null
  let abiertoMat: THREE.MeshStandardMaterial | null = null

const FLOOR = 30, CEIL = 189, UPPER = 195;
const DOOR = new THREE.Vector3(737.7, 72, -814.5);
const EXT = { pos: new THREE.Vector3(1230, 290, -330), tgt: new THREE.Vector3(700, 125, -800) };
const INT = { pos: new THREE.Vector3(665, 114, -848), tgt: new THREE.Vector3(665, 68, -1350) };
const STAFF_CAM = { pos: new THREE.Vector3(665, 92, -1192), tgt: new THREE.Vector3(665, 82, -1344) };

// ---------- canvas textures ----------
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d')!;
  if (ctx) draw(ctx, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const FONT = 'Arial, Helvetica, sans-serif';
function fasciaTex() {
  return canvasTex(2048, 220, (g, w, h) => {
    g.fillStyle = '#C8102E'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#111'; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8);
    g.textBaseline = 'middle';
    g.font = 'italic 900 92px ' + FONT; g.fillStyle = '#fff';
    g.fillText('PUNTO', 70, 78);
    g.font = 'italic 900 150px ' + FONT;
    g.fillText('BICI', 360, 74);
    g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(760, 28, 6, 100);
    g.font = '800 52px ' + FONT; g.fillStyle = '#111';
    g.fillText('SERVICE   ·   REPUESTOS', 800, 62);
    g.fillStyle = '#fff'; g.font = '800 46px ' + FONT;
    g.fillText('BICICLETERÍA · TALLER · COLÓN Y NEUQUÉN', 800, 118);
    g.fillStyle = '#111'; g.fillRect(70, 168, 1900, 3);
    g.fillStyle = '#fff'; g.font = '800 36px ' + FONT;
    g.fillText('WhatsApp 2233 469795', 70, 196);
  });
}
function posterService() {
  return canvasTex(768, 1024, (g, w, h) => {
    g.fillStyle = '#C8102E'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; g.fillRect(28, 28, w - 56, h - 56);
    g.fillStyle = '#C8102E'; g.fillRect(28, 28, w - 56, 300);
    g.textAlign = 'center'; g.fillStyle = '#fff';
    g.font = 'italic 900 110px ' + FONT; g.fillText('PUNTO', w / 2, 140);
    g.font = 'italic 900 150px ' + FONT; g.fillText('BICI', w / 2, 270);
    g.fillStyle = '#111'; g.font = '900 120px ' + FONT; g.fillText('SERVICE', w / 2, 450);
    g.fillStyle = '#C8102E'; g.fillText('COMPLETO', w / 2, 575);
    g.fillStyle = '#111'; g.font = '900 150px ' + FONT; g.fillText('$39.000', w / 2, 760);
    g.fillStyle = '#C8102E'; g.fillRect(90, 850, w - 180, 90);
    g.fillStyle = '#fff'; g.font = '800 44px ' + FONT; g.fillText('INCLUYE LIMPIEZA Y AJUSTES', w / 2, 896);
  });
}
function posterQuote() {
  return canvasTex(1024, 320, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#C8102E'; g.fillRect(0, 0, 26, h); g.fillRect(w - 26, 0, 26, h);
    g.textAlign = 'center'; g.fillStyle = '#111';
    g.font = '900 92px ' + FONT; g.fillText('PRESUPUESTO', w / 2, 90);
    g.fillStyle = '#C8102E'; g.fillText('SIN CARGO', w / 2, 180);
    g.fillStyle = '#111'; g.font = '800 62px ' + FONT; g.fillText('WhatsApp 2233 469795', w / 2, 262);
  });
}
function labelTex(text: string, promo = false) {
  return canvasTex(1024, 160, (g, w, h) => {
    g.fillStyle = promo ? '#C8102E' : '#151515'; g.fillRect(0, 0, w, h);
    g.fillStyle = promo ? '#FFD64A' : '#C8102E'; g.fillRect(0, h - 18, w, 18);
    if (promo) { g.fillStyle = '#111'; g.fillRect(0, 0, w, 12); }
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const up = promo ? '★ ' + text.toUpperCase() + ' ★' : text.toUpperCase();
    let size = 82; g.font = '900 ' + size + 'px ' + FONT;
    while (g.measureText(up).width > w - 64 && size > 28) { size -= 4; g.font = '900 ' + size + 'px ' + FONT; }
    g.fillText(up, w / 2, h / 2 - 4);
  });
}
function emblemTex() {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#C8102E'; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    g.font = 'italic 900 70px ' + FONT; g.fillText('PUNTO', w / 2, 80);
    g.font = 'italic 900 100px ' + FONT; g.fillText('BICI', w / 2, 175);
  });
}
function nameBadgeTex(name: string, role: string, accent = '#C8102E') {
  return canvasTex(512, 160, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.fillStyle = accent; g.fillRect(0, 0, w, 24);
    g.fillStyle = '#151515'; g.fillRect(0, h - 10, w, 10);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#111'; g.font = '900 66px ' + FONT; g.fillText(name.toUpperCase(), w / 2, 78);
    g.fillStyle = accent; g.font = '800 28px ' + FONT; g.fillText(role.toUpperCase(), w / 2, 128);
  });
}
function chestBadgeTex(name: string) {
  return canvasTex(256, 96, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#C8102E'; g.fillRect(0, 0, 22, h);
    g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 48px ' + FONT; g.fillText(name.toUpperCase(), w / 2 + 8, h / 2 + 2);
  });
}

// ---------- PBR materials ----------
const M = {
  red: new THREE.MeshPhysicalMaterial({ color: '#b0060c', roughness: 0.28, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.12 }),
  bikeBlack: new THREE.MeshPhysicalMaterial({ color: '#1a1b1f', roughness: 0.24, metalness: 0.14, clearcoat: 0.85, clearcoatRoughness: 0.15 }),
  redMatte: new THREE.MeshPhysicalMaterial({ color: '#85030f', roughness: 0.7, specularIntensity: 0.35 }),
  redFabric: new THREE.MeshPhysicalMaterial({ color: '#72020d', roughness: 0.88, specularIntensity: 0.25 }),
  black: new THREE.MeshStandardMaterial({ color: '#181818', roughness: 0.52, metalness: 0.22 }),
  blackMatte: new THREE.MeshStandardMaterial({ color: '#202022', roughness: 0.82 }),
  blackGloss: new THREE.MeshPhysicalMaterial({ color: '#191a1d', roughness: 0.25, metalness: 0.1, clearcoat: 0.9, clearcoatRoughness: 0.14 }),
  tire: new THREE.MeshStandardMaterial({ color: '#1c1c1e', roughness: 0.92 }),
  silver: new THREE.MeshPhysicalMaterial({ color: '#cccfd3', metalness: 0.94, roughness: 0.26, anisotropy: 0.7, envMapIntensity: 1.45 }),
  chrome: new THREE.MeshStandardMaterial({ color: '#e6e8ec', metalness: 0.98, roughness: 0.12, envMapIntensity: 1.6 }),
  alum: new THREE.MeshPhysicalMaterial({ color: '#d4d7dc', metalness: 0.88, roughness: 0.3, anisotropy: 0.8, envMapIntensity: 1.35 }),
  white: new THREE.MeshStandardMaterial({ color: '#e9e0d2', roughness: 0.5 }),
  whiteGloss: new THREE.MeshPhysicalMaterial({ color: '#ebe2d4', roughness: 0.28, clearcoat: 0.95, clearcoatRoughness: 0.12 }),
  whiteShelf: new THREE.MeshStandardMaterial({ color: '#e5d8c4', roughness: 0.6 }),
  shelfBack: new THREE.MeshStandardMaterial({ color: '#e6d8c3', roughness: 0.74 }),
  blue: new THREE.MeshPhysicalMaterial({ color: '#304f78', roughness: 0.26, metalness: 0.15, clearcoat: 0.85, clearcoatRoughness: 0.15 }),
  amber: new THREE.MeshStandardMaterial({ color: '#b87932', roughness: 0.65 }),
  yellow: new THREE.MeshStandardMaterial({ color: '#d5ae50', roughness: 0.5 }),
  box1: new THREE.MeshStandardMaterial({ color: '#d9c7a3', roughness: 0.84 }),
  box2: new THREE.MeshPhysicalMaterial({ color: '#78030e', roughness: 0.74, specularIntensity: 0.3 }),
  box3: new THREE.MeshStandardMaterial({ color: '#2b2b2e', roughness: 0.68 }),
  box4: new THREE.MeshStandardMaterial({ color: '#e3d8c6', roughness: 0.68 }),
  rubber: new THREE.MeshStandardMaterial({ color: '#242426', roughness: 0.94 }),
  skinNoe: new THREE.MeshStandardMaterial({ color: '#f0c4a8', roughness: 0.72 }),
  skinJuan: new THREE.MeshStandardMaterial({ color: '#e6b797', roughness: 0.74 }),
  hairDark: new THREE.MeshStandardMaterial({ color: '#2a1d17', roughness: 0.76 }),
  jeans: new THREE.MeshStandardMaterial({ color: '#293548', roughness: 0.88 }),
  ledPanel: new THREE.MeshStandardMaterial({ color: '#fff1dc', emissive: '#ffd9a8', emissiveIntensity: 1.15, roughness: 0.2 }),
  ledSpot: new THREE.MeshStandardMaterial({ color: '#ffeccf', emissive: '#ffd9a8', emissiveIntensity: 1.35, roughness: 0.15 }),
  mouthDark: new THREE.MeshStandardMaterial({ color: '#5c2320', roughness: 0.62 }),
};

function tube(a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material, seg = 12) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = true;
  return m;
}
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------- bicycle helper (units inches, faces +X) ----------
function wheel(R: number, spokes = 24) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TorusGeometry(R - 1.1, 1.15, 10, 42), M.tire));
  g.add(new THREE.Mesh(new THREE.TorusGeometry(R - 2.4, 0.55, 8, 42), M.silver));
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 3.6, 12), M.silver);
  hub.rotation.x = Math.PI / 2; g.add(hub);
  const pos = [];
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2, b = a + 0.25 * (i % 2 ? 1 : -1);
    const side = i % 2 ? 1.4 : -1.4;
    pos.push(Math.cos(a) * 0.9, Math.sin(a) * 0.9, side, Math.cos(b) * (R - 2.6), Math.sin(b) * (R - 2.6), 0);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.add(new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: '#b9bdc1' })));
  const rotor = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.28, 6, 24), M.chrome);
  rotor.position.z = 1.9; g.add(rotor);
  g.traverse(o => { if (o instanceof THREE.Mesh) o.castShadow = true; });
  return g;
}

function makeBike({ color = M.red as THREE.Material, mtb = true }: { color?: THREE.Material; mtb?: boolean } = {}) {
  const b = new THREE.Group();
  const R = mtb ? 13.5 : 13.8;
  const rear = V(-21, R, 0), front = V(22, R, 0);
  const wr = wheel(R); wr.position.copy(rear); b.add(wr);
  const wf = wheel(R); wf.position.copy(front); b.add(wf);
  const bb = V(-3, 11.5, 0);
  const seatTop = V(-9, mtb ? 31 : 32.5, 0), seatBase = V(-7.5, 25, 0);
  const headTop = V(14.5, mtb ? 32 : 33.5, 0), headBot = V(15.8, 26.5, 0);
  const T = 1.15;
  b.add(tube(bb, seatTop, T, color));
  b.add(tube(seatBase, headTop, T, color));
  b.add(tube(bb, headBot, 1.35, color));
  b.add(tube(headTop, headBot, 1.5, color));
  for (const s of [-1.6, 1.6]) {
    b.add(tube(V(bb.x, bb.y, s), V(rear.x, rear.y, s * 0.8), 0.6, color, 8));
    b.add(tube(V(seatTop.x, seatTop.y - 1, s), V(rear.x, rear.y, s * 0.8), 0.5, color, 8));
  }
  b.add(tube(headBot, V(17.5, 22, 0), 1.1, mtb ? M.black : M.silver));
  for (const s of [-1.7, 1.7]) b.add(tube(V(17.5, 22, s), V(front.x, front.y, s), mtb ? 1.0 : 0.55, mtb ? M.black : M.silver, 8));
  b.add(tube(seatTop, V(-10, 35.5, 0), 0.6, M.silver, 8));
  const saddle = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), M.black);
  saddle.scale.set(5.2, 1.1, 2.4); saddle.position.set(-10.8, 36.3, 0); b.add(saddle);
  b.add(tube(headTop, V(17.5, mtb ? 33.5 : 35, 0), 0.7, M.silver, 8));
  const stemClamp = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.2, 10), M.chrome);
  stemClamp.rotation.x = Math.PI / 2;
  stemClamp.position.set(17.5, mtb ? 33.8 : 35.2, 0);
  b.add(stemClamp);
  const hy = mtb ? 33.8 : 35.2;
  if (mtb) {
    b.add(tube(V(17.5, hy, -11), V(17.5, hy, 11), 0.55, M.black, 8));
    for (const s of [-1, 1]) b.add(tube(V(17.5, hy, s * 7.5), V(17.5, hy, s * 11.2), 0.85, M.rubber, 8));
  } else {
    b.add(tube(V(17.5, hy, -8), V(17.5, hy, 8), 0.55, M.chrome, 8));
    for (const s of [-1, 1]) {
      b.add(tube(V(17.5, hy, s * 8), V(14.5, hy - 1, s * 9.5), 0.55, M.chrome, 8));
      b.add(tube(V(14.5, hy - 1, s * 9.5), V(13.5, hy - 6, s * 9.5), 0.8, M.rubber, 8));
    }
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.35, 6, 24), M.silver);
  ring.position.copy(bb); ring.position.z = 2.2; b.add(ring);
  b.add(tube(V(bb.x, bb.y, 2.6), V(bb.x + 4.5, bb.y - 5, 2.6), 0.5, M.black, 8));
  b.add(tube(V(bb.x, bb.y, -2.6), V(bb.x - 4.5, bb.y + 5, -2.6), 0.5, M.black, 8));
  for (const [x, y, z] of [[bb.x + 4.5, bb.y - 5, 4.2], [bb.x - 4.5, bb.y + 5, -4.2]]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.8, 2.6), M.black); p.position.set(x, y, z); b.add(p);
  }
  const chain = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(bb.x, bb.y + 3.6, 2.2), V(rear.x, rear.y + 1.6, 2.2), V(rear.x, rear.y - 1.6, 2.2), V(bb.x, bb.y - 3.6, 2.2), V(bb.x, bb.y + 3.6, 2.2)]), new THREE.LineBasicMaterial({ color: '#8d9196' }));
  b.add(chain);
  const cass = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 1, 16), M.silver);
  cass.rotation.x = Math.PI / 2; cass.position.set(rear.x, rear.y, 2.2); b.add(cass);
  b.traverse(o => { if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = true; } });
  return b;
}
function stand(w = 26) {
  const s = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, 1.2, 12), M.black);
  base.position.y = 0.6; base.receiveShadow = true; base.castShadow = true; s.add(base);
  return s;
}


// ---------- 3D PBR prop builders for all 13 gondolas ----------
function makeHelmet(mat: THREE.Material) {
  const h = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(5.1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), mat);
  dome.scale.set(1.22, 0.88, 0.96); dome.position.y = 0.2; h.add(dome);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.48, 8, 24), M.blackMatte);
  rim.rotation.x = Math.PI / 2; rim.scale.set(1.22, 0.96, 1); rim.position.y = 0.55; h.add(rim);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 5.4), M.blackMatte);
  visor.position.set(5.4, 1.4, 0); visor.rotation.z = -0.18; h.add(visor);
  for (const dz of [-1.8, 0, 1.8]) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.55, 0.65), M.black);
    vent.position.set(0.6, 3.85 - Math.abs(dz) * 0.22, dz); h.add(vent);
  }
  return h;
}

function makeFloorPump(mat: THREE.Material) {
  const p = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.1, 5.2), M.black); base.position.y = 0.55; p.add(base);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.2, 18.5, 14), mat); barrel.position.y = 10.3; p.add(barrel);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 4.2, 10), M.chrome); rod.position.y = 21.2; p.add(rod);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 8.2, 10), M.black);
  handle.rotation.z = Math.PI / 2; handle.position.y = 23.1; p.add(handle);
  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.8, 16), M.white);
  gauge.rotation.x = Math.PI / 2; gauge.position.set(1.5, 3.6, 1.3); p.add(gauge);
  const gaugeRim = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.22, 6, 16), M.black);
  gaugeRim.position.set(1.5, 3.6, 1.7); p.add(gaugeRim);
  const hose = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.26, 6, 18, Math.PI * 1.1), M.rubber);
  hose.position.set(-1.6, 8.2, 0.4); hose.rotation.z = -0.35; p.add(hose);
  return p;
}

function makeSaddle(shellMat: THREE.Material, accentMat: THREE.Material | null = null) {
  const s = new THREE.Group();
  // Rear contoured wings
  const rear = new THREE.Mesh(new THREE.SphereGeometry(3.4, 16, 10), shellMat);
  rear.scale.set(1.15, 0.36, 1.05); rear.position.set(-2.2, 3.1, 0); s.add(rear);
  // Narrow elongated nose
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 2.35, 7.6, 12), shellMat);
  nose.rotation.z = Math.PI / 2; nose.scale.set(1, 1, 0.55); nose.position.set(2.3, 3.0, 0); s.add(nose);
  // Center ergonomic relief channel / stripe
  const channel = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, 1.0), accentMat || M.black);
  channel.position.set(-0.2, 4.15, 0); s.add(channel);
  // Twin chrome steel rails underneath
  for (const dz of [-1.05, 1.05]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 7.2, 8), M.chrome);
    rail.rotation.z = Math.PI / 2; rail.position.set(-0.2, 1.2, dz); s.add(rail);
    const postF = tube(V(3.2, 1.2, dz), V(4.2, 2.7, dz * 0.5), 0.22, M.chrome, 6); s.add(postF);
    const postR = tube(V(-3.6, 1.2, dz), V(-4.2, 2.7, dz), 0.22, M.chrome, 6); s.add(postR);
  }
  const standPin = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 1.4, 10), M.black);
  standPin.position.y = 0.7; s.add(standPin);
  s.rotation.y = 0.45;
  return s;
}

function makePedal(bodyMat: THREE.Material) {
  const p = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.2, 5.0), bodyMat); body.position.y = 2.0; p.add(body);
  const cut = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.28, 2.2), M.blackMatte); cut.position.y = 2.0; p.add(cut);
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 4.2, 10), M.chrome);
  spindle.rotation.z = Math.PI / 2; spindle.position.set(-4.6, 2.0, 0); p.add(spindle);
  for (const dx of [-2.1, 0, 2.1]) {
    for (const dz of [-1.9, 1.9]) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 6), M.chrome);
      pin.position.set(dx, 2.75, dz); p.add(pin);
    }
  }
  p.rotation.set(0.38, 0.25, 0);
  return p;
}

function stockShelf(g: THREE.Group, kind: string, W: number, D: number, ys: number[]) {
  const put = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number): T => { o.position.set(x, y, z); g.add(o); return o; };
  ys.forEach((y, row) => {
    if (kind === 'wheels') {
      for (let i = 0; i < 3; i++) {
        const x = -W / 2 + (i + 0.5) * (W / 3);
        if (row === 0) put(new THREE.Mesh(new THREE.TorusGeometry(8.5, 1.55, 10, 32), M.tire), x, y + 10.1, 0);
        else put(wheel(9.8, 20), x, y + 11.2, 0);
      }
    } else if (kind === 'hubs') {
      for (let i = 0; i < 4; i++) {
        const x = -W / 2 + (i + 0.5) * (W / 4);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 6.6, 14), row % 2 ? M.black : M.silver);
        hub.rotation.z = Math.PI / 2; put(hub, x, y + 2.4, 0);
        for (const s of [-1, 1]) {
          const fl = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.45, 14), M.silver);
          fl.rotation.z = Math.PI / 2; put(fl, x + s * 2.3, y + 2.4, 0);
        }
        const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 10.2, 8), M.chrome);
        axle.rotation.z = Math.PI / 2; put(axle, x, y + 2.4, 0);
      }
    } else if (kind === 'bearings') {
      for (let i = 0; i < 4; i++) {
        const x = -W / 2 + (i + 0.5) * (W / 4);
        put(new THREE.Mesh(new THREE.BoxGeometry(9.2, 7.2, 7), [M.box2, M.box4, M.box3][(i + row) % 3]), x, y + 3.6, 0);
        put(new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.68, 8, 18), M.chrome), x, y + 9.4, 1.5);
      }
    } else if (kind === 'drive') {
      for (let i = 0; i < 4; i++) {
        const x = -W / 2 + (i + 0.5) * (W / 4);
        if (row % 2 === 0) {
          const cass = new THREE.Group();
          for (let k = 0; k < 6; k++) {
            const c = new THREE.Mesh(new THREE.CylinderGeometry(4.8 - k * 0.48, 4.8 - k * 0.48, 0.35, 18), M.silver);
            c.position.y = k * 0.6; cass.add(c);
          }
          put(cass, x, y + 0.3, 0);
        } else {
          const coil = new THREE.Mesh(new THREE.TorusGeometry(4.1, 1.05, 8, 24), M.silver);
          coil.rotation.x = Math.PI / 2; put(coil, x, y + 1.2, 0);
        }
      }
    } else if (kind === 'brakes') {
      // Cables de Frenos y Cambios + disc rotors & calipers
      for (let i = 0; i < 4; i++) {
        const x = -W / 2 + (i + 0.5) * (W / 4);
        if (row === 0) {
          const rotor = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 0.3, 24), M.chrome);
          rotor.rotation.x = Math.PI / 2; put(rotor, x, y + 5.5, -1);
          put(new THREE.Mesh(new THREE.BoxGeometry(3.1, 4.4, 2.4), M.black), x + 3.2, y + 2.2, 2.5);
        } else if (row === 1) {
          // Cable housing spools
          const spool = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 3.8, 18), i % 2 ? M.black : M.silver);
          spool.rotation.x = Math.PI / 2; put(spool, x, y + 4.8, 0);
          const core = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 4.1, 12), M.redMatte);
          core.rotation.x = Math.PI / 2; put(core, x, y + 4.8, 0);
        } else {
          // Coiled Bowden brake & shift cable loops
          for (let c = 0; c < 3; c++) {
            const loop = new THREE.Mesh(new THREE.TorusGeometry(4.1 + c * 0.45, 0.32, 6, 24), (i + c) % 2 ? M.black : M.silver);
            put(loop, x, y + 5.4, -1.6 + c * 1.4);
          }
        }
      }
    } else if (kind === 'tubes_bike') {
      for (let i = 0; i < 4; i++) {
        const x = -W / 2 + (i + 0.5) * (W / 4);
        if (row < 2) {
          const mat = [M.box2, M.box4, M.box3, M.box2][(i + row) % 4];
          put(new THREE.Mesh(new THREE.BoxGeometry(10.5, 11.5, 7.2), mat), x, y + 5.75, -1);
          const stripe = new THREE.Mesh(new THREE.BoxGeometry(10.6, 2.2, 7.3), mat === M.box2 ? M.white : M.redMatte);
          put(stripe, x, y + 7.5, -1);
        } else {
          // Rolled rubber bike inner tubes
          for (let r = 0; r < 2; r++) {
            const t = new THREE.Mesh(new THREE.TorusGeometry(3.8, 1.15, 10, 24), M.rubber);
            t.rotation.x = Math.PI / 2; put(t, x, y + 1.2 + r * 2.5, 0);
          }
        }
      }
    } else if (kind === 'tubes_moto') {
      for (let i = 0; i < 4; i++) {
        const x = -W / 2 + (i + 0.5) * (W / 4);
        if (row === 0) {
          // Heavy thick rolled moto rubber tubes
          const t = new THREE.Mesh(new THREE.TorusGeometry(5.1, 2.15, 12, 24), M.tire);
          t.rotation.x = Math.PI / 2; put(t, x, y + 2.2, 0);
          const t2 = new THREE.Mesh(new THREE.TorusGeometry(5.1, 2.15, 12, 24), M.tire);
          t2.rotation.x = Math.PI / 2; put(t2, x, y + 6.4, 0);
        } else {
          // Heavier moto inner-tube boxes (charcoal / amber / red)
          const bm = [M.box3, M.amber, M.box2, M.box3][(i + row) % 4];
          put(new THREE.Mesh(new THREE.BoxGeometry(12.2, 12.8, 9.2), bm), x, y + 6.4, 0);
          put(new THREE.Mesh(new THREE.BoxGeometry(12.3, 2.4, 9.3), M.yellow), x, y + 9.2, 0);
        }
      }
    } else if (kind === 'saddles') {
      // Bicycle saddles/seats (asientos/sillines de bici)
      const mats = [M.blackGloss, M.blackMatte, M.whiteGloss, M.blackGloss];
      const accs = [M.redMatte, M.black, M.redMatte, M.silver];
      for (let i = 0; i < 4; i++) {
        const x = -W / 2 + (i + 0.5) * (W / 4);
        const sd = makeSaddle(mats[(i + row) % 4], accs[(i + row) % 4]);
        put(sd, x, y + 0.2, 0);
      }
    } else if (kind === 'pumps') {
      if (row < 2) {
        const pMats = [M.red, M.black, M.silver, M.blue];
        for (let i = 0; i < 4; i++) {
          const x = -W / 2 + (i + 0.5) * (W / 4);
          put(makeFloorPump(pMats[(i + row) % 4]), x, y, 0);
        }
      } else {
        // Mini hand pumps arranged neatly
        for (let i = 0; i < 4; i++) {
          const x = -W / 2 + (i + 0.5) * (W / 4);
          const mini = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 13.5, 12), i % 2 ? M.alum : M.black);
          mini.rotation.z = Math.PI / 2; put(mini, x, y + 1.4, -1.5);
          const grip = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 4.2, 12), M.redMatte);
          grip.rotation.z = Math.PI / 2; put(grip, x + 5.2, y + 1.4, -1.5);
          put(new THREE.Mesh(new THREE.BoxGeometry(10, 4.5, 5), M.box4), x, y + 2.25, 3.8);
        }
      }
    } else if (kind === 'helmets') {
      const hMats = [M.red, M.blackGloss, M.whiteGloss, M.blue];
      for (let i = 0; i < 4; i++) {
        const x = -W / 2 + (i + 0.5) * (W / 4);
        const hm = makeHelmet(hMats[(i + row) % 4]);
        hm.rotation.y = (i % 2 ? 0.35 : -0.35);
        put(hm, x, y + 0.1, 0);
      }
    } else if (kind === 'pedals') {
      const pMats = [M.black, M.silver, M.red, M.blue];
      for (let i = 0; i < 4; i++) {
        const x = -W / 2 + (i + 0.5) * (W / 4);
        put(makePedal(pMats[(i + row) % 4]), x, y + 0.6, 0);
      }
    } else if (kind === 'offers') {
      // Featured promo items on low central island
      const n = 3;
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + (i + 0.5) * (W / n);
        if (row === 1) {
          if (i === 0) put(makeHelmet(M.red), x, y + 0.2, 0);
          else if (i === 1) put(makeSaddle(M.blackGloss, M.redMatte), x, y + 0.2, 0);
          else put(makeHelmet(M.whiteGloss), x, y + 0.2, 0);
        } else {
          const box = new THREE.Mesh(new THREE.BoxGeometry(14, 10, 10), i === 1 ? M.box2 : M.box3);
          put(box, x, y + 5, 0);
          const tag = new THREE.Mesh(new THREE.BoxGeometry(7, 3.2, 0.5), M.yellow);
          put(tag, x, y + 7.5, 5.3);
        }
      }
    } else {
      // Accesorios y Taller
      const n = Math.min(3, Math.floor(W / 22));
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + (i + 0.5) * (W / n);
        if (row === 1) {
          // Water bottle + LED light + U-lock
          const bottle = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 9.5, 14), i % 2 ? M.red : M.white);
          put(bottle, x - 3.5, y + 4.75, 0);
          const lock = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.65, 8, 20), M.black);
          put(lock, x + 3.5, y + 4.1, 0);
        } else {
          put(new THREE.Mesh(new THREE.BoxGeometry(13, 8.5, 9), [M.box2, M.box4, M.box3][(i + row) % 3]), x, y + 4.25, 0);
        }
      }
    }
  });
}

const shelfGroups: THREE.Group[] = [];
const gondolas: Partial<Record<GondolaId, THREE.Group>> = {};
const bikeGroups: THREE.Group[] = [];
const sectionAnchors: Partial<Record<GondolaId, SectionAnchorRef>> = {};

function makeShelf(sec: GondolaMeta, { W = 104, H = 88, D = 20, island = false }: { W?: number; H?: number; D?: number; island?: boolean } = {}) {
  const g = new THREE.Group();
  g.name = 'gondola_' + sec.id;
  g.userData.section = sec.id;
  const trimMat = sec.promo ? M.redMatte : M.whiteShelf;
  const side = new THREE.BoxGeometry(1.6, H, D);
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(side, trimMat);
    p.position.set(s * (W / 2 - 0.8), H / 2, 0);
    p.castShadow = true; p.receiveShadow = true; g.add(p);
  }
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 1.2), island ? M.whiteShelf : M.shelfBack);
  back.position.set(0, H / 2, island ? 0 : -D / 2 + 0.6);
  back.castShadow = true; back.receiveShadow = true; g.add(back);

  const ys = island ? [5, 29] : [4, 31, 58];
  for (const y of [...ys, H - 1.2]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(W, 1.4, D), M.whiteShelf);
    sh.position.set(0, y, 0); sh.castShadow = true; sh.receiveShadow = true; g.add(sh);
  }
  const kick = new THREE.Mesh(new THREE.BoxGeometry(W, 4, D - 1.5), M.redMatte);
  kick.position.set(0, 2, 0); kick.castShadow = true; g.add(kick);

  if (island) {
    // Stock both front and back faces of low central island
    const frontSlot = new THREE.Group(); frontSlot.position.z = D * 0.22;
    stockShelf(frontSlot, sec.kind, W - 6, D * 0.45, ys.map(y => y + 0.7));
    g.add(frontSlot);
    const backSlot = new THREE.Group(); backSlot.position.z = -D * 0.22; backSlot.rotation.y = Math.PI;
    stockShelf(backSlot, sec.kind, W - 6, D * 0.45, ys.map(y => y + 0.7));
    g.add(backSlot);
  } else {
    stockShelf(g, sec.kind, W - 5, D, ys.map(y => y + 0.7));
  }

  // Header sign
  const sw = W * 0.94, sh = sw * 160 / 1024;
  const signTex = labelTex(sec.label, !!sec.promo);
  const signMat = new THREE.MeshBasicMaterial({ map: signTex });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), signMat);
  sign.position.set(0, H + sh * 0.56, island ? 1.1 : D / 2 - 0.5);
  g.add(sign);
  if (island) {
    const signBackFace = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), signMat);
    signBackFace.rotation.y = Math.PI;
    signBackFace.position.set(0, H + sh * 0.56, -1.1);
    g.add(signBackFace);
  }
  const signBox = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, island ? 2 : 1), sec.promo ? M.redMatte : M.black);
  signBox.position.set(0, H + sh * 0.56, island ? 0 : D / 2 - 1.1);
  g.add(signBox);

  // Hit volume
  const hit = new THREE.Mesh(new THREE.BoxGeometry(W, H + sh + 4, D), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(0, (H + sh + 4) / 2, 0);
  hit.userData.section = sec.id;
  g.add(hit);

  g.traverse(o => {
    if (o instanceof THREE.Mesh) {
      o.userData.section = sec.id;
      if (o.material.visible !== false) o.castShadow = true;
    }
  });
  // Clean lightweight anchor above/in front of gondola for proximity highlight & floating price tag
  const anchor = new THREE.Object3D();
  anchor.name = 'ancla_' + sec.id;
  anchor.position.set(0, H + sh + 8, island ? 0 : D / 2 + 4);
  g.add(anchor);
  g.userData.highlightAnchor = anchor;
  g.userData.labelAnchor = anchor;
  g.userData.sign = sign;
  g.userData.signBox = signBox;
  g.userData.island = island;
  shelfGroups.push(g);
  gondolas[sec.id] = g;
  sectionAnchors[sec.id] = { id: sec.id, group: g, anchor, localOffset: anchor.position.clone() };
  return g;
}

// ---------- ceiling LED panels & track spotlights ----------
function buildCeilingFixtures() {
  const ceilGroup = new THREE.Group();
  ceilGroup.name = 'ceiling_fixtures';

  // 2x3 grid of sleek recessed/surface LED panels on ceiling (y = CEIL = 189)
  const xs = [565, 765];
  const zs = [-960, -1180, -1380];
  for (const x of xs) {
    for (const z of zs) {
      const fx = new THREE.Group();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(62, 2.2, 34), M.alum);
      frame.position.y = CEIL - 1.1; fx.add(frame);
      const diff = new THREE.Mesh(new THREE.PlaneGeometry(56, 28), M.ledPanel);
      diff.rotation.x = Math.PI / 2; diff.position.y = CEIL - 2.3; fx.add(diff);
      fx.position.set(x, 0, z);
      ceilGroup.add(fx);
    }
  }

  // Twin black track light rails along left & right aisles with angled cylindrical spotlights
  for (const [rx, aimX] of [[505, -0.45], [825, 0.45]]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 520), M.black);
    rail.position.set(rx, CEIL - 1.2, -1180);
    ceilGroup.add(rail);
    for (const sz of [-965, -1095, -1225, -1355]) {
      const sp = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 4.5, 8), M.black);
      stem.position.y = -2.2; sp.add(stem);
      const head = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.4, 6.2, 12), M.black);
      head.position.y = -5.8; head.rotation.z = aimX; sp.add(head);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(2.0, 12), M.ledSpot);
      lens.rotation.x = Math.PI / 2; lens.position.set(Math.sin(aimX) * 3.2, -8.5, 0);
      lens.rotation.y = aimX; sp.add(lens);
      sp.position.set(rx, CEIL - 1.8, sz);
      ceilGroup.add(sp);
    }
  }

  // Accent track rail over the white counter (Noe & Juan)
  const cRail = new THREE.Mesh(new THREE.BoxGeometry(116, 1.8, 2.6), M.black);
  cRail.position.set(665, CEIL - 1.2, -1295);
  ceilGroup.add(cRail);
  for (const cx of [625, 665, 705]) {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.4, 6.2, 12), M.black);
    head.position.set(cx, CEIL - 6.2, -1295); head.rotation.x = 0.25; ceilGroup.add(head);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(1.9, 12), M.ledSpot);
    lens.rotation.x = Math.PI / 2 + 0.25; lens.position.set(cx, CEIL - 9.2, -1295.8); ceilGroup.add(lens);
  }

  scene.add(ceilGroup);
  return ceilGroup;
}

// ---------- stylized 3D staff: Noe & Juan ----------
const staffGroups: THREE.Group[] = [];
const staffRefs: Record<string, StaffRef> = {};
function makeStaffCharacter({ id, name, role, isFemale, poloMat, skinMat, accentMat }: { id: 'noe' | 'juan'; name: string; role: string; isFemale: boolean; poloMat: THREE.Material; skinMat: THREE.Material; accentMat: THREE.Material }) {
  const g = new THREE.Group();
  g.name = 'staff_' + id;
  g.userData.staff = id;

  const hScale = isFemale ? 0.96 : 1.02;

  // Lower body (legs behind counter)
  for (const dx of [-3.6, 3.6]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.4, 34, 12), M.jeans);
    leg.position.set(dx, 17, 0); g.add(leg);
  }

  // Upper body animated rig
  const upper = new THREE.Group();
  upper.position.y = 34;
  g.add(upper);

  // Torso (Punto Bici polo) + smooth rounded shoulder cap
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(isFemale ? 6.5 : 7.7, isFemale ? 5.6 : 6.6, 20, 18), poloMat);
  torso.scale.set(1.18, 1, 0.74); torso.position.y = 10; upper.add(torso);
  const shCap = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 7.6 : 9.0, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), poloMat);
  shCap.scale.set(1.04, 0.36, 0.64); shCap.position.y = 19.6; upper.add(shCap);
  for (const sx of [-(isFemale ? 7.6 : 8.8), (isFemale ? 7.6 : 8.8)]) {
    const shJoint = new THREE.Mesh(new THREE.SphereGeometry(2.45, 12, 10), poloMat);
    shJoint.position.set(sx, 17.6, 0); upper.add(shJoint);
  }

  // Collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.85, 8, 18), accentMat);
  collar.rotation.x = Math.PI / 2; collar.position.y = 19.6; upper.add(collar);

  // Chest name badge
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.1), new THREE.MeshBasicMaterial({ map: chestBadgeTex(name) }));
  badge.position.set(3.2, 14.5, 5.25); upper.add(badge);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.2, 4.2, 12), skinMat);
  neck.position.y = 21.4; upper.add(neck);

  // Head group
  const head = new THREE.Group();
  head.position.y = 27.6;
  upper.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(5.6, 22, 18), skinMat);
  skull.scale.set(0.95, 1.05, 0.96); head.add(skull);

  // Eyes + specular highlights (grouped for clean blinking) + eyebrows + smile
  const eyes: THREE.Group[] = [];
  for (const dx of [-1.95, 1.95]) {
    const eyeGrp = new THREE.Group();
    eyeGrp.name = id + (dx < 0 ? '_eye_L' : '_eye_R');
    eyeGrp.position.set(dx, 0.7, 4.95);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 10), M.black);
    eyeGrp.add(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), M.white);
    glint.position.set(0.22, 0.22, 0.57); eyeGrp.add(glint);
    head.add(eyeGrp);
    eyes.push(eyeGrp);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.32, 0.3), M.hairDark);
    brow.position.set(dx, 2.05, 5.05); brow.rotation.z = dx < 0 ? 0.1 : -0.1; head.add(brow);
  }
  const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.5, 6, 10), M.mouthDark);
  mouth.name = id + '_mouth';
  mouth.rotation.z = Math.PI / 2;
  mouth.position.set(0, -1.62, 5.26);
  head.add(mouth);

  // Hair
  if (isFemale) {
    const hairTop = new THREE.Mesh(new THREE.SphereGeometry(5.95, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), M.hairDark);
    hairTop.position.set(0, 0.55, -0.35); head.add(hairTop);
    for (const dx of [-4.6, 4.6]) {
      const sideHair = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 10), M.hairDark);
      sideHair.scale.set(0.65, 2.2, 1.0); sideHair.position.set(dx, -1.5, 0.4); head.add(sideHair);
    }
    const pony = new THREE.Mesh(new THREE.SphereGeometry(2.8, 14, 12), M.hairDark);
    pony.scale.set(0.9, 1.75, 0.95); pony.position.set(0, -0.8, -6.2); pony.rotation.x = 0.3; head.add(pony);
  } else {
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(5.85, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), M.hairDark);
    hairCap.position.set(0, 0.85, -0.2); head.add(hairCap);
    const quiff = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.1, 3.6), M.hairDark);
    quiff.position.set(0, 5.1, 2.6); quiff.rotation.x = -0.22; head.add(quiff);
  }

  // Left arm (resting gently)
  const leftArm = new THREE.Group();
  leftArm.position.set(isFemale ? -8.4 : -9.6, 17.5, 0);
  const lSleeve = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.0, 7, 12), poloMat);
  lSleeve.position.y = -3.2; leftArm.add(lSleeve);
  const lFore = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.5, 11, 10), skinMat);
  lFore.position.set(0.4, -11, 2.2); lFore.rotation.x = -0.4; leftArm.add(lFore);
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(1.75, 10, 10), skinMat);
  lHand.position.set(0.6, -15.8, 4.4); leftArm.add(lHand);
  upper.add(leftArm);

  // Right arm (Noe waves friendly, Juan gestures)
  const rightArm = new THREE.Group();
  rightArm.position.set(isFemale ? 8.4 : 9.6, 17.5, 0);
  const rSleeve = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.0, 7, 12), poloMat);
  rSleeve.position.y = -3.2; rightArm.add(rSleeve);
  const rFore = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.5, 11, 10), skinMat);
  rFore.position.set(0, -10.6, 2.6); rFore.rotation.x = -0.45; rightArm.add(rFore);
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(1.75, 10, 10), skinMat);
  rHand.position.set(0, -15.4, 5.2); rightArm.add(rHand);
  if (isFemale) {
    rightArm.rotation.z = 2.45;
    rightArm.rotation.x = -0.25;
  } else {
    rightArm.rotation.z = -0.18;
    rightArm.rotation.x = -0.35;
  }
  upper.add(rightArm);

  // Clear floating name plaque above head
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 7.5),
    new THREE.MeshBasicMaterial({ map: nameBadgeTex(name, role, isFemale ? '#C8102E' : '#1b1b1b') })
  );
  plaque.position.set(0, 41.5, 1.5);
  upper.add(plaque);

  // Clickable hit volume
  const hit = new THREE.Mesh(new THREE.BoxGeometry(24, 72, 18), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(0, 36, 0);
  hit.userData.staff = id;
  g.add(hit);

  g.scale.setScalar(hScale);
  g.traverse(o => {
    if (o instanceof THREE.Mesh) {
      o.userData.staff = id;
      const mat = Array.isArray(o.material) ? o.material[0] : o.material;
      if (mat && mat.visible !== false) { o.castShadow = true; o.receiveShadow = true; }
    }
  });

  staffGroups.push(g);
  staffRefs[id] = { group: g, upper, head, mouth, eyes, rightArm, leftArm, isFemale };
  return g;
}


function addBrandOverlays() {
  const mk = (tex: THREE.Texture, w: number, h: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  };
  mk(posterQuote(), 94, 28.5, 821.8, 47.8, -813.4);
  mk(posterService(), 47, 44.5, 797.8, 91.4, -813.4);
}


// ---------- fachada real Punto Bici: piedra laja, voladizo rojo, cartel, marcos negros ----------
function rng32(seed: number) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function slateMaps() {
  const W = 512, H = 1024;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d')!;
  const bv = document.createElement('canvas'); bv.width = W; bv.height = H;
  const b = bv.getContext('2d')!;
  const rnd = rng32(20261228);
  g.fillStyle = '#3a3835'; g.fillRect(0, 0, W, H);
  b.fillStyle = '#202020'; b.fillRect(0, 0, W, H);
  const palette = [[150,148,142],[128,126,122],[166,160,150],[112,110,108],[140,132,122],[156,150,140],[120,118,116],[172,166,156],[134,128,120]];
  let y = 0;
  while (y < H) {
    const rh = 16 + Math.floor(rnd() * 22);
    let x = -Math.floor(rnd() * 60);
    while (x < W) {
      const sw = 50 + Math.floor(rnd() * 120);
      const c = palette[Math.floor(rnd() * palette.length)];
      const j = (rnd() - 0.5) * 18;
      const col = 'rgb(' + Math.round(c[0] + j) + ',' + Math.round(c[1] + j) + ',' + Math.round(c[2] + j * 0.8) + ')';
      const yy = y + (rnd() - 0.5) * 2;
      g.fillStyle = col; g.fillRect(x + 1.5, yy + 1.5, sw - 3, rh - 3);
      // stone grain streaks
      for (let k = 0; k < 7; k++) {
        g.fillStyle = 'rgba(' + (rnd() > 0.5 ? '255,255,255,' : '0,0,0,') + (0.04 + rnd() * 0.07).toFixed(3) + ')';
        g.fillRect(x + 2, yy + 2 + rnd() * (rh - 5), sw - 4, 0.8 + rnd() * 1.4);
      }
      // chipped lighter edge highlight on top of each stone
      g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x + 2, yy + 1.5, sw - 4, 1.6);
      const lum = Math.round(120 + (c[0] - 140) * 0.9 + rnd() * 30);
      b.fillStyle = 'rgb(' + lum + ',' + lum + ',' + lum + ')';
      b.fillRect(x + 1.5, yy + 1.5, sw - 3, rh - 3);
      for (let k = 0; k < 10; k++) {
        const v = Math.round(lum + (rnd() - 0.5) * 50);
        b.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
        b.fillRect(x + 2 + rnd() * (sw - 8), yy + 2 + rnd() * (rh - 4), 4 + rnd() * 18, 1);
      }
      x += sw;
    }
    y += rh;
  }
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(bv);
  for (const t of [map, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
  return { map, bump };
}

function plasterTex() {
  const S = 512;
  const cv = document.createElement('canvas'); cv.width = S; cv.height = S;
  const g = cv.getContext('2d')!;
  const rnd = rng32(777);
  g.fillStyle = '#dccdb4'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) {
    const r = 2 + rnd() * 16;
    g.fillStyle = rnd() > 0.5 ? 'rgba(255,248,232,' + (0.03 + rnd() * 0.06).toFixed(3) + ')' : 'rgba(120,98,70,' + (0.025 + rnd() * 0.05).toFixed(3) + ')';
    g.beginPath(); g.arc(rnd() * S, rnd() * S, r, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(90,72,50,0.05)';
    g.fillRect(rnd() * S, rnd() * S, 1.2, 1.2);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 2);
  t.anisotropy = 4;
  return t;
}

function gearPath(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, teeth: number) {
  g.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.78;
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath();
}

// Cartel real: PUNTO chico + BICI enorme itálica blanca con contorno oscuro,
// banda SERVICE | REPUESTOS con engranajes, WhatsApp verde + 2233 469795 con líneas de velocidad.
function signTex() {
  return canvasTex(2048, 1180, (g, w, h) => {
    g.fillStyle = '#D6001C'; g.fillRect(0, 0, w, h);
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, 'rgba(255,255,255,0.05)'); grd.addColorStop(1, 'rgba(0,0,0,0.05)');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);

    const italicText = (txt: string, x: number, baseline: number, font: string, skew: number) => {
      g.save();
      g.transform(1, 0, -skew, 1, 0, 0);
      const xx = x + baseline * skew;
      g.font = font; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
      g.strokeStyle = '#262628'; g.lineWidth = Math.max(10, parseInt(font.match(/(\d+)px/)?.[1] || '80', 10) * 0.045);
      g.strokeText(txt, xx, baseline);
      g.fillStyle = '#f3f3f3'; g.fillText(txt, xx, baseline);
      const width = g.measureText(txt).width;
      g.restore();
      return width;
    };
    // Top lockup: PUNTO (smaller) + BICI (huge), fitted to width
    g.font = '900 560px ' + FONT;
    const biciW = g.measureText('BICI').width;
    g.font = '900 230px ' + FONT;
    const puntoW = g.measureText('PUNTO').width;
    const gap = 50;
    const total = puntoW + gap + biciW;
    const left = (w - total) / 2 + 40;
    italicText('PUNTO', left, 470, '900 230px ' + FONT, 0.16);
    italicText('BICI', left + puntoW + gap, 560, '900 560px ' + FONT, 0.18);

    // middle band
    const by0 = 640, by1 = 880;
    g.fillStyle = 'rgba(140,0,18,0.30)'; g.fillRect(36, by0, w - 72, by1 - by0);
    g.fillStyle = '#f1f1f1'; g.fillRect(60, by0 - 8, w - 120, 7); g.fillRect(60, by1 + 2, w - 120, 7);
    const midY = (by0 + by1) / 2;
    const gear = (cx: number, cy: number, r: number) => {
      g.fillStyle = '#f0f0f0'; gearPath(g, cx, cy, r, 9); g.fill();
      g.fillStyle = '#b8001a'; g.beginPath(); g.arc(cx, cy, r * 0.40, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#f0f0f0'; g.lineWidth = r * 0.16;
      g.beginPath(); g.arc(cx, cy, r * 0.56, 0, Math.PI * 2); g.stroke();
    };
    g.textBaseline = 'middle'; g.textAlign = 'left';
    g.font = '900 150px ' + FONT;
    const servW = g.measureText('SERVICE').width;
    const repW = g.measureText('REPUESTOS').width;
    const gearR = 74;
    const blockW = gearR * 2 + 26 + servW + 70 + 10 + 70 + gearR * 2 + 26 + repW;
    let x = (w - blockW) / 2;
    gear(x + gearR, midY, gearR); x += gearR * 2 + 26;
    g.fillStyle = '#161616'; g.fillText('SERVICE', x, midY + 6); x += servW + 70;
    g.fillStyle = '#f1f1f1'; g.fillRect(x, by0 + 42, 10, by1 - by0 - 84); x += 10 + 70;
    gear(x + gearR, midY, gearR); x += gearR * 2 + 26;
    g.fillStyle = '#161616'; g.fillText('REPUESTOS', x, midY + 6);

    // bottom: speed lines + whatsapp + phone
    const py = 1020;
    const speed = (x0: number, x1: number) => {
      for (let i = 0; i < 4; i++) {
        const yy = py - 54 + i * 36;
        const inset = (i % 2) * 36;
        g.fillStyle = '#f4f4f4';
        g.fillRect(x0 + inset, yy, (x1 - x0) - inset, 12);
      }
    };
    g.font = '900 168px ' + FONT;
    const phoneW = g.measureText('2233 469795').width;
    const wr = 90;
    const groupW = wr * 2 + 36 + phoneW;
    const gx = (w - groupW) / 2;
    speed(80, gx - 50);
    speed(gx + groupW + 50, w - 80);
    const wx = gx + wr;
    g.fillStyle = '#25D366'; g.beginPath(); g.arc(wx, py, wr, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 12;
    g.beginPath(); g.arc(wx, py - 2, 46, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(wx - 34, py + 40); g.lineTo(wx - 52, py + 70); g.lineTo(wx - 4, py + 46); g.closePath(); g.fill();
    g.save(); g.translate(wx + 2, py - 2); g.rotate(-0.55);
    g.fillStyle = '#ffffff';
    g.beginPath(); g.roundRect(-30, -10, 60, 20, 10); g.fill();
    g.beginPath(); g.arc(-28, 0, 16, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(28, 0, 16, 0, Math.PI * 2); g.fill();
    g.restore();
    g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.font = '900 168px ' + FONT;
    g.fillText('2233 469795', gx + wr * 2 + 36, py + 6);
  });
}

function abiertoTex() {
  return canvasTex(512, 300, (g, w, h) => {
    g.fillStyle = '#f7f7f5'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c9c9c9'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#D6001C'; g.font = '900 120px ' + FONT;
    g.fillText('ABIERTO', w / 2, h / 2 - 28);
    g.fillStyle = '#222'; g.font = '700 44px ' + FONT;
    g.fillText('PUNTO BICI', w / 2, h / 2 + 78);
  });
}

function buildFacade() {
  const F = new THREE.Group();
  F.name = 'fachada_punto_bici';
  const redFascia = new THREE.MeshStandardMaterial({ color: '#b80714', roughness: 0.42, metalness: 0.06 });
  const trimMetal = new THREE.MeshPhysicalMaterial({ color: '#b9bdc2', metalness: 0.9, roughness: 0.32, anisotropy: 0.6, envMapIntensity: 1.3 });
  const soffit = new THREE.MeshStandardMaterial({ color: '#2b2b2d', roughness: 0.82, side: THREE.DoubleSide });
  const blackAlu = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.5, metalness: 0.38 });
  const sl = slateMaps();
  const slate = new THREE.MeshStandardMaterial({ map: sl.map, bumpMap: sl.bump, bumpScale: 1.6, roughnessMap: sl.bump, roughness: 0.88, metalness: 0.02 });

  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, shadow = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = shadow; m.receiveShadow = true;
    F.add(m);
    return m;
  };

  // --- stone pillars (piedra laja) flanking the glass entrance ---
  const pillar = (x0: number, x1: number) => {
    const cx = (x0 + x1) / 2, w = x1 - x0;
    const zBack = -821.2, zFront = -789.5;
    const core = box(w, 120, zFront - zBack, slate, cx, FLOOR + 60, (zBack + zFront) / 2);
    // scale texture so courses read as thin stacked slate
    core.material = slate;
    // cap stone
    box(w + 2.4, 3.2, zFront - zBack + 2.4, new THREE.MeshStandardMaterial({ color: '#8d8a84', roughness: 0.8 }), cx, 150 - 1.6, (zBack + zFront) / 2);
    // base plinth
    box(w + 1.6, 3, zFront - zBack + 1.6, new THREE.MeshStandardMaterial({ color: '#6f6c67', roughness: 0.86 }), cx, FLOOR + 1.5, (zBack + zFront) / 2);
  };
  // texture repeat per pillar face: handled by cloning material with repeats
  const slateFor = (rx: number, ry: number) => {
    const m = slate.clone();
    m.map = sl.map.clone(); m.bumpMap = sl.bump.clone(); m.roughnessMap = m.bumpMap;
    m.map.repeat.set(rx, ry); m.bumpMap.repeat.set(rx, ry);
    m.map.colorSpace = THREE.SRGBColorSpace;
    return m;
  };
  pillar(444.5, 480.5);
  pillar(851.5, 887.5);
  // assign repeats: pillar width ~36 -> ~1 tile, height 120 -> courses
  F.children.forEach((o) => { if (o instanceof THREE.Mesh && o.material === slate) o.material = slateFor(1.0, 3.2); });

  // --- red overhang / fascia ---
  // front face of canopy z=-778.8, y 147..195, x 450.6..929.8
  box(480.4, 48.4, 1.2, redFascia, 690.2, 170.9, -778.0);
  // thin metallic-grey top trim
  box(481.2, 3.0, 2.2, trimMetal, 690.2, 194.2, -777.6);
  // underside return of the red band (front lip)
  box(480.4, 1.0, 3.0, redFascia, 690.2, 147.2, -777.4);
  // dark charcoal soffit underneath the overhang
  // cielorraso oscuro siguiendo la curva inferior del voladizo
  const prof = [[-778.9, 145.6], [-781.2, 147.6], [-783.5, 146.2], [-785.5, 142.6], [-788, 134.6], [-791, 130.9], [-794, 128.7], [-797, 127.0], [-800, 125.9], [-804, 125.4], [-818, 125.3]];
  const pos = [];
  for (let i = 0; i < prof.length - 1; i++) {
    const [z0, y0] = prof[i], [z1, y1] = prof[i + 1];
    pos.push(458, y0, z0,  874, y0, z0,  874, y1, z1,   458, y0, z0,  874, y1, z1,  458, y1, z1);
  }
  const sofGeo = new THREE.BufferGeometry();
  sofGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  sofGeo.computeVertexNormals();
  const sof = new THREE.Mesh(sofGeo, soffit);
  sof.receiveShadow = true;
  F.add(sof);
  // red side cheeks of the canopy (left & right ends)
  box(1.2, 48.4, 42.5, redFascia, 450.0, 170.9, -799.8);
  box(1.2, 48.4, 42.5, redFascia, 930.4, 170.9, -799.8);
  // right building corner: red band continuing around the corner (foto: voladizo rojo en ochava)
  box(1.0, 44, 120, redFascia, 930.3, 170.5, -730);

  // --- sign centered above the entrance ---
  const signW = 116, signH = 45.5;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), new THREE.MeshBasicMaterial({ map: signTex(), toneMapped: false }));
  const signBottom = 171.2 - signH / 2;
  sign.position.set(737.7, signBottom + signH / 2, -777.1);
  sign.castShadow = true;
  F.add(sign);
  const signBack = box(signW + 1.5, signH + 1.5, 0.5, new THREE.MeshStandardMaterial({ color: '#8f0014', roughness: 0.6 }), 737.7, signBottom + signH / 2, -777.75);
  // hanging rods from soffit
  for (const sx of [-signW * 0.36, signW * 0.36]) {
    const top = signBottom + signH;
    if (149.6 > top) box(1.2, 149.6 - top, 1.2, blackAlu, 737.7 + sx, (149.6 + top) / 2, -807.6, false);
  }

  // --- matte-black aluminium mullions & frames ---
  const GZ = -813.2;
  const mull = [462, 510, 558, 606, 654, 702, 738, 774, 822, 870];
  for (const x of mull) box(2.6, 96, 2.2, blackAlu, x, FLOOR + 48, GZ);
  // door leaves get slightly wider stiles
  for (const x of [702, 738, 774]) box(3.4, 96, 2.6, blackAlu, x, FLOOR + 48, GZ + 0.2);
  // head rail & sill
  box(411, 4.2, 2.6, blackAlu, 666, 125.2, GZ);
  box(411, 3.2, 2.6, blackAlu, 666, 31.6, GZ);
  // transom rail above doors
  box(75, 3.0, 2.4, blackAlu, 738, 114.5, GZ);
  // black bottom kick panels on the double door
  box(33, 12, 1.6, blackAlu, 720, FLOOR + 6.5, GZ + 0.1);
  box(33, 12, 1.6, blackAlu, 756, FLOOR + 6.5, GZ + 0.1);
  // door handles
  for (const x of [733.5, 742.5]) box(1.1, 16, 1.4, M.silver, x, 70, GZ + 1.6, false);

  // ABIERTO on left door leaf (warm subtle pulsing glow driven by animation controller)
  abiertoMat = new THREE.MeshStandardMaterial({
    map: abiertoTex(),
    roughness: 0.45,
    emissive: new THREE.Color('#ffbe66'),
    emissiveIntensity: 0.32,
  });
  const ab = new THREE.Mesh(new THREE.PlaneGeometry(17, 10), abiertoMat);
  ab.name = 'cartel_abierto';
  ab.position.set(720, 74, -812.6);
  F.add(ab);

  // poster PUNTO BICI · SERVICE COMPLETO on the left sidelight
  const ps = new THREE.Mesh(new THREE.PlaneGeometry(40, 62), new THREE.MeshStandardMaterial({ map: posterService(), roughness: 0.55 }));
  ps.position.set(678, 80, -812.8);
  F.add(ps);

  scene.add(F);
  return F;
}

// ---------- bicicletero exterior con bicis 3D ----------
function buildBikeRack() {
  const R = new THREE.Group();
  R.name = 'bicicletero_exterior';
  const steel = new THREE.MeshStandardMaterial({ color: '#1b1b1d', roughness: 0.62, metalness: 0.45 });
  const zc = -742;
  const xs = [512, 540, 568, 596];
  const x0 = xs[0] - 12, x1 = xs[xs.length - 1] + 12;
  const add = <T extends THREE.Object3D>(m: T): T => { m.castShadow = true; m.receiveShadow = true; R.add(m); return m; };
  // base rails along X
  for (const z of [zc - 24, zc + 24]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 1.6, 1.6), steel);
    rail.position.set((x0 + x1) / 2, FLOOR + 0.8, z);
    add(rail);
  }
  // inverted-U hoops in the Y-Z plane, one per bike slot
  for (const x of xs) {
    const half = 17, top = 17, r = 1.1;
    for (const z of [zc - half, zc + half]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(r, r, top, 10), steel);
      leg.position.set(x, FLOOR + top / 2, z);
      add(leg);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.8, 4.2), steel);
      foot.position.set(x, FLOOR + 0.4, z);
      add(foot);
    }
    const bend = new THREE.Mesh(new THREE.TorusGeometry(half, r, 8, 24, Math.PI), steel);
    bend.rotation.y = Math.PI / 2;
    bend.position.set(x, FLOOR + top, zc);
    add(bend);
  }
  const brushed = new THREE.MeshPhysicalMaterial({ color: '#d5d8dc', metalness: 0.92, roughness: 0.3, anisotropy: 0.8, envMapIntensity: 1.4 });
  const bikes: [number, THREE.Material, boolean][] = [
    [xs[0] + 5, M.red, true],
    [xs[1] + 5, M.blackMatte, false],
    [xs[2] + 5, M.blue, true],
    [xs[3] + 5, brushed, false],
  ];
  bikes.forEach(([x, col, mtb], i) => {
    const bk = makeBike({ color: col, mtb });
    bk.name = 'bicicletero_bici_' + i;
    bk.rotation.y = -Math.PI / 2 + (i % 2 ? 0.04 : -0.03);
    bk.position.set(x, FLOOR, zc);
    R.add(bk);
  });
  scene.add(R);
  return R;
}

function buildInterior() {
  buildCeilingFixtures();

  // Focal white Punto Bici counter
  const counter = new THREE.Group();
  counter.name = 'counter_punto_bici';
  const body = new THREE.Mesh(new THREE.BoxGeometry(132, 40, 28), new THREE.MeshStandardMaterial({ color: '#dfd0ba', roughness: 0.62 }));
  body.position.y = 20; body.castShadow = true; body.receiveShadow = true; counter.add(body);
  const top = new THREE.Mesh(new THREE.BoxGeometry(138, 2.4, 32), new THREE.MeshStandardMaterial({ color: '#6b4a33', roughness: 0.42, metalness: 0.02 }));
  top.position.y = 41.2; top.castShadow = true; top.receiveShadow = true; counter.add(top);
  const band = new THREE.Mesh(new THREE.BoxGeometry(132.4, 3.2, 28.4), new THREE.MeshPhysicalMaterial({ color: '#56020b', roughness: 0.8, specularIntensity: 0.1, envMapIntensity: 0.3 }));
  band.position.y = 36; counter.add(band);
  const emblem = new THREE.Mesh(new THREE.PlaneGeometry(38, 19), new THREE.MeshBasicMaterial({ map: emblemTex(), color: '#ffffff', toneMapped: true }));
  emblem.position.set(0, 19, 14.2); counter.add(emblem);
  counter.position.set(665, FLOOR, -1315);
  scene.add(counter);

  // Noe & Juan behind the white counter
  const noe = makeStaffCharacter({ id: 'noe', name: 'Noe', role: 'Atención', isFemale: true, poloMat: M.redFabric, skinMat: M.skinNoe, accentMat: M.white });
  noe.position.set(636, FLOOR, -1346);
  noe.rotation.y = 0.14;
  scene.add(noe);

  const juan = makeStaffCharacter({ id: 'juan', name: 'Juan', role: 'Taller', isFemale: false, poloMat: M.blackMatte, skinMat: M.skinJuan, accentMat: M.redMatte });
  juan.position.set(694, FLOOR, -1346);
  juan.rotation.y = -0.14;
  scene.add(juan);

  // 13 Gondolas (zero wall clipping, wide aisles)
  const byId = (id: GondolaId) => GONDOLAS.find(s => s.id === id)!;
  const place = (id: GondolaId, pos: THREE.Vector3, rotY: number, opts: { W?: number; H?: number; D?: number; island?: boolean } = {}) => {
    const s = makeShelf(byId(id), opts);
    s.position.copy(pos);
    s.rotation.y = rotY;
    scene.add(s);
  };

  // Left wall (x = 458.7 -> center 469, depth 20 -> back 459, front 479)
  place('ruedas',        V(469, FLOOR, -965),  Math.PI / 2);
  place('camaras-bicis', V(469, FLOOR, -1095), Math.PI / 2);
  place('camaras-motos', V(469, FLOOR, -1225), Math.PI / 2);
  place('sillitas',      V(469, FLOOR, -1355), Math.PI / 2);

  // Right wall (x = 872.7 -> center 862, depth 20 -> back 872, front 852)
  place('cascos',     V(862, FLOOR, -965),  -Math.PI / 2);
  place('infladores', V(862, FLOOR, -1095), -Math.PI / 2);
  place('frenos',     V(862, FLOOR, -1225), -Math.PI / 2);
  place('pedales',    V(862, FLOOR, -1355), -Math.PI / 2);

  // Back wall (z = -1501.8 -> center -1491, depth 20 -> back -1501, front -1481)
  place('ejes',        V(545, FLOOR, -1491), 0);
  place('bolilleros',  V(665, FLOOR, -1491), 0);
  place('transmision', V(785, FLOOR, -1491), 0);

  // Central low promotional islands (wide side aisles + clear central sightline to Noe & Juan)
  place('ofertas',    V(606, FLOOR, -1080), 0, { W: 74, H: 52, D: 26, island: true });
  place('accesorios', V(724, FLOOR, -1080), 0, { W: 74, H: 52, D: 26, island: true });

  // Ground floor clickable display bikes (section = 'bicicletas')
  const gb: [number, number, THREE.Material, boolean, number][] = [
    [535, -885, M.red, true, 0.55],
    [795, -885, M.bikeBlack, false, -0.55],
    [800, -1425, M.blue, true, -0.5],
  ];
  const bikeAnchors: THREE.Object3D[] = [];
  gb.forEach(([x, z, col, mtb, ry], idx) => {
    const grp = new THREE.Group();
    grp.name = idx === 0 ? 'gondola_bicicletas' : 'display_bike_' + idx;
    grp.userData.section = 'bicicletas';
    const st = stand(); grp.add(st);
    const bk = makeBike({ color: col, mtb }); bk.position.y = 1.2; grp.add(bk);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(72, 46, 26), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(0, 23, 0); grp.add(hit);
    const bAnchor = new THREE.Object3D();
    bAnchor.name = idx === 0 ? 'ancla_bicicletas' : 'ancla_bicicletas_' + idx;
    bAnchor.position.set(0, 50, 0);
    grp.add(bAnchor);
    grp.userData.highlightAnchor = bAnchor;
    grp.userData.labelAnchor = bAnchor;
    grp.traverse(o => { if (o instanceof THREE.Mesh) o.userData.section = 'bicicletas'; });
    grp.position.set(x, FLOOR, z);
    grp.rotation.y = ry;
    scene.add(grp);
    bikeGroups.push(grp);
    bikeAnchors.push(bAnchor);
  });
  if (bikeGroups.length > 0 && bikeAnchors.length > 0) {
    sectionAnchors.bicicletas = {
      id: 'bicicletas',
      group: bikeGroups[0],
      groups: bikeGroups,
      anchor: bikeAnchors[0],
      anchors: bikeAnchors,
      localOffset: bikeAnchors[0].position.clone(),
    };
  }

  // Upper showroom display platform bikes
  const ub: [number, THREE.Material, boolean][] = [
    [520, M.red, true], [600, M.bikeBlack, false], [680, M.red, false], [760, M.blue, true], [840, M.bikeBlack, true],
  ];
  for (const [x, col, mtb] of ub) {
    const st = stand(); st.position.set(x, UPPER, -872); scene.add(st);
    const bk = makeBike({ color: col, mtb }); bk.position.set(x, UPPER + 1.2, -872); scene.add(bk);
  }

  // Door hit target
  const doorHit = new THREE.Mesh(new THREE.BoxGeometry(76, 88, 6), new THREE.MeshBasicMaterial({ visible: false }));
  doorHit.position.copy(DOOR); doorHit.userData.door = true; scene.add(doorHit); doorMeshes.push(doorHit);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(72, 84), new THREE.MeshBasicMaterial({ color: '#C8102E', transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide }));
  glow.position.set(DOOR.x, DOOR.y, DOOR.z + 1.2); scene.add(glow); glowMesh = glow;

}


  function aplicarMaterialesGLB(root: THREE.Object3D) {
    root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      o.castShadow = true
      o.receiveShadow = true
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      for (const m of mats) {
        if (!(m instanceof THREE.MeshStandardMaterial)) continue
        const n = m.name
        if (n === 'material_2') { m.map = null; m.color.set('#b60812'); m.roughness = 0.48 }
        else if (n === 'material_3') { m.map = posterQuote(); m.color.set('#ffffff') }
        else if (n === 'material_4') { m.map = posterService(); m.color.set('#ffffff') }
        else if (n === 'Color_A01') { m.color.set('#a80818'); m.roughness = 0.5 }
        else if (n === 'LightGray') { m.color.set('#d8c7ad'); m.map = plasterTex(); m.roughness = 0.86 }
        else if (n === 'material_0') { m.color.set('#d9cbb6'); m.roughness = 0.78 }
        else if (n === 'material') { m.color.set('#efe6d8'); m.roughness = 0.82 }
        else if (n === 'Tile_Ceramic_Natural') { m.color.set('#d6c3a8'); m.roughness = 0.6 }
        else if (n === 'LightGrey') { m.color.set('#e2d6c4'); m.roughness = 0.58 }
        else if (n === 'Dark_Brown_4') { m.color.set('#e5dac9'); m.roughness = 0.68 }
        else if (n === 'Color_G16') { m.color.set('#596b43'); m.roughness = 0.85 }
        else if (n === 'Charcoal') { m.color.set('#2a2a2a'); m.roughness = 0.6 }
        else if (n === 'Dark_Brown_5') {
          m.color.set('#c9d8e6'); m.roughness = 0.08; m.metalness = 0.1
          m.transparent = true; m.opacity = 0.28; m.depthWrite = false; m.side = THREE.DoubleSide
        }
        if (m.map) m.map.colorSpace = THREE.SRGBColorSpace
        m.needsUpdate = true
      }
    })
  }

  let nachoRef: NachoRig | null = null
  let googleReviewsRef: GoogleReviewsRef | null = null
  let cloudsRef: THREE.Group | null = null
  let plantsRef: THREE.Group | null = null
  let workshopWheelRef: THREE.Group | null = null
  let fanRef: THREE.Group | null = null
  let fanBladesRef: THREE.Group | null = null

  function buildExteriorEnv() {
    const res = buildExteriorEnvImpl(scene, FLOOR)
    cloudsRef = res.clouds
    plantsRef = res.plants
    return res
  }

  function buildNachoAndChair() {
    nachoRef = buildNachoAndChairImpl(scene, FLOOR, M, chestBadgeTex)
    return nachoRef
  }

  function buildGoogleReviewsWall() {
    googleReviewsRef = buildGoogleReviewsWallImpl(scene, M)
    return googleReviewsRef
  }

  function buildShopPolish() {
    const res = buildShopPolishImpl(scene, FLOOR, CEIL, M, wheel)
    workshopWheelRef = res.workshopWheel
    fanRef = res.fan
    fanBladesRef = res.fanBlades
    return res
  }

  function getEnvAnim(): EnvAnimRef | null {
    if (!cloudsRef || !plantsRef || !workshopWheelRef || !fanRef || !fanBladesRef) return null
    return {
      clouds: cloudsRef,
      plants: plantsRef,
      workshopWheel: workshopWheelRef,
      fan: fanRef,
      fanBlades: fanBladesRef,
    }
  }

  function getMouths() {
    return {
      nacho: nachoRef?.mouth ?? null,
      noe: staffRefs.noe?.mouth ?? null,
      juan: staffRefs.juan?.mouth ?? null,
    }
  }

  return {
    FLOOR,
    CEIL,
    UPPER,
    DOOR,
    EXT,
    INT,
    STAFF_CAM,
    M,
    shelfGroups,
    gondolas,
    bikeGroups,
    sectionAnchors,
    staffGroups,
    staffRefs,
    doorMeshes,
    getGlow: () => glowMesh,
    getAbiertoMat: () => abiertoMat,
    getNacho: () => nachoRef,
    getGoogleReviews: () => googleReviewsRef,
    getEnvAnim,
    getMouths,
    aplicarMaterialesGLB,
    addBrandOverlays,
    buildExteriorEnv,
    buildInterior,
    buildFacade,
    buildBikeRack,
    buildNachoAndChair,
    buildGoogleReviewsWall,
    buildShopPolish,
  }
}
