import { C } from '../../themes/index.js';
import { dly, lin, rad, line, softHalo, box3d } from '../../util.js';

/* Kühlschrank (U12, R0): weißes, kastenförmiges Gerät (Eckradius ca. 13 %) mit ebener Ober- und Seitenfläche, zwei Türen, schmalen Stabgriffen (Soft 3D).
   run (Kompressor läuft): Kälte in C.cyan (Lichthof, Schneeflocke im Display, fallende Kristalle). */
export const NAME = 'Kühlschrank';



export function shape(ctx) {
  const { on, run, unav, uid } = ctx;
  const u = uid;
  const [x, y, w, h, r] = [33, 24, 46, 82, 6];
  const gy = y + 29;
  const flake = (cx, cy, s) => `<path d="M${cx} ${cy - s}V${cy + s}M${cx - s * .87} ${cy - s / 2}L${cx + s * .87} ${cy + s / 2}M${cx - s * .87} ${cy + s / 2}L${cx + s * .87} ${cy - s / 2}" stroke="${C.cyan}" stroke-width="1.4" stroke-linecap="round"/>`;
  /* Stabgriff: schmal, runde Enden, mit kleinem Schlagschatten */
  const handle = (hy, hh) => `<rect x="${x + 6.6}" y="${hy + 1.4}" width="3" height="${hh}" rx="1.5" fill="${C.screen}" fill-opacity=".2"/>`
    + `<rect x="${x + 5}" y="${hy}" width="3.4" height="${hh}" rx="1.7" fill="url(#${u}-hd)" stroke="${C.deviceStroke}" stroke-opacity=".35" stroke-width=".6"/>`;
  const sx = x + w - 20, sy = y + 7;
  const led = unav ? C.alert : on ? C.ok : C.muted;
  return `<defs>${lin(`${u}-hd`, [[0, C.white], [.5, C.deviceShade], [1, C.deviceEdge]], 1, 0)}
${lin(`${u}-sc`, [[0, C.screen2], [1, C.screen]], 0, 1)}
${rad(`${u}-cs`, [[0, C.screen, .55], [.6, C.screen, .3], [1, C.screen, 0]])}</defs>
${run ? softHalo(C.cyan, u, 62) : ''}
<ellipse cx="${x + w / 2 + 3}" cy="${y + h + 1}" rx="33" ry="5" fill="url(#${u}-cs)"/>
${box3d(u, x, y, w, h, r, 7, -6)}
${line(`M${x + .6} ${gy} H${x + w - .6}`, C.screen, .32, 1.8)}
${line(`M${x + 1.5} ${gy + 1.6} H${x + w - 1.5}`, C.white, .85, 1.2)}
${handle(y + 8, 15)}${handle(gy + 6, 28)}
<rect x="${sx - 1.6}" y="${sy - 1.6}" width="17.2" height="13.2" rx="3.2" fill="${C.deviceShade}"/>
<rect class="sd-screen" x="${sx}" y="${sy}" width="14" height="10" rx="2.4" fill="url(#${u}-sc)"/>
<path d="M${sx + 1.5} ${sy + 1.5} H${sx + 7.7} L${sx + 4.2} ${sy + 8.5} H${sx + 1.5} Z" fill="${C.white}" fill-opacity=".14"/>
${run ? `<g class="sd-anim-rot" style="transform-box:fill-box;transform-origin:center">${flake(sx + 7, sy + 5, 3.3)}</g>` : ''}
<circle class="sd-led" cx="${x + w - 6}" cy="${sy + 16}" r="2" fill="${led}"/>
${on && !unav ? `<circle cx="${x + w - 6.6}" cy="${sy + 15.4}" r=".7" fill="${C.white}" fill-opacity=".8"/>` : ''}
${[0, 1, 2].map((i) => `<rect x="${x + 14}" y="${y + h - 9 + i * 2.6}" width="${w - 28}" height="1.3" rx=".65" fill="${C.screen}" fill-opacity=".22"/>`).join('')}
${run ? [[x - 7, 46, 0, 3.4], [x + w + 12, 44, .8, 3], [x - 9, 74, 1.5, 3], [x + w + 12, 72, 2, 3.4]].map(([fx, fy, d, s]) => `<g class="sd-anim-snow" style="${dly(d)}">${flake(fx, fy, s)}</g>`).join('') : ''}`;
}
