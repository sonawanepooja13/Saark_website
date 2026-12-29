import React from 'react';
import { Phone, Mail } from 'lucide-react';

export default function CtaBanner({ onOpenQuote }) {
  return (
    <section
      id="contact"
      className="py-16 lg:py-20 bg-gradient-to-br from-slate-900 via-slate-800 to-nexsel-green-900 text-white"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold">
          Ready to Automate with Saark Exploration?
        </h2>
        <p className="mt-4 text-base sm:text-lg text-gray-200 max-w-2xl mx-auto leading-relaxed">
          Have questions about our BMS solutions, automatic pump controllers, or need a custom
          panel quote? Our team is here to help.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onOpenQuote}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-nexsel-orange-500 hover:bg-nexsel-orange-600 text-white font-semibold shadow-lg transition-colors"
          >
            <Mail className="w-4 h-4" />
            Contact Us
          </button>
          <a
            href="tel:+919260009191"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/30 text-white font-semibold transition-colors"
          >
            <Phone className="w-4 h-4" />
            Call Now
          </a>
        </div>
      </div>
    </section>
  );
}
