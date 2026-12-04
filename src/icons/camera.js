import { C } from '../themes/index.js';

/* Kamera: weiße Bullet-Kamera an Wandhalterung, nur Icon (kein Bild). Kopf schwenkt bei live/Aufnahme. */
export const STATES = ['streaming', 'recording', 'idle', 'unavailable'];
export const KEY_ATTRS = [];
const ACTIVE = ['streaming', 'recording'];
const LABELS = { streaming: 'live', recording: 'nimmt auf', idle: 'bereit' };

export function render(h, c) {
  const s = h.states[c.entity];
  const raw = s?.state;
  const unav = !s || raw === 'unavailable' || raw === 'unknown';
  const state = unav ? 'unavailable' : (raw === 'streaming' || raw === 'recording') ? raw : 'idle';
  const act = ACTIVE.includes(state);
  const rec = state === 'recording';
  const label = unav ? 'nicht erreichbar' : LABELS[state];
  const svg = `${act ? `<ellipse class="sd-halo sd-anim-halo" cx="52" cy="50" rx="36" ry="26" fill="${C.primary}" style="opacity:${C.haloOpacity}"/>` : ''}
<rect class="sd-body sd-stroke" x="84" y="22" width="12" height="76" rx="4" fill="${C.deviceShade}" stroke="${C.deviceStroke}"/>
<path d="M84 60 H70" stroke="${C.deviceStroke}" stroke-width="5" stroke-linecap="round" fill="none"/>
<circle cx="70" cy="60" r="5" fill="${C.deviceBody}" class="sd-stroke" stroke="${C.deviceStroke}"/>
<g class="${act ? 'sd-anim-scan' : ''}" style="transform-origin:70px 60px">
<rect class="sd-body sd-stroke" x="18" y="40" width="52" height="30" rx="9" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<rect x="14" y="38" width="30" height="34" rx="6" class="sd-body sd-stroke" fill="${C.deviceShade}" stroke="${C.deviceStroke}"/>
<circle class="sd-screen" cx="26" cy="55" r="9" fill="${C.screen}" stroke="${C.deviceStroke}" stroke-width="1.5"/>
<circle cx="26" cy="55" r="4" fill="${C.screen2}"/><circle cx="24" cy="53" r="1.6" fill="${C.cyan}"/>
<line x1="50" y1="44" x2="62" y2="44" stroke="${C.lineSoft}" stroke-width="2" stroke-linecap="round"/>
<circle class="sd-led ${rec ? 'sd-anim-blink' : ''}" cx="60" cy="63" r="3.5" fill="${rec ? C.alert : act ? C.ok : C.lineSoft}"/>
</g>`;
  return { svg, state, dim: unav, act, label };
}
