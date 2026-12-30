import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type V3 = [number, number, number]
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), ONE = new THREE.Vector3(1, 1, 1), C = new THREE.Color()

/** Collects small parts and merges them by material, so a full product is a handful of draw calls. */
export class Kit<B extends string = string> {
  parts: Partial<Record<B, THREE.BufferGeometry[]>> = {}
  /** Offset applied to everything added next. Lets one part be repeated along a row. */
  o: V3 = [0, 0, 0]
  add(b: B, g: THREE.BufferGeometry, x = 0, y = 0, z = 0, color = '#fff', rx = 0, ry = 0, rz = 0) {
    const n = g.index ? g.toNonIndexed() : g
    if (n !== g) g.dispose()
    n.applyMatrix4(M.compose(new THREE.Vector3(x + this.o[0], y + this.o[1], z + this.o[2]), Q.setFromEuler(E.set(rx, ry, rz)), ONE))
    C.set(color)
    const c = new Float32Array(n.attributes.position.count * 3)
    for (let i = 0; i < c.length; i += 3) { c[i] = C.r; c[i + 1] = C.g; c[i + 2] = C.b }
    n.setAttribute('color', new THREE.BufferAttribute(c, 3))
    ;(this.parts[b] ??= []).push(n)
  }
  merge() {
    const out: Partial<Record<B, THREE.BufferGeometry>> = {}
    for (const [k, v] of Object.entries(this.parts) as [B, THREE.BufferGeometry[]][]) { out[k] = mergeGeometries(v)!; v.forEach((g) => g.dispose()) }
    return out
  }
}
export function rounded(w: number, h: number, r: number, S: typeof THREE.Shape | typeof THREE.Path = THREE.Shape) {
  const s = new S(), x = w / 2, y = h / 2
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2, false)
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}
/** Rounded plate with bevelled edges. Its front face sits at z = d. */
export function slab(w: number, h: number, d: number, r = 0.01, b = 0.004, hole?: [number, number, number, number?, number?]) {
  const s = rounded(w - b * 2, h - b * 2, Math.max(0.001, r - b)) as THREE.Shape
  if (hole) { const p = rounded(hole[0] + b * 2, hole[1] + b * 2, hole[2], THREE.Path) as THREE.Path; const o = new THREE.Path(p.getPoints(8).map((v) => new THREE.Vector2(v.x + (hole[3] ?? 0), v.y + (hole[4] ?? 0)))); s.holes.push(o) }
  const g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 6 })
  g.translate(0, 0, b)
  return g
}
/** Cylinder along z. */
export const cyl = (r: number, h: number, r2 = r, n = 28) => new THREE.CylinderGeometry(r2, r, h, n).rotateX(Math.PI / 2)
export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d)
/** Turned part: outline of [radius, height] pairs. Repeat a point for a hard edge. */
export function lathe(pts: [number, number][], n = 40) {
  const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n)
  const f = g.toNonIndexed(); g.dispose()
  // Smooth around, crisp along: rebuild normals per segment.
  const p = f.attributes.position, nn = f.attributes.normal, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2)
    const f = b.clone().sub(a).cross(c.clone().sub(a)), l = f.length()
    if (l < 1e-12) continue
    f.divideScalar(l); const h = Math.hypot(f.x, f.z)
    for (const [k, v] of [a, b, c].entries()) { const r = Math.hypot(v.x, v.z); if (r > 1e-6 && h > 1e-4) { const s = Math.sign(f.x * v.x + f.z * v.z) || 1; nn.setXYZ(i + k, (v.x / r) * h * s, f.y, (v.z / r) * h * s) } else nn.setXYZ(i + k, f.x, f.y, f.z) }
  }
  return f
}
/** Polyline with its corners rounded to a bend radius. */
export function bend(pts: V3[], R: number, n = 8) {
  const v = pts.map((p) => new THREE.Vector3(...p)), out = [v[0]]
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i - 1].clone().sub(v[i]), b = v[i + 1].clone().sub(v[i]), r = Math.min(R, a.length() * 0.49, b.length() * 0.49)
    const p = v[i].clone().addScaledVector(a.normalize(), r), q = v[i].clone().addScaledVector(b.normalize(), r), c = new THREE.QuadraticBezierCurve3(p, v[i], q)
    out.push(...c.getPoints(n))
  }
  out.push(v[v.length - 1])
  return out.filter((p, i) => !i || p.distanceTo(out[i - 1]) > 1e-5)
}
/**
 * Pipe along a path. With `cut` (radians) the side facing +z is opened, like a sectioned
 * display model, so the water inside can be seen. u runs along the length in metres.
 */
export function pipe(path: THREE.Vector3[], r: number, cut = 0, n = 22) {
  type E = [number, number, number, number] // radius, angle, normal radial, normal tangential
  const ring: [E, E][] = []
  const arc = (rad: number, a: number, b: number, s: number) => { for (let i = 0; i < n; i++) ring.push([[rad, a + ((b - a) * i) / n, s, 0], [rad, a + ((b - a) * (i + 1)) / n, s, 0]]) }
  if (cut) {
    const a = cut / 2, b = Math.PI * 2 - a, ri = r * 0.88
    arc(r, a, b, 1); ring.push([[r, b, 0, 1], [ri, b, 0, 1]]); arc(ri, b, a, -1); ring.push([[ri, a, 0, -1], [r, a, 0, -1]])
  } else arc(r, 0, Math.PI * 2, 1)
  const T = path.map((p, i) => path[Math.min(i + 1, path.length - 1)].clone().sub(path[Math.max(i - 1, 0)]).normalize())
  let N = Math.abs(T[0].z) > 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1)
  const frames = T.map((t) => { N = N.clone().addScaledVector(t, -N.dot(t)).normalize(); return [N, t.clone().cross(N)] as const })
  const len = [0]; for (let i = 1; i < path.length; i++) len.push(len[i - 1] + path[i].distanceTo(path[i - 1]))
  const pos: number[] = [], nor: number[] = [], uv: number[] = []
  const put = (i: number, e: E) => {
    const [n1, b1] = frames[i], c = Math.cos(e[1]), s = Math.sin(e[1]), p = path[i]
    const d = n1.clone().multiplyScalar(c).addScaledVector(b1, s), t = n1.clone().multiplyScalar(-s).addScaledVector(b1, c)
    pos.push(p.x + d.x * e[0], p.y + d.y * e[0], p.z + d.z * e[0])
    nor.push(d.x * e[2] + t.x * e[3], d.y * e[2] + t.y * e[3], d.z * e[2] + t.z * e[3])
    uv.push(len[i], e[1] / (Math.PI * 2))
  }
  for (let i = 0; i < path.length - 1; i++) for (const [a, b] of ring) { put(i, a); put(i, b); put(i + 1, b); put(i, a); put(i + 1, b); put(i + 1, a) }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  return g
}
