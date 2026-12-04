import { C } from '../themes/index.js';
import { halo } from '../util.js';

export function render(h, c) {
  const n = Math.round(parseFloat(h.states[c.entity]?.state)) || 0;
  const d = new Date();
  const mon = ['JAN', 'FEB', 'MÄR', 'APR', 'MAI', 'JUN', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEZ'][d.getMonth()];
  const svg = `${n ? halo(C.purple, 62, 50) : ''}<rect class="sd-body sd-stroke" x="26" y="26" width="68" height="74" rx="10" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<path d="M26 36 a10 10 0 0 1 10 -10 h48 a10 10 0 0 1 10 10 v8 h-68z" fill="${C.deviceStroke}"/>
<rect x="40" y="18" width="5" height="14" rx="2.5" fill="${C.screen2}"/><rect x="75" y="18" width="5" height="14" rx="2.5" fill="${C.screen2}"/>
<text x="60" y="78" text-anchor="middle" font-size="26" fill="${C.screen2}" font-family="monospace">${d.getDate()}</text><text x="60" y="92" text-anchor="middle" font-size="9" fill="${C.deviceStroke}" font-family="monospace">${mon}</text>
${n ? `<circle cx="92" cy="30" r="11" fill="${C.purple}"/><text x="92" y="34" text-anchor="middle" font-size="11" fill="${C.screen}" font-family="monospace">${n}</text>` : ''}`;
  return { svg, state: n ? 'busy' : 'free', dim: false, act: !!n, label: n ? `${n} Termin${n > 1 ? 'e' : ''} · 7 Tage` : 'Woche frei', key: 'c' + n + d.getDate() };
}
