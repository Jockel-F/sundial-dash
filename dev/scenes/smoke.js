/* Szene smoke (Platzhalter T0, Icon-Task ergänzt Zustände). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'smoke', entity: 'binary_sensor.sm', name: 'Rauchmelder' },
  states: [
    ['Rauch', { 'binary_sensor.sm': ['on',{'device_class':'smoke'}] }],
    ['CO', { 'binary_sensor.sm': ['on',{'device_class':'carbon_monoxide'}] }],
    ['Gas', { 'binary_sensor.sm': ['on',{'device_class':'gas'}] }],
    ['ok', { 'binary_sensor.sm': ['off',{'device_class':'smoke'}] }],
    ['offline', { 'binary_sensor.sm': ['unavailable'] }],
  ],
});
