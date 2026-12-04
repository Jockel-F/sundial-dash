/* Szene door. Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'door', entity: 'binary_sensor.d', name: 'Haustür' },
  states: [
    ['offen', { 'binary_sensor.d': ['on'] }],
    ['zu', { 'binary_sensor.d': ['off'] }],
    ['offline', { 'binary_sensor.d': ['unavailable'] }],
  ],
});
