import { PANELS } from '../studio/specs'
import { panelOf, sizeOf } from '../studio/core'
import type { V3 } from '../studio/kit'

/** A point on the model. `in`: visible only with the door open; `out`: only with it closed. */
export type Spot = { name: string; text: string; at: V3; when?: 'in' | 'out'; yaw?: number }
const SPEC = 'Motor capacity is customisable. See the specifications below.'

/** Points on a panel come from the measured door layout and the photographed mounting plate. */
export function spotsOf(id: string): Spot[] {
  const pid = panelOf(id)
  if (pid) {
    const P = PANELS[pid], base = P.h / 2 + (P.stand ?? 0), out: Spot[] = [], hinged = P.hood ? -0.05 : 0
    const F = (u: number, v: number, z = 0.03): V3 => [(u - 0.5) * P.w, base + (0.5 - v) * P.h, z + hinged]
    const I = (r: readonly number[]): V3 => [((r[0] + r[2]) / 200 - 0.5) * P.w * 0.9, base + (0.5 - (r[1] + r[3]) / 200) * P.h * 0.88, -P.d + 0.03 + r[4] * P.d]
    if (P.hmi) out.push({ name: 'HMI touch screen', text: 'Pump status and live readings, with settings behind password protection. The lit page is a sample from a four-pump system.', at: F((P.hmi[0] + P.hmi[2]) / 2, (P.hmi[1] + P.hmi[3]) / 2), when: 'out' })
    if (P.dpc) out.push({ name: 'Digital pump controller', text: 'SAARK controller with a 16x2 alphanumeric LCD and four setting keys.', at: F((P.dpc[0] + P.dpc[2]) / 2, (P.dpc[1] + P.dpc[3]) / 2), when: 'out' })
    const hw = P.hw as [string, number, number][], one = (t: string) => hw.find((h) => h[0] === t), add = (h: [string, number, number] | undefined, name: string, text: string) => h && out.push({ name, text, at: F(h[1], h[2], 0.05), when: 'out' })
    add(one('sw'), pid === 'stp-wtp' ? 'Selector switches' : 'Pump selector switches', pid === 'stp-wtp' ? 'Manual, off and auto for each item of plant.' : 'Manual, off and auto for each pump.')
    if (pid === 'stp-wtp' || pid === 'hvac-5' || pid === 'hvac-6' || pid === 'fire' || pid === 'outdoor-2') add(hw.find((h) => h[0].startsWith('btn')), 'Push buttons and lamps', 'Local operation and status for each circuit.')
    add(hw.find((h) => h[0].startsWith('lamp')), 'Phase indicators', 'One lamp for each incoming phase.')
    if (P.vent?.length) { const q = P.vent[0]; out.push({ name: 'Ventilation', text: 'Louvred openings for the drive compartment.', at: F((q[0] + q[2]) / 2, (q[1] + q[3]) / 2), when: 'out' }) }
    add(hw.find((h) => h[0].startsWith('lock')), 'Door lock', 'Keyed locks hold the door against its gasket.')
    const drives = pid === 'fire' ? [] : P.plate.filter((r) => r[4] >= 0.5)
    if (drives.length) out.push({ name: drives.length > 1 ? 'Variable frequency drives' : 'Variable frequency drive', text: `${drives.length > 1 ? `${drives.length} drives are visible on the mounting plate` : 'One drive serves the pump set'}. ${SPEC}`, at: I(drives[0]), when: 'in' })
    if (pid === 'vfd-2-single') out.push({ name: 'Electrical protection', text: 'Voltage protection, current protection and a local alarm suite.', at: I([4, 47, 47, 60, 0.34]), when: 'in' })
    if (pid !== 'fire') { const duct = P.plate.filter((r) => r[2] - r[0] > 40 && r[4] < 0.3 && r[3] - r[1] < 9)[0]; if (duct) out.push({ name: 'Cable ducting', text: 'Wiring runs in slotted ducts, with numbered ferrules at the terminals.', at: I([duct[2] - 24, duct[1], duct[2], duct[3], duct[4]]), when: 'in' }) }
    return out
  }
  const [w] = sizeOf(id)
  return ({
    'booster-pump-panels': [
      { name: 'Control panel', text: 'HMI and a selector switch for each pump.', at: [-0.78, 1.1, 0.16] }, { name: 'Pump set', text: 'Four vertical multistage pumps on a common base.', at: [0.45, 0.95, 0.02] },
      { name: 'Delivery header', text: 'All pumps feed one header. Its pressure is what the panel controls.', at: [0.7, 0.18, 0.42] }, { name: 'Check valves', text: 'Stop water returning through a pump at rest.', at: [1.03, 0.17, 0.2] }],
    'ultrasonic-level-controller': [
      { name: 'Controller', text: 'Ultra Wireless Water Meter, UWWM-01. Reads the sensor and works out live volume in litres.', at: [-0.09, 0.3, 0.01] }, { name: 'Status indicators', text: 'Sensor, internet and BMS connection.', at: [0.09, 0.19, 0.01] },
      { name: 'Ultrasonic sensor', text: 'Non-contact and maintenance-free, with an effective range up to 10 feet.', at: [0.285, 0.29, 0.09] }, { name: 'Sound horn', text: 'Faces the water. Pulses leave and return here.', at: [0.285, 0.06, 0.08] }],
    'hydrostatic-level-controller': [
      { name: 'Controller', text: 'Ultra Wireless Water Meter, UWWM-01. Turns pressure into level and live volume in litres.', at: [-0.24, 0.3, 0.01] }, { name: 'Field terminals', text: 'Connections for supply, sensor, relay outputs and communications.', at: [-0.24, 0.045, 0.01] },
      { name: 'Submersible sensor', text: 'Measures hydrostatic head from the bottom of the tank. Not affected by foam or steam.', at: [0.27, 0.2, 0.07] }, { name: 'Sensor cable', text: 'Suspends the sensor and carries its signal.', at: [0.07, 0.42, 0] }],
    'fire-bms-integration': [{ name: 'Fire fighting panel', text: 'The panel keeps its own controls and indicators.', at: [-0.7, 1.2, 0.05] }, { name: 'SAARK BMS', text: 'Fire pump status appears beside the other building services.', at: [0.85, 0.3, 0] }],
    'building-management-system': [{ name: 'Web dashboard', text: 'Pumps and tanks on one page, with running state and fault count.', at: [-0.25, 0.34, -0.36] }, { name: 'Mobile application', text: 'The same readings on a phone.', at: [0.55, 0.25, 0.2] }],
    'iot-monitoring': [{ name: 'Panel or level controller', text: 'Reports over RS-485 Modbus RTU.', at: [-0.52, 0.42, 0] }, { name: 'Remote dashboard', text: 'Live voltage, current and pressure for each pump.', at: [0.32, 0.34, -0.3] }],
    'web-dashboard': [{ name: 'Service tabs', text: 'One tab for each building service.', at: [w * 0.02, 0.56, -0.46] }, { name: 'Tank level', text: 'Level, sensor connection and valve status.', at: [-0.25, 0.36, -0.41] }],
    'mobile-application': [{ name: 'Booster systems', text: 'Running state, voltage, current and pressure.', at: [-0.42, 0.45, -0.05] }, { name: 'Tank level', text: 'Live level with sensor and valve status.', at: [0, 0.55, 0.1] }, { name: 'Fault alert', text: 'Faults are shown at the top of the pump page.', at: [0.42, 0.55, -0.05] }],
  } as Record<string, Spot[]>)[id] ?? []
}

/** Opening move for each product: where the camera starts, and whether the door opens on arrival. */
export type Move = { yaw: number; pitch: number; zoom: number; ox?: number; oy?: number; end?: number; door?: boolean; time?: number }
export const MOVES: Record<string, Move> = {
  '2-pump-single-vfd-panel': { yaw: -1.15, pitch: 0.05, zoom: 0.86, end: 0.28, door: true, time: 3.4 },
  '2-pump-multi-vfd-panel': { yaw: 1.25, pitch: 0.12, zoom: 0.5, ox: 0.35, oy: -0.18, end: 0.3, door: true, time: 3.4 },
  '3-pump-single-vfd-panel': { yaw: -0.5, pitch: 0.02, zoom: 0.36, oy: 0.2, end: -0.42 },
  '3-pump-multi-vfd-panel': { yaw: 0.35, pitch: 0.3, zoom: 0.7, oy: 0.25, end: 0.26, door: true, time: 3.6 },
  'fixed-speed-panels': { yaw: 0.05, pitch: 0.02, zoom: 0.3, oy: 0.12, end: -0.4 },
  'outdoor-panels': { yaw: -0.85, pitch: 0.5, zoom: 0.8, oy: 0.3, end: -0.44 },
  'booster-pump-panels': { yaw: 0.95, pitch: 0.06, zoom: 0.42, ox: 0.3, oy: -0.25, end: -0.34, time: 3.4 },
  'hvac-4-pump-panel': { yaw: -1.1, pitch: -0.02, zoom: 0.7, oy: -0.1, end: 0.12, door: true, time: 3.6 },
  'hvac-5-pump-panel': { yaw: 0.9, pitch: 0.02, zoom: 0.55, oy: 0.15, end: 0.1, door: true, time: 3.4 },
  'hvac-6-pump-panel': { yaw: -0.2, pitch: 0.35, zoom: 1.35, end: 0.08, door: true, time: 3.6 },
  'stp-control-panel': { yaw: 0.45, pitch: 0.02, zoom: 0.3, oy: -0.16, end: -0.38, time: 3.2 },
  'wtp-control-panel': { yaw: -0.9, pitch: 0.12, zoom: 0.62, end: 0.3, door: true, time: 3.4 },
  'ro-iot-panel': { yaw: -0.12, pitch: 0.02, zoom: 0.28, oy: 0.18, end: 0.34, time: 3 },
  'fire-fighting-panel': { yaw: 0.95, pitch: -0.03, zoom: 0.6, oy: -0.15, end: -0.34, time: 3.2 },
  'fire-bms-integration': { yaw: -0.7, pitch: 0.05, zoom: 0.45, ox: 0.3, oy: -0.25, end: -0.24, time: 3.2 },
  'ultrasonic-level-controller': { yaw: 0.8, pitch: 0.02, zoom: 0.4, ox: 0.36, oy: -0.2, end: -0.36, time: 3 },
  'hydrostatic-level-controller': { yaw: -0.5, pitch: 0.1, zoom: 0.36, ox: 0.26, oy: 0.1, end: -0.3, time: 3.2 },
  'building-management-system': { yaw: -0.6, pitch: 0.4, zoom: 0.55, oy: 0.1, end: -0.28 },
  'iot-monitoring': { yaw: 0.55, pitch: 0.08, zoom: 0.45, ox: -0.32, end: -0.22, time: 3 },
  'web-dashboard': { yaw: 0.1, pitch: 0.02, zoom: 0.5, oy: 0.1, end: -0.38 },
  'mobile-application': { yaw: 0.7, pitch: 0.05, zoom: 0.45, end: -0.3 },
}
