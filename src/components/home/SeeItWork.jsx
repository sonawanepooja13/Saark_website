import React, { useState } from 'react';
import Working from '../Working';
import PanelRace from '../../motion/PanelRace';

/** A day of water use on two pump sets side by side, and the plant animations, behind one switch. */
export default function SeeItWork() {
  const [view, setView] = useState('race');
  return (
    <section id="see" className="see">
      <div className="wrap see-head">
        <div className="sec-head">
          <p className="eyebrow">See it work</p>
          <h2>Same building. Same water use. Two panels.</h2>
          <p>Watch a fixed speed panel and a SAARK VFD panel run through the same day: the pressure each one holds, and the power each one draws.</p>
        </div>
        <div className="seg see-seg" role="group" aria-label="Demonstration">
          <button type="button" aria-pressed={view === 'race'} onClick={() => setView('race')}>Side by side</button>
          <button type="button" aria-pressed={view === 'how'} onClick={() => setView('how')}>How each panel works</button>
        </div>
      </div>
      {view === 'race' ? <PanelRace /> : <Working embedded />}
    </section>
  );
}
