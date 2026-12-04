import { C } from '../themes/index.js';
import { dly, lin, rad, line, softHalo } from '../util.js';

/* Bewässerung – entity: valve (open/opening = wässert) oder switch (on = wässert).
   Stil „Soft 3D++, rund“: Kreisregner auf einer runden Rasenscheibe; beim Wässern Wasserbögen und Tropfen, der Düsenkopf schwenkt. */
export const STATES = ['watering', 'off', 'unavailable'];
const WATERING = ['open', 'opening', 'on'];


/* Wasserbogen: kräftiger Strahl + heller Kern, als Gruppe animiert (sd-anim-spray skaliert von unten) */
const arc = (d, w, delay) => `<g class="sd-anim-spray" style="${dly(delay)}">${line(d, C.water, .9, w)}${line(d, C.waterLight, .85, w * .4)}</g>`;
/* Tropfen (Tropfenform, Spitze oben) */
const f1 = (n) => Math.round(n * 10) / 10;
const drop = (x, y, r, delay) => `<path class="sd-anim-fall" style="${dly(delay)}" d="M${x} ${f1(y - r * 1.9)} Q${f1(x + r)} ${f1(y - r * .4)} ${f1(x + r)} ${y} A${r} ${r} 0 0 1 ${f1(x - r)} ${y} Q${f1(x - r)} ${f1(y - r * .4)} ${x} ${f1(y - r * 1.9)}Z" fill="${C.water}"/>`;

export function render(h, c, uid = 'sd') {
  const s = h.states[c.entity];
  const raw = s?.state;
  const unav = !s || raw === 'unavailable' || raw === 'unknown';
  const state = unav ? 'unavailable' : WATERING.includes(raw) ? 'watering' : 'off';
  const on = state === 'watering';
  const u = uid;

  const defs = `<defs>${lin(`${u}-gr`, [[0, C.leaf], [.45, C.grass], [1, C.tree]], .35, 1)}
${lin(`${u}-gs`, [[0, C.tree], [1, C.treeShade]], 0, 1)}
${lin(`${u}-bd`, [[0, C.white], [.35, C.deviceBody], [1, C.deviceShade]], 1, 0)}
${rad(`${u}-dm`, [[0, C.white], [.35, C.deviceBody], [.85, C.deviceShade], [1, C.deviceEdge]], .35, .2, .9)}
${rad(`${u}-hd`, [[0, C.white], [.4, C.deviceBody], [1, C.deviceShade]], .35, .25, .8)}</defs>`;

  /* Rasenscheibe: Unterseite (Dicke), Oberfläche mit Verlauf, Lichtkante, Halme */
  const lawn = `<ellipse cx="60" cy="98" rx="48" ry="11" fill="${C.screen}" fill-opacity=".35"/>
<path d="M12 92 V96 A48 11 0 0 0 108 96 V92 Z" fill="url(#${u}-gs)"/>
<ellipse cx="60" cy="92" rx="48" ry="11" fill="url(#${u}-gr)" stroke="${C.treeShade}" stroke-opacity=".5" stroke-width="1"/>
${line('M15 89.5 C24 84 42 81.4 60 81.3', C.white, .5, 1.5)}
${line('M22 97 l-1.2 -5 M26 99 l.8 -5.5 M93 98.5 l-.6 -5.2 M98 96 l1.1 -4.6 M84 100.5 l-.4 -4.4 M35 100.6 l.6 -4.2', C.leaf, .95, 1.5)}`;

  /* nasse Stellen beim Wässern */
  const wet = on ? `<path d="M16 92 a9 2.6 0 0 0 18 0 a9 2.6 0 0 0 -18 0 M86 92 a9 2.6 0 0 0 18 0 a9 2.6 0 0 0 -18 0" fill="${C.waterLight}" fill-opacity=".35"/>` : '';

  /* Regner: Kontaktschatten, Kuppelsockel mit Status-LED, Steigrohr */
  const ledCol = unav ? C.alert : on ? C.ok : C.muted;
  const body = `<ellipse cx="60" cy="92.5" rx="22" ry="4.5" fill="${C.screen}" fill-opacity=".5"/>
<path d="M38 89 C38 77 47 70 60 70 C73 70 82 77 82 89 Q82 93.5 60 93.5 Q38 93.5 38 89 Z" fill="url(#${u}-dm)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2"/>
${line('M41.8 84.5 C43 77 50 72.6 59 72.4', C.white, .75, 1.9)}
${line('M44 91 Q60 93.2 76 91', C.screen, .3, 1.4)}
<circle cx="71" cy="82" r="2.1" fill="${ledCol}"/>${on || unav ? `<circle cx="71" cy="82" r="4.4" fill="${ledCol}" fill-opacity=".3"/>` : ''}
<rect x="54.5" y="55" width="11" height="19" rx="5.5" fill="url(#${u}-bd)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.1"/>
${line('M57.2 60 V71', C.white, .7, 1.4)}`;

  /* Düsenkopf: runde Drehscheibe mit Kuppel und zwei seitlichen Düsen; schwenkt beim Wässern */
  const head = `<g${on ? ' class="sd-anim-scan"' : ''}>
<ellipse cx="60" cy="57" rx="17" ry="6.5" fill="${C.deviceEdge}" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.1"/>
<ellipse cx="60" cy="54.6" rx="17" ry="6.3" fill="url(#${u}-hd)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.1"/>
<path d="M41 55.4 a2.6 2.6 0 0 0 5.2 0 a2.6 2.6 0 0 0 -5.2 0 M73.8 55.4 a2.6 2.6 0 0 0 5.2 0 a2.6 2.6 0 0 0 -5.2 0" fill="url(#${u}-hd)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1"/>
<path d="M51 53 C51 46 55 43.5 60 43.5 C65 43.5 69 46 69 53 Q60 56 51 53 Z" fill="url(#${u}-dm)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.1"/>
${line('M53.6 50.5 Q54.6 46.2 59 45.6', C.white, .85, 1.6)}
${line('M45.5 52.6 Q50 49.4 56 48.9', C.white, .6, 1.3)}</g>`;

  /* Wasser: zwei Bögen je Seite (blasse Spur + animierter Strahl), Tropfen fallen auf den Rasen */
  const L = 'M43 52 C34 24 15 24 11 74', Li = 'M45 56 C38 40 27 42 23 84';
  const R = 'M77 52 C86 24 105 24 109 74', Ri = 'M75 56 C82 40 93 42 97 84';
  const water = on ? `${line(`${L} ${Li} ${R} ${Ri}`, C.water, .35, 2.4)}
${arc(L, 3.8, 0)}${arc(Li, 3, .3)}${arc(R, 3.8, .15)}${arc(Ri, 3, .45)}
${drop(19, 58, 2.3, 0)}${drop(32, 70, 1.9, .4)}${drop(101, 60, 2.3, .2)}${drop(88, 72, 1.9, .6)}
${line('M27.5 33 l4 -3.6 M92.5 33 l-4 -3.6', C.white, .6, 2.2)}` : '';

  const svg = `${defs}${on ? softHalo(C.water, u, 60) : ''}${lawn}${wet}${body}${water}${head}`;
  return { svg, state, dim: !on, act: on, label: unav ? 'nicht erreichbar' : on ? 'wässert' : 'aus' };
}
