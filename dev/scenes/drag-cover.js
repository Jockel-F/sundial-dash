/* Ziehen cover (U2): Rollo und Garagentor – Szenen für die Galerie und Fälle für test/drag.mjs. Klassisches Skript, kein import/export.
   Format der Fälle siehe dev/scenes/drag-light.js (Kachel 200 px breit: 100 % ≙ 400 px). supported_features 15 = auf|zu|Position|Stopp, 3 = nur auf|zu. */
(globalThis.SD_SCENE_PARTS ||= []).push(
  { cfg: { icon: 'cover', entity: 'cover.drag', name: 'Rollo Küche' }, states: [
    ['zu', { 'cover.drag': ['closed', { supported_features: 15, current_position: 0 }] }],
    ['40 %', { 'cover.drag': ['open', { supported_features: 15, current_position: 40 }] }],
    ['offen', { 'cover.drag': ['open', { supported_features: 15, current_position: 100 }] }],
    ['nur auf/zu', { 'cover.drag': ['open', { supported_features: 3, current_position: 50 }] }],
    ['ohne Position', { 'cover.drag': ['open', {}] }],
    ['offline', { 'cover.drag': ['unavailable'] }],
    ['unbekannt', { 'cover.drag': ['unknown', { supported_features: 15, current_position: 40 }] }],
  ] },
  { cfg: { icon: 'cover', variant: 'garage', entity: 'cover.garage_drag', name: 'Garagentor Hof' }, states: [
    ['zu', { 'cover.garage_drag': ['closed', { supported_features: 15, current_position: 0 }] }],
    ['40 %', { 'cover.garage_drag': ['open', { supported_features: 15, current_position: 40 }] }],
    ['nur auf/zu', { 'cover.garage_drag': ['closed', { supported_features: 3 }] }],
  ] },
);
(globalThis.SD_DRAG_CASES ||= []).push(
  { name: 'Rollo: zu → 40 % offen', scene: 'Rollo Küche', state: 'zu', kind: 'drag', dx: 160, dy: 0, overlay: '40 % offen', label: '40 % offen', call: ['cover', 'set_cover_position', { entity_id: 'cover.drag', position: 40 }] },
  { name: 'Rollo: offen → zu', scene: 'Rollo Küche', state: 'offen', kind: 'drag', dx: -400, dy: 0, overlay: 'zu', label: 'zu', call: ['cover', 'set_cover_position', { entity_id: 'cover.drag', position: 0 }] },
  { name: 'Rollo: 40 % → offen (Begrenzung)', scene: 'Rollo Küche', state: '40 %', kind: 'drag', dx: 300, dy: 0, overlay: 'offen', label: 'offen', call: ['cover', 'set_cover_position', { entity_id: 'cover.drag', position: 100 }] },
  { name: 'Rollo: Fehler beim Aufruf', scene: 'Rollo Küche', state: '40 %', kind: 'drag', dx: 120, dy: 0, overlay: '70 % offen', after: 'Fehler', label: '40 % offen', fail: true, call: ['cover', 'set_cover_position', { entity_id: 'cover.drag', position: 70 }] },
  { name: 'Garagentor: zu → offen', scene: 'Garagentor Hof', state: 'zu', kind: 'drag', dx: 400, dy: 0, overlay: 'offen', label: 'offen', call: ['cover', 'set_cover_position', { entity_id: 'cover.garage_drag', position: 100 }] },
  { name: 'Garagentor: 40 → 70 % offen', scene: 'Garagentor Hof', state: '40 %', kind: 'drag', dx: 120, dy: 0, overlay: '70 % offen', label: '70 % offen', call: ['cover', 'set_cover_position', { entity_id: 'cover.garage_drag', position: 70 }] },
  /* Negativfälle */
  { name: 'Rollo: ohne SET_POSITION → nicht ziehbar', scene: 'Rollo Küche', state: 'nur auf/zu', kind: 'drag', dx: 160, dy: 0, overlay: null, call: null },
  { name: 'Rollo: ohne supported_features und current_position → nicht ziehbar', scene: 'Rollo Küche', state: 'ohne Position', kind: 'drag', dx: 160, dy: 0, overlay: null, call: null },
  { name: 'Rollo: offline → nicht ziehbar', scene: 'Rollo Küche', state: 'offline', kind: 'drag', dx: 160, dy: 0, overlay: null, call: null },
  { name: 'Rollo: unknown → nicht ziehbar', scene: 'Rollo Küche', state: 'unbekannt', kind: 'drag', dx: 160, dy: 0, overlay: null, call: null },
  { name: 'Garagentor: ohne SET_POSITION → nicht ziehbar', scene: 'Garagentor Hof', state: 'nur auf/zu', kind: 'drag', dx: 400, dy: 0, overlay: null, call: null },
  { name: 'Rollo: senkrecht → kein Aufruf', scene: 'Rollo Küche', state: '40 %', kind: 'drag', dx: 12, dy: 120, overlay: null, call: null },
);
