import { C } from '../../themes/index.js';
import { dly, softHalo, stops, lin, rad, hullBody, hullLine } from '../../util.js';

/* Router (U11, R4): flacher Kasten mit ebener Ober-/Seitenfläche und Eckradius ca. 15 % der Höhe, zwei gerade schlanke Antennenstäbe, runde LEDs.
   Online: grüne LEDs (Daten-LEDs blinken) und WLAN-Bögen (sd-anim-wave); offline: eine rote LED, keine Bögen. */
export const NAME = 'Router';

const S = .7071;
const f1 = (n) => Math.round(n * 10) / 10;

export function shape(ctx) {
  const { on, uid: u } = ctx;
  const [x, y, w, h, r, d] = [16, 72, 80, 24, 3.5, 7];
  const defs = `<defs>
<linearGradient id="${u}-side" gradientUnits="userSpaceOnUse" x1="0" y1="${y - d}" x2="0" y2="${y + h - d}">${stops([[0, C.white], [.2, C.deviceBody], [.36, C.deviceShade], [1, C.deviceEdge]])}</linearGradient>
${lin(`${u}-fr`, [[0, C.white], [.25, C.deviceBody], [1, C.deviceShade]], .9, 1, .1)}
${rad(`${u}-g`, [[0, on ? C.ok : C.alert, .65], [1, on ? C.ok : C.alert, 0]])}
</defs>`;
  /* Antennen: gerade schlanke Stäbe mit Kontur, Körper und Glanzkante, Fuß als Gelenk auf der Oberseite */
  const ant = [[30, 24], [90, 96]].map(([bx, tx]) => {
    const l = `M${bx} ${y - 3} L${tx} 30`;
    return `<path d="${l}" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="4.4" stroke-linecap="round"/>
<path d="${l}" stroke="${C.deviceShade}" stroke-width="2.8" stroke-linecap="round"/>
<path d="M${bx - .6} ${y - 5} L${tx - .7} 30.5" stroke="${C.white}" stroke-opacity=".8" stroke-width="1" stroke-linecap="round"/>
<ellipse cx="${bx}" cy="${y - 3}" rx="3.4" ry="2" fill="${C.deviceEdge}" stroke="${C.deviceStroke}" stroke-opacity=".5" stroke-width=".8"/>`;
  }).join('');
  /* WLAN-Symbol: Punkt + drei Bögen nach oben, Mittelpunkt (60,58) */
  const wifi = on ? `<g stroke="${C.primaryLight}" stroke-width="3" fill="none" stroke-linecap="round">${[8, 14.5, 21]
    .map((R, i) => `<path class="sd-anim-wave" style="${dly(i * .25)}" d="M${f1(60 - R * S)} ${f1(56 - R * S)} A${R} ${R} 0 0 1 ${f1(60 + R * S)} ${f1(56 - R * S)}"/>`).join('')}</g>
<circle cx="60" cy="57" r="2.6" fill="${C.primaryLight}"/>` : '';
  const ledX = [32, 41, 50, 59];
  const leds = ledX.map((lx, i) => {
    const c = on ? C.ok : i === 0 ? C.alert : C.muted;
    const glow = (on || i === 0) ? `<circle cx="${lx}" cy="84" r="5" fill="url(#${u}-g)"/>` : '';
    const blink = on && (i === 2 || i === 3) ? ` sd-anim-blink" style="${dly(i === 2 ? 0 : .4)}` : '';
    return `${glow}<circle class="sd-led${blink}" cx="${lx}" cy="84" r="2.1" fill="${c}"/>`;
  }).join('');
  const body = `<ellipse cx="${x + w / 2 + 3}" cy="${y + h + 3}" rx="45" ry="4" fill="${C.screen}" fill-opacity=".5"/>
${hullBody(u, x, y, w, h, r, d, x + w * .65)}
<rect x="26" y="79" width="40" height="10" rx="2.5" fill="${C.screen}" fill-opacity=".1"/>
<g fill="${C.screen}" fill-opacity=".22">${[79.5, 84, 88.5].map(yy => `<rect x="72" y="${yy - 1.1}" width="14" height="2.2" rx="1.1"/>`).join('')}</g>
${leds}
${hullLine(x, y, w, h, r, d)}`;
  return `${defs}${on ? softHalo(C.ok, u, 62, 52) : ''}${ant}${wifi}${body}`;
}
