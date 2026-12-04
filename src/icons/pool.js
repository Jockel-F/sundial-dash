import { C } from '../themes/index.js';
import { num, dly, lin, line, softHalo } from '../util.js';

/* Pool – entity: switch der Pumpe, optional temperature: Wassertemperatur.
   Stil „Soft 3D++, gerade“ (R8): Becken als Rechteck mit moderat gerundeten Ecken (keine Wanne), weißer Beckenrand, Leiter aus geraden Rohren mit runden Bögen oben.
   Pumpe an: Wellen und angedeutete Strömung; aus: ruhiges Wasser. Mit Temperatur-Sensor schwimmt ein kleines Thermometer. */
export const STATES = ['on', 'off', 'unavailable'];
export const ENTITY_KEYS = ['temperature'];

/* Wellenlinie ab x, Breite n Bögen à 8 px */
const wave = (x, y, n) => `M${x} ${y}` + ' q4 -3 8 0 q4 3 8 0'.repeat(n);

export function render(h, c, uid = 'sd') {
  const s = h.states[c.entity];
  const raw = s?.state;
  const unav = !s || raw === 'unavailable' || raw === 'unknown';
  const on = raw === 'on';
  const state = unav ? 'unavailable' : on ? 'on' : 'off';
  const t = c.temperature ? num(h.states[c.temperature]?.state, 1) : null;
  const label = unav ? 'nicht erreichbar' : (on ? 'Pumpe an' : 'aus') + (t !== null ? ` · ${t} °C` : '');
  const u = uid;

  const defs = `<defs>${lin(`${u}-rim`, [[0, C.white], [.4, C.deviceBody], [1, C.deviceShade]], .3, 1)}
${lin(`${u}-side`, [[0, C.deviceShade], [1, C.deviceEdge]], 0, 1)}
${lin(`${u}-wat`, [[0, C.cyan], [.45, C.water], [1, C.blue]], .55, 1)}
${lin(`${u}-wall`, [[0, C.blue], [1, C.water, .6]], 0, 1)}
${lin(`${u}-rail`, [[0, C.white], [1, C.deviceShade]], 1, 0)}</defs>`;

  /* Becken: Kontaktschatten, Seitenfläche (Tiefe, nur als Kante unter dem Rand), Beckenrand als Rechteck, Wasser mit Rückwand */
  const basin = `<ellipse cx="60" cy="104" rx="50" ry="5" fill="${C.screen}" fill-opacity=".5"/>
<rect x="10" y="66" width="100" height="38" rx="8" fill="url(#${u}-side)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2"/>
<rect x="10" y="44" width="100" height="56" rx="8" fill="url(#${u}-rim)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2"/>
${line('M12.5 62 V53 Q12.5 46.5 19 46.5 H70', C.white, .8, 1.8)}
<rect x="17" y="51" width="86" height="42" rx="6" fill="url(#${u}-wat)" stroke="${C.deviceStroke}" stroke-opacity=".45" stroke-width="1"/>
<path d="M17 57 Q17 51 23 51 H97 Q103 51 103 57 Q60 60.5 17 57 Z" fill="url(#${u}-wall)" fill-opacity=".8"/>
${line('M23 88.5 H97', C.screen, .25, 1.4)}`;

  /* Glanzlichter auf dem Wasser */
  const gloss = `<path d="M26 67 Q30 62.5 38 62" fill="none" stroke="${C.white}" stroke-opacity=".6" stroke-width="2.2" stroke-linecap="round"/>
<ellipse cx="44" cy="62.6" rx="2" ry="1" fill="${C.white}" fill-opacity=".55"/>
<path d="M70 86 Q80 87 88 84.5" fill="none" stroke="${C.white}" stroke-opacity=".3" stroke-width="1.6" stroke-linecap="round"/>`;

  /* Wasserbewegung: an = Wellen (wave/float) + Strömung (flow), aus = ruhige, schwache Linien */
  const motion = on ? `<g class="sd-anim-float">${line(wave(28, 71, 5), C.waterLight, .9, 2)}</g>
<g class="sd-anim-float" style="${dly(1.2)}">${line(wave(36, 79, 4), C.white, .7, 1.8)}</g>
<path class="sd-anim-wave" style="${dly(.3)}" d="${wave(24, 86, 2)}" fill="none" stroke="${C.waterLight}" stroke-width="1.6" stroke-linecap="round"/>
<path class="sd-anim-wave" style="${dly(.7)}" d="${wave(62, 66, 2)}" fill="none" stroke="${C.waterLight}" stroke-width="1.6" stroke-linecap="round"/>
<circle cx="20.5" cy="74" r="2.4" fill="${C.screen}" fill-opacity=".45"/>
<path class="sd-anim-flow" d="M23 74 C36 72 46 77 58 75 C70 73 78 77 90 76" fill="none" stroke="${C.white}" stroke-opacity=".75" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="4 8"/>
<path class="sd-anim-flow" style="${dly(.4)}" d="M23 76 C34 80 50 85 66 83" fill="none" stroke="${C.cyan}" stroke-opacity=".8" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="3 9"/>`
    : `${line(wave(36, 74, 3), C.waterLight, .35, 1.4)}${line(wave(56, 82, 2), C.waterLight, .25, 1.2)}`;

  /* kleines schwimmendes Thermometer (nur mit Temperatur-Sensor) */
  const thermo = t !== null ? `<g${on ? ` class="sd-anim-float" style="${dly(.6)}"` : ''}>
<ellipse cx="31" cy="84.5" rx="7.5" ry="2.2" fill="${C.screen}" fill-opacity=".3"/>
<ellipse cx="31" cy="84" rx="7" ry="2" fill="none" stroke="${C.white}" stroke-opacity=".5" stroke-width="1"/>
<rect x="27.5" y="63" width="7" height="21" rx="3.5" fill="url(#${u}-rail)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1"/>
<rect x="30" y="67" width="2" height="12" rx="1" fill="${C.accent}"/><circle cx="31" cy="79.5" r="2.4" fill="${C.accent}"/>
${line('M29.2 65.5 V74', C.white, .8, 1)}</g>` : '';

  /* Leiter: zwei gerade weiße Rohre vom Beckenrand ins Wasser, oben je ein runder Bogen (Halbkreis, r 4.5); Sprossen unter Wasser */
  const rail = (x) => `M${x} 49.5 V36 A4.5 4.5 0 0 1 ${x + 9} 36 V70`;
  const ladder = `<g opacity=".5">${line('M85 64 H99 M85 70 H99', C.white, .9, 2.2)}</g>
${line(rail(76) + ' ' + rail(90), C.deviceStroke, .6, 5.4)}
${line(rail(76) + ' ' + rail(90), `url(#${u}-rail)`, 1, 3.4)}
${line('M74.8 48 V36.5 M88.8 48 V36.5', C.white, .9, 1)}
<path d="M83 62 Q86 61 89 62 M97 62 Q100 61 103 62" fill="none" stroke="${C.white}" stroke-opacity=".6" stroke-width="1.2" stroke-linecap="round"/>
<ellipse cx="76" cy="49.5" rx="3.6" ry="1.5" fill="${C.deviceShade}" stroke="${C.deviceStroke}" stroke-opacity=".5" stroke-width=".8"/>
<ellipse cx="90" cy="49.5" rx="3.6" ry="1.5" fill="${C.deviceShade}" stroke="${C.deviceStroke}" stroke-opacity=".5" stroke-width=".8"/>`;

  const svg = `${defs}${on ? softHalo(C.water, u, 72, 52) : ''}${basin}${gloss}${motion}${thermo}${ladder}`;
  return { svg, state, dim: !on, act: on, label };
}
