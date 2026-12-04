import { C } from '../themes/index.js';
import { halo } from '../util.js';

export function render(h, c) {
  const s = h.states[c.entity]?.state;
  const m = ['listening', 'processing', 'responding'].includes(s) ? 'listen' : s === 'idle' ? 'idle' : 'off';
  const svg = `${m === 'listen' ? halo(C.violet, 62, 50) : ''}<circle class="sd-body sd-stroke" cx="60" cy="62" r="36" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/><circle class="sd-screen" cx="60" cy="62" r="26" fill="${C.screen2}"/>
${m === 'listen' ? `<g class="sd-anim-spin" style="transform-origin:60px 62px"><circle cx="60" cy="31" r="3" fill="${C.purple}"/><circle cx="82" cy="40" r="2.5" fill="${C.violet}"/><circle cx="91" cy="62" r="2" fill="${C.blue}"/><circle cx="82" cy="84" r="1.6" fill="${C.blue}" opacity=".6"/><circle cx="38" cy="40" r="1.6" fill="${C.purple}" opacity=".6"/></g>` : ''}
<rect x="55" y="50" width="10" height="16" rx="5" fill="${C.primaryLight}"/><path d="M50 62 a10 10 0 0 0 20 0 M60 72 v5" stroke="${C.primaryLight}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  return { svg, state: m, dim: m === 'off', act: m === 'listen', label: m === 'listen' ? 'hört zu' : m === 'idle' ? 'bereit' : 'nicht erreichbar' };
}
