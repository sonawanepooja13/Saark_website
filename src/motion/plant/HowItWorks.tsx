import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { Guard, quality, useMode, useSeen, type Quality } from '../studio/core'
import { WORKS } from './works'
import { LiveHmi } from './hmi'

const Scene = lazy(() => import('./PlantScene'))
/** Animated working principle. The canvas exists only while the section is near the screen. */
export default function HowItWorks({ id }: { id: string }) {
  const [v, setV] = useState(id)
  return <Principle key={v} id={v} onVariant={id.startsWith('hvac') ? setV : undefined} />
}
const HVAC = [['hvac-4-pump-panel', '4 pumps'], ['hvac-5-pump-panel', '5 pumps'], ['hvac-6-pump-panel', '6 pumps']] as const
function Principle({ id, onVariant }: { id: string; onVariant?: (id: string) => void }) {
  const work = WORKS[id], sim = useMemo(() => work.make(), [work])
  const box = useRef<HTMLElement>(null), gl = useRef<HTMLDivElement>(null)
  const near = useSeen(box, '-2% 0px'), seen = useSeen(box), [mode, fail] = useMode()
  const [q, setQ] = useState<Quality>(), [ready, setReady] = useState(false), [step, setStep] = useState(0), [u, setU] = useState(sim.u), [read, setRead] = useState(() => work.read(sim))
  const [hmi, setHmi] = useState<LiveHmi>(), screen = useRef<HTMLDivElement>(null), auto = useRef(true)
  useEffect(() => { setQ(quality()); if (work.hmi) setHmi(new LiveHmi(work.hmi)) }, [work])
  useEffect(() => { if (hmi && screen.current) screen.current.replaceChildren(hmi.c) }, [hmi, mode])
  useEffect(() => { sim.u = u }, [u, sim])
  useEffect(() => { sim.step = step; dispatchEvent(new Event('saark:draw')) }, [step, sim])
  useEffect(() => { if (!seen) return; const t = setInterval(() => setRead(work.read(sim)), 220); return () => clearInterval(t) }, [seen, work, sim])
  // The tour moves on by itself until the visitor takes over.
  useEffect(() => { if (!seen || !ready || !auto.current) return; const t = setTimeout(() => auto.current && setStep((s) => (s + 1) % work.steps.length), 7500); return () => clearTimeout(t) }, [seen, ready, step, work])
  const pick = (i: number) => { auto.current = false; setStep(i) }
  const shift = (): [number, number] => { const r = gl.current?.getBoundingClientRect(); return [0, r && r.height ? r.width / r.height : 1.7] }
  const c = work.control, still = mode === 'still'
  return (
    <section ref={box} id="how-it-works" className={`works ${still ? 'is-still' : ''}`} aria-labelledby="works-title">
      <div className="works-copy">
        <h2 id="works-title">{work.title}</h2><p>{work.text}</p>
        {onVariant && <div className="seg" role="group" aria-label="Number of pumps">{HVAC.map(([h, n]) => <button key={h} type="button" aria-pressed={h === id} onClick={() => onVariant(h)}>{n}</button>)}</div>}
        <ol>{work.steps.map((s, i) => <li key={s.name} className={i === step || still ? 'is-on' : ''}><button type="button" aria-expanded={i === step} onClick={() => pick(i)}>{s.name}</button><p>{s.text}</p></li>)}</ol>
        {c && !still && <div className="works-ctl"><label htmlFor="works-u">{c.label}<output htmlFor="works-u">{c.value(u)}</output></label><input id="works-u" type="range" min="0" max="100" value={Math.round(u * 100)} onChange={(e) => { auto.current = false; setU(+e.target.value / 100) }} /><p aria-hidden="true"><span>{c.low}</span><span>{c.high}</span></p></div>}
      </div>
      <div className="works-side" data-keep-clear="">
      <div ref={gl} className="works-gl" aria-hidden="true">
        {mode === 'full' && q && near && <Guard onFail={fail}><Suspense fallback={null}><Scene work={work} sim={sim} q={q} live={seen} box={box} shift={shift} hmi={hmi} onReady={() => setReady(true)} /></Suspense></Guard>}
        <img className={`works-poster ${ready && near ? 'is-off' : ''}`} src={`/motion/works/${id}.webp`} alt="" loading="lazy" />
        {!still && work.steps[step].tags?.map(([t], i) => <span key={`${step}${t}`} data-tag={i} className="tag">{t}</span>)}
      </div>
      {!still && read.length > 0 && <div className="works-read">{work.hmi && <div ref={screen} className="works-hmi" role="img" aria-label="Simulated HMI pump page" />}<dl>{read.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>}
      <p className="works-note">{read.length > 0 && !still ? 'Simulated values, for illustration. ' : 'Illustration. '}{work.note}</p>
      </div>
    </section>
  )
}
