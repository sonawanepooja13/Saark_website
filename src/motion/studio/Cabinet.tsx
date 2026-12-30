import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PANELS, type PanelId } from './specs'
import { wake, type Pose } from './core'
import { buildCabinet } from './build'
import { lcdTexture, powder } from './textures'

/** Stands in until a photograph is needed, so that no shader has to change later. */
const BLANK = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); BLANK.colorSpace = THREE.SRGBColorSpace; BLANK.needsUpdate = true
const loader = new THREE.TextureLoader()
export function photo(src: string) {
  const t = loader.load(src, wake); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}
const glowFix = (s: { fragmentShader: string }) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;') }

/** A complete SAARK panel at its measured proportions. Origin: centre of the front face, standing on y = 0. */
export function Cabinet({ id, state, interior = true, screen }: { id: PanelId; state: Pose; interior?: boolean; screen?: THREE.Texture }) {
  const P = PANELS[id]
  const b = useMemo(() => buildCabinet(P), [P])
  const doors = useRef<(THREE.Group | null)[]>([])
  const m = useMemo(() => {
    const n = powder()
    return {
      coat: new THREE.MeshPhysicalMaterial({ color: P.color, vertexColors: true, roughness: 0.62, metalness: 0, normalMap: n, normalScale: new THREE.Vector2(0.3, 0.3), clearcoat: 0.1, clearcoatRoughness: 0.5 }),
      dark: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.02 }),
      metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.27, metalness: 1, envMapIntensity: 2 }),
      white: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }),
      label: new THREE.MeshStandardMaterial({ map: b.atlas, roughness: 0.36 }),
      glow: Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.18, emissive: '#ffffff', emissiveIntensity: 0 }), { onBeforeCompile: glowFix }),
      glass: new THREE.MeshStandardMaterial({ color: '#dfe8ea', transparent: true, opacity: 0.13, roughness: 0.04, metalness: 0, envMapIntensity: 1.6 }),
    }
  }, [P, b])
  const hmi = useMemo(() => new THREE.MeshStandardMaterial({ color: '#0d1013', roughness: 0.06, emissive: '#ffffff', emissiveIntensity: 0, emissiveMap: screen ?? (P.hmi ? photo('/motion/intro/hmi.webp') : null) }), [P, screen])
  const lcd = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2c3532', roughness: 0.1, emissive: '#ffffff', emissiveIntensity: 0, emissiveMap: P.dpc ? lcdTexture(['1PC  1VC  1BC', '00.0 00.0 00.0']) : null }), [P])
  // Interior photographs load only when the panel is about to be opened.
  const inside = useRef<Record<string, THREE.MeshStandardMaterial>>({})
  const inner = (n: string) => (inside.current[n] ??= new THREE.MeshStandardMaterial({ map: BLANK, color: '#c9ced1', vertexColors: true, roughness: 0.58, metalness: 0, side: THREE.DoubleSide }))
  useEffect(() => () => {
    b.dispose(); [...Object.values(m), hmi, lcd].forEach((x) => { (x as THREE.MeshStandardMaterial).emissiveMap?.dispose(); x.dispose() })
    Object.values(inside.current).forEach((x) => { if (x.map !== BLANK) x.map?.dispose(); x.dispose() }); inside.current = {}
  }, [b, m, hmi, lcd])

  useFrame(() => {
    b.doors.forEach((d, i) => {
      const g = doors.current[i]
      // Doors after the first follow slightly later, as they would by hand.
      const t = THREE.MathUtils.clamp(state.door * (1 + 0.14 * (b.doors.length - 1)) - 0.14 * i, 0, 1)
      if (g) g.rotation.y = d.dir * d.max * t
    })
    hmi.emissiveIntensity = state.lit * 1.05; lcd.emissiveIntensity = state.lit * 0.85; m.glow.emissiveIntensity = state.lit * 1.6
    if (interior && (state.inside || state.door > 0) && inner(`${id}-plate`).map === BLANK) {
      const names = [`${id}-plate`, ...(b.bay ? [`${id}-door2`] : []), ...b.doors.map((d) => d.innerMap).filter(Boolean) as string[]]
      for (const n of names) { const x = inner(n); x.map = photo(`/motion/interior/${n}.webp`); x.color.set(n.endsWith('plate') ? '#ffffff' : '#dfe3e5') }
    }
  })
  const base = P.h / 2 + (P.stand ?? 0)
  const Parts = ({ g }: { g: Partial<Record<string, THREE.BufferGeometry>> }) => <>{Object.entries(g).map(([k, geo]) => <mesh key={k} geometry={geo} material={m[k as keyof typeof m]} castShadow={k === 'coat' || k === 'dark'} receiveShadow={k !== 'glass'} />)}</>
  return (
    <group position-y={base}>
      <Parts g={b.body} />
      {interior && <mesh geometry={b.plate} material={inner(`${id}-plate`)} receiveShadow />}
      {interior && b.bay && <mesh geometry={b.bay} material={inner(`${id}-door2`)} receiveShadow />}
      {b.doors.map((d, i) => (
        <group key={i} ref={(g) => { doors.current[i] = g }} position={d.pivot}>
          <Parts g={d.geo} />
          {interior && d.inner && <mesh geometry={d.inner} material={inner(d.innerMap!)} />}
          {d.screens.map((s, k) => <mesh key={k} position={[s.x, s.y, s.z]} material={s.kind === 'hmi' ? hmi : lcd}><planeGeometry args={[s.w, s.h]} /></mesh>)}
        </group>
      ))}
    </group>
  )
}
