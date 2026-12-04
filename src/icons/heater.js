import { C } from '../themes/index.js';
import { num, halo, heat } from '../util.js';

export function render(h, c) {
  const s = h.states[c.entity];
  const a = s?.attributes || {};
  const m = s?.state === 'off' || !s ? 'off' : a.hvac_action === 'heating' ? 'run' : 'done';
  const fins = [26, 39, 52, 65, 78].map(x => `<rect x="${x}" y="40" width="10" height="58" rx="5"/>`).join('');
  const svg = `${m === 'run' ? halo(C.heat) + heat(34, [0, .6, 1.2], [42, 60, 78]) : ''}
<rect x="24" y="48" width="70" height="6" fill="${C.deviceShade}"/><rect x="24" y="84" width="70" height="6" fill="${C.deviceShade}"/>
<g class="sd-body sd-stroke-thin" fill="${C.deviceBody}" stroke="${C.deviceStroke}">${fins}</g>
<rect class="sd-body sd-stroke-thin" x="94" y="54" width="16" height="26" rx="6" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<circle class="sd-led ${m === 'run' ? 'sd-anim-blink' : ''}" cx="102" cy="62" r="2.5" fill="${m === 'run' ? C.active : m === 'done' ? C.ok : C.lineSoft}"/>
<rect x="30" y="98" width="6" height="8" rx="2" fill="${C.deviceStroke}"/><rect x="78" y="98" width="6" height="8" rx="2" fill="${C.deviceStroke}"/>`;
  const cur = num(a.current_temperature, 1), tgt = num(a.temperature, 1);
  return { svg, state: m, dim: m === 'off', act: m === 'run', label: m === 'off' ? 'aus' : `${cur ?? '–'} → ${tgt ?? '–'} °C` };
}
