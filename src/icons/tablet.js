import { C } from '../themes/index.js';

export function render(h, c) {
  const lvl = parseFloat(h.states[c.entity]?.state);
  const chg = c.charging ? h.states[c.charging]?.state === 'on' : false;
  const L = isNaN(lvl) ? 0 : Math.max(0, Math.min(100, lvl));
  const hh = Math.max(3, Math.round(46 * L / 100));
  const low = !isNaN(lvl) && L <= 20 && !chg;
  const fill = chg ? `<rect class="sd-anim-charge" x="48" y="42" width="24" height="46" rx="2" fill="${C.ok}"/><path class="sd-halo sd-anim-halo" style="opacity:1" d="M62 50 l-8 14 h6 l-3 12 l10 -15 h-6 l4 -11z" fill="${C.yellow}"/>`
    : `<rect class="${low ? 'sd-anim-blink' : ''}" x="48" y="${88 - hh}" width="24" height="${hh}" rx="2" fill="${low ? C.alert : C.ok}"/>`;
  const svg = `<rect class="sd-screen" x="30" y="14" width="60" height="92" rx="10" fill="${C.screen2}" stroke="${C.deviceBody}" stroke-width="3"/><rect x="50" y="34" width="20" height="5" rx="1.5" fill="${C.deviceBody}"/><rect x="44" y="38" width="32" height="54" rx="5" fill="none" stroke="${C.deviceBody}" stroke-width="2.5"/>${fill}`;
  return { svg, state: isNaN(lvl) ? 'unknown' : chg ? 'charging' : low ? 'low' : 'normal', dim: false, act: chg || low, label: isNaN(lvl) ? 'unbekannt' : `${chg ? 'lädt · ' : ''}${Math.round(L)} %` };
}
