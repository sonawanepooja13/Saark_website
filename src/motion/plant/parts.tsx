import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { bend, box, cyl, lathe, pipe, slab, type V3 } from '../studio/kit'
import { Solid, flange, type Finish, type MKit } from '../studio/solids'
import { canvas } from '../studio/textures'
import type { Sim } from './sim'

/** Tileable streaks, used as colour and bump for moving water. */
let streak: HTMLCanvasElement | null = null
function streaks() {
  if (streak) return streak
  const [c, g] = canvas(512, 128); g.fillStyle = '#b9c4c9'; g.fillRect(0, 0, 512, 128)
  let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 150; i++) {
    const x = r() * 512, y = r() * 128, w = 30 + r() * 120, h = 1 + r() * 3.4, l = r() > 0.42
    for (const dx of [0, -512]) { const q = g.createLinearGradient(x + dx, 0, x + dx + w, 0), a = 0.1 + r() * 0.34; q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, l ? `rgba(255,255,255,${a})` : `rgba(40,70,85,${a})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x + dx, y, w, h) }
  }
  return (streak = c)
}
export const WATER = { clean: '#3f9fc6', raw: '#8b9d7f', sewage: '#7c6d4e', mid: '#7fa099', chilled: '#2f86c9', warm: '#4fa9a0', treated: '#4fb0d2' }
export type Run = { pts: V3[]; r: number; flow: string; water?: keyof typeof WATER; cut?: number; color?: string; finish?: Finish; bend?: number; ends?: boolean; dir?: 1 | -1 }

function Stream({ sim, flow, color, geo, dir }: { sim: Sim; flow: string; color: string; geo: THREE.BufferGeometry; dir: number }) {
  const m = useMemo(() => {
    const t = new THREE.CanvasTexture(streaks()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.5, 1); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
    return new THREE.MeshPhysicalMaterial({ map: t, bumpMap: t, bumpScale: 0.6, color, roughness: 0.12, clearcoat: 0.8, clearcoatRoughness: 0.1, emissive: color, emissiveIntensity: 0.16 })
  }, [color])
  useEffect(() => () => { m.map!.dispose(); m.dispose() }, [m])
  useFrame((_, dt) => { m.map!.offset.x -= Math.min(dt, 0.05) * (sim.flow[flow] ?? 0) * 0.95 * dir })
  return <mesh geometry={geo} material={m} />
}
/** Pipework. Runs with `cut` are opened towards the viewer so the water can be seen moving. */
export function Pipes({ runs, sim, deps = [] }: { runs: Run[]; sim: Sim; deps?: unknown[] }) {
  const streams = useMemo(() => {
    const by = new Map<string, { flow: string; color: string; dir: number; g: THREE.BufferGeometry[] }>()
    for (const r of runs) if (r.cut !== 0) {
      const color = WATER[r.water ?? 'clean'], dir = r.dir ?? 1, k = `${r.flow}|${color}|${dir}`
      if (!by.has(k)) by.set(k, { flow: r.flow, color, dir, g: [] })
      by.get(k)!.g.push(pipe(bend(r.pts, r.bend ?? r.r * 2.4), r.r * 0.86))
    }
    return [...by].map(([k, v]) => { const geo = mergeGeometries(v.g)!; v.g.forEach((g) => g.dispose()); return { k, ...v, geo } })
  }, deps) // eslint-disable-line
  useEffect(() => () => streams.forEach((s) => s.geo.dispose()), [streams])
  return (
    <>
      <Solid deps={deps} make={(k) => runs.forEach((r) => {
        k.add(r.finish ?? 'steel', pipe(bend(r.pts, r.bend ?? r.r * 2.4), r.r, r.cut ?? 2.1), 0, 0, 0, r.color ?? '#cdd2d6')
        if (r.ends !== false) for (const [a, b] of [[0, 1], [r.pts.length - 1, r.pts.length - 2]]) { const p = r.pts[a], q = r.pts[b], ax = Math.abs(p[0] - q[0]) > 0.001 ? 'x' : Math.abs(p[1] - q[1]) > 0.001 ? 'y' : 'z'; flange(k, p, ax, r.r, r.finish ?? 'steel', r.color ?? '#cdd2d6') }
      })} />
      {streams.map((s) => <Stream key={s.k} sim={sim} flow={s.flow} color={s.color} geo={s.geo} dir={s.dir} />)}
    </>
  )
}

/** A body of water whose surface follows a simulated level. Fills `h` when level is 1. */
export function Pool({ p, w, h, d, sim, name, water = 'clean', round = false, bubbles, clear = false }: { p: V3; w: number; h: number; d: number; sim: Sim; name: string; water?: keyof typeof WATER; round?: boolean; bubbles?: string; clear?: boolean }) {
  const body = useRef<THREE.Mesh>(null), top = useRef<THREE.Mesh>(null), dots = useRef<THREE.InstancedMesh>(null)
  const m = useMemo(() => {
    const t = new THREE.CanvasTexture(streaks()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w * 0.9, d * 1.6)
    return { body: new THREE.MeshPhysicalMaterial({ color: WATER[water], transparent: true, opacity: clear ? 0.42 : 0.72, roughness: 0.1, depthWrite: false }), top: new THREE.MeshPhysicalMaterial({ color: new THREE.Color(WATER[water]).lerp(new THREE.Color('#ffffff'), 0.22), roughness: 0.06, clearcoat: 1, bumpMap: t, bumpScale: 2.2, transparent: true, opacity: 0.92, side: THREE.DoubleSide }), t }
  }, [water, w, d, clear])
  useEffect(() => () => { m.t.dispose(); m.body.dispose(); m.top.dispose() }, [m])
  const seeds = useMemo(() => Array.from({ length: 70 }, (_, i) => [((i * 0.61803) % 1) - 0.5, ((i * 0.7548) % 1) - 0.5, (i * 0.381) % 1, 0.5 + ((i * 0.917) % 1)]), []), M = useMemo(() => new THREE.Matrix4(), [])
  useFrame((_, dt) => {
    const l = Math.max(0.004, sim.level[name] ?? 0.7), H = l * h
    body.current!.scale.y = H; body.current!.position.y = p[1] + H / 2; top.current!.position.y = p[1] + H
    m.t.offset.x += Math.min(dt, 0.05) * 0.035; m.t.offset.y += Math.min(dt, 0.05) * 0.02
    if (dots.current) { const r = sim.flow[bubbles!] ?? 0; seeds.forEach((q, i) => { q[2] = (q[2] + Math.min(dt, 0.05) * 0.5 * q[3] * r) % 1; const s = 0.35 + q[2] * 0.9; M.makeScale(s, s, s).setPosition(p[0] + q[0] * w * 0.9 + Math.sin(q[2] * 9 + i) * 0.012, p[1] + 0.05 + q[2] * (H - 0.07), p[2] + q[1] * d * 0.9); dots.current!.setMatrixAt(i, M) }); dots.current.instanceMatrix.needsUpdate = true }
  })
  return (
    <>
      <mesh ref={body} position={p} material={m.body} renderOrder={2}>{round ? <cylinderGeometry args={[w / 2, w / 2, 1, 48, 1, true]} /> : <boxGeometry args={[w, 1, d]} />}</mesh>
      <mesh ref={top} position={p} rotation-x={-Math.PI / 2} material={m.top} renderOrder={3}>{round ? <circleGeometry args={[w / 2, 48]} /> : <planeGeometry args={[w, d]} />}</mesh>
      {bubbles && <instancedMesh ref={dots} args={[undefined, undefined, 70]} renderOrder={1}><sphereGeometry args={[0.013, 8, 6]} /><meshStandardMaterial color="#e6f1f3" roughness={0.2} transparent opacity={0.85} /></instancedMesh>}
    </>
  )
}

/** Concrete tank with a glass inspection face. Inner size w × h × d, floor at p.y. */
export function basin(k: MKit, p: V3, w: number, h: number, d: number, color = '#c3c8ca') {
  const t = 0.07, [x, y, z] = p
  k.add('concrete', box(w + t * 2, t, d + t * 2), x, y - t / 2, z, color); k.add('concrete', box(w + t * 2, h + 0.08, t), x, y + h / 2 + 0.04, z - d / 2 - t / 2, color)
  for (const s of [-1, 1]) k.add('concrete', box(t, h + 0.08, d + t), x + s * (w / 2 + t / 2), y + h / 2 + 0.04, z, color)
  k.add('clear', box(w, h + 0.02, 0.02), x, y + h / 2 + 0.01, z + d / 2 + 0.012, '#dfeaee')
  k.add('steel', box(w + 0.04, 0.03, 0.045), x, y + h + 0.035, z + d / 2 + 0.012, '#b9c0c5'); k.add('steel', box(w + 0.04, 0.03, 0.045), x, y + 0.01, z + d / 2 + 0.012, '#b9c0c5')
}
/** Vertical pressure vessel on legs, for sand and carbon filters. */
export function vessel(k: MKit, x: number, z: number, r: number, h: number, color: string) {
  const y = 0.28
  k.add('gloss', lathe([[0, y], [r * 0.5, y + 0.03], [r * 0.86, y + 0.1], [r, y + 0.2], [r, y + h - 0.2], [r * 0.86, y + h - 0.1], [r * 0.5, y + h - 0.03], [0, y + h]], 48), x, 0, z, color)
  for (let i = 0; i < 3; i++) { const a = 0.52 + (i * Math.PI * 2) / 3; k.add('cast', box(0.05, y + 0.18, 0.05), x + Math.sin(a) * r * 0.86, (y + 0.18) / 2, z + Math.cos(a) * r * 0.86, '#3a4147'); k.add('cast', box(0.13, 0.015, 0.13), x + Math.sin(a) * r * 0.86, 0.008, z + Math.cos(a) * r * 0.86, '#3a4147') }
  k.add('steel', cyl(0.075, 0.05, 0.075), x, y + h * 0.5, z + r * 0.98, '#c4c9cd'); k.add('steel', cyl(0.055, 0.07, 0.055), x, y + h * 0.5, z + r * 0.98, '#dfe3e5')
}
/** Small dosing tank with its metering pump. */
export function dosing(k: MKit, x: number, z: number, color = '#d9c04a') {
  k.add('gloss', lathe([[0, 0.02], [0.15, 0.02], [0.155, 0.04], [0.155, 0.46], [0.13, 0.49], [0.07, 0.5], [0.07, 0.53], [0, 0.53]]), x, 0, z, color)
  k.add('gloss', box(0.12, 0.13, 0.1), x + 0.02, 0.6, z, '#23476b'); k.add('gloss', cyl(0.045, 0.05, 0.045), x + 0.02, 0.59, z + 0.07, '#e8eaeb')
}
/** Rotary air blower with motor and silencer. */
export function blower(k: MKit, x: number, z: number) {
  k.add('cast', box(0.75, 0.07, 0.4), x, 0.05, z, '#2b3136')
  k.add('gloss', slab(0.26, 0.3, 0.26, 0.05, 0.02), x - 0.16, 0.24, z - 0.13, '#2f6f9f'); k.add('cast', cyl(0.12, 0.3, 0.12), x + 0.17, 0.22, z, '#5b6670', 0, Math.PI / 2)
  for (let i = 0; i < 9; i++) k.add('cast', cyl(0.128, 0.008, 0.128), x + 0.06 + i * 0.03, 0.22, z, '#5b6670', 0, Math.PI / 2)
  k.add('gloss', new THREE.CylinderGeometry(0.09, 0.09, 0.3, 28), x - 0.16, 0.56, z, '#8c979f')
}
/** Back wall of a plant room: painted dado, piers, skirting, a cable tray on brackets and strip lights. */
export function Room({ x, w, z, h = 3.9, dado = '#8d9ba3', paint = '#dfe2e2', tray = 2.95, lights = true }: { x: number; w: number; z: number; h?: number; dado?: string; paint?: string; tray?: number; lights?: boolean }) {
  const n = Math.max(2, Math.round(w / 3.2)), xs = Array.from({ length: n + 1 }, (_, i) => x - w / 2 + (i * w) / n)
  const at = lights ? Array.from({ length: n }, (_, i) => x - w / 2 + ((i + 0.5) * w) / n) : []
  return (
    <>
      <Solid deps={[x, w, z, h, dado, paint, tray]} make={(k) => {
        k.add('concrete', box(w, h - 1.2, 0.1), x, 1.2 + (h - 1.2) / 2, z, paint); k.add('concrete', box(w, 1.2, 0.1), x, 0.6, z, dado)
        k.add('matte', box(w, 0.018, 0.006), x, 1.2, z + 0.053, '#5c6a73'); k.add('concrete', box(w, 0.12, 0.03), x, 0.06, z + 0.065, '#6b757b')
        for (const p of xs) { k.add('concrete', box(0.32, h - 1.2, 0.09), p, 1.2 + (h - 1.2) / 2, z + 0.09, paint); k.add('concrete', box(0.32, 1.2, 0.09), p, 0.6, z + 0.09, dado) }
        // perforated tray, brackets and the cables lying in it
        const tz = z + 0.27
        for (const d of [-0.12, 0.12]) k.add('steel', box(w, 0.055, 0.006), x, tray, tz + d, '#b2b9bd')
        k.add('steel', box(w, 0.005, 0.24), x, tray - 0.026, tz, '#a7aeb2')
        for (let q = x - w / 2 + 0.5; q < x + w / 2; q += 1.4) { k.add('steel', box(0.03, 0.04, 0.32), q, tray - 0.05, tz - 0.02, '#8f979c'); k.add('steel', box(0.03, 0.2, 0.01), q, tray - 0.02, z + 0.056, '#8f979c') }
        ;['#17191b', '#1d2023', '#17191b', '#4a5055', '#17191b'].forEach((c, i) => k.add('rubber', new THREE.CylinderGeometry(0.013, 0.013, w, 8).rotateZ(Math.PI / 2), x, tray - 0.008, tz - 0.08 + i * 0.038, c))
        for (const p of at) k.add('gloss', box(1.5, 0.05, 0.13), p, h - 0.32, z + 0.42, '#eceeee')
      }} />
      {at.map((p) => <mesh key={p} position={[p, h - 0.35, z + 0.42]} rotation-x={Math.PI / 2}><planeGeometry args={[1.44, 0.09]} /><meshBasicMaterial color="#fffaf0" toneMapped={false} side={THREE.DoubleSide} /></mesh>)}
    </>
  )
}
/** Floor stand with a saddle, under a horizontal pipe whose centre is at p. */
export function stand(k: MKit, p: V3, r: number) {
  k.add('cast', box(0.05, p[1] - r - 0.02, 0.05), p[0], (p[1] - r - 0.02) / 2, p[2], '#3a4147'); k.add('cast', box(0.15, 0.014, 0.15), p[0], 0.007, p[2], '#3a4147')
  k.add('cast', box(0.07, 0.02, r * 2.2), p[0], p[1] - r - 0.01, p[2], '#3a4147')
}
/** Guard rail along x, standing on height y. */
export function rail(k: MKit, x0: number, x1: number, y: number, z: number) {
  const n = Math.max(1, Math.round((x1 - x0) / 1.1))
  for (let i = 0; i <= n; i++) k.add('steel', new THREE.CylinderGeometry(0.018, 0.018, 0.95, 10), x0 + ((x1 - x0) * i) / n, y + 0.475, z, '#aab2b7')
  for (const h of [0.5, 0.95]) k.add('steel', new THREE.CylinderGeometry(0.018, 0.018, x1 - x0, 10).rotateZ(Math.PI / 2), (x0 + x1) / 2, y + h, z, '#aab2b7')
  k.add('steel', box(x1 - x0, 0.1, 0.006), (x0 + x1) / 2, y + 0.05, z, '#aab2b7')
}
