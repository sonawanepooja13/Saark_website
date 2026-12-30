import React, { useEffect } from 'react';
import { Icon } from '../ui';

/** The band at the top of a page, with the way back home. */
export default function PageHead({ title, text, doc }) {
  useEffect(() => { const before = document.title; document.title = `${doc ?? title} | Saark Exploration Pvt. Ltd.`; return () => { document.title = before; }; }, [title, doc]);
  return (
    <section className="page-head">
      <div className="wrap">
        <nav aria-label="Breadcrumb"><a href="#top"><Icon name="left" size={16} /> Home</a></nav>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </section>
  );
}
