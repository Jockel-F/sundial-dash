import { C } from '../../themes/index.js';
import { softHalo, stops, lin, rad, hullBody, hullLine } from '../../util.js';

/* Beamer (U10, Stil S3 rund): kastenförmiges Gehäuse mit Tiefe, gerade Leinwand, runde Linse mit Glanz; bei an Lichtkegel und laufendes Bild an der Leinwand. */
export const NAME = 'Beamer';


export function shape(ctx) {
  const { on, unav, uid: u } = ctx;
  const [x, y, w, h, r, d] = [24, 76, 66, 24, 3.5, 5];
  const cols = [C.blue, C.purple, C.accent, C.yellow];
  const bands = [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${20 + i * 20}" y="14" width="20" height="38" fill="${cols[i % 4]}"/>`).join('');
  const defs = `<defs>
<linearGradient id="${u}-side" gradientUnits="userSpaceOnUse" x1="0" y1="${y - d}" x2="0" y2="${y + h - d}">${stops([[0, C.white], [.12, C.deviceBody], [.3, C.deviceShade], [1, C.deviceEdge]])}</linearGradient>
${lin(`${u}-fr`, [[0, C.white], [.25, C.deviceBody], [1, C.deviceShade]], .9, 1, .1)}
${lin(`${u}-bar`, [[0, C.white], [.5, C.deviceShade], [1, C.deviceEdge]], 0, 1)}
${lin(`${u}-wall`, [[0, C.white], [1, C.deviceInner]], .6, 1)}
${lin(`${u}-ring`, [[0, C.white], [.5, C.deviceShade], [1, C.deviceEdge]], .8, 1, .2)}
${rad(`${u}-lens`, on ? [[0, C.white], [.35, C.primaryLight], [1, C.violet]] : [[0, C.filamentOff], [.6, C.screen2], [1, C.screen]], .38, .35, .7)}
<linearGradient id="${u}-cone" gradientUnits="userSpaceOnUse" x1="0" y1="86" x2="0" y2="50">${stops([[0, C.white, .8], [.45, C.primaryLight, .5], [1, C.primaryLight, .2]])}</linearGradient>
${rad(`${u}-spill`, [[0, C.white, .45], [1, C.white, 0]], .35, 1, .9)}
${rad(`${u}-lg`, [[0, C.white, .7], [.4, C.primaryLight, .35], [1, C.primaryLight, 0]])}
<clipPath id="${u}-img"><rect x="20" y="14" width="80" height="38" rx="1.5"/></clipPath>
</defs>`;
  /* Leinwand mit Rollo-Kasten; an: laufendes Bild (Bänder) mit Lichtschein, aus: leere weiße Fläche */
  const wall = `<rect x="20" y="14" width="80" height="38" rx="1.5" fill="${on ? C.screen : `url(#${u}-wall)`}" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2"/>
${on ? `<g clip-path="url(#${u}-img)"><g class="sd-anim-slide" fill-opacity=".85">${bands}</g><path d="M20 52 L44 32 L58 44 L72 30 L100 52Z" fill="${C.screen}" fill-opacity=".35"/><rect x="20" y="14" width="80" height="38" fill="url(#${u}-spill)"/></g>` : `<path d="M24 18 H62 L44 48 H24Z" fill="${C.white}" fill-opacity=".35"/>`}
<rect x="16" y="9" width="88" height="6" rx="1.5" fill="url(#${u}-bar)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1"/>
<path d="M19 10.6 H100" stroke="${C.white}" stroke-opacity=".75" stroke-width="1" stroke-linecap="round"/>
<circle cx="60" cy="54.5" r="1.8" fill="${C.deviceEdge}" stroke="${C.deviceStroke}" stroke-opacity=".5" stroke-width=".8"/>`;
  const cone = on ? `<path d="M38 84 L21 52 H99 L50 84 Q44 89 38 84Z" fill="url(#${u}-cone)"/>` : '';
  const body = `<ellipse cx="${x + w / 2 + 2}" cy="${y + h + 3}" rx="38" ry="4" fill="${C.screen}" fill-opacity=".5"/>
${hullBody(u, x, y, w, h, r, d, x + w * .62)}
<ellipse cx="${x + 46}" cy="${y - 2.4}" rx="6" ry="1.6" fill="${C.deviceEdge}" stroke="${C.deviceStroke}" stroke-opacity=".4" stroke-width=".7"/>
<g fill="${C.screen}" fill-opacity=".22">${[83, 88, 93].map(yy => `<rect x="58" y="${yy - 1.2}" width="18" height="2.4" rx="1.2"/>`).join('')}</g>
<circle class="sd-led" cx="83" cy="88" r="1.9" fill="${unav ? C.alert : on ? C.ok : C.muted}"/>
<circle cx="42" cy="88" r="9.5" fill="url(#${u}-ring)" stroke="${C.deviceStroke}" stroke-opacity=".5" stroke-width="1"/>
${on ? `<circle cx="42" cy="88" r="14" fill="url(#${u}-lg)"/>` : ""}
<circle cx="42" cy="88" r="6.4" fill="url(#${u}-lens)"/>
<ellipse cx="39.6" cy="85.6" rx="2.2" ry="1.4" fill="${C.white}" fill-opacity="${on ? .85 : .55}"/>
${hullLine(x, y, w, h, r, d)}`;
  return `${defs}${on ? softHalo(C.violet, u, 50, 52) : ''}${wall}${cone}${body}`;
}
