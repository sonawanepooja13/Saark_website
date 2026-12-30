import * as THREE from 'three'
import { Kit, box, cyl, slab } from './kit'
import type { Panel } from './specs'
import { canvas, drawDpc, drawMark, fit, texture } from './textures'

export const DOOR = 0.034
type Bucket = 'coat' | 'dark' | 'metal' | 'label' | 'glow' | 'glass' | 'white'
export type Screen = { x: number; y: number; w: number; h: number; z: number; kind: 'hmi' | 'lcd' }
export type DoorBuild = { pivot: [number, number, number]; dir: 1 | -1; geo: Partial<Record<Bucket, THREE.BufferGeometry>>; inner?: THREE.BufferGeometry; innerMap?: string; screens: Screen[]; max: number }
export type CabinetBuild = { body: Partial<Record<Bucket, THREE.BufferGeometry>>; plate: THREE.BufferGeometry; bay?: THREE.BufferGeometry; doors: DoorBuild[]; atlas: THREE.CanvasTexture; dispose: () => void }


/** One texture for every printed label on the panel. */
class Atlas {
  c; g; x = 4; y = 4; row = 0
  constructor(public size: number) { [this.c, this.g] = canvas(size, size); this.g.fillStyle = '#111'; this.g.fillRect(0, 0, size, size) }
  cell(w: number, h: number, draw: (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => void) {
    if (this.x + w + 4 > this.size) { this.x = 4; this.y += this.row + 4; this.row = 0 }
    const { x, y } = this
    this.g.save(); this.g.beginPath(); this.g.rect(x - 1, y - 1, w + 2, h + 2); this.g.clip(); draw(this.g, x, y, w, h); this.g.restore()
    this.x += w + 4; this.row = Math.max(this.row, h)
    return [x / this.size, 1 - (y + h) / this.size, w / this.size, h / this.size] as const
  }
  plane(w: number, h: number, uv: readonly [number, number, number, number], round = false) {
    const g = round ? new THREE.CircleGeometry(w / 2, 40) : new THREE.PlaneGeometry(w, h), a = g.attributes.uv
    for (let i = 0; i < a.count; i++) a.setXY(i, uv[0] + a.getX(i) * uv[2], uv[1] + a.getY(i) * uv[3])
    return g
  }
}
const COL: Record<string, string> = { R: '#e01616', G: '#10a066', Y: '#f4b400', A: '#f59a08', B: '#1467e0', W: '#f2f3f3' }

/** Photographic relief: each listed component becomes a block carrying its own piece of the photograph. */
function relief(w: number, h: number, list: readonly (readonly number[])[], depth: number, sign: 1 | -1) {
  const pos: number[] = [], uv: number[] = [], col: number[] = [], nor: number[] = []
  // sign -1: seen from behind, so x runs the other way
  const X = (u: number) => sign * (u - 0.5) * w, Y = (v: number) => (0.5 - v) * h
  const quad = (p: number[][], t: number[][], k: number, n: number[]) => { for (const i of sign > 0 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2, 0, 2, 3]) { pos.push(...p[i]); uv.push(t[i][0], 1 - t[i][1]); col.push(k, k, k); nor.push(...n) } }
  const face = (u0: number, v0: number, u1: number, v1: number, z: number) => quad([[X(u0), Y(v1), z], [X(u1), Y(v1), z], [X(u1), Y(v0), z], [X(u0), Y(v0), z]], [[u0, v1], [u1, v1], [u1, v0], [u0, v0]], 1, [0, 0, sign])
  face(0, 0, 1, 1, 0)
  for (const [a, b, c, d, e] of list) {
    const u0 = a / 100, v0 = b / 100, u1 = c / 100, v1 = d / 100, z = sign * e * depth, iu = Math.min(0.012, (u1 - u0) / 5), iv = Math.min(0.012, (v1 - v0) / 5)
    face(u0, v0, u1, v1, z)
    const side = (p0: [number, number], p1: [number, number], t0: number[], t1: number[], t2: number[], t3: number[], k: number, n: number[]) => quad([[X(p0[0]), Y(p0[1]), 0], [X(p1[0]), Y(p1[1]), 0], [X(p1[0]), Y(p1[1]), z], [X(p0[0]), Y(p0[1]), z]], [t0, t1, t2, t3], k, n)
    side([u0, v1], [u1, v1], [u0, v1 - iv], [u1, v1 - iv], [u1, v1], [u0, v1], 0.42, [0, -1, 0])
    side([u1, v0], [u0, v0], [u1, v0 + iv], [u0, v0 + iv], [u0, v0], [u1, v0], 0.95, [0, 1, 0])
    side([u0, v0], [u0, v1], [u0 + iu, v0], [u0 + iu, v1], [u0, v1], [u0, v0], 0.62, [-sign, 0, 0])
    side([u1, v1], [u1, v0], [u1 - iu, v1], [u1 - iu, v0], [u1, v0], [u1, v1], 0.7, [sign, 0, 0])
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  return g
}

const STP = ['PUMP', 'AIR BLOWER', 'FILTER FEED', 'SLUDGE PUMP', 'DOSING PUMP']

export function buildCabinet(P: Panel): CabinetBuild {
  const { w, h, d, s } = P
  const X = (u: number) => (u - 0.5) * w, Y = (v: number) => (0.5 - v) * h
  const atlas = new Atlas(P.hw.length > 24 ? 1536 : 1024)

  // ---- enclosure
  const body = new Kit<Bucket>(), wall = 0.016, back = d - DOOR - 0.004
  body.add('coat', slab(w, h, back, 0.014, 0.004, [w - wall * 2, h - wall * 2, 0.01]), 0, 0, -d)
  body.add('coat', box(w - 0.01, h - 0.01, 0.01), 0, 0, -d + 0.006)
  // door gasket
  body.add('dark', slab(w - 0.026, h - 0.026, 0.006, 0.01, 0.001, [w - 0.05, h - 0.05, 0.008]), 0, 0, -DOOR - 0.0065, '#15171a')
  if (P.ventSide) for (const [a, b] of P.ventSide) {
    const vh = (b - a) * h, vw = d * 0.62, cx = w / 2, cy = Y((a + b) / 2)
    body.add('coat', slab(vw, vh, 0.024, 0.008, 0.003), cx, cy, -d / 2, '#fff', 0, Math.PI / 2)
    const n = Math.round(vh / 0.019)
    for (let i = 0; i < n; i++) body.add('coat', box(vw * 0.86, 0.004, 0.02), cx + 0.03, cy - vh / 2 + (i + 0.75) * (vh / (n + 0.5)), -d / 2, '#e4e6e8', -0.7, Math.PI / 2)
  }
  if (P.stand) {
    const t = 0.05, H = P.stand, y = -h / 2 - H / 2
    for (const a of [-1, 1]) for (const b of [-1, 1]) body.add('dark', box(t, H, t), a * (w / 2 - t / 2), y, -d / 2 + b * (d / 2 - t / 2), '#131416')
    for (const yy of [-h / 2 - t / 2, -h / 2 - H + t / 2]) {
      for (const b of [-1, 1]) body.add('dark', box(w, t, t), 0, yy, -d / 2 + b * (d / 2 - t / 2), '#131416')
      for (const a of [-1, 1]) body.add('dark', box(t, t, d), a * (w / 2 - t / 2), yy, -d / 2, '#131416')
    }
  }
  if (P.hood) {
    // sloped rain hood with a folded front lip
    const o = 0.09, sh = new THREE.Shape([[-d - 0.02, 0], [o, 0], [o, 0.055], [o - 0.012, 0.062], [-d - 0.02, 0.115]].map((p) => new THREE.Vector2(p[0], p[1])))
    const g = new THREE.ExtrudeGeometry(sh, { depth: w + 0.12, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 })
    g.translate(0, 0, -(w + 0.12) / 2); g.rotateY(-Math.PI / 2)
    body.add('coat', g, 0, h / 2 + 0.012, 0)
    body.add('coat', box(w * 0.94, 0.03, d * 0.9), 0, h / 2 + 0.006, -d / 2)
  }
  if (P.tag) { /* sticker sits on the door, added below */ }

  const pw = w * 0.9, ph = h * 0.88
  let plate: THREE.BufferGeometry, bay: THREE.BufferGeometry | undefined
  const cuts = [0, ...(P.split ?? []), 1]
  const zPlate = -d + 0.03
  if (P.id === 'fire') {
    const c = [X(cuts[0]) + wall, X(cuts[1]), X(cuts[2]), X(1)]
    plate = relief(c[2] - c[1] - 0.012, h - wall * 2, P.plate, d, 1); plate.translate((c[1] + c[2]) / 2, 0, zPlate)
    bay = relief(c[1] - c[0] - 0.012, h - wall * 2, P.door2!, d, 1); bay.translate((c[0] + c[1]) / 2, 0, zPlate)
    for (const x of [c[1], c[2]]) body.add('coat', box(0.012, h - wall * 2, d - DOOR - 0.02), x, 0, -d / 2 - DOOR / 2)
  } else { plate = relief(pw, ph, P.plate, d, 1); plate.translate(0, 0, zPlate) }

  // ---- doors
  const doors: DoorBuild[] = []
  const gap = 0.003
  const regions: { x0: number; x1: number; y0: number; y1: number; hinge: 'l' | 'r'; map?: string; rel?: readonly (readonly number[])[]; max: number }[] = P.id === 'fire'
    ? [{ x0: 0, x1: cuts[1], y0: 0, y1: 1, hinge: 'l', map: 'fire-door', rel: [], max: 1.75 }, ...([[0, 0.335], [0.335, 0.645], [0.645, 1]] as const).map(([a, b]) => ({ x0: cuts[1], x1: cuts[2], y0: a, y1: b, hinge: 'l' as const, max: 1.95 })), { x0: cuts[2], x1: 1, y0: 0, y1: 1, hinge: 'r', max: 0 }]
    : P.split ? [{ x0: 0, x1: cuts[1], y0: 0, y1: 1, hinge: 'l', map: `${P.id}-door`, rel: P.door, max: 2 }, { x0: cuts[1], x1: 1, y0: 0, y1: 1, hinge: 'r', map: `${P.id}-door2`, rel: P.door2, max: 2 }]
    : [{ x0: 0, x1: 1, y0: 0, y1: 1, hinge: 'l', map: P.hood || P.id === 'booster' ? undefined : `${P.id}-door`, rel: P.door, max: P.id === 'booster' ? 0 : 2 }]
  // The outdoor panel carries its controls on an inner door behind a glazed outer one.
  if (P.hood) regions.push({ x0: 0.07, x1: 0.93, y0: 0.05, y1: 0.95, hinge: 'l', map: 'outdoor-2-door', rel: [], max: 1.5 })

  regions.forEach((r, ri) => {
    const k = new Kit<Bucket>(), screens: Screen[] = [], glazed = P.hood && ri === 0, inset = P.hood && ri === 1 ? 0.05 : 0
    const cx = (X(r.x0) + X(r.x1)) / 2, cy = (Y(r.y0) + Y(r.y1)) / 2, dw = X(r.x1) - X(r.x0) - gap, dh = Y(r.y0) - Y(r.y1) - gap
    const px = r.hinge === 'l' ? X(r.x0) + 0.004 : X(r.x1) - 0.004, pz = -DOOR - inset
    const L = (x: number, y: number, z = 0): [number, number, number] => [x - px, y, z + DOOR]
    if (glazed) {
      const [a, b, c, e] = P.win!, ww = (c - a) * w, wh = (e - b) * h, wx = X((a + c) / 2) - cx, wy = Y((b + e) / 2) - cy
      k.add('coat', slab(dw, dh, DOOR, 0.012, 0.004, [ww, wh, 0.09, wx, wy]), ...L(cx, cy, -DOOR))
      k.add('dark', slab(ww + 0.035, wh + 0.035, 0.016, 0.1, 0.004, [ww - 0.012, wh - 0.012, 0.085]), ...L(cx + wx, cy + wy, -0.006), '#121416')
      k.add('glass', new THREE.PlaneGeometry(ww, wh), ...L(cx + wx, cy + wy, -0.006))
    } else k.add('coat', slab(dw, dh, inset ? 0.02 : DOOR, 0.012, 0.004), ...L(cx, cy, inset ? -0.02 : -DOOR))
    // concealed hinge pins
    for (const v of [0.12, 0.88]) k.add('metal', new THREE.CylinderGeometry(0.007, 0.007, 0.05, 14), r.hinge === 'l' ? 0.004 : -0.004, cy + (0.5 - v) * dh, 0.004, '#b9bdc0')

    const mine = (u: number, v: number) => u >= r.x0 && u < r.x1 && v >= r.y0 && v < r.y1 && !(P.hood && ri === 0)
    const bezel = (q: number[], kind: 'hmi' | 'dpc') => {
      if (!mine((q[0] + q[2]) / 2, (q[1] + q[3]) / 2)) return
      const bw = (q[2] - q[0]) * w, bh = (q[3] - q[1]) * h, x = X((q[0] + q[2]) / 2), y = Y((q[1] + q[3]) / 2)
      if (kind === 'hmi') {
        k.add('dark', slab(bw, bh, 0.02, 0.012, 0.004), ...L(x, y), '#16181b')
        k.add('dark', slab(bw * 0.8, bh * 0.76, 0.0245, 0.006, 0.0015), ...L(x, y), '#1c1f23')
        const [a, b, c, e] = P.scr!
        screens.push({ x: x - px + ((a + c) / 2 - 0.5) * bw, y: y + (0.5 - (b + e) / 2) * bh, w: (c - a) * bw, h: (e - b) * bh, z: DOOR + 0.0255, kind: 'hmi' })
        k.add('dark', slab(bw * 0.76, bh * 0.71, 0.025, 0.003, 0.0004), ...L(x, y), '#0b0c0e')
      } else {
        k.add('dark', slab(bw, bh, 0.022, 0.01, 0.005, [bw - 0.034, bh - 0.034, 0.004]), ...L(x, y), '#111315')
        k.add('label', atlas.plane(bw - 0.022, bh - 0.022, atlas.cell(620, 620, (g, a, b, ww, hh) => drawDpc(g, a, b, ww, hh))), ...L(x, y, 0.016))
        screens.push({ x: x - px, y: y + (bh - 0.022) * (0.5 - 188 / 600), w: (bw - 0.022) * (276 / 600), h: (bh - 0.022) * (86 / 600), z: DOOR + 0.0168, kind: 'lcd' })
      }
    }
    if (P.hmi) bezel(P.hmi, 'hmi')
    if (P.dpc) bezel(P.dpc, 'dpc')

    const plaque = (x: number, y: number, lines: string[]) => {
      k.add('dark', slab(s, s * 1.42, 0.006, s * 0.06, 0.0012), ...L(x, y + s * 0.18), '#15171a')
      k.add('label', atlas.plane(s * 0.94, s * 0.5, atlas.cell(150, 80, (g, a, b, ww, hh) => { g.fillStyle = '#15171a'; g.fillRect(a, b, ww, hh); lines.forEach((t, i) => fit(g, t, a + ww / 2, b + 16 + i * 23, Math.min(ww * 0.92, t.length * 12), 21)) })), ...L(x, y + s * 0.62, 0.0064))
    }
    let pump = 0, idx = 0
    for (const [t, u, v] of P.hw as [string, number, number][]) {
      const n = idx++
      if (!mine(u, v)) continue
      const x = X(u), y = Y(v), row = P.id === 'stp-wtp' ? STP[Math.floor(n / 6)] : null
      if (t === 'sw') {
        pump++
        plaque(x, y, row ? [row, 'MAN OFF AUTO'] : P.id === 'fire' ? ['PUMP'] : [`PUMP ${P.id.startsWith('hvac') && P.split && P.id !== 'hvac-4' ? n : pump}`, 'OFF', 'MAN   AUTO'].slice(0, P.id.startsWith('hvac') ? 1 : 3))
        k.add('metal', cyl(s * 0.45, 0.01, s * 0.42), ...L(x, y, 0.009), '#c8ccd0')
        k.add('dark', cyl(s * 0.39, s * 0.24, s * 0.36), ...L(x, y, 0.012 + s * 0.12), '#141618')
        k.add('dark', slab(s * 0.24, s * 0.98, s * 0.3, s * 0.07, s * 0.03), ...L(x, y - s * 0.1, 0.012 + s * 0.2), '#191b1e')
        k.add('white', box(s * 0.05, s * 0.44, 0.0012), ...L(x, y + s * 0.12, 0.0126 + s * 0.5))
      } else if (t.startsWith('btn') || t.startsWith('lamp')) {
        const c = COL[t.slice(-1)]
        if (!(P.hood && t.startsWith('lamp'))) plaque(x, y, row ? [row, t === 'btnG' ? 'ON' : t === 'btnA' ? 'TRIP' : ''].filter(Boolean) : t.startsWith('lamp') ? [`${t.slice(-1)}-PHASE`] : P.id === 'fire' ? [t === 'btnG' ? 'START' : 'STOP'] : [])
        k.add('dark', cyl(s * 0.42, s * 0.14, s * 0.4), ...L(x, y, 0.006 + s * 0.07), '#141618')
        const cap = new THREE.SphereGeometry(s * 0.62, 24, 8, 0, Math.PI * 2, 0, 0.56).rotateX(Math.PI / 2)
        k.add(t.startsWith('lamp') ? 'glow' : 'dark', cap, ...L(x, y, s * -0.26), c)
        k.add(t.startsWith('lamp') ? 'glow' : 'dark', cyl(s * 0.33, s * 0.16), ...L(x, y, 0.006 + s * 0.17), c)
      } else if (t.startsWith('lock')) {
        const R = s * 0.6
        if (t === 'lock') k.add('label', atlas.plane(R * 2, R * 2, atlas.cell(128, 128, (g, a, b, ww) => {
          g.fillStyle = '#f5bd08'; g.fillRect(a - 1, b - 1, ww + 2, ww + 2); g.strokeStyle = '#1a1a1a'; g.lineWidth = 2; g.beginPath(); g.arc(a + 64, b + 64, 58, 0, 7); g.stroke()
          fit(g, 'OPEN', a + 64, b + 20, 40, 18, '#151515'); fit(g, 'CLOSE', a + 64, b + 110, 44, 18, '#151515')
        }), true), ...L(x, y, 0.0012))
        k.add('metal', cyl(R * 0.58, 0.012, R * 0.54), ...L(x, y, 0.006), '#d5d8da')
        k.add('metal', cyl(R * 0.36, 0.018), ...L(x, y, 0.012), '#aeb2b5')
        k.add('dark', cyl(R * 0.27, 0.002), ...L(x, y, 0.0215), '#3a3d40')
        k.add('metal', box(R * 0.12, R * 0.34, 0.003), ...L(x, y, 0.023), '#dfe2e4')
      } else if (t === 'plug') { k.add('dark', cyl(s * 0.46, 0.014, s * 0.42), ...L(x, y, 0.007), '#15171a'); k.add('dark', cyl(s * 0.3, 0.004), ...L(x, y, 0.0145), '#070808') }
    }
    for (const q of P.vent ?? []) {
      if (!mine((q[0] + q[2]) / 2, (q[1] + q[3]) / 2)) continue
      const vw = (q[2] - q[0]) * w, vh = (q[3] - q[1]) * h, x = X((q[0] + q[2]) / 2), y = Y((q[1] + q[3]) / 2)
      k.add('white', slab(vw, vh, 0.018, 0.008, 0.003, [vw * 0.86, vh * 0.86, 0.004]), ...L(x, y), '#e8eaeb')
      k.add('dark', new THREE.PlaneGeometry(vw * 0.88, vh * 0.88), ...L(x, y, 0.001), '#2a2d30')
      const nn = Math.round(vh / 0.018)
      for (let i = 0; i < nn; i++) k.add('white', box(vw * 0.88, 0.0035, 0.018), ...L(x, y + vh * 0.43 - (i + 0.5) * (vh * 0.86 / nn), 0.009), '#dfe2e3', 0.75)
      k.add('white', box(0.006, vh * 0.86, 0.016), ...L(x, y, 0.009), '#e4e6e7')
    }
    if (P.iso && mine(((P.iso[0] as number) + (P.iso[2] as number)) / 2, ((P.iso[1] as number) + (P.iso[3] as number)) / 2)) {
      const [a, b, c, e, kind] = P.iso as [number, number, number, number, string], S = (c - a) * w, x = X((a + c) / 2), y = Y((b + e) / 2)
      k.add('dark', slab(S, S, 0.012, S * 0.08, 0.003), ...L(x, y), '#1b1d20'); k.add('dark', cyl(S * 0.36, 0.03, S * 0.34), ...L(x, y, 0.022), '#121315')
      k.add('dark', slab(S * 0.22, S * 0.74, 0.034, S * 0.06, 0.005), ...L(x, y, 0.03), kind === 'b' ? '#1b55b8' : '#1a1c1f', 0, 0, -0.6)
    }
    if (P.meter && mine((P.meter[0] + P.meter[2]) / 2, (P.meter[1] + P.meter[3]) / 2)) {
      const q = P.meter, mw = (q[2] - q[0]) * w, mh = (q[3] - q[1]) * h, x = X((q[0] + q[2]) / 2), y = Y((q[1] + q[3]) / 2)
      k.add('dark', slab(mw, mh, 0.024, 0.008, 0.004), ...L(x, y), '#3f5f70')
      k.add('label', atlas.plane(mw * 0.92, mh * 0.92, atlas.cell(200, 220, (g, a, b, ww, hh) => { g.fillStyle = '#4a6b7d'; g.fillRect(a, b, ww, hh); g.fillStyle = '#17090b'; g.fillRect(a + 24, b + 22, 130, 142); g.fillStyle = '#4d0f12'; [0, 1, 2].forEach((i) => g.fillRect(a + 28, b + 26 + i * 47, 122, 40)); g.fillStyle = '#19b06a'; [38, 66, 124].forEach((i) => { g.beginPath(); g.arc(a + i, b + 190, 8, 0, 7); g.fill() }) })), ...L(x, y, 0.0246))
    }
    if (P.tag && mine(0.4, 0.1)) {
      const q = P.tag, mw = (q[2] - q[0]) * w, mh = 0.032, x = X((q[0] + q[2]) / 2), y = Y((q[1] + q[3]) / 2)
      k.add('label', atlas.plane(mw, mh, atlas.cell(560, 78, (g, a, b, ww, hh) => { g.fillStyle = '#f3f4f4'; g.fillRect(a, b, ww, hh); drawMark(g, a + 26, b + 12, 84, '#24282b'); fit(g, 'SAARK EXPLORATION PVT. LTD.', a + 68, b + 62, 110, 12, '#333'); g.fillStyle = '#555'; g.fillRect(a + 136, b, 2, hh); fit(g, 'SALES - SERVICE - INSTALLATION - AMC - ELECTRICAL PANEL', a + 346, b + 40, 380, 24, '#222') })), ...L(x, y, 0.0008))
    }
    let inner: THREE.BufferGeometry | undefined
    if (r.map) { inner = relief(dw - 0.03, dh - 0.03, r.rel ?? [], d, -1); inner.translate(cx - px, cy, (inset ? DOOR - 0.021 : 0) - 0.001) }
    doors.push({ pivot: [px, 0, pz], dir: r.hinge === 'l' ? -1 : 1, geo: k.merge(), inner, innerMap: r.map, screens, max: r.max })
  })
  const b = { body: body.merge(), plate, bay, doors, atlas: texture(atlas.c) }
  return { ...b, dispose: () => { [...Object.values(b.body), plate, bay, ...doors.flatMap((x) => [...Object.values(x.geo), x.inner])].forEach((g) => g?.dispose()); b.atlas.dispose() } }
}
