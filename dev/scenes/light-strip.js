/* Szene Licht-Form strip – LED-Streifen (Platzhalter U0a, U7 ergänzt). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'light', variant: 'strip', entity: 'light.strip', name: 'LED-Streifen' },
  states: [
    ['rot', { 'light.strip': ['on', { color_mode: 'rgb', rgb_color: [255, 60, 60], brightness: 230 }] }],
    ['2700 K', { 'light.strip': ['on', { color_mode: 'color_temp', color_temp_kelvin: 2700, brightness: 230 }] }],
    ['gedimmt', { 'light.strip': ['on', { color_mode: 'rgb', rgb_color: [80, 130, 255], brightness: 50 }] }],
    ['aus', { 'light.strip': ['off'] }],
    ['offline', { 'light.strip': ['unavailable'] }],
  ],
});
