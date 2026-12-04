/* Szene Licht-Form tree – Christbaum (U9). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'light', variant: 'tree', entity: 'light.tree', name: 'Christbaum' },
  states: [
    ['warmweiß', { 'light.tree': ['on', { color_mode: 'rgb', rgb_color: [255, 190, 112], brightness: 230 }] }],
    ['rot', { 'light.tree': ['on', { color_mode: 'rgb', rgb_color: [255, 60, 60], brightness: 230 }] }],
    ['2700 K', { 'light.tree': ['on', { color_mode: 'color_temp', color_temp_kelvin: 2700, brightness: 230 }] }],
    ['gedimmt', { 'light.tree': ['on', { color_mode: 'rgb', rgb_color: [80, 130, 255], brightness: 50 }] }],
    ['aus', { 'light.tree': ['off'] }],
    ['offline', { 'light.tree': ['unavailable'] }],
  ],
});
