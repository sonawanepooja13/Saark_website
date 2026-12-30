import { useEffect, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import type { Cam, Quality } from './core'

export function aim(camera: THREE.PerspectiveCamera, size: { width: number; height: number }, c: Cam) {
  const h = Math.cos(c.pitch) * c.dist
  camera.position.set(c.tx + Math.sin(c.yaw) * h, Math.max(0.05, c.ty + Math.sin(c.pitch) * c.dist), c.tz + Math.cos(c.yaw) * h)
  camera.lookAt(c.tx, c.ty, c.tz)
  camera.setViewOffset(size.width, size.height, -c.sx * size.width, -c.sy * size.height, size.width, size.height)
  camera.updateMatrixWorld()
}

/**
 * Draws only when something changed. `sign` returns a value that differs whenever the picture should.
 * Resolution steps down if a device cannot keep up while the picture is moving.
 */
function Loop({ live, sign, step }: { live: boolean; sign: () => number; step?: (dt: number) => void }) {
  const { invalidate, setDpr, gl, viewport } = useThree()
  useEffect(() => {
    if (!live) return
    let last = NaN, hold = performance.now() + 1200, slow = 0, dpr = viewport.dpr
    const wake = () => { hold = performance.now() + 500 }
    const tick = (_: number, dt: number) => {
      step?.(Math.min(dt, 60) / 1000)
      const s = sign(), now = performance.now(), moving = s !== last
      if (moving) { last = s; hold = Math.max(hold, now + 120) }
      if (now < hold) invalidate()
      if (moving && !document.hidden) {
        slow = dt > 27 ? slow + 1 : Math.max(0, slow - 0.6)
        if (slow > 26 && dpr > 0.85) { dpr = Math.max(0.8, dpr * 0.82); setDpr(dpr); slow = -20 }
      }
    }
    gsap.ticker.add(tick); addEventListener('saark:draw', wake); addEventListener('resize', wake)
    return () => { gsap.ticker.remove(tick); removeEventListener('saark:draw', wake); removeEventListener('resize', wake) }
  }, [live, sign, step, invalidate, setDpr]) // eslint-disable-line
  useEffect(() => () => { gl.setAnimationLoop(null) }, [gl])
  return null
}
function Aim({ get, fov }: { get: () => Cam; fov: number }) {
  const { camera, size } = useThree()
  useEffect(() => { (camera as THREE.PerspectiveCamera).fov = fov }, [camera, fov])
  useFrame(() => aim(camera as THREE.PerspectiveCamera, size, get()), -1)
  return null
}
/**
 * Compiles the shaders of `root` a few at a time in the background. Drawing first, or compiling all at once,
 * would freeze the page for seconds on a first visit. `target`: compile for drawing into a texture instead of the screen.
 */
export async function warm(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, root: THREE.Object3D = scene, target: THREE.WebGLRenderTarget | null = null, batch = 16) {
  const seen = new Set<THREE.Material>(), list: THREE.Mesh[] = []
  root.traverse((o) => { const m = o as THREE.Mesh, k = m.material as THREE.Material; if (m.isMesh && !seen.has(k)) { seen.add(k); list.push(m) } })
  for (let i = 0; i < list.length; i += batch) {
    gl.setRenderTarget(target)
    const wait = list.slice(i, i + batch).map((m) => { const kids = m.children; m.children = []; const w = gl.compileAsync(m, camera, scene); m.children = kids; return w })
    gl.setRenderTarget(null)
    await Promise.all(wait)
  }
}
export function Warm({ onDone }: { onDone: () => void }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    let off = false
    const done = () => { if (!off) onDone() }
    if (import.meta.env.PROD) gl.debug.checkShaderErrors = false
    warm(gl, scene, camera).then(done, done)
    return () => { off = true }
  }, []) // eslint-disable-line
  return null
}
/** Reports once the first frames are on screen. */
function Shown({ onReady }: { onReady: () => void }) {
  const { invalidate } = useThree()
  useEffect(() => {
    let id = 0, n = 0
    const go = () => { invalidate(); if (++n < 3) id = requestAnimationFrame(go); else onReady() }
    go(); return () => cancelAnimationFrame(id)
  }, []) // eslint-disable-line
  return null
}
export function Stage({ q, live, sign, step, camera, fov = 26, onReady, children }: { q: Quality; live: boolean; sign: () => number; step?: (dt: number) => void; camera: () => Cam; fov?: number; onReady: () => void; children: ReactNode }) {
  const [warm, setWarm] = useState(false)
  return (
    <Canvas frameloop={warm ? 'demand' : 'never'} shadows={{ type: THREE.PCFShadowMap }} dpr={q.dpr} camera={{ fov, near: 0.1, far: 80 }} gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}>
      <Aim get={camera} fov={fov} />
      {children}
      <Loop live={live && warm} sign={sign} step={step} />
      {warm ? <Shown onReady={onReady} /> : <Warm onDone={() => setWarm(true)} />}
    </Canvas>
  )
}
