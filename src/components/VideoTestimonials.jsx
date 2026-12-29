import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { VIDEO_TESTIMONIALS } from '../data/siteData';

export default function VideoTestimonials() {
  const [page, setPage] = useState(0);
  const [activeVideo, setActiveVideo] = useState(null);
  const perPage = 4;
  const totalPages = Math.ceil(VIDEO_TESTIMONIALS.length / perPage);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveVideo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const visible = VIDEO_TESTIMONIALS.slice(page * perPage, page * perPage + perPage);

  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
            Clients Testimonials
          </h2>
          <p className="mt-3 text-gray-600">
            Hear what our customers say about automating their facilities with Saark Exploration.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visible.map((vid) => (
            <button
              key={vid.id}
              type="button"
              onClick={() => setActiveVideo(vid.id)}
              className="group relative rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 aspect-[4/3] bg-gray-900 text-left"
              aria-label={`Play ${vid.label}`}
            >
              <img
                src={`https://img.youtube.com/vi/${vid.id}/sddefault.jpg`}
                alt={vid.label}
                className="w-full h-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/45 transition-colors flex items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-nexsel-orange-500 group-hover:bg-nexsel-orange-600 text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
            aria-label="Previous video testimonials"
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
                aria-label={`Video page ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all ${
                  idx === page ? 'w-7 bg-nexsel-green-700' : 'w-2.5 bg-gray-300'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPage((p) => (p + 1) % totalPages)}
            aria-label="Next video testimonials"
            className="w-10 h-10 rounded-full bg-nexsel-green-700 hover:bg-nexsel-green-800 text-white flex items-center justify-center transition-colors shadow-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Video Lightbox Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="relative w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveVideo(null)}
              aria-label="Close video"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
            <iframe
              src={`https://www.youtube.com/embed/${activeVideo}?autoplay=1&rel=0`}
              title="Nexsel Client Testimonial"
              className="w-full h-full"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </section>
  );
}
