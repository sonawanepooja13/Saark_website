import React from 'react';
import { Icon, PHONE, whatsapp } from './ui';

export default function CtaBanner({ onOpenQuote }) {
  return (
    <section id="contact" className="cta" data-keep-clear="">
      <img src="/images/brochure/site-27.webp" alt="" loading="lazy" />
      <div className="wrap">
        <h2>Ready to Automate with Saark Exploration?</h2>
        <p>Have questions about our BMS solutions, automatic pump controllers, or need a custom panel quote? Our team is here to help.</p>
        <div className="row"><button type="button" className="btn btn-main" onClick={onOpenQuote}>Contact Us</button><a className="btn" href={PHONE}><Icon name="phone" size={16} /> Call Now</a><a className="btn" href={whatsapp('Hello Saark Exploration, I would like to enquire about your pump controllers and BMS solutions.')} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={16} /> WhatsApp</a></div>
      </div>
    </section>
  );
}
