import React from 'react';
import { QUICK_LINKS, OTHER_LINKS, SOCIAL_LINKS, PORTAL_LINKS } from '../data/siteData';
import { Social, PHONE } from './ui';

const Links = ({ title, items }) => <div><h3>{title}</h3><ul>{items.map((l) => <li key={l.label}><a href={l.href} {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{l.label}</a></li>)}</ul></div>;
export default function Footer() {
  return (
    <footer id="footer" className="foot">
      <div className="wrap foot-grid">
        <div className="foot-brand">
          <img src="/images/saark-logo.png" alt="SAARK EXPLORATION Pvt. Ltd." loading="lazy" />
          <p>Industrial Automatic Pump Controllers, Multi-VFD Panels, Water Management Systems, and IoT-based Building Management Solutions engineered in Pune.</p>
          <div className="foot-social">{SOCIAL_LINKS.map((s) => <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}><Social name={s.name} /></a>)}</div>
        </div>
        <Links title="Quick Links" items={QUICK_LINKS} />
        <Links title="Other Links" items={OTHER_LINKS} />
        <Links title="Login" items={PORTAL_LINKS} />
        <address><h3>Head Office</h3><p>S NO 46, Chaitnya Industrial Estate, Manaji Nagar, Narhe, Pune, Maharashtra - 411041</p><p><a href={PHONE}>+91 92600 09191</a><br /><a href="mailto:info@saark.in">info@saark.in</a></p></address>
      </div>
      <div className="wrap foot-end"><p>Copyright © 2026 Saark Exploration Pvt. Ltd. | All Rights Reserved.</p><p>We Develop High End Technology</p></div>
    </footer>
  );
}
