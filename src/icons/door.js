import { C } from '../themes/index.js';
import { dly } from '../util.js';

export const STATES = ['open', 'closed', 'unavailable'];
export const KEY_ATTRS = [];

/* Tür-Kontakt: binary_sensor on = offen. Haustür mit weißem Rahmen, Blatt schwenkt per Transition auf. */
export function render(h, c) {
  const s = h.states[c.entity];
  const unav = !s || s.state === 'unavailable' || s.state === 'unknown';
  const open = !unav && s.state === 'on';
  const state = unav ? 'unavailable' : open ? 'open' : 'closed';
  const label = unav ? 'nicht erreichbar' : open ? 'offen' : 'zu';
  const draft = open ? `<g stroke="${C.primaryLight}" stroke-width="2.5" stroke-linecap="round"><line class="sd-anim-drift" x1="4" y1="44" x2="22" y2="44"/><line class="sd-anim-drift" style="${dly(.5)}" x1="1" y1="62" x2="22" y2="62"/><line class="sd-anim-drift" style="${dly(1)}" x1="6" y1="80" x2="22" y2="80"/></g>` : '';
  const svg = `${open ? `<circle class="sd-halo sd-anim-halo" cx="60" cy="62" r="52" fill="${C.active}"/>` : ''}${draft}
<rect class="sd-body sd-stroke" x="28" y="12" width="64" height="98" rx="3" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<rect x="35" y="19" width="50" height="91" fill="${C.screen2}" stroke="${C.deviceStroke}" stroke-width="1.5"/>
<g style="transform-origin:35px 64px;transform:${open ? 'scaleX(.3) skewY(-8deg)' : 'none'};transition:transform .6s">
<rect x="35" y="19" width="50" height="91" fill="${C.door}" stroke="${C.deviceStroke}" stroke-width="1.5"/>
<rect x="41" y="27" width="38" height="22" rx="2" fill="${C.deviceShade}" fill-opacity=".6"/>
<rect x="41" y="58" width="38" height="44" rx="2" fill="none" stroke="${C.deviceEdge}" stroke-width="2"/>
<circle cx="76" cy="66" r="3.2" fill="${C.deviceStroke}"/></g>
<rect x="24" y="108" width="72" height="5" rx="2" fill="${C.deviceShade}" stroke="${C.deviceStroke}" stroke-width="1.5"/>
<circle class="sd-led ${open ? 'sd-anim-blink' : ''}" cx="98" cy="20" r="3.5" fill="${open ? C.active : C.ok}"/>`;
  return { svg, state, dim: unav, act: open, label };
}
