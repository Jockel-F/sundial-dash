import { C } from '../themes/index.js';
import { num, dly, dur, halo } from '../util.js';

/* Ventilator – entity: fan.* (percentage, oscillating) */
export const STATES = ['on', 'off', 'unavailable'];
export const KEY_ATTRS = ['percentage', 'oscillating'];

export function render(h, c) {
  const s = h.states[c.entity];
  const raw = s?.state;
  const unav = !s || raw === 'unavailable' || raw === 'unknown';
  const state = unav ? 'unavailable' : raw === 'on' ? 'on' : 'off';
  const on = state === 'on';
  const pct = on ? parseFloat(s.attributes?.percentage) : NaN;
  const osc = on && s.attributes?.oscillating === true;
  /* Drehzahl: 100 % = 0,35 s pro Umdrehung, 1 % = 2,4 s; ohne Angabe 1,2 s */
  const sec = isNaN(pct) ? 1.2 : (2.4 - Math.min(Math.max(pct, 1), 100) / 100 * 2.05).toFixed(2);
  const blades = [0, 120, 240].map(a => `<ellipse cx="60" cy="35" rx="7" ry="13" transform="rotate(${a} 60 50)" fill="${C.primaryLight}" stroke="${C.deviceStroke}" stroke-width="1.2"/>`).join('');
  const air = on ? [38, 50, 62].map((y, i) => `<path class="sd-anim-drift" style="${dly(i * .35)}" d="M96 ${y} h12" stroke="${C.cyan}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`).join('') : '';
  const svg = `${on ? halo(C.cyan, 50, 46) : ''}
<rect class="sd-body sd-stroke" x="38" y="102" width="44" height="8" rx="4" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<rect class="sd-body sd-stroke" x="56" y="80" width="8" height="24" rx="2" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<g class="${osc ? 'sd-anim-swing-slow' : ''}" style="transform-origin:60px 82px">
<circle class="sd-body sd-stroke" cx="60" cy="50" r="31" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<circle cx="60" cy="50" r="25" fill="${C.deviceShade}" fill-opacity=".55"/>
<g class="${on ? 'sd-anim-spin' : ''}" style="transform-origin:60px 50px;${on ? dur(sec) : ''}">${blades}</g>
<circle class="sd-led" cx="60" cy="50" r="5" fill="${on ? C.active : C.lineSoft}" stroke="${C.deviceStroke}" stroke-width="1.2"/>
<circle cx="60" cy="50" r="25" fill="none" stroke="${C.lineSoft}" stroke-width="1"/><circle cx="60" cy="50" r="17" fill="none" stroke="${C.lineSoft}" stroke-width="1"/>
</g>${air}`;
  const p = isNaN(pct) ? null : num(pct);
  return { svg, state, dim: unav || !on, act: on, label: unav ? 'nicht erreichbar' : on ? (p ? `an · ${p} %` : 'an') : 'aus' };
}
