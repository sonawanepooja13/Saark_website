import React from 'react';
import { SAARK_JOURNEY } from '../data/siteData';

const PILLARS = [
  ['Vision', 'Measure and manage every drop of water. Saving energy consumption with the best intelligent system.'],
  ['Mission', 'Using advanced intelligence to develop high-value products and the most satisfying ownership experience in the world.'],
  ['Technology', 'We develop high end technology in the water management system.'],
];
export default function AboutSection() {
  return (
    <section id="about" className="about">
        <div className="wrap about-top">
          <figure><img src="/images/brochure/site-23.webp" alt="SAARK pump performance test bed with its flow header" loading="lazy" width="1200" height="900" /><figcaption>Our pump performance test bed</figcaption></figure>
          <div>
            <h2>About Our Company</h2>
            <p className="lead">Founded in 2018, SAARK is a leading manufacturer of Industrial Automatic Pump Controllers and Water Management Systems. We engineer intelligent automation solutions dedicated to saving every drop of water and optimizing energy efficiency.</p>
            <p>Built with premium raw materials and the latest automation technology, every product is manufactured under strict quality supervision in adherence to industrial norms. Our commitment to timely delivery, consistent quality, and cost-effective engineering has positioned us among trusted leaders in the sector.</p>
            <p>With more than 9 years of hands-on experience in intelligent pump controllers and motor starters, we serve residential, commercial, healthcare, and industrial facilities across India.</p>
          </div>
        </div>
        <div className="wrap about-pillars">{PILLARS.map(([t, x]) => <div key={t}><h3>{t}</h3><p>{x}</p></div>)}</div>
        <div className="wrap journey"><h3>Our Journey</h3><ol>{SAARK_JOURNEY.map((s, i) => <li key={s.year} style={{ '--n': i }}><b>{s.year}</b><span>{s.event}</span></li>)}</ol></div>
      </section>
  );
}
