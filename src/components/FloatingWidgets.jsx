import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquareText,
  Phone,
  Bot,
  X,
  Send,
  Headphones,
  ArrowRight,
} from 'lucide-react';

const PHONE_DISPLAY = '+91 92600 09191';
const PHONE_HREF = 'tel:+919260009191';
const WHATSAPP_HREF =
  'https://wa.me/919260009191?text=Hello%20Saark%20Exploration%2C%20I%20would%20like%20to%20enquire%20about%20your%20pump%20controllers%20and%20BMS%20solutions.';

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

const WhatsAppIcon = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

export default function FloatingWidgets({ onOpenQuote }) {
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatOpen]);

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { sender: 'user', text: trimmed }]);
    setInput('');
    setTimeout(() => {
      setMessages((prev) => [...prev, { sender: 'agent', text: getAgentReply(trimmed) }]);
    }, 350);
  };

  return (
    <>
      {/* Desktop Right-Edge Floating Dock (exact Nexsel format & colors) */}
      <div className="hidden md:flex fixed right-0 top-1/2 -translate-y-1/2 z-50 flex-col items-end shadow-xl">
        <button
          type="button"
          onClick={onOpenQuote}
          title="Enquire / Message Us"
          aria-label="Enquire / Message Us"
          style={{ backgroundColor: '#f47920' }}
          className="group relative flex items-center justify-center w-12 h-12 hover:w-14 transition-all duration-200 text-white border-0 cursor-pointer rounded-tl-lg"
        >
          <MessageSquareText className="w-5 h-5" />
          <span className="pointer-events-none absolute right-full mr-2 px-2.5 py-1 rounded-md bg-slate-900 text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
            Message / Quote
          </span>
        </button>

        <a
          href={PHONE_HREF}
          title="Call Us"
          aria-label="Call Us"
          style={{ backgroundColor: '#e55a1c' }}
          className="group relative flex items-center justify-center w-12 h-12 hover:w-14 transition-all duration-200 text-white"
        >
          <Phone className="w-5 h-5" />
          <span className="pointer-events-none absolute right-full mr-2 px-2.5 py-1 rounded-md bg-slate-900 text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
            Call {PHONE_DISPLAY}
          </span>
        </a>

        <a
          href={WHATSAPP_HREF}
          target="_blank"
          rel="noopener noreferrer"
          title="WhatsApp"
          aria-label="WhatsApp"
          style={{ backgroundColor: '#25d366' }}
          className="group relative flex items-center justify-center w-12 h-12 hover:w-14 transition-all duration-200 text-white"
        >
          <WhatsAppIcon className="w-5 h-5" />
          <span className="pointer-events-none absolute right-full mr-2 px-2.5 py-1 rounded-md bg-slate-900 text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
            WhatsApp Us
          </span>
        </a>

        <button
          type="button"
          onClick={() => setChatOpen((v) => !v)}
          title="Chat With Agent"
          aria-label="Chat With Agent"
          style={{ backgroundColor: '#00bcd4' }}
          className="group relative flex items-center justify-center w-12 h-12 hover:w-14 transition-all duration-200 text-white border-0 cursor-pointer rounded-bl-lg"
        >
          {chatOpen ? <X className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
          <span className="pointer-events-none absolute right-full mr-2 px-2.5 py-1 rounded-md bg-slate-900 text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
            Saark AI Agent
          </span>
        </button>
      </div>

      {/* Mobile Bottom Fixed Action Bar (exact Nexsel format & colors) */}
      <div className="flex md:hidden fixed bottom-0 left-0 right-0 z-50 shadow-[0_-4px_12px_rgba(0,0,0,0.12)]">
        <button
          type="button"
          onClick={onOpenQuote}
          aria-label="Message / Enquire Now"
          style={{ backgroundColor: '#f47920' }}
          className="flex flex-1 flex-col items-center justify-center h-14 text-white active:opacity-80 border-0 cursor-pointer"
        >
          <MessageSquareText className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">Message</span>
        </button>
        <a
          href={PHONE_HREF}
          aria-label="Call Us"
          style={{ backgroundColor: '#e55a1c' }}
          className="flex flex-1 flex-col items-center justify-center h-14 text-white active:opacity-80"
        >
          <Phone className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">Call</span>
        </a>
        <a
          href={WHATSAPP_HREF}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          style={{ backgroundColor: '#25d366' }}
          className="flex flex-1 flex-col items-center justify-center h-14 text-white active:opacity-80"
        >
          <WhatsAppIcon className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">WhatsApp</span>
        </a>
        <button
          type="button"
          onClick={() => setChatOpen((v) => !v)}
          aria-label="Chat Agent"
          style={{ backgroundColor: '#00bcd4' }}
          className="flex flex-1 flex-col items-center justify-center h-14 text-white active:opacity-80 border-0 cursor-pointer"
        >
          <Bot className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">Agent</span>
        </button>
      </div>

      {/* Interactive Saark Chat Agent Window */}
      {chatOpen && (
        <div className="fixed bottom-16 md:bottom-6 right-3 md:right-16 z-[60] w-[calc(100vw-24px)] max-w-[360px] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[520px] panel-text-enter">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 to-cyan-700 text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-full bg-white/15 flex items-center justify-center">
                <Headphones className="w-5 h-5 text-white" />
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-900" />
              </div>
              <div>
                <p className="text-sm font-bold leading-tight">Saark Support Agent</p>
                <p className="text-[11px] text-cyan-100">Online · Instant Replies</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Close chat"
              className="p-1.5 rounded-lg hover:bg-white/15 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 max-h-[290px]">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line shadow-sm ${
                    m.sender === 'user'
                      ? 'bg-nexsel-orange-500 text-white rounded-br-sm'
                      : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Quick Reply Chips */}
          <div className="px-3 py-2 bg-white border-t border-gray-100 flex flex-wrap gap-1.5">
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="px-2.5 py-1 rounded-full bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 text-[11px] font-semibold transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Quick Escalation Links */}
          <div className="px-3 py-2 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setChatOpen(false);
                onOpenQuote();
              }}
              className="inline-flex items-center gap-1 font-semibold text-nexsel-orange-600 hover:underline"
            >
              Get Quote <ArrowRight className="w-3 h-3" />
            </button>
            <div className="flex items-center gap-3">
              <a href={PHONE_HREF} className="font-semibold text-slate-700 hover:text-nexsel-orange-600">
                Call
              </a>
              <a
                href={WHATSAPP_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-emerald-600 hover:underline"
              >
                WhatsApp
              </a>
            </div>
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-2.5 bg-white border-t border-gray-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about panels, VFD, BMS..."
              className="flex-1 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              style={{ backgroundColor: '#00bcd4' }}
              className="w-9 h-9 rounded-lg text-white flex items-center justify-center hover:opacity-90 transition-opacity flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
