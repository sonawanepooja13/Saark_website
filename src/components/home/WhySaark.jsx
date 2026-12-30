import React, { useEffect, useRef, useState } from 'react';
import { STATS, WHY_CHOOSE_US, SAARK_APPLICATIONS } from '../../data/siteData';

/** A figure that counts up the first time it is seen. */
function Count({ s, go }) {
  const [v, setV] = useState(s.still ? s.target : 0);
  useEffect(() => {
    if (!go || s.still) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(s.target); return; }
    const t0 = performance.now(); let raf = 0;
    const tick = (t) => { const k = Math.min(1, (t - t0) / 1400); setV(Math.round(s.target * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [go, s]);
  return <>{s.separator ? v.toLocaleString('en-IN') : v}{s.suffix}</>;
}

export default function WhySaark() {
  const box = useRef(null);
  const [go, setGo] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setGo(true); io.disconnect(); } }, { threshold: .3 });
    io.observe(box.current); return () => io.disconnect();
  }, []);
  return (
    <section id="why-choose-us" className="why2" ref={box}>
      <div className="wrap">
        <div className="why2-top">
          <div className="sec-head">
            <p className="eyebrow">Why SAARK</p>
            <h2>Engineered in Pune, trusted on 500+ sites</h2>
            <p>Every controller is built from premium components under strict quality supervision, and backed by our own engineers.</p>
            <a className="btn btn-main" href="#contact">Talk to our engineers</a>
          </div>
          <dl className="why2-stats">{STATS.map((s) => <div key={s.label}><dd><Count s={s} go={go} /></dd><dt>{s.label}</dt></div>)}</dl>
        </div>
        <ul className="why2-list">{WHY_CHOOSE_US.map((w, i) => <li key={w.title}><span>0{i + 1}</span><h3>{w.title}</h3><p>{w.subtitle}</p></li>)}</ul>
        <div className="why2-areas"><h3>Areas of application</h3><ul>{SAARK_APPLICATIONS.map((a) => <li key={a}>{a}</li>)}</ul></div>
      </div>
    </section>
  );
}
