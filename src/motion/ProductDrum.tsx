import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent } from 'react'
import { SAARK_CATALOG_TABS } from '../data/siteData'
import { openProductPage, productHref } from '../lib/route'
import { Icon } from '../components/ui'
import { MODELS, categoryOf } from './products'
import { PRODUCTS, rangeOf, specsOf } from './catalogue'

/** The large figure on each card. Every value comes from the product's record in catalogue.ts. */
type Fig = { n?: number; word?: string; pre?: string; unit: string }
const FIG: Record<string, Fig> = {
  '2-pump-single-vfd-panel': { n: 7, unit: 'inch HMI' },
  '3-pump-single-vfd-panel': { n: 3, unit: 'pumps' },
  '2-pump-multi-vfd-panel': { n: 6, unit: 'pumps max' },
  '3-pump-multi-vfd-panel': { n: 3, unit: 'drives' },
  'hvac-4-pump-panel': { n: 75, unit: 'HP+' },
  'hvac-5-pump-panel': { n: 5, unit: 'drives' },
  'hvac-6-pump-panel': { n: 6, unit: 'drives' },
  'booster-pump-panels': { n: 4, unit: 'pump set' },
  'fixed-speed-panels': { n: 4, unit: 'pumps max' },
  'outdoor-panels': { n: 2, unit: 'pumps' },
  'stp-control-panel': { n: 50, unit: 'HP+' },
  'wtp-control-panel': { n: 4, unit: 'pumps max' },
  'ro-iot-panel': { n: 20, unit: 'HP+' },
  'fire-fighting-panel': { n: 24, unit: 'V DC engine' },
  'fire-bms-integration': { n: 2, unit: 'screens' },
  'ultrasonic-level-controller': { n: 10, unit: 'feet' },
  'hydrostatic-level-controller': { n: 230, unit: 'V AC' },
  'building-management-system': { n: 6, unit: 'services' },
  'iot-monitoring': { pre: 'RS-', n: 485, unit: 'Modbus' },
  'web-dashboard': { word: 'Web', unit: 'any browser' },
  'mobile-application': { word: 'App', unit: 'in your pocket' },
}
/** A soft tint for each category. Software cards are dark. */
const TINT: Record<string, string> = { 'single-vfd': '#e9f0f7', 'multi-vfd': '#fcefe3', 'fixed-speed': '#f2f2ef', treatment: '#e3f2f5', fire: '#fbe9e6', 'iot-sensors': '#eceef5' }

const ORDER = SAARK_CATALOG_TABS.flatMap((t) => MODELS[t.id].map((m) => m[0]))
const N = ORDER.length
const mod = (n: number) => ((n % N) + N) % N
/** Distance of a card from the front, the short way round. */
const near = (x: number) => x - N * Math.floor(x / N + 0.5)
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const dark = (id: string) => !!PRODUCTS[id].kind
const tab = (id: string) => SAARK_CATALOG_TABS.find((t) => t.id === categoryOf(id))!

/** Digits roll into place like a mechanical counter. */
function Roll({ n, on }: { n: number; on: boolean }) {
  const [v, setV] = useState(n)
  // The front card's figure counts up while the drum is still turning.
  useEffect(() => {
    if (!on || still() || n < 2) { setV(n); return }
    const t0 = performance.now(), from = Math.max(0, Math.round(n * .55)); let raf = 0
    const tick = (now: number) => { const k = Math.min(1, (now - t0 - 150) / 900); setV(Math.round(from + (n - from) * glide(Math.max(0, k)))); if (k < 1) raf = requestAnimationFrame(tick) }
    setV(from); raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf)
  }, [on, n])
  const digits = String(v).padStart(String(n).length, '0')
  return <span className="d-num" aria-hidden="true">{[...digits].map((c, i) => <span key={i}><span style={{ transform: `translateY(${-Number(c)}em)` }}>{'0123456789'.split('').map((d) => <i key={d}>{d}</i>)}</span></span>)}</span>
}

function Face({ id, on }: { id: string; on: boolean }) {
  const f = FIG[id], p = PRODUCTS[id]
  const src = dark(id) ? `/motion/stage/dark/${id}.webp` : p.front.src
  return (
    <>
      <span className="d-name">{p.name}</span>
      <span className="d-top">{f.pre && <span className="d-pre">{f.pre}</span>}{f.n != null ? <Roll n={f.n} on={on} /> : <span className="d-word">{f.word}</span>}<span className="d-unit">{f.unit}</span></span>
      <span className="d-pic"><img src={src} alt="" draggable={false} loading="lazy" decoding="async" /></span>
      <span className="d-foot"><span>{tab(id).shortName}</span><span className="d-open">View product <Icon name="arrow" size={14} /></span></span>
    </>
  )
}

const Play = () => <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.500v9l7.500-4.500Z" fill="currentColor" /></svg>
const Link = () => <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M8.500 11.500a3.500 3.500 0 0 0 5 0l2.500-2.500a3.500 3.500 0 0 0-5-5l-1 1M11.500 8.500a3.500 3.500 0 0 0-5 0L4 11a3.500 3.500 0 0 0 5 5l1-1" /></svg>

/** Every product, by category. Each opens its product page. */
function AllProducts({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = box.current!; d.showModal(); return () => d.close() }, [])
  const pick = (e: MouseEvent<HTMLAnchorElement>, x: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault(); onClose(); openProductPage(x)
  }
  return (
    <dialog ref={box} className="sheet pd-all" aria-label="All products" onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === box.current) onClose() }}>
      <div className="sheet-in">
        <div className="sheet-head"><h2>All products</h2><button type="button" className="ic" aria-label="Close" onClick={onClose}><Icon name="close" /></button></div>
        {SAARK_CATALOG_TABS.map((c) => (
          <section key={c.id}><h3>{c.name}</h3>
            <ul>{MODELS[c.id].map(([x]) => <li key={x}><a href={productHref(x)} onClick={(e) => pick(e, x)}><img src={`/motion/stage/${x}.webp`} alt="" loading="lazy" /><b>{PRODUCTS[x].name}</b><span>{PRODUCTS[x].line}</span></a></li>)}</ul>
          </section>
        ))}
      </div>
    </dialog>
  )
}

/** Time from the start of one automatic turn to the next, and the length of a turn. Both follow the reference film. */
const DWELL = 3300, TURN = 1300
/** cubic-bezier(.4, 0, .12, 1): a short pick-up, a fast middle and a long, soft stop. */
function glide(t: number) {
  const x1 = .4, y1 = 0, x2 = .12, y2 = 1
  const bx = (u: number) => 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3
  const by = (u: number) => 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3
  let lo = 0, hi = 1, u = t
  for (let i = 0; i < 20; i++) { u = (lo + hi) / 2; if (bx(u) < t) lo = u; else hi = u }
  return by(u)
}

type Props = { onCat: (cat: string) => void; onQuote: (cat: string, title: string) => void }

/** Every product on a turning drum, with the front product described below it. */
export default function ProductDrum({ onCat, onQuote }: Props) {
  const [front, setFront] = useState(0)
  const [copied, setCopied] = useState('')
  const [all, setAll] = useState(false)
  // The drum keeps turning, also under the pointer. It waits only while it is being dragged, the full list is open, it cannot be seen, or the visitor pauses it.
  const [dragging, setDragging] = useState(false), [paused, setPaused] = useState(false), [seen, setSeen] = useState(false), [shown, setShown] = useState(true)
  const scene = useRef<HTMLDivElement>(null), ring = useRef<HTMLDivElement>(null)
  const m = useRef({ pos: 0, vel: 0, to: 0, from: 0, t0: 0, dur: TURN, raf: 0, last: 0, drag: null as null | { x: number; from: number; moved: boolean; t: number; v: number } })

  const draw = () => {
    const { pos, vel } = m.current
    const blur = Math.min(1.8, Math.max(0, Math.abs(vel) - 1.4) * .5)
    scene.current!.style.filter = blur > .25 ? `blur(${blur.toFixed(2)}px)` : ''
    ;[...ring.current!.children].forEach((el, i) => {
      const off = near(i - pos), a = Math.abs(off), s = (el as HTMLElement).style
      s.setProperty('--off', off.toFixed(4)); s.setProperty('--lift', Math.max(0, 1 - a).toFixed(3)); s.setProperty('--shade', Math.min(1, a).toFixed(3))
      s.opacity = String(Math.max(0, Math.min(1, 2.500 - a)))
      s.visibility = a > 2.500 ? 'hidden' : 'visible'
    })
  }
  const settle = (to: number) => { setFront(mod(to)); onCat(categoryOf(ORDER[mod(to)])!) }
  // A turn is timed, not sprung: a quick start and a long glide to rest, as in the reference film.
  const run = (now: number) => {
    const s = m.current, k = Math.min(1, (now - s.t0) / s.dur), was = s.pos, dt = Math.max(.001, (now - s.last) / 1000)
    s.pos = s.from + (s.to - s.from) * glide(k); s.vel = (s.pos - was) / dt; s.last = now
    if (k >= 1) { s.pos = s.to; s.vel = 0; s.raf = 0; draw(); return }
    draw(); s.raf = requestAnimationFrame(run)
  }
  const go = (to: number, dur = TURN) => {
    const s = m.current; s.to = to; settle(to)
    if (still()) { cancelAnimationFrame(s.raf); s.raf = 0; s.pos = to; s.vel = 0; draw(); return }
    s.from = s.pos; s.t0 = s.last = performance.now(); s.dur = dur
    if (!s.raf) s.raf = requestAnimationFrame(run)
  }
  const face = (i: number) => go(m.current.to + near(i - m.current.to))

  useLayoutEffect(() => { draw(); const s = m.current; return () => { cancelAnimationFrame(s.raf); s.raf = 0 } }, [])
  // The card loops run only while the drum can be seen.
  useEffect(() => {
    const el = scene.current!, io = new IntersectionObserver(([e]) => { el.classList.toggle('is-seen', e.isIntersecting); setSeen(e.isIntersecting) }, { threshold: .35 })
    const vis = () => setShown(document.visibilityState === 'visible')
    io.observe(el); document.addEventListener('visibilitychange', vis)
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', vis) }
  }, [])
  const hold = dragging || paused || all || !seen || !shown
  const [auto] = useState(() => !still())
  useEffect(() => {
    if (!auto || hold) return
    const t = setTimeout(() => go(m.current.to + 1), DWELL); return () => clearTimeout(t)
  }, [front, hold, auto])

  const down = (e: PointerEvent) => { if (e.button) return; setDragging(true); addEventListener('pointerup', () => setDragging(false), { once: true }); const s = m.current; s.drag = { x: e.clientX, from: s.pos, moved: false, t: e.timeStamp, v: 0 } }
  const move = (e: PointerEvent) => {
    const s = m.current, d = s.drag; if (!d) return
    if (!d.moved) {
      if (Math.abs(e.clientX - d.x) < 8) return
      d.moved = true; scene.current!.setPointerCapture(e.pointerId); cancelAnimationFrame(s.raf); s.raf = 0; d.from = s.pos; d.x = e.clientX; return
    }
    const w = (ring.current!.firstElementChild as HTMLElement).offsetWidth
    const next = d.from - (e.clientX - d.x) / (w * 1.05), dt = Math.max(1, e.timeStamp - d.t)
    d.v = (next - s.pos) / dt * 1000; d.t = e.timeStamp; s.pos = next; s.vel = 0; draw()
  }
  const up = () => {
    setDragging(false)
    const s = m.current, d = s.drag; if (!d) return
    if (!d.moved) { s.drag = null; return }
    go(Math.round(s.pos + Math.max(-1.5, Math.min(1.5, d.v * .2))), TURN * .85)
    setTimeout(() => { s.drag = null }, 0) // the click that ends a drag arrives first
  }
  const click = (e: MouseEvent<HTMLAnchorElement>, i: number) => {
    if (m.current.drag?.moved) { e.preventDefault(); return }
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    if (i === mod(m.current.to)) openProductPage(ORDER[i], e.currentTarget.querySelector('img')); else face(i)
  }
  const keys = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('.pd-tabs, .pd-info')) return
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (d) { e.preventDefault(); go(m.current.to + d) }
  }

  const id = ORDER[front], p = PRODUCTS[id], t = tab(id), specs = specsOf(id), cat = categoryOf(id)!
  const toPage = (e: MouseEvent<HTMLAnchorElement>, hash?: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault(); openProductPage(id, ring.current!.children[front].querySelector('img'))
    if (hash) setTimeout(() => document.getElementById(hash)?.scrollIntoView(), 500)
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${location.origin}${location.pathname}${productHref(id)}`); setCopied(id) } catch { setCopied('') }
    setTimeout(() => setCopied(''), 2200)
  }

  return (
    <div className={`pd ${auto && !hold ? 'is-auto' : ''}`} role="region" aria-roledescription="carousel" aria-label="SAARK products" onKeyDown={keys}
>
      <div className="pd-stage">
        <div className="pd-head">
          <div className="pd-tabs" role="group" aria-label="Product category">
            {SAARK_CATALOG_TABS.map((c) => <button key={c.id} type="button" aria-pressed={c.id === cat} onClick={() => { face(ORDER.findIndex((x) => categoryOf(x) === c.id)) }}>{c.name}</button>)}
          </div>
          <button type="button" className="pd-allbtn" aria-label="View all products" onClick={() => setAll(true)}><Icon name="grid" size={16} /><span>View all products</span></button>
        </div>
        <div ref={scene} className="pd-scene" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <div ref={ring} className="pd-ring">
            {ORDER.map((x, i) => (
              <a key={x} href={productHref(x)} draggable={false} className={`d-card ${dark(x) ? 'is-dark' : ''} ${i === front ? 'is-front' : ''}`} style={{ '--bg': dark(x) ? '#0f1317' : TINT[categoryOf(x)!] } as CSSProperties}
                tabIndex={i === front ? 0 : -1} aria-hidden={i !== front} aria-label={`${PRODUCTS[x].name}. Open product page`} onClick={(e) => click(e, i)}>
                <Face id={x} on={i === front} />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="pd-info">
        <span key={`${front}-${hold}`} className="pd-time" style={{ '--dwell': `${DWELL}ms` } as CSSProperties} aria-hidden="true" />
        <div key={id} className="pd-copy">
          <p className="pd-tag"><span>{t.name}</span><span aria-label={`Product ${front + 1} of ${N}`}>{String(front + 1).padStart(2, '0')} / {N}</span></p>
          <h3>{p.name}</h3>
          <p>{p.text}</p>
        </div>
        <div key={`${id}-s`} className="pd-side">
          <dl className="pd-specs">{specs.rows.slice(0, 3).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {!specs.own && <p className="pd-note">Figures for the {rangeOf(id).title} range. Confirm this model with us.</p>}
        </div>
        <div className="pd-act" data-keep-clear="">
          <button type="button" className="pd-pill is-main" onClick={() => onQuote(cat, p.name)}>Request Quote <Icon name="arrow" size={16} /></button>
          <a className="pd-pill" href={productHref(id)} onClick={(e) => toPage(e, 'specs')}>View product</a>
          <a className="pd-pill is-ghost" href={productHref(id)} onClick={(e) => toPage(e, 'works')}><span className="pd-play"><Play /></span>See how it works</a>
          {p.datasheet && <a className="pd-round" href={p.datasheet} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} datasheet (PDF)`} title="Datasheet (PDF)"><Icon name="file" /></a>}
          <button type="button" className="pd-round" onClick={copy} aria-label="Copy link to this product" title="Copy link"><Link /></button>
          <span className="pd-copied" aria-live="polite">{copied === id ? 'Link copied' : ''}</span>
          <span className="pd-nav">
            <button type="button" className="pd-round" aria-label={paused ? 'Turn the products again' : 'Pause the products'} aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 1.5v9M8.5 1.5v9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>}</button>
            <button type="button" className="pd-round" aria-label="Previous product" onClick={() => go(m.current.to - 1)}><Icon name="left" /></button>
            <button type="button" className="pd-round" aria-label="Next product" onClick={() => go(m.current.to + 1)}><Icon name="right" /></button>
          </span>
        </div>
      </div>
      {all && <AllProducts onClose={() => setAll(false)} />}
    </div>
  )
}
