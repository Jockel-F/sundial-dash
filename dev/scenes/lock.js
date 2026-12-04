/* Szene lock (Platzhalter T0, Icon-Task ergänzt Zustände). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'lock', entity: 'lock.h', name: 'Haustür' },
  states: [
    ['verriegelt', { 'lock.h': ['locked'] }],
    ['entriegelt', { 'lock.h': ['unlocked'] }],
    ['verriegelt …', { 'lock.h': ['locking'] }],
    ['entriegelt …', { 'lock.h': ['unlocking'] }],
    ['geöffnet', { 'lock.h': ['open'] }],
    ['klemmt', { 'lock.h': ['jammed'] }],
    ['offline', { 'lock.h': ['unavailable'] }],
  ],
});
