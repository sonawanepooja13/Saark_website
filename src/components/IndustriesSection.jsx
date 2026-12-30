import React, { useEffect, useRef, useState } from 'react';
import { INDUSTRIES } from '../data/siteData';
import { INDUSTRY_PRODUCTS } from '../data/homeData';
import { PRODUCTS } from '../motion/catalogue';
import { openProductPage, productHref } from '../lib/route';
import { Icon, Lightbox } from './ui';

const open = (id) => (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); openProductPage(id, e.currentTarget.querySelector('img')); };

/** A photograph from each sector's own projects, for the card. */
const SCENE = ['/images/brochure/site-21.webp', '/images/brochure/site-11.webp', '/images/brochure/site-09.webp', '/images/brochure/site-27.webp', '/images/brochure/site-12.webp', '/images/panels/panel-61.webp'];
const maps = (name) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;

/** One card per sector. Hover or focus opens the recommended products and the project; on touch screens they are always open. */
export default function IndustriesSection() {
  const [photos, setPhotos] = useState(null), [shot, setShot] = useState(0);
  const [inView, setInView] = useState(false);
  const grid = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(grid.current);
    return () => io.disconnect();
  }, []);
  return (
    <>
      <section id="industries" className="ind2">
        <div className="wrap">
          <div className="ind2-head">
            <div className="sec-head">
              <p className="eyebrow">Solutions by industry</p>
              <h2>Built for the building you run</h2>
            </div>
            <p className="ind2-sub">From housing societies to hospitals, each sector gets the panels it relies on, proven on a project of ours.</p>
          </div>
          <ul ref={grid} className={`ind2-grid ${inView ? 'is-in' : ''}`}>
            {INDUSTRIES.map((x, i) => (
              <li key={x.title} className="ind2-card" style={{ '--i': i }}>
                <article tabIndex={-1}>
                  <img className="ind2-pic" src={SCENE[i]} alt="" loading="lazy" />
                  <div className="ind2-top"><span className="ind2-tag">{x.tag}</span><span className="ind2-num">{String(i + 1).padStart(2, '0')}</span></div>
                  <div className="ind2-body">
                    <h3>{x.title}</h3>
                    <p className="ind2-desc">{x.desc}</p>
                    <div className="ind2-more">
                      <div>
                        <p className="ind2-h">Recommended</p>
                        <ul className="ind2-rec">{INDUSTRY_PRODUCTS[i].map((id) => (
                          <li key={id}><a href={productHref(id)} onClick={open(id)}><img src={`/motion/stage/${id}.webp`} alt="" loading="lazy" /><span>{PRODUCTS[id].name}</span><Icon name="arrow" size={15} /></a></li>
                        ))}</ul>
                        <div className="ind2-proj">
                          <span><Icon name="pin" size={14} /> <a href={maps(x.project)} target="_blank" rel="noopener noreferrer" aria-label={`${x.project} on Google Maps`}>{x.project}</a></span>
                          <button type="button" onClick={() => { setShot(0); setPhotos(i); }}>View {x.gallery.length} photos</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>
      {photos !== null && <Lightbox items={INDUSTRIES[photos].gallery.map((g) => ({ src: g.src, title: g.caption, note: INDUSTRIES[photos].project }))} index={shot} onIndex={setShot} onClose={() => setPhotos(null)} />}
    </>
  );
}
