import { C } from '../themes/index.js';
import { dly } from '../util.js';

export const STATES = ['wet', 'dry', 'unavailable'];
export const KEY_ATTRS = [];

export function render(h, c) {
  const s = h.states[c.entity];
  const raw = s?.state;
  const unav = !s || raw === 'unavailable' || raw === 'unknown';
  const state = unav ? 'unavailable' : raw === 'on' ? 'wet' : 'dry';
  const wet = state === 'wet';
  const label = unav ? 'nicht erreichbar' : wet ? 'Wasser erkannt!' : 'trocken';
  const drops = [[44, 0], [60, .35], [76, .7]].map(([x, d]) => `<path class="sd-anim-fall" style="${dly(d)}" d="M${x} 22 q-5 8 0 12 q5 -4 0 -12z" fill="${C.water}"/>`).join('');
  const svg = `${wet ? `<circle class="sd-halo sd-anim-halo" cx="60" cy="80" r="50" fill="${C.alert}"/>
<ellipse class="sd-anim-ripple" cx="60" cy="96" rx="40" ry="8" fill="none" stroke="${C.alert}" stroke-width="2.5"/>
<ellipse class="sd-anim-alarm" cx="60" cy="82" rx="26" ry="6" fill="none" stroke="${C.alert}" stroke-width="2"/>
<ellipse cx="60" cy="96" rx="40" ry="8" fill="${C.water}" opacity=".85"/><ellipse cx="50" cy="94" rx="14" ry="2.5" fill="${C.waterLight}"/>${drops}` : ''}
<ellipse class="sd-body sd-stroke" cx="60" cy="82" rx="36" ry="12" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<path d="M24 82 v-8 q0 -12 36 -12 q36 0 36 12 v8 q0 12 -36 12 q-36 0 -36 -12z" fill="${C.deviceBody}" stroke="${C.deviceStroke}" stroke-width="2" class="sd-body sd-stroke"/>
<ellipse cx="60" cy="74" rx="30" ry="9" fill="${C.deviceInner}" stroke="${C.lineSoft}"/>
<path d="M60 64 q-6 8 0 12 q6 -4 0 -12z" fill="${wet ? C.water : C.primaryLight}"/>
<rect x="44" y="86" width="5" height="3" rx="1.5" fill="${C.deviceEdge}"/><rect x="71" y="86" width="5" height="3" rx="1.5" fill="${C.deviceEdge}"/>
<circle class="sd-led${wet ? ' sd-anim-blink' : ''}" cx="84" cy="72" r="3" fill="${wet ? C.alert : C.ok}"/>`;
  return { svg, state, dim: unav, act: wet, label };
}
