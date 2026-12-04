import { C } from '../../themes/index.js';
import { dly, lin, rad, line, softHalo } from '../../util.js';

/* Licht-Form „LED-Streifen“ (U7, Stil Soft 3D++ rund). Liest nur ctx (siehe light.js) und Tokens.
   Weich gebogenes Band mit 10 LEDs in ctx.col vor einer angedeuteten Wandfläche; an: Lauflicht (sd-anim-twinkle) und Lichtschein. */
export const NAME = 'LED-Streifen';

const f1 = (n) => Math.round(n * 10) / 10;
const f2 = (n) => n.toFixed(2);
const cpt = (p, t) => { const m = 1 - t; return [0, 1].map((k) => m ** 3 * p[0][k] + 3 * m * m * t * p[1][k] + 3 * m * t * t * p[2][k] + t ** 3 * p[3][k]); };

/* S-förmiges Band aus zwei Bézier-Segmenten (glatter Übergang bei 60/50) */
const S1 = [[20, 58], [32, 38], [48, 38], [60, 50]];
const S2 = [[60, 50], [72, 62], [90, 66], [104, 46]];
const BAND = `M20 58 C32 38 48 38 60 50 C72 62 90 66 104 46`;
const LEDS = [S1, S2].flatMap((p) => [.1, .3, .5, .7, .9].map((t) => cpt(p, t).map(f1)));
/* Wandfläche: kissenförmige Platte mit Seitenfläche unten rechts */
const WALL = 'M8 22 Q8 20 10 20 H110 Q112 20 112 22 V96 Q112 98 110 98 H10 Q8 98 8 96Z';
/* flaches Band: gerade Enden (butt), Breite ca. 7 statt rundem Strich */
const flat = (d, col, op, w, tr = '') => `<path d="${d}"${tr} fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="butt" stroke-linejoin="miter"/>`;

export function shape(ctx) {
  const { on, col, b, uid } = ctx;
  const u = (id) => `${uid}-${id}`, url = (id) => `url(#${u(id)})`;
  const defs = [
    lin(u('wall'), [[0, C.deviceInner, .32], [1, C.deviceEdge, .16]]),
    rad(u('ctl'), [[0, C.white], [.5, C.deviceBody], [1, C.deviceShade]], .3, .25, .9),
  ];
  let s = '';
  if (on) {
    defs.push(
      rad(u('led'), [[0, C.white], [.45, col], [1, col, .85]], .38, .35, .65),
      rad(u('lh'), [[0, col, .9], [1, col, 0]]),
    );
    s += softHalo(col, uid, 56, 52, .4 + .6 * b);
  }
  /* Wand mit Tiefe (Seitenfläche), Licht- und Schattenkante */
  s += `<path d="${WALL}" transform="translate(3 3)" fill="${C.screen}" fill-opacity=".12"/>`
    + `<path d="${WALL}" fill="${url('wall')}" stroke="${C.deviceStroke}" stroke-opacity=".35" stroke-width="1"/>`
    + line('M10 84 V24 Q10 22 12 22 H98', C.white, .45, 1.4);
  /* Lichtschein auf der Wand: breite, weiche Bänder entlang des Streifens */
  if (on) s += line(BAND, col, f2(.12 + b * .2), 24) + line(BAND, col, f2(.18 + b * .3), 15);
  /* Band: Schatten, Kontur, Körper, Lichtkante */
  s += flat(BAND, C.screen, .3, 7.5, ' transform="translate(1.2 2)"')
    + flat(BAND, C.deviceStroke, .6, 7.2) + flat(BAND, C.deviceShade, 1, 6)
    + flat(BAND, C.deviceBody, 1, 4.2, ' transform="translate(-.3 -.6)"')
    + flat(BAND, C.white, .8, .9, ' transform="translate(-.6 -1.8)"');
  /* Steuerteil am linken Ende mit Status-LED */
  s += `<rect x="6" y="56" width="15" height="12" rx="2" fill="${url('ctl')}" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1"/>`
    + `<circle cx="11" cy="62" r="1.8" fill="${on ? C.ok : C.muted}"/>`;
  /* LEDs: an = Lichthof + leuchtender Punkt, Lauflicht mit versetzten Verzögerungen */
  s += LEDS.map(([x, y], i) => on
    ? `<g class="sd-anim-twinkle" style="${dly(i * .18)}"><circle cx="${x}" cy="${y}" r="6" fill="${url('lh')}" opacity="${f2(.3 + b * .4)}"/><circle cx="${x}" cy="${y}" r="2.9" fill="${url('led')}" fill-opacity="${f2(.45 + b * .55)}"/></g>`
    : `<circle cx="${x}" cy="${y}" r="2.6" fill="${C.filamentOff}"/><circle cx="${f1(x - .8)}" cy="${f1(y - .8)}" r=".8" fill="${C.white}" fill-opacity=".35"/>`).join('');
  return `<defs>${defs.join('')}</defs>${s}`;
}
