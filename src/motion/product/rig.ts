import gsap from 'gsap'
import { cam, pose, sizeOf, type Cam } from '../studio/core'
import type { SetLight } from '../studio/Studio'
import { MOVES, spotsOf, type Move, type Spot } from './spots'

type Goal = { yaw: number; pitch: number; zoom: number; ox: number; oy: number; oz: number }
export type Rig = ReturnType<typeof makeRig>
const YAW = 1.3
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** Camera, light and door of one product. Buttons, dragging and the opening move all steer `goal`. */
export type RigOptions = { /** graphite studio instead of the pearl one */ dark?: boolean; /** resting view, over the usual one of the product */ home?: Partial<Goal>; door?: boolean; /** where the opening move starts */ from?: Partial<Move> }
export function makeRig(id: string, o: RigOptions = {}) {
  const [w, h, d] = sizeOf(id), move = { ...MOVES[id], ...(o.door === undefined ? {} : { door: o.door }), ...o.from }, end = move.end ?? -0.4
  const home = (): Goal => ({ yaw: end, pitch: 0.08, zoom: 1, ox: 0, oy: 0, oz: 0, ...o.home })
  const goal = home(), now = home(), light: SetLight = { pearl: o.dark ? 0 : 1, sweep: 0, key: 1, at: [0, 0, -d / 2], spread: Math.max(0.8, Math.min(1.5, Math.max(w * 0.7, h))) }
  const p = pose({ lit: 1 }), spots: Spot[] = spotsOf(id), frame = { portrait: false, aspect: 1.6, centred: false }
  let tl: gsap.core.Timeline | null = null, spread = 0, door = 0
  const stop = () => { if (tl) { tl.kill(); tl = null; gsap.to(light, { key: 1, sweep: 1, duration: 0.6 }); p.lit = 1; rig.pins = true } }
  const go = (g: Partial<Goal>) => { stop(); Object.assign(goal, g); goal.yaw = clamp(goal.yaw, -YAW, YAW); goal.pitch = clamp(goal.pitch, -0.06, 0.6); goal.zoom = clamp(goal.zoom, 0.35, 1.35) }
  const rig = {
    goal, now, light, pose: p, spots, frame, pins: false,
    get open() { return door > 0 },
    step(dt: number) {
      const k = 1 - Math.exp(-dt * (tl ? 14 : 6))
      for (const n in goal) { const a = n as keyof Goal; if (n !== '_gsap') now[a] = Math.abs(goal[a] - now[a]) < 0.0004 ? goal[a] : now[a] + (goal[a] - now[a]) * k }
      const kd = 1 - Math.exp(-dt * 3.2)
      p.door = Math.abs(door - p.door) < 0.002 ? door : p.door + (door - p.door) * kd
      spread = p.door
    },
    view(): Cam {
      const { portrait: P, aspect, centred } = frame, k = 2 * Math.tan((13 * Math.PI) / 180), one = w <= h, W = w * (1 + (P && one ? 0.8 : 0.62) * spread)
      if (centred) {
        const far = Math.max((h + 0.06) / 0.66, (W * 0.96 + d * 0.5 + 0.06) / (aspect * 0.8)) / k + d / 2
        return cam({ yaw: now.yaw, pitch: now.pitch, dist: far * now.zoom, tx: now.ox - w * (one ? 0.33 : 0.12) * spread, ty: h / 2 + now.oy, tz: -d / 2 + now.oz, sx: 0, sy: -0.035 })
      }
      const dist = Math.max((h + 0.06) / (P ? 0.4 : 0.62), (W * 0.96 + d * 0.5 + 0.06) / (aspect * (P ? 0.82 : 0.47))) / k + d / 2
      return cam({ yaw: now.yaw, pitch: now.pitch, dist: dist * now.zoom, tx: now.ox - w * (P && one ? 0.33 : 0.12) * spread, ty: h / 2 + now.oy, tz: -d / 2 + now.oz, sx: P ? 0 : 0.205, sy: P ? 0.16 : -0.02 })
    },
    /** Opening move. */
    play(onOpen: (v: boolean) => void, time = move.time ?? 2.8) {
      Object.assign(goal, { yaw: move.yaw, pitch: move.pitch, zoom: move.zoom, ox: (move.ox ?? 0) * w, oy: (move.oy ?? 0) * h, oz: 0 }); Object.assign(now, goal)
      light.key = 0.55; light.sweep = 0; p.lit = 0; rig.pins = false
      const T = time
      tl = gsap.timeline({ onComplete: () => { tl = null; rig.pins = true } })
        .to(light, { sweep: 1, duration: T * 0.55, ease: 'sine.inOut' }, 0).to(light, { key: 1, duration: T * 0.5, ease: 'sine.inOut' }, T * 0.22)
        .to(p, { lit: 1, duration: 0.6 }, T * 0.34).to(goal, { ...home(), duration: T * 0.86, ease: 'power2.inOut' }, T * 0.12)
      if (move.door) { p.inside = true; tl.call(() => { door = 1; onOpen(true) }, undefined, T * 0.6).to({}, { duration: 0.5 }) }
    },
    settle() { Object.assign(goal, home()); Object.assign(now, goal); if (move.door) { door = p.door = 1; p.inside = true } light.key = 1; light.sweep = 1; p.lit = 1; rig.pins = true },
    go, stop,
    turn: (a: number) => go({ yaw: goal.yaw + a }), zoom: (f: number) => go({ zoom: goal.zoom * f }),
    setDoor(v: boolean) { stop(); if (v) p.inside = true; door = v ? 1 : 0 },
    /** Camera moves in and the light goes down, before another product takes the stage. */
    exit() { if (tl) { tl.kill(); tl = null } rig.pins = false; goal.zoom = Math.max(0.35, goal.zoom * 0.8); gsap.to(light, { key: 0.35, duration: 0.35 }) },
    reset() { go(home()); door = 0 },
    focus(s: Spot) { go({ ox: s.at[0] * 0.7, oy: (s.at[1] - h / 2) * 0.75, zoom: 0.62, yaw: s.when === 'in' ? 0.22 : clamp(goal.yaw, -0.45, 0.45), pitch: 0.05 }) },
  }
  return rig
}
