import { C } from '../themes/index.js';
import { num, dly, check, halo } from '../util.js';

/* Waschmaschine – entity: input_select (Aus/Läuft/Fertig), power: Leistungssensor */
export function render(h, c, id) {
  const st = h.states[c.entity]?.state || 'Aus';
  const m = st === 'Läuft' ? 'run' : st === 'Fertig' ? 'done' : 'off';
  const p = c.power ? num(h.states[c.power]?.state) : null;
  const run = m === 'run';
  const svg = `<defs><clipPath id="w${id}"><circle cx="60" cy="70" r="22"/></clipPath></defs>${run ? halo(C.blue, 66) : ''}
<g class="${run ? 'sd-anim-shake' : ''}"><rect class="sd-body sd-stroke" x="24" y="18" width="72" height="88" rx="12" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<line x1="24" y1="36" x2="96" y2="36" stroke="${C.lineSoft}" stroke-width="1.5"/><circle cx="36" cy="27" r="4" fill="none" stroke="${C.deviceStroke}" stroke-width="1.8"/>
<rect class="sd-screen" x="48" y="23.5" width="22" height="7" rx="2" fill="${C.screen}"/>${run ? `<text x="59" y="29" text-anchor="middle" font-size="5" fill="${C.cyan}" font-family="monospace">RUN</text>` : m === 'done' ? `<text x="59" y="29" text-anchor="middle" font-size="5" fill="${C.ok}" font-family="monospace">END</text>` : ''}
<circle class="sd-led ${run ? 'sd-anim-blink' : ''}" cx="84" cy="27" r="3" fill="${run ? C.active : m === 'done' ? C.ok : C.lineSoft}"/>
<circle class="sd-stroke" cx="60" cy="70" r="28" fill="${C.deviceShade}" stroke="${C.deviceStroke}"/><circle class="sd-screen" cx="60" cy="70" r="22" fill="${C.screen}"/>
<g clip-path="url(#w${id})">${run ? `<path class="sd-anim-slosh" d="M20 76 Q30 70 40 76 T60 76 T80 76 T100 76 V100 H20Z" fill="${C.water}" fill-opacity=".55"/>` : ''}
<g class="${run ? 'sd-anim-spin' : ''}" style="transform-origin:60px 70px"><ellipse cx="52" cy="62" rx="8" ry="5" fill="${C.accent}"/><ellipse cx="68" cy="78" rx="7" ry="4.5" fill="${C.yellow}"/><ellipse cx="66" cy="60" rx="5" ry="3.5" fill="${C.purple}"/></g>
${run ? `<circle class="sd-anim-rise" cx="50" cy="84" r="1.8" fill="${C.waterLight}"/><circle class="sd-anim-rise" style="${dly(.6)}" cx="64" cy="86" r="1.4" fill="${C.waterLight}"/>` : ''}
<path d="M44 58 Q52 50 62 50" stroke="${C.white}" stroke-opacity=".3" stroke-width="2" fill="none" stroke-linecap="round"/></g>
${m === 'done' ? check(60, 70) : ''}</g>`;
  return { svg, state: m, dim: m === 'off', act: m !== 'off', label: run ? (p ? `läuft · ${p} W` : 'läuft') : m === 'done' ? 'fertig' : 'aus' };
}
