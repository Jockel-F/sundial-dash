import { C } from '../../themes/index.js';
import { lin, rad, softHalo } from '../../util.js';

/* Licht-Form „Deckenlampe“ (U4, Stil Soft 3D++ rund): runder Baldachin, Kabel, gewölbte Schale mit weicher Lippe,
   Leuchtfläche und Leuchtmittel in der echten Lichtfarbe; Lichtkegel nach unten (sd-anim-glow), Halo und Kegel skalieren mit b.
   Liest nur ctx (siehe light.js) und Tokens. */
export const NAME = 'Deckenlampe';

export function shape(ctx) {
  const { on, col, b, uid } = ctx;
  const id = (n) => `${uid}-cl-${n}`, u = (n) => `url(#${id(n)})`;
  const f = (v) => +v.toFixed(2);
  /* Kegel: Länge und Deckkraft wachsen mit b (gedimmt kürzer und schwächer) */
  const cy = Math.round(92 + 22 * b), cw = Math.round(14 + 12 * b);
  const defs = `<defs>${rad(id('dome'), [[0, C.white], [.3, C.deviceBody], [.75, C.deviceShade], [1, C.deviceEdge]], .3, .2, .95)}${lin(id('can'), [[0, C.white], [1, C.deviceShade]])}${lin(id('lip'), [[0, C.deviceBody], [.55, C.deviceShade], [1, C.deviceEdge]], 1, 0)}${rad(id('gl'), [[0, C.white, .85], [1, C.white, 0]])}
${on ? rad(id('cone'), [[0, col, f(.5 + .5 * b)], [.5, col, f(.2 + .3 * b)], [1, col, 0]], .5, 0, 1) + rad(id('in'), [[0, C.white, f(.5 + .5 * b)], [.4, col], [1, col, .8]], .5, .3, .65) + rad(id('bl'), [[0, C.white], [.45, C.white, f(.6 + .35 * b)], [1, col]], .4, .35, .7) : lin(id('in'), [[0, C.panel], [1, C.filamentOff]], 0, 1)}</defs>`;
  const glow = on ? `${softHalo(col, uid, 72, Math.round(36 + 14 * b), .4 + .6 * b)}
<g class="sd-anim-glow"><path d="M28 70 Q60 77 92 70 L${60 + cw + 14} ${cy - 3} Q60 ${cy + 6} ${46 - cw} ${cy - 3} Z" fill="${u('cone')}"/></g>` : '';
  const dome = 'M24.5 66 C24.5 47 40 36.5 60 36.5 C80 36.5 95.5 47 95.5 66 Z';
  return `${defs}${glow}
<path d="M60 13 V37" stroke="${C.lineSoft}" stroke-width="1.8" stroke-linecap="round"/>
<rect x="47" y="7" width="26" height="7" rx="1.5" fill="${u('can')}" stroke="${C.deviceStroke}" stroke-opacity=".6"/>
<path d="M50 8.6 H70" stroke="${C.white}" stroke-opacity=".8" stroke-width="1.2" stroke-linecap="round"/>
<rect x="54" y="32" width="12" height="7" rx="1.5" fill="${u('can')}" stroke="${C.deviceStroke}" stroke-opacity=".6"/>
<path class="sd-body" d="${dome}" fill="${u('dome')}" stroke="${C.deviceStroke}" stroke-opacity=".65" stroke-width="1.3" stroke-linejoin="round"/>
<path d="M28.5 61 C29.5 48.5 41.5 40 57 39.2" fill="none" stroke="${C.white}" stroke-opacity=".85" stroke-width="2.2" stroke-linecap="round"/>
<path d="M92.5 61.5 C92 52 87.5 45 79.5 41.2" fill="none" stroke="${C.screen}" stroke-opacity=".3" stroke-width="2" stroke-linecap="round"/>
<ellipse cx="44" cy="47.5" rx="9" ry="4" transform="rotate(-32 44 47.5)" fill="${u('gl')}"/><circle cx="39" cy="52" r="1.8" fill="${C.white}"/>
<ellipse cx="60" cy="66" rx="35.5" ry="7" fill="${u('in')}"/>
<path d="M24 65.5 A36 7 0 0 0 96 65.5 A1.6 1.6 0 0 1 96 68.7 A36 7.6 0 0 1 24 68.7 A1.6 1.6 0 0 1 24 65.5 Z" fill="${u('lip')}" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1" stroke-linejoin="round"/>
<path d="M30 70.2 Q44 73.6 60 73.8" fill="none" stroke="${C.white}" stroke-opacity=".6" stroke-width="1" stroke-linecap="round"/>
<circle cx="60" cy="71" r="7" fill="${on ? u('bl') : C.filamentOff}"${on ? '' : ` stroke="${C.deviceStroke}" stroke-opacity=".5" stroke-width="1"`}/>
<circle cx="57.6" cy="68.8" r="1.6" fill="${C.white}" fill-opacity="${on ? .9 : .45}"/>`;
}
