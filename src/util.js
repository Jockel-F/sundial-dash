import { C } from './themes/index.js';

export const OFF = ['off', 'unavailable', 'unknown', 'standby'];
export const num = (v, dec = 0) => { const n = parseFloat(v); return isNaN(n) ? null : n.toFixed(dec).replace('.', ','); };
/* Animationsverzögerung, skaliert mit --sd-anim-speed */
export const dly = (s) => `animation-delay:calc(${s}s * var(--_anim-speed))`;
/* Animationsdauer in Sekunden, skaliert mit --sd-anim-speed (z. B. Ventilator-Drehzahl) */
export const dur = (s) => `animation-duration:calc(${s}s * var(--_anim-speed))`;
export const check = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="11" fill="${C.ok}"/><path d="M${cx - 5} ${cy} l3.5 3.5 l7 -7" stroke="${C.screen}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
export const halo = (c, cy = 64, r = 54) => `<circle class="sd-halo sd-anim-halo" cx="60" cy="${cy}" r="${r}" fill="${c}"/>`;
export const heat = (y, delays = [0, .6, 1.2], xs = [46, 60, 74]) => xs.map((x, i) => `<path class="sd-anim-rise" style="${dly(delays[i])}" d="M${x} ${y} q-4 -4 0 -8 q4 -4 0 -8" stroke="${i == 1 ? C.accent : C.active}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`).join('');

/* ---- Bausteine der M4-Icons (Stil „Soft 3D++“, docs/ICON-STYLE.md). Bestandsicons nutzen sie nicht. ---- */
const f2 = (n) => +n.toFixed(2);
/* Verlaufsstopps aus [[offset, farbe, deckkraft = 1], …] */
export const stops = (s) => s.map(([o, c, a = 1]) => `<stop offset="${o}" style="stop-color:${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`).join('');
/* Linearer Verlauf von (x1,y1) nach (x2,y2) in Objektkoordinaten, Standard diagonal oben links -> unten rechts */
export const lin = (id, s, x2 = 1, y2 = 1, x1 = 0, y1 = 0) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`;
export const rad = (id, s, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(s)}</radialGradient>`;
/* Offene Linie mit runden Enden (Licht-/Schattenkanten, Kabel); extra: weitere Attribute mit führendem Leerzeichen */
export const line = (d, col, op, w, extra = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;

/* Weicher Lichthof: Radialverlauf Farbe (Mitte) -> transparent, pulsiert wie halo() (sd-halo sd-anim-halo: Theme-Token, Reduced-Motion).
   k skaliert die Stärke (Lampen: mit der Helligkeit), id `${uid}-halo`. */
export const softHalo = (c, uid, cy = 64, r = 54, k = 1, cx = 60) => `<defs>${rad(`${uid}-halo`, [[0, c, f2(.9 * k)], [.55, c, f2(.4 * k)], [1, c, 0]])}</defs>`
  + `<circle class="sd-halo sd-anim-halo" cx="${cx}" cy="${cy}" r="${r}" fill="url(#${uid}-halo)"/>`;

/* Gerätekörper mit Tiefe (dx, dy) nach rechts oben, Maßstab Kühlschrank (src/icons/plug/fridge.js):
   Seitenfläche aus versetzten Rechtecken, ebene Oberseite (Kante durch den 45°-Punkt der Ecke oben rechts), Front mit Glanzstreifen,
   Licht- und Schattenkante. Bringt seine Verläufe mit: ${u}-sd (Seite), -tp (oben), -fr (Front, auch für Anbauteile nutzbar), -sp (Glanz), Clip -hl.
   o: side/front Deckkraft der Konturen, strip Breite des Glanzstreifens (Anteil von w), inset Abstand oben/unten, rim Deckkraft Lichtkante,
   shade/shadeOp Schattenkante, up Überstand der Schattenkante über r (null = endet bei r), edge Lichtkante oben links,
   frStop/frX1 Front-Verlauf, spec Deckkraft des Glanzstreifens. */
export function box3d(u, x, y, w, h, r, dx, dy, o = {}) {
  const { side = .6, front = .45, strip = .18, inset = 4, rim = .8, shade = C.screen, shadeOp = .25, up = 2, edge = true, frStop = .22, frX1 = 0, spec = .6 } = o;
  const steps = [1, .75, .5, .25];
  const rr = (k, a) => `<rect x="${x + dx * k}" y="${y + dy * k}" width="${w}" height="${h}" rx="${r}" ${a}/>`;
  const k = r * .29, ax = x + w - k, ay = y + k;
  return `<defs>${lin(`${u}-sd`, [[0, C.deviceShade], [1, C.deviceEdge]], .6, 1)}${lin(`${u}-tp`, [[0, C.white], [1, C.deviceBody]])}`
    + `${lin(`${u}-fr`, [[0, C.white], [frStop, C.deviceBody], [1, C.deviceShade]], .9, 1, frX1)}${lin(`${u}-sp`, [[0, C.white, spec], [1, C.white, 0]], 1, 0)}`
    + `<clipPath id="${u}-hl">${steps.map((s) => rr(s, '')).join('')}</clipPath></defs>`
    + steps.map((s) => rr(s, `fill="none" stroke="${C.deviceStroke}" stroke-opacity="${side}" stroke-width="2.4"`)).join('')
    + `<g clip-path="url(#${u}-hl)"><rect x="${x}" y="${y + dy}" width="${w + dx}" height="${h - dy}" fill="url(#${u}-sd)"/>`
    + `<path d="M${ax - 2 * dx} ${ay - 2 * dy} L${ax + 2 * dx} ${ay + 2 * dy} L${x - 10} ${y - 30} L${x - 10} ${ay - 2 * dy} Z" fill="url(#${u}-tp)"/></g>`
    + line(`M${ax + .6} ${ay - .4} L${ax + dx - .4} ${ay + dy + .4}`, C.white, .6, 1)
    + (edge ? line(`M${x + r} ${y - .2} L${x + r + dx} ${y + dy - .2}`, C.white, .45, .9) : '')
    + `<rect class="sd-body" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${u}-fr)" stroke="${C.deviceStroke}" stroke-opacity="${front}" stroke-width="1"/>`
    + `<rect x="${x + 3}" y="${y + inset}" width="${Math.round(w * strip)}" height="${h - 2 * inset}" rx="${r * .6}" fill="url(#${u}-sp)"/>`
    + line(`M${x + 1.8} ${y + h - r} V${y + r} Q${x + 1.8} ${y + 1.8} ${x + r} ${y + 1.8} H${x + w - r}`, C.white, rim, 2)
    + line(`M${x + r} ${y + h - 1.6} H${x + w - r} Q${x + w - 1.6} ${y + h - 1.6} ${x + w - 1.6} ${y + h - r}${up === null ? '' : ` V${y + r + up}`}`, shade, shadeOp, 2);
}

/* Weicherer Gerätekörper aus sechs gestaffelten, gefüllten Rechtecken (Backofen, Kaffeemaschine). Verläufe ${u}-sd, -fr inklusive. */
export function stack3d(u, x, y, w, h, r, dx, dy) {
  const back = (sw) => [1, .83, .66, .5, .33, .17].map((k) => `<rect x="${x + dx * k}" y="${y + dy * k}" width="${w}" height="${h}" rx="${r}" fill="url(#${u}-sd)"${sw ? ` stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="${sw}"` : ''}/>`).join('');
  return `<defs>${lin(`${u}-sd`, [[0, C.white], [.35, C.deviceShade], [1, C.deviceEdge]], .8, 1)}${lin(`${u}-fr`, [[0, C.white], [.25, C.deviceBody], [1, C.deviceShade]], .9, 1)}</defs>`
    + back(2.4) + back(0)
    + `<rect class="sd-body" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${u}-fr)" stroke="${C.deviceStroke}" stroke-opacity=".45" stroke-width="1"/>`
    + line(`M${x + 2} ${y + h - r} V${y + r} Q${x + 2} ${y + 2} ${x + r} ${y + 2} H${x + w - r}`, C.white, .8, 2)
    + line(`M${x + r} ${y + h - 1.8} H${x + w - r} Q${x + w - 1.8} ${y + h - 1.8} ${x + w - 1.8} ${y + h - r} V${y + r}`, C.screen, .25, 2);
}

/* Umriss eines flachen Geräts: Front (x,y,w,h,r) und um d nach rechts oben versetzte Rückseite, alle Ecken rund (Beamer, Konsole, Router, Soundbar) */
const S45 = .7071;
export const hull = (x, y, w, h, r, d) => { const q = r - r * S45; return `M${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + q} ${y + q}L${x + d + q} ${y - d + q}A${r} ${r} 0 0 1 ${x + d + r} ${y - d}H${x + d + w - r}A${r} ${r} 0 0 1 ${x + d + w} ${y - d + r}V${y - d + h - r}A${r} ${r} 0 0 1 ${x + d + w - q} ${y - d + h - q}L${x + w - q} ${y + h - q}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}Z`; };
/* Körper dazu: Seitenfläche (Verlauf ${u}-side), Front (${u}-fr), Lichtkante bis rimEnd, Schattenkante (up: rechts hochgezogen) */
export const hullBody = (u, x, y, w, h, r, d, rimEnd = x + w - r, shadeOp = .3, up = false) => `<path class="sd-body" d="${hull(x, y, w, h, r, d)}" fill="url(#${u}-side)"/>
<rect class="sd-body" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${u}-fr)"/>`
  + line(`M${x + 1.6} ${y + h - r} V${y + r} Q${x + 1.6} ${y + 1.6} ${x + r} ${y + 1.6} H${rimEnd}`, C.white, .8, 1.8)
  + line(`M${x + r} ${y + h - 1.2} H${x + w - r} Q${x + w - 1.2} ${y + h - 1.2} ${x + w - 1.2} ${y + h - r}${up ? ` V${y + r}` : ''}`, C.screen, shadeOp, 1.6);
/* dünne Außenkontur darüber */
export const hullLine = (x, y, w, h, r, d) => `<path class="sd-stroke-thin" d="${hull(x, y, w, h, r, d)}" fill="none" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-linejoin="round"/>`;
