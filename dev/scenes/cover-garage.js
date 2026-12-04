/* Szene Garagentor (cover-Bauform garage, Platzhalter U0a, U13 ergänzt). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'cover', variant: 'garage', entity: 'cover.garage', name: 'Garagentor' },
  states: [
    ['zu', { 'cover.garage': ['closed', { current_position: 0 }] }],
    ['offen', { 'cover.garage': ['open', { current_position: 100 }] }],
    ['40 %', { 'cover.garage': ['open', { current_position: 40 }] }],
    ['90 %', { 'cover.garage': ['open', { current_position: 90 }] }],
    ['öffnet', { 'cover.garage': ['opening', { current_position: 30 }] }],
    ['schließt', { 'cover.garage': ['closing', { current_position: 70 }] }],
    ['offline', { 'cover.garage': ['unavailable'] }],
  ],
});
