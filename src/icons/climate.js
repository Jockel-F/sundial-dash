import { C } from '../themes/index.js';
import { num, halo } from '../util.js';

export function render(h, c) {
  const t = num(h.states[c.entity]?.state, 1);
  const hum = c.humidity ? parseFloat(h.states[c.humidity]?.state) : NaN;
  const wet = !isNaN(hum) && hum >= (c.humid_warn || 65);
  const svg = `${wet ? halo(C.accent, 60, 50) : ''}<rect class="sd-body sd-stroke" x="32" y="24" width="56" height="72" rx="14" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<rect class="sd-screen" x="38" y="34" width="44" height="30" rx="4" fill="${C.screen}"/>
<text x="60" y="50" text-anchor="middle" font-size="10" fill="${C.cyan}" font-family="monospace">${t ?? '–'}°</text>
<text x="60" y="60" text-anchor="middle" font-size="7" fill="${C.primaryLight}" font-family="monospace">${isNaN(hum) ? '' : Math.round(hum) + ' %'}</text>
<path class="${wet ? 'sd-anim-blink' : ''}" d="M60 72 c-3 4 -5 6 -5 9 a5 5 0 0 0 10 0 c0 -3 -2 -5 -5 -9z" fill="${wet ? C.accent : C.water}"/>`;
  return { svg, state: t === null ? 'unknown' : wet ? 'wet' : 'normal', dim: t === null, act: wet, label: `${t ?? '–'} °C${isNaN(hum) ? '' : ' · ' + Math.round(hum) + ' %'}${wet ? ' · lüften' : ''}` };
}
