/* Ziehen Ventilator (U3): Szenen für die Galerie und Fälle für test/drag.mjs. Klassisches Skript, kein import/export.
   Format der Fälle wie in drag-light.js; Kachel 200 px breit: 100 % ≙ 400 px (E2). SET_SPEED = supported_features-Bit 1. */
(globalThis.SD_SCENE_PARTS ||= []).push(
  { cfg: { icon: 'fan', entity: 'fan.drag', name: 'Ventilator Schlafzimmer' }, states: [
    ['aus', { 'fan.drag': ['off', { supported_features: 1 | 2 | 16 | 32, percentage: 0, percentage_step: 1 }] }],
    ['60 %', { 'fan.drag': ['on', { supported_features: 1 | 2 | 16 | 32, percentage: 60, percentage_step: 1, oscillating: false }] }],
    ['ohne Attribut', { 'fan.drag': ['on', { percentage: 40 }] }],
    ['offline', { 'fan.drag': ['unavailable'] }],
  ] },
  { cfg: { icon: 'fan', entity: 'fan.stufen', name: 'Ventilator 3 Stufen' }, states: [
    ['aus', { 'fan.stufen': ['off', { supported_features: 1 | 16 | 32, percentage: 0, percentage_step: 100 / 3 }] }],
    ['Stufe 1', { 'fan.stufen': ['on', { supported_features: 1 | 16 | 32, percentage: 33, percentage_step: 100 / 3 }] }],
  ] },
  { cfg: { icon: 'fan', entity: 'fan.anaus', name: 'Ventilator an/aus' }, states: [
    ['an', { 'fan.anaus': ['on', { supported_features: 16 | 32 }] }],
    ['aus', { 'fan.anaus': ['off', { supported_features: 16 | 32 }] }],
  ] },
);
(globalThis.SD_DRAG_CASES ||= []).push(
  { name: 'Ventilator: aus → 60 %', scene: 'Ventilator Schlafzimmer', state: 'aus', kind: 'drag', dx: 240, dy: 0, overlay: '60 %', label: 'an · 60 %', call: ['fan', 'set_percentage', { entity_id: 'fan.drag', percentage: 60 }] },
  { name: 'Ventilator: 60 → 30 %', scene: 'Ventilator Schlafzimmer', state: '60 %', kind: 'drag', dx: -120, dy: 0, overlay: '30 %', label: 'an · 30 %', call: ['fan', 'set_percentage', { entity_id: 'fan.drag', percentage: 30 }] },
  { name: 'Ventilator: nach links bis aus', scene: 'Ventilator Schlafzimmer', state: '60 %', kind: 'drag', dx: -300, dy: 0, overlay: 'aus', label: 'aus', call: ['fan', 'set_percentage', { entity_id: 'fan.drag', percentage: 0 }] },
  { name: 'Ventilator: ohne supported_features, mit percentage → ziehbar', scene: 'Ventilator Schlafzimmer', state: 'ohne Attribut', kind: 'drag', dx: 80, dy: 0, overlay: '60 %', label: 'an · 60 %', call: ['fan', 'set_percentage', { entity_id: 'fan.drag', percentage: 60 }] },
  { name: 'Ventilator 3 Stufen: aus → Stufe 1 (33 %)', scene: 'Ventilator 3 Stufen', state: 'aus', kind: 'drag', dx: 150, dy: 0, overlay: '33 %', label: 'an · 33 %', call: ['fan', 'set_percentage', { entity_id: 'fan.stufen', percentage: 33 }] },
  { name: 'Ventilator 3 Stufen: Stufe 1 → Stufe 2 (66 %)', scene: 'Ventilator 3 Stufen', state: 'Stufe 1', kind: 'drag', dx: 140, dy: 0, overlay: '66 %', label: 'an · 66 %', call: ['fan', 'set_percentage', { entity_id: 'fan.stufen', percentage: 66 }] },
  { name: 'Ventilator: Fehler beim Aufruf', scene: 'Ventilator Schlafzimmer', state: '60 %', kind: 'drag', dx: -120, dy: 0, overlay: '30 %', after: 'Fehler', label: 'an · 60 %', fail: true, call: ['fan', 'set_percentage', { entity_id: 'fan.drag', percentage: 30 }] },
  /* Negativfälle */
  { name: 'Ventilator: ohne SET_SPEED/percentage → nicht ziehbar', scene: 'Ventilator an/aus', state: 'an', kind: 'drag', dx: 200, dy: 0, overlay: null, call: null },
  { name: 'Ventilator: offline → nicht ziehbar', scene: 'Ventilator Schlafzimmer', state: 'offline', kind: 'drag', dx: 200, dy: 0, overlay: null, call: null },
  { name: 'Ventilator 3 Stufen: kleiner Weg → kein Aufruf', scene: 'Ventilator 3 Stufen', state: 'aus', kind: 'drag', dx: 40, dy: 0, overlay: 'aus', label: 'aus', call: null },
);
