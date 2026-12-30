import React, { useState } from 'react';

/** Genuine SAARK BMS pages. Site and staff names are left out. */
const WEB = [
  ['Overview', '/motion/bms/w-home.webp', 'Pumps and tanks of a building on one page, with running state and fault count.'],
  ['Booster pump', '/motion/bms/w-pump.webp', 'Voltage, current and pressure of the pump, with delay and fault reset settings.'],
  ['Tank level', '/motion/bms/w-tank.webp', 'Overhead tank level, sensor connection and valve status in auto or manual.'],
  ['Fire fighting', '/images/brochure/site-31.webp', 'Jockey and main pumps for hydrant and sprinkler lines, with pressure by zone.'],
];
const APP = ['/motion/bms/m-home.webp', '/motion/bms/m-pump.webp', '/motion/bms/m-tank.webp', '/motion/bms/m-fault.webp'];
const SERVICES = ['Tank levels', 'Booster pumps', 'Pressure and voltage', 'Valves', 'Lifts', 'Diesel generators', 'Air conditioning', 'Fire alarms'];

/** A laptop and a phone that change page together. `source` adds the panel the readings come from. */
export function Devices({ source }) {
  const [at, setAt] = useState(0);
  return (
    <div className={`dev ${source ? 'has-source' : ''}`}>
      <div className="dev-scene">
        {source && <div className="dev-source"><img src="/catalogue/fixed-2-front.webp" alt="SAARK panel with a digital pump controller" loading="lazy" /><span>RS-485 Modbus RTU</span></div>}
        <div className="laptop"><div className="laptop-lid"><div className="laptop-screen">{WEB.map(([n, src], i) => <img key={src} src={src} alt={`SAARK BMS web page: ${n}`} loading="lazy" className={i === at ? 'is-on' : ''} aria-hidden={i !== at} />)}</div></div><div className="laptop-base" /></div>
        <div className="phone"><div className="phone-screen">{APP.map((src, i) => <img key={src} src={src} alt={`SAARK mobile application: ${['booster systems', 'pump status', 'tank level', 'fault alert'][i]}`} loading="lazy" className={i === at ? 'is-on' : ''} aria-hidden={i !== at} />)}</div></div>
      </div>
      <div className="dev-tabs" role="group" aria-label="BMS page">{WEB.map(([n], i) => <button key={n} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{n}</button>)}</div>
      <p className="dev-text" aria-live="polite">{WEB[at][2]} <span>Screens from the SAARK BMS, with sample readings.</span></p>
    </div>
  );
}
export default function BmsShowcase({ onOpenQuote }) {
  return (
    <section id="bms" className="bms">
      <div className="wrap bms-grid">
        <div>
          <h2>Building Management System (BMS) Dashboard</h2>
          <p>Monitor pumps, water tank levels, pressure, voltage, valves, lifts, DG, AC, and fire alarms in real time from any desktop or mobile device.</p>
          <ul>{SERVICES.map((s) => <li key={s}>{s}</li>)}</ul>
          <button type="button" className="btn btn-main" onClick={() => onOpenQuote({ model: 'BMS', title: 'BMS Mobile & Web App', note: 'I would like a BMS demo.' })}>Request BMS Demo</button>
        </div>
        <Devices />
      </div>
    </section>
  );
}
