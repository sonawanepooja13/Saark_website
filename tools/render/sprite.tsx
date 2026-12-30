// Development only: one vertical pump on a clear background, for the pump set simulator.
import { createRoot } from 'react-dom/client'
import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { Solid, vPump } from '../../src/motion/studio/solids'
createRoot(document.getElementById('root')!).render(
  <Canvas orthographic dpr={2} camera={{ position: [0, 0.75, 5], zoom: 500, near: 0.1, far: 20 }} gl={{ alpha: true, antialias: true }} onCreated={({ camera }) => { camera.lookAt(0, 0.6, 0); setTimeout(() => Object.assign(window, { ready: true }), 1500) }}>
    <directionalLight position={[-2, 3, 4]} intensity={2.4} /><directionalLight position={[3, 1, -1]} intensity={2} color="#cfe6ff" /><hemisphereLight intensity={0.6} />
    <Solid make={(k) => vPump(k, 0, 0, 0, 1.12)} />
    <Environment resolution={256} frames={1}><color attach="background" args={['#30363c']} /><Lightformer intensity={4} position={[-4, 2, 3]} scale={[1.5, 6, 1]} /><Lightformer intensity={3} position={[4, 2, 2]} scale={[1, 6, 1]} /><Lightformer intensity={2} position={[0, 6, 1]} rotation-x={Math.PI / 2} scale={[6, 4, 1]} /></Environment>
  </Canvas>,
)
