import { C } from '../../themes/index.js';
import { heat, dly, lin, rad, softHalo, stack3d } from '../../util.js';

/* Kaffeemaschine (U12, R5): weißer Kasten (Eckradius ca. 13 % der kurzen Seite, Soft 3D) mit dunkler Nische, Auslauf und runder Tasse.
   run (brüht): Kaffee tropft in die Tasse, Dampf steigt auf (heat()). */
export const NAME = 'Kaffeemaschine';



export function shape(ctx) {
  const { on, run, unav, uid } = ctx;
  const u = uid;
  const [x, y, w, h, r] = [28, 18, 62, 86, 8];
  const [dx, dy] = [6, -5];
  /* Nische */
  const [nx, ny, nw, nh] = [39, 46, 40, 48];
  const led = unav ? C.alert : on ? C.ok : C.muted;
  /* Tasse */
  const cy = 76;
  const cup = `<path d="M50 ${cy} H70 V${cy + 9} Q70 ${cy + 15} 63 ${cy + 15} H57 Q50 ${cy + 15} 50 ${cy + 9} Z" fill="url(#${u}-cu)" stroke="${C.deviceStroke}" stroke-opacity=".5" stroke-width="1"/>
<path d="M70 ${cy + 3} Q76 ${cy + 3} 75.5 ${cy + 7.5} Q75 ${cy + 11} 69 ${cy + 11}" fill="none" stroke="${C.deviceShade}" stroke-width="2.6" stroke-linecap="round"/>
<ellipse cx="60" cy="${cy + .6}" rx="9.6" ry="2.2" fill="${C.coffee}"/>
<path d="M52.6 ${cy + 4} V${cy + 9}" stroke="${C.white}" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round"/>`;
  const drips = run ? [[57.5, 0], [62.5, .5]].map(([dx2, d]) => `<ellipse class="sd-anim-fall" style="${dly(d)}" cx="${dx2}" cy="60" rx="1.2" ry="1.9" fill="${C.coffee}"/>`).join('') : '';
  return `<defs>${lin(`${u}-ni`, [[0, C.screen], [1, C.screen2]], 0, 1)}
${lin(`${u}-cu`, [[0, C.white], [.6, C.deviceBody], [1, C.deviceShade]], 1, 0)}
${lin(`${u}-sp`, [[0, C.deviceBody], [1, C.deviceEdge]], 1, 0)}
${rad(`${u}-cs`, [[0, C.screen, .55], [.6, C.screen, .3], [1, C.screen, 0]])}</defs>
${on ? softHalo(C.active, u, 62, 56) : ''}
<ellipse cx="62" cy="${y + h + 1}" rx="36" ry="5.5" fill="url(#${u}-cs)"/>
${stack3d(u, x, y, w, h, r, dx, dy)}
<rect x="${nx}" y="${ny}" width="${nw}" height="${nh}" rx="9" fill="url(#${u}-ni)"/>
<path d="M${nx + 3} ${ny + 9} Q${nx + 3} ${ny + 3} ${nx + 9} ${ny + 3} H${nx + nw - 9}" fill="none" stroke="${C.screen}" stroke-opacity=".6" stroke-width="3"/>
<path d="M${nx + 9} ${ny + nh + .8} H${nx + nw - 9}" stroke="${C.white}" stroke-opacity=".75" stroke-width="1.3" stroke-linecap="round"/>
<rect x="${nx + 3}" y="${ny + nh - 7}" width="${nw - 6}" height="5" rx="2.5" fill="${C.deviceShade}" fill-opacity=".9"/>
<rect x="54" y="${ny - 1}" width="12" height="9" rx="4.5" fill="url(#${u}-sp)" stroke="${C.deviceStroke}" stroke-opacity=".35" stroke-width=".6"/>
<circle cx="57.5" cy="${ny + 7.6}" r="1.3" fill="${C.screen}" fill-opacity=".6"/><circle cx="62.5" cy="${ny + 7.6}" r="1.3" fill="${C.screen}" fill-opacity=".6"/>
${drips}
${cup}
${run ? heat(cy - 3, [0, .6], [50, 70]) : ''}
${[[44, 0], [56, 1]].map(([bx, i]) => `<circle cx="${bx}" cy="32" r="4.6" fill="${C.deviceShade}"/><circle cx="${bx - .6}" cy="31.4" r="3.4" fill="url(#${u}-sp)" stroke="${C.deviceStroke}" stroke-opacity=".4" stroke-width=".6"/>${i && run ? `<circle cx="${bx - .6}" cy="31.4" r="1.4" fill="${C.active}"/>` : ''}`).join('')}
<circle class="sd-led" cx="75" cy="32" r="2.4" fill="${led}"/>
${on && !unav ? `<circle cx="74.3" cy="31.3" r=".8" fill="${C.white}" fill-opacity=".8"/>` : ''}`;
}
