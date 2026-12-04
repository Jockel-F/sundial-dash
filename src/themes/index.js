import indigo from './indigo.js';
import flatLight from './flat-light.js';

/* Neue Themes: Datei anlegen (nur abweichende Tokens), hier eintragen. */
const THEMES = { indigo, 'flat-light': flatLight };
export const THEME_NAMES = Object.keys(THEMES);

/* Alle Token-Namen (aus indigo) -> var()-Verweise für die Icon-Module: C.deviceBody === 'var(--_device-body)' */
const camel = (s) => s.replace(/-(\w)/g, (_, c) => c.toUpperCase());
export const C = Object.fromEntries(Object.keys(indigo.tokens).map((k) => [camel(k), `var(--_${k})`]));

/* Interne Variable --_x = von außen gesetztes --sd-x, sonst Theme-Wert. So schlagen HA-Theme/eigenes CSS die eingebauten Werte. */
const cache = {};
export function themeCss(name) {
  const t = THEMES[name];
  if (!t) throw new Error('Unbekanntes Theme: ' + name + ' (verfügbar: ' + THEME_NAMES.join(', ') + ')');
  return cache[name] || (cache[name] = ':host{' + Object.entries({ ...indigo.tokens, ...t.tokens })
    .map(([k, v]) => `--_${k}:var(--sd-${k}${v === null ? '' : ',' + v})`).join(';') + '}');
}

/* true, wenn das Theme Animationen per Token anhält (anim-state: paused) */
export const themePaused = (name) => ({ ...indigo.tokens, ...(THEMES[name]?.tokens || {}) })['anim-state'] === 'paused';
