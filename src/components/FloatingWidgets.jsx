import React, { useEffect, useRef, useState } from 'react';
import { Icon, PHONE as PHONE_HREF, whatsapp } from './ui';

const PHONE_DISPLAY = '+91 92600 09191';
const WHATSAPP_HREF = whatsapp('Hello Saark Exploration, I would like to enquire about your pump controllers and BMS solutions.');

const QUICK_REPLIES = [
  'DLC Panels',
  'Multi-VFD Panels',
  'BMS Dashboard',
  'Get Quote',
  'Contact Info',
];

const INITIAL_MESSAGES = [
  {
    sender: 'agent',
    text: 'Welcome to Saark Exploration Pvt. Ltd.! I am your virtual assistant. How can I help you with Automatic Pump Controllers, Multi-VFD Panels, or BMS solutions today?',
  },
];

function getAgentReply(input) {
  const q = input.toLowerCase();
  if (q.includes('dlc') || q.includes('dpc')) {
    return 'Our DLC / DPC02 series controls 1 to 4 pumps with 16x2 LCD display, dry-run & phase-reverse protection, Auto/Manual switching, and RS485 Modbus RTU. Prices start from ₹8,500.';
  }
  if (q.includes('vfd') || q.includes('booster')) {
    return 'Saark Multi-VFD panels (2 & 3 pump floor-stand cabinets with Danfoss/Delta drives) maintain constant line pressure while saving energy. Available with full internal MCB/MCCB protection.';
  }
  if (q.includes('bms') || q.includes('dashboard') || q.includes('iot') || q.includes('app')) {
    return 'Our IoT BMS gives you real-time Android, iOS & Web monitoring for water tanks, booster pumps, valves, STP/WTP/RO plants, DG, lifts, HVAC, and fire alarms with instant fault alerts.';
  }
  if (q.includes('water') || q.includes('meter') || q.includes('sensor') || q.includes('uwwm')) {
    return 'Model UWWM-01 is our Ultra Wireless Water Level Meter with a stainless steel submersible sensor, live internet telemetry, and BMS integration.';
  }
  if (q.includes('price') || q.includes('quote') || q.includes('cost') || q.includes('rate')) {
    return 'We provide custom quotes based on pump count, HP rating, and site requirements. Click "Get Quote" below or message us on WhatsApp for a fast estimate!';
  }
  if (q.includes('contact') || q.includes('phone') || q.includes('address') || q.includes('email') || q.includes('call')) {
    return `Head Office: S NO 46, Chaitnya Industrial Estate, Manaji Nagar, Narhe, Pune 411041.\nPhone: ${PHONE_DISPLAY}\nEmail: info@saark.in\nHours: Mon–Sat, 9 AM – 6 PM.`;
  }
  if (q.includes('warranty') || q.includes('support')) {
    return 'All Saark controllers and panels come with up to a 2-year standard warranty and 24/7 technical support from our Pune engineering team.';
  }
  return 'Thanks for reaching out! Our engineers can help with DLC Panels, Multi-VFD Booster Systems, HMI Touch Panels, Fire Pump Panels, and IoT BMS. Tap WhatsApp or Call below for immediate assistance.';
}

/**
 * One control for every way to reach SAARK. It steps aside while anything marked `data-keep-clear`
 * (product stages, their buttons, the enquiry section) is under it.
 */
export default function FloatingWidgets({ onOpenQuote }) {
  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState(false);
  const [away, setAway] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const list = useRef(null);
  const box = useRef(null);

  useEffect(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight; }, [messages, chat]);
  useEffect(() => {
    // The strip of the screen the button occupies: bottom right corner.
    const under = new Set();
    const watch = () => new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? under.add(e.target) : under.delete(e.target))); setAway(under.size > 0); }, { rootMargin: `-${Math.max(0, window.innerHeight - 84)}px 0px 0px -${Math.max(0, document.documentElement.clientWidth - 190)}px` });
    let io = watch();
    const seen = new Set();
    const scan = () => document.querySelectorAll('[data-keep-clear]').forEach((el) => { if (!seen.has(el)) { seen.add(el); io.observe(el); } });
    const redo = () => { io.disconnect(); under.clear(); seen.clear(); io = watch(); scan(); };
    scan();
    const mo = new MutationObserver(() => { for (const el of seen) if (!el.isConnected) { io.unobserve(el); under.delete(el); seen.delete(el); } scan(); setAway(under.size > 0); });
    mo.observe(document.getElementById('root'), { childList: true, subtree: true });
    window.addEventListener('resize', redo);
    return () => { io.disconnect(); mo.disconnect(); window.removeEventListener('resize', redo); };
  }, []);
  useEffect(() => {
    if (!open && !chat) return undefined;
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); setChat(false); } };
    const out = (e) => { if (!box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', out);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', out); };
  }, [open, chat]);

  const send = (text) => {
    const t = text.trim();
    if (!t) return;
    setMessages((m) => [...m, { sender: 'user', text: t }]);
    setInput('');
    setTimeout(() => setMessages((m) => [...m, { sender: 'agent', text: getAgentReply(t) }]), 350);
  };
  const quote = () => { setOpen(false); setChat(false); onOpenQuote(); };

  return (
    <div ref={box} className={`reach ${away && !open && !chat ? 'is-away' : ''}`}>
      {open && (
        <div className="reach-list">
          <a href={PHONE_HREF}><Icon name="phone" /><span>Call us<small>{PHONE_DISPLAY}</small></span></a>
          <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer"><Icon name="chat" /><span>WhatsApp<small>Message our team</small></span></a>
          <button type="button" onClick={quote}><Icon name="mail" /><span>Send an enquiry<small>Get a quotation</small></span></button>
          <button type="button" onClick={() => { setOpen(false); setChat(true); }}><Icon name="file" /><span>Quick answers<small>Automatic replies</small></span></button>
        </div>
      )}
      {chat && (
        <div className="chat" role="dialog" aria-label="Quick answers">
          <div className="chat-head"><p>Saark Support Agent<small>Automatic replies</small></p><button type="button" className="ic" aria-label="Close chat" onClick={() => setChat(false)}><Icon name="close" /></button></div>
          <div ref={list} className="chat-list" aria-live="polite">{messages.map((m, i) => <p key={i} className={m.sender === 'user' ? 'is-me' : ''}>{m.text}</p>)}</div>
          <div className="chat-quick">{QUICK_REPLIES.map((q) => <button key={q} type="button" onClick={() => send(q)}>{q}</button>)}</div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }}><input value={input} onChange={(e) => setInput(e.target.value)} aria-label="Your question" placeholder="Ask about panels, VFD, BMS..." /><button type="submit" className="ic" aria-label="Send message"><Icon name="arrow" /></button></form>
          <div className="chat-foot"><button type="button" onClick={quote}>Get Quote</button><a href={PHONE_HREF}>Call</a><a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
        </div>
      )}
      {!chat && <button type="button" className="reach-btn" aria-label={open ? 'Close contact options' : 'Contact us'} aria-expanded={open} onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'chat'} size={20} />{open ? 'Close' : 'Contact'}</button>}
    </div>
  );
}
