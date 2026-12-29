import React, { useEffect, useRef, useState } from 'react';
import { Wrench, Gauge, Droplets, GitFork, Cpu, Layers, CheckCircle2 } from 'lucide-react';
import { APPLICATIONS } from '../data/siteData';

const ICONS = {
  wrench: Wrench,
  gauge: Gauge,
  droplets: Droplets,
  gitfork: GitFork,
  cpu: Cpu,
  layers: Layers,
};

export default function ApplicationsSection() {
  const gridRef = useRef(null);
  const [visible, setVisible] = useState(false);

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

  return (
    <section
      id="applications"
      className="relative py-16 lg:py-24 overflow-hidden scroll-mt-24"
    >
      {/* Same Industrial Pump Room Background as Certificates */}
      <img
        src="/images/saark/scene-pump-room.jpg"
        alt="Industrial pump room background"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-nexsel-green-950/75" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Minimal Industrial Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-block text-xs font-bold text-nexsel-orange-400 uppercase tracking-[0.18em] mb-1.5">
            What We Do
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Our Applications
          </h2>
          <div className="mt-3 mx-auto flex items-center justify-center gap-1.5">
            <span className="w-10 h-1 rounded-full bg-white/70" />
            <span className="w-5 h-1 rounded-full bg-nexsel-orange-500" />
          </div>
          <p className="mt-3.5 text-sm sm:text-base text-slate-200 leading-relaxed">
            Custom-engineered pump automation, hydropneumatic control systems, and VFD panel
            assemblies manufactured under strict industrial quality norms.
          </p>
        </div>

        {/* Clean 2x3 Executive Applications Grid */}
        <div ref={gridRef} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {APPLICATIONS.map((item, idx) => {
            const Icon = ICONS[item.icon] || Wrench;
            return (
              <article
                key={item.title}
                style={{ animationDelay: `${idx * 80}ms` }}
                className={`group relative bg-white rounded-2xl border border-white/20 border-t-[3px] border-t-nexsel-orange-500 overflow-hidden shadow-xl hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col ${
                  visible ? 'pillar-card-reveal' : 'pillar-card-hidden'
                }`}
              >
                {/* Crisp Clear Studio Product Frame (Zero Blur / Zero White Lines) */}
                <div className="relative h-56 overflow-hidden bg-white p-4 flex items-center justify-center border-b border-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>

                {/* Clean Structured Technical Details */}
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-7 h-7 rounded-lg bg-nexsel-green-50 text-nexsel-green-800 group-hover:bg-nexsel-orange-500 group-hover:text-white flex items-center justify-center transition-colors duration-300 flex-shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-nexsel-orange-600 truncate">
                      {item.tag}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 leading-snug group-hover:text-nexsel-green-800 transition-colors">
                    {item.title}
                  </h3>

                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed flex-1">
                    {item.desc}
                  </p>

                  {/* Crisp Brochure Spec Footer */}
                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center gap-2 text-xs font-medium text-nexsel-green-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-nexsel-orange-500 flex-shrink-0" />
                    <span className="truncate">{item.spec}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
