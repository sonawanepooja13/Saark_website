/** Which 3D models belong to each catalogue category, and how the rest of the page opens one. */
export const MODELS: Record<string, [id: string, name: string][]> = {
  'single-vfd': [['2-pump-single-vfd-panel', '2 Pump Single VFD'], ['3-pump-single-vfd-panel', '3 Pump Single VFD']],
  'multi-vfd': [['2-pump-multi-vfd-panel', '2 Pump Multi-VFD'], ['3-pump-multi-vfd-panel', '3 Pump Multi-VFD'], ['hvac-4-pump-panel', 'HVAC 4 Pump'], ['hvac-5-pump-panel', 'HVAC 5 Pump'], ['hvac-6-pump-panel', 'HVAC 6 Pump'], ['booster-pump-panels', 'Booster Pump Set']],
  'fixed-speed': [['fixed-speed-panels', '2 Pump Fixed Speed'], ['outdoor-panels', 'Outdoor Panel']],
  treatment: [['stp-control-panel', 'STP Panel'], ['wtp-control-panel', 'WTP Panel'], ['ro-iot-panel', 'RO IoT Panel']],
  fire: [['fire-fighting-panel', 'Fire Fighting Panel'], ['fire-bms-integration', 'Fire Panel with BMS']],
  'iot-sensors': [['ultrasonic-level-controller', 'Ultrasonic Controller'], ['hydrostatic-level-controller', 'Hydrostatic Controller'], ['building-management-system', 'BMS Platform'], ['iot-monitoring', 'IoT Monitoring'], ['web-dashboard', 'Web Dashboard'], ['mobile-application', 'Mobile App']],
}
export const categoryOf = (id: string) => Object.keys(MODELS).find((c) => MODELS[c].some((m) => m[0] === id))
export const nameOf = (id: string) => Object.values(MODELS).flat().find((m) => m[0] === id)?.[1] ?? id
