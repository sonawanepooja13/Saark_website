import React, { useState } from 'react';
import { SOLVE } from '../../data/homeData';
import { PRODUCTS } from '../../motion/catalogue';
import { openProductPage, productHref } from '../../lib/route';
import { Icon } from '../ui';

/** One problem on the front of the card, SAARK's fix on the back. A mouse turns it by hovering; touch and keyboard use the button. */
function Card({ item, n }) {
  const [on, setOn] = useState(false);
  const hover = (v) => (e) => { if (e.pointerType === 'mouse') setOn(v); };
  return (
    <li className={`solve-card ${on ? 'is-on' : ''}`} onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
      <div className="solve-flip">
        <div className="solve-face is-front" inert={on || undefined}>
          <span className="solve-n">0{n}</span>
          <h3>{item.problem}</h3>
          <p>{item.pain}</p>
          <button type="button" className="solve-turn" aria-expanded={on} onClick={() => setOn(true)}>See the fix <Icon name="arrow" size={16} /></button>
        </div>
        <div className="solve-face is-back" inert={!on || undefined}>
          <span className="solve-n">The fix</span>
          <h3>{item.fix}</h3>
          <p>{item.how}</p>
          <div className="solve-foot">
            <a className="more" href={productHref(item.product)} onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); openProductPage(item.product); }}>{PRODUCTS[item.product].name} <Icon name="arrow" size={16} /></a>
            <button type="button" className="ic" aria-label="Back to the problem" onClick={() => setOn(false)}><Icon name="left" /></button>
          </div>
        </div>
      </div>
    </li>
  );
}

export default function Solve() {
  return (
    <section id="solve" className="solve">
      <div className="wrap">
        <div className="sec-head">
          <p className="eyebrow">What we solve</p>
          <h2>Four things go wrong in a pump room. Our panels stop each one.</h2>
        </div>
        <ul className="solve-grid">{SOLVE.map((s, i) => <Card key={s.problem} item={s} n={i + 1} />)}</ul>
      </div>
    </section>
  );
}
