// Renders the homepage film to still frames. Development only: never part of the website build.
// Run `npm run dev`, then `node tools/film/render.mjs`. See readme.
import { useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { Product3D } from '../../src/motion/studio/Product3D'
import { PLINTH, Plinth } from '../../src/motion/studio/Plinth'
import { Contact, Studio, type SetLight } from '../../src/motion/studio/Studio'
import { Solid } from '../../src/motion/studio/solids'
import { slab } from '../../src/motion/studio/kit'
import { Stage } from '../../src/motion/studio/stage'
import { cam, pose, sizeOf, wake, type Cam } from '../../src/motion/studio/core'

/** Products on the stepped set: id, x, tier. */
const SLOTS: [string, number, number][] = [
  ['hydrostatic-level-controller', -1.3, 0], ['ultrasonic-level-controller', 1.15, 0], ['mobile-application', 2.3, 0], ['iot-monitoring', -2.65, 0],
  ['2-pump-multi-vfd-panel', -0.55, 1], ['3-pump-single-vfd-panel', 0.55, 1], ['fixed-speed-panels', -1.6, 1], ['outdoor-panels', 1.6, 1], ['web-dashboard', 2.85, 1], ['building-management-system', -3.05, 1],
  ['3-pump-multi-vfd-panel', -0.65, 2], ['stp-control-panel', 0.65, 2], ['ro-iot-panel', -1.85, 2], ['hvac-4-pump-panel', 2.35, 2],
  ['hvac-5-pump-panel', -1.05, 3], ['hvac-6-pump-panel', 1.1, 3], ['fire-fighting-panel', 3.3, 3], ['booster-pump-panels', -3.6, 3],
]
const TIERS = [[0, 0], [0.8, -1.9], [1.75, -3.9], [2.95, -6]]
const FEATURED = '2-pump-single-vfd-panel'
const FRAMES = [30, 32, 26, 24, 34]

// The wide picture leaves its left side dark for the words. The small one is framed for a phone.
const SMALL = innerWidth < innerHeight * 1.3, SX = SMALL ? 0 : 0.17, far = SMALL ? 1.12 : 1
const c: Cam = cam({ yaw: -0.62, pitch: 0.05, dist: 3.3 * far, ty: 0.6, sx: SX }), p = pose({ lit: 0, inside: true }), show = { range: 0 }
const light: SetLight = { pearl: 0, sweep: 0, key: 0.7, haze: 14, at: [0, 0, 0], spread: 1 }
const tl = gsap.timeline({ paused: true, defaults: { duration: 1, ease: 'sine.inOut' } })
const move = (at: number, v: Partial<Cam>) => tl.to(c, { ...v, ...(v.dist ? { dist: v.dist * far } : {}) }, at)
tl.to(light, { sweep: 1, duration: 1 }, 0).to(light, { key: 1, duration: 0.7 }, 0.1).to(p, { lit: 1, duration: 0.3 }, 0.35)
move(0, { yaw: -0.16, pitch: 0.03, dist: 1.95, ty: 0.68 })                                                    // light travels, the screen wakes
move(1, { yaw: 0.26, pitch: 0.08, dist: 3.55, tx: SMALL ? -0.29 : -0.2, ty: 0.6 }); tl.to(p, { door: 1, duration: 0.8 }, 1.2)  // door opens
move(2, { yaw: 0.98, pitch: 0.05, dist: 2.3, tx: -0.52, ty: 0.66, tz: 0.24, sx: SMALL ? 0 : 0.2 })                                 // controller on the door
move(3, { yaw: 0.3, pitch: 0.03, dist: 2.05, tx: SMALL ? 0.08 : 0.02, ty: 0.67, tz: -0.2, sx: SMALL ? 0 : 0.27 })                                  // drive and protection
tl.to(p, { door: 0, duration: 0.5 }, 4)
move(4, { yaw: 0, pitch: 0.2, dist: SMALL ? 16.4 : 14.8, tx: -0.1, ty: SMALL ? 2.02 : 1.86, tz: -2.6, sx: SMALL ? 0 : 0.17 })  // dark studio to light: the range
tl.to(light, { pearl: 1, duration: 0.75, ease: 'power1.in' }, 4.05)
tl.set(show, { range: 1 }, 4.12).fromTo(light, { haze: 14 }, { haze: 30, immediateRender: false }, 4).to(light, { spread: 1.7 }, 4)

const units = new Map<string, THREE.Object3D>()
let camera: THREE.Camera
function World() {
  const range = useRef<THREE.Group>(null), three = useThree()
  useEffect(() => { camera = three.camera; Object.assign(window, { three }) }, [three])
  useFrame(() => { range.current!.visible = show.range > 0 })
  const lit = pose({ lit: 1 }), keep = (id: string) => (o: THREE.Object3D | null) => { if (o) units.set(id, o) }
  return (
    <>
      <group><Plinth /><Contact w={1.24} d={0.62} p={[0, 0.004, -0.14]} /><group ref={keep(FEATURED)} position-y={PLINTH}><Product3D id={FEATURED} state={p} shadow={false} /></group></group>
      <group ref={range}>
        <Solid shadow={false} make={(k) => TIERS.slice(1).forEach(([y, z], i) => k.add('matte', slab(26, 2.6, y - TIERS[i][0] - 0.0005, 0.02, 0.008), 0, TIERS[i][0], z - 0.72, '#e3e8ec', -Math.PI / 2))} />
        {SLOTS.map(([id, x, t]) => {
          const [w, h, d] = sizeOf(id), lift = h < 1 && t === 0 ? 0.24 : 0
          return <group key={id} position={[x, TIERS[t][0], TIERS[t][1]]}>
            {lift > 0 && <Solid make={(k) => k.add('matte', slab(w + 0.14, d + 0.3, lift, 0.01, 0.004), 0, 0, -0.04, '#dfe4e8', -Math.PI / 2)} />}
            <group ref={keep(id)} position-y={lift}><Product3D id={id} state={lit} /></group>
          </group>
        })}
      </group>
    </>
  )
}
Object.assign(window, {
  FRAMES,
  seek(i: number) { let s = 0, n = i; while (s < FRAMES.length && n > FRAMES[s]) n -= FRAMES[s++]; tl.time(s + n / FRAMES[s]); wake() },
  /** Position of every product in the last picture, in per cent: left, top, width, height. */
  spots() {
    return Object.fromEntries([...units].map(([id, o]) => {
      const b = new THREE.Box3().setFromObject(o), v = new THREE.Vector3(), X: number[] = [], Y: number[] = []
      for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(camera); X.push((v.x + 1) * 50); Y.push((1 - v.y) * 50) }
      const l = Math.min(...X), t = Math.min(...Y)
      return [id, [l, t, Math.max(...X) - l, Math.max(...Y) - t].map((n) => +n.toFixed(1))]
    }))
  },
})
const Q = { low: false, dpr: devicePixelRatio, reflect: false, shadow: 2048 }
let k = 0
createRoot(document.getElementById('root')!).render(
  <Stage q={Q} live sign={() => ++k} camera={() => c} onReady={() => Object.assign(window, { ready: true })}><Studio light={light} reflect={false} shadow={2048} /><World /></Stage>,
)
