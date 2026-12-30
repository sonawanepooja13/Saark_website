import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { box, cyl, lathe, slab, type V3 } from './kit'
import { Solid, flange, gauge, tube, vPump } from './solids'
import { Cabinet, photo } from './Cabinet'
import type { Pose } from './core'
import { meterFace } from './textures'

/** Ultra Wireless Water Meter UWWM-01: the controller used with both level sensors. */
export function LevelController({ terminals = false }: { terminals?: boolean }) {
  const face = useMemo(meterFace, [])
  useEffect(() => () => face.dispose(), [face])
  const w = 0.52, h = 0.3, y = 0.09 + h / 2
  return (
    <group>
      <Solid deps={[terminals]} make={(k) => {
        k.add('matte', slab(w, h, 0.17, 0.008, 0.003), 0, y, -0.176, '#1b1c1e')
        for (const a of [-1, 1]) for (const b of [-1, 1]) {
          k.add('steel', cyl(0.0115, 0.008, 0.0105), a * (w / 2 - 0.018), y + (b > 0 ? h * 0.36 : -h * 0.36), 0.008, '#d8dcdf')
          for (const r of [0.6, 2.17]) k.add('matte', box(0.013, 0.002, 0.001), a * (w / 2 - 0.018), y + (b > 0 ? h * 0.36 : -h * 0.36), 0.0125, '#33373a', 0, 0, r)
        }
        // clear terminal cover and base
        k.add('matte', slab(w * 0.96, 0.09, 0.09, 0.006, 0.002), 0, 0.045, -0.176, '#1d1e20')
        k.add('clear', slab(w * 0.94, 0.082, 0.12, 0.012, 0.004), 0, 0.046, -0.12, '#9fb0b8')
        if (terminals) for (const [x0, n] of [[-0.2, 16], [0.095, 6]] as const) {
          k.add('gloss', box(n * 0.0172 + 0.004, 0.034, 0.03), x0 + (n - 1) * 0.0086, 0.043, -0.05, '#1f7a4b')
          for (let i = 0; i < n; i++) { k.add('steel', cyl(0.0048, 0.004, 0.0048, 14), x0 + i * 0.0172, 0.05, -0.0335, '#c8ccd0'); k.add('matte', box(0.0085, 0.008, 0.002), x0 + i * 0.0172, 0.034, -0.0345, '#0a2616') }
        }
      }} />
      <mesh position={[0, y, 0.0003]}><planeGeometry args={[w - 0.006, h - 0.006]} /><meshPhysicalMaterial map={face} roughness={0.34} clearcoat={0.5} clearcoatRoughness={0.12} /></mesh>
    </group>
  )
}
/** Ultrasonic transducer. Origin at its lower rim, pointing down. */
export function UltrasonicSensor({ cable = false }: { cable?: boolean }) {
  return <Solid deps={[cable]} make={(k) => {
    k.add('gloss', lathe([[0, 0.418], [0.042, 0.418], [0.0455, 0.414], [0.0455, 0.352], [0.064, 0.34], [0.066, 0.336], [0.066, 0.245], [0, 0.245]]), 0, 0, 0, '#ecebe6')
    k.add('gloss', lathe([[0.066, 0.245], [0.068, 0.243], [0.068, 0.166], [0.062, 0.158], [0.044, 0.152], [0.045, 0.14], [0.06, 0.004], [0.059, 0], [0.054, 0], [0.036, 0.1], [0, 0.1]]), 0, 0, 0, '#17181b')
    if (cable) tube(k, 'rubber', '#1b1d20', [[0, 0.41, 0], [0, 0.56, 0], [0.3, 0.6, 0]], 0.009, 0.08)
  }} />
}
/** Submersible stainless pressure transducer. Origin at its lower end. */
export function HydrostaticSensor({ coil = false, cable = 0 }: { coil?: boolean; cable?: number }) {
  return <Solid deps={[coil, cable]} make={(k) => {
    k.add('matte', lathe([[0, 0], [0.036, 0], [0.038, 0.012]]), 0, 0, 0, '#17181a')
    k.add('steel', lathe([[0.038, 0.012], [0.04, 0.016], [0.04, 0.37], [0.037, 0.376], [0, 0.376]]), 0, 0, 0, '#cfcbc2')
    k.add('rubber', lathe([[0.024, 0.376], [0.025, 0.4], [0.021, 0.405], [0.021, 0.52], [0.013, 0.555], [0, 0.555]]), 0, 0, 0, '#101113')
    if (cable) k.add('rubber', new THREE.CylinderGeometry(0.0095, 0.0095, cable, 12), 0, 0.55 + cable / 2, 0, '#111214')
    if (coil) {
      const pts: THREE.Vector3[] = [new THREE.Vector3(0, 0.55, 0), new THREE.Vector3(0.0, 0.62, -0.005), new THREE.Vector3(-0.045, 0.655, -0.02), new THREE.Vector3(-0.095, 0.6, -0.035)]
      for (let i = 0; i <= 8 * 26; i++) { const n = i / 26, a = 2.75 + n * Math.PI * 2, r = 0.186 + 0.024 * Math.sin(n * 2.3) + 0.012 * Math.sin(n * 5.1 + 1); pts.push(new THREE.Vector3(-0.02 + Math.cos(a) * r, 0.385 + Math.sin(a) * r, -0.05 - 0.008 * n + 0.014 * Math.sin(n * 7.7))) }
      k.add('rubber', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 1300, 0.0085, 8), 0, 0, 0, '#121315')
    }
  }} />
}

/** Panel on its stand beside a four-pump set, after the brochure photograph. */
export function BoosterSet({ state }: { state: Pose }) {
  return (
    <group>
      <group position={[-0.78, 0, 0.12]}><Cabinet id="booster" state={state} interior={false} /></group>
      <Solid make={(k) => {
        const xs = [0.16, 0.45, 0.74, 1.03], y = 0.1
        for (const z of [-0.36, 0.12]) k.add('cast', box(1.75, 0.055, 0.055), 0.52, 0.055, z, '#131416')
        for (const x of [-0.24, 0.3, 0.86, 1.34]) { k.add('cast', box(0.055, 0.055, 0.6), x, 0.055, -0.12, '#131416'); k.add('cast', box(0.08, 0.028, 0.08), x, 0.014, 0.12, '#1d1f22'); k.add('cast', box(0.08, 0.028, 0.08), x, 0.014, -0.36, '#1d1f22') }
        for (const x of xs) {
          vPump(k, x, y - 0.018, -0.12, 0.92)
          // delivery: check valve then a stub into the front header
          k.add('gloss', cyl(0.07, 0.085, 0.07), x, y + 0.06, 0.125, '#1a50c8'); k.add('gloss', cyl(0.05, 0.05, 0.05), x, y + 0.06, 0.18, '#1a50c8')
          k.add('steel', cyl(0.045, 0.14, 0.045), x, y + 0.06, 0.25, '#c9ced2')
          k.add('steel', cyl(0.045, 0.1, 0.045), x, y + 0.06, -0.35, '#c9ced2')
        }
        tube(k, 'steel', '#d6dade', [[-0.16, y + 0.06, 0.35], [1.36, y + 0.06, 0.35]], 0.062); tube(k, 'steel', '#c9ced2', [[-0.2, y + 0.06, -0.42], [1.32, y + 0.06, -0.42]], 0.062)
        for (const [x, z] of [[-0.17, 0.35], [1.37, 0.35], [-0.21, -0.42], [1.33, -0.42]]) flange(k, [x, y + 0.06, z], 'x', 0.062)
        gauge(k, 0.31, y + 0.12, 0.35, 0.042); gauge(k, 0.88, y + 0.12, 0.35, 0.042)
        tube(k, 'rubber', '#101113', [[-0.5, 0.31, 0], [-0.5, 0.17, 0], [0.1, 0.16, -0.02], [0.12, 0.5, 0.02]], 0.014, 0.05)
      }} />
    </group>
  )
}

/** Screen glass that shows an actual SAARK application page. */
function Display({ src, w, h, p, state, tilt = 0 }: { src: string; w: number; h: number; p: V3; state: Pose; tilt?: number }) {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: '#07090b', roughness: 0.08, emissive: '#fff', emissiveIntensity: 0, emissiveMap: photo(src) }), [src])
  useEffect(() => () => { m.emissiveMap?.dispose(); m.dispose() }, [m])
  useFrame(() => { m.emissiveIntensity = state.lit * 0.95 })
  return <mesh position={p} rotation-x={tilt} material={m}><planeGeometry args={[w, h]} /></mesh>
}
export function Laptop({ src, state, s = 1 }: { src: string; state: Pose; s?: number }) {
  const w = 1.0, h = 0.62, a = -0.24
  return (
    <group scale={s}>
      <Solid make={(k) => {
        k.add('steel', slab(w, 0.68, 0.028, 0.03, 0.006), 0, 0, 0, '#a9afb5', -Math.PI / 2)
        for (let r = 0; r < 5; r++) for (let i = 0; i < 14; i++) k.add('matte', box(0.052, 0.006, 0.044), -0.4 + i * 0.0615, 0.0295, -0.21 + r * 0.054, '#16181a')
        k.add('steel', slab(0.3, 0.17, 0.0015, 0.01, 0.0005), 0, 0.028, 0.21, '#8d9399', -Math.PI / 2)
        k.add('matte', new THREE.CylinderGeometry(0.012, 0.012, w * 0.8, 14).rotateZ(Math.PI / 2), 0, 0.03, -0.335, '#202326')
      }} />
      <group position={[0, 0.035, -0.335]} rotation-x={a}>
        <Solid make={(k) => { k.add('steel', slab(w, h, 0.014, 0.026, 0.004), 0, h / 2, -0.012, '#9da3a9'); k.add('gloss', slab(w - 0.014, h - 0.014, 0.004, 0.022, 0.001), 0, h / 2, 0.0005, '#0a0b0d') }} />
        <Display src={src} w={w - 0.05} h={(w - 0.05) * 0.431} p={[0, h / 2 + 0.008, 0.0055]} state={state} />
      </group>
    </group>
  )
}
export function Phone({ src, state, s = 1 }: { src: string; state: Pose; s?: number }) {
  return (
    <group scale={s} rotation-x={-0.12} position-y={0.004}>
      <Solid make={(k) => { k.add('steel', slab(0.4, 0.83, 0.036, 0.055, 0.008), 0, 0.415, -0.036, '#3a3e43'); k.add('gloss', slab(0.386, 0.816, 0.003, 0.05, 0.001), 0, 0.415, -0.0015, '#08090a'); k.add('steel', box(0.004, 0.08, 0.014), 0.201, 0.55, -0.018, '#565b60') }} />
      <Display src={src} w={0.364} h={0.782} p={[0, 0.415, 0.003]} state={state} />
    </group>
  )
}
/** Folded steel stand for the phone and the sensors. */
export function Rest({ w, h, z = -0.05 }: { w: number; h: number; z?: number }) {
  return <Solid make={(k) => { k.add('gloss', slab(w, h, 0.012, 0.01, 0.003), 0, h / 2 - 0.004, z - 0.03, '#d9dde0', -0.12); k.add('gloss', box(w, 0.012, 0.2), 0, 0.006, z + 0.03, '#d9dde0') }} />
}
