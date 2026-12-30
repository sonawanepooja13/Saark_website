import React from 'react';
import { FAQ } from '../../data/homeData';
import { Icon, PHONE, whatsapp } from '../ui';

export default function Faq() {
  return (
    <section id="faq" className="faq">
      <div className="wrap faq-grid">
        <div className="sec-head">
          <p className="eyebrow">FAQ</p>
          <h2>Questions we are often asked</h2>
          <p>Still unsure? Talk to our engineers.</p>
          <div className="row"><a className="btn" href={PHONE}><Icon name="phone" size={16} /> Call</a><a className="btn" href={whatsapp('Hello Saark Exploration, I have a question about your pump controllers.')} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={16} /> WhatsApp</a></div>
        </div>
        <div className="faq-list">{FAQ.map((f, i) => (
          <details key={f.q} name="faq" open={i === 0 || undefined}><summary>{f.q}<Icon name="plus" /></summary><p>{f.a}</p></details>
        ))}</div>
      </div>
    </section>
  );
}
