/* Szene leak (T9). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'leak', entity: 'binary_sensor.l', name: 'Wassermelder' },
  states: [
    ['nass', { 'binary_sensor.l': ['on'] }],
    ['trocken', { 'binary_sensor.l': ['off'] }],
    ['offline', { 'binary_sensor.l': ['unavailable'] }],
  ],
});
