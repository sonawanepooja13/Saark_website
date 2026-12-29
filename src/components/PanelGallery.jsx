import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  Pause,
  Play,
  ShieldCheck,
  Cpu,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import rawPanels from '../data/panelsManifest.json';

const AUTO_INTERVAL_MS = 2000;

const KNOWN_PANELS = {
  1: { title: 'HMI Touch Screen Pump Monitoring Interface', category: 'IoT & Automation', desc: 'Graphical 4-pump live status interface featuring pressure gauge readout, fault indicators, and system reset controls.' },
  2: { title: '2-Pump Digital Pump Controller Panel (DPC02)', category: 'DLC Panels', desc: 'Compact wall-mounted 2-pump enclosure equipped with DPC02 LCD controller and dual Auto/Manual selector switches.' },
  7: { title: 'Multi-Channel Starter & Relay Control Panel', category: 'Internal Wiring', desc: 'Factory-wired panel housing multi-pump contactors, thermal overload relays, MCBs, and dedicated control terminal rails.' },
  10: { title: 'Fire Pump & Hydrant Control Panel — Exterior', category: 'Panels', desc: 'Heavy-duty red powder-coated multi-section industrial panel engineered for fire hydrant and sprinkler systems.' },
  11: { title: 'Fire Pump Control Panel — Internal Busbar & Starters', category: 'Internal Wiring', desc: 'Precision-mounted copper busbars, contactor banks, and insulated door harnesses inside our fire pump assembly.' },
  12: { title: '2-Pump 7.5 HP DLC Panel — Internal Wiring', category: 'Internal Wiring', desc: 'Neatly dressed ferrule cabling, dual MCBs, contactors, and intelligent Saark controller card on orange backplate.' },
  13: { title: '2-Pump 7.5 HP DLC Panel — Exterior View', category: 'DLC Panels', desc: 'Wall-mounted 2-pump digital logic control panel with DPC/2 display and independent Auto/Manual controls.' },
  14: { title: '2-Pump Multi-VFD Panel (Floor Stand) — Internal', category: 'Internal Wiring', desc: 'Pre-wired dual-pump variable frequency drive cabinet mounted on a sturdy powder-coated steel floor stand.' },
  15: { title: '2-Pump Multi-VFD Panel (Floor Stand) — Exterior', category: 'Multi-VFD Panels', desc: 'Floor-standing HMI touch screen VFD panel designed for constant-pressure booster pump automation.' },
  16: { title: 'DPC02 Digital Pump Controller Module', category: 'DLC Panels', desc: '16x2 backlit LCD pump controller featuring MENU, DEC, INC, and ENTER keys with wireless-ready architecture.' },
  21: { title: '3-Drive Multi-VFD Panel — Internal Assembly', category: 'Internal Wiring', desc: 'Triple VFD cabinet with active cooling fans, clean vertical ducting, MCB protection, and color-coded wiring.' },
  24: { title: 'HMI Touch Screen Panel (Floor Stand) — Exterior', category: 'Multi-VFD Panels', desc: 'Enterprise 7-inch touch panel cabinet engineered for automated monitoring and multi-pump control.' },
  25: { title: 'Single-VFD Pump Panel — Internal Architecture', category: 'Internal Wiring', desc: 'Heavy-duty floor-stand panel integrating variable frequency drive, MCB distribution, and door-mounted PCB controller.' },
  26: { title: '3-Pump Multi-VFD Panel (Floor Stand) — Internal', category: 'Internal Wiring', desc: 'Three-pump automated control assembly featuring structured relay banks, isolation switch, and organized trunking.' },
  27: { title: '3-Pump Multi-VFD Panel (Floor Stand) — Exterior', category: 'Multi-VFD Panels', desc: 'Triple-pump floor-standing booster panel with touch HMI interface and three independent pump selectors.' },
  28: { title: 'Ultra Wireless Water Level Meter (UWWM-01)', category: 'IoT & Automation', desc: 'Non-contact stainless submersible sensor unit with Sensor, Internet, and BMS telemetry status indicators.' },
  29: { title: '3-Pump HMI Control Panel — Exterior View', category: 'Multi-VFD Panels', desc: 'Floor-standing 3-pump cabinet featuring HMI display, phase/run indicators, and rotary isolation handle.' },
  30: { title: 'Heavy-Duty Multi-Pump VFD Panel — Internal', category: 'Internal Wiring', desc: 'Industrial triple-row contactor bank, VFD drive, and door-mounted logic board with full circuit protection.' },
  31: { title: '2-Pump HMI Booster Panel (Stand) — Exterior', category: 'Multi-VFD Panels', desc: 'Compact floor-mounted 2-pump HMI automation panel with dual selector switches and side ventilation louvers.' },
  32: { title: '2-Pump VFD Panel with HME2 Card — Internal', category: 'Internal Wiring', desc: 'Dual-pump VFD panel incorporating dedicated HME2 relay card, MCB row, and ferrule-labelled terminals.' },
  37: { title: '4-Pump Digital Logic Control Panel (DPC02)', category: 'DLC Panels', desc: 'Textured powder-coated enclosure controlling up to four pumps with independent MAN/OFF/AUTO switches.' },
  45: { title: '4-Pump Hydropneumatic Skid with HMI Panel', category: 'Multi-VFD Panels', desc: 'Complete plug-and-play stainless steel 4-pump booster skid coupled with automated HMI control cabinet.' },
  47: { title: 'On-Site Multi-Section Pump Room Installation', category: 'Panels', desc: 'Commissioned multi-door HMI control panel assembly connected to vertical multistage pump manifolds.' },
  54: { title: 'Saark BMS Mobile App — Multi-Site Dashboard', category: 'IoT & Automation', desc: 'Live Android/iOS application dashboard tracking residential, commercial, and hospital installations.' },
  61: { title: 'Saark BMS — Building Overview Dashboard', category: 'IoT & Automation', desc: 'Centralized web & app dashboard tracking OHT filling pumps, raw/treated water tanks, booster pressure, lifts, DG, AC, and fire systems.' },
  62: { title: 'Saark BMS — Booster Pump Live Control Screen', category: 'IoT & Automation', desc: 'Real-time 3-phase voltage (R/Y/B), pressure bar telemetry, pump delay settings, fault reset timers, and live tank animations.' },
  63: { title: 'Saark BMS — OHT Tank Level & Valve Monitor', category: 'IoT & Automation', desc: 'Live overhead tank percentage gauge with wireless sensor connection status, motorized valve control, and Auto/Manual switching.' },
  64: { title: 'Danfoss iC2 VFD Panel — Internal Engineering', category: 'Internal Wiring', desc: 'Integrated Danfoss iC2 drive paired with Saark controller, relay card, and full MCCB/MCB protection.' },
  67: { title: 'DLC 10 HP Panel with Indicators — Internal', category: 'Internal Wiring', desc: 'Precision-wired 10 HP digital logic pump starter cabinet designed for reliable continuous duty.' },
  68: { title: 'DLC 10 HP Panel with Indicators — Exterior', category: 'DLC Panels', desc: '10 HP automatic pump control panel with DPC display, Auto/Manual selectors, and amber status indicators.' },
  69: { title: '5-Controller Outdoor DLC Panel — Internal', category: 'Internal Wiring', desc: 'Weatherproof dual-door outdoor cabinet housing five synchronized controller units and contactor bays.' },
  70: { title: 'Weatherproof Outdoor 5-Controller DLC Panel', category: 'DLC Panels', desc: 'IP-rated outdoor enclosure with rain canopy and viewing glass showcasing five digital pump controllers.' },
  71: { title: 'IoT Water & Valve Automation Architecture', category: 'IoT & Automation', desc: 'End-to-end schematic connecting TDS/level monitoring, valve automation, flow sensing, pumps, and cloud apps.' },
};

const CATEGORY_COPY = {
  'DLC Panels': {
    desc: 'Engineered for automated single to multi-pump operation with built-in dry run, phase reversal, and voltage protection.',
    spec: 'Auto / Manual · Modbus Ready',
    app: 'Booster & Hydropneumatic Pumps',
  },
  'Multi-VFD Panels': {
    desc: 'Floor-mounted variable frequency drive panels maintaining constant line pressure while reducing power consumption.',
    spec: 'Constant Pressure · Energy Saving',
    app: 'High-Rise Buildings & Townships',
  },
  'Internal Wiring': {
    desc: 'Pre-wired industrial assemblies featuring branded MCB/MCCB protection, organized ferrule cabling, and relay cards.',
    spec: 'Quality Inspected · Pre-Wired',
    app: 'Commercial & Industrial Pump Rooms',
  },
  'IoT & Automation': {
    desc: 'Unified remote monitoring architecture integrating water level, flow, TDS sensing, valves, and mobile dashboards.',
    spec: 'Web + Android / iOS BMS',
    app: 'Smart Building Water Management',
  },
  Panels: {
    desc: 'Heavy-duty powder-coated enclosures fabricated under strict quality norms for long-term industrial reliability.',
    spec: 'IP-Rated Enclosure · Built in Pune',
    app: 'STP, WTP, RO & Fire Systems',
  },
};

const CATEGORIES = ['All', 'DLC Panels', 'Multi-VFD Panels', 'Internal Wiring', 'IoT & Automation', 'Panels'];

export default function PanelGallery() {
  const panels = useMemo(
    () =>
      rawPanels.map((p) => {
        const known = KNOWN_PANELS[p.id];
        const category = known?.category || p.category;
        const meta = CATEGORY_COPY[category] || CATEGORY_COPY.Panels;
        const displayTitle =
          known?.title ||
          `Automatic Pump Control Panel — Model SE-${String(p.id).padStart(2, '0')}`;
        const displayDesc = known?.desc || meta.desc;
        return {
          ...p,
          category,
          displayTitle,
          displayDesc,
          spec: meta.spec,
          app: meta.app,
        };
      }),
    []
  );

  const [category, setCategory] = useState('All');
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [progressKey, setProgressKey] = useState(0);
  const [bmsVisible, setBmsVisible] = useState(false);
  const trackRef = useRef(null);
  const bmsRef = useRef(null);

  useEffect(() => {
    const el = bmsRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setBmsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const filtered = useMemo(
    () => (category === 'All' ? panels : panels.filter((p) => p.category === category)),
    [panels, category]
  );

  const safeFeaturedIdx = featuredIdx % Math.max(1, filtered.length);
  const activeSlide = filtered[safeFeaturedIdx];

  const scrollTrackToIndex = useCallback((idx) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector(`[data-thumb-idx="${idx}"]`);
    if (card) {
      const left = Math.max(0, card.offsetLeft - track.offsetWidth / 2 + card.offsetWidth / 2);
      track.scrollTo({ left, behavior: 'smooth' });
    }
  }, []);

  const goTo = useCallback(
    (idx) => {
      const total = filtered.length;
      if (total === 0) return;
      const nextIdx = (idx + total) % total;
      setFeaturedIdx(nextIdx);
      setProgressKey((k) => k + 1);
      scrollTrackToIndex(nextIdx);
    },
    [filtered.length, scrollTrackToIndex]
  );

  const nextSlide = useCallback(() => goTo(safeFeaturedIdx + 1), [goTo, safeFeaturedIdx]);
  const prevSlide = useCallback(() => goTo(safeFeaturedIdx - 1), [goTo, safeFeaturedIdx]);

  // Continuous 2-second auto-advance (unless paused or lightbox is open)
  useEffect(() => {
    if (!isPlaying || lightboxIdx !== null || filtered.length <= 1) return undefined;
    const timer = setInterval(() => {
      setFeaturedIdx((curr) => {
        const nextIdx = (curr + 1) % filtered.length;
        setProgressKey((k) => k + 1);
        scrollTrackToIndex(nextIdx);
        return nextIdx;
      });
    }, AUTO_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isPlaying, lightboxIdx, filtered.length, scrollTrackToIndex]);

  useEffect(() => {
    if (lightboxIdx === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) => (i - 1 + filtered.length) % filtered.length);
      }
      if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i + 1) % filtered.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filtered.length]);

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setFeaturedIdx(0);
    setProgressKey((k) => k + 1);
    if (trackRef.current) trackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
  };

  return (
    <section id="panel-gallery" className="py-16 lg:py-24 bg-gray-50 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-nexsel-green-700 uppercase tracking-wider mb-2">
              <Layers className="w-4 h-4" />
              Manufacturing Showcase
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Our Control Panels &amp; Installations
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-gray-600">
              Live showcase of {panels.length} engineered pump control panels, internal wiring
              assemblies, and commissioned sites manufactured by Saark Exploration Pvt. Ltd.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => setIsPlaying((v) => !v)}
              aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-gray-200 hover:border-nexsel-green-500 text-xs sm:text-sm font-semibold text-gray-700 shadow-sm transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 text-nexsel-green-700" />
              ) : (
                <Play className="w-4 h-4 text-nexsel-orange-500" />
              )}
              <span>{isPlaying ? 'Auto: 2s' : 'Paused'}</span>
            </button>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous panel"
              className="w-10 h-10 rounded-full bg-nexsel-green-700 hover:bg-nexsel-green-800 text-white flex items-center justify-center shadow-sm transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next panel"
              className="w-10 h-10 rounded-full bg-nexsel-green-700 hover:bg-nexsel-green-800 text-white flex items-center justify-center shadow-sm transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {CATEGORIES.map((cat) => {
            const count =
              cat === 'All' ? panels.length : panels.filter((p) => p.category === cat).length;
            if (cat !== 'All' && count === 0) return null;
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? 'bg-nexsel-green-700 text-white shadow-sm'
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-nexsel-green-400 hover:text-nexsel-green-700'
                }`}
              >
                {cat}{' '}
                <span className={active ? 'text-nexsel-green-200' : 'text-gray-400'}>({count})</span>
              </button>
            );
          })}
        </div>

        {/* Featured 2-Second Animated Spotlight Card */}
        {activeSlide && (
          <div className="relative bg-white rounded-3xl border border-gray-200 shadow-lg overflow-hidden mb-8">
            <div className="grid lg:grid-cols-12 items-stretch">
              {/* Left Animated Image Frame */}
              <div className="lg:col-span-7 relative bg-gradient-to-br from-gray-50 via-white to-gray-100 h-[340px] sm:h-[420px] lg:h-[460px] flex items-center justify-center p-6 sm:p-10 overflow-hidden">
                <img
                  key={`img-${activeSlide.id}-${progressKey}`}
                  src={activeSlide.src}
                  alt={activeSlide.displayTitle}
                  onClick={() => setLightboxIdx(safeFeaturedIdx)}
                  className="max-h-full max-w-full object-contain cursor-zoom-in drop-shadow-md panel-img-enter"
                />
                <button
                  type="button"
                  onClick={() => setLightboxIdx(safeFeaturedIdx)}
                  aria-label="Zoom panel image"
                  className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/75 hover:bg-slate-900 text-white text-xs font-medium backdrop-blur-sm transition-colors"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  Zoom
                </button>
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 border border-gray-200 text-gray-800 text-xs font-bold shadow-sm tabular-nums">
                  {safeFeaturedIdx + 1} / {filtered.length}
                </span>
              </div>

              {/* Right Structured Executive Content */}
              <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between bg-slate-900 text-white">
                <div key={`txt-${activeSlide.id}-${progressKey}`} className="panel-text-enter">
                  <span className="inline-block px-3 py-1 rounded-full bg-nexsel-orange-500 text-white text-xs font-bold uppercase tracking-wider mb-4">
                    {activeSlide.category}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold leading-snug">
                    {activeSlide.displayTitle}
                  </h3>
                  <p className="mt-3.5 text-sm sm:text-base text-gray-300 leading-relaxed">
                    {activeSlide.displayDesc}
                  </p>

                  <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                    <div className="flex items-center gap-2.5 text-sm text-gray-200">
                      <Cpu className="w-4 h-4 text-nexsel-orange-400 flex-shrink-0" />
                      <span>
                        <strong className="text-white">Specs:</strong> {activeSlide.spec}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 text-sm text-gray-200">
                      <CheckCircle2 className="w-4 h-4 text-sky-400 flex-shrink-0" />
                      <span>
                        <strong className="text-white">Application:</strong> {activeSlide.app}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 text-sm text-gray-200">
                      <ShieldCheck className="w-4 h-4 text-nexsel-green-400 flex-shrink-0" />
                      <span>Quality Tested by Saark Exploration Pvt. Ltd.</span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-nexsel-orange-500 hover:bg-nexsel-orange-600 text-white text-sm font-semibold transition-colors shadow-md"
                  >
                    Request Quote
                  </a>
                  <span className="text-xs text-gray-400">
                    {isPlaying && lightboxIdx === null ? 'Auto-moving every 2s' : 'Slideshow paused'}
                  </span>
                </div>
              </div>
            </div>

            {/* 2-second animated progress bar */}
            <div className="h-1 w-full bg-gray-200 overflow-hidden">
              {isPlaying && lightboxIdx === null && (
                <div
                  key={`${progressKey}-${category}`}
                  className="h-full bg-gradient-to-r from-nexsel-green-600 to-nexsel-orange-500 gallery-progress-bar"
                />
              )}
            </div>
          </div>
        )}

        {/* Synchronized Horizontal Thumbnail Strip */}
        <div
          ref={trackRef}
          className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
        >
          {filtered.map((item, idx) => {
            const isActive = idx === safeFeaturedIdx;
            return (
              <button
                key={item.id}
                data-thumb-idx={idx}
                type="button"
                onClick={() => goTo(idx)}
                className={`snap-start flex-shrink-0 w-[165px] sm:w-[195px] bg-white rounded-xl overflow-hidden border-2 transition-all duration-300 text-left ${
                  isActive
                    ? 'border-nexsel-orange-500 shadow-lg -translate-y-0.5'
                    : 'border-gray-200 hover:border-nexsel-green-400 opacity-85 hover:opacity-100'
                }`}
              >
                <div className="h-28 bg-white p-2 flex items-center justify-center">
                  <img
                    src={item.src}
                    alt={item.displayTitle}
                    loading="lazy"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="px-2.5 py-2 border-t border-gray-100 bg-gray-50">
                  <p className="text-[11px] font-bold text-gray-800 truncate">
                    {item.displayTitle}
                  </p>
                  <p className="text-[10px] text-nexsel-green-700 font-medium">{item.category}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Optional Expandable Full Grid */}
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setShowGrid((v) => !v)}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-white border border-gray-300 hover:border-nexsel-green-600 text-gray-800 hover:text-nexsel-green-700 font-semibold text-sm shadow-sm transition-colors"
          >
            {showGrid ? 'Hide Full Photo Grid' : `Browse All ${filtered.length} Photos in Grid`}
          </button>
        </div>

        {showGrid && (
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-nexsel-green-300 transition-all duration-300 flex flex-col text-left"
              >
                <div className="relative h-48 w-full bg-white p-3 flex items-center justify-center overflow-hidden">
                  <img
                    src={item.src}
                    alt={item.displayTitle}
                    loading="lazy"
                    className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <ZoomIn className="w-4 h-4" />
                  </span>
                </div>
                <div className="px-3.5 py-3 border-t border-gray-100 bg-gray-50/60">
                  <p className="text-xs font-bold text-gray-800 truncate">{item.displayTitle}</p>
                  <p className="text-[11px] text-nexsel-green-700 font-medium mt-0.5">
                    {item.category}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Featured Full-Width BMS Live Dashboard Showcase */}
      <div ref={bmsRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="bg-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl overflow-hidden border border-slate-800">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <span
                className={`inline-block px-3 py-1 rounded-full bg-nexsel-orange-500 text-white text-xs font-bold uppercase tracking-wider mb-3 ${
                  bmsVisible ? 'text-reveal-up text-delay-1' : 'text-reveal-hidden'
                }`}
              >
                Live BMS Software
              </span>
              <h3
                className={`text-2xl sm:text-3xl font-bold ${
                  bmsVisible ? 'text-reveal-up text-delay-2' : 'text-reveal-hidden'
                }`}
              >
                Building Management System (BMS) Dashboard
              </h3>
              <p
                className={`mt-2 text-sm sm:text-base text-gray-300 max-w-2xl ${
                  bmsVisible ? 'text-reveal-up text-delay-3' : 'text-reveal-hidden'
                }`}
              >
                Monitor pumps, water tank levels, pressure, voltage, valves, lifts, DG, AC, and
                fire alarms in real time from any desktop or mobile device.
              </p>
            </div>
            <a
              href="#contact"
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-slate-900 hover:bg-nexsel-orange-500 hover:text-white text-sm font-semibold transition-colors flex-shrink-0 ${
                bmsVisible ? 'text-reveal-up text-delay-4' : 'text-reveal-hidden'
              }`}
            >
              Request BMS Demo
            </a>
          </div>

          <div className="grid lg:grid-cols-3 gap-5">
            {[
              {
                src: '/images/panels/panel-61.png',
                title: 'Building Overview Dashboard',
                subtitle: 'Tanks · Pumps · Lift · DG · Fire Alarm',
              },
              {
                src: '/images/panels/panel-62.png',
                title: 'Booster Pump Live Control',
                subtitle: '410V R/Y/B · 3.3 bar · Auto/Manual',
              },
              {
                src: '/images/panels/panel-63.png',
                title: 'OHT Tank Level Monitor',
                subtitle: 'Live Level % · Valve Status · Online',
              },
            ].map((bms, idx) => (
              <div
                key={bms.src}
                style={{ animationDelay: `${260 + idx * 120}ms` }}
                className={`group bg-slate-800/80 rounded-2xl overflow-hidden border border-white/10 hover:border-nexsel-orange-500/70 transition-all duration-300 shadow-lg hover:-translate-y-1 ${
                  bmsVisible ? 'text-reveal-up' : 'text-reveal-hidden'
                }`}
              >
                <div className="h-48 sm:h-52 bg-slate-950 p-2 flex items-center justify-center overflow-hidden">
                  <img
                    src={bms.src}
                    alt={bms.title}
                    className="max-h-full max-w-full object-contain rounded-lg transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="px-4 py-3.5 border-t border-white/10">
                  <p className="text-sm font-bold text-white transition-colors group-hover:text-nexsel-orange-400">
                    {bms.title}
                  </p>
                  <p className="text-xs text-nexsel-orange-400 mt-0.5">{bms.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full-Resolution Lightbox Modal */}
      {lightboxIdx !== null && filtered[lightboxIdx] && (
        <div
          className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 mb-3">
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-bold text-gray-900 truncate">
                  {filtered[lightboxIdx].displayTitle}
                </h3>
                <p className="text-xs text-nexsel-green-700 font-medium">
                  {filtered[lightboxIdx].category} &middot; {lightboxIdx + 1} / {filtered.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close lightbox"
                className="p-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-gray-50 rounded-xl flex items-center justify-center h-[60vh] sm:h-[68vh] p-3">
              <img
                src={filtered[lightboxIdx].src}
                alt={filtered[lightboxIdx].displayTitle}
                className="max-h-full max-w-full object-contain"
              />
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((i) => (i - 1 + filtered.length) % filtered.length)
                }
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIdx((i) => (i + 1) % filtered.length)}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
