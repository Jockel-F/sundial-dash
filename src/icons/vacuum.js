import { C } from '../themes/index.js';
import { num, dly, halo } from '../util.js';

/* Saugroboter – entity: vacuum.*, optional battery: Akku-Sensor (sonst Attribut battery_level) */
export const STATES = ['cleaning', 'docked', 'returning', 'paused', 'idle', 'error', 'unavailable'];
export const KEY_ATTRS = ['battery_level'];
export const ENTITY_KEYS = ['battery'];
const ACTIVE = ['cleaning', 'returning', 'error'];
const LABELS = { cleaning: 'saugt', docked: 'in der Station', returning: 'fährt zurück', paused: 'pausiert', idle: 'bereit', error: 'Fehler' };

const pick = (h, c, s, raw) => (STATES.includes(raw) && raw !== 'unavailable' ? raw : 'idle');

const bat = (h, c, s) => {
  const v = c.battery ? h.states[c.battery]?.state : s.attributes?.battery_level;
  return num(v);
};

/* Roboter bei Mittelpunkt (cx,cy), Radius 24 */
const robot = (cx, cy, st, led) => `<g class="${st === 'error' ? 'sd-anim-shake' : ''}">
<circle class="sd-body sd-stroke" cx="${cx}" cy="${cy}" r="24" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<circle cx="${cx}" cy="${cy}" r="15" fill="${C.deviceShade}" stroke="${C.lineSoft}" stroke-width="1.2"/>
<circle class="sd-screen" cx="${cx}" cy="${cy - 5}" r="4.5" fill="${C.screen}"/>
${st === 'paused' ? `<rect x="${cx - 6}" y="${cy + 2}" width="4" height="10" rx="1.2" fill="${C.deviceStroke}"/><rect x="${cx + 2}" y="${cy + 2}" width="4" height="10" rx="1.2" fill="${C.deviceStroke}"/>` : ''}
<circle class="sd-led ${st === 'error' ? 'sd-anim-blink' : ''}" cx="${cx + 13}" cy="${cy - 13}" r="3" fill="${led}"/></g>`;

/* Seitenbürste vorn links: drei Borsten, drehend */
const brush = (cx, cy) => `<g class="sd-anim-spin" style="transform-origin:${cx}px ${cy}px"><line x1="${cx - 6}" y1="${cy}" x2="${cx + 6}" y2="${cy}" stroke="${C.accent}" stroke-width="2" stroke-linecap="round"/><line x1="${cx}" y1="${cy - 6}" x2="${cx}" y2="${cy + 6}" stroke="${C.accent}" stroke-width="2" stroke-linecap="round"/></g>`;

const station = (on, fade) => `<g opacity="${fade ? .6 : 1}"><rect class="sd-body sd-stroke" x="84" y="42" width="24" height="40" rx="6" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<rect x="88" y="48" width="16" height="4" rx="2" fill="${C.deviceShade}"/>
<rect class="${on ? 'sd-anim-charge' : ''}" x="90" y="60" width="12" height="14" rx="2" fill="${on ? C.ok : C.lineSoft}"/></g>`;

export function render(h, c) {
  const s = h.states[c.entity];
  const raw = s?.state;
  const unav = !s || raw === 'unavailable' || raw === 'unknown';
  const state = unav ? 'unavailable' : pick(h, c, s, raw);
  const act = ACTIVE.includes(state);
  let label = unav ? 'nicht erreichbar' : LABELS[state];
  const b = unav ? null : bat(h, c, s);
  if (b !== null && ['cleaning', 'returning', 'paused', 'docked'].includes(state)) label += ` · ${b} %`;
  const dust = [[30, 86, 0], [48, 92, .5], [66, 88, 1]].map(([x, y, d]) => `<circle class="sd-anim-rise" style="${dly(d)}" cx="${x}" cy="${y}" r="1.8" fill="${C.muted}"/>`).join('');
  let body;
  if (state === 'cleaning') {
    body = `${halo(C.active, 62)}<g class="sd-anim-patrol">${robot(60, 62, state, C.active)}${brush(40, 76)}</g>${dust}`;
  } else if (state === 'docked') {
    body = `${station(true)}${robot(46, 62, state, C.ok)}`;
  } else if (state === 'returning') {
    const chev = [0, .3, .6].map((d, i) => `<path class="sd-anim-chev" style="${dly(d)}" d="M${60 + i * 7} 56 l5 6 l-5 6" stroke="${C.accent}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    body = `${station(false, true)}${robot(34, 62, state, C.active)}${chev}`;
  } else if (state === 'error') {
    body = `${halo(C.alert, 62)}${robot(60, 62, state, C.alert)}<text x="60" y="108" text-anchor="middle" font-size="14" font-weight="700" fill="${C.alert}" font-family="monospace">!</text>`;
  } else {
    body = robot(60, 62, state, state === 'paused' ? C.active : C.ok);
  }
  return { svg: body, state, dim: unav, act, label };
}
