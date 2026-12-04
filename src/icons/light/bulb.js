import { C } from '../../themes/index.js';

/* Licht-Form „Birne“ (Standard). Liest nur ctx (siehe light.js) und Tokens. */
export const NAME = 'Birne';

export function shape(ctx) {
  const { on, col, b } = ctx;
  const bulb = 'M60 28 A24 24 0 0 1 74 71 V78 H46 V71 A24 24 0 0 1 60 28Z';
  const rays = [[60, 20, 60, 12], [84, 30, 90, 24], [94, 54, 102, 54], [84, 78, 90, 84], [36, 78, 30, 84], [26, 54, 18, 54], [36, 30, 30, 24]].map(r => `<line x1="${r[0]}" y1="${r[1]}" x2="${r[2]}" y2="${r[3]}"/>`).join('');
  return `${on ? `<circle class="sd-halo" cx="60" cy="54" r="50" fill="${col}" opacity="${(b * .4).toFixed(2)}"/><g class="sd-anim-rot" style="transform-origin:60px 54px" stroke="${col}" stroke-width="3" stroke-linecap="round" opacity="${Math.max(b, .3).toFixed(2)}">${rays}</g>` : ''}
<path class="sd-stroke" d="${bulb}" fill="${C.panel}" stroke="${C.deviceStroke}"/>
${on ? `<path d="${bulb}" fill="${col}" fill-opacity="${(.35 + b * .65).toFixed(2)}" stroke="${C.lightEdge}" stroke-width="1.5"/>` : ''}
<path d="M52 62 l4 -8 l4 8 l4 -8 l4 8" stroke="${on ? C.filamentOn : C.filamentOff}" stroke-width="1.8" fill="none" stroke-linejoin="round"/>
<rect class="sd-body" x="47" y="80" width="26" height="5" rx="2" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/><rect class="sd-body" x="48" y="87" width="24" height="5" rx="2" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/><rect x="54" y="94" width="12" height="5" rx="2" fill="${C.deviceStroke}"/>`;
}
