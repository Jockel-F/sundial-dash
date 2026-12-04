/* Szene camera (T11). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'camera', entity: 'camera.k', name: 'Kamera' },
  states: [
    ['live', { 'camera.k': ['streaming'] }],
    ['nimmt auf', { 'camera.k': ['recording'] }],
    ['bereit', { 'camera.k': ['idle'] }],
    ['offline', { 'camera.k': ['unavailable'] }],
  ],
});
