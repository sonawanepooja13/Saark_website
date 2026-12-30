export const SOCIAL_LINKS = [
  { name: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/PumpControlUnit' },
  { name: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@saarkexplorationpvtltd7911' },
  { name: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/saarkexploration/' },
  { name: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/saark-exploration-pvt-ltd-820602217/' },
];

/** The header keeps only the essentials; every other section is reached by scrolling. */
export const NAV_ITEMS = [
  { label: 'Home', href: '#top' },
  {
    label: 'Products',
    mega: true,
    children: [
      { label: 'DLC Pump Controllers', desc: '1 to 4 Pump Digital Logic Panels', href: '#products', product: 'fixed-speed-panels' },
      { label: 'Multi-VFD Control Panels', desc: '2 & 3 Pump Floor-Stand VFD Systems', href: '#products', product: '2-pump-multi-vfd-panel' },
      { label: 'HMI Touch Screen Panels', desc: '7" Interactive SCADA & Cloud Control', href: '#products', product: '2-pump-single-vfd-panel' },
      { label: 'Outdoor DLC Panels', desc: 'Weatherproof Multi-Controller Enclosures', href: '#products', product: 'outdoor-panels' },
      { label: 'Fire Pump Control Panels', desc: 'Heavy-Duty Hydrant & Sprinkler Panels', href: '#products', product: 'fire-fighting-panel' },
      { label: 'Ultrasonic Water Meter', desc: 'Wireless Non-Contact Level Sensors', href: '#products', product: 'ultrasonic-level-controller' },
      { label: 'Valve & IoT Automation', desc: 'Full Building Management Platform', href: '#products', product: 'building-management-system' },
    ],
  },
  { label: 'About', href: '#/about' },
  { label: 'Contact', href: '#contact' },
];

/** Customer and staff portals, listed in the footer only. */
export const PORTAL_LINKS = [
  { label: 'BMS Portal', href: 'https://bms.saark.in' },
  { label: 'Residents Portal', href: 'https://residents.saark.in' },
  { label: 'ERP Portal', href: 'https://erp.saark.in' },
];

export const STATS = [
  { target: 500, separator: true, suffix: '+', label: 'Successful Installations' },
  { target: 50, separator: false, suffix: '+', label: 'Products & Models' },
  { target: 9, separator: false, suffix: '+', label: 'Years Manufacturing' },
  { target: 12, separator: false, suffix: '+', label: 'Years R&D Legacy' },
  { target: 24, separator: false, suffix: '/7', still: true, label: 'Technical Support' },
  { target: 2, separator: false, suffix: ' Yr', still: true, label: 'Standard Warranty' },
];

export const INDUSTRIES = [
  {
    title: 'Residential High-Rise & Townships',
    project: 'VJ Indilife Wakad, Pune',
    tag: 'Booster & VFD',
    desc: 'Hydropneumatic booster pumps, UGT/OHT level automation, and constant-pressure VFD control.',
    image: '/images/saark/hero-8.webp',
    icon: 'building',
    isCutout: false,
    gallery: [
      { src: '/images/saark/hero-8.webp', caption: '4-Pump Hydropneumatic Skid with HMI Control Panel' },
      { src: '/images/saark/industry-highrise.webp', caption: 'High-Rise Residential Township Project Overview' },
      { src: '/images/brochure/site-21.webp', caption: 'On-Site 3-Pump Stainless Steel Skid Commissioning' },
      { src: '/images/brochure/site-18.webp', caption: 'Booster Pump Room & Pressure Vessel Integration' },
    ],
  },
  {
    title: 'STP, WTP & RO Water Plants',
    project: 'Solitaire Commercial Site, Pune',
    tag: 'Water Treatment',
    desc: 'Automated filtration cycles, valve actuation, raw & treated tank monitoring, and fault protection.',
    image: '/images/brochure/site-11.webp',
    icon: 'droplets',
    isCutout: false,
    gallery: [
      { src: '/images/brochure/site-11.webp', caption: '3-Door HMI Control Panel & Blue Manifold System' },
      { src: '/images/saark/scene-stp-wtp.webp', caption: 'Automated STP / WTP Filtration Plant Room' },
      { src: '/images/brochure/site-23.webp', caption: 'Pump Performance Test Bed & Flow Header' },
      { src: '/images/brochure/site-22.webp', caption: 'Transfer & Auxiliary Multi-Pump Header Room' },
    ],
  },
  {
    title: 'Commercial IT Parks & Offices',
    project: 'Gera Imperium, Pune',
    tag: 'Commercial BMS',
    desc: 'Commissioned multi-section HMI & Multi-VFD pump panels engineered for 24/7 facility uptime.',
    image: '/images/saark/industry-hmi.webp',
    icon: 'office',
    isCutout: false,
    gallery: [
      { src: '/images/saark/industry-hmi.webp', caption: 'HMI Touch Screen Panel — Industrial View' },
      { src: '/images/saark/hmi-panel-stand.webp', caption: '7" HMI Floor-Stand Control Cabinet (Exterior)' },
      { src: '/images/brochure/site-09.webp', caption: 'Triple-VFD Panel — Internal Drives & Relay Card' },
      { src: '/images/brochure/site-03.webp', caption: 'Danfoss iC2 VFD Panel — Pre-Wired Assembly' },
    ],
  },
  {
    title: 'Hospitals & Healthcare Facilities',
    project: 'Ashirwad Hospital, Mumbai',
    tag: 'Healthcare',
    desc: 'Redundant multi-controller outdoor & indoor panels built for uninterrupted critical water supply.',
    image: '/images/saark/industry-outdoor.webp',
    icon: 'hospital',
    isCutout: false,
    gallery: [
      { src: '/images/saark/industry-outdoor.webp', caption: 'Weatherproof 5-Controller Outdoor DLC Panel' },
      { src: '/images/saark/dlc-outdoor-inside.webp', caption: 'Internal Busbar, MCB & 5-Controller Bay' },
      { src: '/images/saark/scene-pump-room.webp', caption: 'Redundant Stainless Multistage Booster Pumps' },
      { src: '/images/brochure/site-27.webp', caption: 'Phase-Monitored 3-Pump Booster Installation' },
    ],
  },
  {
    title: 'Industrial Fire Safety Systems',
    project: 'Tower 48 & 49 Fire System, Pune',
    tag: 'Fire + Web BMS',
    desc: 'Heavy-duty hydrant & sprinkler pump control panels with live laptop BMS monitoring.',
    image: '/images/saark/industry-fire.webp',
    icon: 'flame',
    isCutout: false,
    gallery: [
      { src: '/images/saark/industry-fire.webp', caption: 'Heavy-Duty Red Fire Pump & Hydrant Panel' },
      { src: '/images/saark/fire-pump-inside.webp', caption: 'Internal Copper Busbars & Starters Assembly' },
      { src: '/images/brochure/site-12.webp', caption: 'Fire Pump Room Connected to Live Laptop BMS' },
      { src: '/images/brochure/site-13.webp', caption: 'Real-Time Fire System Monitoring on Mobile App' },
    ],
  },
  {
    title: 'Smart Building BMS Infrastructure',
    project: 'Ascent Towers, Pune',
    tag: 'Mobile & Cloud BMS',
    desc: 'Real-time mobile & web dashboards uniting tanks, booster pumps, pressure & fault alarms.',
    image: '/images/brochure/site-31.webp',
    icon: 'cpu',
    isCutout: true,
    gallery: [
      { src: '/images/brochure/site-31.webp', caption: 'Fire Fighting Live Web BMS — Pressure & Zones' },
      { src: '/images/panels/panel-61.webp', caption: 'Building Overview Dashboard (Tanks, Lift, DG, AC)' },
      { src: '/images/panels/panel-62.webp', caption: 'Booster Pump Live Control (410V · 3.3 bar)' },
      { src: '/images/panels/panel-63.webp', caption: 'OHT Tank Level Monitor & Valve Auto/Manual' },
    ],
  },
];

export const SAARK_CATALOG_TABS = [
  { id: 'single-vfd', name: 'Single VFD Panels', shortName: 'Single VFD' },
  { id: 'multi-vfd', name: 'Multi-VFD & HVAC', shortName: 'Multi-VFD' },
  { id: 'fixed-speed', name: 'Fixed Speed (DPC)', shortName: 'Fixed DPC' },
  { id: 'treatment', name: 'STP / WTP & RO', shortName: 'STP & RO' },
  { id: 'fire', name: 'Fire Fighting', shortName: 'Fire Panel' },
  { id: 'iot-sensors', name: 'Sensors & IoT BMS', shortName: 'IoT & Level' },
];

export const SAARK_CATALOG_DATA = {
  'single-vfd': {
    title: 'Single VFD Control Panels',
    tagline: 'Constant-Pressure Automation · 0.5 to 50 HP+ (Up to 4 Pumps)',
    description:
      'Variable frequency drive pump control panels featuring a 7" HMI touch screen, live pressure display, duty/standby equalization, optional OLR + SPP bypass provision, and RS-485 Modbus / IoT connectivity.',
    image: '/images/saark/hmi-panel-stand.webp',
    altImage: '/images/saark/vfd-drive-inside.webp',
    mainLabel: 'Outside View',
    altLabel: 'Inside Wiring',
    panelBg: 'from-brand-navy-900 via-brand-navy-800 to-brand-navy-700',
    isDarkScreen: false,
    specs: [
      { label: 'Operating Voltage', value: '415V AC, 3-Ph, 50 Hz' },
      { label: 'Motor Capacity', value: '0.5 – 50 HP+ (Up to 4 Pumps)' },
      { label: 'Enclosure Rating', value: 'IP41 / IP55 Powder Coated' },
      { label: 'Communication', value: 'RS-485 Modbus RTU / IoT' },
    ],
    features: [
      '7" HMI Touch Screen & Live Pressure',
      'Duty / Standby Pump Equalization',
      'Voltage, Current & Dry-Run Protection',
      'Next Pump ON & Max ON Delay Timers',
      'Optional Bypass with OLR & SPP',
      'Plug & Play IoT BMS Connectivity',
    ],
    models: [
      { name: '2 Pump Single VFD Panel', capacity: '0.5–50 HP+ · 7" HMI', price: 'Request Quote' },
      { name: '2 Pump Single VFD w/ Indicator', capacity: 'Phase Lamps · Rotary Isolator', price: 'Request Quote' },
      { name: '2 Pump 25 HP w/ Bypass', capacity: '25 HP · OLR & SPP Bypass', price: 'Request Quote' },
      { name: '3 Pump 20 HP Single VFD', capacity: '20 HP · Rotary Switch', price: 'Request Quote' },
      { name: '2 Pump 5 HP Single VFD', capacity: '5 HP · Floor-Stand Skid', price: 'Request Quote' },
    ],
  },
  'multi-vfd': {
    title: 'Multi-VFD & HVAC Control Panels',
    tagline: 'Independent Multi-Drive Control · 0.5 to 75 HP+ (Up to 6 Drives)',
    description:
      'Dedicated multi-drive cabinets for simultaneous constant-pressure boosting, chilled water, and condenser pump loops. Includes dual/triple/6-drive layouts, cooling fans, onboard data logging, and mobile/desktop IoT integration.',
    image: '/images/saark/vfd-3pump-outside.webp',
    altImage: '/images/brochure/site-07.webp',
    mainLabel: 'Outside View',
    altLabel: '6-Drive Interior',
    panelBg: 'from-brand-navy-950 via-brand-navy-900 to-brand-navy-700',
    isDarkScreen: false,
    specs: [
      { label: 'Operating Voltage', value: '415V AC, 3-Ph, 50 Hz' },
      { label: 'Motor Capacity', value: '1.0 – 75 HP+ (Up to 6 Drives)' },
      { label: 'Application', value: 'Booster / Chilled / Condenser' },
      { label: 'Data Logging', value: 'Onboard HMI + Cloud IoT' },
    ],
    features: [
      'Simultaneous Multi-VFD Operation',
      'Dedicated Cooling Fans & Louvers',
      'Onboard Operational Data Logging',
      'RS-485 Modbus / Mobile & Desktop',
      'Password Security & Alarm Suite',
      'Plug & Play Drive Maintenance',
    ],
    models: [
      { name: '2 Pump Multi-VFD Panel', capacity: '0.5–50 HP+ · Up to 6 Pumps', price: 'Request Quote' },
      { name: '3 Pump Multi-VFD Panel', capacity: '0.5–50 HP+ · Triple VFD', price: 'Request Quote' },
      { name: 'HVAC 4 Pump Multi-VFD', capacity: '1.0–75 HP+ · HMI Data Log', price: 'Request Quote' },
      { name: 'HVAC 5 Pump Multi-VFD', capacity: 'Dual-Door · 5 Drives', price: 'Request Quote' },
      { name: 'HVAC 6 Pump Multi-VFD', capacity: 'Dual-Door · 6 Drives', price: 'Request Quote' },
    ],
  },
  'fixed-speed': {
    title: 'Fixed Speed Control Panels (DPC)',
    tagline: '16x2 Alphanumeric LCD Controller · 0.5 to 50 HP+ (1 to 4 Pumps)',
    description:
      'Compact microprocessor-based fixed-speed pump panels featuring Saark DPC controllers, one-button parameter save, dry-run/phase protection, OLR/SPP options, and IP55 weatherproof outdoor enclosures with rain canopies.',
    image: '/images/saark/dlc-2pump-outside.webp',
    altImage: '/images/saark/dlc-2pump-inside.webp',
    mainLabel: 'Outside View',
    altLabel: 'Inside Wiring',
    panelBg: 'from-slate-900 via-brand-navy-900 to-brand-navy-800',
    isDarkScreen: false,
    specs: [
      { label: 'Operating Voltage', value: '415V AC, 3-Ph, 50 Hz' },
      { label: 'Motor Capacity', value: '0.5 – 50 HP+ (1 to 4 Pumps)' },
      { label: 'Interface', value: '16x2 Backlit LCD + Rotary' },
      { label: 'Enclosure', value: 'IP41 Indoor / IP55 Outdoor' },
    ],
    features: [
      'Alphanumeric 16x2 LCD Display',
      'One-Button Save & Password Lock',
      'Dry-Run, Overload & Phase Loss',
      'OLR & SPP Protection Options',
      'Outdoor Rain Canopy & Gasket',
      'RS-485 Modbus RTU / IoT Ready',
    ],
    models: [
      { name: '2 Pump Fixed Speed Panel', capacity: '0.5–50 HP+ · DPC LCD', price: 'Request Quote' },
      { name: '3 Pump Fixed Speed Panel', capacity: '3 Pumps · Auto / Manual', price: 'Request Quote' },
      { name: '4 Pump Fixed Speed Panel', capacity: '4 Pumps · Duty Equalization', price: 'Request Quote' },
      { name: '3 Pump w/ OLR & SPP', capacity: 'OLR, SPP & Pilot Lamps', price: 'Request Quote' },
      { name: 'Outdoor Weatherproof Panel', capacity: 'IP55 Canopy · Double Door', price: 'Request Quote' },
    ],
  },
  treatment: {
    title: 'STP / WTP & RO IoT Control Panels',
    tagline: 'Automated Treatment Plants · WLC Float Logic & Cloud Diagnostics',
    description:
      'Purpose-built control panels for sewage treatment plants, water treatment plants, and RO raw/high-pressure pump rooms. Integrates WLC float logic, HMI data logging, IP54 protection, and live mobile/web IoT alerts.',
    image: '/images/brochure/site-08.webp',
    altImage: '/images/saark/dlc-outdoor-outside.webp',
    mainLabel: 'RO / STP Interior',
    altLabel: 'Outdoor Enclosure',
    panelBg: 'from-brand-navy-900 via-slate-900 to-brand-navy-800',
    isDarkScreen: false,
    specs: [
      { label: 'Operating Voltage', value: '415V 3-Ph / 230V 1-Ph' },
      { label: 'Motor Capacity', value: '0.5–20 HP+ (RO) · 50 HP+ (STP)' },
      { label: 'Control Logic', value: 'WLC Float + Process Timers' },
      { label: 'Enclosure & IoT', value: 'IP54 · Mobile & Web IoT' },
    ],
    features: [
      'WLC Float Logic for Raw & Treated',
      'RO Raw & High-Pressure Pump Control',
      'HMI Data Logging & Run Hours',
      'Dry-Run, Overflow & Phase Safety',
      'Live Mobile & Desktop IoT Alerts',
      'IP54 Dust & Splash Protection',
    ],
    models: [
      { name: 'STP / WTP Control Panel', capacity: '0.5–50 HP+ · Up to 4 Pumps', price: 'Request Quote' },
      { name: 'RO IoT Control Panel', capacity: '0.5–20 HP+ · 1-Ph / 3-Ph', price: 'Request Quote' },
      { name: 'Outdoor Multi-Controller Panel', capacity: 'Up to 5 DPC · IP55', price: 'Request Quote' },
      { name: 'Custom Treatment Skid Panel', capacity: 'Site-Specific HP & Sensors', price: 'Request Quote' },
    ],
  },
  fire: {
    title: 'Fire Fighting Control Panels',
    tagline: 'Hydrant, Sprinkler, Jockey & Diesel Auto-Crank · Live BMS Ready',
    description:
      'Heavy-duty signal red multi-compartment control panels engineered for critical fire safety systems. Supports electric hydrant/sprinkler pumps, jockey automation, 12/24V DC diesel engine auto-crank, and real-time BMS pressure telemetry.',
    image: '/images/saark/fire-pump-panel.webp',
    altImage: '/images/saark/fire-pump-inside.webp',
    mainLabel: 'Outside View',
    altLabel: 'Inside Busbars',
    panelBg: 'from-brand-navy-950 via-brand-navy-800 to-slate-900',
    isDarkScreen: false,
    specs: [
      { label: 'Power Supply', value: '415V AC + 12/24V DC Engine' },
      { label: 'Pump Support', value: 'Hydrant · Sprinkler · Jockey' },
      { label: 'Activation', value: 'Line Pressure Switches' },
      { label: 'BMS Link', value: 'Live Pressure & Status Feed' },
    ],
    features: [
      'Dedicated Busbars & Compartments',
      'Diesel Engine Auto-Crank / Rest',
      'Jockey Pump Stop Delay Timer',
      'LED Annunciator & R/Y/B Lamps',
      'High-Current Screw Terminals',
      'Live Fire Panel BMS Integration',
    ],
    models: [
      { name: 'Electric Hydrant & Sprinkler', capacity: '415V AC 3-Ph · Main Pump', price: 'Request Quote' },
      { name: 'Jockey Pump Control Panel', capacity: 'Pressure Switch Automation', price: 'Request Quote' },
      { name: 'Diesel Auto-Crank Panel', capacity: '12/24V DC · Safety Logic', price: 'Request Quote' },
      { name: 'Multi-Section Fire + BMS', capacity: 'Combined Live Web & App', price: 'Request Quote' },
    ],
  },
  'iot-sensors': {
    title: 'Water Level Controllers & IoT BMS',
    tagline: 'Ultrasonic (UWWM-01), Hydrostatic & Live Multi-Site BMS App',
    description:
      'Complete telemetry ecosystem combining non-contact ultrasonic sensors (10 ft range), foam/steam-immune submersible hydrostatic probes, potential-free NO/NC relay outputs, monthly water audit reports, and live mobile/web BMS dashboards.',
    image: '/images/brochure/site-06.webp',
    altImage: '/images/saark/wireless-water-meter.webp',
    mainLabel: 'Ultrasonic',
    altLabel: 'Hydrostatic',
    panelBg: 'from-brand-navy-950 via-slate-900 to-brand-navy-900',
    isDarkScreen: false,
    specs: [
      { label: 'Power Supply', value: '230V AC 1-Ph / 24V DC' },
      { label: 'Ultrasonic Range', value: 'Up to 10 Feet (3 Meters)' },
      { label: 'Relay Outputs', value: 'Potential-Free NO / NC' },
      { label: 'Connectivity', value: 'RS-485 Modbus / Cloud BMS' },
    ],
    features: [
      'Non-Contact Ultrasonic Sensing',
      'Foam & Steam Immune Hydrostatic',
      'Live Tank Volume in Liters',
      'Monthly Water Audit Reports',
      'Mobile & Web Super Admin BMS',
      'Fault Reset & Pressure Alerts',
    ],
    models: [
      { name: 'UWWM-01 Ultrasonic', capacity: '10 ft Range · Non-Contact', price: 'Request Quote' },
      { name: 'Hydrostatic Level Controller', capacity: 'SS Probe · Deep Sumps', price: 'Request Quote' },
      { name: 'BMS Mobile & Web App', capacity: 'Multi-Site Live Telemetry', price: 'Request Quote' },
      { name: 'Fire & Tank Unified BMS', capacity: 'Valves, Pumps & Alarms', price: 'Request Quote' },
    ],
  },
};

export const SAARK_JOURNEY = [
  { year: '2012', event: 'Started R&D in Water Management' },
  { year: '2018', event: 'Saark Exploration Pvt. Ltd. Founded' },
  { year: '2020', event: 'HMI Touch Panel Series Released' },
  { year: '2022', event: 'IoT BMS Platform Launched' },
  { year: '2024', event: '500+ Successful Installations' },
  { year: '2025', event: 'Expanded Valve Automation & Wireless Water Meter (UWWM-01)' },
  { year: '2026', event: 'Next-Gen Live BMS Dashboard & Multi-VFD Panel Series' },
];

export const SAARK_APPLICATIONS = [
  'Hydropneumatic Pump Systems',
  'Booster Pump Systems',
  'Water Tank Management',
  'STP, WTP & RO Plants',
  'HVAC Systems',
  'Fire Alarm Integration',
  'Lift & Access Control',
  'Energy Meter Monitoring',
];

export const WHY_CHOOSE_US = [
  {
    title: 'Precision Engineering',
    subtitle: 'Every controller is designed with precision to deliver accurate monitoring and control.',
    icon: 'wrench',
  },
  {
    title: 'Customer First',
    subtitle: 'Building lasting relationships through exceptional service and 24/7 support.',
    icon: 'heart',
  },
  {
    title: 'Innovation',
    subtitle: 'Continuously integrating IoT, AI, and smart automation into our systems.',
    icon: 'lightbulb',
  },
  {
    title: 'Smart Solutions',
    subtitle: 'From basic controllers to complete BMS - solutions for every scale.',
    icon: 'cpu',
  },
];

export const BLOGS = [
  {
    title: 'Connecting Fire Fighting Pump Panels with Live Cloud BMS Dashboards',
    date: 'Dec 21, 2026',
    image: '/images/brochure/site-12.webp',
    href: '#/projects',
  },
  {
    title: 'How Multi-VFD Booster Panels Maintain Constant Pressure & Save Energy',
    date: 'Dec 15, 2026',
    image: '/images/brochure/site-21.webp',
    href: '#products',
  },
  {
    title: 'Inside Our Pump Performance Test Bed: IP52/IP55 Quality & Load Testing',
    date: 'Dec 11, 2026',
    image: '/images/brochure/site-23.webp',
    href: '#/projects',
  },
];

export const QUICK_LINKS = [
  { label: 'Home', href: '#top' },
  { label: 'About Us', href: '#/about' },
  { label: 'Product', href: '#products' },
  { label: 'Support', href: '#contact' },
  { label: 'Contact Us', href: '#contact' },
  { label: 'Our Projects', href: '#/projects' },
];

export const OTHER_LINKS = [
  { label: 'FAQs', href: '#faq' },
  { label: 'Why Saark', href: '#why-choose-us' },
  { label: 'Privacy Policy', href: '#footer' },
  { label: 'Terms & Conditions', href: '#footer' },
  { label: 'Warranty Policy', href: '#footer' },
  { label: 'Shipping & Delivery', href: '#footer' },
  { label: 'Refund Policy', href: '#footer' },
];
