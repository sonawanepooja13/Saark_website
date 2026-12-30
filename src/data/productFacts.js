/**
 * Three key figures for the top of each product page, [figure, what it measures].
 * Taken from each product's record in src/motion/catalogue.ts. Check them when the catalogue changes.
 */
export const KEY_FACTS = {
  '2-pump-single-vfd-panel': [['7-inch', 'HMI touch screen'], ['Up to 4', 'Pumps, duty + standby'], ['0.5–50 HP+', 'Motor capacity']],
  '3-pump-single-vfd-panel': [['3 pumps', 'On one drive'], ['HMI', 'Touch screen'], ['1 per pump', 'Selector switch']],
  '2-pump-multi-vfd-panel': [['Up to 6', 'Pumps, run together'], ['7-inch', 'HMI touch screen'], ['0.5–50 HP+', 'Motor capacity']],
  '3-pump-multi-vfd-panel': [['3 drives', 'One for each pump'], ['HMI', 'Touch screen'], ['Ventilated', 'Enclosure']],
  'hvac-4-pump-panel': [['4 pumps', 'Chilled + condenser'], ['1–75 HP+', 'Motor capacity'], ['Onboard', 'Data logging']],
  'hvac-5-pump-panel': [['5 drives', 'Multi-VFD'], ['Double-door', 'Ventilated enclosure'], ['HMI', 'Touch screen']],
  'hvac-6-pump-panel': [['6 drives', 'Multi-VFD'], ['Double-door', 'Ventilated enclosure'], ['HMI', 'Touch screen']],
  'booster-pump-panels': [['4 pumps', 'In the set shown'], ['VFD or fixed', 'Speed control'], ['Complete', 'System protection']],
  'fixed-speed-panels': [['16x2 LCD', 'Pump controller'], ['2 to 4', 'Pumps'], ['0.5–50 HP+', 'Motor capacity']],
  'outdoor-panels': [['2 pumps', 'Fixed speed'], ['Hooded', 'Outdoor enclosure'], ['Glazed', 'Outer door']],
  'stp-control-panel': [['Up to 4', 'Pumps, duty + standby'], ['0.5–50 HP+', 'Motor capacity'], ['HMI', 'Data logging']],
  'wtp-control-panel': [['Up to 4', 'Pumps, duty + standby'], ['0.5–50 HP+', 'Motor capacity'], ['HMI', 'Data logging']],
  'ro-iot-panel': [['2 pumps', 'Raw + high pressure'], ['0.5–20 HP+', 'Motor capacity'], ['IP54', 'Enclosure']],
  'fire-fighting-panel': [['Electric + diesel', 'Fire pumps'], ['Auto start', 'Pressure switch'], ['12/24V DC', 'Engine supply']],
  'fire-bms-integration': [['Live', 'Fire pump status'], ['Web + mobile', 'Access'], ['BMS', 'Connected']],
  'ultrasonic-level-controller': [['10 ft', 'Range (3 m)'], ['Non-contact', 'Sensor'], ['Litres', 'Live volume']],
  'hydrostatic-level-controller': [['Submersible', 'Sensor'], ['Foam + steam', 'Immune'], ['Litres', 'Live volume']],
  'building-management-system': [['6+', 'Building services'], ['Web + mobile', 'Access'], ['Live', 'Faults and levels']],
  'iot-monitoring': [['RS-485', 'Modbus RTU'], ['Live', 'Voltage, current, pressure'], ['Remote', 'Dashboard']],
  'web-dashboard': [['Any', 'Browser'], ['Tanks + valves', 'In one view'], ['Auto / manual', 'Valve status']],
  'mobile-application': [['Phone', 'App'], ['Alerts', 'For faults'], ['Live', 'Tank levels']],
};
