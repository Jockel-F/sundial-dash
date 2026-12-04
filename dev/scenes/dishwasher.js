/* Szene dishwasher. Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'dishwasher', entity: 'input_select.gs', power: 'sensor.gs_p', name: 'Spülmaschine' },
  states: [
    ['läuft', { 'input_select.gs': ['Läuft'], 'sensor.gs_p': ['1234'] }],
    ['läuft ohne Leistung', { 'input_select.gs': ['Läuft'] }],
    ['fertig', { 'input_select.gs': ['Fertig'] }],
    ['aus', { 'input_select.gs': ['Aus'] }],
    ['offline', { 'input_select.gs': ['unavailable'] }],
  ],
});
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'dishwasher', entity: 'switch.gs', name: 'Geschirrspüler' },
  states: [
    ['läuft', { 'switch.gs': ['on'] }],
    ['aus', { 'switch.gs': ['off'] }],
  ],
});
