/* Steuerung climate (Heizung, Klimagerät): Solltemperatur per Ziehen, 1 Schritt je 12 px (E2).
   Reine Funktionen, Schnittstelle siehe docs/THEMING.md Abschnitt 7. */
import { roundStep } from '../drag.js';

export const span = 'step';

const TARGET_TEMPERATURE = 1; // ClimateEntityFeature.TARGET_TEMPERATURE
const n = (v) => (v === null || v === undefined || v === '' || isNaN(Number(v)) ? null : Number(v));
const decimals = (step) => { const s = String(step); const i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; };

function range(a) {
  const min = n(a.min_temp) ?? 7, max = n(a.max_temp) ?? 35;
  const st = n(a.target_temp_step);
  return { min, max, step: st > 0 ? st : 0.5 };
}

/* ziehbar mit Bit TARGET_TEMPERATURE (fehlt supported_features: temperature vorhanden);
   nicht bei off/unavailable und nicht bei heat_cool mit Bereich target_temp_low/high */
export function supports(s) {
  if (!s || s.state === 'off' || s.state === 'unavailable') return false;
  const a = s.attributes || {};
  if (s.state === 'heat_cool' && (n(a.target_temp_low) !== null || n(a.target_temp_high) !== null)) return false;
  const f = n(a.supported_features);
  return f === null ? n(a.temperature) !== null : (f & TARGET_TEMPERATURE) !== 0;
}

/* Startwert: temperature (fehlt sie: current_temperature, sonst min), auf den Schritt gerundet und begrenzt */
export function read(s) {
  const a = s?.attributes || {};
  const r = range(a);
  const t = n(a.temperature) ?? n(a.current_temperature) ?? r.min;
  return { value: roundStep(t, r), ...r, unit: '°C' };
}

export const preview = (s, v) => ({ attributes: { temperature: v } });

export const call = (entityId, v) => ['climate', 'set_temperature', { entity_id: entityId, temperature: v }];

/* „21,5 °C“ – Nachkommastellen wie der Schritt (0,5 → eine Stelle), Komma */
export function format(v, s) {
  const d = decimals(range(s?.attributes || {}).step);
  return `${Number(v).toFixed(d).replace('.', ',')} °C`;
}

/* E5: gemeldete Solltemperatur passt zum Zielwert (±1 Schritt) */
export function matches(s, v) {
  if (!s || s.state === 'unavailable') return false;
  const t = n(s.attributes?.temperature);
  return t !== null && Math.abs(t - v) <= range(s.attributes).step + 1e-9;
}
