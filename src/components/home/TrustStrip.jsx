import React from 'react';
import { INDUSTRIES } from '../../data/siteData';

/** Sites that run on SAARK panels, from the projects in siteData. Client logos can replace the names once approved. */
export default function TrustStrip() {
  const names = INDUSTRIES.map((i) => [i.project, i.tag]);
  const row = (hide) => <ul aria-hidden={hide || undefined}>{names.map(([n, t]) => <li key={n}><b>{n}</b><span>{t}</span></li>)}</ul>;
  return (
    <section className="trust" aria-label="Sites running on SAARK panels">
      <div className="wrap trust-in">
        <p>Running on sites across Pune and Mumbai</p>
        <div className="trust-track"><div className="trust-move">{row(false)}{row(true)}</div></div>
      </div>
    </section>
  );
}
