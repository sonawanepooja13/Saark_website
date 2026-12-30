import { Cabinet } from './Cabinet'
import { Contact } from './Studio'
import { panelOf, sizeOf, type Pose } from './core'
import { BoosterSet, HydrostaticSensor, Laptop, LevelController, Phone, UltrasonicSensor } from './devices'

/** The model for a product. Standing on y = 0, facing +z, centred on x. */
export function Product3D({ id, state, shadow = true }: { id: string; state: Pose; shadow?: boolean }) {
  const [w, , d] = sizeOf(id), panel = panelOf(id)
  return (
    <>
      {shadow && <Contact w={w} d={d} p={[0, 0.004, panel ? -d / 2 : -0.05]} />}
      {panel ? <Cabinet id={panel} state={state} />
        : id === 'booster-pump-panels' ? <group position-x={0}><BoosterSet state={state} /></group>
        : id === 'fire-bms-integration' ? <><group position-x={-0.5}><Cabinet id="fire" state={state} /></group><group position={[0.86, 0, 0.25]} rotation-y={-0.25}><Laptop src="/motion/bms/w-home.webp" state={state} s={0.9} /></group></>
        : id === 'ultrasonic-level-controller' ? <><group position-x={-0.09}><LevelController /></group><group position={[0.285, 0, 0.02]}><UltrasonicSensor /></group></>
        : id === 'hydrostatic-level-controller' ? <><group position-x={-0.24}><LevelController terminals /></group><group position={[0.27, 0, 0.02]}><HydrostaticSensor coil /></group></>
        : id === 'building-management-system' ? <><group position-x={-0.22}><Laptop src="/motion/bms/w-home.webp" state={state} /></group><group position={[0.55, 0, 0.2]} rotation-y={-0.2}><Phone src="/motion/bms/m-home.webp" state={state} s={0.55} /></group></>
        : id === 'iot-monitoring' ? <><group position={[-0.55, 0, -0.05]} rotation-y={0.2} scale={0.8}><Cabinet id="fixed-2" state={state} /></group><group position={[0.3, 0, 0.05]} rotation-y={-0.12}><Laptop src="/motion/bms/w-pump.webp" state={state} s={0.9} /></group></>
        : id === 'web-dashboard' ? <Laptop src="/motion/bms/w-tank.webp" state={state} />
        : <>{(['m-home', 'm-tank', 'm-fault'] as const).map((m, i) => <group key={m} position={[(i - 1) * 0.42, 0, i === 1 ? 0.1 : -0.06]} rotation-y={(1 - i) * 0.22}><Phone src={`/motion/bms/${m}.webp`} state={state} s={i === 1 ? 1 : 0.86} /></group>)}</>}
    </>
  )
}
