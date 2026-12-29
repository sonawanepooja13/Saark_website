import React, { useEffect, useRef, useState } from 'react';
import { STATS } from '../data/siteData';

export default function StatsStrip() {
  const sectionRef = useRef(null);
  const [values, setValues] = useState(STATS.map(() => 0));
  const started = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true;
          const duration = 1800;
          const steps = 60;
          const interval = duration / steps;
          let step = 0;

          const timer = setInterval(() => {
            step += 1;
            const progress = step / steps;
            const eased = 1 - Math.pow(1 - progress, 3);
            setValues(STATS.map((s) => Math.min(Math.round(s.target * eased), s.target)));
            if (step >= steps) {
              clearInterval(timer);
              setValues(STATS.map((s) => s.target));
            }
          }, interval);

          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const formatNum = (val, stat) => {
    const formatted = stat.separator ? val.toLocaleString('en-US') : String(val);
    return `${formatted}${stat.suffix || ''}`;
  };

  return (
    <section ref={sectionRef} className="bg-white py-12 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-y-8 text-center lg:divide-x lg:divide-gray-200/80">
          {STATS.map((stat, idx) => (
            <div key={stat.label} className="px-3 group">
              <p className="text-3xl sm:text-4xl font-bold text-nexsel-orange-500 tabular-nums transition-transform duration-300 group-hover:scale-105">
                {formatNum(values[idx], stat)}
              </p>
              <p className="text-xs sm:text-sm text-gray-600 mt-1.5 font-medium">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
