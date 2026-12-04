/* Szene Licht-Form desk – Tischlampe (Platzhalter U0a, U6 ergänzt). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'light', variant: 'desk', entity: 'light.desk', name: 'Tischlampe' },
  states: [
    ['rot', { 'light.desk': ['on', { color_mode: 'rgb', rgb_color: [255, 60, 60], brightness: 230 }] }],
    ['2700 K', { 'light.desk': ['on', { color_mode: 'color_temp', color_temp_kelvin: 2700, brightness: 230 }] }],
    ['gedimmt', { 'light.desk': ['on', { color_mode: 'rgb', rgb_color: [80, 130, 255], brightness: 50 }] }],
    ['aus', { 'light.desk': ['off'] }],
    ['offline', { 'light.desk': ['unavailable'] }],
  ],
});
