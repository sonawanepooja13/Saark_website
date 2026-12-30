import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, PANELS } from '../data/gallery';
import { Icon, Lightbox } from './ui';

export default function PanelGallery() {
  const [cat, setCat] = useState('All');
  const [at, setAt] = useState(0);
  const [grid, setGrid] = useState(false);
  const [big, setBig] = useState(-1);
  const strip = useRef(null);
  const list = useMemo(() => (cat === 'All' ? PANELS : PANELS.filter((p) => p.category === cat)), [cat]);
  const item = list[at];
  const go = (i) => setAt((i + list.length) % list.length);
  useEffect(() => {
    const el = strip.current;
    const b = el?.querySelector('[aria-current="true"]');
    if (b) el.scrollTo({ left: b.offsetLeft - el.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
  }, [at, cat, grid]);
  return (
    <section id="panel-gallery" className="gal">
      <div className="wrap">
        <div className="gal-head">
          <div><h2>Our Control Panels &amp; Installations</h2><p>{PANELS.length} photographs of finished panels, internal wiring and commissioned sites.</p></div>
          <button type="button" className="btn" aria-expanded={grid} onClick={() => setGrid(!grid)}><Icon name="grid" size={16} /> {grid ? 'Show one at a time' : 'Browse All'}</button>
        </div>
        <div className="tabs" role="group" aria-label="Photo category">
          {CATEGORIES.map((c) => { const n = c === 'All' ? PANELS.length : PANELS.filter((p) => p.category === c).length; return n ? <button key={c} type="button" aria-pressed={c === cat} onClick={() => { setCat(c); setAt(0); }}>{c} <small>{n}</small></button> : null; })}
        </div>
        {grid ? (
          <ul className="gal-grid">{list.map((p, i) => <li key={p.id}><button type="button" aria-label={`Open photo: ${p.title}`} onClick={() => setBig(i)}><img src={p.src} alt="" loading="lazy" /><span>{p.title}</span></button></li>)}</ul>
        ) : (
          <>
            <div className="gal-main" data-keep-clear="">
              <button type="button" className="gal-photo" onClick={() => setBig(at)} aria-label={`Enlarge: ${item.title}`}>
                <img key={item.id} src={item.src} alt={item.title} loading="lazy" /><span className="ic"><Icon name="full" /></span>
              </button>
              <div className="gal-text">
                <p className="gal-count">{at + 1} / {list.length}</p>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                <dl className="spec"><div><dt>Category</dt><dd>{item.category}</dd></div><div><dt>Application</dt><dd>{item.app}</dd></div><div><dt>Build</dt><dd>{item.spec}</dd></div></dl>
                {item.confirm && <p className="small">General description. Ask us for the details of this panel.</p>}
                <div className="row"><button type="button" className="ic" aria-label="Previous photo" onClick={() => go(at - 1)}><Icon name="left" /></button><button type="button" className="ic" aria-label="Next photo" onClick={() => go(at + 1)}><Icon name="right" /></button></div>
              </div>
            </div>
            <div ref={strip} className="gal-strip" data-keep-clear="">{list.map((p, i) => <button key={p.id} type="button" aria-label={p.title} aria-current={i === at} onClick={() => setAt(i)}><img src={p.src} alt="" loading="lazy" /></button>)}</div>
          </>
        )}
      </div>
      {big >= 0 && <Lightbox items={list.map((p) => ({ src: p.src, title: p.title, note: `${p.category}. ${p.app}` }))} index={big} onIndex={(i) => { setBig(i); setAt(i); }} onClose={() => setBig(-1)} />}
    </section>
  );
}
