import React, { useEffect, useRef, useState } from 'react';
import { SAARK_CATALOG_TABS, SAARK_CATALOG_DATA } from '../data/siteData';
import ProductDrum from '../motion/ProductDrum';
import Finder from '../motion/Finder';
import { Icon, whatsapp } from './ui';

/** Every catalogue configuration, by category. */
function AllModels({ onClose, onQuote }) {
  const box = useRef(null);
  useEffect(() => { const d = box.current; d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={box} className="sheet" aria-label="All models and configurations" onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === box.current) onClose(); }}>
      <div className="sheet-in">
        <div className="sheet-head"><h2>All models and configurations</h2><button type="button" className="ic" aria-label="Close" onClick={onClose}><Icon name="close" /></button></div>
        {SAARK_CATALOG_TABS.map((t) => (
          <section key={t.id}><h3>{SAARK_CATALOG_DATA[t.id].title}</h3>
            <table><tbody>{SAARK_CATALOG_DATA[t.id].models.map((m) => <tr key={m.name}><th scope="row">{m.name}</th><td>{m.capacity}</td><td><button type="button" className="link" onClick={() => onQuote(m.name)}>{m.price}</button></td></tr>)}</tbody></table>
          </section>
        ))}
        <a className="btn btn-main" target="_blank" rel="noopener noreferrer" href={whatsapp('Hello Saark Exploration, please share a formal quotation for your control panels.')}>Ask for a formal quotation on WhatsApp</a>
      </div>
    </dialog>
  );
}

export default function ShopCarousel({ onOpenQuote }) {
  const [cat, setCat] = useState(SAARK_CATALOG_TABS[0].id);
  const [all, setAll] = useState(false);
  const [mode, setMode] = useState('browse');
  const range = SAARK_CATALOG_DATA[cat];
  const quote = (c, title) => { setAll(false); onOpenQuote({ model: c.toUpperCase(), title }); };

  return (
    <section id="shop" className="shop">
      <span id="products" className="anchor" />
      <div className="wrap shop-head">
        <div><p className="eyebrow">Products</p><h2>Smart Control Solutions</h2>
        <p>Control panels, drives, fire safety systems and IoT water management for modern buildings and plants.</p></div>
        <div className="seg" role="group" aria-label="How to find a product">
          <button type="button" aria-pressed={mode === 'browse'} onClick={() => setMode('browse')}>Browse all</button>
          <button type="button" aria-pressed={mode === 'choose'} onClick={() => setMode('choose')}>Help me choose</button>
        </div>
      </div>
      {mode === 'choose' ? <Finder onOpenQuote={onOpenQuote} /> : <>
      <div className="wrap"><ProductDrum onCat={setCat} onQuote={quote} /></div>
      <div className="wrap shop-foot">
        <div><h3>{range.title}</h3><p>{range.tagline}</p></div>
        <ul>{range.features.map((f) => <li key={f}>{f}</li>)}</ul>
        <button type="button" className="btn" onClick={() => setAll(true)}>View All Models &amp; Configurations</button>
      </div></>}
      {all && <AllModels onClose={() => setAll(false)} onQuote={(title) => quote(cat, title)} />}
    </section>
  );
}
