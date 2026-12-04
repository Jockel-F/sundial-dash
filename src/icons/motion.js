import { C } from '../themes/index.js';
import { dly, halo } from '../util.js';

/* Bewegungs-/Anwesenheitsmelder: weiße Sensor-Kuppel mit Wellen; bei Erkennung Figur + Halo. */
export const STATES = ['detected', 'clear', 'unavailable'];
export const KEY_ATTRS = ['device_class'];
const ACTIVE = ['detected'];

export function render(h, c) {
  const s = h.states[c.entity];
  const raw = s?.state;
  const unav = !s || raw === 'unavailable' || raw === 'unknown';
  const state = unav ? 'unavailable' : raw === 'on' ? 'detected' : 'clear';
  const occ = ['occupancy', 'presence'].includes(c.device_class || s?.attributes?.device_class);
  const label = unav ? 'nicht erreichbar' : state === 'detected' ? (occ ? 'belegt' : 'Bewegung') : (occ ? 'frei' : 'keine Bewegung');
  const act = ACTIVE.includes(state);
  const arc = (r, y) => `M${60 - r} ${y} a${r} ${r} 0 0 0 ${2 * r} 0`;
  const waves = act
    ? [[16, 58, 0], [24, 62, .45], [32, 66, .9]].map(([r, y, d]) => `<path class="sd-anim-ripple" style="${dly(d)}" d="${arc(r, y)}" stroke="${C.primaryLight}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')
    : [[16, 58], [24, 62], [32, 66]].map(([r, y]) => `<path d="${arc(r, y)}" stroke="${C.primaryLight}" stroke-opacity=".3" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('');
  const figure = act
    ? `<g fill="${C.accent}"><circle cx="60" cy="88" r="6"/><path d="M48 112 v-8 a12 8 0 0 1 24 0 v8 z"/></g>`
    : '';
  const svg = `${act ? halo(C.active, 84, 36) : ''}<rect class="sd-body sd-stroke" x="38" y="12" width="44" height="9" rx="4.5" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/><path class="sd-body sd-stroke" d="M40 21 A20 20 0 0 0 80 21 Z" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/><circle class="sd-screen" cx="60" cy="29" r="6.5" fill="${C.screen}"/><circle class="sd-led ${act ? 'sd-anim-blink' : ''}" cx="60" cy="29" r="2.5" fill="${act ? C.active : C.ok}"/>${waves}${figure}`;
  return { svg, state, dim: unav, act, label };
}
