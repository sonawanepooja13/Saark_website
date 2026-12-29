import React from 'react';
import { MapPin, Mail, Phone } from 'lucide-react';
import { QUICK_LINKS, OTHER_LINKS, SOCIAL_LINKS } from '../data/siteData';

export default function Footer() {
  return (
    <footer id="footer" className="relative overflow-hidden text-gray-300 pb-14 md:pb-0" style={{ backgroundColor: '#0c1a2e' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand column */}
          <div>
            <div className="inline-block bg-white rounded-lg px-3 py-2 mb-4">
              <img
                src="/images/saark-logo.png"
                alt="SAARK EXPLORATION Pvt. Ltd."
                className="h-12 w-auto object-contain"
              />
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">
              Industrial Automatic Pump Controllers, Multi-VFD Panels, Water Management Systems,
              and IoT-based Building Management Solutions engineered in Pune.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-nexsel-orange-500 text-white text-xs font-bold flex items-center justify-center uppercase transition-colors"
                >
                  {s.name.slice(0, 2)}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Link */}
          <div>
            <h3 className="text-white font-bold text-base mb-4">Quick Link</h3>
            <ul className="space-y-2.5 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="hover:text-nexsel-orange-400 transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Other Links */}
          <div>
            <h3 className="text-white font-bold text-base mb-4">Other Links</h3>
            <ul className="space-y-2.5 text-sm">
              {OTHER_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="hover:text-nexsel-orange-400 transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-bold text-base mb-4">Contact</h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-nexsel-orange-400 flex-shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white block mb-0.5">Head Office :</strong>
                  S NO 46, Chaitnya Industrial Estate, Manaji Nagar, Narhe, Pune, Maharashtra -
                  411041
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-nexsel-orange-400 flex-shrink-0" />
                <a href="mailto:info@saark.in" className="hover:text-nexsel-orange-400">
                  info@saark.in
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-nexsel-orange-400 flex-shrink-0 mt-1" />
                <div>
                  <span className="text-xs text-gray-400 block">Call Anytime</span>
                  <a href="tel:+919260009191" className="text-white font-semibold hover:text-nexsel-orange-400">
                    +91 92600 09191
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom copyright bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400">
          <p>Copyright © 2026 Saark Exploration Pvt. Ltd. | All Rights Reserved.</p>
          <p>We Develop High End Technology</p>
        </div>
      </div>
    </footer>
  );
}
