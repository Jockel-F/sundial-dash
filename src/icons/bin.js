import { C } from '../themes/index.js';
import { dly } from '../util.js';

/* Anzeige-Varianten (Konfig `variant` oder `variant_entity`), erster Eintrag = Standard. */
export const VARIANTS = ['Straßenrand', 'Fähnchen', 'Spotlicht', 'Countdown'];

/* Farbtypen: Konfig `color` (green/yellow/black/brown) -> Token-Gruppe */
const BINS = {
  green: { b: C.binPaper, d: C.binPaperShade, s: C.binPaperStroke },
  yellow: { b: C.binPlastic, d: C.binPlasticShade, s: C.binPlasticStroke },
  black: { b: C.binRest, d: C.binRestShade, s: C.binRestStroke },
  brown: { b: C.binBio, d: C.binBioShade, s: C.binBioStroke, leaf: true },
};
const binSvg = (c) => `<path class="sd-body" d="M34 44 H86 L82 99 Q81 104 76 104 H44 Q39 104 38 99 Z" fill="${c.b}" stroke="${c.s}" stroke-width="1.5"/><rect x="34" y="44" width="52" height="7" fill="${c.d}"/><rect x="46" y="58" width="28" height="34" rx="5" fill="${c.d}" fill-opacity=".5"/>${c.leaf ? `<path d="M60 68 c8 0 11 6 11 12 c-8 0 -11 -6 -11 -12z M60 68 v14" fill="${C.leaf}" stroke="${c.d}" stroke-width="1"/>` : ''}<rect x="30" y="36" width="60" height="9" rx="3" fill="${c.d}" stroke="${c.s}" stroke-width="1.5"/><rect x="54" y="44" width="12" height="4" rx="1.5" fill="${c.d}"/><rect x="36" y="29" width="48" height="5" rx="2.5" fill="${C.panel}" stroke="${C.muted}" stroke-width=".6"/>`;

export function render(h, c) {
  const s = h.states[c.entity];
  const col = BINS[c.color] || BINS.black;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let days = null;
  Object.keys(s?.attributes || {}).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort().some(k => {
    const [y, m, d] = k.split('-').map(Number); const dt = new Date(y, m - 1, d);
    const diff = Math.round((dt - today) / 864e5); if (diff >= 0) { days = diff; return true; } return false;
  });
  const due = days !== null && days <= 1;
  const v = c.variant_entity ? h.states[c.variant_entity]?.state : c.variant || 'Straßenrand';
  let svg;
  if (v === 'Fähnchen') {
    svg = `<g transform="translate(0,4)">${binSvg(col)}</g>${due ? `<line x1="84" y1="40" x2="84" y2="10" stroke="${C.deviceBody}" stroke-width="2" stroke-linecap="round"/><path class="sd-anim-flag" d="M84 10 h22 l-6 7 l6 7 h-22z" fill="${C.accent}"/>` : ''}`;
  } else if (v === 'Spotlicht') {
    svg = `${due ? `<path class="sd-anim-glow" d="M48 0 H72 L100 108 H20Z" fill="${C.deviceBody}" fill-opacity=".14"/><ellipse class="sd-anim-glow" cx="60" cy="108" rx="36" ry="5" fill="${C.deviceBody}"/><g fill="${C.yellow}"><circle class="sd-anim-blink" cx="24" cy="40" r="2"/><circle class="sd-anim-blink" style="${dly(.4)}" cx="98" cy="30" r="1.8"/><circle class="sd-anim-blink" style="${dly(.8)}" cx="102" cy="70" r="1.5"/></g>` : ''}<g transform="translate(0,3)">${binSvg(col)}</g>`;
  } else if (v === 'Countdown') {
    const prog = days === null ? 0 : Math.max(0, Math.min(1, 1 - days / 14));
    const ang = prog * 360;
    svg = `<circle cx="60" cy="60" r="54" fill="none" stroke="${C.panel}" stroke-width="5"/>${prog > 0 ? `<circle cx="60" cy="60" r="54" fill="none" stroke="${due ? C.accent : col.s}" stroke-width="5" stroke-linecap="round" stroke-dasharray="339.3" stroke-dashoffset="${(339.3 * (1 - prog)).toFixed(1)}" transform="rotate(-90 60 60)"/>` : ''}${prog > 0 ? `<circle class="${due ? 'sd-anim-blink' : ''}" cx="60" cy="6" r="5" fill="${C.accent}" transform="rotate(${ang.toFixed(0)} 60 60)"/>` : ''}<g transform="translate(15,13) scale(.75)">${binSvg(col)}</g>`;
  } else {
    svg = `<line x1="6" y1="108" x2="114" y2="108" stroke="${C.panel}" stroke-width="3"/>${due ? `<rect x="94" y="102" width="22" height="6" rx="1.5" fill="${C.muted}"/>` : ''}<g transform="translate(-4,10) scale(.88)"><g class="${due ? 'sd-anim-binslide' : ''}">${binSvg(col)}</g></g>${due ? `<g fill="none" stroke="${C.cyan}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path class="sd-anim-chev" d="M96 60 l6 6 l-6 6"/><path class="sd-anim-chev" style="${dly(.3)}" d="M104 60 l6 6 l-6 6"/></g>` : ''}`;
  }
  const label = days === null ? 'kein Termin' : days === 0 ? 'heute' : days === 1 ? 'morgen rausstellen' : `in ${days} Tagen`;
  return { svg, state: due ? 'due' : 'idle', dim: !due && v !== 'Countdown', act: due, label };
}
