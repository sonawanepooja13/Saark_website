import React, { useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { PRODUCT_RANGE } from '../data/siteData';

export default function ProductRangeCarousel() {
  const trackRef = useRef(null);

  const scroll = (dir) => {
    const t = trackRef.current;
    if (!t) return;
    if (dir === 1 && t.scrollLeft + t.clientWidth >= t.scrollWidth - 20) {
      t.scrollTo({ left: 0, behavior: 'smooth' });
    } else if (dir === -1 && t.scrollLeft <= 10) {
      t.scrollTo({ left: t.scrollWidth, behavior: 'smooth' });
    } else {
      t.scrollBy({ left: dir * 320, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const timer = setInterval(() => scroll(1), 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="products" className="py-16 lg:py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-block text-sm font-semibold text-nexsel-green-700 uppercase tracking-wider mb-2">
              Our Range
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Our Products
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scroll(-1)}
              aria-label="Previous product category"
              className="w-10 h-10 rounded-full bg-nexsel-green-700 hover:bg-nexsel-green-800 text-white flex items-center justify-center transition-colors shadow-sm"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              aria-label="Next product category"
              className="w-10 h-10 rounded-full bg-nexsel-green-700 hover:bg-nexsel-green-800 text-white flex items-center justify-center transition-colors shadow-sm"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="grid grid-flow-col auto-cols-[80%] sm:auto-cols-[44%] lg:auto-cols-[24%] gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
        >
          {PRODUCT_RANGE.map((item) => (
            <div
              key={item.title}
              className="snap-start bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col"
            >
              <div className="h-56 bg-white p-4 overflow-hidden flex items-center justify-center border-b border-gray-100">
                <img
                  src={item.image}
                  alt={item.title}
                  className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5 flex flex-col flex-1">
                <h3 className="text-lg font-bold text-gray-900 group-hover:text-nexsel-green-700 transition-colors">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm font-semibold text-nexsel-green-700">
                  {item.model}
                </p>
                <p className="mt-1 text-xs text-gray-500 flex-1">{item.spec}</p>
                <a
                  href="#contact"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-nexsel-orange-600 hover:text-nexsel-orange-500"
                >
                  Learn more
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
