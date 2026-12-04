import { C } from '../themes/index.js';
import { num, lin, rad, line, softHalo, box3d } from '../util.js';

/* Wallbox (U18, Stil „Soft 3D++, rund“) – entity: switch/sensor der Wallbox; optional power: Ladeleistung (W, bei Einheit kW umgerechnet),
   plugged: Stecker-Sensor (on = verbunden), battery: Akkustand des Autos in %.
   lädt: Zustand on/charging oder Leistung > 50 W; verbunden: plugged an (oder Zustand connected/plugged); sonst bereit.
   Bild: kastenförmiges weißes Wandgerät (Eckradius ca. 13 %, ebene Ober- und Seitenfläche), rundes Glas-Display mit LED-Ring und Blitz, weich gebogenes Kabel.
   lädt: Ring grün, Blitz füllt sich (sd-anim-charge), Fluss im Kabel (sd-anim-flow); verbunden: Stecker steckt in der Auto-Buchse;
   bereit: Stecker hängt in der Halterung rechts am Gerät. */
export const STATES = ['charging', 'connected', 'idle', 'unavailable'];
export const ENTITY_KEYS = ['plugged', 'battery']; /* power: wird schon als Basisschlüssel beobachtet */

const watts = (s) => {
  const n = parseFloat(s?.state);
  if (isNaN(n)) return null;
  return s.attributes?.unit_of_measurement === 'kW' ? n * 1000 : n;
};

export function render(h, c, uid = 'cg') {
  const s = h.states[c.entity];
  const raw = s?.state;
  const unav = !s || raw === 'unavailable' || raw === 'unknown';
  const w = c.power ? watts(h.states[c.power]) : null;
  const plugged = c.plugged && h.states[c.plugged]?.state === 'on';
  const state = unav ? 'unavailable' : raw === 'on' || raw === 'charging' || (w !== null && w > 50) ? 'charging'
    : plugged || raw === 'connected' || raw === 'plugged' ? 'connected' : 'idle';
  let label = unav ? 'nicht erreichbar' : ({ charging: 'lädt', connected: 'verbunden', idle: 'bereit' })[state];
  if (state === 'charging') {
    if (w !== null) label += ` · ${num(w / 1000, 1)} kW`;
    const b = c.battery ? num(h.states[c.battery]?.state) : null;
    if (b !== null) label += ` · ${b} %`;
  }
  const chg = state === 'charging';
  const conn = chg || state === 'connected';
  const u = `${uid}-cg`;
  const ring = chg ? C.ok : conn ? C.primaryLight : C.muted;
  const dot = unav ? C.alert : chg ? C.ok : conn ? C.primaryLight : C.muted;
  const defs = `<defs>${lin(`${u}-b`, [[0, C.deviceEdge], [1, C.white]], .4, 1)}`
    + rad(`${u}-s`, [[0, C.panel], [.65, C.screen2], [1, C.screen]], .4, .32, .75)
    + rad(`${u}-g`, [[.55, ring, .5], [1, ring, 0]]) + `</defs>`;
  /* Rundes Display: heller Rahmen, Glas, LED-Ring, Blitz, Glanzbogen */
  const cx = 53, cy = 47, k = 1.3;
  const P = (x, y) => `${+(cx + x * k).toFixed(1)} ${+(cy + y * k).toFixed(1)}`;
  const bolt = `M${P(1.6, -7.5)} L${P(-4.4, 1.2)} H${+(cx - .2 * k).toFixed(1)} L${P(-1.8, 7.5)} L${P(4.4, -1.2)} H${+(cx + .2 * k).toFixed(1)} Z`;
  const disp = (conn ? `<circle cx="${cx}" cy="${cy}" r="23" fill="url(#${u}-g)"/>` : '')
    + `<circle cx="${cx}" cy="${cy}" r="16.5" fill="url(#${u}-b)" stroke="${C.deviceStroke}" stroke-opacity=".3" stroke-width="1"/>`
    + `<circle cx="${cx}" cy="${cy}" r="13.8" fill="url(#${u}-s)"/>`
    + `<circle cx="${cx}" cy="${cy}" r="11.2" fill="none" stroke="${ring}" stroke-width="${conn ? 2.6 : 1.8}" stroke-opacity="${conn ? 1 : .7}"/>`
    + `<path d="${bolt}" fill="${conn && !chg ? C.primaryLight : C.muted}" fill-opacity="${chg ? .45 : conn ? .9 : .8}"/>`
    + (chg ? `<path class="sd-anim-charge" d="${bolt}" fill="${C.active}"/>` : '')
    + line(`M${cx - 10.5} ${cy - 3.5} A12 12 0 0 1 ${cx - 3.5} ${cy - 11}`, C.white, .6, 1.4);
  /* Status-LED oben als kleine Pille */
  const led = `<rect x="${cx - 6}" y="21" width="12" height="4" rx="2" fill="${C.screen}" fill-opacity=".85"/>`
    + `<rect x="${cx - 4.5}" y="22" width="9" height="2" rx="1" fill="${dot}"${unav ? ` class="sd-anim-blink"` : ''}/>`;
  /* Kabel: Tülle unten, weiche Kurve, Fluss beim Laden */
  const cab = conn ? 'M53 82 C53 100 66 104 86 104' : 'M53 82 C53 106 95 107 95 88';
  const cable = `<rect x="47" y="76" width="12" height="7.5" rx="2.2" fill="${C.deviceShade}" stroke="${C.deviceStroke}" stroke-opacity=".5" stroke-width="1"/>`
    + line(cab, C.muted, .85, 7.5) + line(cab, C.screen2, 1, 5)
    + line(cab, C.white, .35, 1.2, ' transform="translate(-1 -1.2)"')
    + (chg ? line(cab, C.ok, 1, 2.2, ' class="sd-anim-flow" stroke-dasharray="2 10"') : '');
  /* Stecker: steckt in der Auto-Buchse (verbunden/lädt) oder hängt in der Halterung (bereit) */
  const plugG = (x, y, pw, ph, vert) => `<rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="3" fill="url(#${u}-fr)" stroke="${C.deviceStroke}" stroke-opacity=".65" stroke-width="1.3"/>`
    + (vert ? line(`M${x + 2.2} ${y + ph - 4} V${y + 4}`, C.white, .8, 1.3) : line(`M${x + 4} ${y + 2.2} H${x + pw - 4}`, C.white, .8, 1.3));
  const plug = conn
    ? `<circle cx="106" cy="104" r="8" fill="${C.panel}" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.3"/>`
      + `<circle cx="106" cy="104" r="5.4" fill="${C.screen}"/>`
      + plugG(84, 98, 18, 12, false)
      + `<circle cx="106" cy="104" r="8" fill="none" stroke="${chg ? C.ok : C.primaryLight}" stroke-opacity=".9" stroke-width="1.4"/>`
    : `<rect x="86" y="57" width="18" height="9" rx="2.5" fill="${C.deviceShade}" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.3"/>`
      + plugG(89, 62, 12, 26, true);
  const svg = `${defs}${chg ? softHalo(C.ok, u, 56) : ''}
${box3d(u, 30, 16, 46, 62, 6, 6, -6, { side: .65, front: .4, inset: 5, rim: .75, shade: C.deviceStroke, shadeOp: .3, up: null, edge: false, frStop: .25, frX1: .1, spec: .7 })}${disp}${led}${cable}${plug}`;
  return { svg, state, dim: state === 'idle' || unav, act: chg, label };
}
