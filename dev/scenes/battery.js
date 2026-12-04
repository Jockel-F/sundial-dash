/* Szene battery (Platzhalter T0, Icon-Task ergänzt Zustände). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'battery', entity: 'sensor.ak', name: 'Akku', charging: 'binary_sensor.ak_l' },
  states: [
    ['64 %', { 'sensor.ak': ['64'] }],
    ['voll', { 'sensor.ak': ['100'] }],
    ['schwach', { 'sensor.ak': ['8'] }],
    ['lädt', { 'sensor.ak': ['64'], 'binary_sensor.ak_l': ['on'] }],
    ['lädt leer', { 'sensor.ak': ['5'], 'binary_sensor.ak_l': ['on'] }],
    ['unbekannt', { 'sensor.ak': ['unknown'] }],
    ['offline', { 'sensor.ak': ['unavailable'] }],
  ],
});
