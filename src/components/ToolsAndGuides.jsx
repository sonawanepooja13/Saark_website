import React, { useState } from 'react';
import { Icon } from './ui';

const Field = ({ label, unit, ...p }) => <label className="field"><span>{label}</span><span className="field-in"><input type="number" min="0" inputMode="decimal" {...p} onChange={(e) => p.onChange(e.target.value)} /><em>{unit}</em></span></label>;

/** The two calculators, without the section around them. */
export function Calculators() {
  const [flow, setFlow] = useState('250');
  const [head, setHead] = useState('45');
  const [eff, setEff] = useState('65');
  const [l, setL] = useState('4');
  const [w, setW] = useState('3');
  const [d, setD] = useState('2.5');
  const num = (v) => Math.max(0, Number(v) || 0);
  const kw = (1000 * 9.81 * (num(flow) / 60000) * num(head)) / (1000 * Math.min(1, Math.max(0.1, (num(eff) || 65) / 100)));
  const litres = Math.round(num(l) * num(w) * num(d) * 1000);
  return (
    <>
        <div className="tool-grid">
          <form onSubmit={(e) => e.preventDefault()}>
            <h3>Pump HP estimator</h3>
            <div className="tool-in"><Field label="Flow rate" unit="LPM" value={flow} onChange={setFlow} /><Field label="Total head" unit="m" value={head} onChange={setHead} /><Field label="Efficiency" unit="%" max="100" value={eff} onChange={setEff} /></div>
            <p className="tool-out" aria-live="polite"><span>Estimated shaft power</span><output>{(kw * 1.341).toFixed(2)} HP</output><span>{kw.toFixed(2)} kW</span></p>
          </form>
          <form onSubmit={(e) => e.preventDefault()}>
            <h3>Tank capacity calculator</h3>
            <div className="tool-in"><Field label="Length" unit="m" step="0.1" value={l} onChange={setL} /><Field label="Width" unit="m" step="0.1" value={w} onChange={setW} /><Field label="Depth" unit="m" step="0.1" value={d} onChange={setD} /></div>
            <p className="tool-out" aria-live="polite"><span>Storage capacity, UGT or OHT</span><output>{litres.toLocaleString('en-IN')} litres</output><span>{(litres / 1000).toFixed(2)} m³</span></p>
          </form>
        </div>
        <a className="tool-guide" href="#bms"><div><h3>BMS &amp; Pump Automation Guide</h3><p>DLC, Multi-VFD and IoT dashboard overview</p></div><Icon name="arrow" /></a>
    </>
  );
}

export default function ToolsAndGuides() {
  return <section id="tools" className="tool"><div className="wrap"><h2>Engineering tools and guides</h2><Calculators /></div></section>;
}
