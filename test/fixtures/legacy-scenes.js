// Gemeinsame Szenen-Aufbereitung für Snapshot-Erzeugung und legacy.test.js (nur Bestands-Szenen, ohne M4-Platzhalter).
import { renderIcon } from '../../src/icons/index.js';
import '../../dev/scenes.js';
import '../../dev/scenes/manifest.js';

export const LEGACY_FILES = ['cover', 'fan', 'vacuum', 'lock', 'door', 'motion', 'smoke', 'dishwasher', 'leak', 'battery', 'camera', 'aircon', 'light-ct'];
globalThis.SD_SCENE_PARTS ||= [];
const before = globalThis.SD_SCENE_PARTS.length;
for (const f of LEGACY_FILES) await import(`../../dev/scenes/${f}.js`);
const parts = globalThis.SD_SCENE_PARTS.slice(before);

const { SCENES, BIN_COLORS, VARIANTS } = globalThis.SD_SCENES;
const iso = (d) => { const t = new Date(); t.setDate(t.getDate() + d); return t.toISOString().slice(0, 10); };
const binAttrs = (d) => ({ [iso(d)]: 'Abholung', [iso(d + 14)]: 'Abholung' });
const scenes = [...SCENES, ...BIN_COLORS.map(([c, n]) => ({
  cfg: { icon: 'bin', entity: 'sensor.bin_' + c, color: c, name: n, variant_entity: 'input_select.var' },
  states: [['morgen', { ['sensor.bin_' + c]: ['x', binAttrs(1)] }], ['heute', { ['sensor.bin_' + c]: ['x', binAttrs(0)] }], ['in 6 Tagen', { ['sensor.bin_' + c]: ['x', binAttrs(6)] }], ['kein Termin', { ['sensor.bin_' + c]: ['x'] }]],
})), ...parts];

const mkHass = (states, variant) => {
  const s = { 'input_select.var': { state: variant, attributes: {} } };
  for (const [id, v] of Object.entries(states)) s[id] = { entity_id: id, state: v[0], attributes: v[1] || {} };
  return { states: s };
};

export function legacySnapshot() {
  const out = {};
  for (const sc of scenes) {
    for (const variant of sc.cfg.icon === 'bin' ? VARIANTS : [VARIANTS[0]]) {
      for (const [name, states] of sc.states) {
        const r = renderIcon(sc.cfg.icon, mkHass(states, variant), sc.cfg, 1);
        const key = `${sc.cfg.icon}|${sc.cfg.name}|${name}${sc.cfg.icon === 'bin' ? '|' + variant : ''}`;
        if (key in out) throw new Error('Doppelter Schlüssel ' + key);
        out[key] = { svg: r.svg, label: r.label, state: r.state, dim: !!r.dim, act: !!r.act };
      }
    }
  }
  return out;
}
