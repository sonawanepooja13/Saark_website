import React, { Suspense, lazy, useRef, useState } from 'react';
import { useSeen } from '../motion/studio/core';

const HowItWorks = lazy(() => import('../motion/plant/HowItWorks'));
const PLANTS = [
  ['2-pump-single-vfd-panel', 'Single VFD'], ['3-pump-multi-vfd-panel', 'Multi-VFD'], ['hvac-4-pump-panel', 'HVAC'], ['booster-pump-panels', 'Booster set'], ['fixed-speed-panels', 'Fixed speed'],
  ['stp-control-panel', 'Sewage (STP)'], ['wtp-control-panel', 'Water (WTP)'], ['ro-iot-panel', 'RO'], ['fire-fighting-panel', 'Fire'], ['ultrasonic-level-controller', 'Ultrasonic'], ['hydrostatic-level-controller', 'Hydrostatic'],
];
/** The plant behind each panel, in motion. Only the chosen one is loaded. */
export default function Working({ embedded = false }) {
  const [id, setId] = useState(PLANTS[0][0]);
  const box = useRef(null);
  const near = useSeen(box, '500px 0px');
  const seen = useRef(false);
  if (near) seen.current = true;
  return (
    <section id="how" ref={box} className="how" aria-label="Working principles">
      <div className="wrap how-head">{!embedded && <h2>See the plant at work</h2>}
        <div className="tabs" role="group" aria-label="Type of plant">{PLANTS.map(([p, n]) => <button key={p} type="button" aria-pressed={p === id} onClick={() => setId(p)}>{n}</button>)}</div>
      </div>
      {seen.current ? <Suspense fallback={<div className="works-wait" />}><HowItWorks key={id} id={id} /></Suspense> : <div className="works-wait" />}
    </section>
  );
}
