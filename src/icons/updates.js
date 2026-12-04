import { C } from '../themes/index.js';

export function render(h) {
  const n = Object.keys(h.states).filter(e => e.startsWith('update.') && h.states[e].state === 'on').length;
  const svg = `<circle class="sd-body sd-stroke" cx="60" cy="60" r="36" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>${n ? `<g class="sd-anim-spin" style="transform-origin:60px 60px;animation-duration:calc(2.4s * var(--_anim-speed))" fill="none" stroke="${C.blue}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M42 54 a19 19 0 0 1 32 -10"/><path d="M78 66 a19 19 0 0 1 -32 10"/><path d="M74 36 v9 h-9"/><path d="M46 84 v-9 h9"/></g><circle cx="92" cy="28" r="11" fill="${C.accent}"/><text x="92" y="32" text-anchor="middle" font-size="11" fill="${C.screen}" font-family="monospace">${n}</text>` : `<path d="M46 60 l9 9 l19 -19" stroke="${C.ok}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`}`;
  return { svg, state: n ? 'pending' : 'ok', dim: !n, act: !!n, label: n ? `${n} verfügbar` : 'alles aktuell', key: 'u' + n };
}
