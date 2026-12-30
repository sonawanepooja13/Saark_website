/** Homepage film: still frames rendered from the 3D panel (tools/film), drawn to a 2D canvas. Nothing is computed in 3D on the visitor's device. */
export const LENGTHS = [30, 32, 26, 24, 34]
export const STOPS = LENGTHS.reduce((a, n) => [...a, a[a.length - 1] + n], [0])
export const LAST = STOPS[STOPS.length - 1]
export const frameUrl = (i: number, small: boolean) => `/motion/film/${small ? 'm/' : ''}${String(i).padStart(3, '0')}.webp`

/** The text belongs to the picture on screen, not to the scroll position, so the two always agree. */
export function stepOf(frame: number) {
  let k = 0
  while (k < LENGTHS.length && frame > STOPS[k] + LENGTHS[k] * 0.5) k++
  return k
}

export class Player {
  private files = new Map<number, Blob>(); private maps = new Map<number, ImageBitmap>(); private busy = new Set<number>()
  private g: CanvasRenderingContext2D; private now = 0; private goal = 0; private shown = -1; private raf = 0; private t = 0; private step = 0; private off = new AbortController()
  private gap: number; private tween: { from: number; t: number; ms: number } | null = null
  constructor(canvas: HTMLCanvasElement, private small: boolean, private onStep: (k: number) => void, private onFirst: () => void, private onFrame: (f: number) => void) {
    this.gap = small ? 2 : 1
    canvas.width = small ? 720 : 1600; canvas.height = small ? 640 : 900
    this.g = canvas.getContext('2d', { alpha: false })!
  }
  /** Coarse to fine: the stops, then every 8th frame, then the gaps. The film can be moved from the first few files. */
  async load() {
    const order = [...new Set([...STOPS, ...[8, 4, 2, 1].filter((n) => n >= this.gap).flatMap((n) => Array.from({ length: Math.floor(LAST / n) + 1 }, (_, i) => i * n))])]
    const next = async (): Promise<void> => {
      const i = order.shift()
      if (i === undefined || this.off.signal.aborted) return
      try { const r = await fetch(frameUrl(i, this.small), { signal: this.off.signal }); if (r.ok) { this.files.set(i, await r.blob()); this.decode() } } catch { /* the nearest frame is shown instead */ }
      return next()
    }
    await Promise.all(Array.from({ length: 6 }, next))
  }
  get frame() { return this.now }
  private go() { if (!this.raf) { this.t = 0; this.raf = requestAnimationFrame(this.tick) } }
  /** Follows a finger or a slider. */
  scrub(frame: number) { this.tween = null; this.goal = frame; this.go() }
  /** Runs the film forwards or backwards to a frame, at an even pace, in `ms` when given. */
  play(frame: number, ms?: number) {
    const from = this.now, n = Math.abs(frame - from); if (n < 0.5) return
    this.goal = frame; this.tween = { from, t: 0, ms: ms ?? Math.min(3200, 500 + n * 42) }; this.go()
  }
  private tick = (t: number) => {
    const dt = this.t ? Math.min(60, t - this.t) : 16; this.t = t
    const d = this.goal - this.now
    if (this.tween) {
      const w = this.tween; w.t = Math.min(w.ms, w.t + dt); const k = w.t / w.ms, e = w.ms > 1800 ? (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2) : k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2
      this.now = w.from + (this.goal - w.from) * e; if (k === 1) { this.now = this.goal; this.tween = null }
    } else this.now = Math.abs(d) < 0.3 ? this.goal : this.now + d * (1 - Math.exp(-dt / 95))
    this.onFrame(this.now)
    this.decode(); this.draw()
    const k = stepOf(this.now); if (k !== this.step) { this.step = k; this.onStep(k) }
    this.raf = this.now === this.goal ? 0 : requestAnimationFrame(this.tick)
  }
  /** Keeps a short run of frames decoded around the current one. Decoding happens off the main thread. */
  private decode() {
    const c = Math.round(this.now / this.gap) * this.gap, dir = this.goal >= this.now ? 1 : -1
    for (const [i, m] of this.maps) if (Math.abs(i - c) > 14 * this.gap) { m.close(); this.maps.delete(i) }
    for (let n = -3; n <= 9 && this.busy.size < 5; n++) {
      const i = c + n * dir * this.gap, f = this.files.get(i)
      if (!f || this.maps.has(i) || this.busy.has(i)) continue
      this.busy.add(i)
      createImageBitmap(f).then((m) => { if (this.off.signal.aborted) return m.close(); this.maps.set(i, m); if (!this.raf) this.draw() }, () => {}).finally(() => { this.busy.delete(i); if (!this.off.signal.aborted) this.decode() })
    }
  }
  private draw() {
    let best = -1
    for (const i of this.maps.keys()) if (best < 0 || Math.abs(i - this.now) < Math.abs(best - this.now)) best = i
    if (best < 0 || best === this.shown) return
    this.g.drawImage(this.maps.get(best)!, 0, 0)
    if (this.shown < 0) this.onFirst()
    this.shown = best
  }
  /** Jumps straight to a frame without running the film through the frames in between. */
  cut(frame: number) {
    this.tween = null; cancelAnimationFrame(this.raf); this.raf = 0
    this.now = this.goal = frame; this.onFrame(frame)
    const k = stepOf(frame); if (k !== this.step) { this.step = k; this.onStep(k) }
    this.decode(); this.draw()
  }
  stop() { this.off.abort(); cancelAnimationFrame(this.raf); this.maps.forEach((m) => m.close()); this.maps.clear(); this.files.clear() }
}
