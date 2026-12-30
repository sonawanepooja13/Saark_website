import React, { useEffect, useRef, useState } from 'react';
import { GOOGLE, REVIEWS } from '../../data/reviews';
import { Icon } from '../ui';

const Stars = ({ n, size = 16 }) => (
  <span className="rv-stars" role="img" aria-label={`${n} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, i) => <svg key={i} width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" className={i < Math.round(n) ? 'is-on' : ''}><path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z" /></svg>)}
  </span>
);
const initials = (name) => name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const TINTS = ['#f58220', '#176c9a', '#0b2035', '#2e7d5b'];

/** Google reviews, word for word, as cards that float gently. Long reviews open in place. */
export default function Reviews() {
  const [open, setOpen] = useState(-1);
  const [inView, setInView] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  return (
    <section id="reviews" className="rv" aria-labelledby="rv-title">
      <div className="wrap">
        <div className="rv-head-row">
          <div>
            <p className="eyebrow">Client reviews</p>
            <h2 id="rv-title">What our clients say</h2>
          </div>
          <div className="rv-side">
          <div className="rv-score">
            <b>{GOOGLE.rating.toFixed(1)}</b>
            <div><Stars n={GOOGLE.rating} size={22} /><span>Average of {GOOGLE.count} reviews on Google</span></div>
          </div>
          <a className="rv-link" href={GOOGLE.url} target="_blank" rel="noopener noreferrer">Read all reviews on Google <Icon name="arrow" size={16} /></a>
          </div>
        </div>
        <ul ref={box} className={`rv-cards ${inView ? 'is-in' : ''}`}>
          {REVIEWS.map((r, i) => {
            const long = r.text.length > 220;
            return (
              <li key={r.name} className={`rv-card ${long ? 'is-long' : ''} ${open === i ? 'is-open' : ''}`} style={{ '--i': i }}>
                <figure>
                  <Stars n={r.stars} />
                  <blockquote><p>{r.text}</p></blockquote>
                  {long && <button type="button" className="rv-more" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{open === i ? 'Show less' : 'Read more'}</button>}
                  <figcaption><span className="rv-av" style={{ background: TINTS[i % TINTS.length] }} aria-hidden="true">{initials(r.name)}</span><span><b>{r.name}</b><small>Google review</small></span></figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
