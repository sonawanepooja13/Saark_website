import type * as THREE from 'three'

/**
 * Surface variation worked out from the position in space, so assemblies built from thousands of parts
 * need no texture coordinates and no image downloads. `color` and `rough` are GLSL lines that may use
 * gn(vec3), a smooth 0 to 1 noise, and vGp, the position in metres.
 */
const NOISE = `
varying vec3 vGp;
float gh(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float gn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }`
export function grain<T extends THREE.Material>(m: T, key: string, color: string, rough = '') {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGp = (modelMatrix * vec4(transformed, 1.)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>\n${color}`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${rough}`)
  }
  m.customProgramCacheKey = () => key
  return m
}
