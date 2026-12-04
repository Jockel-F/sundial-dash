/* Szene vacuum (T3). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'vacuum', entity: 'vacuum.s', name: 'Saugroboter', battery: 'sensor.sb' },
  states: [
    ['saugt', { 'vacuum.s': ['cleaning',{}], 'sensor.sb': ['64'] }],
    ['Station', { 'vacuum.s': ['docked'], 'sensor.sb': ['100'] }],
    ['zurück', { 'vacuum.s': ['returning'], 'sensor.sb': ['23'] }],
    ['Pause', { 'vacuum.s': ['paused'], 'sensor.sb': ['64'] }],
    ['bereit', { 'vacuum.s': ['idle'] }],
    ['Fehler', { 'vacuum.s': ['error'] }],
    ['offline', { 'vacuum.s': ['unavailable'] }],
  ],
});
