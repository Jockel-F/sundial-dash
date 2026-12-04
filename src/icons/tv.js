import { C } from '../themes/index.js';
import { OFF, halo } from '../util.js';
import { SHAPES } from './tv/shapes.js';

/* Bauformen: erster Eintrag = Standard (Fernseher, unverändert hier gezeichnet); andere aus src/icons/tv/<variante>.js mit ctx { on, unav, label, uid }.
   unav (nicht erreichbar) gilt nur für die Bauformen: rote Status-LED, Label „nicht erreichbar“; der Fernseher bleibt wie bisher bei „aus“. */
export const VARIANTS = ['tv', 'projector', 'console'];

export function render(h, c, id) {
  const s = h.states[c.entity];
  const on = s && !OFF.includes(s.state);
  const cols = [C.blue, C.purple, C.accent, C.yellow];
  const bands = [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${19 + i * 20}" y="31" width="20" height="48" fill="${cols[i % 4]}"/>`).join('');
  const label = on ? (s.attributes.app_name || s.attributes.media_title || 'an') : 'aus';
  const form = c.variant && c.variant !== VARIANTS[0] ? SHAPES[c.variant] : null;
  const unav = !!form && s?.state === 'unavailable';
  const svg = form ? form.shape({ on, unav, label, uid: id }) : `<defs><clipPath id="t${id}"><rect x="19" y="31" width="82" height="48" rx="2"/></clipPath></defs>${on ? halo(C.violet, 56, 52) : ''}
<rect class="sd-stroke" x="14" y="26" width="92" height="58" rx="6" fill="${C.screen2}" stroke="${C.deviceStroke}"/>
<g clip-path="url(#t${id})"><rect class="sd-screen" x="19" y="31" width="82" height="48" fill="${C.screen}"/>${on ? `<g class="sd-anim-slide" fill-opacity=".85">${bands}</g><path d="M54 46 L70 55 L54 64Z" fill="${C.deviceBody}"/>` : ''}
<path d="M26 74 L56 34" stroke="${C.white}" stroke-opacity=".12" stroke-width="6"/></g>
<path d="M52 84 L48 96 H72 L68 84Z" fill="${C.deviceStroke}"/>`;
  return { svg, state: on ? 'on' : unav ? 'unavailable' : 'off', dim: !on, act: on, label: unav ? 'nicht erreichbar' : label };
}
