import { C } from '../themes/index.js';
import { num, dly, lin, rad, line, softHalo } from '../util.js';

/* Mähroboter (U17, Stil „Soft 3D++, rund“) – entity: lawn_mower.*, optional battery: Akku-Sensor (sonst Attribut battery_level).
   Weißer, kuppelförmiger Mäher auf einer weichen Rasenscheibe; Station rechts (Säule mit Lade-LED, Bodenplatte). */
export const STATES = ['mowing', 'docked', 'paused', 'returning', 'error', 'unavailable'];
export const KEY_ATTRS = ['battery_level'];
export const ENTITY_KEYS = ['battery'];
const LABELS = { mowing: 'mäht', docked: 'in der Station', paused: 'pausiert', returning: 'fährt zurück', error: 'Fehler' };
const ACTIVE = ['mowing', 'returning', 'error'];


/* Rasenscheibe: Erdrand, gestreifte Oberfläche, Lichtkante */
const lawn = (u) => `<ellipse cx="60" cy="100" rx="50" ry="11" fill="${C.treeShade}"/>
<path d="M10 96 V100 A50 11 0 0 0 110 100 V96 Z" fill="url(#${u}-soil)"/>
<ellipse cx="60" cy="96" rx="50" ry="11" fill="url(#${u}-grass)"/>
<g clip-path="url(#${u}-lc)"><path d="M18 84 H32 L24 108 H10 Z M50 84 H64 L56 108 H42 Z M82 84 H96 L88 108 H74 Z" fill="${C.white}" fill-opacity=".12"/></g>
${line('M13 93 C24 87 42 85 60 85 C72 85 82 86 90 87.5', C.white, .45, 1.4)}
${line('M22 103.5 C36 106.6 84 106.6 98 103.5', C.screen, .25, 1.4)}`;

/* Ladestation: Bodenplatte und kastenförmige Säule mit Seitenfläche (moderater Radius 3), Lade-LED */
const station = (u, led, glow, blink) => `<rect x="30" y="90" width="80" height="8" rx="2" fill="url(#${u}-plate)" stroke="${C.deviceStroke}" stroke-opacity=".5" stroke-width="1"/>
<rect x="93" y="47" width="17" height="46" rx="3" fill="url(#${u}-pside)"/>
<rect x="90" y="45" width="17" height="46" rx="3" fill="url(#${u}-post)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2"/>
${line('M92.3 84 V50 Q92.3 47.3 95 47.3 H98.5', C.white, .75, 1.8)}
<rect x="95" y="62" width="7" height="16" rx="2" fill="${C.deviceShade}" stroke="${C.deviceStroke}" stroke-opacity=".3" stroke-width=".8"/>
${glow ? `<circle cx="98.5" cy="55" r="6.5" fill="url(#${u}-sl)"${blink ? ' class="sd-anim-wave"' : ''}/>` : ''}
<circle cx="98.5" cy="55" r="2.4" fill="${led}" stroke="${C.screen}" stroke-opacity=".25" stroke-width=".6"/>`;

/* Mäher (Front rechts): Schatten, Räder, Kuppel, Schürze, Deckel, Stopptaster, Visier, Status-LED */
const mower = (u, led, glow, pause) => {
  const wheel = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${u}-wh)"/><circle cx="${cx}" cy="${cy}" r="${r * .42}" fill="url(#${u}-hub)"/>`;
  return `<ellipse cx="60" cy="93" rx="40" ry="5" fill="url(#${u}-cs)"/>
<circle cx="47" cy="84" r="7" fill="${C.screen}" fill-opacity=".85"/><circle cx="87" cy="85" r="5" fill="${C.screen}" fill-opacity=".85"/>
${wheel(40, 86, 9)}${wheel(83, 88, 6)}
<path d="M23 80 C23 63 38 54 58 54 C80 54 97 63 97 79 C97 84.5 94 87 89 87 H31 C26 87 23 84.5 23 80 Z" fill="url(#${u}-sh)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2"/>
<path d="M23.5 77.5 H96.6 V79.5 C96.6 84.5 94 86.6 89 86.6 H31 C26 86.6 23.4 84.5 23.4 80 Z" fill="url(#${u}-sk)"/>
${line('M26 75 C27 63 39 56.6 57 56.6 C67 56.6 75 58 81 60.6', C.white, .8, 2)}
${line('M32 84.4 H88', C.screen, .3, 1.5)}
<ellipse cx="57" cy="61.2" rx="20" ry="5.6" fill="${C.deviceEdge}"/>
<ellipse cx="57" cy="59.6" rx="20" ry="5.6" fill="url(#${u}-ld)" stroke="${C.deviceStroke}" stroke-opacity=".35" stroke-width=".8"/>
<circle cx="51" cy="59.4" r="3.6" fill="url(#${u}-bt)" stroke="${C.screen}" stroke-opacity=".3" stroke-width=".7"/>
<path d="M78 63 C84 64 88 66.5 90.5 70 C91 71 90 71.8 88.6 71.4 C85 67.8 81 66.6 77 66.2 C75.6 65.4 76.4 62.8 78 63 Z" fill="${C.screen}"/>
${line('M79 64.2 Q84 65.4 87.2 68', C.white, .4, .9)}
${glow ? `<circle cx="66" cy="59.6" r="5" fill="url(#${u}-ml)"/>` : ''}<circle cx="66" cy="59.6" r="2" fill="${led}"/>
${pause ? `<rect x="35" y="63.5" width="3.4" height="9" rx="1.7" fill="${C.deviceStroke}" fill-opacity=".85"/><rect x="41" y="63.5" width="3.4" height="9" rx="1.7" fill="${C.deviceStroke}" fill-opacity=".85"/>` : ''}`;
};

export function render(h, c, uid = 'mw') {
  const s = h.states[c.entity];
  const raw = s?.state;
  const state = s && LABELS[raw] ? raw : 'unavailable';
  const unav = state === 'unavailable';
  let label = unav ? 'nicht erreichbar' : LABELS[state];
  const b = unav ? null : num(c.battery ? h.states[c.battery]?.state : s.attributes?.battery_level);
  if (b !== null) label += ` · ${b} %`;
  const u = `${uid}-mw`;
  const mowing = state === 'mowing', err = state === 'error', docked = state === 'docked', back = state === 'returning';
  /* Status-LED am Mäher: grün beim Mähen, Bernstein bei Rückfahrt/Pause, rot bei Fehler/offline, grau in der Station */
  const led = err || unav ? C.alert : mowing ? C.ok : back || state === 'paused' ? C.active : C.muted;
  const lc = err ? C.alert : mowing ? C.ok : C.active;
  const charging = docked && parseFloat(b?.replace(',', '.')) < 100;
  const sc = charging ? C.active : C.ok;
  const defs = `<defs>
${lin(`${u}-grass`, [[0, C.leaf], [.45, C.grass], [1, C.tree]], .35, 1)}
${lin(`${u}-soil`, [[0, C.trunk], [1, C.coffee]], 0, 1)}
<clipPath id="${u}-lc"><ellipse cx="60" cy="96" rx="50" ry="11"/></clipPath>
${rad(`${u}-cs`, [[0, C.screen, .7], [.6, C.screen, .4], [1, C.screen, 0]])}
${rad(`${u}-wh`, [[0, C.panel], [.7, C.screen2], [1, C.screen]], .4, .35, .7)}
${lin(`${u}-hub`, [[0, C.white], [1, C.muted]], 1, 1)}
${rad(`${u}-sh`, [[0, C.white], [.3, C.deviceBody], [.8, C.deviceShade], [1, C.deviceEdge]], .35, .15, .95)}
${lin(`${u}-sk`, [[0, C.deviceEdge], [1, C.muted]], 0, 1)}
${lin(`${u}-ld`, [[0, C.white], [1, C.deviceShade]], 1, 1)}
${rad(`${u}-bt`, [[0, C.white, .9], [.4, C.alert], [1, C.alert]], .35, .3, .7)}
${mowing || err || back ? rad(`${u}-ml`, [[0, lc, .7], [1, lc, 0]]) : ''}
${docked || back ? `${lin(`${u}-plate`, [[0, C.deviceBody], [1, C.deviceEdge]], 0, 1)}
${lin(`${u}-post`, [[0, C.white], [.35, C.deviceBody], [1, C.deviceShade]], .9, 1, .1, 0)}
${lin(`${u}-pside`, [[0, C.deviceShade], [1, C.deviceEdge]], 0, 1)}
${rad(`${u}-sl`, [[0, sc, .8], [1, sc, 0]])}` : ''}
</defs>`;

  let svg = defs + (mowing || err || back ? softHalo(mowing ? C.grass : err ? C.alert : C.active, u, 74, 46) : '') + lawn(u);
  if (mowing) {
    /* ungeschnittene Halme vorn rechts, gemähte Streifen links */
    const tuft = (x, y, k = 1) => `M${x} ${y} q-1.4 -${5 * k} -4 -${9 * k} M${x + 1.5} ${y} q.4 -${6 * k} 2.4 -${10 * k} M${x + 3} ${y + .5} q1.4 -${4 * k} 4.4 -${7 * k}`;
    svg += line(tuft(96, 99) + tuft(102, 95, .8) + tuft(88, 103, .7), C.tree, .9, 2.4);
    svg += line(tuft(96, 99) + tuft(102, 95, .8) + tuft(88, 103, .7), C.leaf, 1, 1.4);
    svg += line('M17 98 q.2 -2.4 1.2 -4.4 M22 101 q-.4 -2 -.2 -4', C.leaf, .7, 1.4);
  }
  if (docked || back) svg += station(u, docked ? sc : C.muted, docked, charging);
  const body = mower(u, led, mowing || err || back, state === 'paused');
  if (mowing) {
    /* Grasschnitt fliegt hinten aus (im Patrouillen-Takt mit) */
    const clips = [['M15 77 l3 -2.2', C.leaf, -.4], ['M12 83 l3.6 -.6', C.grass, -1.2], ['M17 71 l2.4 -2.8', C.leaf, -2]]
      .map(([d, col, t]) => `<path class="sd-anim-twinkle" style="${dly(t)}" d="${d}" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/>`).join('');
    svg += `<g class="sd-anim-patrol">${body}${clips}</g>`;
  } else if (docked) svg += `<g transform="translate(-4 5) scale(.92)">${body}</g>`;
  else if (back) {
    /* Richtungspfeil zur Station */
    svg += `<g transform="translate(-9 6) scale(.9)">${body}</g>`;
    svg += `<g class="sd-anim-float">${line('M56 38 C66 28 80 28 88 36', C.active, .95, 3.2)}${line('M81.4 35.6 L88.6 36.8 L89 29.6', C.active, .95, 3.2)}</g>`;
  } else if (err) {
    svg += `<g class="sd-anim-shake">${body}</g>`;
    svg += `<circle cx="66" cy="59.6" r="9" fill="url(#${u}-ml)" class="sd-anim-wave"/>`;
    svg += `<circle cx="92" cy="40" r="9" fill="${C.alert}" stroke="${C.white}" stroke-opacity=".7" stroke-width="1.4"/>${line('M92 35 V41', C.white, 1, 2.6)}<circle cx="92" cy="45" r="1.5" fill="${C.white}"/>`;
  } else svg += body;
  return { svg, state, dim: unav, act: ACTIVE.includes(state), label };
}
