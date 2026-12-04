import { C } from '../themes/index.js';
import { halo, dly } from '../util.js';

/* Rauch-/CO-/Gasmelder: weißer Deckenmelder. ok = grüne LED ruhig, alarm = Ringe + Rauch + Halo. */
export const STATES = ['alarm', 'ok', 'unavailable'];
export const KEY_ATTRS = ['device_class'];

const LABELS = { carbon_monoxide: 'CO erkannt!', gas: 'Gas erkannt!' };

export function render(h, c) {
  const s = h.states[c.entity];
  const raw = s?.state;
  const unav = !s || raw === 'unavailable' || raw === 'unknown';
  const state = unav ? 'unavailable' : raw === 'on' ? 'alarm' : 'ok';
  const alarm = state === 'alarm';
  const dc = c.device_class || s?.attributes?.device_class;
  const label = unav ? 'nicht erreichbar' : alarm ? (LABELS[dc] || 'Rauch erkannt!') : 'ok';
  const led = alarm ? C.alert : C.ok;
  const rings = alarm ? [0, .3, .6].map((d) => `<circle class="sd-anim-alarm" style="${dly(d)}" cx="60" cy="62" r="30" fill="none" stroke="${C.alert}" stroke-width="2.5"/>`).join('') : '';
  const smoke = alarm ? [[40, 0], [60, .6], [80, 1.2]].map(([x, d]) => `<circle class="sd-anim-rise" style="${dly(d)}" cx="${x}" cy="40" r="5" fill="${C.smoke}" fill-opacity=".85"/>`).join('') : '';
  const svg = `${alarm ? halo(C.alert, 62) : ''}${rings}
<line x1="14" y1="30" x2="106" y2="30" stroke="${C.lineSoft}" stroke-width="2" stroke-linecap="round"/>
<rect class="sd-body sd-stroke" x="34" y="30" width="52" height="8" rx="3" fill="${C.deviceShade}" stroke="${C.deviceStroke}"/>
<path class="sd-body sd-stroke" d="M24 78 A36 40 0 0 1 96 78 Z" transform="translate(0 -2)" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<ellipse class="sd-stroke" cx="60" cy="76" rx="36" ry="7" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<g stroke="${C.deviceEdge}" stroke-width="1.6" stroke-linecap="round"><line x1="46" y1="62" x2="74" y2="62"/><line x1="42" y1="68" x2="78" y2="68"/><line x1="46" y1="56" x2="74" y2="56"/></g>
<circle class="sd-screen" cx="60" cy="46" r="7" fill="${C.screen}"/><circle class="sd-led" cx="60" cy="46" r="3.2" fill="${led}"/>
${smoke}`;
  return { svg, state, dim: unav, act: alarm, label };
}
