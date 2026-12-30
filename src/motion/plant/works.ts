import type { PanelId } from '../studio/specs'
import { boost, pct, sim, SET, type Sim, type Step } from './sim'

export type PlantSpec = { at: 'pumps'; n: number; panel: PanelId; live: boolean; outside: boolean } | { at: 'hvac'; n: number; panel: PanelId } | { at: 'fire'; bms: boolean } | { at: 'stp' | 'wtp' | 'ro' | 'ultrasonic' | 'hydrostatic' }
export type Work = {
  title: string; text: string; steps: Step[]
  make: () => Sim; run: (s: Sim, dt: number) => void
  /** Drawn by PlantScene, which loads separately. */ scene: PlantSpec
  control?: { label: string; low: string; high: string; value: (u: number) => string }
  read: (s: Sim) => [string, string][]
  /** number of pumps on the live HMI page */ hmi?: number
  note?: string
}
const near = (a: number, b: number, dt: number, r = 2) => a + (b - a) * (1 - Math.exp(-dt * r))

const DEMAND = { label: 'Water demand', low: 'No draw', high: 'Peak', value: pct }
function pumps(n: number, mode: 'single' | 'multi' | 'fixed', panel: PanelId, title: string, text: string, control: Step, outside = false): Work {
  const mid = 0.25 + ((n - 1) * 0.6) / 2, end = 0.25 + (n - 1) * 0.6 + 0.6
  return {
    title, text, hmi: mode === 'fixed' ? undefined : n, control: DEMAND,
    make: () => sim(0.35, n, { tank: 0.78 }), run: (s, dt) => boost(s, dt, mode),
    scene: { at: 'pumps', n, panel, live: mode !== 'fixed', outside },
    read: (s) => [['Header pressure', `${s.bar.toFixed(1)} bar`], ...s.pumps.map((p, i): [string, string] => [`Pump ${i + 1}`, p < 0.05 ? 'Off' : mode === 'fixed' ? 'On' : mode === 'single' && i > 0 ? 'On' : `${Math.round(p * 50)} Hz`])],
    steps: [
      { name: 'The pump room', text: 'Water leaves the storage tank, passes through the pumps and joins one delivery header.', cam: { yaw: -0.2, pitch: 0.16, dist: 8.2, tx: 0.35, ty: 1.15 }, tags: [['Storage tank', [-1.75, 1.6, 0.42]], ['Control panel', outside ? [end + 1.35, 1.8, -0.1] : [mid - 0.1, 2.5, -0.7]], ['Delivery header', [end - 0.3, 0.12, 0.5]]] },
      { name: 'Pressure is measured', text: `A transmitter on the header tells the panel the live pressure. This example uses a set point of ${SET.toFixed(1)} bar.`, cam: { yaw: 0.25, pitch: 0.12, dist: 3, tx: end - 0.05, ty: 0.42, tz: 0.35 }, tags: [['Pressure transmitter', [end + 0.12, 0.45, 0.42]], ['Pressure gauge', [end - 0.12, 0.48, 0.44]]] },
      control,
      { name: 'Supply to the building', text: 'The riser carries water at a steady pressure to every outlet. A pressure vessel absorbs small, sudden draws.', cam: { yaw: -0.38, pitch: 0.1, dist: 5, tx: end + 0.2, ty: 1.2, tz: 0.3 }, tags: [['Riser', [end + 0.32, 1.5, 0.5]], ['Pressure vessel', [end + 0.75, 0.55, 0.52]]] },
    ],
    note: mode === 'fixed' ? undefined : 'The screen follows the SAARK HMI pump page.',
  }
}
const ctl = (n: number, name: string, text: string): Step => ({ name, text, cam: { yaw: -0.12, pitch: 0.12, dist: 5.2, tx: 0.25 + ((n - 1) * 0.6) / 2, ty: 1.1, tz: 0 }, tags: Array.from({ length: n }, (_, i) => [`Pump ${i + 1}`, [0.25 + i * 0.6, 1.24, 0.1]]) })
const SINGLE = 'The drive changes the speed of the duty pump to hold pressure. When demand passes one pump, the next pump starts after its delay timer.'
const MULTI = 'Each pump has its own drive. Pumps run together and share the load, all at the same reduced speed.'

const hvac = (n: number, panel: PanelId): Work => {
  const a = Math.ceil(n / 2), b = n - a
  return {
    title: 'Pumping a central cooling plant', text: `Chilled water carries cooling to the building. Condenser water carries the heat away. This example splits the ${n} pumps into ${a} chilled water and ${b} condenser.`,
    control: { label: 'Cooling load', low: 'Mild day', high: 'Hot day', value: pct }, make: () => sim(0.45, n),
    run: (s, dt) => {
      const run = (k: number, o: number) => { const need = s.u * k, on = need < 0.02 ? 0 : Math.max(1, Math.ceil(need / 0.85)); for (let i = 0; i < k; i++) s.pumps[o + i] = near(s.pumps[o + i], i < on ? Math.min(1, 0.4 + 0.6 * (need / on)) : 0, dt, 1.8) }
      run(a, 0); run(b, a)
      s.flow.chilled = near(s.flow.chilled ?? 0, s.u * 1.3, dt); s.flow.cond = near(s.flow.cond ?? 0, s.u * 1.3, dt); s.pumps.forEach((p, i) => { s.flow[`p${i}`] = p })
    },
    scene: { at: 'hvac', n, panel },
    read: (s) => s.pumps.map((p, i): [string, string] => [i < a ? `Chilled ${i + 1}` : `Condenser ${i - a + 1}`, p < 0.05 ? 'Off' : `${Math.round(p * 50)} Hz`]),
    steps: [
      { name: 'Two water circuits', text: 'The chiller sits between them. Blue pipework is chilled water, green is condenser water.', cam: { yaw: -0.1, pitch: 0.2, dist: 14.5, tx: 0.1, ty: 1.35, tz: 0 }, tags: [['Air handling unit', [-4.85, 1.75, 0.2]], ['Chiller', [0.1, 1.9, -0.2]], ['Cooling tower', [5, 2.6, -0.2]]] },
      { name: 'Chilled water', text: 'Pumps move water through the chiller to the air handling units, where it cools the air and returns warmer.', cam: { yaw: 0.22, pitch: 0.16, dist: 7.6, tx: -2.2, ty: 1.05, tz: 0.5 }, tags: [['Chilled water pumps', [-2.75 + ((a - 1) * 0.78) / 2, 0.75, 1.5]], ['Air handling unit', [-4.85, 1.75, 0.2]]] },
      { name: 'Condenser water', text: 'A second set of pumps takes heat from the chiller to the cooling tower.', cam: { yaw: -0.25, pitch: 0.16, dist: 7.8, tx: 2.6, ty: 1.15, tz: 0.4 }, tags: [['Condenser pumps', [1.3 + ((b - 1) * 0.78) / 2, 0.75, 1.5]], ['Cooling tower', [5, 2.6, -0.2]]] },
      { name: 'One panel, a drive for each pump', text: 'As cooling load changes, the panel changes how many pumps run and how fast.', cam: { yaw: -0.15, pitch: 0.1, dist: 5.6, tx: 2.1, ty: 1.15, tz: 0 }, tags: [['SAARK HVAC panel', [2.45, 1.85, -0.6]]] },
    ],
  }
}
const FLOWRATE = { label: 'Plant flow', low: 'Low', high: 'High', value: pct }

export const WORKS: Record<string, Work> = {
  '2-pump-single-vfd-panel': pumps(2, 'single', 'vfd-2-single', 'One drive, steady pressure', 'Move the demand and watch the panel respond.', ctl(2, 'The drive responds', SINGLE)),
  '3-pump-single-vfd-panel': pumps(3, 'single', 'vfd-3-single', 'One drive leading three pumps', 'Move the demand and watch the pumps join in turn.', ctl(3, 'The drive leads', SINGLE)),
  '2-pump-multi-vfd-panel': pumps(2, 'multi', 'vfd-2-multi', 'A drive for every pump', 'Move the demand and watch both pumps change speed together.', ctl(2, 'Pumps share the load', MULTI)),
  '3-pump-multi-vfd-panel': pumps(3, 'multi', 'vfd-3-multi', 'Three drives, one pressure', 'Move the demand and watch three pumps share it.', ctl(3, 'Pumps share the load', MULTI)),
  'booster-pump-panels': { ...pumps(4, 'multi', 'vfd-2-multi', 'Pressure for a whole building', 'Four pumps feed one header. This example uses a drive for each pump.', ctl(4, 'The set follows demand', 'More pumps join as demand rises, and drop out as it falls. Booster panels are available with VFD or fixed-speed control.')) },
  'fixed-speed-panels': pumps(2, 'fixed', 'fixed-2', 'On and off, between two pressures', 'Move the demand and watch the pumps switch.', ctl(2, 'The controller switches', 'At low pressure a pump starts at full speed. At high pressure it stops. The next pump starts only after its delay timer.')),
  'outdoor-panels': pumps(2, 'fixed', 'outdoor-2', 'Controls that live outside', 'The same fixed-speed control, beside pumps in the open.', ctl(2, 'The controller switches', 'At low pressure a pump starts at full speed. At high pressure it stops.'), true),
  'hvac-4-pump-panel': hvac(4, 'hvac-4'), 'hvac-5-pump-panel': hvac(5, 'hvac-5'), 'hvac-6-pump-panel': hvac(6, 'hvac-6'),
  'stp-control-panel': {
    title: 'How sewage becomes reusable water', text: 'The panel starts and stops blowers and pumps from float levels and process timers.', control: FLOWRATE, make: () => sim(0.5, 1, { raw: 0.7, aer: 0.85, set: 0.82, out: 0.55 }),
    run: (s, dt) => { s.flow.main = near(s.flow.main ?? 0, s.u, dt); s.flow.air = near(s.flow.air ?? 0, s.u > 0.02 ? 0.5 + s.u * 0.7 : 0, dt); s.pumps[0] = near(s.pumps[0], s.u > 0.02 ? 0.5 + s.u / 2 : 0, dt); s.flow.filter = s.pumps[0] * s.u * 1.3; s.level.raw = 0.62 + 0.16 * s.u + 0.02 * Math.sin(s.t * 0.7); s.level.out = 0.4 + 0.35 * s.u },
    scene: { at: 'stp' }, read: (s) => [['Air blower', s.flow.air > 0.1 ? 'On' : 'Off'], ['Filter feed pump', s.pumps[0] > 0.1 ? 'On' : 'Off'], ['Collection tank', pct(s.level.raw)], ['Treated tank', pct(s.level.out)]],
    steps: [
      { name: 'Collection', text: 'Sewage passes a bar screen and gathers in a collection tank.', cam: { yaw: 0.2, pitch: 0.2, dist: 5.6, tx: -3.8, ty: 0.9 }, tags: [['Bar screen', [-4.4, 1.2, 0.6]], ['Collection tank', [-4.1, 0.6, 0.7]]] },
      { name: 'Aeration', text: 'A blower feeds air through diffusers, so bacteria can break down the waste.', cam: { yaw: 0.12, pitch: 0.18, dist: 5.4, tx: -2, ty: 0.9 }, tags: [['Air blower', [-2.3, 1.6, -1.2]], ['Aeration tank', [-2.1, 0.6, 0.7]]] },
      { name: 'Settling', text: 'Solids sink to the hopper as sludge. Clear water leaves from the top.', cam: { yaw: 0, pitch: 0.12, dist: 4.8, tx: 0.2, ty: 0.85 }, tags: [['Sludge hopper', [0.1, 0.3, 0.7]], ['Clear water', [0.1, 1.0, 0.7]]] },
      { name: 'Filtration and dosing', text: 'A filter feed pump sends water through sand and carbon filters. Dosing follows.', cam: { yaw: -0.15, pitch: 0.14, dist: 5.4, tx: 2.4, ty: 0.95 }, tags: [['Filter feed pump', [1.6, 0.5, 0.4]], ['Sand filter', [2.05, 1.55, 0.2]], ['Carbon filter', [2.75, 1.55, 0.2]], ['Dosing', [3.45, 0.75, -0.6]]] },
      { name: 'One panel for the plant', text: 'Each blower and pump has its own switch and indicators, with an HMI above.', cam: { yaw: -0.3, pitch: 0.1, dist: 4.6, tx: 5.2, ty: 0.95 }, tags: [['SAARK STP panel', [5.75, 1.75, 0]], ['Treated water', [4.15, 0.5, 0.75]]] },
    ],
  },
  'wtp-control-panel': {
    title: 'From raw water to clean water', text: 'The panel runs the raw water pump and dosing, using float levels in both tanks.', control: FLOWRATE, make: () => sim(0.5, 1, { raw: 0.8, out: 0.5 }),
    run: (s, dt) => { s.pumps[0] = near(s.pumps[0], s.u > 0.02 ? 0.5 + s.u / 2 : 0, dt); s.flow.main = s.pumps[0] * s.u * 1.4; s.level.raw = 0.86 - 0.3 * s.u; s.level.out = 0.35 + 0.5 * s.u },
    scene: { at: 'wtp' }, read: (s) => [['Raw water pump', s.pumps[0] > 0.1 ? 'On' : 'Off'], ['Dosing pump', s.pumps[0] > 0.1 ? 'On' : 'Off'], ['Raw water tank', pct(s.level.raw)], ['Treated tank', pct(s.level.out)]],
    steps: [
      { name: 'From raw water to storage', text: 'One panel runs the raw water pump and the dosing pump, and follows the level in both tanks.', cam: { yaw: -0.12, pitch: 0.15, dist: 12.4, tx: 0.35, ty: 1.0 }, tags: [['Sand filter', [-0.6, 1.8, 0]], ['Carbon filter', [0.8, 1.8, 0]], ['SAARK WTP panel', [4.65, 1.75, 0]]] },
      { name: 'Raw water', text: 'Water is stored, then pumped towards the filters.', cam: { yaw: 0.2, pitch: 0.18, dist: 5.6, tx: -3.2, ty: 0.95 }, tags: [['Raw water tank', [-4, 0.9, 0.7]], ['Raw water pump', [-1.6, 0.55, 0.3]]] },
      { name: 'Dosing', text: 'A metering pump adds treatment chemical to the line.', cam: { yaw: 0.25, pitch: 0.16, dist: 4.2, tx: -1.3, ty: 1.0 }, tags: [['Dosing pump', [-1.33, 0.68, -0.3]]] },
      { name: 'Sand, then carbon', text: 'The sand filter holds back suspended particles. The carbon filter improves taste, odour and colour.', cam: { yaw: 0, pitch: 0.12, dist: 5.2, tx: 0.2, ty: 1.05 }, tags: [['Sand filter', [-0.6, 1.45, 0.42]], ['Carbon filter', [0.8, 1.45, 0.42]]] },
      { name: 'Treated water', text: 'Clean water is stored for use. Tank level tells the panel when to run the plant.', cam: { yaw: -0.25, pitch: 0.14, dist: 5.4, tx: 3.5, ty: 0.95 }, tags: [['Treated water tank', [2.95, 0.8, 0.7]], ['SAARK WTP panel', [4.65, 1.75, 0]]] },
    ],
  },
  'ro-iot-panel': {
    title: 'Pushing water through a membrane', text: 'The panel controls two pumps: raw water, then high pressure.', control: { label: 'Plant output', low: 'Low', high: 'High', value: pct }, make: () => sim(0.6, 2, { raw: 0.8, out: 0.5 }),
    run: (s, dt) => { const on = s.u > 0.02; s.wait = on ? s.wait + dt : 0; s.pumps[0] = near(s.pumps[0], on ? 1 : 0, dt); s.pumps[1] = near(s.pumps[1], on && s.wait > 1.4 ? 1 : 0, dt); s.flow.main = s.pumps[0] * (0.3 + s.u * 0.7); s.flow.perm = s.pumps[1] * s.u * 0.8; s.flow.rej = s.pumps[1] * (0.3 + s.u * 0.3); s.level.out = 0.3 + 0.5 * s.u; s.level.raw = 0.85 - 0.25 * s.u },
    scene: { at: 'ro' }, read: (s) => [['Raw water pump', s.pumps[0] > 0.1 ? 'On' : 'Off'], ['High-pressure pump', s.pumps[1] > 0.1 ? 'On' : 'Off'], ['Permeate tank', pct(s.level.out)]],
    steps: [
      { name: 'Raw water pump', text: 'Feeds the plant from the raw water tank.', cam: { yaw: 0.2, pitch: 0.18, dist: 4.6, tx: -2.3, ty: 0.85 }, tags: [['Raw water tank', [-3.4, 0.8, 0.6]], ['Raw water pump', [-1.4, 0.5, 0.3]]] },
      { name: 'Cartridge filter', text: 'Catches fine particles before they can reach the membranes.', cam: { yaw: 0.1, pitch: 0.12, dist: 3, tx: -0.7, ty: 0.8 }, tags: [['Cartridge filter', [-0.95, 0.8, 0.28]]] },
      { name: 'High-pressure pump', text: 'Raises the pressure so water can pass through the membranes.', cam: { yaw: 0.05, pitch: 0.12, dist: 3.4, tx: 0.25, ty: 0.95 }, tags: [['High-pressure pump', [0.02, 0.6, 0.35]], ['SAARK RO panel', [-0.35, 2.3, -0.6]]] },
      { name: 'Membranes', text: 'Purified water, called permeate, is separated from the concentrated reject.', cam: { yaw: -0.2, pitch: 0.12, dist: 4.8, tx: 2.2, ty: 1.0 }, tags: [['Membrane housings', [1.85, 1.62, 0.32]], ['Reject', [2.7, 0.16, 0.26]], ['Permeate', [3.5, 0.95, 0.26]]] },
      { name: 'Seen from anywhere', text: 'Pump status travels over RS-485 Modbus to the mobile and web dashboard.', cam: { yaw: -0.1, pitch: 0.14, dist: 8.6, tx: 0.4, ty: 1.05 }, tags: [['SAARK RO panel', [-0.35, 2.3, -0.6]], ['Permeate tank', [4.35, 0.7, 0.6]]] },
    ],
  },
}
const fire = (bms: boolean): Work => ({
  title: bms ? 'Fire pump status, beside everything else' : 'Inside a fire pump room', text: bms ? 'The panel stays in the pump room. Its status travels to the SAARK BMS.' : 'The equipment a SAARK fire panel is built to control.', make: () => sim(0, 0), run: () => {}, scene: { at: 'fire', bms }, read: () => [],
  note: 'Non-operational marketing visualisation. It does not show an operating or emergency sequence.',
  steps: [
    ...(bms ? [{ name: 'On the desk and on the phone', text: 'Fire pump status can be seen on a laptop or phone, with the other building services.', cam: { yaw: -0.05, pitch: 0.2, dist: 4.6, tx: -3.3, ty: 1.05, tz: 1.2 }, tags: [['SAARK BMS', [-3.4, 1.28, 1.6]], ['Mobile application', [-2.8, 1.1, 1.95]]] } as Step] : []),
    { name: 'The fire panel', text: 'LED indicators, rotary selector switches and manual controls, in a red enclosure.', cam: { yaw: 0.3, pitch: 0.1, dist: 5.4, tx: -3, ty: 1.0 }, tags: [['Fire fighting panel', [-3.6, 1.85, 0.2]]] },
    { name: 'Hydrant and sprinkler pumps', text: 'Electric pumps for the hydrant and sprinkler lines.', cam: { yaw: 0.1, pitch: 0.14, dist: 5, tx: -1, ty: 0.85 }, tags: [['Hydrant pump', [-1.4, 0.65, 0.35]], ['Sprinkler pump', [0.1, 0.65, 0.35]]] },
    { name: 'Diesel engine pump', text: 'An engine-driven pump. The panel includes an auto-crank relay and engine safety circuitry.', cam: { yaw: -0.2, pitch: 0.14, dist: 4.4, tx: 1.8, ty: 0.85 }, tags: [['Diesel engine', [2.05, 1.12, 0.1]]] },
    { name: 'Jockey pump and pressure switches', text: 'A small pump makes up minor pressure loss in the line. Pressure switches report to the panel.', cam: { yaw: -0.35, pitch: 0.16, dist: 4.6, tx: 2.3, ty: 1.1, tz: 0.3 }, tags: [['Jockey pump', [2.86, 0.92, 0.8]], ['Pressure switch', [2, 1.95, 0.12]]] },
  ],
})
WORKS['fire-fighting-panel'] = fire(false); WORKS['fire-bms-integration'] = fire(true)
const LITRES = 2000, RANGE = 2
WORKS['ultrasonic-level-controller'] = {
  title: 'Measuring water without touching it', text: 'Sound does the work. Move the level and watch the distance change.', control: { label: 'Water level', low: 'Empty', high: 'Full', value: pct }, make: () => sim(0.62, 0, { tank: 0.62 }),
  run: (s, dt) => { const o = s.level.tank; s.level.tank = near(o, 0.04 + s.u * 0.92, dt, 1.6); const v = (s.level.tank - o) / Math.max(dt, 0.001); s.flow.in = near(s.flow.in ?? 0, v > 0.004 ? 1 : 0, dt, 3); s.flow.out = near(s.flow.out ?? 0, v < -0.004 ? 1 : 0, dt, 3) },
  scene: { at: 'ultrasonic' },
  read: (s) => { const l = Math.max(0, Math.min(1, (s.level.tank - 0.04) / 0.92)); return [['Distance to water', `${(0.15 + (1 - l) * (RANGE - 0.15)).toFixed(2)} m`], ['Level', pct(l)], ['Volume', `${(Math.round((l * LITRES) / 10) * 10).toLocaleString('en-IN')} L`], ['Alarm', l > 0.95 ? 'High level' : l < 0.1 ? 'Low level' : 'None']] },
  steps: [
    { name: 'Above the water', text: 'The sensor hangs over the tank. Nothing touches the water, so nothing fouls.', cam: { yaw: -0.25, pitch: 0.16, dist: 6.6, tx: 0.3, ty: 1.45 }, tags: [['Ultrasonic sensor', [0.1, 2.5, 0.1]], ['Controller', [1.85, 1.65, 0.05]]] },
    { name: 'Pulse and echo', text: 'It sends short sound pulses down and listens for the echo. The time between them gives the distance.', cam: { yaw: 0.05, pitch: 0.05, dist: 5.6, tx: 0, ty: 1.75 }, tags: [['Pulse out', [0.32, 2.0, 0.1]], ['Surface', [-0.9, 1.2, 0.7]]] },
    { name: 'Distance becomes volume', text: 'With the tank size entered, the controller works out live volume in litres and raises high and low alarms.', cam: { yaw: -0.3, pitch: 0.08, dist: 3.4, tx: 1.6, ty: 1.35 }, tags: [['UWWM-01 controller', [1.85, 1.65, 0.05]]] },
  ],
  note: 'Example tank of 2,000 litres.',
}
WORKS['hydrostatic-level-controller'] = {
  title: 'Weighing the water above', text: 'The deeper the water, the higher the pressure at the bottom. Move the level to see both.', control: { label: 'Water level', low: 'Empty', high: 'Full', value: pct }, make: () => sim(0.7, 0, { tank: 0.7 }),
  run: (s, dt) => { s.level.tank = near(s.level.tank, 0.1 + s.u * 0.87, dt, 1.5) }, scene: { at: 'hydrostatic' },
  read: (s) => { const m = Math.max(0, ((s.level.tank - 0.1) / 0.87) * 6); return [['Depth above sensor', `${m.toFixed(1)} m`], ['Pressure at sensor', `${(m * 0.0981).toFixed(2)} bar`], ['Level', pct(m / 6)]] },
  steps: [
    { name: 'Lowered to the bottom', text: 'A stainless steel sensor hangs on its cable close to the floor of a deep tank.', cam: { yaw: -0.25, pitch: 0.14, dist: 8.6, tx: 0.35, ty: 1.8 }, tags: [['Submersible sensor', [0.1, 0.5, 0.1]], ['Controller', [1.5, 2, 0.1]]] },
    { name: 'Depth is pressure', text: 'Each metre of water adds about 0.1 bar. Foam and steam at the surface make no difference.', cam: { yaw: 0.06, pitch: 0.06, dist: 5.6, tx: -0.1, ty: 1.35 }, tags: [['Head of water', [-0.38, 1.3, 0.32]]] },
    { name: 'Pressure becomes level', text: 'The controller turns the reading into level and live volume, with relay contacts for control.', cam: { yaw: -0.3, pitch: 0.08, dist: 3.4, tx: 1.3, ty: 1.75 }, tags: [['UWWM-01 controller', [1.5, 2, 0.1]], ['Relay and sensor terminals', [1.5, 1.6, 0.1]]] },
  ],
  note: 'Example tank, 6 metres deep.',
}
