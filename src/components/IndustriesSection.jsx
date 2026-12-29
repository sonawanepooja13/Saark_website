import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  Building2,
  Droplets,
  BriefcaseBusiness,
  Hospital,
  Flame,
  Cpu,
  MapPin,
  ExternalLink,
  X,
  ChevronLeft,
  ChevronRight,
  Images,
} from 'lucide-react';
import { INDUSTRIES } from '../data/siteData';

const ICONS = {
  building: Building2,
  droplets: Droplets,
  office: BriefcaseBusiness,
  hospital: Hospital,
  flame: Flame,
  cpu: Cpu,
};

const ROTATE_INTERVAL_MS = 3500;

export default function IndustriesSection() {
  const gridRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [offset, setOffset] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [activeIndustry, setActiveIndustry] = useState(null);
  const [photoIdx, setPhotoIdx] = useState(0);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Rotate all 6 visible cards in order inside the 2x3 grid
  useEffect(() => {
    if (isHovered || activeIndustry) return undefined;
    const timer = setInterval(() => {
      setOffset((o) => (o + 1) % INDUSTRIES.length);
    }, ROTATE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isHovered, activeIndustry]);

  const rotatedItems = useMemo(() => {
    const len = INDUSTRIES.length;
    return Array.from({ length: len }, (_, i) => INDUSTRIES[(i + offset) % len]);
  }, [offset]);

  const openGallery = (item) => {
    setActiveIndustry(item);
    setPhotoIdx(0);
  };

  const closeGallery = useCallback(() => {
    setActiveIndustry(null);
    setPhotoIdx(0);
  }, []);

  const prevPhoto = useCallback(() => {
    if (!activeIndustry) return;
    const len = activeIndustry.gallery.length;
    setPhotoIdx((i) => (i - 1 + len) % len);
  }, [activeIndustry]);

  const nextPhoto = useCallback(() => {
    if (!activeIndustry) return;
    const len = activeIndustry.gallery.length;
    setPhotoIdx((i) => (i + 1) % len);
  }, [activeIndustry]);

  useEffect(() => {
    if (!activeIndustry) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeGallery();
      if (e.key === 'ArrowLeft') prevPhoto();
      if (e.key === 'ArrowRight') nextPhoto();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeIndustry, closeGallery, prevPhoto, nextPhoto]);

  const getMapsUrl = (projectName) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(projectName)}`;

  return (
    <section
      id="industries"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative py-14 lg:py-20 bg-[#f4f7fb] scroll-mt-24 overflow-hidden"
    >
      {/* Subtle architectural dot grid matching industrial brand */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage: 'radial-gradient(#94a3b8 0.9px, transparent 0.9px)',
          backgroundSize: '22px 22px',
        }}
      />

      <span id="projects" className="block -mt-24 pt-24 pointer-events-none" aria-hidden="true" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Industrial Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-block text-xs font-bold text-nexsel-orange-600 uppercase tracking-[0.18em] mb-1.5">
            Who We Serve
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Industries We Serve
          </h2>
          <div className="mt-3 mx-auto flex items-center justify-center gap-1.5">
            <span className="w-10 h-1 rounded-full bg-nexsel-green-800" />
            <span className="w-5 h-1 rounded-full bg-nexsel-orange-500" />
          </div>
          <p className="mt-3.5 text-sm sm:text-base text-slate-600 leading-relaxed">
            Engineered pump control panels, water management systems, and IoT BMS automation
            trusted across key residential, commercial, and industrial sectors.
          </p>
        </div>

        {/* All 6 Cards Visible in 2x3 Grid — Rotational Mode */}
        <div ref={gridRef} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {rotatedItems.map((item, idx) => {
            const Icon = ICONS[item.icon] || Building2;
            const photoCount = item.gallery?.length || 1;
            const isSpotlight = idx === 0 && offset > 0;
            return (
              <article
                key={`${item.title}-${offset}`}
                onClick={() => openGallery(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openGallery(item);
                  }
                }}
                style={{ animationDelay: `${idx * 55}ms` }}
                className={`group relative cursor-pointer bg-white rounded-2xl border overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col focus:outline-none focus:ring-2 focus:ring-nexsel-orange-500 ${
                  isSpotlight
                    ? 'border-nexsel-orange-400 border-t-[3px] border-t-nexsel-orange-500 shadow-lg'
                    : 'border-slate-200 border-t-[3px] border-t-nexsel-green-800 hover:border-t-nexsel-orange-500'
                } ${visible ? 'pillar-card-reveal' : 'pillar-card-hidden'}`}
              >
                {/* Rich Industrial Image Frame */}
                <div
                  className={`relative h-48 overflow-hidden flex items-center justify-center ${
                    item.isCutout
                      ? 'bg-gradient-to-br from-slate-900 via-nexsel-green-950 to-slate-900 p-3'
                      : 'bg-nexsel-green-950'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={`${item.title} — ${item.project}`}
                    className={`transition-transform duration-500 ease-out group-hover:scale-105 ${
                      item.isCutout
                        ? 'max-h-full max-w-full object-contain rounded-lg shadow-lg'
                        : 'w-full h-full object-cover object-center'
                    }`}
                  />

                  {/* Hover prompt to open project gallery */}
                  <div className="absolute inset-0 bg-nexsel-green-950/0 group-hover:bg-nexsel-green-950/35 transition-colors duration-300 flex items-center justify-center">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 text-nexsel-green-900 text-xs font-bold shadow-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                      <Images className="w-3.5 h-3.5 text-nexsel-orange-500" />
                      View {photoCount} Project Photos
                    </span>
                  </div>
                </div>

                {/* Clean Structured Content */}
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-7 h-7 rounded-lg bg-nexsel-green-50 text-nexsel-green-800 group-hover:bg-nexsel-orange-500 group-hover:text-white flex items-center justify-center transition-colors duration-300 flex-shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-nexsel-orange-600">
                      {item.tag}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 leading-snug group-hover:text-nexsel-green-800 transition-colors">
                    {item.title}
                  </h3>

                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed flex-1">
                    {item.desc}
                  </p>

                  {/* High-Contrast Highlighted Location Button with Shimmer & Slide-Fill */}
                  <div className="mt-4 pt-3.5 border-t border-slate-100">
                    <a
                      href={getMapsUrl(item.project)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      title={`View ${item.project} on Google Maps`}
                      className="loc-shimmer relative overflow-hidden flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-nexsel-green-900 text-white text-xs font-semibold shadow-sm hover:shadow-md transition-all duration-300 group/loc"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-nexsel-orange-500 origin-left scale-x-0 group-hover/loc:scale-x-100 transition-transform duration-300 ease-out"
                      />
                      <span className="relative z-10 flex h-3.5 w-3.5 items-center justify-center flex-shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-nexsel-orange-400 opacity-75 group-hover/loc:bg-white" />
                        <MapPin className="relative w-3.5 h-3.5 text-nexsel-orange-400 group-hover/loc:text-white group-hover/loc:-translate-y-0.5 transition-all duration-300" />
                      </span>
                      <span className="relative z-10 truncate">{item.project}</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Minimal Rotation Arrows */}
        <div className="mt-7 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setOffset((o) => (o - 1 + INDUSTRIES.length) % INDUSTRIES.length)}
            aria-label="Rotate backward"
            className="w-8 h-8 rounded-full bg-nexsel-green-800 hover:bg-nexsel-orange-500 text-white flex items-center justify-center shadow-sm transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setOffset((o) => (o + 1) % INDUSTRIES.length)}
            aria-label="Rotate forward"
            className="w-8 h-8 rounded-full bg-nexsel-green-800 hover:bg-nexsel-orange-500 text-white flex items-center justify-center shadow-sm transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Industry Project Photo Gallery Popup Modal */}
      {activeIndustry && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 modal-backdrop-enter"
          onClick={closeGallery}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeIndustry.title} project photos`}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 modal-pop-enter"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start sm:items-center justify-between gap-4 px-5 py-4 bg-nexsel-green-900 text-white">
              <div className="min-w-0">
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-nexsel-orange-400 mb-0.5">
                  {activeIndustry.tag}
                </span>
                <h3 className="text-base sm:text-xl font-bold leading-snug truncate">
                  {activeIndustry.title}
                </h3>
                <p className="text-xs text-slate-200 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-nexsel-orange-400 flex-shrink-0" />
                  <span className="truncate">{activeIndustry.project}</span>
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <a
                  href={getMapsUrl(activeIndustry.project)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-nexsel-orange-500 text-white text-xs font-semibold transition-colors"
                >
                  Open Map
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={closeGallery}
                  aria-label="Close project photos"
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/25 text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Active Photo Viewport */}
            <div className="relative bg-slate-950 flex items-center justify-center h-[52vh] sm:h-[58vh] p-3 sm:p-5">
              <img
                key={activeIndustry.gallery[photoIdx].src}
                src={activeIndustry.gallery[photoIdx].src}
                alt={activeIndustry.gallery[photoIdx].caption}
                className="max-h-full max-w-full object-contain rounded-lg panel-img-enter"
              />

              <button
                type="button"
                onClick={prevPhoto}
                aria-label="Previous photo"
                className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-nexsel-orange-500 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={nextPhoto}
                aria-label="Next photo"
                className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-nexsel-orange-500 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/60 text-white text-xs font-semibold tabular-nums backdrop-blur-sm">
                {photoIdx + 1} / {activeIndustry.gallery.length}
              </span>
            </div>

            {/* Caption + Thumbnail Strip */}
            <div className="px-5 py-4 bg-white border-t border-slate-100">
              <p className="text-xs sm:text-sm font-semibold text-slate-800 mb-3 text-center">
                {activeIndustry.gallery[photoIdx].caption}
              </p>
              <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
                {activeIndustry.gallery.map((g, i) => (
                  <button
                    key={g.src}
                    type="button"
                    onClick={() => setPhotoIdx(i)}
                    className={`rounded-lg overflow-hidden h-14 sm:h-20 bg-slate-900 border-2 transition-all ${
                      i === photoIdx
                        ? 'border-nexsel-orange-500 shadow-md scale-[1.02]'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={g.src}
                      alt={g.caption}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
