import { useEffect, useRef, useState } from 'react'
import { boost, sim } from './plant/sim'

/**
 * One building, one day of water use, two pump sets side by side: fixed speed (DPC) and SAARK multi VFD.
 * It plays by itself while on screen. Both sets run the same simulation as the product pages; power follows
 * the pump affinity law (power rises with the cube of speed), so a pump at two-thirds speed draws about 30%.
 */
type Mode = 'fixed' | 'multi'
const LANES: { mode: Mode; name: string; tag: string }[] = [
  { mode: 'fixed', name: 'Fixed speed (DPC)', tag: 'Pumps start and stop at full speed' },
  { mode: 'multi', name: 'SAARK Multi VFD', tag: 'Pumps share the load at reduced speed' },
]
/** Share of full demand through the day, 05:00 to 23:00. Two pumps cover full demand; the third is standby. */
const DEMAND = [0.08, 0.35, 0.85, 0.95, 0.6, 0.4, 0.35, 0.45, 0.5, 0.3, 0.25, 0.3, 0.45, 0.7, 0.88, 0.75, 0.5, 0.3, 0.12]
const START = 5, HOURS = DEMAND.length - 1, DAY = 32000, HOLD = 7000, POINTS = 240, DUTY = 2
const PHASES: [number, string][] = [[5, 'Early morning'], [6.5, 'Morning rush'], [9.5, 'Mid-morning'], [11.5, 'Midday'], [14, 'Afternoon lull'], [17, 'Evening peak'], [20.5, 'Night']]
const X = [186, 313, 440]

const demand = (h: number) => {
  const k = Math.max(0, Math.min(HOURS, h - START)), i = Math.min(HOURS - 1, Math.floor(k)), f = k - i, e = (1 - Math.cos(f * Math.PI)) / 2
  return DEMAND[i] + (DEMAND[i + 1] - DEMAND[i]) * e
}
const clock = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60 / 15) * 15).padStart(2, '0')}`
const phase = (h: number) => [...PHASES].reverse().find(([at]) => h >= at)![1]

type Lane = { s: ReturnType<typeof sim>; mode: Mode; energy: number; starts: number; lo: number; hi: number; trace: number[]; running: boolean[]; on: number }
const lane = (mode: Mode): Lane => ({ s: sim(0, 3), mode, energy: 0, starts: 0, lo: 9, hi: 0, trace: [], running: [false, false, false], on: 0 })
function step(l: Lane, u: number, dt: number, warm: boolean) {
  const s = l.s; s.u = (u * DUTY) / 3; boost(s, dt, l.mode)
  l.energy += s.pumps.reduce((a, p) => a + p ** 3, 0) * dt
  s.pumps.forEach((p, i) => { const r = p > 0.1; if (r && !l.running[i]) l.starts++; l.running[i] = r })
  if (warm) { l.lo = Math.min(l.lo, s.bar); l.hi = Math.max(l.hi, s.bar) }
}
const power = (l: Lane) => l.s.pumps.reduce((a, p) => a + p ** 3, 0)

export default function PanelRace() {
  const box = useRef<HTMLElement>(null), arts = useRef<(SVGSVGElement | null)[]>([]), traces = useRef<(SVGPolylineElement | null)[]>([]), head = useRef<SVGLineElement>(null)
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [paused, setPaused] = useState(false), [seen, setSeen] = useState(false), [hidden, setHidden] = useState(false)
  const playing = !still && !paused && seen && !hidden
  const go = useRef(playing); go.current = playing
  const [read, setRead] = useState(() => ({ h: START, u: DEMAND[0], done: false, lanes: LANES.map(() => ({ bar: 3, pumps: [0, 0, 0], kw: 0, energy: 0, starts: 0, lo: 3, hi: 3 })) }))
  const replay = useRef<() => void>(() => {})

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 }); io.observe(box.current!)
    const vis = () => setHidden(document.hidden); document.addEventListener('visibilitychange', vis)
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', vis) }
  }, [])

  useEffect(() => {
    let L = LANES.map((x) => lane(x.mode)), t = 0, hold = 0, raf = 0, last = 0, shown = 0, flow = 0
    const turn = [[0, 0, 0], [0, 0, 0]]
    const hourAt = (ms: number) => START + (Math.min(ms, DAY) / DAY) * HOURS
    const advance = (ms: number) => {
      // The physics runs in small steps, whatever the frame rate.
      for (let left = ms; left > 0; left -= 33) {
        const d = Math.min(33, left), h = hourAt(t), u = demand(h)
        L.forEach((l) => step(l, u, d / 1000, t > 1500))
        const k = Math.floor((t / DAY) * POINTS)
        L.forEach((l) => { while (l.trace.length <= k && l.trace.length < POINTS) l.trace.push(l.s.bar) })
        t += d
      }
    }
    const draw = () => {
      L.forEach((l, n) => {
        const svg = arts.current[n]; if (!svg) return
        svg.querySelectorAll('[data-rotor]').forEach((r, i) => r.setAttribute('transform', `rotate(${turn[n][i]})`))
        svg.querySelectorAll<SVGPathElement>('[data-flow]').forEach((p, i) => { p.style.opacity = l.s.pumps[i] > 0.05 ? '1' : '0'; p.style.strokeDashoffset = String(-flow) })
        svg.querySelectorAll('.pump').forEach((g, i) => g.classList.toggle('is-run', l.s.pumps[i] > 0.05))
        svg.querySelectorAll('.win').forEach((w, i) => w.classList.toggle('is-lit', i < Math.round(demand(hourAt(t)) * 8)))
        traces.current[n]?.setAttribute('points', l.trace.map((b, i) => `${((i / (POINTS - 1)) * 100).toFixed(2)},${(44 - (b - 2) * 22).toFixed(2)}`).join(' '))
      })
      head.current?.setAttribute('x1', String((Math.min(t, DAY) / DAY) * 100)); head.current?.setAttribute('x2', String((Math.min(t, DAY) / DAY) * 100))
    }
    const show = () => setRead({ h: hourAt(t), u: demand(hourAt(t)), done: t >= DAY, lanes: L.map((l) => ({ bar: l.s.bar, pumps: [...l.s.pumps], kw: power(l), energy: l.energy, starts: l.starts, lo: l.lo, hi: l.hi })) })
    const reset = () => { L = LANES.map((x) => lane(x.mode)); t = 0; hold = 0; draw(); show() }
    replay.current = () => { reset(); if (still) { advance(DAY); draw(); show() } }
    if (still) { advance(DAY); draw(); show(); return }
    draw(); show()
    const tick = (now: number) => {
      const dt = Math.min(50, last ? now - last : 16); last = now
      if (go.current) {
        if (t < DAY) advance(dt)
        else if ((hold += dt) > HOLD) reset()
        L.forEach((l, n) => l.s.pumps.forEach((p, i) => { turn[n][i] = (turn[n][i] + p * dt * 0.42) % 360 }))
        flow = (flow + dt * 0.06) % 240; draw()
        if (now - shown > 150) { shown = now; show() }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [still])

  const [f, v] = read.lanes
  const saved = f.energy > 0.5 ? Math.max(0, Math.round((1 - v.energy / f.energy) * 100)) : 0
  const most = Math.max(f.energy, v.energy, 0.001)
  const say = (n: number) => {
    const l = read.lanes[n], k = l.pumps.filter((p) => p > 0.1).length
    if (!k) return 'Pumps resting'
    if (n === 0) return `${k} pump${k > 1 ? 's' : ''} at full speed · pressure ${l.bar < 2.8 ? 'falling' : l.bar > 3.2 ? 'overshooting' : 'in band'}`
    return `${k > 1 ? `${k} pumps sharing` : '1 pump'} at ${Math.round((l.pumps.filter((p) => p > 0.1).reduce((a, b) => a + b, 0) / k) * 100)}% speed`
  }
  return (
    <section ref={box} className={`race ${read.done ? 'is-done' : ''}`} data-keep-clear="" aria-label="Fixed speed and VFD pump panels compared over one day">
      <div className="race-top">
        <p className="race-clock"><b>{clock(read.h)}</b><span>{phase(read.h)}</span></p>
        <div className="race-day">
          <svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
            <path className="race-area" d={`M0 30 ${Array.from({ length: 61 }, (_, i) => `L${(i / 60) * 100} ${(30 - demand(START + (i / 60) * HOURS) * 27).toFixed(2)}`).join(' ')} L100 30Z`} />
            <line ref={head} className="race-head" x1="0" x2="0" y1="0" y2="30" />
          </svg>
          <p><span>05:00</span><span>Water use through the day</span><span>23:00</span></p>
        </div>
        {!still && (read.done
          ? <button type="button" className="race-btn" onClick={() => replay.current()}>Replay the day</button>
          : <button type="button" className="race-btn is-icon" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play the day' : 'Pause the day'}>
              <svg viewBox="0 0 20 20" aria-hidden="true">{paused ? <path d="M7 4.5v11l9-5.5z" fill="currentColor" /> : <path d="M6.5 4.5v11M13.5 4.5v11" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />}</svg>
            </button>)}
      </div>

      <div className="race-lanes">
        {LANES.map((x, n) => {
          const l = read.lanes[n]
          return (
            <article key={x.mode} className={`race-lane is-${x.mode}`}>
              <header><h3>{x.name}</h3><p>{x.tag}</p></header>
              <svg ref={(e) => { arts.current[n] = e }} viewBox="0 0 640 262" aria-hidden="true" className="try-art race-art">
                <g className="pipe"><path d="M96 238H396" />{X.map((p) => <path key={p} d={`M${p - 44} 238V214H${p - 20}M${p + 20} 214H${p + 46}V26`} />)}<path d={`M${X[0] + 46} 26H546`} /></g>
                <g className="flow">{X.map((p) => <path key={p} data-flow="" d={`M96 238H${p - 44}V214H${p - 20}M${p + 20} 214H${p + 46}V26H546`} />)}</g>
                <rect className="tank" x="8" y="96" width="88" height="156" rx="3" /><rect className="water" x="13" y="126" width="78" height="121" />
                {X.map((p) => <g key={p} className="pump"><image href="/motion/pump.webp" x={p - 41} y="46" width="82" height="181" /><circle className="halo" cx={p} cy="30" r="13" /><g transform={`translate(${p} 30)`}><g data-rotor="">{[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a}) scale(.36)`} d="M0 0C4-10 14-18 6-26-8-24-10-10 0 0Z" />)}</g></g></g>)}
                <rect className="house" x="546" y="10" width="86" height="242" rx="2" />
                {Array.from({ length: 8 }, (_, i) => <rect key={i} className="win" x={i % 2 ? 595 : 561} y={196 - Math.floor(i / 2) * 56} width="22" height="34" rx="1" />)}
              </svg>
              <p className="race-say">{say(n)}</p>
              <div className="race-trace">
                <svg viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y={44 - 1.5 * 22} width="100" height={22} className="race-band" /><path d="M0 22H100" /><polyline ref={(e) => { traces.current[n] = e }} /></svg>
                <p><span>Pressure through the day</span><span>Dashed: 3 bar target</span></p>
              </div>
              <dl className="race-read">
                <div><dt>Pressure</dt><dd>{l.bar.toFixed(1)} bar</dd></div>
                <div><dt>Pump starts</dt><dd>{l.starts}</dd></div>
                <div className="race-kw"><dt>Power now</dt><dd><span style={{ width: `${Math.min(100, (l.kw / 2) * 100)}%` }} /></dd></div>
              </dl>
            </article>
          )
        })}
      </div>

      <div className="race-sum" aria-live="polite">
        <div className="race-bars">
          <p><span>Energy used {read.done ? 'over the day' : 'so far'}</span></p>
          {LANES.map((x, n) => <div key={x.mode} className={`race-bar is-${x.mode}`}><span>{x.name}</span><i><b style={{ width: `${(read.lanes[n].energy / most) * 100}%` }} /></i></div>)}
        </div>
        <p className="race-saved"><b>{saved}%</b><span>less energy with the VFD set{read.done ? ' over the whole day' : ' so far'}</span></p>
        {read.done && <p className="race-verdict">Fixed speed swung between {f.lo.toFixed(1)} and {f.hi.toFixed(1)} bar and started pumps {f.starts} times. The VFD set held {v.lo.toFixed(1)}–{v.hi.toFixed(1)} bar with {v.starts} starts.</p>}
      </div>
      <p className="race-note">Simulated for illustration, on one building's water use. Real savings depend on the pumps, pipework and building.</p>
    </section>
  )
}
