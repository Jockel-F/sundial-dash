import { C } from '../themes/index.js';

/* Personenfarbe kommt aus der Konfig (color), Standard = --sd-cyan */
export function render(h, c) {
  const s = h.states[c.entity];
  const home = s?.state === 'home';
  const col = c.color || C.cyan;
  const svg = `<path d="M22 62 L60 30 L98 62" fill="none" stroke="${C.deviceStroke}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<path class="sd-body sd-stroke" d="M30 56 L60 32 L90 56 V102 H30Z" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<rect x="38" y="62" width="14" height="12" rx="2" fill="${home ? C.sun : C.panel}"/><rect x="64" y="72" width="16" height="30" rx="2" fill="${C.deviceShade}"/>
${home ? `<circle class="sd-halo sd-anim-halo" cx="60" cy="66" r="48" fill="${C.sun}"/><circle cx="72" cy="80" r="5" fill="${col}"/><path d="M63 100 a9 9 0 0 1 18 0z" fill="${col}"/>` : `<g class="sd-anim-hop"><path d="M96 14 a12 12 0 0 1 12 12 c0 9 -12 20 -12 20 s-12 -11 -12 -20 a12 12 0 0 1 12 -12z" fill="${col}"/><circle cx="96" cy="26" r="5" fill="${C.screen}"/></g>`}`;
  const zone = s && !home ? (s.state === 'not_home' ? 'unterwegs' : s.state) : 'zuhause';
  return { svg, state: home ? 'home' : 'away', dim: !home, act: false, label: zone };
}
