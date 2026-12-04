/* Szene sprinkler (U15). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'sprinkler', entity: 'valve.rasen', name: 'Bewässerung' },
  states: [
    ['wässert', { 'valve.rasen': ['open'] }],
    ['öffnet', { 'valve.rasen': ['opening'] }],
    ['aus', { 'valve.rasen': ['closed'] }],
    ['offline', { 'valve.rasen': ['unavailable'] }],
  ],
}, {
  cfg: { icon: 'sprinkler', entity: 'switch.regner_beet', name: 'Regner Beet' },
  states: [
    ['an (switch)', { 'switch.regner_beet': ['on'] }],
    ['aus (switch)', { 'switch.regner_beet': ['off'] }],
  ],
});
