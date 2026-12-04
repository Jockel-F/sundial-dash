/* Szene Licht-Form ceiling – Deckenlampe (Platzhalter U0a, U4 ergänzt). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'light', variant: 'ceiling', entity: 'light.ceiling', name: 'Deckenlampe' },
  states: [
    ['rot', { 'light.ceiling': ['on', { color_mode: 'rgb', rgb_color: [255, 60, 60], brightness: 230 }] }],
    ['2700 K', { 'light.ceiling': ['on', { color_mode: 'color_temp', color_temp_kelvin: 2700, brightness: 230 }] }],
    ['gedimmt', { 'light.ceiling': ['on', { color_mode: 'rgb', rgb_color: [80, 130, 255], brightness: 50 }] }],
    ['aus', { 'light.ceiling': ['off'] }],
    ['offline', { 'light.ceiling': ['unavailable'] }],
  ],
});
