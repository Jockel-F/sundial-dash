/* Steuerung cover (Rollo, Garagentor …): Position 0–100 % per Ziehen (100 = offen). Reine Funktionen, Schnittstelle siehe docs/THEMING.md Abschnitt 7. */
export const span = 'percent';

const SET_POSITION = 4; /* CoverEntityFeature.SET_POSITION (Wert 4) */
const OFFLINE = ['unavailable', 'unknown'];

const position = (s) => {
  const p = s?.attributes?.current_position;
  return typeof p === 'number' && !isNaN(p) ? p : null;
};

/* ziehbar mit SET_POSITION in supported_features; fehlt das Attribut, reicht current_position. Nie bei unavailable/unknown. */
export function supports(s) {
  if (!s || OFFLINE.includes(s.state)) return false;
  const f = s.attributes?.supported_features;
  if (typeof f === 'number') return (f & SET_POSITION) !== 0;
  return position(s) !== null;
}

/* ohne current_position: offen = 100, zu = 0, sonst 50 (wie das Icon) */
export function read(s) {
  const p = position(s);
  const v = p !== null ? p : s?.state === 'open' ? 100 : s?.state === 'closed' ? 0 : 50;
  return { value: Math.max(0, Math.min(100, Math.round(v))), min: 0, max: 100, step: 1, unit: '%' };
}

export const preview = (s, v) => ({ state: v > 0 ? 'open' : 'closed', attributes: { current_position: v } });

export const call = (entityId, v) => ['cover', 'set_cover_position', { entity_id: entityId, position: v }];

export const format = (v) => (v <= 0 ? 'zu' : v >= 100 ? 'offen' : `${v} % offen`);

/* E5: gemeldete Position passt zum Zielwert (±1); ohne current_position zählt der Zustand offen/zu */
export function matches(s, v) {
  if (!s || OFFLINE.includes(s.state)) return false;
  const p = position(s);
  if (p !== null) return Math.abs(p - v) <= 1;
  return v <= 0 ? s.state === 'closed' : v >= 100 ? s.state === 'open' : false;
}
