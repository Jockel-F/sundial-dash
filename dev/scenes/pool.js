/* Szene pool (U16). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'pool', entity: 'switch.pool', temperature: 'sensor.pool_t', name: 'Pool' },
  states: [
    ['Pumpe an', { 'switch.pool': ['on'], 'sensor.pool_t': ['26.5'] }],
    ['aus', { 'switch.pool': ['off'], 'sensor.pool_t': ['24'] }],
    ['offline', { 'switch.pool': ['unavailable'] }],
  ],
}, {
  cfg: { icon: 'pool', entity: 'switch.pool_2', name: 'Pool ohne Sensor' },
  states: [
    ['Pumpe an', { 'switch.pool_2': ['on'] }],
    ['aus', { 'switch.pool_2': ['off'] }],
  ],
});
