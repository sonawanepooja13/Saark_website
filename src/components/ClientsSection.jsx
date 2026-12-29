import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CLIENTS } from '../data/siteData';

export default function ClientsSection() {
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(5);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const update = () => {
      if (window.innerWidth < 640) setPerPage(2);
      else if (window.innerWidth < 1024) setPerPage(3);
      else setPerPage(5);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const totalPages = Math.ceil(CLIENTS.length / perPage);
  const safePage = page % totalPages;

  useEffect(() => {
    if (paused) return undefined;
    const id = setInterval(() => {
      setPage((p) => (p + 1) % totalPages);
    }, 3000);
    return () => clearInterval(id);
  }, [paused, totalPages]);

  const visible = CLIENTS.slice(safePage * perPage, safePage * perPage + perPage);

  return (
    <section
      className="py-16 lg:py-20 bg-nexsel-green-600"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Our Clients</h2>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
            aria-label="Previous clients"
            className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/35 text-white flex items-center justify-center flex-shrink-0 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className={`flex-1 grid gap-4 sm:gap-6 ${perPage === 2 ? 'grid-cols-2' : perPage === 3 ? 'grid-cols-3' : 'grid-cols-5'}`}>
            {visible.map((client) => (
              <div
                key={client.name}
                className="bg-white rounded-xl h-24 px-4 py-3 flex items-center justify-center shadow-md hover:shadow-lg transition-shadow"
              >
                <img
                  src={client.logo}
                  alt={client.name}
                  className="max-h-14 max-w-full object-contain"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPage((p) => (p + 1) % totalPages)}
            aria-label="Next clients"
            className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/35 text-white flex items-center justify-center flex-shrink-0 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPage(idx)}
              aria-label={`Clients page ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === safePage ? 'w-6 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
