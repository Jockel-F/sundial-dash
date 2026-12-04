/* Steuerung Licht (Domain light): Helligkeit 0–100 % per Ziehen. Reine Funktionen, Schnittstelle siehe docs/THEMING.md Abschnitt 7. */
export const span = 'percent';

/* ziehbar, wenn supported_color_modes fehlt oder mehr als nur „onoff“ kann */
export function supports(s) {
  const m = s?.attributes?.supported_color_modes;
  return !Array.isArray(m) || m.some((x) => x !== 'onoff');
}

export function read(s) {
  const on = s?.state === 'on';
  const b = Number(s?.attributes?.brightness ?? 255);
  return { value: on ? Math.round(b / 2.55) : 0, min: 0, max: 100, step: 1, unit: '%' };
}

export const preview = (s, v) => ({ state: v > 0 ? 'on' : 'off', attributes: { brightness: Math.round(v * 2.55) } });

export const call = (entityId, v) => (v > 0 ? ['light', 'turn_on', { entity_id: entityId, brightness_pct: v }] : ['light', 'turn_off', { entity_id: entityId }]);

export const format = (v) => (v > 0 ? `${v} %` : 'aus');

/* E5: passt der gemeldete State zum Zielwert (±1 Schritt)? */
export function matches(s, v) {
  if (!s) return false;
  if (v <= 0) return s.state === 'off';
  return s.state === 'on' && Math.abs(read(s).value - v) <= 1;
}
