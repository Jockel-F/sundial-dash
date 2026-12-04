import { C } from '../themes/index.js';
import { num, lin, rad, line, softHalo, box3d } from '../util.js';

/* Drucker (U14, Stil „Soft 3D++, rund“) – entity: sensor mit idle|printing|stopped (IPP), optional ink: Tintenstand in %.
   Kastenförmiges weißes Gerät (Eckradius ca. 15 % der kürzeren Seite) mit Tiefe nach rechts oben wie der Kühlschrank, Papiereinzug hinten,
   Ausgabeschlitz mit Ablage vorn, Bedienfeld rechts. Papier, Fächer und Display sind gerade, nur die LEDs sind rund.
   druckt: Blatt kommt heraus (sd-anim-feed), LED leuchtet; gestoppt: Warn-LED C.alert blinkt; Tinte < 20 %: Tropfen-Hinweis oben rechts. */
export const STATES = ['printing', 'idle', 'stopped', 'unavailable'];
export const ENTITY_KEYS = ['ink'];
const LABELS = { printing: 'druckt', idle: 'bereit', stopped: 'gestoppt!' };

export function render(h, c, uid = 'pr') {
  const s = h.states[c.entity];
  const raw = s?.state;
  const unav = !s || raw === 'unavailable' || raw === 'unknown';
  const state = unav ? 'unavailable' : raw === 'printing' || raw === 'stopped' ? raw : 'idle';
  const act = state === 'printing' || state === 'stopped';
  let label = unav ? 'nicht erreichbar' : LABELS[state];
  const ink = c.ink ? parseFloat(h.states[c.ink]?.state) : NaN;
  const low = !unav && !isNaN(ink) && ink < 20;
  if (low) label += ` · Tinte ${num(ink)} %`;
  const u = `${uid}-pr`;
  const pr = state === 'printing';
  const led = unav || state === 'stopped' ? C.alert : pr ? C.active : C.ok;
  const defs = `<defs>${lin(`${u}-s`, [[0, C.screen2], [1, C.screen]], 0, 1)}`
    + rad(`${u}-l`, [[0, C.white], [.45, led], [1, led, .85]], .38, .35, .65)
    + rad(`${u}-g`, [[.3, led, .7], [1, led, 0]])
    + rad(`${u}-c`, [[0, C.screen, .55], [1, C.screen, 0]]) + `</defs>`;
  /* Papiereinzug hinten: gerade Stütze + gerade schräg stehende Blattkante */
  const tray = `<path d="M36 46 L41 25 H79 L84 46 Z" fill="${C.deviceShade}" stroke="${C.deviceStroke}" stroke-opacity=".55" stroke-width="1.4" stroke-linejoin="round"/>`
    + `<path d="M42 46 L46 28 H75 L78 46 Z" fill="${C.white}" stroke="${C.lineSoft}" stroke-width="1" stroke-linejoin="round"/>`
    + line('M51 32 H71 M50 36 H72', C.lineSoft, .9, 1.4);
  /* Ausgabe: Ablage-Fach (gerade Kanten), Schlitz, Blatt */
  const lip = `<rect x="26" y="83" width="58" height="9" rx="1.5" fill="url(#${u}-fr)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.3"/>`
    + line('M30 85.4 H80', C.white, .8, 1.4);
  const slot = `<rect x="28" y="67" width="54" height="6" rx="1" fill="url(#${u}-s)"/>` + line('M31 74.4 H79', C.white, .7, 1.2);
  const sheet = pr ? `<g class="sd-anim-feed"><rect x="34" y="70" width="42" height="22" rx="1" fill="${C.white}" stroke="${C.lineSoft}" stroke-width="1"/>`
    + line('M39 77 H69 M39 81 H65 M39 85 H67', C.primaryLight, .9, 1.6) + `</g>` : '';
  /* Bedienfeld rechts oben auf der Front: gerades Display + runde LED */
  const panel = `<rect x="62" y="53" width="16" height="9" rx="1.2" fill="${C.deviceEdge}" fill-opacity=".7"/>`
    + `<rect x="63.2" y="54.2" width="13.6" height="6.6" rx=".8" fill="url(#${u}-s)"/>`
    + (pr ? line('M66 57.5 H71', C.active, .95, 1.6) : !unav ? line('M66 57.5 H69', C.primaryLight, .8, 1.4) : '')
    + line('M64.5 55.6 H70', C.white, .25, 1)
    + (pr || state === 'stopped' || unav ? `<circle class="${state === 'stopped' ? 'sd-anim-blink' : ''}" cx="85" cy="57.5" r="7.5" fill="url(#${u}-g)"/>` : '')
    + `<circle class="sd-led" cx="85" cy="57.5" r="${state === 'stopped' ? 4.4 : 3.6}" fill="url(#${u}-l)" stroke="${C.deviceStroke}" stroke-opacity=".35" stroke-width=".8"/>`
    + `<circle cx="84" cy="56.4" r="1" fill="${C.white}" fill-opacity=".8"/>`;
  /* Hinweis Tinte knapp: Tropfen-Plakette oben rechts, fast leer */
  const drop = low ? `<g><circle cx="99" cy="25" r="10" fill="${C.screen}" fill-opacity=".85" stroke="${C.accent}" stroke-width="1.6"/>`
    + `<path d="M99 17.5 Q104.5 24 104.5 27 A5.5 5.5 0 0 1 93.5 27 Q93.5 24 99 17.5 Z" fill="none" stroke="${C.accent}" stroke-width="1.6" stroke-linejoin="round"/>`
    + `<path d="M94 28.5 H104 A5.5 5.5 0 0 1 94 28.5 Z" fill="${C.accent}"/></g>` : '';
  const svg = `${defs}${pr ? softHalo(C.active, u, 62) : ''}
<ellipse cx="60" cy="96" rx="42" ry="5" fill="url(#${u}-c)"/>
${tray}${box3d(u, 18, 50, 76, 40, 6, 6, -6, { strip: .16, rim: .75, shade: C.deviceStroke, shadeOp: .3 })}${slot}${lip}${sheet}${panel}${drop}`;
  return { svg, state, dim: state === 'idle' || unav, act, label };
}
