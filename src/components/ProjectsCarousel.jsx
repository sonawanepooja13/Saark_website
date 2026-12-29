import React, { useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, MapPin } from 'lucide-react';
import { PROJECTS } from '../data/siteData';

export default function ProjectsCarousel() {
  const trackRef = useRef(null);

  const scroll = (dir) => {
    const t = trackRef.current;
    if (!t) return;
    if (dir === 1 && t.scrollLeft + t.clientWidth >= t.scrollWidth - 20) {
      t.scrollTo({ left: 0, behavior: 'smooth' });
    } else if (dir === -1 && t.scrollLeft <= 10) {
      t.scrollTo({ left: t.scrollWidth, behavior: 'smooth' });
    } else {
      t.scrollBy({ left: dir * 360, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const timer = setInterval(() => scroll(1), 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="projects" className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <span className="inline-block text-sm font-semibold text-nexsel-green-700 uppercase tracking-wider mb-2">
              Our Work
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Featured Projects
            </h2>
            <p className="mt-2 text-gray-600">
              Trusted by leading residential townships, commercial towers, hospitals, and industrial facilities across Pune and Mumbai.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scroll(-1)}
              aria-label="Previous projects"
              className="w-10 h-10 rounded-full bg-nexsel-green-700 hover:bg-nexsel-green-800 text-white flex items-center justify-center transition-colors shadow-sm"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              aria-label="Next projects"
              className="w-10 h-10 rounded-full bg-nexsel-green-700 hover:bg-nexsel-green-800 text-white flex items-center justify-center transition-colors shadow-sm"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="grid grid-flow-col auto-cols-[85%] sm:auto-cols-[46%] lg:auto-cols-[31.5%] gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
        >
          {PROJECTS.map((project) => (
            <div
              key={project.title}
              className="snap-start rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col"
            >
              <div className={`relative h-60 overflow-hidden ${project.isCutout ? 'bg-white p-4 flex items-center justify-center border-b border-gray-100' : 'bg-gray-100'}`}>
                <img
                  src={project.image}
                  alt={project.title}
                  className={`transition-transform duration-500 group-hover:scale-105 ${project.isCutout ? 'max-h-full max-w-full object-contain' : 'w-full h-full object-cover'}`}
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-nexsel-green-700/90 text-white text-xs font-semibold">
                  {project.category}
                </span>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-xl font-bold text-gray-900 group-hover:text-nexsel-green-700 transition-colors">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm text-gray-600 flex items-start gap-1.5">
                  <MapPin className="w-4 h-4 text-nexsel-orange-500 flex-shrink-0 mt-0.5" />
                  <span>{project.meta}</span>
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <a
            href="#contact"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-nexsel-green-700 hover:bg-nexsel-green-800 text-white font-semibold text-sm transition-colors shadow-sm"
          >
            View All Projects
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
