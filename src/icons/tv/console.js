import { C } from '../../themes/index.js';
import { softHalo, stops, lin, rad, hullBody, hullLine } from '../../util.js';

/* Spielkonsole (U10, Stil S3 rund): stehendes, kastenförmiges Gerät mit Seitenfläche und Leuchtstreifen, davor ein bauchiger Controller; Power-LED. */
export const NAME = 'Konsole';

/* bauchiger Controller, Mitte oben bei (cx, cy) */
const pad = (cx, cy) => `M${cx - 16} ${cy}C${cx - 25} ${cy} ${cx - 29} ${cy + 9} ${cx - 29} ${cy + 17}C${cx - 29} ${cy + 24} ${cx - 25} ${cy + 28} ${cx - 20} ${cy + 28}C${cx - 15} ${cy + 28} ${cx - 12} ${cy + 22} ${cx - 8} ${cy + 20}H${cx + 8}C${cx + 12} ${cy + 22} ${cx + 15} ${cy + 28} ${cx + 20} ${cy + 28}C${cx + 25} ${cy + 28} ${cx + 29} ${cy + 24} ${cx + 29} ${cy + 17}C${cx + 29} ${cy + 9} ${cx + 25} ${cy} ${cx + 16} ${cy}Z`;

export function shape(ctx) {
  const { on, unav, uid: u } = ctx;
  const [x, y, w, h, r, d] = [22, 22, 32, 70, 4.5, 7];
  const [cx, cy] = [80, 74];
  const defs = `<defs>
<linearGradient id="${u}-side" gradientUnits="userSpaceOnUse" x1="0" y1="${y - d}" x2="0" y2="${y + h - d}">${stops([[0, C.white], [.06, C.deviceBody], [.16, C.deviceShade], [1, C.deviceEdge]])}</linearGradient>
${lin(`${u}-fr`, [[0, C.white], [.25, C.deviceBody], [1, C.deviceShade]], .9, 1, .1)}
${lin(`${u}-pad`, [[0, C.white], [.35, C.deviceBody], [1, C.deviceShade]], .7, 1, .2)}
${rad(`${u}-stick`, [[0, C.filamentOff], [1, C.screen]], .35, .3, .75)}
${rad(`${u}-glow`, [[0, C.blue, .7], [1, C.blue, 0]])}
${rad(`${u}-led`, [[0, C.ok, .6], [1, C.ok, 0]])}
</defs>`;
  const btn = [[0, -3.6, C.blue], [3.6, 0, C.accent], [0, 3.6, C.ok], [-3.6, 0, C.yellow]]
    .map(([dx, dy, c]) => `<circle cx="${cx + 17 + dx}" cy="${cy + 12 + dy}" r="1.8" fill="${on ? c : C.muted}"/>`).join('');
  const tower = `<ellipse cx="${x + w / 2 + 4}" cy="${y + h + 2.5}" rx="24" ry="3.8" fill="${C.screen}" fill-opacity=".5"/>
${hullBody(u, x, y, w, h, r, d, x + w - r, .28, true)}
${on ? `<rect x="${x + w / 2 - 6}" y="${y + 6}" width="12" height="${h - 22}" rx="6" fill="url(#${u}-glow)"/>` : ''}
<rect x="${x + w / 2 - 2}" y="${y + 10}" width="4" height="${h - 30}" rx="2" fill="${on ? C.blue : C.deviceEdge}" stroke="${C.deviceStroke}" stroke-opacity=".35" stroke-width=".6"/>
<rect x="${x + 7}" y="${y + h - 14}" width="${w - 14}" height="2.6" rx="1.3" fill="${C.screen}" fill-opacity=".25"/>
${on ? `<circle cx="${x + w / 2}" cy="${y + h - 6.5}" r="5" fill="url(#${u}-led)"/>` : ''}
<circle class="sd-led" cx="${x + w / 2}" cy="${y + h - 6.5}" r="2" fill="${unav ? C.alert : on ? C.ok : C.muted}"/>
${hullLine(x, y, w, h, r, d)}`;
  const ctrl = `<ellipse cx="${cx + 1}" cy="${cy + 29}" rx="27" ry="3.4" fill="${C.screen}" fill-opacity=".5"/>
<path d="${pad(cx, cy)}" transform="translate(1.2 2.8)" fill="${C.deviceEdge}" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2"/>
<path class="sd-body" d="${pad(cx, cy)}" fill="url(#${u}-pad)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2"/>
<path d="M${cx - 15} ${cy + 1.8} H${cx + 15} M${cx - 24} ${cy + 7} Q${cx - 26.5} ${cy + 11} ${cx - 27} ${cy + 15}" fill="none" stroke="${C.white}" stroke-opacity=".8" stroke-width="1.5" stroke-linecap="round"/>
<rect x="${cx - 6}" y="${cy + 4}" width="12" height="5" rx="2.5" fill="${C.screen}" fill-opacity=".18"/>
<rect x="${cx - 4}" y="${cy + 1.6}" width="8" height="1.6" rx=".8" fill="${on ? C.blue : C.deviceEdge}"/>
<g fill="${C.screen2}" fill-opacity=".7"><rect x="${cx - 22}" y="${cy + 10.6}" width="10" height="3" rx="1.5"/><rect x="${cx - 18.5}" y="${cy + 7.1}" width="3" height="10" rx="1.5"/></g>
${btn}
${[-7, 7].map(dx => `<circle cx="${cx + dx}" cy="${cy + 16}" r="3.8" fill="url(#${u}-stick)" stroke="${C.deviceStroke}" stroke-opacity=".4" stroke-width=".6"/><circle cx="${cx + dx - 1.2}" cy="${cy + 14.8}" r="1.1" fill="${C.white}" fill-opacity=".5"/>`).join('')}`;
  return `${defs}${on ? softHalo(C.blue, u, 60, 50) : ''}${tower}${ctrl}`;
}
