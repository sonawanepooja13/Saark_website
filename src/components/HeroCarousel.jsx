import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { HERO_SLIDES } from '../data/siteData';

export default function HeroCarousel({ onOpenQuote }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [paused, next]);

  return (
    <section
      id="top"
      className="relative overflow-hidden select-none bg-nexsel-green-950 pt-16 sm:pt-[110px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative h-[520px] sm:h-[600px] lg:h-[680px]">
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === current;
          return (
            <div
              key={slide.title}
              className={`absolute inset-0 transition-opacity duration-[900ms] ease-in-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
              aria-hidden={!isActive}
            >
              <img
                src={slide.image}
                alt={slide.title}
                className="block w-full h-full object-cover object-center scale-[1.004]"
              />
              {/* Dark readable left scrim — keeps right-side product crisp & vivid */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-transparent" />

              {/* Content overlay */}
              <div className="absolute inset-0 flex items-center">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                  <div key={isActive ? `active-${current}` : `idle-${idx}`} className="max-w-2xl text-white">
                    <span
                      className={`inline-flex items-center px-3.5 py-1 rounded-full bg-nexsel-orange-500 text-white text-xs font-bold uppercase tracking-wider mb-5 shadow-md ${
                        isActive ? 'text-reveal-up text-delay-1' : 'opacity-0'
                      }`}
                    >
                      {slide.eyebrow}
                    </span>
                    <h2
                      className={`text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight drop-shadow-sm ${
                        isActive ? 'text-reveal-up text-delay-2' : 'opacity-0'
                      }`}
                    >
                      {slide.title}
                    </h2>
                    <p
                      className={`mt-4 sm:mt-5 text-base sm:text-xl text-gray-100 font-normal leading-relaxed max-w-xl ${
                        isActive ? 'text-reveal-up text-delay-3' : 'opacity-0'
                      }`}
                    >
                      {slide.subtitle}
                    </p>
                    <div
                      className={`mt-7 sm:mt-8 flex flex-wrap gap-3 ${
                        isActive ? 'text-reveal-up text-delay-4' : 'opacity-0'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={onOpenQuote}
                        className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-nexsel-orange-500 hover:bg-nexsel-orange-600 text-white font-semibold text-sm sm:text-base shadow-lg transition-all hover:translate-y-[-1px]"
                      >
                        Contact Us
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <a
                        href="#products"
                        className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/30 text-white font-semibold text-sm sm:text-base transition-colors"
                      >
                        Explore Products
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Prev / Next arrows */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous slide"
          className="hidden sm:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/30 hover:bg-black/55 text-white items-center justify-center backdrop-blur-sm transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next slide"
          className="hidden sm:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/30 hover:bg-black/55 text-white items-center justify-center backdrop-blur-sm transition-colors"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Pagination dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setCurrent(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                idx === current
                  ? 'w-8 bg-nexsel-orange-500'
                  : 'w-2.5 bg-white/60 hover:bg-white'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
