import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { box, cyl, lathe, slab, type V3 } from '../studio/kit'
import { Solid, flange, gauge, hPump, tube, vPump, valve } from '../studio/solids'
import { Cabinet } from '../studio/Cabinet'
import { pose } from '../studio/core'
import { HydrostaticSensor, Laptop, LevelController, Phone, UltrasonicSensor } from '../studio/devices'
import { PANELS, type PanelId } from '../studio/specs'
import { Pipes, Pool, Room, basin, blower, dosing, rail, stand, vessel, type Run } from './parts'
import type { Sim } from './sim'

const on = pose({ lit: 1 })
/** Panel hung on the wall at a height, or standing when it has a frame. */
function Panel({ id, p, s = 1, screen }: { id: PanelId; p: V3; s?: number; screen?: THREE.Texture }) {
  return <group position={p} scale={s}><Cabinet id={id} state={on} interior={false} screen={screen} /></group>
}
/** Run lamp on each pump: green while the pump turns. */
function Lamps({ at, sim }: { at: V3[]; sim: Sim }) {
  const r = useRef<(THREE.MeshStandardMaterial | null)[]>([])
  useFrame(() => r.current.forEach((m, i) => m && (m.emissiveIntensity = (sim.pumps[i] ?? 0) > 0.05 ? 0.6 + (sim.pumps[i] ?? 0) * 1.2 : 0)))
  return <>{at.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[0.021, 16, 12]} /><meshStandardMaterial ref={(m) => { r.current[i] = m }} color="#1d6b43" emissive="#1fe07f" emissiveIntensity={0} roughness={0.25} /></mesh>)}</>
}

/** Hydro-pneumatic pump room: break tank, vertical pumps, common delivery header and riser. */
export function PumpRoom({ sim, n, panel, screen, outside = false }: { sim: Sim; n: number; panel: PanelId; screen?: THREE.Texture; outside?: boolean }) {
  const gap = 0.6, x0 = 0.25, xs = Array.from({ length: n }, (_, i) => x0 + i * gap), end = x0 + (n - 1) * gap + 0.6
  const runs = useMemo<Run[]>(() => [
    { pts: [[x0 - 0.42, 0.2, 0.42], [end, 0.2, 0.42]], r: 0.072, flow: 'main' },
    { pts: [[end + 0.03, 0.2, 0.42], [end + 0.32, 0.2, 0.42], [end + 0.32, 1.75, 0.42]], r: 0.072, flow: 'main', bend: 0.17 },
    { pts: [[end + 0.32, 1.78, 0.42], [end + 0.32, 2.35, 0.42], [end + 1.3, 2.35, 0.42]], r: 0.072, flow: 'main', bend: 0.17 },
    ...xs.map((x, i): Run => ({ pts: [[x, 0.2, 0.17], [x, 0.2, 0.37]], r: 0.05, flow: `p${i}`, cut: 0, ends: false })),
    { pts: [[-0.9, 0.2, -0.42], [end - 0.3, 0.2, -0.42]], r: 0.075, flow: 'main', cut: 0 },
    ...xs.map((x): Run => ({ pts: [[x, 0.2, -0.4], [x, 0.2, -0.15]], r: 0.05, flow: 'main', cut: 0, ends: false })),
  ], [n]) // eslint-disable-line
  return (
    <group>
      <Solid deps={[n, outside]} make={(k) => {
        k.add('concrete', slab(n * gap + 0.5, 1.15, 0.1, 0.02, 0.01), x0 + ((n - 1) * gap) / 2, 0, 0, '#b9bfc2', -Math.PI / 2)
        basin(k, [-1.75, 0.12, -0.15], 1.5, 1.35, 1.1)
        xs.forEach((x) => {
          vPump(k, x, 0.1, 0, 1.12); k.add('gloss', cyl(0.078, 0.07, 0.078), x, 0.2, 0.29, '#1f63c4')
          // isolating valve on the suction side
          k.add('gloss', cyl(0.078, 0.045, 0.078), x, 0.2, -0.29, '#1f63c4'); k.add('gloss', new THREE.CylinderGeometry(0.014, 0.014, 0.13, 12), x, 0.32, -0.29, '#1f63c4'); k.add('cast', box(0.026, 0.014, 0.17), x, 0.39, -0.35, '#22262a')
          for (const a of [-1, 1]) for (const b of [-1, 1]) k.add('steel', new THREE.CylinderGeometry(0.012, 0.012, 0.03, 6), x + a * 0.135, 0.145, b * 0.135, '#a9afb4')
        })
        // header stands, and the branch that joins the pressure vessel to the riser
        for (const x of [x0 - 0.3, x0 + ((n - 1) * gap) / 2 + 0.3, end - 0.02]) stand(k, [x, 0.2, 0.42], 0.072)
        stand(k, [-0.62, 0.2, -0.42], 0.075)
        tube(k, 'steel', '#cdd2d6', [[end + 0.38, 1.12, 0.42], [end + 0.75, 1.12, 0.42], [end + 0.75, 1.12, 0.35], [end + 0.75, 0.9, 0.35]], 0.024, 0.06); valve(k, [end + 0.56, 1.12, 0.42], 'x', 0.026)
        for (let i = 0; i < 3; i++) { const a = 0.4 + (i * Math.PI * 2) / 3; k.add('cast', box(0.035, 0.2, 0.035), end + 0.75 + Math.sin(a) * 0.14, 0.1, 0.35 + Math.cos(a) * 0.14, '#7d1a15'); k.add('cast', box(0.08, 0.012, 0.08), end + 0.75 + Math.sin(a) * 0.15, 0.006, 0.35 + Math.cos(a) * 0.15, '#7d1a15') }
        gauge(k, end - 0.12, 0.27, 0.42, 0.06)
        // pressure transmitter
        k.add('steel', new THREE.CylinderGeometry(0.02, 0.02, 0.1, 14), end + 0.12, 0.31, 0.42, '#c9ced2'); k.add('gloss', new THREE.CylinderGeometry(0.03, 0.03, 0.09, 18), end + 0.12, 0.4, 0.42, '#25506f')
        // bladder vessel
        k.add('gloss', lathe([[0, 0.06], [0.1, 0.08], [0.17, 0.16], [0.18, 0.24], [0.18, 0.62], [0.17, 0.7], [0.1, 0.78], [0, 0.8]]), end + 0.75, 0, 0.35, '#b3241c')
        k.add('steel', new THREE.CylinderGeometry(0.03, 0.03, 0.16, 14), end + 0.75, 0.86, 0.35, '#c9ced2')
      }} />
      <Pool p={[-1.75, 0.12, -0.15]} w={1.5} h={1.35} d={1.1} sim={sim} name="tank" />
      <Pipes runs={runs} sim={sim} deps={[n]} />
      <Lamps sim={sim} at={xs.map((x) => [x, 1.0, 0.245])} />
      {outside
        ? <><Solid make={(k) => { for (const x of [-0.24, 0.24]) k.add('cast', box(0.06, 1.0, 0.06), x + end + 1.35, 0.5, -0.45, '#3a4046')
          // compound wall with piers and a coping, and a cable duct from the panel to the pumps
          k.add('concrete', box(16, 2.1, 0.16), 0.6, 1.05, -2.6, '#c9c5ba'); k.add('concrete', box(16.1, 0.09, 0.28), 0.6, 2.14, -2.6, '#aeaba2'); for (let x = -7; x < 9; x += 2.2) { k.add('concrete', box(0.34, 2.2, 0.3), x, 1.1, -2.56, '#bfbbb0'); k.add('concrete', box(0.42, 0.1, 0.38), x, 2.24, -2.56, '#a7a49b') }
          k.add('cast', box(end + 1.35 - x0, 0.06, 0.12), (end + 1.35 + x0) / 2, 0.03, -0.72, '#4a5157'); xs.forEach((x) => tube(k, 'rubber', '#17191b', [[x, 0.05, -0.72], [x, 0.62, -0.5], [x + 0.09, 0.98, -0.26], [x + 0.13, 1.02, 0.02]], 0.013, 0.09)) }} /><Panel id={panel} p={[end + 1.35, 0.75, -0.2]} /></>
        : <Panel id={panel} p={[x0 + ((n - 1) * gap) / 2 - 0.1, 1.45 + (n > 2 ? 0 : 0), -0.78]} screen={screen} s={PANELS[panel].h > 1.2 ? 0.86 : 1} />}
      {!outside && <><Room x={0.6} w={11} z={-1.25} />
        {/* supply from the tray into the panel, and one cable from the trunking to each motor */}
        <Solid deps={[n]} make={(k) => {
          const px = x0 + ((n - 1) * gap) / 2 - 0.1, top = 1.45 + PANELS[panel].h * (PANELS[panel].h > 1.2 ? 0.86 : 1)
          for (const dx of [-0.09, 0.09]) { tube(k, 'steel', '#b4bbbf', [[px + dx, top, -0.96], [px + dx, 2.93, -0.96]], 0.017); k.add('steel', new THREE.CylinderGeometry(0.026, 0.026, 0.03, 14), px + dx, top + 0.012, -0.96, '#8f979c') }
          k.add('gloss', box((n - 1) * gap + 0.5, 0.09, 0.07), px + 0.1, 1.28, -1.165, '#8d979d'); k.add('gloss', box(0.09, 0.2, 0.07), px, 1.38, -1.165, '#8d979d')
          xs.forEach((x) => tube(k, 'rubber', '#17191b', [[x + 0.02, 1.28, -1.13], [x + 0.02, 1.28, -0.5], [x + 0.09, 1.02, -0.3], [x + 0.13, 1.02, 0.02]], 0.013, 0.09))
        }} /></>}
    </group>
  )
}

/** Central plant: chiller, chilled water pumps, condenser pumps, cooling tower and an air handling unit. */
export function Hvac({ sim, n, panel }: { sim: Sim; n: number; panel: PanelId }) {
  const a = Math.ceil(n / 2), b = n - a, gap = 0.78, zA = 1.0, zB = 1.0
  const ax = Array.from({ length: a }, (_, i) => -2.75 + i * gap), bx = Array.from({ length: b }, (_, i) => 1.3 + i * gap)
  const runs = useMemo<Run[]>(() => {
    const out: Run[] = [
      // chilled loop: AHU return → pumps → chiller → AHU supply
      { pts: [[-4.1, 1.55, 0.35], [-3.4, 1.55, 0.35], [-3.4, 1.15, 0.35], [-2.95 + a * gap, 1.15, 0.35]], r: 0.085, flow: 'chilled', water: 'warm', color: '#2f7fb8', finish: 'gloss' },
      { pts: [[-2.95 + a * gap + 0.03, 1.15, 0.35], [-0.55, 1.15, 0.35], [-0.55, 0.62, 0.35]], r: 0.085, flow: 'chilled', water: 'warm', color: '#2f7fb8', finish: 'gloss' },
      { pts: [[-0.85, 1.62, -0.1], [-0.85, 2.35, -0.1], [-4.7, 2.35, -0.1], [-4.7, 1.7, -0.1]], r: 0.085, flow: 'chilled', water: 'chilled', color: '#2f7fb8', finish: 'gloss' },
      // condenser loop
      { pts: [[0.8, 0.62, 0.35], [0.8, 1.15, 0.35], [1.15 + b * gap, 1.15, 0.35]], r: 0.085, flow: 'cond', water: 'warm', color: '#3d8f62', finish: 'gloss', dir: -1 },
      { pts: [[1.18 + b * gap, 1.15, 0.35], [3.95, 1.15, 0.35], [3.95, 0.5, 0.35], [4.25, 0.5, 0.35]], r: 0.085, flow: 'cond', water: 'warm', color: '#3d8f62', finish: 'gloss', dir: -1 },
      { pts: [[0.95, 1.62, -0.1], [0.95, 2.6, -0.1], [4.75, 2.6, -0.1], [4.75, 2.1, -0.1]], r: 0.085, flow: 'cond', water: 'mid', color: '#3d8f62', finish: 'gloss' },
    ]
    ax.forEach((x, i) => out.push({ pts: [[x + 0.0, 0.7, zA - 0.08], [x, 1.15, zA - 0.08], [x, 1.15, 0.42]], r: 0.055, flow: `p${i}`, cut: 0, color: '#2f7fb8', finish: 'gloss', ends: false }))
    bx.forEach((x, i) => out.push({ pts: [[x + 0.0, 0.7, zB - 0.08], [x, 1.15, zB - 0.08], [x, 1.15, 0.42]], r: 0.055, flow: `p${a + i}`, cut: 0, color: '#3d8f62', finish: 'gloss', ends: false }))
    return out
  }, [n]) // eslint-disable-line
  const pump = (k: Parameters<typeof hPump>[0], x: number, color: string) => {
    // turned to face the viewer: the motor points forward
    const t = k.o; k.o = [0, 0, 0]; const before = Object.fromEntries(Object.entries(k.parts).map(([f, g]) => [f, g!.length]))
    hPump(k, 0, 0, 0, 0.95, color, color === '#2f7fb8' ? '#2a5876' : '#34684c')
    for (const [f, gs] of Object.entries(k.parts)) for (const g of gs!.slice(before[f] ?? 0)) { g.rotateY(-Math.PI / 2); g.translate(x - 0.048, 0.1, zA + 0.1) }
    k.o = t
  }
  return (
    <group>
      <Solid deps={[n]} make={(k) => {
        for (const [x, w] of [[-2.75 + ((a - 1) * gap) / 2, a * gap + 0.1], [1.3 + ((b - 1) * gap) / 2, b * gap + 0.1]]) k.add('concrete', slab(w, 1.4, 0.1, 0.02, 0.01), x, 0, zA + 0.36, '#b9bfc2', -Math.PI / 2)
        ax.forEach((x) => pump(k, x, '#2f7fb8')); bx.forEach((x) => pump(k, x, '#3d8f62'))
        // water-cooled chiller: two shells, compressor, control box
        k.add('concrete', slab(2.7, 1.2, 0.08, 0.02, 0.01), 0.05, 0, -0.35, '#b9bfc2', -Math.PI / 2)
        for (const [y, z, r, c] of [[0.52, -0.1, 0.3, '#33424e'], [1.12, -0.42, 0.33, '#3c4d5a']] as const) {
          k.add('gloss', new THREE.CylinderGeometry(r, r, 2.1, 44).rotateZ(Math.PI / 2), 0.05, y, z, c)
          for (const s of [-1, 1]) { k.add('gloss', new THREE.CylinderGeometry(r * 1.12, r * 1.12, 0.07, 44).rotateZ(Math.PI / 2), 0.05 + s * 1.08, y, z, c); k.add('gloss', new THREE.CylinderGeometry(r * 0.96, r * 1.02, 0.16, 44).rotateZ(-Math.PI / 2 * s), 0.05 + s * 1.19, y, z, c) }
        }
        k.add('gloss', new THREE.CylinderGeometry(0.21, 0.24, 0.9, 36).rotateZ(Math.PI / 2), 0.15, 1.6, -0.3, '#8d9aa4'); k.add('gloss', new THREE.CylinderGeometry(0.15, 0.15, 0.4, 30).rotateZ(Math.PI / 2), -0.5, 1.6, -0.3, '#8d9aa4')
        k.add('gloss', slab(0.55, 0.62, 0.2, 0.02, 0.006), 0.35, 0.98, 0.2, '#e2e6e8'); k.add('gloss', slab(0.24, 0.16, 0.01, 0.01, 0.002), 0.35, 1.1, 0.4, '#15181b')
        for (const x of [-0.85, 0.95]) for (const z of [-0.1]) flange(k, [x, 1.6, z], 'y', 0.085, 'gloss', x < 0 ? '#2f7fb8' : '#3d8f62')
        // air handling unit
        k.add('gloss', slab(1.5, 1.35, 1.1, 0.02, 0.008), -4.85, 0.95, -0.95, '#d9dee1'); k.add('cast', box(1.5, 0.12, 1.0), -4.85, 0.2, -0.4, '#4a5258')
        for (let i = 0; i < 26; i++) k.add('steel', box(0.6, 0.012, 0.03), -5.15, 0.5 + i * 0.035, 0.17, '#aeb6bb'); k.add('gloss', slab(0.56, 1.1, 0.012, 0.01, 0.003), -4.45, 0.95, 0.15, '#ccd3d7')
        // cooling tower
        k.add('gloss', slab(1.35, 0.4, 1.35, 0.03, 0.01), 5.0, 0.5, -0.85, '#9fb3ad'); k.add('gloss', slab(1.35, 0.75, 1.35, 0.03, 0.01), 5.0, 1.75, -0.85, '#b9cac4')
        for (const x of [-0.62, 0.62]) for (const z of [-0.8, 0.42]) k.add('steel', box(0.06, 0.75, 0.06), 5.0 + x, 1.05, z, '#aeb6bb')
        for (let i = 0; i < 8; i++) k.add('gloss', box(1.28, 0.012, 0.09), 5.0, 0.76 + i * 0.085, 0.44, '#c6d4cf', 0.7)
        k.add('gloss', lathe([[0.48, 2.12], [0.46, 2.2], [0.5, 2.36], [0.52, 2.36], [0.48, 2.2], [0.5, 2.12]]), 5.0, 0, -0.18, '#b9cac4')
        k.add('cast', box(0.12, 0.3, 0.12), 4.5, 0.15, 0.3, '#4a5258'); k.add('cast', box(0.12, 0.3, 0.12), 5.5, 0.15, 0.3, '#4a5258')
      }} />
      <Room x={0.1} w={18} z={-1.75} h={5.6} tray={3.35} dado="#7f939c" />
      <Fan p={[5.0, 2.24, -0.18]} sim={sim} flow="cond" />
      <Pipes runs={runs} sim={sim} deps={[n]} />
      <Lamps sim={sim} at={[...ax, ...bx].map((x) => [x - 0.048, 0.6, zA + 0.594])} />
      <Panel id={panel} p={[2.45, 0, -0.75]} s={0.9} />
    </group>
  )
}
function Fan({ p, sim, flow }: { p: V3; sim: Sim; flow: string }) {
  const g = useRef<THREE.Group>(null)
  useFrame((_, dt) => { g.current!.rotation.y += Math.min(dt, 0.05) * (sim.flow[flow] ?? 0) * 9 })
  return <group ref={g} position={p}><Solid make={(k) => { for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; k.add('gloss', box(0.4, 0.012, 0.13).rotateX(0.4), Math.cos(a) * 0.24, 0, -Math.sin(a) * 0.24, '#5d6b72', 0, a) } k.add('gloss', new THREE.CylinderGeometry(0.07, 0.07, 0.08, 20), 0, 0, 0, '#3e4a50') }} /></group>
}

/** Sewage treatment: collection, aeration, settling, filtration, treated water. */
export function Stp({ sim }: { sim: Sim }) {
  const T: [number, number, string, 'sewage' | 'mid' | 'treated'][] = [[-4.1, 1.3, 'raw', 'sewage'], [-2.1, 1.9, 'aer', 'sewage'], [0.1, 1.5, 'set', 'mid'], [4.15, 1.4, 'out', 'treated']], h = 1.15, d = 1.3
  const runs = useMemo<Run[]>(() => [
    { pts: [[-5.3, 1.75, 0.2], [-4.1, 1.75, 0.2], [-4.1, 1.2, 0.2]], r: 0.075, flow: 'main', water: 'sewage', color: '#6d7780', finish: 'gloss' },
    { pts: [[-3.7, 0.95, 0.1], [-3.7, 1.55, 0.1], [-2.75, 1.55, 0.1], [-2.75, 1.15, 0.1]], r: 0.06, flow: 'main', water: 'sewage', color: '#6d7780', finish: 'gloss' },
    { pts: [[-1.45, 1.0, 0.1], [-1.45, 1.55, 0.1], [-0.35, 1.55, 0.1], [-0.35, 1.15, 0.1]], r: 0.06, flow: 'main', water: 'mid', color: '#6d7780', finish: 'gloss' },
    { pts: [[0.6, 0.95, 0.1], [0.6, 1.5, 0.1], [1.0, 1.5, 0.08], [1.0, 0.24, 0.08], [1.12, 0.24, 0.08]], r: 0.05, bend: 0.09, flow: 'filter', water: 'mid' },
    { pts: [[1.298, 0.54, 0.12], [1.298, 1.72, 0.12], [2.05, 1.72, -0.1], [2.05, 1.52, -0.1]], r: 0.055, flow: 'filter', water: 'mid' },
    { pts: [[2.05, 0.4, -0.1], [2.05, 0.17, -0.1], [2.05, 0.17, 0.32], [2.4, 0.17, 0.32], [2.4, 1.72, 0.32], [2.4, 1.72, -0.1], [2.75, 1.72, -0.1], [2.75, 1.52, -0.1]], r: 0.05, flow: 'filter', water: 'mid' },
    { pts: [[2.75, 0.4, -0.1], [2.75, 0.17, -0.1], [3.18, 0.17, -0.1], [3.18, 1.6, -0.1], [3.85, 1.6, -0.1], [3.85, 1.2, -0.1]], r: 0.05, flow: 'filter', water: 'treated' },
    // air main and diffuser pipe
    { pts: [[-2.35, 0.75, -1.35], [-2.35, 1.95, -1.35], [-2.35, 1.95, 0.0], [-2.35, 0.2, 0.0]], r: 0.04, flow: 'air', cut: 0, color: '#8c979f', finish: 'gloss', ends: false },
  ], [])
  return (
    <group>
      <Solid make={(k) => {
        T.forEach(([x, w]) => basin(k, [x, 0.1, 0], w, h, d))
        for (let i = 0; i < 12; i++) k.add('steel', box(0.012, 0.6, 0.03), -4.6 + i * 0.045, 1.0, 0.45, '#8f989e', -0.35)
        for (const x of [-2.7, -2.35, -2.0, -1.65, -1.4]) k.add('gloss', new THREE.CylinderGeometry(0.02, 0.02, 1.1, 12).rotateX(Math.PI / 2), x, 0.15, 0, '#39434a')
        k.add('gloss', new THREE.CylinderGeometry(0.02, 0.02, 1.4, 12).rotateZ(Math.PI / 2), -2.05, 0.15, 0, '#39434a')
        // settling hopper and sludge line
        for (const s of [-1, 1]) k.add('concrete', box(0.75, 0.05, d), 0.1 + s * 0.42, 0.3, 0, '#aeb5b8', 0, 0, s * 0.55)
        rail(k, -4.8, 0.95, 1.3, -0.72); rail(k, 3.4, 4.9, 1.3, -0.72)
        blower(k, -2.1, -1.35); hPump(k, 1.45, 0, 0.08, 0.8, '#2f6f9f')
        vessel(k, 2.05, -0.1, 0.3, 1.25, '#2d79ad'); vessel(k, 2.75, -0.1, 0.3, 1.25, '#3b8f79')
        dosing(k, 3.45, -0.75)
      }} />
      {T.map(([x, w, n, c]) => <Pool key={n} p={[x, 0.1, 0]} w={w} h={h} d={d} sim={sim} name={n} water={c} bubbles={n === 'aer' ? 'air' : undefined} />)}
      <Pipes runs={runs} sim={sim} /><Lamps sim={sim} at={[[1.866, 0.4, 0.14]]} />
      <Room x={0.3} w={16} z={-2.5} h={4.2} tray={3.3} dado="#7f8c86" paint="#d9dcd6" />
      <Panel id="stp-wtp" p={[5.75, 0.25, 0]} s={1.05} />
      <Solid make={(k) => { for (const x of [-0.42, 0.42]) k.add('cast', box(0.05, 0.3, 0.2), 5.75 + x, 0.13, -0.18, '#24282c') }} />
    </group>
  )
}
/** Water treatment: raw tank, pump, dosing, sand filter, carbon filter, treated tank. */
export function Wtp({ sim }: { sim: Sim }) {
  const runs = useMemo<Run[]>(() => [
    { pts: [[-3.05, 0.3, 0.1], [-2.42, 0.3, 0.1]], r: 0.06, flow: 'main', water: 'raw' },
    { pts: [[-2.18, 0.635, 0.148], [-2.18, 1.95, 0.15], [-0.6, 1.95, 0], [-0.6, 1.76, 0]], r: 0.06, flow: 'main', water: 'raw' },
    { pts: [[-0.6, 0.42, 0], [-0.6, 0.15, 0], [0.12, 0.15, 0], [0.12, 1.95, 0], [0.8, 1.95, 0], [0.8, 1.76, 0]], r: 0.06, flow: 'main', water: 'mid' },
    { pts: [[0.8, 0.42, 0], [0.8, 0.15, 0], [1.5, 0.15, 0], [1.5, 1.85, 0], [2.4, 1.85, 0], [2.4, 1.45, 0]], r: 0.06, flow: 'main', water: 'treated' },
    { pts: [[-1.35, 0.62, -0.35], [-1.35, 1.4, -0.35], [-1.35, 1.88, 0.1]], r: 0.012, flow: 'dose', cut: 0, color: '#d9c04a', finish: 'gloss', ends: false },
  ], [])
  return (
    <group>
      <Solid make={(k) => {
        basin(k, [-4, 0.1, 0], 1.7, 1.4, 1.3); basin(k, [2.95, 0.1, 0], 1.7, 1.4, 1.3)
        hPump(k, -2.0, 0, 0.1, 0.95, '#2f6f9f'); dosing(k, -1.35, -0.35); vessel(k, -0.6, 0, 0.42, 1.5, '#2d79ad'); vessel(k, 0.8, 0, 0.42, 1.5, '#3b8f79')
        gauge(k, -1.1, 2.0, 0.05, 0.055)
      }} />
      <Pool p={[-4, 0.1, 0]} w={1.7} h={1.4} d={1.3} sim={sim} name="raw" water="raw" /><Pool p={[2.95, 0.1, 0]} w={1.7} h={1.4} d={1.3} sim={sim} name="out" water="treated" />
      <Pipes runs={runs} sim={sim} /><Lamps sim={sim} at={[[-1.506, 0.46, 0.17]]} />
      <Room x={0.3} w={15} z={-1.9} h={4.2} tray={3.3} dado="#7c9db0" paint="#e3e8ea" />
      <Panel id="stp-wtp" p={[4.65, 0.25, 0]} s={1.05} /><Solid make={(k) => { for (const x of [-0.42, 0.42]) k.add('cast', box(0.05, 0.3, 0.2), 4.65 + x, 0.13, -0.18, '#24282c') }} />
    </group>
  )
}
/** Reverse osmosis skid: raw pump, cartridge filter, high-pressure pump, membranes, permeate and reject. */
export function Ro({ sim }: { sim: Sim }) {
  const runs = useMemo<Run[]>(() => [
    { pts: [[-2.55, 0.3, 0.1], [-2.06, 0.3, 0.1]], r: 0.05, flow: 'main', water: 'raw' },
    { pts: [[-1.83, 0.6, 0.145], [-1.83, 1.35, 0.145], [-0.95, 1.35, 0.14], [-0.95, 1.12, 0.14]], r: 0.05, flow: 'main', water: 'raw' },
    { pts: [[-0.8, 0.45, 0.2], [-0.45, 0.45, 0.2], [-0.45, 0.2, 0.2], [-0.2, 0.2, 0.2]], r: 0.045, flow: 'main', water: 'mid', bend: 0.09 },
    { pts: [[0.24, 0.2, 0.2], [0.52, 0.2, 0.2], [0.52, 1.62, 0.2], [0.72, 1.62, 0.2]], r: 0.045, flow: 'main', water: 'mid', bend: 0.1 },
    { pts: [[2.98, 1.62, 0.2], [3.2, 1.62, 0.2], [3.2, 0.95, 0.2], [3.75, 0.95, 0.2]], r: 0.045, flow: 'perm', water: 'treated', bend: 0.1 },
    { pts: [[2.98, 1.02, 0.2], [3.08, 1.02, 0.2], [3.08, 0.16, 0.2], [2.4, 0.16, 0.2]], r: 0.036, flow: 'rej', water: 'raw', bend: 0.08, color: '#8b949b', finish: 'gloss' },
  ], [])
  return (
    <group>
      <Solid make={(k) => {
        basin(k, [-3.4, 0.1, 0], 1.5, 1.25, 1.1); basin(k, [4.35, 0.1, 0], 1.1, 0.95, 1.1)
        hPump(k, -1.66, 0, 0.1, 0.9, '#2f6f9f')
        k.add('gloss', lathe([[0, 0.36], [0.1, 0.38], [0.12, 0.44], [0.12, 0.98], [0.135, 0.99], [0.135, 1.06], [0.08, 1.1], [0, 1.1]]), -0.95, 0, 0.14, '#2f7fb8'); k.add('cast', box(0.05, 0.9, 0.05), -0.95, 0.45, -0.05, '#2b3136')
        vPump(k, 0.02, 0.1, 0.2, 1.05, 'x')
        // membrane rack
        for (const x of [0.95, 2.75]) for (const z of [-0.22, 0.32]) k.add('cast', box(0.06, 1.85, 0.06), x, 0.92, z, '#2b3136')
        for (const y of [1.02, 1.32, 1.62]) {
          for (const z of [0.2, -0.1]) {
            k.add('gloss', new THREE.CylinderGeometry(0.1, 0.1, 2.1, 36).rotateZ(Math.PI / 2), 1.85, y, z, '#f0f2f2')
            for (const s of [-1, 1]) { k.add('gloss', new THREE.CylinderGeometry(0.112, 0.112, 0.09, 36).rotateZ(Math.PI / 2), 1.85 + s * 1.03, y, z, '#2f7fb8'); k.add('steel', new THREE.CylinderGeometry(0.04, 0.04, 0.12, 20).rotateZ(Math.PI / 2), 1.85 + s * 1.1, y, z, '#cdd2d6') }
          }
          for (const x of [0.95, 2.75]) k.add('cast', box(0.05, 0.04, 0.56), x, y - 0.125, 0.05, '#2b3136')
        }
        for (const [x, d] of [[0.76, 1], [2.94, 1]] as const) k.add('steel', new THREE.CylinderGeometry(0.035, 0.035, 0.62 * d, 18), x, 1.32, 0.2, '#cdd2d6')
        k.add('cast', box(5, 0.08, 0.9), 0.7, 0.04, 0.1, '#3a4147'); gauge(k, 0.52, 1.66, 0.2, 0.05); gauge(k, 0.4, 0.24, 0.2, 0.045)
      }} />
      <Pool p={[-3.4, 0.1, 0]} w={1.5} h={1.25} d={1.1} sim={sim} name="raw" water="raw" /><Pool p={[4.35, 0.1, 0]} w={1.1} h={0.95} d={1.1} sim={sim} name="out" water="treated" />
      <Pipes runs={runs} sim={sim} /><Lamps sim={sim} at={[[-1.19, 0.43, 0.165], [0.02, 0.98, 0.41]]} />
      <Room x={0.4} w={14} z={-1.7} h={4.1} tray={3.2} dado="#b9c9c6" paint="#eceeed" />
      <Panel id="ro-iot" p={[-0.35, 1.45, -0.7]} s={0.95} /><Solid make={(k) => { for (const x of [-0.7, 0]) k.add('cast', box(0.05, 2.3, 0.05), x, 1.15, -1.0, '#3a4147') }} />
    </group>
  )
}

/** Fire pump room. Equipment is identified only: nothing here represents an operating sequence. */
export function FireRoom({ sim, bms = false }: { sim: Sim; bms?: boolean }) {
  const R = '#c3161a', runs = useMemo<Run[]>(() => [
    { pts: [[-2.7, 1.5, 0.1], [2.9, 1.5, 0.1]], r: 0.1, flow: 'x', cut: 0, color: R, finish: 'gloss' },
    { pts: [[2.93, 1.5, 0.1], [3.25, 1.5, 0.1], [3.25, 2.7, 0.1]], r: 0.1, flow: 'x', cut: 0, color: R, finish: 'gloss' },
    ...[-2.05, -0.55, 1.13].map((x): Run => ({ pts: [[x, 0.8, 0.15], [x, 1.42, 0.15]], r: 0.075, flow: 'x', cut: 0, color: R, finish: 'gloss' })),
    { pts: [[2.45, 0.2, 0.33], [2.45, 0.2, 0.5], [2.75, 0.2, 0.5], [2.75, 1.42, 0.5], [2.75, 1.42, 0.15]], r: 0.032, flow: 'x', cut: 0, color: R, finish: 'gloss', ends: false },
  ], [])
  return (
    <group>
      <Solid make={(k) => {
        for (const [x, w] of [[-1.65, 1.35], [-0.15, 1.35], [1.75, 1.9], [2.7, 0.01]]) k.add('concrete', slab(w, 0.95, 0.1, 0.02, 0.01), x, 0, 0.1, '#b9bfc2', -Math.PI / 2)
        hPump(k, -1.85, 0.1, 0.1, 1.05, R, '#8f1417'); hPump(k, -0.35, 0.1, 0.1, 1.05, R, '#8f1417')
        // diesel-engine driven pump
        const e = 1.95; hPump(k, 1.33, 0.1, 0.1, 1.05, R, '#8f1417')
        k.add('gloss', slab(0.85, 0.55, 0.42, 0.03, 0.012), e + 0.1, 0.62, -0.1, '#a5181b'); k.add('gloss', slab(0.7, 0.14, 0.3, 0.02, 0.01), e + 0.08, 0.96, -0.04, '#33393e')
        for (let i = 0; i < 4; i++) k.add('steel', new THREE.CylinderGeometry(0.035, 0.035, 0.1, 16), e - 0.2 + i * 0.18, 1.05, 0.1, '#b9bfc3')
        k.add('gloss', new THREE.CylinderGeometry(0.075, 0.075, 0.22, 24), e - 0.12, 0.58, 0.38, '#e6b422'); k.add('gloss', new THREE.CylinderGeometry(0.06, 0.06, 0.18, 24), e + 0.12, 0.6, 0.38, '#20262b')
        k.add('cast', slab(0.1, 0.6, 0.5, 0.02, 0.005), e + 0.62, 0.62, -0.15, '#22272b'); for (let i = 0; i < 12; i++) k.add('cast', box(0.012, 0.03, 0.44), e + 0.68, 0.38 + i * 0.043, 0.1, '#444b51')
        tube(k, 'steel', '#8b9196', [[e - 0.1, 1.05, -0.1], [e - 0.1, 2.4, -0.1], [e - 0.1, 2.4, -1.4]], 0.05, 0.14)
        // jockey pump
        k.add('concrete', slab(0.42, 0.5, 0.1, 0.02, 0.01), 2.86, 0, 0.75, '#b9bfc2', -Math.PI / 2); vPump(k, 2.86, 0.1, 0.75, 0.72, 'z', '#8f1417')
        for (const x of [-2.05, -0.55, 1.13]) valve(k, [x, 1.13, 0.15], 'y', 0.075, '#20262b')
        // pressure switches on the header
        for (const x of [-1.3, 0.3, 2.0]) { k.add('steel', new THREE.CylinderGeometry(0.012, 0.012, 0.14, 10), x, 1.66, 0.1, '#b48a4a'); k.add('gloss', slab(0.1, 0.14, 0.07, 0.012, 0.004), x, 1.79, 0.07, '#dfe3e5') }
        gauge(k, -2.4, 1.59, 0.1, 0.07); gauge(k, 2.6, 1.59, 0.1, 0.07)
      }} />
      <Pipes runs={runs} sim={sim} />
      <Room x={-0.4} w={13} z={-1.6} h={4.1} tray={3.2} dado="#7d8488" paint="#d6d8d7" />
      <Panel id="fire" p={[-3.6, 0, 0.1]} />
      {bms && <><Solid make={(k) => { k.add('gloss', slab(1.5, 0.75, 0.04, 0.02, 0.008), -3.3, 0.74, 1.75, '#dfe3e5', -Math.PI / 2); for (const x of [-0.68, 0.68]) for (const z of [-0.3, 0.3]) k.add('cast', box(0.045, 0.74, 0.045), -3.3 + x, 0.37, 1.75 + z, '#2b3136') }} />
        <group position={[-3.45, 0.78, 1.75]} rotation-y={0.1}><Laptop src="/motion/bms/w-home.webp" state={on} s={0.72} /></group><group position={[-2.8, 0.78, 1.95]} rotation-y={-0.15}><Phone src="/motion/bms/m-home.webp" state={on} s={0.4} /></group></>}
    </group>
  )
}

/** Sound pulses between the sensor and the surface: down, reflected, and back. */
function Pulses({ sim, top, tankY, h, x }: { sim: Sim; top: number; tankY: number; h: number; x: number }) {
  const g = useRef<THREE.Group>(null)
  const geo = useMemo(() => new THREE.TorusGeometry(1, 0.012, 8, 56).rotateX(Math.PI / 2), []), ms = useMemo(() => Array.from({ length: 6 }, (_, i) => new THREE.MeshBasicMaterial({ color: i % 2 ? '#e2711d' : '#125f90', transparent: true, depthWrite: false })), [])
  useEffect(() => () => { geo.dispose(); ms.forEach((m) => m.dispose()) }, [geo, ms])
  useFrame(() => {
    const surf = tankY + sim.level.tank * h, D = top - surf
    g.current!.children.forEach((c, i) => {
      const back = i % 2 === 1, t = (sim.t * 0.42 + Math.floor(i / 2) / 3 + (back ? 0.5 : 0)) % 1, k = t * 2
      const vis = k < 1; c.visible = vis
      const y = back ? surf + D * k : top - D * k, travelled = back ? 1 + k : k
      c.position.set(x, y, 0); c.scale.set(0.05 + travelled * 0.1 * D, 1, 0.05 + travelled * 0.1 * D); ms[i].opacity = 0.95 - travelled * 0.32
    })
  })
  return <group ref={g}>{ms.map((m, i) => <mesh key={i} geometry={geo} material={m} renderOrder={6} />)}</group>
}
/** Tank with the ultrasonic sensor above the water. */
export function UltraTank({ sim }: { sim: Sim }) {
  const h = 1.7, y = 0.35
  const runs = useMemo<Run[]>(() => [{ pts: [[-2.3, 2.3, 0.3], [-1.05, 2.3, 0.3], [-1.05, 1.95, 0.3]], r: 0.05, flow: 'in' }, { pts: [[0.85, 0.5, 0.35], [2.0, 0.5, 0.35]], r: 0.05, flow: 'out' }], [])
  return (
    <group>
      <Solid make={(k) => {
        k.add('concrete', box(2.5, 0.28, 1.7), 0, 0.14, 0, '#b9bfc2'); basin(k, [-0.2, y, 0], 2, h, 1.4, '#d5dadc')
        k.add('steel', box(0.09, 0.05, 1.56), 0.1, y + h + 0.36, 0, '#b9c0c5'); for (const z of [-0.74, 0.74]) k.add('steel', box(0.09, 0.32, 0.05), 0.1, y + h + 0.2, z, '#b9c0c5')
        k.add('steel', new THREE.TorusGeometry(0.075, 0.012, 10, 30).rotateX(Math.PI / 2), 0.1, y + h + 0.34, 0, '#8d959a')
        k.add('gloss', slab(0.75, 1.75, 0.06, 0.01, 0.004), 1.85, 0.9, -0.25, '#e3e7e9')
        tube(k, 'rubber', '#1b1d20', [[0.1, y + h + 0.56, 0], [0.1, y + h + 0.74, 0], [1.85, y + h + 0.74, -0.08], [1.85, 1.62, -0.08]], 0.011, 0.12)
        for (let i = 0; i <= 10; i++) k.add('matte', box(i % 5 ? 0.05 : 0.1, 0.007, 0.004), -1.14 + (i % 5 ? 0.025 : 0.05), y + (i / 10) * h, 0.727, '#22303a')
      }} />
      <group position={[0.1, y + h + 0.14, 0]}><UltrasonicSensor /></group>
      <group position={[1.85, 1.2, 0.0]} scale={1.15}><LevelController /></group>
      <Pool p={[-0.2, y, 0]} w={2} h={h} d={1.4} sim={sim} name="tank" /><Pulses sim={sim} top={y + h + 0.14} tankY={y} h={h} x={0.1} /><Room x={0.3} w={12} z={-1.7} h={4.2} tray={3.4} />
      <Pipes runs={runs} sim={sim} />
    </group>
  )
}
/** Deep sump with the submersible sensor hanging near the floor. */
export function HydroTank({ sim }: { sim: Sim }) {
  const h = 3, y = 0.12, bar = useRef<THREE.Mesh>(null), head = useRef<THREE.Mesh>(null)
  useFrame(() => { const l = Math.max(0.02, sim.level.tank * h - 0.2); bar.current!.scale.y = l; bar.current!.position.y = y + 0.2 + l / 2; head.current!.position.y = y + 0.2 + l })
  return (
    <group>
      <Solid make={(k) => {
        basin(k, [-0.3, y, 0], 1.7, h, 1.3, '#b4babc')
        k.add('steel', box(0.08, 0.05, 1.45), 0.05, y + h + 0.12, 0, '#b9c0c5'); k.add('gloss', slab(0.16, 0.12, 0.12, 0.015, 0.005), 0.05, y + h + 0.2, 0.44, '#d7dbde')
        k.add('gloss', slab(0.75, 2.3, 0.06, 0.01, 0.004), 1.5, 1.35, -0.2, '#e3e7e9')
        tube(k, 'rubber', '#121315', [[0.05, y + h + 0.24, 0.5], [0.05, y + h + 0.42, 0.5], [1.38, y + h + 0.42, -0.06], [1.38, 1.86, -0.06]], 0.011, 0.12)
        for (let i = 0; i <= 12; i++) k.add('matte', box(i % 4 ? 0.05 : 0.1, 0.008, 0.004), -1.09 + (i % 4 ? 0.025 : 0.05), y + (i / 12) * h, 0.677, '#22303a')
      }} />
      <group position={[0.05, y + 0.12, 0.5]} scale={1.35}><HydrostaticSensor cable={(h - 0.75) / 1.35} /></group>
      <group position={[1.5, 1.55, 0.04]} scale={1.15}><LevelController terminals /></group>
      <Pool p={[-0.3, y, 0]} w={1.7} h={h} d={1.3} sim={sim} name="tank" clear /><Room x={0.3} w={14} z={-1.8} h={5} tray={4.2} dado="#8b9294" />
      {/* head of water above the sensor */}
      <mesh ref={bar} position={[-0.38, 1, 0.3]} renderOrder={6}><boxGeometry args={[0.018, 1, 0.004]} /><meshBasicMaterial color="#e2711d" depthTest={false} transparent /></mesh>
      <mesh ref={head} position={[-0.38, 1, 0.3]} renderOrder={6}><boxGeometry args={[0.16, 0.014, 0.004]} /><meshBasicMaterial color="#e2711d" depthTest={false} transparent /></mesh>
      <mesh position={[-0.38, y + 0.2, 0.3]} renderOrder={6}><boxGeometry args={[0.16, 0.014, 0.004]} /><meshBasicMaterial color="#e2711d" depthTest={false} transparent /></mesh>
    </group>
  )
}
