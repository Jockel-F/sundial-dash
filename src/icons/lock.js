import { C } from '../themes/index.js';
import { halo } from '../util.js';

/* Schloss – entity: lock.*; Tippen schaltet nie (Standard more-info). */
export const STATES = ['locked', 'unlocked', 'locking', 'unlocking', 'open', 'jammed', 'unavailable'];
export const KEY_ATTRS = [];
const ACTIVE = ['unlocked', 'open', 'jammed'];
const LABELS = { locked: 'verriegelt', unlocked: 'entriegelt', locking: 'verriegelt …', unlocking: 'entriegelt …', open: 'geöffnet', jammed: 'klemmt!' };
const ALIAS = { opening: 'open' };

export function render(h, c) {
  const s = h.states[c.entity];
  const raw = s?.state;
  const unav = !s || raw === 'unavailable' || raw === 'unknown' || !(STATES.includes(ALIAS[raw] || raw));
  const state = unav ? 'unavailable' : (ALIAS[raw] || raw);
  const moving = state === 'locking' || state === 'unlocking';
  const jam = state === 'jammed';
  const closed = state === 'locked' || state === 'locking';
  const led = jam ? C.alert : state === 'locked' ? C.ok : state === 'unavailable' ? C.lineSoft : C.accent;
  const hc = jam ? C.alert : state === 'locked' ? C.ok : C.accent;
  const sw = 7;
  /* Bügel: geschlossen = beide Beine im Gehäuse; entriegelt = angehoben; geöffnet = zur Seite geschwenkt; klemmt = halb angehoben */
  const shackle = (extra = '', cls = '') => `<path class="${cls}" ${extra} d="M42 56 V38 a18 18 0 0 1 36 0 V56" fill="none" stroke="${C.deviceStroke}" style="stroke-width:calc(${sw} * var(--_stroke-width))" stroke-linecap="round"/>`;
  let sh;
  if (closed && !moving) sh = shackle();
  else if (moving) sh = `<g class="sd-anim-latch">${shackle()}</g>`;
  else if (state === 'open') sh = `<g style="transform:rotate(-38deg);transform-origin:42px 60px">${shackle()}</g>`;
  else if (jam) sh = `<g style="transform:translateY(-4px)">${shackle()}</g>`;
  else sh = `<g style="transform:translateY(-9px)">${shackle()}</g>`;
  const svg = `${state === 'unavailable' ? '' : halo(hc, 66)}
<g class="${jam ? 'sd-anim-shake' : ''}">${sh}
<rect class="sd-body sd-stroke" x="28" y="56" width="64" height="50" rx="10" fill="${C.deviceBody}" stroke="${jam ? C.alert : C.deviceStroke}"/>
<path d="M32 66 H88" stroke="${C.lineSoft}" stroke-width="1.5"/>
<circle class="sd-screen" cx="60" cy="80" r="7" fill="${C.screen}"/><path class="sd-screen" d="M57 82 L60 95 L63 82Z" fill="${C.screen}"/>
<circle class="sd-led ${moving ? 'sd-anim-blink' : ''}" cx="82" cy="63" r="2.8" fill="${led}"/>
${jam ? `<path d="M54 74 l12 12 M66 74 l-12 12" stroke="${C.alert}" stroke-width="2.6" stroke-linecap="round"/>` : ''}</g>`;
  return { svg, state, dim: unav, act: ACTIVE.includes(state), label: unav ? 'nicht erreichbar' : LABELS[state] };
}
