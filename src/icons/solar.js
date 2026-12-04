import { C } from '../themes/index.js';
import { num, lin, rad, line, softHalo } from '../util.js';

/* Solar (U19, Stil „Soft 3D++, rund“) – entity: Leistungs-Sensor (W, bei Einheit kW umgerechnet), optional energy: Ertrag heute (kWh).
   Erzeugung ab > 5 W; Label ab 1000 W in kW, darunter in W.
   Bild: Paneel in leichter Perspektive (oben nach hinten geneigt) mit gerundetem Rahmen, Zellraster, Glasglanz; Sonne bzw. Mond oben links. */
export const STATES = ['producing', 'idle', 'unavailable'];
export const ENTITY_KEYS = ['energy'];

const f1 = (n) => Math.round(n * 10) / 10;

/* Viereck mit gerundeten Ecken (Radius r entlang der Kanten, Ecke als Q-Kurve) */
const roundQuad = (pts, r) => {
  const n = pts.length; let d = '';
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const to = (q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); return [f1(p[0] + dx / l * r), f1(p[1] + dy / l * r)]; };
    const [s, e] = [to(a), to(b)];
    d += `${i ? 'L' : 'M'}${s[0]} ${s[1]} Q${p[0]} ${p[1]} ${e[0]} ${e[1]} `;
  }
  return d + 'Z';
};

/* Paneel-Ecken: oben nach hinten geneigt */
const TL = [38, 42], TR = [102, 42], BL = [22, 84], BR = [86, 84];
const pt = (u, v) => [f1(TL[0] + u * (TR[0] - TL[0]) + v * (BL[0] - TL[0])), f1(TL[1] + v * (BL[1] - TL[1]))];
const P = (p) => `${p[0]} ${p[1]}`;
const IN = [pt(.035, .07), pt(.965, .07), pt(.965, .925), pt(.035, .925)];

export function render(h, c, uid = 'pv') {
  const s = h.states[c.entity];
  const raw = s?.state;
  const n = parseFloat(raw);
  const unav = !s || raw === 'unavailable' || raw === 'unknown';
  const w = isNaN(n) ? 0 : s.attributes?.unit_of_measurement === 'kW' ? n * 1000 : n;
  const state = unav ? 'unavailable' : w > 5 ? 'producing' : 'idle';
  const on = state === 'producing';
  let label = unav ? 'nicht erreichbar' : on ? (w >= 1000 ? `${num(w / 1000, 1)} kW` : `${num(w)} W`) : 'keine Erzeugung';
  const e = on && c.energy ? num(h.states[c.energy]?.state, 1) : null;
  if (e !== null) label += ` · ${e} kWh heute`;

  const u = `${uid}-pv`;
  const off = (p, dx, dy) => [p[0] + dx, p[1] + dy];
  const defs = `<defs>
${rad(`${u}-cs`, [[0, C.screen, .7], [.6, C.screen, .4], [1, C.screen, 0]])}
${lin(`${u}-lg`, [[0, C.lineSoft], [1, C.muted]], 1, 0)}
${lin(`${u}-sd`, [[0, C.deviceEdge], [1, C.muted]], 0, 1)}
${lin(`${u}-fr`, [[0, C.white], [.5, C.deviceBody], [1, C.deviceEdge]], 1, 1)}
${lin(`${u}-ce`, [[0, C.blue], [.42, C.solar], [1, C.screen2]], .9, 1, .1, 0)}
<clipPath id="${u}-pc"><path d="${roundQuad(IN, 1.5)}"/></clipPath>
${on ? rad(`${u}-sg`, [[0, C.sun, .6], [1, C.sun, 0]]) + rad(`${u}-su`, [[0, C.white], [.45, C.sun], [1, C.active]], .38, .35, .7) : ''}
${!on ? rad(`${u}-mo`, [[0, C.white], [.6, C.moon], [1, C.deviceShade]], .35, .3, .8) : ''}
</defs>`;

  let svg = defs + (on ? softHalo(C.sun, u, 58, 46) : '');
  /* Himmelskörper oben links */
  if (on) {
    const rays = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `M${f1(23 + 13 * Math.cos(a))} ${f1(23 + 13 * Math.sin(a))} L${f1(23 + 17 * Math.cos(a))} ${f1(23 + 17 * Math.sin(a))}`; }).join(' ');
    svg += `<g class="sd-anim-rot" style="transform-origin:23px 23px">${line(rays, C.sun, .95, 2.6)}</g>`;
    svg += `<circle cx="23" cy="23" r="14" fill="url(#${u}-sg)"/><circle cx="23" cy="23" r="9.5" fill="url(#${u}-su)"/>`;
  } else {
    /* Mond (Sichel) mit zwei kleinen Sternen */
    svg += `<path d="M27 11 A12 12 0 1 0 35 30 A9.5 9.5 0 1 1 27 11 Z" fill="url(#${u}-mo)" stroke="${C.deviceStroke}" stroke-opacity=".45" stroke-width="1"/>`;
    svg += `<circle cx="41" cy="14" r="1.4" fill="${C.moon}"/><circle cx="12" cy="36" r="1.1" fill="${C.moon}" fill-opacity=".8"/>`;
  }
  /* Kontaktschatten, Beine mit Querstrebe */
  svg += `<ellipse cx="60" cy="105" rx="38" ry="5" fill="url(#${u}-cs)"/>`;
  svg += `<path d="M42 84 Q40 95 39 105 M80 84 Q82 95 83 105 M41.4 95 H81.6" stroke="url(#${u}-lg)" stroke-width="3.6" stroke-linecap="round" fill="none"/>`;
  svg += `<path d="M42 84 Q40 95 39 105 M80 84 Q82 95 83 105 M41.4 95 H81.6" stroke="${C.deviceStroke}" stroke-opacity=".25" stroke-width="1" stroke-linecap="round" fill="none"/>`;
  /* Rahmentiefe (gerundet, nach unten rechts versetzt) */
  svg += `<path d="${roundQuad([off(TL, 3, 5), off(TR, 3, 5), off(BR, 3, 5), off(BL, 3, 5)], 2)}" fill="url(#${u}-sd)" stroke="${C.deviceStroke}" stroke-opacity=".4" stroke-width="1"/>`;
  svg += `<path d="${roundQuad([off(TL, 1.5, 2.5), off(TR, 1.5, 2.5), off(BR, 1.5, 2.5), off(BL, 1.5, 2.5)], 2)}" fill="${C.deviceEdge}"/>`;
  /* Rahmen (gerade, Radius 2) */
  svg += `<path d="${roundQuad([TL, TR, BR, BL], 2)}" fill="url(#${u}-fr)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2" stroke-linejoin="round"/>`;
  /* Zellfeld und Raster (Radius 1.5) */
  svg += `<path d="${roundQuad(IN, 1.5)}" fill="url(#${u}-ce)"/>`;
  let gl = '';
  for (let i = 1; i < 5; i++) { const x = .035 + i * .93 / 5; gl += `M${P(pt(x, .07))} L${P(pt(x, .925))} `; }
  for (let j = 1; j < 3; j++) { const y = .07 + j * .855 / 3; gl += `M${P(pt(.035, y))} L${P(pt(.965, y))} `; }
  svg += line(gl, C.lineSoft, .35, .9);
  /* Glasglanz (immer), Schimmer bei Erzeugung */
  const band = (a, b) => `M${P(pt(a, .07))} L${P(pt(b, .07))} L${P(pt(b - .16, .925))} L${P(pt(a - .16, .925))} Z`;
  svg += `<g clip-path="url(#${u}-pc)"><path d="${band(.12, .34)}" fill="${C.white}" fill-opacity=".16"/><path d="${band(.42, .49)}" fill="${C.white}" fill-opacity=".09"/>`;
  if (on) svg += `<path class="sd-anim-glow" d="${band(.58, .84)}" fill="${C.white}" fill-opacity=".75"/>`;
  svg += '</g>';
  /* Lichtkante oben/links, Schattenkante unten */
  svg += line(`M${BL[0] + 3} ${BL[1] - 4} L${TL[0] - 1} ${TL[1] + 5} Q${TL[0] + .8} ${TL[1] + 1.2} ${TL[0] + 5} ${TL[1] + 1.2} H${TR[0] - 7}`, C.white, .8, 1.6);
  svg += line(`M${BL[0] + 7} ${BL[1] - 1.3} H${BR[0] - 6}`, C.screen, .25, 1.3);
  if (on) svg += `<path class="sd-anim-twinkle" d="M46 49 l1.3 3.2 3.2 1.3 -3.2 1.3 -1.3 3.2 -1.3 -3.2 -3.2 -1.3 3.2 -1.3 Z" fill="${C.white}" fill-opacity=".95"/>`;
  return { svg, state, dim: !on, act: on, label };
}
