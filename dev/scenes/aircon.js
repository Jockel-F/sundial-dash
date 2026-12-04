/* Szene aircon. Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'aircon', entity: 'climate.k', name: 'Klimagerät' },
  states: [
    ['kühlt', { 'climate.k': ['cool', { temperature: 22, current_temperature: 24 }] }],
    ['entfeuchtet', { 'climate.k': ['dry'] }],
    ['lüftet', { 'climate.k': ['fan_only'] }],
    ['heizt', { 'climate.k': ['heat', { temperature: 23, current_temperature: 20 }] }],
    ['aus', { 'climate.k': ['off'] }],
    ['offline', { 'climate.k': ['unavailable'] }],
  ],
});
