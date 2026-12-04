/* Szene charger (U18). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'charger', entity: 'switch.wallbox', power: 'sensor.wallbox_p', plugged: 'binary_sensor.wallbox_stecker', battery: 'sensor.auto_akku', name: 'Wallbox' },
  states: [
    ['lädt', { 'switch.wallbox': ['on'], 'sensor.wallbox_p': ['11000'], 'binary_sensor.wallbox_stecker': ['on'], 'sensor.auto_akku': ['64'] }],
    ['lädt (kW)', { 'switch.wallbox': ['off'], 'sensor.wallbox_p': ['3.7', { unit_of_measurement: 'kW' }], 'binary_sensor.wallbox_stecker': ['on'], 'sensor.auto_akku': ['88'] }],
    ['verbunden', { 'switch.wallbox': ['off'], 'sensor.wallbox_p': ['0'], 'binary_sensor.wallbox_stecker': ['on'] }],
    ['bereit', { 'switch.wallbox': ['off'], 'sensor.wallbox_p': ['0'], 'binary_sensor.wallbox_stecker': ['off'] }],
    ['offline', { 'switch.wallbox': ['unavailable'] }],
  ],
});
