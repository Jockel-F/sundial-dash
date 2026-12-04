/* Steuerung Ventilator (Domain fan): Drehzahl 0–100 % per Ziehen, Schritt percentage_step. Reine Funktionen, Schnittstelle siehe docs/THEMING.md Abschnitt 7. */
import { roundStep } from '../drag.js';

export const span = 'percent';

const SET_SPEED = 1; // FanEntityFeature.SET_SPEED

/* Schrittweite aus percentage_step (Std. 1); bei Stufen-Lüftern z. B. 33,333… (3 Stufen) */
function stepOf(s) {
  const st = Number(s?.attributes?.percentage_step);
  return st > 0 && st <= 100 ? st : 1;
}

/* Rasterwert (z. B. 66,666…) -> ganze Prozent wie HA (abrunden: 3 Stufen = 33/66/100), begrenzt auf 0–100 */
const pct = (v) => Math.min(100, Math.max(0, Math.floor(Number(v) + 1e-6) || 0));

/* ziehbar mit SET_SPEED in supported_features; fehlt das Attribut, reicht ein vorhandenes percentage. Nie bei unavailable. */
export function supports(s) {
  if (!s || s.state === 'unavailable') return false;
  const f = s.attributes?.supported_features;
  if (f != null && f !== '') return (Number(f) & SET_SPEED) !== 0;
  const p = s.attributes?.percentage;
  return p != null && p !== '' && !isNaN(Number(p));
}

/* Startwert: percentage auf das Schrittraster gelegt; aus = 0, an ohne percentage = 100 */
export function read(s) {
  const step = stepOf(s);
  const p = Number(s?.attributes?.percentage);
  const raw = s?.state === 'on' ? (s.attributes?.percentage == null || isNaN(p) ? 100 : p) : 0;
  return { value: roundStep(raw, { min: 0, max: 100, step }), min: 0, max: 100, step, unit: '%' };
}

export const preview = (s, v) => ({ state: pct(v) > 0 ? 'on' : 'off', attributes: { percentage: pct(v) } });

export const call = (entityId, v) => ['fan', 'set_percentage', { entity_id: entityId, percentage: pct(v) }];

export const format = (v) => (pct(v) > 0 ? `${pct(v)} %` : 'aus');

/* E5: passt der gemeldete State zum Zielwert (±1 Schritt)? */
export function matches(s, v) {
  if (!s) return false;
  if (pct(v) <= 0) return s.state === 'off';
  return s.state === 'on' && Math.abs(read(s).value - v) <= stepOf(s) + 1e-6;
}
