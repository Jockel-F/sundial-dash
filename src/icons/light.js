import { SHAPES } from './light/shapes.js';

/* Licht: nur Logik (Zustand, Farbe, Helligkeit, Label). Die Form kommt aus src/icons/light/<variante>.js und liest nur ctx. */
export const KEY_ATTRS = ['color_temp_kelvin', 'color_mode'];
export const STATES = ['on', 'off', 'unavailable'];
export const VARIANTS = ['bulb', 'ceiling', 'floor', 'desk', 'strip', 'spot', 'tree'];

/* Näherung Kelvin -> RGB (Tanner Helland), 1000..40000 K. */
function kelvinRgb(k) {
  const t = Math.min(Math.max(k, 1000), 40000) / 100;
  const cl = v => Math.round(Math.min(255, Math.max(0, v)));
  const r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  const g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  return [cl(r), cl(g), cl(b)];
}

/* ctx für die Formen: on, unav, b (0–1), col ('rgb(r,g,b)'), rgb ([r,g,b]), tone (warm|neutral|kalt|''), uid.
   Die Lichtfarbe kommt vom Gerät (rgb_color / Kelvin) und ist bewusst kein Theme-Token. */
export function lightCtx(h, c, uid) {
  const s = h.states[c.entity];
  const on = s?.state === 'on';
  const a = s?.attributes || {};
  const kel = Number(a.color_temp_kelvin);
  const useK = kel > 0 && (a.color_mode === 'color_temp' || !a.rgb_color);
  const rgb = useK ? kelvinRgb(kel) : a.rgb_color || [255, 210, 122];
  const tone = useK ? (kel < 3300 ? 'warm' : kel < 5000 ? 'neutral' : 'kalt') : '';
  const col = `rgb(${rgb.join(',')})`;
  const b = on ? (s.attributes.brightness ?? 255) / 255 : 0;
  return { on, unav: s?.state === 'unavailable', b, col, rgb, tone, uid };
}

export function render(h, c, uid) {
  const ctx = lightCtx(h, c, uid);
  const { on, unav, b, tone } = ctx;
  const svg = (SHAPES[c.variant] || SHAPES.bulb).shape(ctx);
  return { svg, state: on ? 'on' : unav ? 'unavailable' : 'off', dim: !on, act: on, label: on ? `an · ${Math.round(b * 100)} %${tone ? ` · ${tone}` : ''}` : unav ? 'nicht erreichbar' : 'aus' };
}
