import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { LAST, Player, STOPS, frameUrl } from './film/player'
import { SPOTS, SPOTS_SMALL } from './film/spots'
import { PRODUCTS } from './catalogue'
import { nameOf } from './products'
import { KEY_FACTS } from '../data/productFacts'
import { openProductPage, productHref } from '../lib/route'

/** Out of the range and into a product takes this long, on every page: slow enough to follow, with a soft start and a long settle. */
const ZOOM = 4200
/** On the filmed panel the camera runs back through the whole film, so it takes longer. */
const FILM_ZOOM = 6500
/** `dwell` is how long a chapter stays on screen once the picture has arrived. */
type Step = { name: string; title: string; text: string; alt: string; facts?: string[][]; dwell: number }
const FILMED = '2-pump-single-vfd-panel'
const RANGE: Step = { name: 'Range', title: 'One range, from pump room to plant room', text: 'Select any product in the picture to open its page.', alt: 'The SAARK product range', dwell: 2600 }
/** The 2 Pump Single VFD Panel was filmed, so its page runs the real film: out of the range and into the panel, then chapter by chapter. */
const FILM_STEPS: Step[] = [
  { ...RANGE, dwell: 2600 },
  { name: 'Panel', title: 'Look inside our engineering', text: 'Designed, built and wired in Pune. This is our 2 Pump Single VFD Panel.', alt: 'SAARK 2 Pump Single VFD control panel in a dark studio', dwell: 2400 },
  { name: 'Screen', title: 'One screen for the pump set', text: 'The 7-inch HMI shows live pressure and pump status. Below it, each pump has its own manual, off and auto switch.', alt: 'HMI touch screen and pump selector switches on the panel door', dwell: 3200 },
  { name: 'Interior', title: 'Behind the door', text: 'Drive, controller and protection sit on one mounting plate, reproduced from photographs of the finished panel.', alt: 'The panel with its door open, showing the mounting plate', dwell: 3200 },
  { name: 'Controller', title: 'Controller and timers', text: 'RS-485 Modbus and IoT ready. Timers for next-pump delay, maximum pump ON and low-pressure shut-off.', alt: 'Controller mounted inside the panel', dwell: 3200 },
  { name: 'Drive', title: 'Drive and protection', text: 'Motor capacity is customisable from 0.5 HP to 50 HP+. Voltage protection, current protection and a local alarm suite.', alt: 'Variable frequency drive inside the panel', dwell: 3200 },
]
/** Where each chapter of the film stands. The range is the film's last frame. */
const FRAME = [LAST, STOPS[0], STOPS[1], STOPS[2], STOPS[3], STOPS[4]]

/** The range, then into this page's product, chapter by chapter, by itself while it is on screen. */
export default function Film({ id }: { id: string }) {
  const filmed = id === FILMED
  const p = PRODUCTS[id]
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData || !('createImageBitmap' in window))
  const [small] = useState(() => innerWidth < 760)
  const spots = small ? SPOTS_SMALL : SPOTS
  const here = spots.find(([s]) => s === id)
  const inside = !filmed && p.open && (p.kind ?? 'cut') === 'cut'
  const steps: Step[] = useMemo(() => filmed ? FILM_STEPS : [
    RANGE,
    { name: 'Up close', title: p.name, text: p.line, alt: p.front.alt, facts: (KEY_FACTS as Record<string, string[][]>)[id], dwell: 2400 },
    ...(inside ? [{ name: 'Inside', title: 'Behind the door', text: 'Every panel is wired, labelled and tested in our Pune workshop before it leaves.', alt: p.open!.alt, dwell: 3000 }] : []),
  ], [id]) // eslint-disable-line
  const END = steps.length - 1

  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), player = useRef<Player | null>(null)
  const [step, setStep] = useState(0), [run, setRun] = useState(0)
  const [ready, setReady] = useState(!filmed), [inView, setInView] = useState(false), [hidden, setHidden] = useState(false), [paused, setPaused] = useState(false)
  const playing = !still && ready && inView && !hidden && !paused
  useEffect(() => {
    if (!filmed || still) return
    const pl = player.current = new Player(canvas.current!, small, () => {}, () => setReady(true), () => {})
    pl.cut(LAST)
    // The frames load once the film is on screen, so they never hold up the rest of the page.
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); void pl.load() } }, { rootMargin: '0px' }); near.observe(root.current!)
    return () => { near.disconnect(); pl.stop(); player.current = null }
  }, [filmed, still, small])
  // Plays only once the visitor is on it (most of it in view) and the tab is open.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.6 }); io.observe(root.current!)
    const vis = () => setHidden(document.hidden); document.addEventListener('visibilitychange', vis)
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', vis) }
  }, [])
  // Each chapter keeps its time left when paused, so the progress bar and the picture stay together.
  // Time for the current chapter: the move into it, then its dwell.
  const [budget, setBudget] = useState(steps[0].dwell)
  const left = useRef(budget)
  useEffect(() => { left.current = budget }, [step, run]) // eslint-disable-line
  useEffect(() => {
    if (!playing) return
    const t0 = performance.now()
    const t = setTimeout(() => show(step === END ? 0 : step + 1), left.current)
    return () => { clearTimeout(t); left.current = Math.max(300, left.current - (performance.now() - t0)) }
  }, [playing, step, run]) // eslint-disable-line
  function show(i: number) {
    let move: number
    if (filmed) {
      // About 24 frames a second between chapters; out of the range and into the panel is the longest move.
      const n = Math.abs(FRAME[i] - FRAME[step])
      move = step === 0 && i === 1 ? FILM_ZOOM : Math.min(FILM_ZOOM, 1000 + n * 42)
      player.current?.play(FRAME[i], move)
    } else move = i === 0 ? 3000 : step === 0 ? ZOOM : 700
    if (still) move = 0
    setBudget(move + steps[i].dwell); setStep(i); setRun((r) => r + 1)
  }

  // Where the product stands in the range, so the picture can close in on it. Text sits on the left on wide screens.
  const zoom = useMemo(() => {
    if (!here) return null
    const [, x, y, w, h] = here, cx = x + w / 2, cy = y + h / 2
    const s = Math.min(68 / h, (small ? 70 : 46) / w), tx = (small ? 50 : 64) - cx * s, ty = 52 - cy * s
    return { range: `translate(${tx}%, ${ty}%) scale(${s})`, px: `${small ? 50 : 64}%`, ph: `${Math.min(92, h * s * 1.3)}%` }
  }, [here, small])
  const shot = filmed ? '' : step === 0 ? 'range' : step === 1 ? 'product' : 'inside'
  const frame = still && filmed ? FRAME[step] : LAST
  const vars = zoom ? ({ '--fz-range': zoom.range, '--fz-x': zoom.px, '--fz-h': zoom.ph } as CSSProperties) : undefined
  const s = steps[step] ?? steps[0]
  return (
    <section ref={root} className={`film ${step === 0 || !filmed ? 'is-light' : ''} ${!filmed ? 'is-zoom' : ''} ${playing ? 'is-playing' : ''} ${still ? 'is-still' : ''}`} aria-label={filmed ? 'Inside a SAARK control panel' : `${p.name} in the SAARK range`} data-keep-clear="">
      <div className="film-pic">
        <div className="film-stage" data-shot={shot} style={vars}>
          {filmed ? <>
            <img className={ready && !still ? 'is-off' : ''} src={frameUrl(frame, small)} width={small ? 720 : 1600} height={small ? 640 : 900} alt={s.alt} loading="lazy" />
            {!still && <canvas ref={canvas} aria-hidden="true" />}
          </> : <>
            <img className={`fz-range ${zoom ? '' : 'is-plain'}`} src={frameUrl(LAST, small)} width={small ? 720 : 1600} height={small ? 640 : 900} alt={RANGE.alt} loading="lazy" />
            <img className="fz-prod" src={`/motion/stage/${id}.webp`} alt={step === 1 ? p.front.alt : ''} loading="lazy" />
            {inside && <img className="fz-open" src={p.open!.src} alt={step === 2 ? p.open!.alt : ''} loading="lazy" />}
          </>}
          <div className="film-spots" inert={step !== 0}>{spots.map(([sid, x, y, w, h]) => <a key={sid} className={sid === id ? 'is-here' : ''} href={productHref(sid)} aria-label={`${nameOf(sid)}, open product page`} onClick={(e) => { e.preventDefault(); if (sid !== id) openProductPage(sid, e.currentTarget) }} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}><span>{sid === id ? 'You are here' : nameOf(sid)}</span></a>)}</div>
        </div>
        <div className="film-text" aria-live="polite">
          <div key={`${id}-${step}`}>
            <span className="film-count">{String(step + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}</span>
            <h2>{s.title}</h2><p>{s.text}</p>
            {s.facts && <dl className="film-facts">{s.facts.map(([v, k]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
            {step === 0 && <a className="btn" href="#products">Compare all products</a>}
          </div>
        </div>
      </div>
      <div className="film-bar">
        <ol className="film-steps" style={{ gridTemplateColumns: `repeat(${steps.length}, 1fr)` }}>
          {steps.map((st, i) => (
            <li key={st.name + i} className={i < step ? 'is-past' : i === step ? 'is-now' : ''}>
              <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => show(i)}>
                <span className="film-fill" aria-hidden="true"><i key={i === step ? `${step}-${run}` : 'rest'} style={i === step ? { animationDuration: `${budget}ms` } : undefined} /></span>
                {st.name}
              </button>
            </li>
          ))}
        </ol>
        {!still && (
          <button type="button" className="film-pause" onClick={() => setPaused((v) => !v)} aria-label={paused ? 'Play the film' : 'Pause the film'}>
            <svg viewBox="0 0 20 20" aria-hidden="true">{paused ? <path d="M7 4.5v11l9-5.5z" fill="currentColor" /> : <path d="M6.5 4.5v11M13.5 4.5v11" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />}</svg>
          </button>
        )}
      </div>
    </section>
  )
}
