/* Ziehen Licht (U0b): Szenen für die Galerie und Fälle für test/drag.mjs. Klassisches Skript, kein import/export.
   Fälle (SD_DRAG_CASES): scene = cfg.name, state = Szenenzustand, kind = drag|tap|hold|touch, dx/dy in px.
   test/drag.mjs setzt die Kachel auf 200 px Breite: 100 % ≙ 400 px (E2). overlay = Wert-Anzeige kurz vor dem Loslassen (null = keine),
   after = Wert-Anzeige nach der Mock-Antwort (z. B. „Fehler“),
   label = Statuszeile nach der Mock-Antwort, call = erwarteter Service-Aufruf (null = keiner), fail = Mock-Aufruf schlägt fehl. */
(globalThis.SD_SCENE_PARTS ||= []).push(
  { cfg: { icon: 'light', entity: 'light.drag', name: 'Licht Flur' }, states: [
    ['aus', { 'light.drag': ['off', { supported_color_modes: ['color_temp', 'rgb'] }] }],
    ['80 %', { 'light.drag': ['on', { supported_color_modes: ['color_temp', 'rgb'], color_mode: 'rgb', rgb_color: [255, 206, 166], brightness: 204 }] }],
    ['nur an/aus', { 'light.drag': ['on', { supported_color_modes: ['onoff'], color_mode: 'onoff' }] }],
    ['offline', { 'light.drag': ['unavailable'] }],
  ] },
  { cfg: { icon: 'light', entity: 'light.nodrag', name: 'Licht fest', drag: false }, states: [
    ['aus', { 'light.nodrag': ['off', { supported_color_modes: ['rgb'] }] }],
    ['an', { 'light.nodrag': ['on', { supported_color_modes: ['rgb'], color_mode: 'rgb', rgb_color: [80, 130, 255], brightness: 128 }] }],
  ] },
);
(globalThis.SD_DRAG_CASES ||= []).push(
  { name: 'Licht: aus → 72 %', scene: 'Licht Flur', state: 'aus', kind: 'drag', dx: 288, dy: 0, overlay: '72 %', label: 'an · 72 %', call: ['light', 'turn_on', { entity_id: 'light.drag', brightness_pct: 72 }] },
  { name: 'Licht: 80 → 30 %', scene: 'Licht Flur', state: '80 %', kind: 'drag', dx: -200, dy: 0, overlay: '30 %', label: 'an · 30 %', call: ['light', 'turn_on', { entity_id: 'light.drag', brightness_pct: 30 }] },
  { name: 'Licht: nach links bis aus', scene: 'Licht Flur', state: '80 %', kind: 'drag', dx: -360, dy: 0, overlay: 'aus', label: 'aus', call: ['light', 'turn_off', { entity_id: 'light.drag' }] },
  { name: 'Licht: Fehler beim Aufruf', scene: 'Licht Flur', state: '80 %', kind: 'drag', dx: -200, dy: 0, overlay: '30 %', after: 'Fehler', label: 'an · 80 %', fail: true, call: ['light', 'turn_on', { entity_id: 'light.drag', brightness_pct: 30 }] },
  /* Negativfälle */
  { name: 'Licht: senkrecht → kein Aufruf', scene: 'Licht Flur', state: '80 %', kind: 'drag', dx: 12, dy: 120, overlay: null, call: null },
  { name: 'Licht: nur an/aus → nicht ziehbar', scene: 'Licht Flur', state: 'nur an/aus', kind: 'drag', dx: 200, dy: 0, overlay: null, call: null },
  { name: 'Licht: offline → nicht ziehbar', scene: 'Licht Flur', state: 'offline', kind: 'drag', dx: 200, dy: 0, overlay: null, call: null },
  { name: 'Licht: drag:false → kein Aufruf', scene: 'Licht fest', state: 'aus', kind: 'drag', dx: 288, dy: 0, overlay: null, call: null },
  { name: 'Licht: Tippen schaltet Szene weiter', scene: 'Licht Flur', state: 'aus', kind: 'tap', nextState: '80 %', call: null },
  { name: 'Licht: Halten → more-info', scene: 'Licht Flur', state: '80 %', kind: 'hold', moreInfo: 'light.drag', call: null },
  { name: 'Licht: Touch senkrecht → kein Aufruf', scene: 'Licht Flur', state: '80 %', kind: 'touch', dx: 6, dy: 120, call: null },
  { name: 'Licht: Touch waagerecht → Aufruf (Best-Effort)', scene: 'Licht Flur', state: 'aus', kind: 'touch', dx: 288, dy: 0, bestEffort: true, call: ['light', 'turn_on', { entity_id: 'light.drag', brightness_pct: 72 }] },
);
