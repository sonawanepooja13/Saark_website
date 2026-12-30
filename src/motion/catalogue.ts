/**
 * One record for each product page: wording, specifications and photographs from SAARK's own brochure and datasheets.
 * Where the brochure gives no figures for a model, `specs` is empty and the page shows the figures of its category, labelled as such.
 */
import { SAARK_CATALOG_DATA } from '../data/siteData'
import { categoryOf } from './products'

export type Photo = { src: string; alt: string }
export type Product = {
  id: string
  name: string
  /** One line for cards. */
  line: string
  text: string
  front: Photo
  /** 'screen' for software screenshots and 'site' for photographs that fill their frame. */
  kind?: 'screen' | 'site'
  open?: Photo
  gallery?: Photo[]
  applications: string[]
  features: string[]
  specs: [string, string][]
  configurations: { name: string; front?: Photo; open?: Photo }[]
  datasheet?: string
  related: string[]
}

const shot = (id: string, view: 'front' | 'open', name: string): Photo => ({
  src: `/catalogue/${id}-${view}.webp`, alt: view === 'front' ? `${name}, closed, front view` : `${name} with the door open, showing its internal wiring and components`,
})
const pair = (id: string, name: string) => ({ front: shot(id, 'front', name), open: shot(id, 'open', name) })
const sheet = (id: string) => `/doc/datasheet-${id}.pdf`
const POWER = ['Operating voltage', '415V AC, 3 phase, 50 Hz'] as [string, string]
const MOTOR = ['Motor capacity', 'Customisable, 0.5 HP to 50 HP+'] as [string, string]
const ENCLOSURE = ['Enclosure rating', 'IP41 / IP55, powder-coated industrial steel'] as [string, string]
const COMMS = ['Communications', 'RS-485 Modbus RTU / IoT remote dashboard'] as [string, string]
const PLANT = {
  features: ['Fully automatic plant operation with WLC float logic', 'HMI data logging', 'IoT-ready telemetry over RS-485 Modbus', 'Voltage and current protection', 'Password security', 'Next-pump delay and maximum pump ON timers'],
  specs: [POWER, MOTOR, ['Pump capacity', 'Up to 4 pumps, duty + standby rotation'], ENCLOSURE, COMMS] as [string, string][],
  datasheet: sheet('stp-wtp'),
}

const LIST: Product[] = [
  {
    id: '2-pump-single-vfd-panel', name: '2 Pump Single VFD Panel', line: '7-inch HMI, one drive, two pumps',
    text: 'A two-pump control panel with a single variable frequency drive and a 7-inch HMI touch screen that shows live pressure and pump status.',
    ...pair('vfd-2-single', '2 Pump Single VFD Panel'),
    applications: ['Hydro-pneumatic booster pump systems', 'Water supply in buildings and industry'],
    features: ['7-inch HMI touch screen', 'Live pressure display', 'Pump status and equalisation', 'Password protection', 'RS-485 Modbus, IoT ready', 'Plug and play design', 'Voltage and current protection', 'Local alarm suite', 'Next-pump delay, maximum pump ON and low-pressure shut-off timers'],
    specs: [POWER, MOTOR, ['Pump capacity', 'Up to 4 pumps, duty + standby rotation'], ENCLOSURE, COMMS],
    configurations: [
      { name: '2 Pump Single VFD with indicators', ...pair('vfd-2-indicator', '2 Pump Single VFD Panel with indicators') },
      { name: '2 Pump 5 HP Single VFD', ...pair('vfd-2-5hp', '2 Pump 5 HP Single VFD Panel') },
      { name: 'HMI 2 Pump 25 HP Single VFD with bypass provision (OLR and SPP)', ...pair('vfd-2-25hp', '2 Pump 25 HP Single VFD Panel') },
    ],
    datasheet: sheet('vfd-2-single'), related: ['2-pump-multi-vfd-panel', '3-pump-single-vfd-panel', 'ultrasonic-level-controller'],
  },
  {
    id: '2-pump-multi-vfd-panel', name: '2 Pump Multi VFD Control Panel', line: '7-inch HMI, simultaneous multi-pump operation',
    text: 'A multi-drive panel for simultaneous multi-pump operation, with a live monitoring display on a 7-inch HMI touch screen.',
    ...pair('vfd-2-multi', '2 Pump Multi VFD Control Panel'),
    applications: ['Hydro-pneumatic booster pump systems', 'Water supply in buildings and industry'],
    features: ['7-inch HMI touch screen', 'Simultaneous multi-pump operation', 'Live monitoring display', 'Password protection', 'IoT monitoring dashboard over RS-485 Modbus', 'Voltage and current protection', 'Local alarm alerts', 'Next-pump delay, maximum pump ON and low-pressure shut-off timers'],
    specs: [POWER, MOTOR, ['Pump capacity', 'Up to 6 pumps, duty + standby rotation'], ENCLOSURE, COMMS],
    configurations: [], datasheet: sheet('vfd-2-multi'), related: ['2-pump-single-vfd-panel', '3-pump-multi-vfd-panel', 'building-management-system'],
  },
  {
    id: '3-pump-single-vfd-panel', name: '3 Pump Single VFD Panel', line: 'HMI panel for three-pump sets',
    text: 'A three-pump control panel with a single variable frequency drive, an HMI touch screen and a selector switch for each pump.',
    ...pair('vfd-3-single', '3 Pump Single VFD Panel'),
    applications: ['Three-pump booster sets'], features: ['HMI touch screen', 'Single variable frequency drive', 'Selector switch for each pump'], specs: [],
    configurations: [{ name: '3 Pump 20 HP Single VFD with rotary switch', ...pair('vfd-3-20hp', '3 Pump 20 HP Single VFD Panel') }],
    related: ['3-pump-multi-vfd-panel', '2-pump-single-vfd-panel', 'fixed-speed-panels'],
  },
  {
    id: '3-pump-multi-vfd-panel', name: '3 Pump Multi VFD Panel', line: 'One drive for each of three pumps',
    text: 'A three-pump control panel with multiple variable frequency drives, an HMI touch screen and a selector switch for each pump.',
    ...pair('vfd-3-multi', '3 Pump Multi VFD Panel'),
    applications: ['Three-pump booster sets'], features: ['HMI touch screen', 'Multiple variable frequency drives', 'Selector switch for each pump', 'Ventilated enclosure'], specs: [],
    configurations: [], related: ['3-pump-single-vfd-panel', '2-pump-multi-vfd-panel', 'hvac-4-pump-panel'],
  },
  {
    id: 'fixed-speed-panels', name: 'Fixed Speed Control Panels', line: 'Digital pump controller, 2 to 4 pumps',
    text: 'Fixed-speed panels built around the SAARK digital pump controller, with a 16x2 LCD and one-button settings. The specifications below are for the 2-pump panel.',
    ...pair('fixed-2', '2 Pump Fixed Speed Control Panel'),
    applications: ['Water supply in buildings and industry'],
    features: ['16x2 alphanumeric LCD', 'One-button setting save', 'Password security', 'IoT-ready telemetry over RS-485 Modbus', 'Voltage and current protection', 'Next-pump delay and maximum pump ON timers'],
    specs: [POWER, MOTOR, ['Pump capacity', 'Up to 2 pumps, duty + standby rotation'], ENCLOSURE, COMMS],
    configurations: [
      { name: '3 Pump Fixed Speed', ...pair('fixed-3', '3 Pump Fixed Speed Control Panel') },
      { name: '3 Pump Fixed Speed with OLR and SPP', ...pair('fixed-3-olr', '3 Pump Fixed Speed Control Panel with OLR and SPP') },
      { name: '4 Pump Fixed Speed', ...pair('fixed-4', '4 Pump Fixed Speed Control Panel') },
    ],
    datasheet: sheet('fixed-2'), related: ['outdoor-panels', '2-pump-single-vfd-panel', 'hydrostatic-level-controller'],
  },
  {
    id: 'outdoor-panels', name: 'Outdoor Control Panels', line: 'Hooded enclosures with viewing windows',
    text: 'Two-pump fixed-speed panels in hooded outdoor enclosures. The controls sit behind a glazed outer door.',
    ...pair('outdoor-2', 'Outdoor 2 Pump Fixed Speed Control Panel'),
    applications: ['Outdoor pump installations'], features: ['Hooded enclosure', 'Glazed outer door', 'Indicator lamps and selector switches'], specs: [],
    configurations: [{ name: '2 Pump Fixed Speed, double-door outdoor panel', ...pair('outdoor-2-wide', 'Double-door outdoor control panel') }],
    related: ['fixed-speed-panels', '2-pump-single-vfd-panel', 'fire-fighting-panel'],
  },
  {
    id: 'booster-pump-panels', name: 'Booster Pump Control Panels', line: 'Panel and pump set, working together',
    text: 'Hydro-pneumatic pressure booster control, shown here with a four-pump set. All protection required for the booster pump system is included.',
    front: { src: '/catalogue/booster-set-front.webp', alt: 'SAARK control panel mounted beside a four-pump booster set' },
    gallery: [{ src: '/projects/pump-room-panel.webp', alt: 'SAARK panel installed above three vertical booster pumps' }, { src: '/projects/commissioning.webp', alt: 'Technician commissioning a SAARK panel beside booster pumps' }],
    applications: ['Hydro-pneumatic booster pump systems', 'Water supply in buildings and industry'], features: ['Protection for the complete booster pump system', 'Available with VFD or fixed-speed control'], specs: [],
    configurations: [], related: ['2-pump-single-vfd-panel', '2-pump-multi-vfd-panel', 'fixed-speed-panels'],
  },
  {
    id: 'hvac-4-pump-panel', name: 'HVAC 4 Pump Multi VFD HMI Panel', line: 'Chilled water and condenser pumps, 1 to 75 HP+',
    text: 'A floor-standing four-pump panel for HVAC plant, with an HMI touch screen and onboard data logging.',
    ...pair('hvac-4', 'HVAC 4 Pump Multi VFD HMI Panel'),
    applications: ['Chilled water pumps', 'Condenser pumps'], features: ['HMI touch screen', 'Onboard data logging', 'Comprehensive electrical protection', 'HVAC operational timers', 'Plug and play sockets'],
    specs: [POWER, ['Motor capacity', 'Customisable, 1.0 HP to 75 HP+'], ['Communications', 'RS-485 Modbus RTU / mobile and desktop'], ['Application', 'Chilled water pumps, condenser pumps']],
    configurations: [], datasheet: sheet('hvac-4'), related: ['hvac-5-pump-panel', 'hvac-6-pump-panel', 'building-management-system'],
  },
  {
    id: 'hvac-5-pump-panel', name: 'HVAC 5 Pump Multi VFD Control Panel', line: 'Five drives in a double-door enclosure',
    text: 'A five-pump multi-VFD panel for HVAC plant, in a double-door ventilated enclosure.', ...pair('hvac-5', 'HVAC 5 Pump Multi VFD Control Panel'),
    applications: ['HVAC pumping'], features: ['HMI touch screen', 'Multiple variable frequency drives', 'Selector switches and indicators for each pump', 'Double-door ventilated enclosure'], specs: [], configurations: [], related: ['hvac-4-pump-panel', 'hvac-6-pump-panel', 'iot-monitoring'],
  },
  {
    id: 'hvac-6-pump-panel', name: 'HVAC 6 Pump Multi VFD Control Panel', line: 'Six drives in a double-door enclosure',
    text: 'A six-pump multi-VFD panel for HVAC plant, in a double-door ventilated enclosure.', ...pair('hvac-6', 'HVAC 6 Pump Multi VFD Control Panel'),
    applications: ['HVAC pumping'], features: ['HMI touch screen', 'Multiple variable frequency drives', 'Selector switches and indicators for each pump', 'Double-door ventilated enclosure'], specs: [], configurations: [], related: ['hvac-5-pump-panel', 'hvac-4-pump-panel', 'iot-monitoring'],
  },
  {
    id: 'stp-control-panel', name: 'STP Control Panel', line: 'Automatic control for sewage treatment plants',
    text: 'Fully automatic control for sewage treatment plants, with an HMI and a full suite of process timers. The same panel design serves STP and WTP plants.', ...pair('stp-wtp', 'STP / WTP Control Panel'),
    applications: ['Sewage treatment plants'], ...PLANT, configurations: [], related: ['wtp-control-panel', 'ro-iot-panel', 'hydrostatic-level-controller'],
  },
  {
    id: 'wtp-control-panel', name: 'WTP Control Panel', line: 'Automatic control for water treatment plants',
    text: 'Fully automatic control for water treatment plants, with an HMI and a full suite of process timers. The same panel design serves STP and WTP plants.', ...pair('stp-wtp', 'STP / WTP Control Panel'),
    applications: ['Water treatment plants'], ...PLANT, configurations: [], related: ['stp-control-panel', 'ro-iot-panel', 'ultrasonic-level-controller'],
  },
  {
    id: 'ro-iot-panel', name: 'RO IoT Panel', line: 'Raw water and high-pressure pumps, IP54',
    text: 'A connected control panel for reverse osmosis plants, managing the raw water and high-pressure pumps.', ...pair('ro-iot', 'RO IoT Panel'),
    applications: ['Reverse osmosis plants'], features: ['16x2 alphanumeric LCD', 'One-button setting save', 'Password security', 'IoT-ready telemetry over RS-485 Modbus', 'Voltage and current protection', 'Next-pump delay and maximum pump ON timers'],
    specs: [['Operating voltage', '415V AC, 3 phase, 50 Hz / 230V, 1 phase'], ['Motor capacity', 'Customisable, 0.5 HP to 20 HP+'], ['Pump capacity', 'Up to 2 pumps (RO raw / high-pressure pump)'], ['Enclosure rating', 'IP54, powder-coated industrial enclosure'], ['Communications', 'RS-485 Modbus RTU / mobile and web IoT']],
    configurations: [], datasheet: sheet('ro-iot'), related: ['wtp-control-panel', 'stp-control-panel', 'iot-monitoring'],
  },
  {
    id: 'fire-fighting-panel', name: 'Fire Fighting Control Panel', line: 'Hydrant, sprinkler and diesel engine drivers',
    text: 'Control for electric and diesel fire pumps, with pressure-switch auto-start, LED status indicators and manual control switches.', ...pair('fire', 'Fire Fighting Control Panel'),
    applications: ['Hydrant and sprinkler pumps', 'Diesel engine fire pumps', 'Jockey pumps'],
    features: ['LED status indicators', 'Manual control switches', 'Pressure-switch auto-start', 'Diesel engine auto-crank relay', 'Voltage and current protection', 'Engine safety circuitry', 'Jockey pump stop delay, main pump minimum run and auto-crank / rest interval timers'],
    specs: [['Operating voltage', '415V AC, 3 phase, 50 Hz (+12/24V DC engine supply)'], ['Supported drivers', 'Electric hydrant / sprinkler, diesel engine'], ['Display and interface', 'LED annunciator lamps and rotary selector switches'], ['Actuation', 'Dedicated line pressure switches'], ['Terminals', 'Heavy-duty high-current screw terminals']],
    configurations: [], datasheet: sheet('fire'), related: ['fire-bms-integration', 'building-management-system', 'booster-pump-panels'],
  },
  {
    id: 'fire-bms-integration', name: 'Fire Panel BMS Integration', line: 'Fire pump status on laptop and phone', kind: 'site',
    text: 'Connects the fire panel to the SAARK BMS, so fire pump status can be seen on a laptop or phone.', front: { src: '/projects/fire-bms-laptop.webp', alt: 'SAARK BMS on a laptop inside a fire pump room' },
    gallery: [{ src: '/projects/fire-bms-phone.webp', alt: 'SAARK BMS on a phone in front of fire pumps' }],
    applications: ['Fire pump rooms'], features: ['Fire panel status in the BMS', 'Web and mobile access'], specs: [], configurations: [], related: ['fire-fighting-panel', 'building-management-system', 'mobile-application'],
  },
  {
    id: 'ultrasonic-level-controller', name: 'Ultrasonic Water Level Controller', line: 'Non-contact sensing up to 10 feet',
    text: 'Non-contact level sensing and control with a maintenance-free ultrasonic sensor and live water volume in litres.', front: shot('ultrasonic', 'front', 'Ultrasonic Water Level Controller'),
    applications: ['Water tank level control', 'Water auditing'], features: ['Non-contact, maintenance-free sensor', 'Live water volume in litres', 'High and low level alarms', 'Monthly audit reports', 'Mobile fault diagnostics', 'Easy installation'],
    specs: [['Operating voltage', '230V AC, 1 phase, 50 Hz / 24V DC option'], ['Effective range', 'Up to 10 feet (3 metres)'], ['Communications', 'RS-485 Modbus RTU / mobile and desktop IoT'], ['Sensor type', 'Industrial non-contact ultrasonic transducer'], ['Control output', 'Potential-free NO/NC relay contacts (dry contacts)']],
    configurations: [], datasheet: sheet('ultrasonic'), related: ['hydrostatic-level-controller', '2-pump-single-vfd-panel', 'iot-monitoring'],
  },
  {
    id: 'hydrostatic-level-controller', name: 'Hydrostatic Level Controller', line: 'Submersible sensing for deep storage',
    text: 'Submersible level sensing and control, immune to foam and steam and suited to deep storage.', front: shot('hydrostatic', 'front', 'Hydrostatic Level Controller'),
    applications: ['Deep water storage', 'Water auditing'], features: ['Submersible sensor', 'Foam and steam immunity', 'Live water volume in litres', 'High and low level alarms', 'Monthly audit reports'],
    specs: [['Operating voltage', '230V AC, 1 phase, 50 Hz / 24V DC option'], ['Measurement principle', 'Hydrostatic head pressure'], ['Communications', 'RS-485 Modbus RTU / mobile and desktop IoT'], ['Sensor type', 'Submersible hydrostatic pressure transducer'], ['Control output', 'Potential-free NO/NC relay contacts (dry contacts)']],
    configurations: [], datasheet: sheet('hydrostatic'), related: ['ultrasonic-level-controller', 'stp-control-panel', 'iot-monitoring'],
  },
  {
    id: 'building-management-system', name: 'Building Management System', line: 'Building services on one screen', kind: 'screen',
    text: 'One platform for the services that run a building: water supply, booster pumps, tanks, fire fighting and more.', front: { src: '/motion/bms/w-home.webp', alt: 'SAARK BMS web dashboard with pump and tank cards' },
    gallery: [{ src: '/motion/bms/w-pump.webp', alt: 'Booster pump control panel screen in the SAARK BMS' }, { src: '/motion/bms/w-tank.webp', alt: 'Tank level screen in the SAARK BMS' }],
    applications: ['Water supply', 'Fire fighting systems', 'Fire alarm', 'Lifts and escalators', 'Diesel generators', 'Air conditioning'], features: ['Tank level and valve status', 'Pump running state, voltage, current and pressure', 'Fault count for each system', 'Web and mobile access'], specs: [], configurations: [], related: ['iot-monitoring', 'web-dashboard', 'mobile-application'],
  },
  {
    id: 'iot-monitoring', name: 'IoT Monitoring', line: 'Panels and sensors, connected over RS-485 Modbus', kind: 'screen',
    text: 'Connects SAARK panels and level controllers to the remote dashboard over RS-485 Modbus RTU.', front: { src: '/motion/bms/w-pump.webp', alt: 'Live booster pump readings and settings in the SAARK BMS' },
    applications: ['Pump rooms', 'Water tanks', 'Treatment plants'], features: ['Live voltage, current and pressure', 'Pump delay and fault reset settings', 'Pressure transmitter status', 'Tank levels'], specs: [['Communications', 'RS-485 Modbus RTU']], configurations: [], related: ['building-management-system', '2-pump-single-vfd-panel', 'ultrasonic-level-controller'],
  },
  {
    id: 'web-dashboard', name: 'Web Dashboard', line: 'The BMS in any browser', kind: 'screen',
    text: 'Pumps, tanks and valves in the browser, organised by building service.', front: { src: '/motion/bms/w-tank.webp', alt: 'Tank level page of the SAARK web dashboard' },
    applications: ['Facility management', 'Control rooms'], features: ['Tank level view', 'Level sensor connection status', 'Valve status with auto and manual mode', 'Tabs for each building service'], specs: [], configurations: [], related: ['mobile-application', 'building-management-system', 'iot-monitoring'],
  },
  {
    id: 'mobile-application', name: 'Mobile Application', line: 'The pump room in your pocket', kind: 'screen',
    text: 'The SAARK BMS on a phone, with tank levels, pump status and fault alerts.', front: { src: '/motion/bms/m-tank.webp', alt: 'Overhead tank level in the SAARK mobile application' },
    gallery: [{ src: '/motion/bms/m-home.webp', alt: 'Booster systems in the SAARK mobile application' }, { src: '/motion/bms/m-fault.webp', alt: 'Fault alert in the SAARK mobile application' }, { src: '/motion/bms/m-pump.webp', alt: 'Pump and sump status in the SAARK mobile application' }],
    applications: ['Facility teams on the move'], features: ['Tank levels', 'Pump status', 'Fault alerts', 'Pressure switch status'], specs: [], configurations: [], related: ['web-dashboard', 'building-management-system', 'fire-bms-integration'],
  },
]

export const PRODUCTS: Record<string, Product> = Object.fromEntries(LIST.map((p) => [p.id, p]))
type Range = { title: string; tagline: string; description: string; specs: { label: string; value: string }[]; features: string[]; models: { name: string; capacity: string; price: string }[] }
export const rangeOf = (id: string) => (SAARK_CATALOG_DATA as Record<string, Range>)[categoryOf(id)!]
/** Figures for a model. `own` is false when they describe the whole category. */
export function specsOf(id: string): { own: boolean; rows: [string, string][] } {
  const p = PRODUCTS[id]
  return p.specs.length ? { own: true, rows: p.specs } : { own: false, rows: rangeOf(id).specs.map((s) => [s.label, s.value]) }
}
