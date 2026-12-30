import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { grain } from './grain'
import { Kit, box, cyl, lathe, pipe, bend, slab, type V3 } from './kit'

/** Material finishes shared by every machine and device. Colour comes from each part. */
export type Finish = 'matte' | 'gloss' | 'steel' | 'cast' | 'rubber' | 'clear' | 'concrete'
let set: Record<Finish, THREE.Material> | null = null
export function finishes() {
  return (set ??= {
    matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }),
    gloss: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, side: THREE.DoubleSide }),
    // turned stainless steel: fine rings around the axis, with slight cloudiness in the polish
    steel: grain(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 1, envMapIntensity: 1.7, side: THREE.DoubleSide }), 'steel', 'diffuseColor.rgb *= .93 + .1 * gn(vGp * vec3(7., 420., 7.));', 'roughnessFactor = clamp(roughnessFactor + .16 * (gn(vGp * vec3(9., 420., 9.)) - .5) + .1 * (gn(vGp * 5.) - .5), .12, 1.);'),
    cast: grain(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.54, metalness: 0.2, side: THREE.DoubleSide }), 'cast', 'diffuseColor.rgb *= .9 + .2 * gn(vGp * 260.);', 'roughnessFactor += .22 * (gn(vGp * 180.) - .5);'),
    rubber: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, side: THREE.DoubleSide }),
    clear: new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.2, roughness: 0.06, envMapIntensity: 1.5, depthWrite: false, side: THREE.DoubleSide }),
    // darker where it meets the floor, as in a real room
    concrete: grain(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }), 'concrete', 'diffuseColor.rgb *= (.86 + .2 * gn(vGp * 1.6) + .08 * gn(vGp * 9.) - .05 * gn(vGp * 140.)) * mix(.74, 1., smoothstep(0., .5, vGp.y));'),
  })
}
export type MKit = Kit<Finish>
/** Builds a static assembly once and draws it with one mesh per finish. */
export function Solid({ make, deps = [], shadow = true }: { make: (k: MKit) => void; deps?: unknown[]; shadow?: boolean }) {
  const geo = useMemo(() => { const k = new Kit<Finish>(); make(k); return k.merge() }, deps) // eslint-disable-line
  useEffect(() => () => Object.values(geo).forEach((g) => g!.dispose()), [geo])
  const m = finishes()
  return <>{(Object.entries(geo) as [Finish, THREE.BufferGeometry][]).map(([f, g]) => <mesh key={f} geometry={g} material={m[f]} castShadow={shadow && f !== 'clear'} receiveShadow={f !== 'clear'} />)}</>
}

const BLACK = '#17191c', STEEL = '#cdd2d6'
/** Bolted pipe flange facing along `axis`. */
export function flange(k: MKit, p: V3, axis: 'x' | 'y' | 'z', r: number, f: Finish = 'steel', color = STEEL) {
  const R = r * 1.62, t = r * 0.34, rx = axis === 'y' ? Math.PI / 2 : 0, ry = axis === 'x' ? Math.PI / 2 : 0
  k.add(f, cyl(R, t, R, 32), ...p, color, rx, ry)
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2, u = Math.cos(a) * r * 1.33, v = Math.sin(a) * r * 1.33
    const q: V3 = axis === 'x' ? [p[0], p[1] + u, p[2] + v] : axis === 'y' ? [p[0] + u, p[1], p[2] + v] : [p[0] + u, p[1] + v, p[2]]
    k.add('steel', cyl(r * 0.14, t * 1.9, r * 0.14, 6), ...q, '#a9afb4', rx, ry)
  }
}
/** Vertical multistage pump, as fitted in SAARK's booster set photographs. Height about 1.06 × s. */
export function vPump(k: MKit, x: number, y: number, z: number, s = 1, ports: 'z' | 'x' = 'z', motor = BLACK) {
  const o = k.o; k.o = [o[0] + x, o[1] + y, o[2] + z]
  const L = (pts: [number, number][]) => lathe(pts.map(([a, b]) => [a * s, b * s]))
  k.add('cast', box(0.3 * s, 0.03 * s, 0.3 * s), 0, 0.015 * s, 0, BLACK)
  k.add('cast', L([[0, 0.02], [0.115, 0.02], [0.125, 0.04], [0.125, 0.12], [0.112, 0.15], [0.118, 0.165], [0, 0.165]]), 0, 0, 0, BLACK)
  const P = pipe([new THREE.Vector3(0, 0.085 * s, -0.19 * s), new THREE.Vector3(0, 0.085 * s, 0.19 * s)], 0.055 * s)
  if (ports === 'x') P.rotateY(Math.PI / 2)
  k.add('cast', P, 0, 0, 0, BLACK)
  for (const d of [-1, 1]) flange(k, ports === 'z' ? [0, 0.085 * s, d * 0.19 * s] : [d * 0.19 * s, 0.085 * s, 0], ports, 0.052 * s, 'cast', BLACK)
  k.add('steel', L([[0.09, 0.165], [0.092, 0.17], [0.092, 0.54], [0.09, 0.545]]), 0, 0, 0, '#d3d7da')
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2; k.add('steel', new THREE.CylinderGeometry(0.008 * s, 0.008 * s, 0.42 * s, 8), Math.cos(a) * 0.108 * s, 0.35 * s, Math.sin(a) * 0.108 * s, '#9ea4a9') }
  k.add('cast', L([[0, 0.545], [0.12, 0.545], [0.12, 0.575], [0.088, 0.59], [0.088, 0.6]]), 0, 0, 0, BLACK)
  k.add('steel', L([[0.076, 0.59], [0.076, 0.68]]), 0, 0, 0, '#b9bec2')
  for (const a of [0.6, 2.54, 3.74, 5.68]) k.add('cast', box(0.026 * s, 0.1 * s, 0.05 * s), Math.cos(a) * 0.092 * s, 0.635 * s, Math.sin(a) * 0.092 * s, BLACK, 0, -a)
  k.add('cast', L([[0, 0.675], [0.14, 0.675], [0.145, 0.685], [0.145, 0.7], [0.11, 0.71], [0.108, 0.72], [0.108, 0.95], [0.118, 0.955]]), 0, 0, 0, motor)
  for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; k.add('cast', box(0.03 * s, 0.225 * s, 0.007 * s), Math.cos(a) * 0.12 * s, 0.832 * s, Math.sin(a) * 0.12 * s, motor, 0, -a) }
  k.add('gloss', L([[0.138, 0.945], [0.142, 0.95], [0.142, 1.02], [0.13, 1.045], [0.1, 1.055], [0, 1.057]]), 0, 0, 0, motor)
  for (let i = 0; i < 4; i++) k.add('matte', new THREE.TorusGeometry((0.03 + i * 0.022) * s, 0.0035 * s, 5, 28).rotateX(Math.PI / 2), 0, 1.056 * s, 0, '#050607')
  k.add('gloss', slab(0.12 * s, 0.11 * s, 0.07 * s, 0.01 * s, 0.004 * s), 0, 0.83 * s, 0.125 * s, motor)
  k.add('matte', box(0.05 * s, 0.022 * s, 0.002 * s), 0, 0.85 * s, 0.196 * s, '#e8a21a')
  // rating plate, sleeve bands, vent plug and lifting eyes
  k.add('steel', slab(0.07 * s, 0.05 * s, 0.003 * s, 0.004 * s, 0.001 * s), 0, 0.4 * s, 0.092 * s, '#e3e6e8'); k.add('matte', box(0.05 * s, 0.004 * s, 0.001 * s), 0, 0.41 * s, 0.0965 * s, '#3b4248'); k.add('matte', box(0.05 * s, 0.004 * s, 0.001 * s), 0, 0.395 * s, 0.0965 * s, '#3b4248')
  for (const b of [0.2, 0.505]) k.add('steel', L([[0.0925, b], [0.095, b + 0.003], [0.095, b + 0.013], [0.0925, b + 0.016]]), 0, 0, 0, '#b4babe')
  k.add('steel', new THREE.CylinderGeometry(0.009 * s, 0.009 * s, 0.022 * s, 6), 0.1 * s, 0.585 * s, 0, '#b48a4a')
  for (const d of [-1, 1]) k.add('cast', new THREE.TorusGeometry(0.014 * s, 0.004 * s, 6, 14), d * 0.118 * s, 0.965 * s, 0, motor)
  k.o = o
}
/** Horizontal end-suction pump with motor on a base frame. Suction faces -x, discharge rises. Length about 1.25 × s. */
export function hPump(k: MKit, x: number, y: number, z: number, s = 1, color = '#1f5f8f', motor = '#2a5876') {
  const o = k.o; k.o = [o[0] + x, o[1] + y, o[2] + z]
  const cy = 0.3 * s, X = (g: THREE.BufferGeometry) => g.rotateZ(-Math.PI / 2)
  for (const d of [-1, 1]) k.add('cast', box(1.2 * s, 0.07 * s, 0.05 * s), 0.22 * s, 0.035 * s, d * 0.16 * s, '#24282c')
  for (const a of [-0.28, 0.25, 0.72]) k.add('cast', box(0.05 * s, 0.05 * s, 0.32 * s), a * s, 0.04 * s, 0, '#24282c')
  k.add('gloss', X(lathe([[0, -0.4], [0.075, -0.4], [0.08, -0.33], [0.13, -0.29], [0.2, -0.27], [0.215, -0.24], [0.215, -0.14], [0.2, -0.11], [0.12, -0.1], [0.09, -0.06], [0.075, -0.05], [0.075, 0.12], [0.05, 0.14], [0, 0.14]].map(([a, b]) => [a * s, b * s]))), 0, cy, 0, color)
  k.add('gloss', new THREE.CylinderGeometry(0.07 * s, 0.08 * s, 0.32 * s, 26), -0.19 * s, cy + 0.2 * s, 0.05 * s, color)
  flange(k, [-0.4 * s, cy, 0], 'x', 0.082 * s, 'gloss', color); flange(k, [-0.19 * s, cy + 0.36 * s, 0.05 * s], 'y', 0.072 * s, 'gloss', color)
  k.add('gloss', box(0.1 * s, 0.24 * s, 0.24 * s), -0.02 * s, 0.17 * s, 0, color)
  // coupling guard
  k.add('gloss', X(lathe([[0.085, 0.13], [0.09, 0.14], [0.09, 0.3], [0.085, 0.31]].map(([a, b]) => [a * s, b * s]))), 0, cy, 0, '#e5a416')
  k.add('cast', X(lathe([[0, 0.32], [0.13, 0.32], [0.15, 0.34], [0.15, 0.36], [0.135, 0.37], [0.135, 0.72], [0.155, 0.725], [0.155, 0.8], [0.12, 0.83], [0, 0.83]].map(([a, b]) => [a * s, b * s]))), 0, cy, 0, motor)
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; k.add('cast', box(0.34 * s, 0.03 * s, 0.008 * s), 0.545 * s, cy + Math.cos(a) * 0.146 * s, Math.sin(a) * 0.146 * s, motor, a) }
  k.add('gloss', box(0.14 * s, 0.07 * s, 0.13 * s), 0.52 * s, cy + 0.18 * s, 0, motor)
  for (const a of [0.42, 0.66]) k.add('cast', box(0.05 * s, 0.17 * s, 0.26 * s), a * s, 0.13 * s, 0, motor)
  k.o = o
}
/** Dial pressure gauge on a short stem. */
export function gauge(k: MKit, x: number, y: number, z: number, r = 0.055) {
  k.add('steel', new THREE.CylinderGeometry(r * 0.16, r * 0.16, r * 1.6, 12), x, y + r * 0.8, z, '#b48a4a')
  k.add('steel', cyl(r, r * 0.55, r * 0.98), x, y + r * 2.4, z, '#c9ced2'); k.add('matte', cyl(r * 0.86, 0.002), x, y + r * 2.4, z + r * 0.29, '#f6f7f7')
  for (let i = 0; i < 9; i++) { const a = -0.7 + (i / 8) * (Math.PI + 1.4); k.add('matte', box(r * 0.05, r * 0.16, 0.001), x + Math.cos(a) * r * 0.7, y + r * 2.4 + Math.sin(a) * r * 0.7, z + r * 0.31, '#222', 0, 0, a - Math.PI / 2) }
}
/** Wafer butterfly valve with a lever, for pipes along x or y. */
export function valve(k: MKit, p: V3, axis: 'x' | 'y', r: number, color = '#1f63c4') {
  const rx = axis === 'y' ? Math.PI / 2 : 0, ry = axis === 'x' ? Math.PI / 2 : 0
  k.add('gloss', cyl(r * 1.45, r * 0.62, r * 1.45, 32), ...p, color, rx, ry)
  if (axis === 'x') { k.add('gloss', new THREE.CylinderGeometry(r * 0.3, r * 0.3, r * 1.5, 14), p[0], p[1] + r * 1.9, p[2], color); k.add('cast', box(r * 3, r * 0.2, r * 0.42), p[0] + r * 1.1, p[1] + r * 2.7, p[2], '#22262a') }
  else { k.add('gloss', cyl(r * 0.3, r * 1.5, r * 0.3, 14), p[0], p[1], p[2] + r * 1.9, color); k.add('cast', box(r * 0.42, r * 3, r * 0.2), p[0], p[1] + r * 1.1, p[2] + r * 2.7, '#22262a') }
}
export const tube = (k: MKit, f: Finish, color: string, pts: V3[], r: number, R = r * 2.2, cut = 0) => k.add(f, pipe(bend(pts, R), r, cut), 0, 0, 0, color)
