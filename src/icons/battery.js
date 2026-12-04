import { C } from '../themes/index.js';
import { halo } from '../util.js';

/* Akku – entity: Sensor (0–100 %), optional charging: binary_sensor (on = lädt), low: Schwelle (Standard 15) */
export const STATES = ['normal', 'low', 'charging', 'unknown', 'unavailable'];
export const KEY_ATTRS = [];
export const ENTITY_KEYS = ['charging'];

export function render(h, c) {
  const s = h.states[c.entity];
  const raw = s?.state;
  const unav = !s || raw === 'unavailable';
  const n = parseFloat(raw);
  const known = !unav && !isNaN(n);
  const pct = known ? Math.max(0, Math.min(100, Math.round(n))) : 0;
  const chg = known && c.charging && h.states[c.charging]?.state === 'on';
  const low = known && pct <= (c.low ?? 15);
  const state = unav ? 'unavailable' : !known ? 'unknown' : chg ? 'charging' : low ? 'low' : 'normal';
  const col = chg ? C.active : low ? C.alert : C.ok;
  const w = Math.max(pct ? 3 : 0, Math.round(52 * pct / 100));
  const act = state === 'low' || state === 'charging';
  const label = unav ? 'nicht erreichbar' : !known ? 'unbekannt' : (chg ? 'lädt · ' : low ? 'schwach · ' : '') + pct + ' %';
  const svg = `${act ? halo(col, 60, 50) : ''}
<rect class="sd-body sd-stroke" x="20" y="38" width="76" height="44" rx="10" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<rect class="sd-stroke" x="96" y="51" width="8" height="18" rx="3" fill="${C.deviceShade}" stroke="${C.deviceStroke}"/>
<rect class="sd-screen" x="26" y="44" width="64" height="32" rx="6" fill="${C.screen}"/>
${known ? `<g class="${low && !chg ? 'sd-anim-blink' : ''}"><rect class="${chg ? 'sd-anim-charge-x' : ''}" x="32" y="49" width="${w}" height="22" rx="3" fill="${col}"/></g>` : `<text x="58" y="67" text-anchor="middle" font-size="18" fill="${C.muted}" font-family="monospace">?</text>`}
${chg ? `<path class="sd-led sd-anim-blink" d="M62 46 L50 62 H58 L54 74 L68 56 H60 Z" fill="${C.white}" stroke="${C.screen}" stroke-width="1.2" stroke-linejoin="round"/>` : ''}`;
  return { svg, state, dim: unav || state === 'unknown', act, label };
}
