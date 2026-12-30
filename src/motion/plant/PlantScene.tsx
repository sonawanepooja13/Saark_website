import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Studio, type SetLight } from '../studio/Studio'
import { Stage } from '../studio/stage'
import { cam, mix, type Cam, type Quality } from '../studio/core'
import { FireRoom, Hvac, HydroTank, PumpRoom, Ro, Stp, UltraTank, Wtp } from './scenes'
import type { Sim } from './sim'
import type { PlantSpec, Work } from './works'
import type { LiveHmi } from './hmi'

function Tags({ work, sim, box }: { work: Work; sim: Sim; box: React.RefObject<HTMLElement | null> }) {
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, size }) => box.current?.querySelectorAll<HTMLElement>('[data-tag]').forEach((el) => {
    const t = work.steps[sim.step].tags?.[+el.dataset.tag!]; if (!t) return
    v.set(...t[1]).project(camera)
    const x = ((v.x + 1) / 2) * size.width, w = el.offsetWidth / 2 + 8
    el.style.transform = `translate(${Math.min(size.width - w, Math.max(w, x)).toFixed(1)}px, ${(((1 - v.y) / 2) * size.height).toFixed(1)}px) translate(-50%, -130%)`
  }))
  return null
}
function Plant({ spec: p, sim, screen }: { spec: PlantSpec; sim: Sim; screen?: THREE.Texture }) {
  switch (p.at) {
    case 'pumps': return <PumpRoom sim={sim} n={p.n} panel={p.panel} screen={p.live ? screen : undefined} outside={p.outside} />
    case 'hvac': return <Hvac sim={sim} n={p.n} panel={p.panel} />
    case 'fire': return <FireRoom sim={sim} bms={p.bms} />
    case 'stp': return <Stp sim={sim} />
    case 'wtp': return <Wtp sim={sim} />
    case 'ro': return <Ro sim={sim} />
    case 'ultrasonic': return <UltraTank sim={sim} />
    case 'hydrostatic': return <HydroTank sim={sim} />
  }
}
/** Each plant has the floor its trade would use: sealed grey, washed concrete, or coated in a clean room. */
const FLOORS: Record<PlantSpec['at'], string> = { pumps: '#a4a9ab', hvac: '#97a1a4', fire: '#a19f9b', stp: '#a3a498', wtp: '#9babb3', ro: '#8fb0a8', ultrasonic: '#a7acae', hydrostatic: '#9da2a3' }
export default function PlantScene({ work, sim, q, live, box, shift, hmi, onReady }: { work: Work; sim: Sim; q: Quality; live: boolean; box: React.RefObject<HTMLElement | null>; shift: () => [number, number]; hmi?: LiveHmi; onReady: () => void }) {
  // The same page is drawn on the panel in the scene and beside the readings.
  const tex = useMemo(() => { if (!hmi) return; const t = new THREE.CanvasTexture(hmi.c); t.colorSpace = THREE.SRGBColorSpace; return t }, [hmi])
  useEffect(() => () => tex?.dispose(), [tex])
  const st = useMemo(() => {
    const light: SetLight = { pearl: 1, sweep: 1, key: 1, haze: 24, spread: 2.2, at: [0, 0, 0], room: 1 }, goal = cam(), now = cam()
    const target = () => {
      const s = work.steps[sim.step].cam, [sx, asp] = shift()
      Object.assign(goal, cam({ sx }), s, { dist: (s.dist ?? 6) * Math.max(1, (sx ? 1.72 : 1.38) / asp) })
      return goal
    }
    Object.assign(now, target()); let n = 0
    return {
      light, now: () => now, sign: () => n++,
      step: (dt: number) => {
        sim.t += dt; work.run(sim, dt); if (hmi?.draw(sim) && tex) tex.needsUpdate = true
        const k: Cam = mix(now, target(), 1 - Math.exp(-dt * 3)); Object.assign(now, k)
        const l = light.at!; l[0] += (now.tx - l[0]) * Math.min(1, dt * 3); l[2] += (now.tz - l[2]) * Math.min(1, dt * 3)
      },
    }
  }, [work, sim, hmi, tex]) // eslint-disable-line
  return (
    <Stage q={q} live={live} sign={st.sign} step={st.step} camera={st.now} fov={26} onReady={onReady}>
      <Studio light={st.light} reflect={false} shadow={q.shadow} floor={FLOORS[work.scene.at]} />
      <Still />
      <Plant spec={work.scene} sim={sim} screen={tex} />
      <Tags work={work} sim={sim} box={box} />
    </Stage>
  )
}
/** Wide, even light for plant rooms. */
function Still() {
  const { scene } = useThree()
  useEffect(() => { scene.environmentIntensity = 0.8 }, [scene])
  return null
}
