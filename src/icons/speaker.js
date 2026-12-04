import { C } from '../themes/index.js';
import { OFF, dly, halo } from '../util.js';
import { SHAPES } from './speaker/shapes.js';

/* Bauformen: erster Eintrag = Standard (Lautsprecher, unverändert hier gezeichnet); andere aus src/icons/speaker/<variante>.js mit ctx { play, paused, off, uid }. */
export const VARIANTS = ['speaker', 'soundbar'];

export function render(h, c, uid) {
  const s = h.states[c.entity];
  const play = s?.state === 'playing';
  const bars = [42, 50, 58, 66, 74].map((x, i) => `<rect class="${play ? 'sd-anim-bounce' : 'sd-bars'}" style="${dly([0, .2, .45, .1, .35][i])}" x="${x}" y="50" width="5" height="36" rx="2"/>`).join('');
  const waves = play ? `<g stroke="${C.primaryLight}" stroke-width="2.5" fill="none" stroke-linecap="round"><path class="sd-anim-wave" d="M100 46 q8 14 0 28"/><path class="sd-anim-wave" style="${dly(.3)}" d="M106 38 q13 22 0 44"/><path class="sd-anim-wave" d="M20 46 q-8 14 0 28"/><path class="sd-anim-wave" style="${dly(.3)}" d="M14 38 q-13 22 0 44"/></g>` : '';
  let svg = `${play ? halo(C.blue, 60) : ''}${waves}<rect class="sd-body sd-stroke" x="30" y="20" width="60" height="80" rx="4" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/><rect x="36" y="26" width="48" height="68" fill="${C.deviceInner}"/><g fill="${C.deviceStroke}">${bars}</g>`;
  const t = s?.attributes?.media_title;
  const off = !s || OFF.includes(s.state);
  if (c.variant && c.variant !== VARIANTS[0] && SHAPES[c.variant]) svg = SHAPES[c.variant].shape({ play, paused: s?.state === 'paused', off, uid });
  return { svg, state: play ? 'playing' : s?.state === 'paused' ? 'paused' : off ? 'off' : 'idle', dim: off, act: play, label: play ? (t || 'spielt') : s?.state === 'paused' ? 'Pause' : off ? 'aus' : 'bereit' };
}
