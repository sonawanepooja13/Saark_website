import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';
import { REVIEWS } from '../data/siteData';

export default function ReviewsCarousel() {
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(3);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const update = () => {
      if (window.innerWidth < 640) setPerPage(1);
      else if (window.innerWidth < 1024) setPerPage(2);
      else setPerPage(3);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const totalPages = Math.ceil(REVIEWS.length / perPage);
  const safePage = page % totalPages;

  const next = useCallback(() => {
    setPage((p) => (p + 1) % totalPages);
  }, [totalPages]);

  const prev = useCallback(() => {
    setPage((p) => (p - 1 + totalPages) % totalPages);
  }, [totalPages]);

  useEffect(() => {
    if (paused) return undefined;
    const id = setInterval(next, 6000);
    return () => clearInterval(id);
  }, [paused, next]);

  const visible = REVIEWS.slice(safePage * perPage, safePage * perPage + perPage);

  return (
    <section
      id="reviews"
      className="py-16 lg:py-24 relative overflow-hidden bg-gray-50"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Subtle decorative glow */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-nexsel-green-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-nexsel-green-100/60 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-block text-sm font-semibold text-nexsel-green-700 uppercase tracking-wider mb-2">
            Reviews &amp; Ratings
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
            What Our Customers Say
          </h2>
          <p className="mt-3 text-gray-600 italic">
            &ldquo;Saark Exploration is redefining industrial pump &amp; water automation, with
            customers praising build quality, reliability, and 24/7 engineering support.&rdquo;
          </p>
        </div>

        <div className={`grid gap-6 ${perPage === 1 ? 'grid-cols-1' : perPage === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
          {visible.map((rev) => (
            <div
              key={rev.name}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between h-full"
            >
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 rounded-full bg-nexsel-green-100 overflow-hidden flex-shrink-0">
                    <img
                      src={rev.image}
                      alt={rev.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-gray-900 truncate">{rev.name}</h4>
                    <div className="flex items-center gap-0.5 my-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4 fill-nexsel-orange-500 text-nexsel-orange-500"
                        />
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 truncate">{rev.role}</p>
                  </div>
                </div>
                <p className="text-sm font-bold text-nexsel-green-800 mb-2 flex items-start gap-1.5">
                  <Quote className="w-4 h-4 text-nexsel-green-500 flex-shrink-0 mt-0.5" />
                  <span>&ldquo;{rev.headline}&rdquo;</span>
                </p>
                <p className="text-sm text-gray-600 leading-relaxed">{rev.quote}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous reviews"
            className="w-10 h-10 rounded-full bg-nexsel-green-700 hover:bg-nexsel-green-800 text-white flex items-center justify-center transition-colors shadow-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPage(idx)}
                aria-label={`Reviews page ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all ${
                  idx === safePage ? 'w-7 bg-nexsel-green-700' : 'w-2.5 bg-gray-300 hover:bg-gray-400'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={next}
            aria-label="Next reviews"
            className="w-10 h-10 rounded-full bg-nexsel-green-700 hover:bg-nexsel-green-800 text-white flex items-center justify-center transition-colors shadow-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
