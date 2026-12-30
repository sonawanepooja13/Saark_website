import { Component, useEffect, useMemo, useState, type ReactNode } from 'react'
import { PANELS, type PanelId } from './specs'

// Shared by pages and scenes. Nothing here may import three: it is part of the first download.

/** Camera placement: orbit angles around a target, plus a shift of the picture in fractions of the frame. */
export type Cam = { yaw: number; pitch: number; dist: number; tx: number; ty: number; tz: number; sx: number; sy: number }
export const cam = (c: Partial<Cam> = {}): Cam => ({ yaw: 0, pitch: 0.06, dist: 4, tx: 0, ty: 0.55, tz: 0, sx: 0, sy: 0, ...c })
const KEYS = ['yaw', 'pitch', 'dist', 'tx', 'ty', 'tz', 'sx', 'sy'] as const
export function mix(a: Cam, b: Cam, t: number): Cam {
  const o = {} as Cam
  for (const k of KEYS) o[k] = a[k] + (b[k] - a[k]) * t
  return o
}

// Asked once per visit; the test context is given back straight away because browsers only allow a few.
let webgl: boolean | undefined
export function hasWebGL() {
  if (webgl === undefined) {
    try {
      const g = document.createElement('canvas').getContext('webgl2')
      webgl = !!g
      g?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch { webgl = false }
  }
  return webgl
}
export type Quality = { low: boolean; dpr: number; reflect: boolean; shadow: number }
export function quality(): Quality {
  const low = innerWidth < 820 || matchMedia('(pointer: coarse)').matches || ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 4
  return { low, dpr: Math.min(devicePixelRatio || 1, low ? 1.6 : 1.75), reflect: false, shadow: low ? 1024 : 2048 }
}

/** Any failure in the 3D scene falls back to the still version. */
export class Guard extends Component<{ onFail: () => void; children: ReactNode }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.bad ? null : this.props.children }
}


/** Cheap fingerprint of a set of numbers. */
export function mark(...o: object[]) {
  let s = 0, i = 1
  const add = (v: unknown): void => { if (typeof v === 'number') s += v * (1 + (i++ * 0.61803) % 1); else if (typeof v === 'boolean') s += v ? i++ * 3.1 : 0; else if (v && typeof v === 'object') for (const k in v) if (k !== '_gsap') add((v as Record<string, unknown>)[k]) }
  o.forEach(add)
  return s
}
/** True while the element is on screen and the tab is visible. */
export function useSeen(ref: React.RefObject<HTMLElement | null>, margin = '0px') {
  const [seen, set] = useState(false)
  useEffect(() => {
    let on = false
    const up = () => set(on && !document.hidden)
    const io = new IntersectionObserver((e) => { on = e[e.length - 1].isIntersecting; up() }, { rootMargin: margin })
    io.observe(ref.current!); document.addEventListener('visibilitychange', up)
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', up) }
  }, [ref, margin])
  return seen
}
/** 'wait' until the device has been checked, then 'full' for live 3D or 'still' for reduced motion and no WebGL. */
export function useMode() {
  const [mode, set] = useState<'wait' | 'full' | 'still'>('wait')
  useEffect(() => {
    const rm = matchMedia('(prefers-reduced-motion: reduce)'), pick = () => set(rm.matches || !hasWebGL() ? 'still' : 'full')
    pick(); rm.addEventListener('change', pick)
    return () => rm.removeEventListener('change', pick)
  }, [])
  return [mode, useMemo(() => () => set('still'), [])] as const
}

/** Animated state of one product. Written by timelines and controls, read while drawing. */
export type Pose = { door: number; lit: number; inside: boolean }
export const pose = (p: Partial<Pose> = {}): Pose => ({ door: 0, lit: 0, inside: false, ...p })

/** Asks every visible stage to draw again, for example when a texture has arrived. */
export const wake = () => { dispatchEvent(new Event('saark:draw')) }

/** 3D model for each product page id. */
const PANEL: Record<string, PanelId> = {
  '2-pump-single-vfd-panel': 'vfd-2-single', '2-pump-multi-vfd-panel': 'vfd-2-multi', '3-pump-single-vfd-panel': 'vfd-3-single', '3-pump-multi-vfd-panel': 'vfd-3-multi',
  'fixed-speed-panels': 'fixed-2', 'outdoor-panels': 'outdoor-2', 'hvac-4-pump-panel': 'hvac-4', 'hvac-5-pump-panel': 'hvac-5', 'hvac-6-pump-panel': 'hvac-6',
  'stp-control-panel': 'stp-wtp', 'wtp-control-panel': 'stp-wtp', 'ro-iot-panel': 'ro-iot', 'fire-fighting-panel': 'fire',
}
export const panelOf = (id: string) => PANEL[id] as PanelId | undefined
/** Overall width, height and depth of the model, used to frame it. */
export function sizeOf(id: string): [number, number, number] {
  const p = PANEL[id] && PANELS[PANEL[id]]
  if (p) return [p.w, p.h + (p.stand ?? 0), p.d]
  return ({ 'booster-pump-panels': [2.7, 1.5, 0.9], 'fire-bms-integration': [2.5, 1.75, 0.6], 'ultrasonic-level-controller': [0.72, 0.42, 0.2], 'hydrostatic-level-controller': [1, 0.64, 0.2], 'building-management-system': [1.5, 0.66, 0.7], 'iot-monitoring': [1.6, 0.9, 0.6], 'web-dashboard': [1, 0.66, 0.7], 'mobile-application': [0.95, 0.83, 0.3] } as Record<string, [number, number, number]>)[id]
}
