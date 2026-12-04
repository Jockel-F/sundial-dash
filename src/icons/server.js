import { C } from '../themes/index.js';
import { dly, halo } from '../util.js';
import { SHAPES } from './server/shapes.js';

/* Bauformen: erster Eintrag = Standard (Server, unverändert hier gezeichnet); andere aus src/icons/server/<variante>.js mit ctx { on, uid }. */
export const VARIANTS = ['server', 'router'];

export function render(h, c, uid) {
  const on = h.states[c.entity]?.state === 'on';
  const bays = [24, 42, 60, 78].map(y => `<rect x="34" y="${y}" width="52" height="14" rx="3"/>`).join('');
  const leds = [31, 49, 67, 85].map((y, i) => `<circle class="sd-led ${on ? 'sd-anim-blink' : ''}" style="${dly([0, .3, .6, .15][i])}" cx="78" cy="${y}" r="2.2" fill="${on ? C.ok : C.alert}"/>`).join('');
  const form = c.variant && c.variant !== VARIANTS[0] ? SHAPES[c.variant] : null;
  const svg = form ? form.shape({ on, uid }) : `${on ? halo(C.ok, 60) : ''}<rect class="sd-body sd-stroke" x="28" y="16" width="64" height="92" rx="8" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/><g fill="${C.deviceInner}" stroke="${C.lineSoft}">${bays}</g>${leds}<circle cx="60" cy="100" r="3" fill="none" stroke="${C.deviceStroke}" stroke-width="1.5"/>`;
  return { svg, state: on ? 'on' : 'off', dim: !on, act: !on, label: on ? 'online' : 'offline' };
}
