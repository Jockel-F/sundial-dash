import { C } from '../../themes/index.js';
import { dly, lin, rad, line, softHalo } from '../../util.js';

/* Licht-Form „Christbaum“ (U9, Stil Soft 3D++ rund). Liest nur ctx (siehe light.js) und Tokens.
   Tanne aus drei gestaffelten, geraden Etagen (R0: spitz, gewellte Unterkante), Stamm, Stern, Lichterkette (11 Lichter in ctx.col) und vier Kugeln. */
export const NAME = 'Christbaum';

const f1 = (n) => Math.round(n * 10) / 10;
/* Punkt auf quadratischer Bézierkurve */
const qpt = (a, m, d, t) => [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * m[k] + t * t * d[k]);

/* Etagen [Spitze y, Unterkante y, halbe Breite], von unten nach oben gezeichnet */
const T = [[54, 95, 37], [36, 75, 29], [21, 55, 21]];
/* gewellte Unterkante von rechts nach links: n flache Zweigbögen, die je etwas nach unten hängen */
const wave = (by, hw) => {
  const n = Math.round(hw / 9), x0 = 60 + hw - 2.5, x1 = 60 - hw + 2.5, step = (x0 - x1) / n;
  let d = '';
  for (let i = 0; i < n; i++) { const xa = x0 - i * step, xb = xa - step; d += ` Q${f1((xa + xb) / 2)} ${by + 3.2} ${f1(xb)} ${by}`; }
  return d;
};
/* Etage als klares Dreieck: gerade Flanken, spitze Spitze, nur minimal entgratete Ecken, leicht gewellte Unterkante */
const tier = (ay, by, hw) => `M60 ${ay} L${60 + hw} ${by - 2} Q${60 + hw + .6} ${by} ${60 + hw - 2.5} ${by}${wave(by, hw)} Q${60 - hw - .6} ${by} ${60 - hw} ${by - 2} Z`;
/* Girlanden je Etage (oben nach unten): Start, Kontrollpunkt, Ende */
const G = [[[48, 41], [60, 50], [72, 39.5]], [[41, 59], [60, 71], [80, 57]], [[33, 78], [60, 92], [87, 76]]];
const TS = [[.14, .5, .86], [.08, .36, .64, .92], [.07, .36, .64, .93]];
const DL = [0, 1.1, .5, 1.6, .3, 1.3, .8, 1.9, .2, 1.0, .6];
const BALLS = [[64, 33, C.accent], [58, 58, C.primaryLight], [45, 69, C.accent], [75, 89, C.primaryLight]];

export function shape(ctx) {
  const { on, col, b, uid } = ctx;
  const u = (id) => `${uid}-${id}`, url = (id) => `url(#${u(id)})`;
  const sc = on ? col : C.muted;
  const defs = [
    lin(u('lf'), [[0, C.leaf], [.3, C.tree], [.62, C.tree], [1, C.treeShade]], 1, .25),
    lin(u('oc'), [[0, C.screen, 0], [.55, C.screen, 0], [1, C.screen, .34]], 0, 1),
    lin(u('tr'), [[0, C.trunk], [.45, C.trunk], [1, C.coffee]], 1, 0),
    rad(u('cs'), [[0, C.screen, .7], [.6, C.screen, .38], [1, C.screen, 0]]),
    rad(u('sf'), [[0, C.white, on ? 1 : .55], [.45, sc], [1, sc]], .4, .35, .7),
    ...[C.accent, C.primaryLight].map((c, i) => rad(u('k' + i), [[0, C.white, .95], [.35, c], [1, c]], .35, .32, .7)),
  ];
  if (on) defs.push(
    rad(u('bu'), [[0, C.white], [.5, col], [1, col]], .36, .34, .66),
    rad(u('lh'), [[0, col, .62], [.45, col, .3], [1, col, 0]]),
    rad(u('sh'), [[0, col, .65], [1, col, 0]]),
  );
  /* Wiederverwendete Teile (per <use>, hält das SVG klein): Etagen, Licht, Kugeln */
  const use = (id, x, y) => `<use href="#${u(id)}"${x === undefined ? '' : ` x="${x}" y="${y}"`}/>`;
  T.forEach((t, i) => {
    defs.push(`<path id="${u('t' + i)}" d="${tier(...t)}"/>`);
    if (i) defs.push(`<clipPath id="${u('c' + i)}">${use('t' + (i - 1))}</clipPath>`);
  });
  defs.push(`<g id="${u('L')}">${on ? `<circle r="6.5" fill="${url('lh')}" opacity="${f1(.5 + .5 * b)}"/>` : ''}`
    + `<circle r="3.5" fill="${on ? url('bu') : C.filamentOff}"${on ? ` fill-opacity="${(.45 + .55 * b).toFixed(2)}"` : ''} stroke="${C.screen}" stroke-opacity=".3" stroke-width=".7"/>`
    + `<circle cx="-1.1" cy="-1.1" r="1" fill="${C.white}" fill-opacity="${on ? .9 : .35}"/></g>`);
  [0, 1].forEach((i) => defs.push(`<g id="${u('b' + i)}"><rect x="-.9" y="-4.7" width="1.8" height="1.7" rx=".5" fill="${C.sun}"/>`
    + `<circle r="3.4" fill="${url('k' + i)}" stroke="${C.screen}" stroke-opacity=".3" stroke-width=".7"/><circle cx="-1.2" cy="-1.2" r=".9" fill="${C.white}"/></g>`));

  let s = '';
  if (on) s += softHalo(col, uid, 58, 56, .4 + .6 * b);
  /* Kontaktschatten */
  s += `<ellipse cx="60" cy="106" rx="34" ry="6" fill="${url('cs')}"/><ellipse cx="60" cy="105.5" rx="18" ry="2.6" fill="${C.screen}" fill-opacity=".35"/>`;
  /* Stamm */
  s += `<rect x="53" y="88" width="14" height="18" rx="2" fill="${url('tr')}" stroke="${C.deviceStroke}" stroke-opacity=".35" stroke-width=".8"/>`
    + line('M56 94 V102', C.white, .3, 1.6);
  /* Etagen */
  T.forEach(([ay, by, hw], i) => {
    if (i) s += `<ellipse cx="60" cy="${by + 2.5}" rx="${f1(hw * .95)}" ry="4.5" fill="${C.screen}" fill-opacity=".36" clip-path="${url('c' + i)}"/>`;
    s += `<use href="#${u('t' + i)}" fill="${url('lf')}" stroke="${C.deviceStroke}" stroke-opacity=".55" stroke-width=".9" stroke-linejoin="round"/>`
      + `<use href="#${u('t' + i)}" fill="${url('oc')}"/>`
      + line(`M59.2 ${ay + 2.6} L${f1(60 - hw + 2.4)} ${by - 3.2}`, C.white, .7, 2)
      + `<path d="M${60 + hw - 2.5} ${by}${wave(by, hw)}" fill="none" stroke="${C.screen}" stroke-opacity=".35" stroke-width="1.8" stroke-linecap="round" transform="translate(0 -1.2)"/>`;
  });
  /* Girlanden */
  s += G.map(([a, m, d]) => line(`M${a} Q${m} ${d}`, C.lineSoft, on ? .5 : .4, 1.3)).join('');
  /* Kugeln mit Öse und Glanzpunkt */
  s += BALLS.map(([x, y, c]) => use(c === C.accent ? 'b0' : 'b1', x, y)).join('');
  /* Lichter */
  let k = 0;
  TS.forEach((tt, gi) => tt.forEach((t) => {
    const [x, y] = qpt(...G[gi], t).map(f1);
    const g = use('L', x, y);
    s += on ? `<g class="sd-anim-twinkle" style="${dly(DL[k])}">${g}</g>` : g;
    k++;
  }));
  /* Stern */
  const pts = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 3.6 : 8.5; pts.push([f1(60 + rr * Math.cos(a)), f1(16 + rr * Math.sin(a))]); }
  if (on) s += `<circle cx="60" cy="16" r="13" fill="${url('sh')}" opacity="${f1(.4 + .6 * b)}"/>`;
  s += `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${url('sf')}" stroke="${on ? C.white : C.deviceStroke}" stroke-opacity="${on ? .55 : .45}" stroke-width=".9" stroke-linejoin="round"/>`;
  s += pts.map((p, i) => i % 2 ? `<path d="M60 16 L${p} L${pts[(i + 1) % 10]}Z" fill="${C.white}" fill-opacity=".2"/>` : '').join('');
  return `<defs>${defs.join('')}</defs>${s}`;
}
