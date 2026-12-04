import { C } from '../themes/index.js';
import { dly } from '../util.js';

export function render(h, c) {
  const s = h.states[c.entity];
  const open = s?.state === 'on';
  const svg = `${open ? `<g stroke="${C.primaryLight}" stroke-width="2.5" stroke-linecap="round"><line class="sd-anim-drift" x1="6" y1="42" x2="22" y2="42"/><line class="sd-anim-drift" style="${dly(.5)}" x1="2" y1="58" x2="22" y2="58"/><line class="sd-anim-drift" style="${dly(1)}" x1="8" y1="74" x2="22" y2="74"/></g>` : ''}
<rect x="30" y="18" width="60" height="88" rx="3" fill="${C.windowNight}" stroke="${C.deviceBody}" stroke-width="4"/>
<rect x="34" y="22" width="24" height="80" fill="${C.water}" fill-opacity=".35"/><line x1="60" y1="20" x2="60" y2="104" stroke="${C.deviceBody}" stroke-width="3"/>
<g style="transform-origin:86px 62px;transform:${open ? 'scaleX(.45) skewY(-10deg)' : 'none'};transition:transform .6s"><rect x="62" y="22" width="24" height="80" fill="${C.water}" fill-opacity=".35" stroke="${C.deviceBody}" stroke-width="2.5"/><rect x="65" y="56" width="3" height="12" rx="1.5" fill="${C.deviceBody}"/></g>
<circle class="sd-led ${open ? 'sd-anim-blink' : ''}" cx="98" cy="104" r="3" fill="${open ? C.active : C.ok}"/>`;
  const unav = !s || s.state === 'unavailable';
  return { svg, state: open ? 'open' : unav ? 'unavailable' : 'closed', dim: unav, act: open, label: open ? 'offen' : s?.state === 'unavailable' ? 'nicht erreichbar' : 'zu' };
}
