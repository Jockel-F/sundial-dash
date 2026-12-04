import { C } from '../themes/index.js';
import { num, halo } from '../util.js';
import { SHAPES } from './plug/shapes.js';

/* Steckdose. Optional: power: (Watt-Sensor), temperature: (Temperatur-Sensor, nur fürs Label), threshold (W, Standard 5: darüber „läuft“ das Gerät).
   Bauformen: erster Eintrag = Standard (Steckdose, unverändert hier gezeichnet); andere aus src/icons/plug/<variante>.js
   mit ctx { on, unav, watts, run, temp, uid }. */
export const VARIANTS = ['plug', 'coffee', 'oven', 'fridge'];
export const ENTITY_KEYS = ['temperature'];

const val = (h, e) => { if (!e) return null; const n = parseFloat(h.states[e]?.state); return isNaN(n) ? null : n; };

export function render(h, c, uid) {
  const s = h.states[c.entity];
  const on = s?.state === 'on';
  const unav = s?.state === 'unavailable';
  const form = c.variant && c.variant !== VARIANTS[0] ? SHAPES[c.variant] : null;
  /* Bauformen zeigen ganze Watt (1320 W), die Steckdose eine Nachkommastelle (3,4 W) */
  const p = c.power ? num(h.states[c.power]?.state, form ? 0 : 1) : null;
  const temp = val(h, c.temperature);
  let label = on ? (p !== null ? `an · ${p} W` : 'an') : unav ? 'nicht erreichbar' : 'aus';
  if (temp !== null && !unav) label += ` · ${num(temp, 1)} °C`;
  let svg;
  if (form) {
    const watts = val(h, c.power);
    const threshold = Number(c.threshold ?? 5);
    svg = form.shape({ on, unav, watts, run: on && watts !== null && watts > threshold, temp, uid });
  } else {
    svg = `${on ? halo(C.ok, 60, 52) + `<path class="sd-halo sd-anim-halo" d="M62 4 l-8 12 h6 l-4 10 l10 -14 h-6 l4 -8z" fill="${C.yellow}"/>` : ''}
<rect class="sd-body sd-stroke" x="26" y="28" width="68" height="68" rx="16" fill="${C.deviceBody}" stroke="${C.deviceStroke}"/>
<circle cx="60" cy="62" r="22" fill="${C.deviceInner}" stroke="${C.lineSoft}"/><circle cx="51" cy="62" r="3.5" fill="${C.deviceStroke}"/><circle cx="69" cy="62" r="3.5" fill="${C.deviceStroke}"/>
<rect x="58" y="41" width="4" height="6" fill="${C.deviceEdge}"/><rect x="58" y="77" width="4" height="6" fill="${C.deviceEdge}"/>
<circle class="sd-led" cx="84" cy="38" r="3" fill="${on ? C.ok : C.muted}"/>`;
  }
  return { svg, state: on ? 'on' : unav ? 'unavailable' : 'off', dim: !on, act: on, label };
}
