import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CERTIFICATES } from '../data/siteData';

export default function CertificatesSection() {
  const [active, setActive] = useState(0);

  const prev = () => setActive((c) => (c > 0 ? c - 1 : CERTIFICATES.length - 1));
  const next = () => setActive((c) => (c + 1) % CERTIFICATES.length);

  return (
    <section className="relative py-16 lg:py-24 overflow-hidden">
      <img
        src="/images/saark/scene-pump-room.jpg"
        alt="Industrial pump room background"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-nexsel-green-950/75" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Certificates</h2>
        </div>

        <div className="hidden md:grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {CERTIFICATES.map((cert, idx) => (
            <div
              key={cert.title}
              onClick={() => setActive(idx)}
              className={`cursor-pointer bg-white rounded-2xl p-4 shadow-xl transition-all duration-300 ${
                active === idx ? 'ring-4 ring-nexsel-orange-500 scale-[1.03]' : 'hover:scale-[1.02]'
              }`}
            >
              <img
                src={cert.image}
                alt={cert.title}
                className="w-full h-64 object-contain rounded-lg"
              />
              <p className="mt-3 text-center text-sm font-semibold text-gray-800">{cert.title}</p>
            </div>
          ))}
        </div>

        {/* Mobile carousel */}
        <div className="md:hidden max-w-sm mx-auto">
          <div className="bg-white rounded-2xl p-4 shadow-xl">
            <img
              src={CERTIFICATES[active].image}
              alt={CERTIFICATES[active].title}
              className="w-full h-64 object-contain rounded-lg"
            />
            <p className="mt-3 text-center text-sm font-semibold text-gray-800">
              {CERTIFICATES[active].title}
            </p>
          </div>
          <div className="mt-5 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous certificate"
              className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex gap-2">
              {CERTIFICATES.map((c, idx) => (
                <button
                  key={c.title}
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-label={c.title}
                  className={`h-2 rounded-full transition-all ${
                    idx === active ? 'w-6 bg-white' : 'w-2 bg-white/40'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={next}
              aria-label="Next certificate"
              className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
