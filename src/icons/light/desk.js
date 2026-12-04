import { C } from '../../themes/index.js';
import { lin, rad, line, softHalo } from '../../util.js';

/* Licht-Form „Tischlampe“ (U6, Stil Soft 3D++ rund). Liest nur ctx (siehe light.js) und Tokens.
   Gelenkarmlampe mit rundem Fuß und runden Gelenken, Kopf neigt sich nach rechts unten, Lichtkegel auf eine angedeutete Tischplatte. */
export const NAME = 'Tischlampe';

const f1 = (n) => Math.round(n * 10) / 10;
const f2 = (n) => n.toFixed(2);

/* Kopf: Mitte, Drehung (Grad, negativ = Öffnung zeigt nach rechts unten) */
const HX = 80, HY = 40, A = -24 * Math.PI / 180;
const rot = ([x, y]) => [f1(HX + x * Math.cos(A) - y * Math.sin(A)), f1(HY + x * Math.sin(A) + y * Math.cos(A))];
const OL = rot([-14, 9]), OR = rot([14, 9]), OC = rot([0, 9]);
/* Lichtkegel endet auf der Tischplatte (y 95) entlang der Kopfachse */
const TY = 95, AX = f1(OC[0] + (TY - OC[1]) * Math.tan(-A));
const PL = Math.max(AX - 26, 50), PR = Math.min(AX + 22, 114);
/* Gelenke: Fuß, Ellbogen, Kopf */
const J = [[30, 85], [42, 52], rot([0, -12])];
const ARM = `M${J[0][0]} ${J[0][1]} L${J[1][0]} ${J[1][1]} L${J[2][0]} ${J[2][1]}`;
const HEAD = 'M-4.5 -11 C-4.5 -14.5 4.5 -14.5 4.5 -11 C6 -4 12.5 1.5 14 9 A14 3.6 0 0 1 -14 9 C-12.5 1.5 -6 -4 -4.5 -11Z';
const FOOT = 'M16 92 C16 86.5 22 84.5 30 84.5 C38 84.5 44 86.5 44 92 A14 3.4 0 0 1 16 92Z';

export function shape(ctx) {
  const { on, col, b, uid } = ctx;
  const u = (id) => `${uid}-${id}`, url = (id) => `url(#${u(id)})`;
  const defs = [
    rad(u('hd'), [[0, C.white], [.3, C.deviceBody], [.78, C.deviceShade], [1, C.deviceEdge]], .3, .15, .95),
    rad(u('ft'), [[0, C.white], [.4, C.deviceBody], [1, C.deviceShade]], .32, .15, .9),
    rad(u('jt'), [[0, C.white], [.5, C.deviceBody], [1, C.deviceEdge]], .35, .3, .7),
    lin(u('tb'), [[0, C.deviceInner], [1, C.deviceEdge]], 0, 1),
  ];
  let s = '';
  if (on) {
    defs.push(
      lin(u('cone'), [[0, col, .6], [1, col, .05]], 0, 1),
      rad(u('open'), [[0, C.white], [.45, col], [1, col, .8]], .5, .5, .55),
      rad(u('pool'), [[0, C.white, .7], [.3, col, .85], [1, col, 0]]),
    );
    s += softHalo(col, uid, 62, 44, .4 + .6 * b, 72);
  }
  /* Tischplatte: Oberfläche + Vorderkante, gerundet */
  s += `<rect x="6" y="94" width="108" height="12" rx="1.5" fill="${url('tb')}" stroke="${C.deviceStroke}" stroke-opacity=".45" stroke-width="1"/>`
    + `<rect x="6" y="91" width="108" height="9" rx="1.5" fill="${C.deviceBody}" stroke="${C.deviceStroke}" stroke-opacity=".5" stroke-width="1"/>`
    + line('M10 93 H110', C.white, .7, 1.4);
  if (on) s += `<path d="M${OL[0]} ${OL[1]} L${PL} ${TY} H${PR} L${OR[0]} ${OR[1]}Z" fill="${url('cone')}" opacity="${f2(.3 + b * .7)}"/>`
    + `<ellipse cx="${f1((PL + PR) / 2)}" cy="95.5" rx="${f1((PR - PL) / 2 + 4)}" ry="4.6" fill="${url('pool')}" opacity="${f2(.35 + b * .65)}"/>`;
  /* Fuß mit Kontaktschatten */
  s += `<ellipse cx="31" cy="93.6" rx="15.5" ry="2.6" fill="${C.screen}" fill-opacity=".4"/>`
    + `<path d="${FOOT}" fill="${url('ft')}" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2"/>`
    + line('M18.5 90 C19.5 87.6 23.5 86 28.5 85.8', C.white, .8, 1.5)
    + `<circle cx="38.5" cy="90" r="1.6" fill="${C.muted}" fill-opacity=".6"/>`;
  /* Gelenkarm: Kontur, Körper, Lichtkante */
  s += line(ARM, C.deviceStroke, .55, 6.4) + line(ARM, C.deviceShade, 1, 4.6)
    + `<path d="${ARM}" transform="translate(-.7 -.7)" fill="none" stroke="${C.white}" stroke-opacity=".8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* Kopf (gedreht), Öffnung leuchtet */
  s += `<g transform="translate(${HX} ${HY}) rotate(${f1(A * 180 / Math.PI)})">`
    + `<path d="${HEAD}" fill="${url('hd')}" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2" stroke-linejoin="round"/>`
    + line('M-6.5 -6 C-9 -1 -11.5 3 -12.5 6.5', C.white, .8, 1.8)
    + line('M7 -5 C9.5 -1 11.5 2.5 12.5 6', C.screen, .28, 1.6)
    + `<ellipse cx="0" cy="9" rx="14" ry="3.6" fill="${on ? url('open') : C.filamentOff}" stroke="${C.deviceStroke}" stroke-opacity=".45" stroke-width=".8"/>`
    + `<circle cx="0" cy="9.6" r="3.4" fill="${on ? C.white : C.muted}" fill-opacity="${on ? f2(.5 + b * .5) : .7}"/></g>`;
  /* runde Gelenke */
  s += J.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 1 ? 4.6 : 4}" fill="${url('jt')}" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1"/><circle cx="${x}" cy="${y}" r="1.3" fill="${C.deviceStroke}" fill-opacity=".6"/>`).join('');
  return `<defs>${defs.join('')}</defs>${s}`;
}
