/* Szene Licht-Form spot – Spot (Platzhalter U0a, U8 ergänzt). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'light', variant: 'spot', entity: 'light.spot', name: 'Spot' },
  states: [
    ['rot', { 'light.spot': ['on', { color_mode: 'rgb', rgb_color: [255, 60, 60], brightness: 230 }] }],
    ['2700 K', { 'light.spot': ['on', { color_mode: 'color_temp', color_temp_kelvin: 2700, brightness: 230 }] }],
    ['gedimmt', { 'light.spot': ['on', { color_mode: 'rgb', rgb_color: [80, 130, 255], brightness: 50 }] }],
    ['aus', { 'light.spot': ['off'] }],
    ['offline', { 'light.spot': ['unavailable'] }],
  ],
});
