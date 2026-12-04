/* Szenen Soundbar (speaker) und Router (server) (U0a, Formen U11). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'speaker', variant: 'soundbar', entity: 'media_player.bar', name: 'Soundbar' },
  states: [
    ['spielt', { 'media_player.bar': ['playing', { media_title: 'Tagesschau' }] }],
    ['Pause', { 'media_player.bar': ['paused'] }],
    ['bereit', { 'media_player.bar': ['idle'] }],
    ['aus', { 'media_player.bar': ['off'] }],
  ],
}, {
  cfg: { icon: 'server', variant: 'router', entity: 'binary_sensor.router', name: 'Router' },
  states: [
    ['online', { 'binary_sensor.router': ['on'] }],
    ['offline', { 'binary_sensor.router': ['off'] }],
    ['nicht erreichbar', { 'binary_sensor.router': ['unavailable'] }],
  ],
});
