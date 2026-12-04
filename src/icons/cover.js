import { C } from '../themes/index.js';
import { SHAPES } from './cover/shapes.js';

/* Rollo: Panzer (Lamellen) im Fensterrahmen, Höhe nach current_position (HA: 100 = offen). */
export const STATES = ['open', 'closed', 'partial', 'opening', 'closing', 'unavailable'];
export const KEY_ATTRS = ['current_position'];
/* Bauformen: erster Eintrag = Standard (Rollo, unverändert hier gezeichnet); andere aus src/icons/cover/<variante>.js mit ctx { p, state, moving, opening, unav, act, uid }. */
export const VARIANTS = ['shutter', 'garage'];
const ACTIVE = ['partial', 'opening', 'closing'];
const TOP = 22, HEIGHT = 76; /* Innenfläche des Fensters */

const pos = (s, state) => {
  const p = s?.attributes?.current_position;
  if (typeof p === 'number' && !isNaN(p)) return Math.max(0, Math.min(100, p));
  return state === 'open' ? 100 : state === 'closed' ? 0 : 50;
};

export function render(h, c, uid = 'cv') {
  const s = h.states[c.entity];
  const raw = s?.state;
  const unav = !s || raw === 'unavailable' || raw === 'unknown';
  const p = unav ? 100 : pos(s, raw);
  let state = unav ? 'unavailable' : raw;
  if (state === 'open' && p > 0 && p < 100) state = 'partial';
  if (!STATES.includes(state)) state = unav ? 'unavailable' : p >= 100 ? 'open' : p <= 0 ? 'closed' : 'partial';
  const moving = state === 'opening' || state === 'closing';
  const act = ACTIVE.includes(state);
  const label = unav ? 'nicht erreichbar' : ({ open: 'offen', closed: 'zu', partial: Math.round(p) + ' % offen', opening: 'öffnet …', closing: 'schließt …' })[state];
  if (c.variant && c.variant !== VARIANTS[0] && SHAPES[c.variant]) return { svg: SHAPES[c.variant].shape({ p, state, moving, opening: state === 'opening', unav, act, uid }), state, dim: unav, act, label };
  const hh = Math.round((100 - p) / 100 * HEIGHT * 10) / 10; /* Höhe des Panzers */
  const cid = `${uid}-cv`;
  let slats = '';
  for (let y = TOP - 6; y < TOP + HEIGHT + 6; y += 6) slats += `<rect x="30" y="${y}" width="60" height="5" rx="1.5" fill="${C.lamella}" stroke="${C.deviceEdge}" stroke-width=".8"/>`;
  const panzer = hh > 0 ? `<clipPath id="${cid}"><rect x="30" y="${TOP}" width="60" height="${hh}"/></clipPath>
<g clip-path="url(#${cid})"><g class="${moving ? 'sd-anim-roll' + (state === 'opening' ? ' sd-rev' : '') : ''}">${slats}</g></g>
<rect class="sd-body sd-stroke" x="29" y="${TOP + hh - 1}" width="62" height="5" rx="2" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>` : '';
  const arrow = moving ? `<path class="sd-anim-blink" d="${state === 'opening' ? 'M102 60 l6 -9 l6 9 z' : 'M102 52 l6 9 l6 -9 z'}" fill="${C.active}"/>` : '';
  const svg = `<rect x="30" y="${TOP}" width="60" height="${HEIGHT}" fill="${C.windowNight}"/>
<rect x="30" y="${TOP}" width="60" height="${HEIGHT}" fill="${C.water}" fill-opacity=".3"/>
${panzer}
<rect class="sd-body sd-stroke" x="24" y="16" width="72" height="88" rx="4" fill="none" stroke="${C.deviceStroke}"/>
<rect class="sd-body sd-stroke" x="26" y="14" width="68" height="8" rx="3" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
${arrow}
<circle class="sd-led" cx="98" cy="104" r="3" fill="${unav ? C.alert : act ? C.active : C.ok}"/>`;
  return { svg, state, dim: unav, act, label };
}
