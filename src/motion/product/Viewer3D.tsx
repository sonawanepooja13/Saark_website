import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Product3D } from '../studio/Product3D'
import { Studio } from '../studio/Studio'
import { Stage } from '../studio/stage'
import { mark, type Quality } from '../studio/core'
import type { Rig } from './rig'

/** Writes the screen position of each hotspot straight to its button. */
function Pins({ rig, box }: { rig: Rig; box: React.RefObject<HTMLElement | null> }) {
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, size }) => {
    box.current?.querySelectorAll<HTMLElement>('[data-pin]').forEach((el) => {
      const s = rig.spots[+el.dataset.pin!], open = rig.pose.door
      v.set(...s.at).project(camera)
      const show = rig.pins && (s.when === 'in' ? open > 0.9 : s.when === 'out' ? open < 0.05 : true) && Math.abs(v.x) < 0.98 && Math.abs(v.y) < 0.94 && Math.abs(rig.now.yaw) < 1.15
      el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`
      el.toggleAttribute('hidden', !show)
    })
  })
  return null
}
export default function Viewer3D({ id, rig, q, live, box, onReady }: { id: string; rig: Rig; q: Quality; live: boolean; box: React.RefObject<HTMLElement | null>; onReady: () => void }) {
  const sign = useMemo(() => () => mark(rig.now, rig.light, rig.pose, [rig.pins]), [rig])
  return (
    <Stage q={q} live={live} sign={sign} step={rig.step} camera={rig.view} onReady={onReady}>
      <Studio light={rig.light} reflect={q.reflect} shadow={q.shadow} />
      <Product3D id={id} state={rig.pose} />
      <Pins rig={rig} box={box} />
    </Stage>
  )
}
