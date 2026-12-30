import React, { useEffect, useState } from 'react';
import { Calculators } from '../ToolsAndGuides';
import { Articles } from '../BlogsSection';
import { PRODUCTS } from '../../motion/catalogue';
import { Icon } from '../ui';

const TABS = [['tools', 'Calculators'], ['datasheets', 'Datasheets'], ['articles', 'Articles']];
// STP and WTP panels share one datasheet, so it is listed once.
const SHEETS = Object.values(PRODUCTS).filter((p, i, all) => p.datasheet && all.findIndex((q) => q.datasheet === p.datasheet) === i)
  .map((p) => (p.id === 'stp-control-panel' ? { ...p, name: 'STP / WTP Control Panel' } : p));

/** Calculators, datasheets and articles. #tools, #datasheets and #articles open their tab. */
export default function Resources() {
  const [tab, setTab] = useState('tools');
  useEffect(() => {
    const pick = () => { const h = location.hash.slice(1); if (TABS.some((t) => t[0] === h)) setTab(h); };
    pick(); addEventListener('hashchange', pick); return () => removeEventListener('hashchange', pick);
  }, []);
  return (
    <section id="resources" className="res tool">
      {TABS.map(([id]) => <span key={id} id={id} className="anchor" />)}
      <div className="wrap">
        <div className="sec-head res-head">
          <div><p className="eyebrow">Resources</p><h2>Tools and documents for engineers</h2></div>
          <div className="seg" role="tablist" aria-label="Resources">{TABS.map(([id, n]) => <button key={id} type="button" role="tab" aria-selected={tab === id} aria-pressed={tab === id} onClick={() => setTab(id)}>{n}</button>)}</div>
        </div>
        <div key={tab} className="res-body" role="tabpanel">
          {tab === 'tools' && <Calculators />}
          {tab === 'datasheets' && (
            <ul className="res-sheets">{SHEETS.map((p) => (
              <li key={p.id}><a href={p.datasheet} target="_blank" rel="noopener noreferrer">
                <img src={`/motion/stage/${p.id}.webp`} alt="" loading="lazy" />
                <span><b>{p.name}</b><small>Datasheet, PDF</small></span><Icon name="file" />
              </a></li>
            ))}</ul>
          )}
          {tab === 'articles' && <Articles />}
        </div>
      </div>
    </section>
  );
}
