import { C } from '../../themes/index.js';
import { dly, softHalo, stops, lin, hull, hullLine } from '../../util.js';

/* Soundbar (U11, R4): langer, flacher Quader mit leicht gerundeten Enden (Radius ca. 15 % der Höhe, keine Pille), Oberseite und Stoffbespannung; bei play Schallwellen (sd-anim-wave). */
export const NAME = 'Soundbar';


export function shape(ctx) {
  const { play, paused, off, uid: u } = ctx;
  const [x, y, w, h, r, d] = [9, 60, 98, 24, 3.5, 5];
  const led = play ? C.ok : paused ? C.active : off ? C.muted : C.primaryLight;
  const defs = `<defs>
<linearGradient id="${u}-side" gradientUnits="userSpaceOnUse" x1="0" y1="${y - d}" x2="0" y2="${y + h - d}">${stops([[0, C.white], [.18, C.deviceBody], [.32, C.deviceShade], [1, C.deviceEdge]])}</linearGradient>
${lin(`${u}-fr`, [[0, C.white], [.3, C.deviceBody], [1, C.deviceShade]], .15, 1)}
${lin(`${u}-fab`, [[0, C.deviceEdge], [1, C.deviceInner]], 0, 1)}
<pattern id="${u}-mesh" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".75" fill="${C.deviceStroke}" fill-opacity=".38"/></pattern>
</defs>`;
  const waves = play ? `<g stroke="${C.primaryLight}" stroke-width="2.6" fill="none" stroke-linecap="round">${[[10, 7], [19, 12], [28, 17]]
    .map(([a, b], i) => `<path class="sd-anim-wave" style="${dly(i * .25)}" d="M${58 - a} ${50 - i * 1.5} q${a} -${b} ${a * 2} 0"/>`).join('')}
${[[0, 18], [1, 98]].map(([i, xx]) => `<path class="sd-anim-wave" style="${dly(.15 + i * .2)}" d="M${xx - 5} 48 q5 -5 10 0"/>`).join('')}</g>` : '';
  const body = `<ellipse cx="${x + w / 2 + 2}" cy="${y + h + 3.5}" rx="52" ry="3.8" fill="${C.screen}" fill-opacity=".5"/>
<path class="sd-body" d="${hull(x, y, w, h, r, d)}" fill="url(#${u}-side)"/>
<rect class="sd-body" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${u}-fr)"/>
<rect x="${x + 7}" y="${y + 4.5}" width="${w - 14}" height="${h - 9}" rx="2.5" fill="url(#${u}-fab)"/>
<rect x="${x + 7}" y="${y + 4.5}" width="${w - 14}" height="${h - 9}" rx="2.5" fill="url(#${u}-mesh)"/>
<path d="M${x + 7 + 5.5} ${y + h - 4.1} H${x + w - 12.5}" stroke="${C.white}" stroke-opacity=".6" stroke-width="1" stroke-linecap="round"/>
<path d="M${x + 1.6} ${y + h - r} Q${x + 1.6} ${y + 1.6} ${x + r} ${y + 1.6} H${x + w * .7}" fill="none" stroke="${C.white}" stroke-opacity=".85" stroke-width="1.6" stroke-linecap="round"/>
<path d="M${x + r} ${y + h - 1.1} H${x + w - r} Q${x + w - 1.1} ${y + h - 1.1} ${x + w - 1.1} ${y + h - r}" fill="none" stroke="${C.screen}" stroke-opacity=".3" stroke-width="1.5" stroke-linecap="round"/>
<rect x="${x + w / 2 - 7}" y="${y + h / 2 - 2.6}" width="14" height="5.2" rx="1.6" fill="${C.screen}" fill-opacity=".8"/>
<circle class="sd-led" cx="${x + w / 2}" cy="${y + h / 2}" r="1.5" fill="${led}"/>
${hullLine(x, y, w, h, r, d)}`;
  return `${defs}${play ? softHalo(C.blue, u, 62, 50) : ''}${waves}${body}`;
}
