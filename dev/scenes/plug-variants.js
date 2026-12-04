/* Szenen plug-Bauformen Kaffeemaschine, Backofen, Kühlschrank (Platzhalter U0a, U12 ergänzt). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'plug', variant: 'coffee', entity: 'switch.kaffee', power: 'sensor.kaffee_p', name: 'Kaffeemaschine' },
  states: [
    ['brüht', { 'switch.kaffee': ['on'], 'sensor.kaffee_p': ['1320'] }],
    ['an', { 'switch.kaffee': ['on'], 'sensor.kaffee_p': ['1.2'] }],
    ['aus', { 'switch.kaffee': ['off'], 'sensor.kaffee_p': ['0'] }],
    ['an ohne Watt-Sensor', { 'switch.kaffee': ['on'] }],
    ['offline', { 'switch.kaffee': ['unavailable'] }],
  ],
}, {
  cfg: { icon: 'plug', variant: 'oven', entity: 'switch.ofen', power: 'sensor.ofen_p', temperature: 'sensor.ofen_t', name: 'Backofen' },
  states: [
    ['heizt', { 'switch.ofen': ['on'], 'sensor.ofen_p': ['2400'], 'sensor.ofen_t': ['180'] }],
    ['an', { 'switch.ofen': ['on'], 'sensor.ofen_p': ['2'], 'sensor.ofen_t': ['185'] }],
    ['aus', { 'switch.ofen': ['off'], 'sensor.ofen_p': ['0'], 'sensor.ofen_t': ['24'] }],
    ['offline', { 'switch.ofen': ['unavailable'] }],
  ],
}, {
  cfg: { icon: 'plug', variant: 'fridge', entity: 'switch.kuehl', power: 'sensor.kuehl_p', temperature: 'sensor.kuehl_t', threshold: 20, name: 'Kühlschrank' },
  states: [
    ['kühlt', { 'switch.kuehl': ['on'], 'sensor.kuehl_p': ['85'], 'sensor.kuehl_t': ['4.5'] }],
    ['Ruhe', { 'switch.kuehl': ['on'], 'sensor.kuehl_p': ['8'], 'sensor.kuehl_t': ['5.2'] }],
    ['aus', { 'switch.kuehl': ['off'], 'sensor.kuehl_p': ['0'] }],
    ['offline', { 'switch.kuehl': ['unavailable'] }],
  ],
});
