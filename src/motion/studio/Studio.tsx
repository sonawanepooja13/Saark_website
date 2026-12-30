import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { canvas } from './textures'
import type { V3 } from './kit'
import { warm } from './stage'
import { wake } from './core'
import { grain } from './grain'

/**
 * Set lighting. pearl: 0 graphite studio, 1 pearl-white studio. sweep: 0 to 1, a softbox travelling
 * across the product. haze: distance behind the subject at which the set dissolves into the backdrop.
 */
export type SetLight = { pearl: number; sweep: number; key: number; haze?: number; at?: V3; spread?: number; /** 0 studio, 1 plant room: less fill, warmer key, grey surroundings */ room?: number }
const ROOM = new THREE.Color('#b3babe')
const DARK = new THREE.Color('#101317'), PEARL = new THREE.Color('#e9eef2'), FD = new THREE.Color('#1a1d21'), FP = new THREE.Color('#eef2f5')

export function Studio({ light, reflect = true, shadow = 2048, floor: paint }: { light: SetLight; reflect?: boolean; shadow?: number; /** colour of a cast plant-room floor in place of the studio floor */ floor?: string }) {
  const { scene, gl, camera } = useThree()
  const key = useRef<THREE.SpotLight>(null), rim = useRef<THREE.DirectionalLight>(null), rimR = useRef<THREE.DirectionalLight>(null), run = useRef<THREE.SpotLight>(null), hemi = useRef<THREE.HemisphereLight>(null)
  const floor = useRef<THREE.Mesh>(null), mirror = useRef<THREE.Mesh>(null), grow = useRef(0)
  // The reflection needs its own shaders. They are prepared after the opening, then it fades in.
  const [step, setStep] = useState<'plain' | 'load' | 'on'>('plain'), drawn = useRef(false), asked = useRef(false)
  useEffect(() => {
    if (!reflect) return
    let off = false, t = 0
    const go = async () => {
      if (!drawn.current) { t = window.setTimeout(go, 500); return }
      if (!asked.current) { asked.current = true; t = window.setTimeout(go, 5200); return }
      const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
      await warm(gl, scene, camera, scene, rt, 1).catch(() => {}); rt.dispose()
      if (!off) setStep('load')
    }
    t = window.setTimeout(go, 500)
    return () => { off = true; clearTimeout(t) }
  }, [reflect, gl, scene, camera])
  useEffect(() => {
    if (step === 'plain') return
    let off = false
    if (step === 'load') warm(gl, scene, camera, mirror.current!).catch(() => {}).then(() => { if (!off) setStep('on') })
    else { const t0 = performance.now(), id = window.setInterval(() => { grow.current = Math.min(1, (performance.now() - t0) / 1400); wake(); if (grow.current === 1) clearInterval(id) }, 60); return () => clearInterval(id) }
    return () => { off = true }
  }, [step, gl, scene, camera])
  const bg = useMemo(() => { const c = new THREE.Color(DARK); scene.background = c; scene.fog = new THREE.Fog(c, 6, 16); return c }, [scene])
  const target = useMemo(() => new THREE.Object3D(), [])
  // Sealed concrete with saw-cut joints every 2.4 m and a worn, uneven sheen.
  const cast = useMemo(() => paint ? grain(new THREE.MeshStandardMaterial({ color: paint, roughness: 0.5 }), 'floor', 'float jt = 1.2 - max(abs(fract(vGp.x / 2.4) - .5), abs(fract(vGp.z / 2.4 + .3) - .5)) * 2.4; diffuseColor.rgb *= (.8 + .26 * gn(vGp * 1.1) + .1 * gn(vGp * 5.) + .06 * gn(vGp * 120.)) * mix(.62, 1., smoothstep(.003, .009, jt));', 'roughnessFactor = clamp(roughnessFactor + .5 * (gn(vGp * 1.4 + 3.) - .45) + .12 * (gn(vGp * 26.) - .5), .2, 1.);') : null, [paint])
  useEffect(() => () => cast?.dispose(), [cast])
  useFrame(({ camera }) => {
    const p = light.pearl, k = light.key, [x, y, z] = light.at ?? [0, 0, 0], S = light.spread ?? 1, L = THREE.MathUtils.lerp
    const r = light.room ?? 0
    bg.lerpColors(DARK, PEARL, p); if (r) bg.lerp(ROOM, r); scene.background = bg
    target.position.set(x, y + 0.55 * S, z); target.updateMatrixWorld()
    const f = scene.fog as THREE.Fog, dist = camera.position.distanceTo(target.position)
    f.color.copy(bg); const haze = light.haze ?? 5 + p * 10; f.near = dist + Math.min(S + p * 1.5, haze * 0.3); f.far = dist + haze
    key.current!.position.set(x - 2.6 * S, y + 3.9 * S, z + 3.6 * S); key.current!.intensity = L(56, 46, p) * k * S ** 1.7 * (1 + r * 0.55)
    key.current!.angle = L(0.27, 0.5, p)
    for (const [l, dx, dy, dz, i] of [[rim.current!, 3.4, 0.32, -2.4, L(2.2, 0.5, p) * (0.35 + 0.65 * k)], [rimR.current!, -3.6, 0.26, -1.7, L(1.5, 0.25, p) * k]] as const) { l.position.set(x + dx, y + 0.5 + dy, z + dz); l.intensity = i }
    hemi.current!.intensity = L(0.14, 0.95, p) * k * (1 - r * 0.5)
    scene.environmentIntensity = L(0.4, 0.8, p) * (0.22 + 0.78 * k) * (1 - r * 0.28)
    const s = light.sweep
    run.current!.intensity = L(30, 70, p) * Math.sin(Math.PI * THREE.MathUtils.clamp(s, 0, 1))
    run.current!.position.set(x - 2.8 + 5.6 * s, y + 1.35, z + 1.9)
    drawn.current = true
    if (!paint) for (const f of [floor.current, mirror.current]) if (f) { const m = f.material as THREE.MeshStandardMaterial & { mixStrength?: number }; m.color.lerpColors(FD, FP, p); m.envMapIntensity = L(0.35, 1, p); if (f === mirror.current) m.mixStrength = L(3.2, 0.3, p) * grow.current }
  })
  return (
    <>
      <primitive object={target} />
      <hemisphereLight ref={hemi} color="#ffffff" groundColor="#b9c0c6" />
      <spotLight ref={key} target={target} penumbra={1} decay={1.7} castShadow={shadow > 0} shadow-mapSize={[shadow || 512, shadow || 512]} shadow-bias={paint ? -0.0009 : -0.0004} shadow-normalBias={paint ? 0.045 : 0.012} shadow-radius={4} color="#fff8f0" />
      <directionalLight ref={rim} target={target} color="#dcecff" />
      <directionalLight ref={rimR} target={target} color="#ffe2c4" />
      <spotLight ref={run} target={target} angle={0.34} penumbra={1} decay={1.6} color="#ffffff" />
      <mesh ref={floor} rotation-x={-Math.PI / 2} receiveShadow visible={step !== 'on'}><planeGeometry args={[90, 90]} />{cast ? <primitive object={cast} attach="material" /> : <meshStandardMaterial color="#24282d" roughness={0.72} />}</mesh>
      {step !== 'plain' && <mesh ref={mirror} rotation-x={-Math.PI / 2} receiveShadow visible={step === 'on'}>
        <planeGeometry args={[90, 90]} />
        <MeshReflectorMaterial resolution={768} mirror={0} blur={[240, 60]} mixBlur={1} mixStrength={0} depthScale={1.1} minDepthThreshold={0.35} maxDepthThreshold={1.3} color="#24282d" roughness={0.72} metalness={0} />
      </mesh>}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#26292d']} />
        {/* overhead bank, tall strip boxes left and right, and a low front fill */}
        <Lightformer form="rect" intensity={3.2} color="#fff9f2" position={[0, 6, 1]} rotation-x={Math.PI / 2} scale={[7, 4, 1]} />
        <Lightformer form="rect" intensity={4.2} position={[-5, 2, 3]} rotation-y={Math.PI / 2.6} scale={[1.6, 6, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#e4f0ff" position={[5.5, 2, 1]} rotation-y={-Math.PI / 2.1} scale={[1.2, 6, 1]} />
        <Lightformer form="rect" intensity={0.7} position={[0, 1.5, 7]} rotation-y={Math.PI} scale={[7, 3, 1]} />
      </Environment>
    </>
  )
}

/** Soft contact shadow where a product meets the floor. */
export function Contact({ w, d, p = [0, 0.004, 0], o = 0.62 }: { w: number; d: number; p?: V3; o?: number }) {
  const t = useMemo(() => {
    const [c, g] = canvas(128, 128), r = g.createRadialGradient(64, 64, 4, 64, 64, 63)
    ;[[0, 1], [0.45, 0.8], [0.7, 0.32], [0.88, 0.07], [1, 0]].forEach(([s, a]) => r.addColorStop(s, `rgba(8,11,14,${a})`))
    g.fillStyle = r; g.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])
  useEffect(() => () => t.dispose(), [t])
  return <mesh position={p} rotation-x={-Math.PI / 2} scale={[w * 1.35, d * 1.9, 1]} renderOrder={1}><planeGeometry /><meshBasicMaterial map={t} transparent opacity={o} depthWrite={false} /></mesh>
}
