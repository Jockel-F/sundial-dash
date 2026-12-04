/* Szene cover (T1). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'cover', entity: 'cover.r', name: 'Rollo' },
  states: [
    ['offen', { 'cover.r': ['open', { current_position: 100 }] }],
    ['zu', { 'cover.r': ['closed', { current_position: 0 }] }],
    ['42 %', { 'cover.r': ['open', { current_position: 42 }] }],
    ['öffnet', { 'cover.r': ['opening', { current_position: 30 }] }],
    ['schließt', { 'cover.r': ['closing', { current_position: 70 }] }],
    ['offline', { 'cover.r': ['unavailable'] }],
  ],
});
