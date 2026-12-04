/* Szene Licht-Form floor – Stehlampe (Platzhalter U0a, U5 ergänzt). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'light', variant: 'floor', entity: 'light.floor', name: 'Stehlampe' },
  states: [
    ['rot', { 'light.floor': ['on', { color_mode: 'rgb', rgb_color: [255, 60, 60], brightness: 230 }] }],
    ['2700 K', { 'light.floor': ['on', { color_mode: 'color_temp', color_temp_kelvin: 2700, brightness: 230 }] }],
    ['gedimmt', { 'light.floor': ['on', { color_mode: 'rgb', rgb_color: [80, 130, 255], brightness: 50 }] }],
    ['aus', { 'light.floor': ['off'] }],
    ['offline', { 'light.floor': ['unavailable'] }],
  ],
});
