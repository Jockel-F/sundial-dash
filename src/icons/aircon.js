import { C } from '../themes/index.js';
import { num, dly, halo, heat } from '../util.js';

export const STATES = ['cool', 'dry', 'fan', 'heat', 'off', 'unavailable'];
export const KEY_ATTRS = ['hvac_action', 'temperature', 'current_temperature'];

const flake = (x, d) => `<g class="sd-anim-snow" style="${dly(d)}" stroke="${C.cyan}" stroke-width="2" stroke-linecap="round"><path d="M${x - 4} 86h8M${x} 82v8M${x - 3} 83l6 6M${x + 3} 83l-6 6"/></g>`;
const drop = (x, d) => `<path class="sd-anim-fall" style="${dly(d)}" d="M${x} 82 q-3 4 0 7 q3 -3 0 -7z" fill="${C.water}"/>`;
const wind = (x, d) => `<path class="sd-anim-drift" style="${dly(d)}" d="M${x} 84 h14" stroke="${C.primaryLight}" stroke-width="2.5" stroke-linecap="round" fill="none"/>`;

export function render(h, c) {
  const s = h.states[c.entity];
  const raw = s?.state;
  const unav = !s || raw === 'unavailable' || raw === 'unknown';
  const state = unav ? 'unavailable' : raw === 'fan_only' ? 'fan' : ['cool', 'dry', 'heat'].includes(raw) ? raw : 'off';
  const act = ['cool', 'dry', 'fan', 'heat'].includes(state);
  const a = s?.attributes || {};
  const cur = num(a.current_temperature, 1), tgt = num(a.temperature, 1);
  const temps = cur !== null && tgt !== null ? ` · ${cur} → ${tgt} °C` : '';
  const label = unav ? 'nicht erreichbar'
    : ({ cool: 'kühlt' + temps, dry: 'entfeuchtet', fan: 'lüftet', heat: 'heizt' + temps, off: 'aus' })[state];
  const led = act ? C.active : C.ok;
  const flap = `<g class="${state === 'cool' ? 'sd-anim-swing-slow' : ''}" style="transform-origin:60px 70px"><rect x="24" y="68" width="72" height="5" rx="2.5" fill="${C.deviceShade}" stroke="${C.deviceStroke}" stroke-width="1.2"/></g>`;
  const fx = {
    cool: flake(40, 0) + flake(60, .8) + flake(80, 1.6),
    dry: drop(44, 0) + drop(60, .5) + drop(76, 1),
    fan: wind(30, 0) + wind(52, .5) + wind(74, 1),
    heat: heat(86, [0, .6, 1.2], [42, 60, 78]),
  }[state] || '';
  const svg = `${state === 'heat' ? halo(C.heat) : ''}${fx}
<rect class="sd-body sd-stroke" x="14" y="26" width="92" height="42" rx="9" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<rect x="22" y="34" width="76" height="6" rx="3" fill="${C.deviceShade}"/>
${flap}
<circle class="sd-led" cx="94" cy="52" r="2.8" fill="${act ? led : C.lineSoft}"/>`;
  return { svg, state, dim: unav || state === 'off', act, label };
}
