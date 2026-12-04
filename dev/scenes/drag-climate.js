/* Ziehen climate (U1): Szenen für die Galerie und Fälle für test/drag.mjs. Klassisches Skript, kein import/export.
   Format der Fälle wie in drag-light.js. Temperatur: 1 Schritt je 12 px (E2), Schritt = target_temp_step (Std. 0,5).
   supported_features 385 = TARGET_TEMPERATURE | TURN_OFF | TURN_ON, 393 zusätzlich FAN_MODE, 386 = nur Bereich (ohne Bit 1). */
(globalThis.SD_SCENE_PARTS ||= []).push(
  { cfg: { icon: 'heater', entity: 'climate.drag_h', name: 'Heizung Wohnzimmer' }, states: [
    ['heizt', { 'climate.drag_h': ['heat', { supported_features: 385, hvac_action: 'heating', current_temperature: 19.2, temperature: 21, min_temp: 7, max_temp: 25, target_temp_step: 0.5 }] }],
    ['aus', { 'climate.drag_h': ['off', { supported_features: 385, current_temperature: 18.4, min_temp: 7, max_temp: 25 }] }],
    ['offline', { 'climate.drag_h': ['unavailable'] }],
  ] },
  { cfg: { icon: 'aircon', entity: 'climate.drag_ac', name: 'Klimagerät Büro' }, states: [
    ['kühlt', { 'climate.drag_ac': ['cool', { supported_features: 393, hvac_action: 'cooling', current_temperature: 26, temperature: 24, min_temp: 16, max_temp: 30, target_temp_step: 1 }] }],
    ['aus', { 'climate.drag_ac': ['off', { supported_features: 393, current_temperature: 26, min_temp: 16, max_temp: 30, target_temp_step: 1 }] }],
    ['Bereich', { 'climate.drag_ac': ['heat_cool', { supported_features: 386, current_temperature: 23, temperature: null, target_temp_low: 20, target_temp_high: 25, min_temp: 16, max_temp: 30 }] }],
  ] },
);
(globalThis.SD_DRAG_CASES ||= []).push(
  { name: 'Heizung: 21 → 22,5 °C', scene: 'Heizung Wohnzimmer', state: 'heizt', kind: 'drag', dx: 36, dy: 0, overlay: '22,5 °C', label: '19,2 → 22,5 °C', call: ['climate', 'set_temperature', { entity_id: 'climate.drag_h', temperature: 22.5 }] },
  { name: 'Heizung: Grenze max_temp 25 °C', scene: 'Heizung Wohnzimmer', state: 'heizt', kind: 'drag', dx: 150, dy: 0, overlay: '25,0 °C', label: '19,2 → 25,0 °C', call: ['climate', 'set_temperature', { entity_id: 'climate.drag_h', temperature: 25 }] },
  { name: 'Heizung: 21 → 19,5 °C', scene: 'Heizung Wohnzimmer', state: 'heizt', kind: 'drag', dx: -36, dy: 0, overlay: '19,5 °C', label: '19,2 → 19,5 °C', call: ['climate', 'set_temperature', { entity_id: 'climate.drag_h', temperature: 19.5 }] },
  { name: 'Klimagerät kühlt: 24 → 21 °C (Schritt 1)', scene: 'Klimagerät Büro', state: 'kühlt', kind: 'drag', dx: -36, dy: 0, overlay: '21 °C', label: 'kühlt · 26,0 → 21,0 °C', call: ['climate', 'set_temperature', { entity_id: 'climate.drag_ac', temperature: 21 }] },
  { name: 'Klimagerät: Grenze min_temp 16 °C', scene: 'Klimagerät Büro', state: 'kühlt', kind: 'drag', dx: -160, dy: 0, overlay: '16 °C', label: 'kühlt · 26,0 → 16,0 °C', call: ['climate', 'set_temperature', { entity_id: 'climate.drag_ac', temperature: 16 }] },
  { name: 'Heizung: Fehler beim Aufruf', scene: 'Heizung Wohnzimmer', state: 'heizt', kind: 'drag', dx: 36, dy: 0, overlay: '22,5 °C', after: 'Fehler', label: '19,2 → 21,0 °C', fail: true, call: ['climate', 'set_temperature', { entity_id: 'climate.drag_h', temperature: 22.5 }] },
  /* Negativfälle */
  { name: 'Heizung: weniger als 1 Schritt → kein Aufruf', scene: 'Heizung Wohnzimmer', state: 'heizt', kind: 'drag', dx: 5, dy: 0, overlay: '21,0 °C', label: '19,2 → 21,0 °C', call: null },
  { name: 'Heizung: aus → nicht ziehbar', scene: 'Heizung Wohnzimmer', state: 'aus', kind: 'drag', dx: 36, dy: 0, overlay: null, call: null },
  { name: 'Heizung: offline → nicht ziehbar', scene: 'Heizung Wohnzimmer', state: 'offline', kind: 'drag', dx: 36, dy: 0, overlay: null, call: null },
  { name: 'Klimagerät: aus → nicht ziehbar', scene: 'Klimagerät Büro', state: 'aus', kind: 'drag', dx: 36, dy: 0, overlay: null, call: null },
  { name: 'Klimagerät: heat_cool-Bereich → nicht ziehbar', scene: 'Klimagerät Büro', state: 'Bereich', kind: 'drag', dx: 36, dy: 0, overlay: null, call: null },
  { name: 'Klimagerät: senkrecht → kein Aufruf', scene: 'Klimagerät Büro', state: 'kühlt', kind: 'drag', dx: 6, dy: 100, overlay: null, call: null },
  { name: 'Heizung: Halten → more-info', scene: 'Heizung Wohnzimmer', state: 'heizt', kind: 'hold', moreInfo: 'climate.drag_h', call: null },
);
