/* Szene solar (U19). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'solar', entity: 'sensor.pv_leistung', energy: 'sensor.pv_heute', name: 'Solar' },
  states: [
    ['sonnig', { 'sensor.pv_leistung': ['1800', { unit_of_measurement: 'W' }], 'sensor.pv_heute': ['12.4'] }],
    ['wenig', { 'sensor.pv_leistung': ['640', { unit_of_measurement: 'W' }], 'sensor.pv_heute': ['3.1'] }],
    ['Mittag (kW)', { 'sensor.pv_leistung': ['5.6', { unit_of_measurement: 'kW' }], 'sensor.pv_heute': ['21.7'] }],
    ['Nacht', { 'sensor.pv_leistung': ['0', { unit_of_measurement: 'W' }], 'sensor.pv_heute': ['12.4'] }],
    ['offline', { 'sensor.pv_leistung': ['unavailable'] }],
  ],
});
