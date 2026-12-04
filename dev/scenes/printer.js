/* Szene printer (U14). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'printer', entity: 'sensor.drucker', ink: 'sensor.drucker_tinte', name: 'Drucker' },
  states: [
    ['druckt', { 'sensor.drucker': ['printing'], 'sensor.drucker_tinte': ['64'] }],
    ['druckt, Tinte knapp', { 'sensor.drucker': ['printing'], 'sensor.drucker_tinte': ['12'] }],
    ['bereit', { 'sensor.drucker': ['idle'], 'sensor.drucker_tinte': ['64'] }],
    ['Tinte knapp', { 'sensor.drucker': ['idle'], 'sensor.drucker_tinte': ['12'] }],
    ['gestoppt', { 'sensor.drucker': ['stopped'], 'sensor.drucker_tinte': ['64'] }],
    ['offline', { 'sensor.drucker': ['unavailable'] }],
  ],
});
