/* Szenen tv-Bauformen Beamer und Konsole (U0a, Formen U10). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'tv', variant: 'projector', entity: 'media_player.beamer', name: 'Beamer' },
  states: [
    ['an', { 'media_player.beamer': ['on', { media_title: 'Kinoabend' }] }],
    ['aus', { 'media_player.beamer': ['off'] }],
    ['offline', { 'media_player.beamer': ['unavailable'] }],
  ],
}, {
  cfg: { icon: 'tv', variant: 'console', entity: 'media_player.ps5', name: 'Konsole' },
  states: [
    ['an', { 'media_player.ps5': ['on', { app_name: 'Rennspiel' }] }],
    ['aus', { 'media_player.ps5': ['off'] }],
    ['offline', { 'media_player.ps5': ['unavailable'] }],
  ],
});
