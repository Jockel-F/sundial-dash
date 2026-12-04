import { C } from '../../themes/index.js';
import { lin, rad, softHalo } from '../../util.js';

/* Licht-Form „Spot“ (U8, Stil Soft 3D++ rund): Schienenstrahler – runde Stromschiene, Adapter, Gelenk und
   schräg gestellter Zylinder mit Metall-Verlauf und Glanzlicht; Linse in der echten Lichtfarbe, schmaler Kegel (sd-anim-glow).
   Halo und Kegel skalieren mit b. Liest nur ctx (siehe light.js) und Tokens. */
export const NAME = 'Spot';

export function shape(ctx) {
  const { on, col, b, uid } = ctx;
  const id = (n) => `${uid}-sp-${n}`, u = (n) => `url(#${id(n)})`;
  const f = (v) => +v.toFixed(2);
  /* lokale Achse zeigt nach unten (Gelenk 46/30), die Gruppe ist um -24° gedreht */
  const ey = Math.round(92 + 20 * b), ew = Math.round(15 + 9 * b);
  const defs = `<defs>${lin(id('met'), [[0, C.deviceEdge], [.28, C.white], [.45, C.deviceBody], [.8, C.deviceShade], [1, C.deviceEdge]], 1, 0)}${lin(id('rail'), [[0, C.white], [.5, C.deviceBody], [1, C.deviceShade]], 0, 1)}${rad(id('j'), [[0, C.white], [.5, C.deviceShade], [1, C.deviceEdge]], .35, .3, .75)}
${on ? lin(id('cone'), [[0, col, f(.45 + .55 * b)], [.65, col, f(.15 + .3 * b)], [1, col, 0]], 0, 1) + rad(id('lens'), [[0, C.white], [.35, C.white, f(.45 + .5 * b)], [1, col]], .42, .4, .7) : ''}</defs>`;
  const glow = on ? `${softHalo(col, uid, 76, Math.round(26 + 12 * b), .4 + .6 * b, 46)}
<g class="sd-anim-glow"><path d="M33.5 72 Q46 76 58.5 72 L${46 + ew} ${ey - 2} Q46 ${ey + 4} ${46 - ew} ${ey - 2} Z" fill="${u('cone')}"/>
<ellipse cx="46" cy="${ey - 1}" rx="${ew + 2}" ry="4.5" fill="${col}" fill-opacity="${f(.12 + .2 * b)}"/></g>` : '';
  return `${defs}
<rect x="14" y="8" width="92" height="9" rx="1.5" fill="${u('rail')}" stroke="${C.deviceStroke}" stroke-opacity=".6"/>
<path d="M18.5 10.4 H101.5" stroke="${C.white}" stroke-opacity=".75" stroke-width="1.3" stroke-linecap="round"/>
<path d="M18.5 15 H101.5" stroke="${C.screen}" stroke-opacity=".2" stroke-width="1" stroke-linecap="round"/>
<rect x="36" y="14" width="20" height="11" rx="2" fill="${u('met')}" stroke="${C.deviceStroke}" stroke-opacity=".6"/>
<g transform="rotate(-24 46 30)">${glow}
<rect x="41.5" y="28" width="9" height="12" rx="2" fill="${u('met')}" stroke="${C.deviceStroke}" stroke-opacity=".5"/>
<rect class="sd-body" x="29" y="36" width="34" height="34" rx="11" fill="${u('met')}" stroke="${C.deviceStroke}" stroke-opacity=".65" stroke-width="1.4"/>
<path d="M29.8 53 Q46 57.5 62.2 53" fill="none" stroke="${C.screen}" stroke-opacity=".18" stroke-width="1.3"/>
<path d="M35 42 V64" stroke="${C.white}" stroke-opacity=".8" stroke-width="2.6" stroke-linecap="round"/>
<path d="M59.5 43 V64" stroke="${C.screen}" stroke-opacity=".25" stroke-width="1.8" stroke-linecap="round"/>
<ellipse cx="46" cy="70" rx="17.5" ry="6.4" fill="${u('met')}" stroke="${C.deviceStroke}" stroke-opacity=".6"/>
<ellipse cx="46" cy="70.6" rx="14" ry="4.8" fill="${on ? u('lens') : C.filamentOff}"/>
<ellipse cx="41.5" cy="69.4" rx="3.4" ry="1.3" fill="${C.white}" fill-opacity="${on ? .9 : .45}"/></g>
<circle cx="46" cy="30" r="6" fill="${u('j')}" stroke="${C.deviceStroke}" stroke-opacity=".6"/>
<circle cx="44.3" cy="28.3" r="1.7" fill="${C.white}" fill-opacity=".9"/>`;
}
