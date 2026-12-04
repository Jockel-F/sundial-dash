import { C } from '../themes/index.js';
import { num, check, halo, heat } from '../util.js';

export function render(h, c, id) {
  const st = h.states[c.entity]?.state || 'Aus';
  const m = st === 'Läuft' ? 'run' : st === 'Fertig' ? 'done' : 'off';
  const p = c.power ? num(h.states[c.power]?.state) : null;
  const run = m === 'run';
  const svg = `<defs><clipPath id="d${id}"><circle cx="60" cy="72" r="21"/></clipPath></defs>${run ? halo(C.warm, 66) + heat(18) : ''}
<g class="${run ? 'sd-anim-shake' : ''}"><rect class="sd-body sd-stroke" x="24" y="22" width="72" height="84" rx="12" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<line x1="24" y1="38" x2="96" y2="38" stroke="${C.lineSoft}" stroke-width="1.5"/><circle cx="36" cy="30" r="4" fill="none" stroke="${C.deviceStroke}" stroke-width="1.8"/>
<rect class="sd-screen" x="48" y="26.5" width="22" height="7" rx="2" fill="${C.screen}"/>${run ? `<text x="59" y="32" text-anchor="middle" font-size="5" fill="${C.active}" font-family="monospace">DRY</text>` : m === 'done' ? `<text x="59" y="32" text-anchor="middle" font-size="5" fill="${C.ok}" font-family="monospace">END</text>` : ''}
<circle class="sd-led ${run ? 'sd-anim-blink' : ''}" cx="84" cy="30" r="3" fill="${run ? C.active : m === 'done' ? C.ok : C.lineSoft}"/>
<circle class="sd-stroke" cx="60" cy="72" r="27" fill="${C.deviceShade}" stroke="${C.deviceStroke}"/><circle class="sd-screen" cx="60" cy="72" r="21" fill="${C.drumDark}"/>
<g clip-path="url(#d${id})">${run ? `<circle cx="60" cy="72" r="21" fill="${C.warm}" fill-opacity=".28"/>` : ''}
<g class="${run ? 'sd-anim-spin' : ''}" style="transform-origin:60px 72px"><rect x="46" y="60" width="16" height="7" rx="2" fill="${C.cyan}" transform="rotate(-20 54 63)"/><ellipse cx="68" cy="80" rx="8" ry="4" fill="${C.accent}"/><ellipse cx="66" cy="62" rx="4" ry="6" fill="${C.deviceBody}"/><ellipse cx="51" cy="80" rx="5" ry="3" fill="${C.yellow}"/></g></g>
${m === 'done' ? check(60, 72) : ''}</g>`;
  return { svg, state: m, dim: m === 'off', act: m !== 'off', label: run ? (p ? `trocknet · ${p} W` : 'trocknet') : m === 'done' ? 'fertig' : 'aus' };
}
