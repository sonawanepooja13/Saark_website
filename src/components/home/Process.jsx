import React from 'react';
import { PROCESS } from '../../data/homeData';

export default function Process() {
  return (
    <section id="process" className="proc">
      <div className="wrap">
        <div className="sec-head">
          <p className="eyebrow">How we work</p>
          <h2>From the first call to a running pump room</h2>
        </div>
        <ol className="proc-list">{PROCESS.map((s, i) => (
          <li key={s.title} style={{ '--n': i }}>
            <span className="proc-dot">{i + 1}</span>
            <img src={s.image} alt={s.alt} loading="lazy" />
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}</ol>
      </div>
    </section>
  );
}
