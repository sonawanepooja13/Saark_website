import React, { useEffect, useRef, useState } from 'react';
import { NAV_ITEMS, SAARK_CATALOG_TABS } from '../data/siteData';
import { MODELS } from '../motion/products';
import { productHref } from '../lib/route';
import { Icon, PHONE } from './ui';

/** Every category with its products, each one a link to its own page. */
function Mega({ types, onPick }) {
  return (
    <div className="mega" id="menu-products">
      <div className="wrap mega-grid">
        {SAARK_CATALOG_TABS.map((tab) => (
          <div key={tab.id}>
            <p className="mega-head">{tab.name}</p>
            <ul>
              {MODELS[tab.id].map(([id, name]) => (
                <li key={id}><a href={productHref(id)} onClick={onPick}><img src={`/motion/stage/${id}.webp`} alt="" width="56" height="42" loading="lazy" /><span>{name}</span></a></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="wrap mega-foot">
        {types.map((t) => <a key={t.label} href={t.product ? productHref(t.product) : t.href} title={t.desc} onClick={onPick}>{t.label}</a>)}
        <a href="#products" className="mega-all" onClick={onPick}>Compare all products <Icon name="arrow" size={16} /></a>
      </div>
    </div>
  );
}

export default function Header({ onOpenQuote }) {
  const [open, setOpen] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const [stuck, setStuck] = useState(false);
  const nav = useRef(null);
  const timer = useRef(0);

  useEffect(() => {
    // The bar is part of the page at the top, and lifts off it once the page scrolls.
    const onScroll = () => setStuck(scrollY > 8);
    onScroll(); addEventListener('scroll', onScroll, { passive: true });
    const away = (e) => { if (!nav.current.contains(e.target)) setOpen(null); };
    const key = (e) => {
      if (e.key !== 'Escape') return;
      setDrawer(false);
      setOpen((o) => { if (o) nav.current.querySelector('[aria-expanded="true"]')?.focus(); return null; });
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('focusin', away);
    document.addEventListener('keydown', key);
    return () => {
      removeEventListener('scroll', onScroll);
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('focusin', away);
      document.removeEventListener('keydown', key);
    };
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = drawer ? 'hidden' : '';
    return () => { document.documentElement.style.overflow = ''; };
  }, [drawer]);

  // A mouse opens menus by hovering. Touch and keyboard use the button.
  const hover = (label) => (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(label), label ? 90 : 220); };
  const shut = () => { clearTimeout(timer.current); setOpen(null); setDrawer(false); };
  const external = (href) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

  return (
    <>
      <header ref={nav} className={`head ${stuck ? 'is-stuck' : ''}`}>
        <div className="wrap head-row">
          <a href="#top" className="head-logo"><img src="/images/saark-logo.png" alt="SAARK EXPLORATION Pvt. Ltd." /></a>
          <nav aria-label="Main">
            <ul className="head-nav">
              {NAV_ITEMS.map((item) => (item.children ? (
                <li key={item.label} className={item.mega ? 'is-mega' : ''} onPointerEnter={hover(item.label)} onPointerLeave={hover(null)}>
                  <button type="button" aria-expanded={open === item.label} onClick={() => { clearTimeout(timer.current); setOpen(open === item.label ? null : item.label); }}>{item.label}<Icon name="down" size={14} /></button>
                  {open === item.label && (item.mega
                    ? <Mega types={item.children} onPick={shut} />
                    : <ul className="drop">{item.children.map((c) => <li key={c.label}><a href={c.href} {...external(c.href)} onClick={shut}>{c.label}</a></li>)}</ul>)}
                </li>
              ) : <li key={item.label}><a href={item.href}>{item.label}</a></li>))}
            </ul>
          </nav>
          <div className="head-act">
            <a className="head-phone" href={PHONE}><Icon name="phone" size={16} /><span>+91 92600 09191</span></a>
            <button type="button" className="head-quote" onClick={onOpenQuote}>Get Quote</button>
          </div>
          <button type="button" className="ic head-menu" aria-label={drawer ? 'Close menu' : 'Open menu'} aria-expanded={drawer} onClick={() => setDrawer(!drawer)}><Icon name={drawer ? 'close' : 'menu'} size={24} /></button>
        </div>
        {drawer && (
          <div className="drawer">
            {NAV_ITEMS.map((item) => {
              if (!item.children) return <a key={item.label} className="drawer-a" href={item.href} onClick={shut}>{item.label}</a>;
              if (!item.mega) return <details key={item.label} name="menu"><summary>{item.label}<Icon name="down" /></summary>{item.children.map((c) => <a key={c.label} href={c.href} {...external(c.href)} onClick={shut}>{c.label}</a>)}</details>;
              return (
                <details key={item.label} name="menu"><summary>{item.label}<Icon name="down" /></summary>
                  <a href="#products" onClick={shut}><strong>All products</strong></a>
                  {SAARK_CATALOG_TABS.map((tab) => <div key={tab.id} className="drawer-cat"><p>{tab.name}</p>{MODELS[tab.id].map(([id, name]) => <a key={id} href={productHref(id)} onClick={shut}>{name}</a>)}</div>)}
                </details>
              );
            })}
            <p className="drawer-foot"><a href={PHONE}>+91 92600 09191</a><a href="mailto:info@saark.in">info@saark.in</a></p>
          </div>
        )}
      </header>
    </>
  );
}
