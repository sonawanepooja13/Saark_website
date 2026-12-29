import React, { useState, useEffect } from 'react';
import {
  Gauge,
  Server,
  Sliders,
  Droplets,
  Flame,
  Radio,
  ShieldCheck,
  Award,
  CheckCircle2,
  ArrowRight,
  FlipHorizontal2,
  Layers,
  Activity,
  X,
  MessageCircle,
} from 'lucide-react';
import { SAARK_CATALOG_TABS, SAARK_CATALOG_DATA } from '../data/siteData';

const TAB_ICONS = {
  'single-vfd': Gauge,
  'multi-vfd': Server,
  'fixed-speed': Sliders,
  treatment: Droplets,
  fire: Flame,
  'iot-sensors': Radio,
};

const SUMMARY_STATS = [
  { icon: Layers, value: '6', label: 'Product Lines' },
  { icon: Award, value: '25+', label: 'Panel Variants' },
  { icon: Activity, value: '0.5–75+ HP', label: 'Custom Rating Range' },
  { icon: ShieldCheck, value: '500+', label: 'Installations' },
];

export default function ShopCarousel({ onOpenQuote }) {
  const [activeId, setActiveId] = useState('single-vfd');
  const [showAlt, setShowAlt] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [allPricingOpen, setAllPricingOpen] = useState(false);

  const activeProduct = SAARK_CATALOG_DATA[activeId];

  const handleSelectTab = (id) => {
    setActiveId(id);
    setShowAlt(false);
    setShowPricing(false);
  };

  useEffect(() => {
    if (!allPricingOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setAllPricingOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [allPricingOpen]);

  const activeImage =
    showAlt && activeProduct.altImage ? activeProduct.altImage : activeProduct.image;

  const requestQuoteFor = (label) => {
    onOpenQuote?.({
      model: activeId.toUpperCase(),
      title: label || activeProduct.title,
    });
  };

  return (
    <section
      id="shop"
      className="relative py-20 lg:py-28 bg-white overflow-hidden scroll-mt-20"
    >
      <span id="products" className="absolute -top-20 left-0 pointer-events-none" aria-hidden="true" />

      {/* Subtle Ambient Industrial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-nexsel-green-100/50 blur-[140px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Header (matching saark.in/#products) */}
        <div className="text-center mb-10 lg:mb-12">
          <span className="inline-block px-4 py-1.5 rounded-full bg-nexsel-green-50 text-nexsel-green-800 border border-nexsel-green-200 text-xs sm:text-sm font-semibold mb-4">
            Our Products
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
            Smart Control{' '}
            <span className="text-nexsel-orange-500">Solutions</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Updated official Saark Exploration control panels, drives, fire safety systems, and IoT
            water management solutions engineered for modern buildings and plants.
          </p>
        </div>

        {/* 6 Horizontal Category Tabs */}
        <div className="flex flex-wrap justify-center gap-2 md:gap-3 mb-10 lg:mb-12">
          {SAARK_CATALOG_TABS.map((tab) => {
            const Icon = TAB_ICONS[tab.id] || Gauge;
            const isActive = activeId === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 md:px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 border ${
                  isActive
                    ? 'bg-nexsel-green-800 text-white border-nexsel-green-800 shadow-lg shadow-nexsel-green-900/20'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-nexsel-orange-400 hover:text-nexsel-green-900'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-nexsel-orange-400' : 'text-nexsel-green-700'
                  }`}
                />
                <span className="hidden sm:inline">{tab.name}</span>
                <span className="sm:hidden">{tab.shortName}</span>
              </button>
            );
          })}
        </div>

        {/* Single Unified 2-Column Showcase Card */}
        <div
          key={activeId}
          className="panel-text-enter bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-2xl"
        >
          <div className="grid lg:grid-cols-2">
            {/* Left Visual Showcase Panel */}
            <div
              className={`relative bg-gradient-to-br ${activeProduct.panelBg} p-6 sm:p-10 md:p-14 flex flex-col items-center justify-center min-h-[340px] sm:min-h-[420px] lg:min-h-[480px]`}
            >
              {/* Soft Radial Lighting & Subtle Blueprint Grid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.20),transparent_60%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(0,0,0,0.28),transparent_60%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(circle_at_center,black,transparent_72%)]"
              >
                <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.07)_1px,transparent_1px)] bg-[size:24px_24px]" />
              </div>

              {/* Top-left Pill Badge */}
              <div className="hidden sm:flex absolute top-5 left-5 bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full items-center gap-2 border border-white/25">
                <ShieldCheck className="w-4 h-4 text-nexsel-orange-400" />
                <span className="text-xs sm:text-sm font-medium text-white">Industrial Grade</span>
              </div>

              {/* Top-right Optional View Toggle */}
              {activeProduct.altImage && (
                <button
                  type="button"
                  onClick={() => setShowAlt((v) => !v)}
                  className="absolute top-5 right-5 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 hover:bg-nexsel-orange-500 text-white border border-white/30 hover:border-nexsel-orange-500 backdrop-blur-md text-xs font-semibold transition-all duration-200"
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                  {showAlt ? activeProduct.mainLabel : activeProduct.altLabel}
                </button>
              )}

              {/* Centered Frosted White Product Pedestal */}
              <div className="relative z-10 rounded-2xl bg-white p-4 sm:p-6 md:p-8 shadow-[0_30px_60px_rgba(2,6,23,0.40)] border border-white/70 max-w-full">
                <img
                  key={activeImage}
                  src={activeImage}
                  alt={activeProduct.title}
                  className={`panel-img-enter max-h-[200px] sm:max-h-[260px] md:max-h-[300px] lg:max-h-[320px] w-auto object-contain mx-auto ${
                    activeProduct.isDarkScreen ? 'rounded-lg' : 'mix-blend-multiply'
                  }`}
                />
              </div>

              {/* Bottom-right Pill Badge */}
              <div className="hidden sm:flex absolute bottom-5 right-5 bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full items-center gap-2 border border-white/25">
                <Award className="w-4 h-4 text-nexsel-orange-400" />
                <span className="text-xs sm:text-sm font-medium text-white">2 Year Warranty</span>
              </div>
            </div>

            {/* Right Specification & Details Panel */}
            <div className="p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
              <div className="mb-5">
                <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight mb-2">
                  {activeProduct.title}
                </h3>
                <p className="text-nexsel-orange-600 font-semibold text-sm sm:text-base">
                  {activeProduct.tagline}
                </p>
              </div>

              <p className="text-sm sm:text-base text-slate-600 mb-7 leading-relaxed">
                {activeProduct.description}
              </p>

              {/* 2×2 Spec Cards */}
              <div className="grid grid-cols-2 gap-3.5 mb-7">
                {activeProduct.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="bg-slate-50 rounded-xl p-4 border border-slate-200/80"
                  >
                    <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      {spec.label}
                    </div>
                    <div className="text-sm sm:text-base font-bold text-nexsel-green-900">
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Key Features (6 items, 2 columns) */}
              <div className="mb-7">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-[0.14em] mb-3.5">
                  Key Features
                </h4>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {activeProduct.features.slice(0, 6).map((feature) => (
                    <div
                      key={feature}
                      className="flex items-center gap-2 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-nexsel-orange-500 flex-shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Inline Model Pricing Drawer when toggled */}
              {showPricing && (
                <div className="mb-7 rounded-xl border border-nexsel-green-200 bg-nexsel-green-50/70 overflow-hidden">
                  <div className="px-4 py-2 bg-nexsel-green-800 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-between">
                    <span>Available Variants &amp; Ratings</span>
                    <button
                      type="button"
                      onClick={() => setShowPricing(false)}
                      aria-label="Hide variant list"
                      className="text-white/80 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="divide-y divide-nexsel-green-100">
                    {activeProduct.models.map((m) => (
                      <div
                        key={m.name}
                        className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm"
                      >
                        <div className="font-bold text-nexsel-green-900">{m.name}</div>
                        <div className="text-slate-600 text-right">{m.capacity}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3.5">
                <button
                  type="button"
                  onClick={() => setShowPricing((v) => !v)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-nexsel-orange-500 hover:bg-nexsel-orange-600 text-white text-sm font-semibold shadow-md transition-colors"
                >
                  {showPricing ? 'Hide Variants' : 'View Variants'}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => requestQuoteFor(activeProduct.title)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-nexsel-green-50 text-nexsel-green-800 border-2 border-nexsel-green-800 text-sm font-semibold transition-colors"
                >
                  Request Quote
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Summary Metric Cards (matching saark.in/#products) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mt-10 lg:mt-12">
          {SUMMARY_STATS.map((stat) => {
            const StatIcon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-slate-50 rounded-2xl p-6 text-center border border-slate-200/80 shadow-sm hover:shadow-md hover:border-nexsel-orange-400/50 transition-all"
              >
                <StatIcon className="w-8 h-8 text-nexsel-orange-500 mx-auto mb-3" />
                <div className="text-2xl sm:text-3xl font-bold text-nexsel-green-900 mb-1">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm text-slate-600 font-medium">{stat.label}</div>
              </div>
            );
          })}
        </div>

        {/* Bottom Centered CTA (matching saark.in/#products) */}
        <div className="text-center mt-10 lg:mt-12">
          <button
            type="button"
            onClick={() => setAllPricingOpen(true)}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-nexsel-green-800 hover:bg-nexsel-green-900 text-white text-sm font-semibold shadow-lg transition-colors"
          >
            View All Models &amp; Configurations
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Complete Price List Modal */}
      {allPricingOpen && (
        <div
          className="modal-backdrop-enter fixed inset-0 z-[110] bg-nexsel-green-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setAllPricingOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pricelist-modal-title"
        >
          <div
            className="modal-pop-enter bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-nexsel-green-900 px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <h3 id="pricelist-modal-title" className="text-lg sm:text-xl font-bold text-white">
                  Saark Exploration — Complete Product Lineup
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Recent official catalog configurations. Custom HP ratings, switchgear &amp; pricing quoted per site.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAllPricingOpen(false)}
                aria-label="Close price list"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-5 sm:p-6 space-y-6">
              {SAARK_CATALOG_TABS.map((tab) => {
                const cat = SAARK_CATALOG_DATA[tab.id];
                return (
                  <div
                    key={tab.id}
                    className="rounded-xl border border-slate-200 overflow-hidden"
                  >
                    <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <span className="font-bold text-sm text-nexsel-green-900">{cat.title}</span>
                      <span className="text-[11px] font-semibold text-nexsel-orange-600">
                        {cat.specs[1]?.value}
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {cat.models.map((m) => (
                        <div
                          key={m.name}
                          className="px-4 py-2.5 grid grid-cols-3 gap-2 items-center text-xs sm:text-sm"
                        >
                          <span className="font-semibold text-slate-900">{m.name}</span>
                          <span className="text-slate-600 text-center">{m.capacity}</span>
                          <span className="font-bold text-nexsel-green-800 text-right">
                            {m.price}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <a
                href="https://wa.me/919260009191?text=Hello%20Saark%20Exploration%2C%20please%20share%20a%20formal%20quotation%20for%20your%20control%20panels."
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#25d366] hover:bg-[#1fb959] text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Sales
              </a>
              <button
                type="button"
                onClick={() => {
                  setAllPricingOpen(false);
                  onOpenQuote?.(null);
                }}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-nexsel-orange-500 hover:bg-nexsel-orange-600 text-white text-sm font-semibold transition-colors"
              >
                Request Custom Quote
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
