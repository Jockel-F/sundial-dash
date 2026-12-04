/* Szene Licht mit Farbtemperatur (Platzhalter T0, T14 ergänzt/ändert). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'light', entity: 'light.ct', name: 'Licht (Kelvin)' },
  states: [
    ['2200 K', { 'light.ct': ['on', { color_mode: 'color_temp', color_temp_kelvin: 2200, brightness: 230 }] }],
    ['4000 K', { 'light.ct': ['on', { color_mode: 'color_temp', color_temp_kelvin: 4000, brightness: 230 }] }],
    ['6500 K', { 'light.ct': ['on', { color_mode: 'color_temp', color_temp_kelvin: 6500, brightness: 230 }] }],
    ['gedimmt', { 'light.ct': ['on', { color_mode: 'color_temp', color_temp_kelvin: 2700, brightness: 40 }] }],
  ],
});
