import { C } from '../../themes/index.js';
import { lin, rad, softHalo, stack3d } from '../../util.js';

/* Backofen (U12, R5): weißer Kasten (Eckradius ca. 13 % der kurzen Seite, Soft 3D) mit runden Knöpfen, schmalem Stab-Griff und rundem Sichtfenster.
   run (heizt): Sichtfenster glüht in C.heat mit Verlauf, Glut pulsiert (sd-anim-glow). */
export const NAME = 'Backofen';



export function shape(ctx) {
  const { on, run, unav, uid } = ctx;
  const u = uid;
  const [x, y, w, h, r] = [19, 24, 78, 78, 10];
  const [dx, dy] = [6, -5];
  const [wx, wy, wr] = [58, 72, 20];
  const led = unav ? C.alert : on ? C.ok : C.muted;
  const knob = (kx, i) => `<circle cx="${kx + .8}" cy="38.8" r="5.4" fill="${C.screen}" fill-opacity=".18"/><circle cx="${kx}" cy="38" r="5.2" fill="url(#${u}-kn)" stroke="${C.deviceStroke}" stroke-opacity=".4" stroke-width=".7"/>
<path d="M${kx} 38 L${kx + (i ? 2.6 : -2.6)} 34.2" stroke="${run ? C.heat : C.deviceStroke}" stroke-opacity="${run ? 1 : .55}" stroke-width="1.5" stroke-linecap="round"/>`;
  const glass = run
    ? rad(`${u}-gl`, [[0, C.yellow], [.4, C.active], [.8, C.heat], [1, C.warm, .85]], .42, .4, .62)
    : rad(`${u}-gl`, [[0, C.screen2], [1, C.screen]], .4, .35, .7);
  return `<defs>${lin(`${u}-kn`, [[0, C.white], [.55, C.deviceBody], [1, C.deviceEdge]])}
${lin(`${u}-ri`, [[0, C.deviceEdge], [1, C.white]])}
${lin(`${u}-hd`, [[0, C.white], [.5, C.deviceShade], [1, C.deviceEdge]], 0, 1)}
${glass}
${run ? rad(`${u}-gw`, [[0, C.yellow, .9], [.6, C.heat, .35], [1, C.heat, 0]]) : ''}
${rad(`${u}-cs`, [[0, C.screen, .55], [.6, C.screen, .3], [1, C.screen, 0]])}</defs>
${run ? softHalo(C.heat, u, 64, 56) : ''}
<ellipse cx="60" cy="${y + h + 1}" rx="42" ry="5.5" fill="url(#${u}-cs)"/>
${stack3d(u, x, y, w, h, r, dx, dy)}
${knob(33, 0)}${knob(83, 1)}
<rect x="47" y="33" width="22" height="10" rx="2.6" fill="${C.deviceShade}"/>
<rect class="sd-screen" x="48.6" y="34.4" width="18.8" height="7.2" rx="2" fill="${C.screen}"/>
${on && !unav ? `<rect x="52" y="37" width="12" height="2" rx="1" fill="${run ? C.heat : C.cyan}" fill-opacity=".9"/>` : ''}
<rect x="40" y="${wy - wr - 6.4}" width="36" height="3.6" rx="1.8" fill="url(#${u}-hd)" stroke="${C.deviceStroke}" stroke-opacity=".4" stroke-width=".6"/>
<circle cx="${wx}" cy="${wy}" r="${wr + 3.4}" fill="url(#${u}-ri)" stroke="${C.deviceStroke}" stroke-opacity=".35" stroke-width=".8"/>
<circle class="sd-screen" cx="${wx}" cy="${wy}" r="${wr}" fill="url(#${u}-gl)"/>
${run ? `<circle class="sd-anim-glow" cx="${wx}" cy="${wy + 2}" r="${wr - 3}" fill="url(#${u}-gw)"/>` : ''}
<path d="M${wx - wr + 4} ${wy + 6} H${wx + wr - 4}" stroke="${run ? C.screen : C.muted}" stroke-opacity="${run ? .35 : .5}" stroke-width="1.4" stroke-linecap="round"/>
<path d="M${wx - 11} ${wy - 12} Q${wx - 4} ${wy - 16.5} ${wx + 4} ${wy - 15}" fill="none" stroke="${C.white}" stroke-opacity=".55" stroke-width="2.2" stroke-linecap="round"/>
<circle class="sd-led" cx="${x + w - 9}" cy="${y + h - 9}" r="2.2" fill="${led}"/>`;
}
