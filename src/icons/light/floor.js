import { C } from '../../themes/index.js';
import { lin, rad, line, softHalo } from '../../util.js';

/* Licht-Form „Stehlampe“ (U5, Stil Soft 3D++ rund). Liest nur ctx (siehe light.js) und Tokens.
   Runder Fuß, Stange, gewölbter Schirm; Licht fällt nach oben und unten aus dem Schirm, der Schirm leuchtet von innen in ctx.col. */
export const NAME = 'Stehlampe';

const f2 = (n) => n.toFixed(2);

/* gewölbter Schirm: oben schmal (y 18), unten breit (y 46), Flanken nach außen gebaucht, Ränder als Ellipsenbögen */
const SHADE = 'M47 18 C43 22 36.5 33 35 45 A25 5.5 0 0 0 85 45 C83.5 33 77 22 73 18 A13 3 0 0 0 47 18Z';
const FOOT = 'M41 101 C41 95.5 49 93 60 93 C71 93 79 95.5 79 101 A19 4.2 0 0 1 41 101Z';

export function shape(ctx) {
  const { on, col, b, uid } = ctx;
  const u = (id) => `${uid}-${id}`, url = (id) => `url(#${u(id)})`;
  const defs = [
    rad(u('sh'), [[0, C.white], [.3, C.deviceBody], [.78, C.deviceShade], [1, C.deviceEdge]], .3, .2, .95),
    lin(u('pole'), [[0, C.white], [.5, C.deviceBody], [1, C.deviceEdge]], 1, 0),
    rad(u('ft'), [[0, C.white], [.4, C.deviceBody], [1, C.deviceShade]], .32, .15, .9),
    lin(u('lip'), [[0, C.deviceBody], [1, C.deviceEdge]], 1, 0),
  ];
  let s = '';
  if (on) {
    defs.push(
      lin(u('up'), [[0, col, 0], [1, col, .55]], 0, 1),
      lin(u('dn'), [[0, col, .5], [1, col, 0]], 0, 1),
      rad(u('glow'), [[0, C.white, .95], [.35, col, .9], [1, col, .55]], .5, .78, .75),
      rad(u('open'), [[0, C.white], [.45, col], [1, col, .8]], .5, .5, .55),
      rad(u('pool'), [[0, col, .7], [1, col, 0]]),
    );
    s += softHalo(col, uid, 36, 48, .4 + .6 * b)
      + `<path d="M48 17 L32 2 H88 L72 17Z" fill="${url('up')}" opacity="${f2(.3 + b * .7)}"/>`
      + `<path d="M37 47 L14 104 H106 L83 47Z" fill="${url('dn')}" opacity="${f2(.3 + b * .7)}"/>`
      + `<ellipse cx="60" cy="102" rx="40" ry="6" fill="${url('pool')}" opacity="${f2(.25 + b * .6)}"/>`;
  }
  /* Kontaktschatten, Stange, Fuß */
  s += `<ellipse cx="60" cy="103.5" rx="22" ry="3.6" fill="${C.screen}" fill-opacity=".45"/>`
    + `<rect x="58.1" y="44" width="3.8" height="53" rx="1.9" fill="${url('pole')}" stroke="${C.deviceStroke}" stroke-opacity=".5" stroke-width=".8"/>`
    + `<path d="${FOOT}" fill="${url('ft')}" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2"/>`
    + line('M43.5 99 C44.5 96.5 50 94.6 58 94.4', C.white, .8, 1.6)
    + line('M66 105 C72 104.6 76.5 103.6 78 102', C.screen, .3, 1.4)
    + `<ellipse cx="60" cy="93.6" rx="4" ry="1.4" fill="${C.deviceEdge}"/>`
    + `<circle cx="70" cy="99.6" r="1.7" fill="${C.muted}" fill-opacity=".6"/>`;
  /* Schirm: Körper, innen leuchtend (an), Licht- und Schattenkante */
  s += `<path d="${SHADE}" fill="${url('sh')}" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2" stroke-linejoin="round"/>`;
  if (on) s += `<path d="${SHADE}" fill="${url('glow')}" fill-opacity="${f2(.35 + b * .6)}"/>`;
  s += line('M45.6 21.5 C41.5 26 38.3 33 37.2 41', C.white, .8, 2)
    + line('M75.5 22 C79 27 82 34 83 41.5', C.screen, .28, 1.8)
    + `<ellipse cx="44.5" cy="29" rx="2.6" ry="6" transform="rotate(28 44.5 29)" fill="${C.white}" fill-opacity="${on ? .45 : .6}"/>`;
  /* untere Lippe und obere Öffnung */
  s += `<path d="M35 45 A25 5.5 0 0 0 85 45 L85 47 A25 6 0 0 1 35 47Z" fill="${url('lip')}" stroke="${C.deviceStroke}" stroke-opacity=".45" stroke-width=".9"/>`
    + `<ellipse cx="60" cy="18" rx="13" ry="3" fill="${on ? url('open') : C.filamentOff}" stroke="${C.deviceStroke}" stroke-opacity=".45" stroke-width=".8"/>`;
  if (on) s += `<ellipse cx="60" cy="49.5" rx="15" ry="2.4" fill="${url('open')}" opacity="${f2(.4 + b * .6)}"/>`;
  return `<defs>${defs.join('')}</defs>${s}`;
}
