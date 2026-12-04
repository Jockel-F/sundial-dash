import { C } from '../themes/index.js';
import { dly } from '../util.js';

export function render(h, c) {
  const s = h.states[c.entity];
  const ring = s?.state === 'on';
  const svg = `${ring ? `<circle class="sd-anim-ripple" cx="60" cy="58" r="34" fill="none" stroke="${C.active}" stroke-width="2"/><circle class="sd-anim-ripple" style="${dly(.7)}" cx="60" cy="58" r="34" fill="none" stroke="${C.active}" stroke-width="2"/>` : ''}
<g class="${ring ? 'sd-anim-swing' : ''}" style="transform-origin:60px 24px"><circle cx="60" cy="24" r="4" fill="${C.deviceStroke}"/>
<path class="sd-body sd-stroke" d="M60 28 C46 28 40 40 40 54 V70 L34 80 H86 L80 70 V54 C80 40 74 28 60 28Z" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<line x1="40" y1="70" x2="80" y2="70" stroke="${C.lineSoft}" stroke-width="2"/><circle class="sd-led" cx="60" cy="86" r="6" fill="${C.active}"/></g>`;
  const unav = !s || s.state === 'unavailable';
  return { svg, state: ring ? 'ring' : unav ? 'unavailable' : 'idle', dim: unav, act: ring, label: ring ? 'klingelt' : unav ? 'nicht erreichbar' : 'ruhig' };
}
