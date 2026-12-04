/* Szene fan (T2). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'fan', entity: 'fan.v', name: 'Ventilator' },
  states: [
    ['100 %', { 'fan.v': ['on', { percentage: 100, oscillating: false }] }],
    ['60 % schwenkt', { 'fan.v': ['on', { percentage: 60, oscillating: true }] }],
    ['20 %', { 'fan.v': ['on', { percentage: 20, oscillating: false }] }],
    ['an', { 'fan.v': ['on'] }],
    ['aus', { 'fan.v': ['off'] }],
    ['offline', { 'fan.v': ['unavailable'] }],
  ],
});
