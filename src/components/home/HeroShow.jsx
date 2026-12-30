import React, { useEffect, useRef, useState } from 'react';
import { PRODUCTS } from '../../motion/catalogue';
import { openProductPage, productHref } from '../../lib/route';
import { Icon } from '../ui';

/**
 * The homepage hero. One product at a time comes forward, opens its door to show the wiring while its key specs light up,
 * closes and leaves, and a random one that has not been shown yet takes its place. Photos and specs come from catalogue.ts.
 */
const SHOW = [
  { id: '2-pump-single-vfd-panel', short: 'Single VFD', ghost: 'VFD—2', cat: 'Single VFD', specs: ['7-inch HMI touch screen', 'Up to 4 pumps, duty + standby', '0.5 HP to 50 HP+'] },
  { id: '2-pump-multi-vfd-panel', short: 'Multi VFD', ghost: 'MVFD', cat: 'Multi-VFD', specs: ['Pumps run together, each on its own drive', 'Up to 6 pumps', 'Live monitoring on a 7-inch HMI'] },
  { id: 'hvac-4-pump-panel', short: 'HVAC', ghost: 'HVAC—4', cat: 'HVAC', specs: ['Chilled water and condenser pumps', '1 HP to 75 HP+', 'Onboard data logging'] },
  { id: 'fixed-speed-panels', short: 'Fixed speed', ghost: 'DPC—2', cat: 'Fixed speed', specs: ['Digital pump controller, 16x2 LCD', 'One-button setting save', 'RS-485 Modbus, IoT ready'] },
  { id: 'fire-fighting-panel', short: 'Fire', ghost: 'FIRE', cat: 'Fire fighting', specs: ['Electric and diesel fire pumps', 'Pressure-switch auto-start', 'Diesel engine auto-crank relay'] },
  { id: 'stp-control-panel', short: 'STP / WTP', ghost: 'STP', cat: 'Treatment', name: 'STP / WTP Control Panel', specs: ['Fully automatic plant operation', 'Up to 4 pumps, duty + standby', 'HMI data logging'] },
  { id: 'ro-iot-panel', short: 'RO IoT', ghost: 'RO—IOT', cat: 'Treatment', specs: ['Raw water and high-pressure pumps', 'IP54 industrial enclosure', 'Mobile and web IoT'] },
  { id: 'outdoor-panels', short: 'Outdoor', ghost: 'OUT—2', cat: 'Fixed speed', specs: ['Hooded outdoor enclosure', 'Controls behind a glazed door', 'Two-pump fixed speed'] },
].map((s) => ({ ...s, name: s.name ?? PRODUCTS[s.id].name, front: PRODUCTS[s.id].front.src, open: PRODUCTS[s.id].open.src }));

/** Milliseconds a product stays on stage, from entering to leaving. */
const TURN = 6500;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The big faint word fits the stage whatever its length. */
const ghostSize = (g) => `min(${Math.floor(31 / [...g].reduce((w, c) => w + (c === '—' ? 1 : 0.66), 0))}vw, ${Math.min(220, Math.floor(430 / [...g].reduce((w, c) => w + (c === '—' ? 1 : 0.66), 0)))}px)`;

export default function HeroShow({ onOpenQuote }) {
  const [at, setAt] = useState(0), [phase, setPhase] = useState('shut'), [cycle, setCycle] = useState(0);
  const [playing, setPlaying] = useState(() => !still()), [seen, setSeen] = useState(true);
  const box = useRef(null), timers = useRef([]), bag = useRef([]), atRef = useRef(0);

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const later = (ms, f) => timers.current.push(setTimeout(f, ms));
  /** A random product not yet shown in this round, never the one on stage. */
  const next = (cur) => {
    if (!bag.current.length) bag.current = SHOW.map((_, i) => i).filter((i) => i !== cur).sort(() => Math.random() - 0.5);
    return bag.current.shift();
  };
  const run = useRef(null);
  run.current = (i) => {
    clear(); atRef.current = i; setAt(i); setPhase('enter'); setCycle((c) => c + 1);
    later(60, () => setPhase('shut'));
    later(TURN * 0.25, () => setPhase('open'));
    later(TURN * 0.72, () => setPhase('shut'));
    later(TURN * 0.9, () => setPhase('out'));
    later(TURN, () => run.current(next(i)));
    // The next product's photographs are fetched while this one is shown.
    const n = bag.current[0]; if (n != null) [SHOW[n].front, SHOW[n].open].forEach((src) => { new Image().src = src; });
  };

  // Plays only while the hero can be seen and the tab is open; Reduce Motion stops it.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 });
    io.observe(box.current);
    const vis = () => setSeen(document.visibilityState === 'visible' && box.current.getBoundingClientRect().bottom > 0);
    const mq = matchMedia('(prefers-reduced-motion: reduce)'), rm = () => { if (mq.matches) setPlaying(false); };
    document.addEventListener('visibilitychange', vis); mq.addEventListener('change', rm);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', vis); mq.removeEventListener('change', rm); clear(); };
  }, []);
  useEffect(() => {
    if (playing && seen) run.current(atRef.current);
    else { clear(); setPhase((p) => (p === 'open' ? 'open' : 'shut')); }
  }, [playing, seen]);

  const p = SHOW[at], open = phase === 'open';
  const pick = (i) => { if (playing) run.current(i); else { clear(); atRef.current = i; setAt(i); setPhase('shut'); } };
  const toggleOpen = () => { clear(); setPlaying(false); setPhase(open ? 'shut' : 'open'); };
  const toPage = (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openProductPage(p.id, box.current.querySelector('.hs-prod')); };

  return (
    <section ref={box} id="top" className="hs" aria-label="SAARK pump control panels">
      <div className="wrap hs-grid">
        <div className="hs-copy">
          <p className="hs-eye">Pump automation · Made in Pune</p>
          <h1 className="hs-quote">
            <span className="hs-q"><span>Every building has a system behind it.</span></span>
            <span className="hs-q hs-q2"><span><span className="hs-nw">SAARK brings it</span> <em>to life.<svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 9.5C42 4 88 3.2 128 5.6c25 1.5 47 3.4 69 1.4" /></svg></em></span></span>
          </h1>
          <p className="hs-lead">Steady pressure, every pump in view. Control panels and IoT BMS, designed and built by SAARK.</p>
          <div className="hs-cta">
            <button type="button" className="hs-btn is-main" onClick={onOpenQuote}>Get Quote</button>
            <a className="hs-btn" href="#products">Explore products <Icon name="arrow" size={16} /></a>
          </div>
          <dl className="hs-proof"><div><dt>Installations</dt><dd>500+</dd></div><div><dt>Warranty</dt><dd>2 yr</dd></div><div><dt>Support</dt><dd>24/7</dd></div></dl>
        </div>

        <div className="hs-stage" data-phase={phase} aria-hidden="true">
          <p className="hs-ghost" style={{ fontSize: ghostSize(p.ghost) }}>{p.ghost}</p>
          <div className="hs-prod">
            <img className="is-front" src={p.front} alt="" />
            <img className="is-open" src={p.open} alt="" />
          </div>
          <span className="hs-floor" />
        </div>

        <div className="hs-specs" data-phase={phase} aria-live={playing ? 'off' : 'polite'}>
          <p className="hs-cat"><span>{p.cat}</span><span>{String(at + 1).padStart(2, '0')} / {String(SHOW.length).padStart(2, '0')}</span></p>
          <h2>{p.name}</h2>
          <ul>{p.specs.map((s, i) => <li key={s} style={{ '--i': i }}><span aria-hidden="true" />{s}</li>)}</ul>
          <p className="hs-alt">{open ? `${p.name}, door open, showing its wiring.` : `${p.name}, door closed.`}</p>
          <div className="hs-act">
            <button type="button" className={`hs-btn is-small ${open ? 'is-on' : ''}`} aria-pressed={open} onClick={toggleOpen}>{open ? 'Close the door' : 'See inside'}</button>
            <a className="hs-more" href={productHref(p.id)} onClick={toPage}>View product <Icon name="arrow" size={16} /></a>
          </div>
        </div>
      </div>

      <div className="wrap hs-foot">
        <div className="hs-bar">{playing && seen && <span key={cycle} style={{ animationDuration: `${TURN}ms` }} />}</div>
        <div className="hs-picks">
          <button type="button" className="hs-play" aria-label={playing ? 'Pause the product show' : 'Play the product show'} onClick={() => setPlaying(!playing)}>
            {playing
              ? <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 2h3v10H3zM8 2h3v10H8z" fill="currentColor" /></svg>
              : <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3.5 2v10L12 7z" fill="currentColor" /></svg>}
          </button>
          <div role="group" aria-label="Products">{SHOW.map((s, i) => <button key={s.id} type="button" aria-current={i === at} onClick={() => pick(i)}>{s.short}</button>)}</div>
        </div>
      </div>
    </section>
  );
}
