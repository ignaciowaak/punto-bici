
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import * as THREE from 'three'
import type * as ThreeNS from 'three'
import { buildClientes } from '../src/showroom/clientes-showroom.ts'
import { buildEntornoNoche } from '../src/showroom/entorno-noche.ts'
import { buildArbolNavidad, buildCampanita } from '../src/showroom/navidad-campanita.ts'
import { fusionarExtras } from '../src/showroom/fusionar-extras.ts'

const contexto = new Proxy({}, {
  get(_t, k) {
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop() {} })
    if (k === 'measureText') return () => ({ width: 10 })
    return () => {}
  },
})
;(globalThis as unknown as { document: unknown }).document = {
  createElement() { return { width: 0, height: 0, getContext: () => contexto, style: {} } },
}

test('los shaders de clientes y decoración conservan directivas y declaraciones válidas', async () => {
  (globalThis as unknown as { location: unknown }).location = { search: '' }
  const scene = new THREE.Scene()
  const clientes = buildClientes(scene)
  const navidad = buildArbolNavidad(scene, 30, '')
  const campanita = buildCampanita(scene)
  const noche = buildEntornoNoche(scene, 30, '?noche=1')
  fusionarExtras({
    clientes: clientes.map((c) => c.group),
    decoracion: [navidad.group!, campanita, noche.group],
    excluir: [noche.luna, navidad.estrella!, navidad.luces!],
    movil: false,
  })

  const resolver = (s: string): string => s.replace(/^[ \t]*#include +<([\w\d./]+)>/gm, (_m, nombre: string) => {
    const chunk = (THREE.ShaderChunk as Record<string, string>)[nombre]
    assert.notEqual(chunk, undefined, 'include desconocido: ' + nombre)
    return resolver(chunk)
  })

  const validar = (fuente: string, etapa: string) => {
    const limpio = fuente.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/\/\/[^\n]*/g, '')
    const pila: string[] = []
    limpio.split('\n').forEach((line, i) => {
      const t = line.trim()
      const dir = /^#\s*(include|endif|ifdef|ifndef|if|elif|else)\b(.*)$/.exec(t)
      if (dir) {
        const resto = dir[2].trim()
        const donde = etapa + ':' + (i + 1) + ': ' + t
        if (dir[1] === 'include') {
          assert.match(resto, /^<[\w\d./]+>$/, donde)
        } else if (dir[1] === 'endif' || dir[1] === 'else') {
          assert.equal(resto, '', donde)
          if (dir[1] === 'endif') assert.ok(pila.pop(), 'endif sin apertura en ' + donde)
          else assert.ok(pila.length > 0, 'else sin apertura en ' + donde)
        } else if (dir[1] === 'ifdef' || dir[1] === 'ifndef') {
          assert.match(resto, /^[A-Za-z_]\w*$/, donde)
          pila.push(dir[1])
        } else {
          // Una condición no debe terminar una expresión y continuar con código GLSL.
          assert.ok(!/[;{}]/.test(resto), donde)
          if (dir[1] === 'if') pila.push(dir[1])
          else assert.ok(pila.length > 0, donde)
        }
      } else if (t.includes('#')) {
        // Cualquier otra directiva debe ocupar su propia línea.
        const inline = t.search(/#\s*(include|endif|ifdef|ifndef|if|elif|else)\b/)
        if (inline > 0) assert.fail(etapa + ':' + (i + 1) + ': directiva mezclada con código: ' + t)
      }
    })
    assert.equal(pila.length, 0, etapa + ': preprocesador desbalanceado')
  }

  const materiales = new Set<ThreeNS.Material>()
  scene.traverse((o) => {
    const mesh = o as ThreeNS.Mesh
    if (mesh.isMesh && mesh.name.startsWith('fusion_')) {
      materiales.add(mesh.material as ThreeNS.Material)
      assert.equal(mesh.customDepthMaterial, undefined)
      assert.equal(mesh.customDistanceMaterial, undefined)
    }
  })
  assert.ok(materiales.size >= 1)


  type Diagnostico = { severity: string; message: string; name?: string; line?: number }
  type Validador = {
    validate(shaders: { name: string; source: string }[], opts: { target: string; limits?: Record<string, number> }): Promise<{ ok: boolean; diagnostics: Diagnostico[] }>
  }
  let validador: Validador | null = null
  const candidatos = ['@moreplease/glslang']
  if (process.env.PB_GLSLANG_MODULE) candidatos.unshift(pathToFileURL(process.env.PB_GLSLANG_MODULE).href)
  for (const c of candidatos) {
    try {
      validador = await import(c) as Validador
      break
    } catch {
      // Se usan las verificaciones estructurales si no hay compilador instalado.
    }
  }

  const reemplazarLuces = (s: string) => {
    const contadores: Record<string, number> = {
      NUM_SUN_LIGHTS: 0,
      NUM_DIR_LIGHTS: 1,
      NUM_SPOT_LIGHTS: 1,
      NUM_SPOT_LIGHT_MAPS: 0,
      NUM_SPOT_LIGHT_COORDS: 1,
      NUM_RECT_AREA_LIGHTS: 0,
      NUM_POINT_LIGHTS: 1,
      NUM_HEMI_LIGHTS: 0,
      NUM_SUN_LIGHT_SHADOWS: 0,
      NUM_DIR_LIGHT_SHADOWS: 1,
      NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS: 0,
      NUM_SPOT_LIGHT_SHADOWS: 1,
      NUM_POINT_LIGHT_SHADOWS: 0,
      NUM_LIGHT_PROBE_GRIDS: 0,
      NUM_CLIPPING_PLANES: 0,
      UNION_CLIPPING_PLANES: 0,
    }
    return s.replace(/\b(?:NUM_[A-Z_]+|UNION_CLIPPING_PLANES)\b/g, (m) => m in contadores ? String(contadores[m]) : m)
      // @moreplease/glslang reserva "average"; Three.js lo usa normalmente en WebGL.
      .replace(/\baverage\b/g, 'pbAverage')
      .replace(/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g,
        (_m, start: string, end: string, snippet: string) => {
          let out = ''
          for (let i = parseInt(start); i < parseInt(end); i++) {
            out += snippet.replace(/\[\s*i\s*\]/g, '[ ' + i + ' ]').replace(/UNROLLED_LOOP_INDEX/g, String(i))
          }
          return out
        })
  }

  const armar = (vertex: string, fragment: string, skinned: boolean, side: ThreeNS.Side) => {
    const comun = [
      '#version 300 es',
      'precision highp float;',
      'precision highp int;',
      'precision highp sampler2D;',
      'precision highp sampler2DArray;',
      'precision highp sampler2DShadow;',
      'precision highp samplerCube;',
      'precision highp samplerCubeShadow;',
      '#define STANDARD',
      '#define USE_COLOR',
      '#define USE_SHADOWMAP',
      '#define SHADOWMAP_TYPE_PCF',
      ...(skinned ? ['#define USE_SKINNING'] : []),
      ...(side === THREE.DoubleSide ? ['#define DOUBLE_SIDED'] : []),
      'uniform mat4 viewMatrix;',
      'uniform vec3 cameraPosition;',
      'uniform bool isOrthographic;',
    ]
    const v = [
      ...comun,
      '#define attribute in',
      '#define varying out',
      '#define texture2D texture',
      'uniform mat4 modelMatrix;',
      'uniform mat4 modelViewMatrix;',
      'uniform mat4 projectionMatrix;',
      'uniform mat3 normalMatrix;',
      'attribute vec3 position;',
      'attribute vec3 normal;',
      'attribute vec2 uv;',
      'attribute vec3 color;',
      ...(skinned ? ['attribute vec4 skinIndex;', 'attribute vec4 skinWeight;'] : []),
      reemplazarLuces(vertex),
    ].join('\n')
    const f = [
      ...comun,
      '#define varying in',
      '#define texture2D texture',
      '#define textureCube texture',
      '#define OPAQUE',
      'layout(location = 0) out highp vec4 pc_fragColor;',
      '#define gl_FragColor pc_fragColor',
      THREE.ShaderChunk.colorspace_pars_fragment,
      'vec4 linearToOutputTexel(vec4 value) { return value; }',
      'float luminance(const in vec3 rgb) { return dot(rgb, vec3(0.2126, 0.7152, 0.0722)); }',
      reemplazarLuces(fragment),
    ].join('\n')
    return [{ name: 'extras.vert', source: v }, { name: 'extras.frag', source: f }]
  }

  for (const material of materiales) {
    const lib = THREE.ShaderLib.standard
    const shader = {
      uniforms: THREE.UniformsUtils.clone(lib.uniforms),
      vertexShader: lib.vertexShader,
      fragmentShader: lib.fragmentShader,
    } as unknown as ThreeNS.WebGLProgramParametersWithUniforms
    material.onBeforeCompile(shader, null as unknown as ThreeNS.WebGLRenderer)

    validar(shader.vertexShader, 'vertex antes de resolver')
    validar(shader.fragmentShader, 'fragment antes de resolver')
    const vertex = resolver(shader.vertexShader)
    const fragment = resolver(shader.fragmentShader)
    validar(vertex, 'vertex final')
    validar(fragment, 'fragment final')

    assert.match(vertex, /^attribute vec3 pbSuperficie;$/m)
    assert.match(vertex, /^varying vec3 vPbSuperficie;$/m)
    assert.match(fragment, /^varying vec3 vPbSuperficie;$/m)
    assert.match(vertex, /^vPbSuperficie = pbSuperficie;$/m)
    assert.match(fragment, /^roughnessFactor = vPbSuperficie\.x;$/m)
    assert.match(fragment, /^metalnessFactor = vPbSuperficie\.y;$/m)
    assert.ok(!/^\s*#include\b/m.test(vertex + '\n' + fragment))

    const vi = vertex.indexOf('attribute vec3 pbSuperficie;')
    const vm = vertex.indexOf('void main()')
    const fi = fragment.indexOf('varying vec3 vPbSuperficie;')
    const fm = fragment.indexOf('void main()')
    assert.ok(vi >= 0 && vi < vm)
    assert.ok(fi >= 0 && fi < fm)
    assert.ok(vertex.indexOf('vPbSuperficie = pbSuperficie;') > vm)
    assert.ok(fragment.indexOf('roughnessFactor = vPbSuperficie.x;') > fm)

    if (validador) {
      for (const skinned of [false, true]) {
        const result = await validador.validate(armar(vertex, fragment, skinned, material.side), {
          target: 'webgl2',
          limits: {
            MAX_VERTEX_UNIFORM_VECTORS: 1024,
            MAX_FRAGMENT_UNIFORM_VECTORS: 1024,
            MAX_VARYING_VECTORS: 32,
            MAX_VERTEX_ATTRIBS: 16,
            MAX_TEXTURE_IMAGE_UNITS: 16,
            MAX_VERTEX_TEXTURE_IMAGE_UNITS: 16,
            MAX_COMBINED_TEXTURE_IMAGE_UNITS: 32,
          },
        })
        assert.ok(result.ok, result.diagnostics.map((d) => (d.name ?? '') + ':' + (d.line ?? '') + ': ' + d.message).join('\n'))
      }
    }
  }

  // El validador estructural debe detectar la regresión original.
  const roto = resolver('#include <begin_vertex> vPbSuperficie = pbSuperficie;')
  assert.throws(() => validar(roto, 'regresión'))
})
