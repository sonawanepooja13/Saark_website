import rawPanels from './panelsManifest.json';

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

export const CATEGORIES = ['All', 'DLC Panels', 'Multi-VFD Panels', 'Internal Wiring', 'IoT & Automation', 'Panels'];

/** Photographs without an entry in KNOWN_PANELS carry a generated caption. `confirm` marks them until SAARK supplies the real one. */
export const PANELS = rawPanels.map((p) => {
  const known = KNOWN_PANELS[p.id];
  const category = known?.category || p.category;
  const meta = CATEGORY_COPY[category] || CATEGORY_COPY.Panels;
  return {
    ...p,
    category,
    title: known?.title || `Automatic Pump Control Panel — Model SE-${String(p.id).padStart(2, '0')}`,
    desc: known?.desc || meta.desc,
    spec: meta.spec,
    app: meta.app,
    confirm: !known,
  };
});
