/* Szene motion (Platzhalter T0, Icon-Task ergänzt Zustände). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'motion', entity: 'binary_sensor.m', name: 'Bewegung' },
  states: [
    ['Bewegung', { 'binary_sensor.m': ['on',{'device_class':'motion'}] }],
    ['keine Bewegung', { 'binary_sensor.m': ['off',{'device_class':'motion'}] }],
    ['belegt', { 'binary_sensor.m': ['on',{'device_class':'occupancy'}] }],
    ['frei', { 'binary_sensor.m': ['off',{'device_class':'occupancy'}] }],
    ['offline', { 'binary_sensor.m': ['unavailable'] }],
  ],
});
