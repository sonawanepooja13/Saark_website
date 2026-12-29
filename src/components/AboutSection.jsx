import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ArrowRight, Target, Rocket, Cpu } from 'lucide-react';
import { SAARK_JOURNEY, SAARK_APPLICATIONS } from '../data/siteData';

const PILLARS = [
  {
    title: 'Vision',
    text: 'Measure and manage every drop of water. Saving energy consumption with the best intelligent system.',
    icon: Target,
    border: 'border-nexsel-green-100 hover:border-nexsel-green-400',
    titleColor: 'text-nexsel-green-700',
    iconWrap: 'bg-nexsel-green-50 text-nexsel-green-700 group-hover:bg-nexsel-green-700 group-hover:text-white',
    accentBar: 'bg-gradient-to-r from-nexsel-green-600 to-nexsel-green-400',
    glow: 'hover:shadow-nexsel-green-900/10',
  },
  {
    title: 'Mission',
    text: 'Using advanced intelligence to develop high-value products and the most satisfying ownership experience in the world.',
    icon: Rocket,
    border: 'border-amber-200 hover:border-nexsel-orange-500',
    titleColor: 'text-nexsel-orange-600',
    iconWrap: 'bg-amber-50 text-nexsel-orange-600 group-hover:bg-nexsel-orange-500 group-hover:text-white',
    accentBar: 'bg-gradient-to-r from-nexsel-orange-500 to-amber-400',
    glow: 'hover:shadow-amber-900/10',
  },
  {
    title: 'Technology',
    text: 'We develop high end technology in the water management system.',
    icon: Cpu,
    border: 'border-sky-100 hover:border-sky-400',
    titleColor: 'text-sky-700',
    iconWrap: 'bg-sky-50 text-sky-700 group-hover:bg-sky-600 group-hover:text-white',
    accentBar: 'bg-gradient-to-r from-sky-600 to-cyan-400',
    glow: 'hover:shadow-sky-900/10',
  },
];

export default function AboutSection() {
  const pillarsRef = useRef(null);
  const appsRef = useRef(null);
  const [pillarsVisible, setPillarsVisible] = useState(false);
  const [appsVisible, setAppsVisible] = useState(false);

  useEffect(() => {
    const observers = [];
    if (pillarsRef.current) {
      const obs1 = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            setPillarsVisible(true);
            obs1.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      obs1.observe(pillarsRef.current);
      observers.push(obs1);
    }
    if (appsRef.current) {
      const obs2 = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            setAppsVisible(true);
            obs2.disconnect();
          }
        },
        { threshold: 0.15 }
      );
      obs2.observe(appsRef.current);
      observers.push(obs2);
    }
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <section id="about" className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-block text-sm font-semibold text-nexsel-green-700 uppercase tracking-wider mb-2">
            IoT-Based Fully Automatic Control Panels
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
            About Our <span className="text-nexsel-orange-500">Company</span>
          </h1>
        </div>

        {/* Two-column Who We Are + Our Journey */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-stretch">
          {/* Who We Are + Vision, Mission, Technology */}
          <div className="bg-gray-50 rounded-2xl border border-gray-100 p-7 sm:p-10 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h2 className="text-2xl font-bold text-gray-900">Who We Are</h2>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-nexsel-green-700 text-white text-xs font-semibold">
                  9+ Years Experience
                </span>
              </div>

              <div className="space-y-4 text-gray-600 leading-relaxed text-sm sm:text-base">
                <p>
                  Founded in <span className="font-semibold text-gray-900">2018</span>,{' '}
                  <span className="font-semibold text-gray-900">SAARK</span> is a leading
                  manufacturer of{' '}
                  <span className="font-semibold text-gray-900">
                    Industrial Automatic Pump Controllers
                  </span>{' '}
                  and <span className="font-semibold text-gray-900">Water Management Systems</span>.
                  We engineer intelligent automation solutions dedicated to saving every drop of
                  water and optimizing energy efficiency.
                </p>
                <p>
                  Built with premium raw materials and the latest automation technology, every
                  product is manufactured under strict quality supervision in adherence to
                  industrial norms. Our commitment to timely delivery, consistent quality, and
                  cost-effective engineering has positioned us among trusted leaders in the sector.
                </p>
                <p>
                  With <span className="font-semibold text-gray-900">more than 9 years</span> of
                  hands-on experience in intelligent pump controllers and motor starters, we serve
                  residential, commercial, healthcare, and industrial facilities across India.
                </p>
              </div>
            </div>

            {/* Vision, Mission, Technology — Clean animated card format */}
            <div ref={pillarsRef} className="mt-7 grid sm:grid-cols-3 gap-4">
              {PILLARS.map(
                ({ title, text, icon: Icon, border, titleColor, iconWrap, accentBar, glow }, idx) => (
                  <div
                    key={title}
                    style={{ animationDelay: `${idx * 140}ms` }}
                    className={`group relative overflow-hidden rounded-xl bg-white p-4 border ${border} shadow-sm hover:shadow-lg ${glow} transition-all duration-300 ease-out hover:-translate-y-1.5 ${
                      pillarsVisible ? 'pillar-card-reveal' : 'pillar-card-hidden'
                    }`}
                  >
                    <span
                      className={`absolute top-0 left-0 right-0 h-[3px] ${accentBar} origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out`}
                    />

                    <div className="flex items-center gap-2.5 mb-2.5">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110 ${iconWrap}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className={`font-bold text-sm tracking-tight ${titleColor}`}>
                        {title}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">{text}</p>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Our Journey Timeline */}
          <div className="bg-gray-50 rounded-2xl border border-gray-100 p-7 sm:p-10 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-7">Our Journey</h2>
            <div className="relative">
              <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-gradient-to-b from-nexsel-green-700 via-nexsel-green-400 to-transparent" />
              <div className="space-y-4">
                {SAARK_JOURNEY.map((step) => (
                  <div key={step.year} className="relative pl-10">
                    <div className="absolute left-0 top-3 w-6 h-6 rounded-full bg-white border-2 border-nexsel-green-700 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-nexsel-orange-500" />
                    </div>
                    <div className="bg-white rounded-xl px-4 py-3 border border-gray-100 hover:border-nexsel-green-300 transition-colors shadow-sm flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                      <span className="text-sm font-bold text-nexsel-orange-600 tabular-nums min-w-[3.25rem]">
                        {step.year}
                      </span>
                      <span className="text-sm font-medium text-gray-800">{step.event}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Areas of Application */}
        <div
          ref={appsRef}
          className="mt-10 bg-nexsel-green-50/70 border border-nexsel-green-100 rounded-2xl p-6 sm:p-8"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <h3
              className={`text-xl font-bold text-gray-900 ${
                appsVisible ? 'text-reveal-up text-delay-1' : 'text-reveal-hidden'
              }`}
            >
              Areas of Application
            </h3>
            <a
              href="#why-choose-us"
              className={`group inline-flex items-center gap-1.5 text-sm font-semibold text-nexsel-green-700 hover:text-nexsel-orange-600 transition-colors ${
                appsVisible ? 'text-reveal-up text-delay-2' : 'text-reveal-hidden'
              }`}
            >
              Why Choose Saark
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {SAARK_APPLICATIONS.map((app, idx) => (
              <div
                key={app}
                style={{ animationDelay: `${120 + idx * 75}ms` }}
                className={`group relative overflow-hidden flex items-center gap-2.5 bg-white px-4 py-3.5 rounded-xl border border-nexsel-green-100 shadow-sm hover:shadow-md hover:border-nexsel-green-400 hover:-translate-y-1 transition-all duration-300 ease-out cursor-default ${
                  appsVisible ? 'pillar-card-reveal' : 'pillar-card-hidden'
                }`}
              >
                <span className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-nexsel-green-700 to-nexsel-orange-500 origin-top scale-y-0 group-hover:scale-y-100 transition-transform duration-300 ease-out" />
                <CheckCircle2 className="w-4 h-4 text-nexsel-green-600 group-hover:text-nexsel-orange-500 group-hover:scale-110 transition-all duration-300 flex-shrink-0" />
                <span className="text-sm font-medium text-gray-800 group-hover:text-nexsel-green-800 transition-colors">
                  {app}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
