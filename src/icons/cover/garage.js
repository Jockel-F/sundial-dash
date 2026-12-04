import { C } from '../../themes/index.js';
import { lin, rad, softHalo } from '../../util.js';

/* Garagentor (U13): weiße Hausfassade mit geradem, spitzem Giebel und Dachkante (Soft 3D, R0: nur minimal entgratet), Sektionaltor aus vier geraden Paneelen im geraden Rahmen.
   Das Tor fährt mit p (100 = offen, Torunterkante steigt, dahinter das Auto); opening/closing: Paneele laufen per sd-anim-roll, Pfeil blinkt. */
export const NAME = 'Garagentor';



/* Fassade: Haus mit geradem Satteldach-Giebel (Spitze und Traufen nur über stroke-linejoin entgratet), Sockelecken Radius 2 */
const HOUSE = 'M16 104 V48 L60 16 L104 48 V104 Q104 106 102 106 H18 Q16 106 16 104 Z';
/* Toröffnung; Paneelhöhe PH. sd-anim-roll verschiebt um 6 Einheiten, deshalb Paneele in einer um K gestauchten Gruppe zeichnen (6·K = PH) */
const OX = 32, OY = 48, OW = 56, OH = 54, PH = 13.5, K = PH / 6;

export function shape(ctx) {
  const { p, moving, opening, unav, act, uid } = ctx;
  const u = uid;
  const [dx, dy] = [6, -5];
  const back = (sw) => [1, .83, .66, .5, .33, .17].map((k) => `<use href="#${u}-hs" transform="translate(${(dx * k).toFixed(2)} ${(dy * k).toFixed(2)})" fill="url(#${u}-sd)"${sw ? ` stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="${sw}" stroke-linejoin="round"` : ''}/>`).join('');
  const hh = Math.round((100 - p) / 100 * OH * 10) / 10; /* Höhe des geschlossenen Teils */
  /* Paneele in gestauchten Einheiten (y / K), an der Torunterkante ausgerichtet; je eins mehr oben und unten, damit das Laufband lückenlos bleibt */
  let pan = '';
  for (let i = -1; i <= OH / PH; i++) {
    const py = (OY + hh - OH + i * PH) / K, ph = (PH - 1.6) / K;
    pan += `<rect x="${OX + 1.5}" y="${py.toFixed(2)}" width="${OW - 3}" height="${ph.toFixed(2)}" rx="1" ry="${(1 / K).toFixed(2)}" fill="url(#${u}-pn)"/>`
      + `<rect x="${OX + 4}" y="${(py + .9 / K).toFixed(2)}" width="${OW - 8}" height="${(1.3 / K).toFixed(2)}" rx=".6" ry="${(.6 / K).toFixed(2)}" fill="${C.white}" fill-opacity=".8"/>`;
  }
  const cid = `${u}-gc`;
  const door = hh > 0 ? `<clipPath id="${cid}"><rect x="${OX}" y="${OY}" width="${OW}" height="${hh}"/></clipPath>
<g clip-path="url(#${cid})"><rect x="${OX}" y="${OY}" width="${OW}" height="${OH}" fill="${C.deviceEdge}"/><g transform="scale(1 ${K.toFixed(4)})"><g class="${moving ? 'sd-anim-roll' + (opening ? ' sd-rev' : '') : ''}">${pan}</g></g></g>
<rect class="sd-body" x="${OX + .5}" y="${(OY + hh - 3.2).toFixed(1)}" width="${OW - 1}" height="4.2" rx="1" fill="url(#${u}-hd)" stroke="${C.deviceStroke}" stroke-opacity=".5" stroke-width=".7"/>` : '';
  /* Auto in der Garage (nur sichtbar, wo das Tor offen ist) */
  const by = OY + OH;
  const car = `<path d="M38 ${by - 4} V${by - 9} Q38 ${by - 13} 43 ${by - 14} L47 ${by - 21} Q48.5 ${by - 24} 52 ${by - 24} H68 Q71.5 ${by - 24} 73 ${by - 21} L77 ${by - 14} Q82 ${by - 13} 82 ${by - 9} V${by - 4} Z" fill="${C.muted}" fill-opacity=".55"/>
<path d="M49.5 ${by - 15} L52 ${by - 20.5} H68 L70.5 ${by - 15} Z" fill="${C.screen}" fill-opacity=".55"/>
<rect x="40.5" y="${by - 11}" width="6" height="3" rx="1.5" fill="${C.yellow}" fill-opacity=".8"/><rect x="73.5" y="${by - 11}" width="6" height="3" rx="1.5" fill="${C.yellow}" fill-opacity=".8"/>`;
  const arrow = moving ? `<path class="sd-anim-blink" d="${opening ? 'M60 35 l4 5 h-8 z' : 'M60 40 l4 -5 h-8 z'}" fill="${C.active}" stroke="${C.active}" stroke-width="2" stroke-linejoin="round"/>` : '';
  const led = unav ? C.alert : act ? C.active : C.ok;
  return `<defs>${lin(`${u}-sd`, [[0, C.white], [.35, C.deviceShade], [1, C.deviceEdge]], .8, 1)}
${lin(`${u}-fr`, [[0, C.white], [.25, C.deviceBody], [1, C.deviceShade]], .9, 1)}
${lin(`${u}-in`, [[0, C.screen], [1, C.windowNight]], 0, 1)}
${lin(`${u}-pn`, [[0, C.white], [.5, C.lamella], [1, C.deviceShade]], 0, 1)}
${lin(`${u}-hd`, [[0, C.white], [1, C.deviceEdge]], 0, 1)}
${lin(`${u}-rf`, [[0, C.lineSoft], [.5, C.muted], [1, C.muted]], 1, .4)}
${lin(`${u}-ri`, [[0, C.deviceEdge], [1, C.white]])}
<path id="${u}-hs" d="${HOUSE}"/>
${rad(`${u}-cs`, [[0, C.screen, .55], [.6, C.screen, .3], [1, C.screen, 0]])}</defs>
${moving ? softHalo(C.active, u, 64, 56) : ''}
<ellipse cx="62" cy="107" rx="48" ry="5" fill="url(#${u}-cs)"/>
${back(2.4)}${back(0)}
<use class="sd-body" href="#${u}-hs" fill="url(#${u}-fr)" stroke="${C.deviceStroke}" stroke-opacity=".45" stroke-width="1" stroke-linejoin="round"/>
<path d="M18 103 V49 L60 18.5 L80 33" fill="none" stroke="${C.white}" stroke-opacity=".8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M24 104.2 H102.2 V49.5" fill="none" stroke="${C.screen}" stroke-opacity=".25" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M11 52.5 L60 17 L109 52.5" fill="none" stroke="${C.deviceStroke}" stroke-opacity=".55" stroke-width="7" stroke-linejoin="miter" stroke-linecap="round"/>
<path d="M11 52.5 L60 17 L109 52.5" fill="none" stroke="url(#${u}-rf)" stroke-width="5" stroke-linejoin="miter" stroke-linecap="round"/>
<path d="M12.5 50.6 L60 16.2 L72 24.9" fill="none" stroke="${C.white}" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round"/>
<path d="M${OX - 4} ${OY + OH} V${OY - 2.5} Q${OX - 4} ${OY - 4} ${OX - 2.5} ${OY - 4} H${OX + OW + 2.5} Q${OX + OW + 4} ${OY - 4} ${OX + OW + 4} ${OY - 2.5} V${OY + OH}" fill="url(#${u}-ri)" stroke="${C.deviceStroke}" stroke-opacity=".35" stroke-width=".8"/>
<rect x="${OX}" y="${OY}" width="${OW}" height="${OH}" rx="1" fill="url(#${u}-in)"/>
${hh < OH ? car : ''}
${door}
<path d="M${OX + 1} ${OY + 1} H${OX + OW - 1}" stroke="${C.screen}" stroke-opacity=".35" stroke-width="2"/>
${arrow}
<circle cx="60" cy="28" r="4.8" fill="${C.deviceShade}"/>
<circle class="sd-led" cx="60" cy="28" r="2.6" fill="${led}"/>`;
}
