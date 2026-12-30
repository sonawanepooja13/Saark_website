import React, { useState } from 'react';
import { INDUSTRIES } from '../../data/siteData';
import { Icon, Lightbox } from '../ui';

const maps = (name) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;
/** On the homepage: residential, commercial, hospital and fire. The projects page shows all of them. */
const FEATURED = [0, 2, 3, 4];

export default function Projects({ all = false }) {
  const [open, setOpen] = useState(null);
  const list = all ? INDUSTRIES : FEATURED.map((i) => INDUSTRIES[i]);
  const item = open == null ? null : list[open.p];
  return (
    <section id={all ? 'all-projects' : 'projects'} className={`proj ${all ? 'is-all' : ''}`}>
      <div className="wrap">
        {!all && (
          <div className="sec-head proj-head">
            <div><p className="eyebrow">Featured projects</p><h2>Commissioned and running</h2><p>SAARK panels on residential, commercial, healthcare and fire safety sites.</p></div>
            <a className="btn" href="#/projects">View all projects <Icon name="arrow" size={16} /></a>
          </div>
        )}
        <ul className="proj-grid">{list.map((x, p) => (
          <li key={x.project} className="proj-card">
            <button type="button" className="proj-pic" onClick={() => setOpen({ p, i: 0 })} aria-label={`Open ${x.gallery.length} photos of ${x.project}`}>
              <img src={x.gallery[0].src} alt="" loading="lazy" />
              <span className="proj-count"><Icon name="grid" size={14} /> {x.gallery.length} photos</span>
            </button>
            <div className="proj-body">
              <p className="proj-tag">{x.tag}</p>
              <h3>{x.project}</h3>
              <p className="proj-ind">{x.title}</p>
              <p>{x.desc}</p>
              <a className="more" href={maps(x.project)} target="_blank" rel="noopener noreferrer"><Icon name="pin" size={16} /> Google Maps</a>
            </div>
          </li>
        ))}</ul>
      </div>
      {item && <Lightbox items={item.gallery.map((g) => ({ src: g.src, title: g.caption, note: item.project }))} index={open.i} onIndex={(i) => setOpen({ ...open, i })} onClose={() => setOpen(null)} />}
    </section>
  );
}
