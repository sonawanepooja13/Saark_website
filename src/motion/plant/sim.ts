import type { Cam } from '../studio/core'
import type { V3 } from '../studio/kit'

/** State of one working demonstration. All values are simulated. */
export type Sim = {
  /** user control, 0 to 1 */ u: number; t: number; step: number
  /** pump speeds, 0 to 1 */ pumps: number[]
  /** water speed per circuit */ flow: Record<string, number>
  /** levels, 0 to 1 */ level: Record<string, number>
  bar: number; wait: number
  /** fixed speed: pumps switched on by the controller */ on?: number
}
export const sim = (u: number, n: number, level: Record<string, number> = {}): Sim => ({ u, t: 0, step: 0, pumps: Array(n).fill(0), flow: {}, level, bar: 2.6, wait: 0 })
export const SET = 3
const near = (a: number, b: number, dt: number, r = 2) => a + (b - a) * (1 - Math.exp(-dt * r))

/** Representative booster behaviour. Fixed speed switches between two pressures; drives hold one. */
export function boost(s: Sim, dt: number, mode: 'single' | 'multi' | 'fixed') {
  const n = s.pumps.length, need = s.u * n
  let want: number[]
  if (mode === 'fixed') {
    // The controller remembers its decision. Reading it back from the speeds would cancel every start on the next frame.
    const on = Math.min(n, s.on ?? s.pumps.filter((p) => p > 0.5).length)
    s.wait += dt
    let go = on
    if (s.bar < 2.55 && on < n && s.wait > 1.6) { go = on + 1; s.wait = 0 } else if (s.bar > 3.45 && on > 0 && s.wait > 1.2) { go = on - 1; s.wait = 0 }
    s.on = go
    want = s.pumps.map((_, i) => (i < go ? 1 : 0))
    const cap = s.pumps.reduce((a, b) => a + b, 0) * 1.15 // a little more than full demand, so pressure recovers after a dip
    s.bar = Math.min(3.7, Math.max(0.6, s.bar + (cap - need) * 0.42 * dt))
  } else {
    if (mode === 'single') {
      // The drive trims the duty pump. The next pump joins after its delay timer.
      const more = Math.max(0, Math.ceil(need - 1.001)), have = s.pumps.slice(1).filter((p) => p > 0.5).length
      s.wait = more > have ? s.wait + dt : 0
      const k = more < have ? more : s.wait > 1.5 ? have + 1 : have
      want = s.pumps.map((_, i) => (i === 0 ? (need < 0.02 ? 0 : Math.min(1, 0.4 + 0.6 * Math.max(0, need - k))) : i <= k ? 1 : 0))
    } else {
      const k = need < 0.02 ? 0 : Math.min(n, Math.ceil(need / 0.82))
      want = s.pumps.map((_, i) => (i < k ? Math.min(1, 0.4 + 0.6 * (need / k)) : 0))
    }
    const cap = s.pumps.reduce((a, p) => a + Math.max(0, p - 0.4) / 0.6, 0), run = s.pumps.some((p) => p > 0.1)
    s.bar = near(s.bar, run ? SET - Math.max(0, need - cap) * 0.9 : s.u < 0.02 ? SET : 0.8, dt, 1.4)
  }
  s.pumps = s.pumps.map((p, i) => { const v = near(p, want[i], dt, 1.9); return Math.abs(v - want[i]) < 0.003 ? want[i] : v })
  s.flow.main = need * 0.42; s.pumps.forEach((p, i) => { s.flow[`p${i}`] = p })
}
export type Tag = [string, V3]
export type Step = { name: string; text: string; cam: Partial<Cam>; tags?: Tag[] }
export const pct = (v: number) => `${Math.round(v * 100)}%`
