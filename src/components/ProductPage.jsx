import React, { Suspense, lazy, useEffect, useState } from 'react';
import { MODELS, categoryOf, nameOf } from '../motion/products';
import { PRODUCTS, rangeOf, specsOf } from '../motion/catalogue';
import { openProductPage, productHref } from '../lib/route';
import { SAARK_CATALOG_TABS } from '../data/siteData';
import { KEY_FACTS } from '../data/productFacts';
import Stage3D from '../motion/Stage3D';
import Film from '../motion/Film';
import { WORKS } from '../motion/plant/works';
import { Devices } from './BmsShowcase';
import { Icon, Lightbox } from './ui';

const HowItWorks = lazy(() => import('../motion/plant/HowItWorks'));

const INSIDE = {
  '2-pump-single-vfd-panel': [
    ['Panel', '/motion/film/000.webp', 'Designed, built and wired in Pune. This is our 2 Pump Single VFD Panel.'],
    ['Screen', '/motion/film/030.webp', 'The 7-inch HMI shows live pressure and pump status. Below it, each pump has its own manual, off and auto switch.'],
    ['Interior', '/motion/film/062.webp', 'Drive, controller and protection sit on one mounting plate, reproduced from photographs of the finished panel.'],
    ['Controller', '/motion/film/088.webp', 'RS-485 Modbus and IoT ready. Timers for next-pump delay, maximum pump ON and low-pressure shut-off.'],
    ['Drive', '/motion/film/112.webp', 'Motor capacity is customisable from 0.5 HP to 50 HP+. Voltage protection, current protection and a local alarm suite.'],
  ],
};
const go = (id) => (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openProductPage(id, e.currentTarget.querySelector('img')); };
const jump = (to) => (e) => { e.preventDefault(); document.getElementById(to)?.scrollIntoView({ behavior: 'smooth' }); };

export default function ProductPage({ id, onOpenQuote }) {
  const p = PRODUCTS[id];
  const [view, setView] = useState(0);
  const [photo, setPhoto] = useState(-1);
  useEffect(() => {
    const before = document.title;
    document.title = `${p ? p.name : 'Product not found'} | Saark Exploration Pvt. Ltd.`;
    return () => { document.title = before; };
  }, [p]);
  if (!p) return <main className="pp-none wrap"><h1>This product is not in the catalogue.</h1><p>The address may be out of date.</p><a className="btn btn-main" href="#products">See all products</a></main>;

  const cat = categoryOf(id), range = rangeOf(id), tab = SAARK_CATALOG_TABS.find((t) => t.id === cat);
  const list = MODELS[cat].map((m) => m[0]), next = list.length > 1 ? list[(list.indexOf(id) + 1) % list.length] : null;
  const specs = specsOf(id), facts = KEY_FACTS[id] ?? [], inside = INSIDE[id], works = !!WORKS[id];
  const quote = (title = p.name) => onOpenQuote({ model: cat.toUpperCase(), title });

  // Gallery: photographs first, then the 3D model. Software screens and site photos fill their frame.
  const shots = [
    { label: p.kind === 'screen' ? 'Screen' : p.kind === 'site' ? 'On site' : 'Outside', ...p.front, look: p.kind ? p.kind : 'cut' },
    ...(p.open ? [{ label: 'Inside', ...p.open, look: 'cut' }] : []),
    ...(p.gallery ?? []).map((g, i) => ({ label: `Photo ${i + 1}`, ...g, look: p.kind === 'screen' ? 'screen' : 'site' })),
  ];
  const views = [{ label: '3D view', src: `/motion/stage/${id}.webp`, alt: '', look: '3d' }, ...shots];
  const v = views[Math.min(view, views.length - 1)];
  const nav = [['inside', inside || (p.open && (p.kind ?? 'cut') === 'cut') ? 'Inside the panel' : 'In the range'], ['works', works ? 'How it works' : 'In use'], ['specs', 'Specifications'], ...(p.configurations.length ? [['variants', 'Variants']] : []), ['uses', 'Applications']];

  return (
    <main className="pg">
      <section className="pg-top">
        <div className="pg-wrap">
          <nav className="pg-crumbs" aria-label="Breadcrumb"><a href="#products">Products</a><span aria-hidden="true">/</span><a href="#products">{tab?.name ?? range.title}</a><span aria-hidden="true">/</span><span aria-current="page">{p.name}</span></nav>
          <div className="pg-top-grid">
            <div className="pg-gallery">
              <div className={`pg-stage is-${v.look}`}>
                {v.look === '3d'
                  ? <Stage3D id={id} />
                  : <button type="button" className="pg-photo" onClick={() => setPhoto(Math.max(0, view - 1))} aria-label={`Enlarge: ${v.alt}`}><img key={v.src} src={v.src} alt={v.alt} /></button>}
                <span className="pg-tag">{v.label}</span>
              </div>
              <div className="pg-thumbs" role="group" aria-label="Product views">
                {views.map((x, i) => (
                  <button key={x.label + x.src} type="button" className={`is-${x.look}`} aria-pressed={i === view} onClick={() => setView(i)}>
                    <img src={x.src} alt="" loading="lazy" /><span>{x.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="pg-info">
              <p className="pg-eye">{tab?.name ?? range.title}</p>
              <h1>{p.name}</h1>
              <p className="pg-lead">{p.text}</p>
              {facts.length > 0 && <dl className="pg-facts">{facts.map(([n, l]) => <div key={l}><dd>{n}</dd><dt>{l}</dt></div>)}</dl>}
              <div className="pg-cta">
                <button type="button" className="pg-btn is-main" onClick={() => quote()}>Request Quote</button>
                {p.datasheet && <a className="pg-btn" href={p.datasheet} target="_blank" rel="noopener noreferrer"><Icon name="file" size={18} /> Datasheet (PDF)</a>}
              </div>
              <ul className="pg-assure"><li>Up to 2-year warranty</li><li>24/7 technical support</li><li>Designed and built in Pune</li></ul>
              {next && <a className="pg-next" href={productHref(next)} onClick={go(next)}><span><small>Also in this range</small>{nameOf(next)}</span><Icon name="arrow" /></a>}
            </div>
          </div>
        </div>
      </section>

      <nav className="pg-sub" aria-label="On this page">
        <div className="pg-wrap">{nav.map(([to, n]) => <a key={to} href={`#${to}`} onClick={jump(to)}>{n}</a>)}<button type="button" className="pg-btn is-main is-small" onClick={() => quote()}>Request Quote</button></div>
      </nav>

      {/* The film was made from this panel, so it plays on its page. */}
      <div id="inside" className="pg-anchor pg-film"><div className="pg-wrap"><div className="pg-film-box"><Film key={id} id={id} /></div></div></div>

      <div id="works" className="pg-anchor pg-works">
        {works
          ? <Suspense fallback={<div className="works-wait" />}><HowItWorks id={id} /></Suspense>
          : <section className="bms pp-dev"><div className="wrap"><h2>{id === 'iot-monitoring' ? 'From the panel to the dashboard' : 'The software at work'}</h2><Devices source={id === 'iot-monitoring' || id === 'building-management-system'} /></div></section>}
      </div>

      <section id="specs" className="pg-specs pg-anchor">
        <div className="pg-wrap">
          <div className="pg-head">
            <div><p className="pg-eye">Specifications</p><h2>Built to your pumps</h2></div>
            {p.datasheet && <a className="pg-btn" href={p.datasheet} target="_blank" rel="noopener noreferrer">Open the datasheet</a>}
          </div>
          <div className="pg-specs-grid">
            <div>
              <table><caption className="pg-sr">{p.name} specifications</caption><tbody>{specs.rows.map(([k, val]) => <tr key={k}><th scope="row">{k}</th><td>{val}</td></tr>)}</tbody></table>
              {!specs.own && <p className="pg-note">These figures describe the {range.title} range. Please confirm them for this model with us.</p>}
            </div>
            <div className="pg-features"><h3>Key features</h3><ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul></div>
          </div>
        </div>
      </section>

      {p.configurations.length > 0 && (
        <section id="variants" className="pg-variants pg-anchor">
          <div className="pg-wrap">
            <p className="pg-eye">Variants</p><h2>The same panel, built {p.configurations.length === 1 ? 'one more way' : `${p.configurations.length === 3 ? 'three' : p.configurations.length} more ways`}</h2>
            <ul>{p.configurations.map((c) => (
              <li key={c.name}>
                <div className={`pg-card-pic ${c.open ? 'is-pair' : ''}`}>{c.front && <img src={c.front.src} alt={c.front.alt} loading="lazy" />}{c.open && <img src={c.open.src} alt={c.open.alt} loading="lazy" />}</div>
                <h3>{c.name}</h3>
                <button type="button" className="pg-link" onClick={() => quote(c.name)}>Request quote for this variant <Icon name="arrow" size={16} /></button>
              </li>
            ))}</ul>
          </div>
        </section>
      )}

      <section id="uses" className="pg-uses pg-anchor">
        <div className="pg-wrap pg-uses-grid">
          <div><p className="pg-eye">Applications</p><h2>Where it works</h2><ul className="pg-chips">{p.applications.map((a) => <li key={a}>{a}</li>)}</ul></div>
          <div><h2>Related products</h2>
            <ul className="pg-related">{p.related.map((r) => <li key={r}><a href={productHref(r)} onClick={go(r)}><span className={`pg-card-pic is-${PRODUCTS[r].kind ?? 'cut'}`}><img src={PRODUCTS[r].front.src} alt="" loading="lazy" /></span><b>{PRODUCTS[r].name}</b></a></li>)}</ul>
          </div>
        </div>
      </section>
      {photo >= 0 && <Lightbox items={shots.map((x) => ({ src: x.src, title: x.alt }))} index={photo} onIndex={setPhoto} onClose={() => setPhoto(-1)} />}
    </main>
  );
}
