import { C } from '../themes/index.js';
import { num, dly, check, halo, heat } from '../util.js';

/* Spülmaschine – entity: input_select (Aus/Läuft/Fertig) oder switch/binary_sensor (on = läuft), power: Leistungssensor */
export const STATES = ['run', 'done', 'off', 'unavailable'];
export const KEY_ATTRS = [];

const watt = (v) => { const n = num(v); return n === null ? null : n.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };

const pick = (e) => {
  const raw = e.state;
  if (raw === 'Läuft') return 'run';
  if (raw === 'Fertig') return 'done';
  const dom = (e.entity_id || '').split('.')[0];
  if ((dom === 'switch' || dom === 'binary_sensor') && raw === 'on') return 'run';
  return 'off';
};

export function render(h, c, id) {
  const e = h.states[c.entity];
  const raw = e?.state;
  const unav = !e || raw === 'unavailable' || raw === 'unknown';
  if (unav) {
    return { svg: body(id, 'off'), state: 'unavailable', dim: true, act: false, label: 'nicht erreichbar' };
  }
  const state = pick({ ...e, entity_id: c.entity });
  const p = c.power ? watt(h.states[c.power]?.state) : null;
  const label = state === 'run' ? (p ? `spült · ${p} W` : 'spült') : state === 'done' ? 'fertig' : 'aus';
  return { svg: body(id, state), state, dim: state === 'off', act: state !== 'off', label };
}

function body(id, m) {
  const run = m === 'run';
  const arcs = [[-1, 0], [1, .15], [0, .3]].map(([d, t]) => `<path class="sd-anim-spray" style="${dly(t)}" d="M${60 + d * 6} 70 Q${60 + d * 16} 56 ${60 + d * 24} 62" stroke="${C.water}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`).join('');
  const rack = `<line x1="36" y1="88" x2="84" y2="88" stroke="${C.lineSoft}" stroke-width="1.6"/>
<ellipse cx="46" cy="82" rx="3" ry="7" fill="${C.deviceInner}" stroke="${C.deviceEdge}"/><ellipse cx="60" cy="82" rx="3" ry="7" fill="${C.deviceInner}" stroke="${C.deviceEdge}"/><ellipse cx="74" cy="82" rx="3" ry="7" fill="${C.deviceInner}" stroke="${C.deviceEdge}"/>`;
  return `<defs><clipPath id="g${id}"><rect x="34" y="44" width="52" height="52" rx="6"/></clipPath></defs>${run ? halo(C.blue, 66) : ''}
<rect class="sd-body sd-stroke" x="24" y="18" width="72" height="88" rx="12" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<line x1="24" y1="36" x2="96" y2="36" stroke="${C.lineSoft}" stroke-width="1.5"/>
<circle cx="36" cy="27" r="4" fill="none" stroke="${C.deviceStroke}" stroke-width="1.8"/>
<rect class="sd-screen" x="48" y="23.5" width="22" height="7" rx="2" fill="${C.screen}"/>${run ? `<text x="59" y="29" text-anchor="middle" font-size="5" fill="${C.cyan}" font-family="monospace">RUN</text>` : m === 'done' ? `<text x="59" y="29" text-anchor="middle" font-size="5" fill="${C.ok}" font-family="monospace">END</text>` : ''}
<circle class="sd-led ${run ? 'sd-anim-blink' : ''}" cx="84" cy="27" r="3" fill="${run ? C.active : m === 'done' ? C.ok : C.lineSoft}"/>
<rect class="sd-stroke" x="34" y="44" width="52" height="52" rx="6" fill="${C.screen}" stroke="${C.deviceStroke}"/>
<g clip-path="url(#g${id})"><rect x="34" y="44" width="52" height="52" fill="${run ? C.waterLight : C.deviceInner}" fill-opacity="${run ? '.18' : '.12'}"/>${rack}
<g class="${run ? 'sd-anim-spin' : ''}" style="transform-origin:60px 70px"><line x1="44" y1="70" x2="76" y2="70" stroke="${C.deviceShade}" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="70" r="3" fill="${C.deviceBody}"/></g>
${run ? arcs : ''}
<path d="M38 50 Q44 47 52 47" stroke="${C.white}" stroke-opacity=".3" stroke-width="2" fill="none" stroke-linecap="round"/></g>
${run ? heat(42) : ''}${m === 'done' ? check(60, 70) : ''}`;
}
