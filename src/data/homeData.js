/**
 * Text for the new homepage sections.
 * DRAFT FOR REVIEW: written from SAARK's existing site, brochure and product data. Check every line before going live.
 */

/** "What we solve": each problem, the fix, and the product that delivers it. */
export const SOLVE = [
  {
    problem: 'Pressure drops on the top floors',
    pain: 'Taps run weak upstairs whenever demand peaks, and the complaints reach the facility team first.',
    fix: 'Constant pressure, set once',
    how: 'A VFD panel reads the header pressure and adjusts pump speed to hold it. When one pump is not enough, the next joins after a set delay.',
    product: '2-pump-single-vfd-panel',
  },
  {
    problem: 'Power bills from pumps at full speed',
    pain: 'Fixed-speed pumps run flat out even when the building needs only a fraction of the water.',
    fix: 'Speed that follows demand',
    how: 'Multi-VFD panels share the load across the running pumps, each at reduced speed, so the pressure stays level and energy use falls.',
    product: '2-pump-multi-vfd-panel',
  },
  {
    problem: 'Burnt motors and tripped pumps',
    pain: 'Dry running, voltage swings and phase faults damage motors and cut the supply.',
    fix: 'Protection in every panel',
    how: 'Voltage and current protection, dry-run and phase-reverse protection, password-locked settings, and duty and standby rotation.',
    product: 'fixed-speed-panels',
  },
  {
    problem: 'Nobody knows until the tank runs dry',
    pain: 'Faults and empty tanks are found only when residents or staff complain.',
    fix: 'Every pump and tank on your phone',
    how: 'The SAARK BMS shows tank levels, pump status, pressure and fault alerts on the web and in the mobile app.',
    product: 'building-management-system',
  },
];

/** Products suggested for each entry of INDUSTRIES, in the same order. */
export const INDUSTRY_PRODUCTS = [
  ['2-pump-single-vfd-panel', 'booster-pump-panels', 'ultrasonic-level-controller'],
  ['stp-control-panel', 'wtp-control-panel', 'ro-iot-panel'],
  ['2-pump-multi-vfd-panel', 'hvac-4-pump-panel', 'building-management-system'],
  ['outdoor-panels', 'fixed-speed-panels', 'hydrostatic-level-controller'],
  ['fire-fighting-panel', 'fire-bms-integration'],
  ['building-management-system', 'web-dashboard', 'mobile-application'],
];

/** "How we work", from the first call to support after commissioning. */
export const PROCESS = [
  {
    title: 'Tell us about your site',
    text: 'Share the number of pumps, motor ratings, tanks and how the building uses water. Our engineers recommend the right panel.',
    image: '/images/brochure/site-18.webp',
    alt: 'Booster pump room with pressure vessels',
  },
  {
    title: 'Designed for your pumps',
    text: 'Drives, protection, timers and enclosure are chosen for your site, from 0.5 HP to 75 HP+ and up to 6 pumps.',
    image: '/images/saark/vfd-drive-inside.webp',
    alt: 'Drive and protection devices inside a SAARK VFD panel',
  },
  {
    title: 'Built and tested in Pune',
    text: 'Every panel is assembled and wired in Pune, then run on our pump performance test bed before it leaves.',
    image: '/images/brochure/site-23.webp',
    alt: 'SAARK pump performance test bed with its flow header',
  },
  {
    title: 'Installed and supported',
    text: 'On-site commissioning, optional BMS connection, a 2-year standard warranty and 24/7 technical support.',
    image: '/projects/commissioning.webp',
    alt: 'Technician commissioning a SAARK panel beside booster pumps',
  },
];

/** Questions and answers. Each answer restates facts already on the site. */
export const FAQ = [
  {
    q: 'What warranty and support come with SAARK panels?',
    a: 'Our controllers and panels come with up to a 2-year standard warranty, and our Pune engineering team gives 24/7 technical support.',
  },
  {
    q: 'Which motor sizes and pump counts do you cover?',
    a: 'Standard panels cover motors from 0.5 HP to 50 HP+. HVAC panels go to 75 HP+ with up to 6 drives. Every panel is customised to your pumps.',
  },
  {
    q: 'Fixed speed, single VFD or multi VFD: which do I need?',
    a: 'Fixed-speed panels switch pumps fully on and off, so pressure moves between two limits. A single VFD adjusts one pump to hold the pressure, and the next pump joins after a delay. Multi VFD gives each pump its own drive, so the running pumps share the load at reduced speed. The product finder above can suggest one in two or three questions.',
  },
  {
    q: 'Can I monitor the panels from my phone?',
    a: 'Yes. SAARK panels are IoT ready over RS-485 Modbus RTU. The SAARK BMS shows tank levels, pump status, pressure and fault alerts on the web and in the Android and iOS app.',
  },
  {
    q: 'What protection is built in?',
    a: 'Voltage and current protection, dry-run and phase-reverse protection, password-protected settings, local alarms, and timers for next-pump delay and maximum pump ON time.',
  },
  {
    q: 'Do you work outside Pune?',
    a: 'Yes. We are based in Pune with pan-India support, and our panels run on sites in Pune, Mumbai and beyond.',
  },
  {
    q: 'How do I get a quote?',
    a: 'Use Request Quote, call +91 92600 09191 or message us on WhatsApp. Share your pump count, HP rating and site needs, and we will send a custom quote.',
  },
];
