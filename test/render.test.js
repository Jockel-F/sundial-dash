// Jedes Icon in jedem Zustand (Szenen aus dev/scenes.js) muss gültiges SVG liefern.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DOMParser } from '@xmldom/xmldom';
import { readFileSync, readdirSync } from 'node:fs';
import { ICONS, renderIcon, renderKey, watchedEntities, variantsOf, resolveVariant } from '../src/icons/index.js';
import { SHAPES as LIGHT_SHAPES } from '../src/icons/light/shapes.js';
import indigo from '../src/themes/indigo.js';
import { themeCss, THEME_NAMES } from '../src/themes/index.js';
import '../dev/scenes.js';
import '../dev/scenes/manifest.js';

// Szenen der neuen Typen (dev/scenes/<typ>.js, klassische Skripte) hängen sich an SD_SCENE_PARTS an
for (const f of globalThis.SD_SCENE_FILES) await import(`../dev/scenes/${f}.js`);

const { SCENES, BIN_COLORS, VARIANTS } = globalThis.SD_SCENES;
const iso = (d) => { const t = new Date(); t.setDate(t.getDate() + d); return t.toISOString().slice(0, 10); };
const binAttrs = (d) => ({ [iso(d)]: 'Abholung', [iso(d + 14)]: 'Abholung' });
const scenes = [...SCENES, ...BIN_COLORS.map(([c, n]) => ({
  cfg: { icon: 'bin', entity: 'sensor.bin_' + c, color: c, name: n, variant_entity: 'input_select.var' },
  states: [['morgen', { ['sensor.bin_' + c]: ['x', binAttrs(1)] }], ['heute', { ['sensor.bin_' + c]: ['x', binAttrs(0)] }], ['in 6 Tagen', { ['sensor.bin_' + c]: ['x', binAttrs(6)] }], ['kein Termin', { ['sensor.bin_' + c]: ['x'] }]],
})), ...globalThis.SD_SCENE_PARTS];

const mkHass = (states, variant = VARIANTS[0]) => {
  const s = { 'input_select.var': { state: variant, attributes: {} } };
  for (const [id, v] of Object.entries(states)) s[id] = { entity_id: id, state: v[0], attributes: v[1] || {} };
  return { states: s };
};

function assertValidSvg(svg, where) {
  const errors = [];
  const doc = new DOMParser({ onError: (level, msg) => errors.push(level + ': ' + msg) })
    .parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${svg}</svg>`, 'image/svg+xml');
  assert.deepEqual(errors, [], where + ' – SVG nicht wohlgeformt');
  assert.ok(doc.documentElement.childNodes.length > 0, where + ' – leeres SVG');
}

test('alle Szenen decken alle Icon-Typen ab', () => {
  const used = new Set(scenes.map((s) => s.cfg.icon));
  assert.deepEqual([...used].sort(), Object.keys(ICONS).sort());
});

for (const sc of scenes) {
  for (const variant of sc.cfg.icon === 'bin' ? VARIANTS : [VARIANTS[0]]) {
    for (const [name, states] of sc.states) {
      test(`${sc.cfg.icon} · ${name}${sc.cfg.icon === 'bin' ? ' · ' + variant : ''}`, () => {
        const r = renderIcon(sc.cfg.icon, mkHass(states, variant), sc.cfg, 1);
        const where = `${sc.cfg.icon}/${name}`;
        assertValidSvg(r.svg, where);
        assert.equal(typeof r.label, 'string');
        assert.ok(r.state, where + ' – state fehlt (für data-state)');
        // Theming-Regel: keine festen Hex-Farben im Icon (Ausnahme: Farbe aus der Konfig, z. B. Person)
        let svg = r.svg; if (sc.cfg.color) svg = svg.split(sc.cfg.color).join('');
        assert.doesNotMatch(svg, /#[0-9a-fA-F]{3,8}\b/, where + ' – feste Hex-Farbe im Icon');
        // alle var(--_x) müssen ein Token des Standard-Themes sein
        for (const m of svg.matchAll(/var\(--_([\w-]+)\)/g)) assert.ok(m[1] in indigo.tokens, where + ' – unbekanntes Token ' + m[1]);
      });
    }
  }
}

test('Icons überstehen fehlende Entitäten', () => {
  for (const type of Object.keys(ICONS)) {
    const r = renderIcon(type, { states: {} }, { icon: type, entity: 'x.y', power: 'x.p', humidity: 'x.h', charging: 'x.c', battery: 'x.b' }, 1);
    assertValidSvg(r.svg, type + ' (leer)');
  }
});

test('Themes: Token-CSS erzeugbar, Standardwerte pixelgleich zum Altbestand', () => {
  for (const name of THEME_NAMES) assert.match(themeCss(name), /^:host\{--_primary:var\(--sd-primary,/);
  assert.match(themeCss('indigo'), /--_primary:var\(--sd-primary,#6f86ff\)/);
  assert.throws(() => themeCss('gibt-es-nicht'), /Unbekanntes Theme/);
});

test('STATES: jeder deklarierte data-state kommt in den Szenen mindestens einmal vor', () => {
  for (const [type, mod] of Object.entries(ICONS)) {
    if (!mod.STATES) continue;
    const seen = new Set();
    for (const sc of scenes.filter((x) => x.cfg.icon === type)) for (const [, states] of sc.states) seen.add(renderIcon(type, mkHass(states), sc.cfg, 1).state);
    for (const st of mod.STATES) assert.ok(seen.has(st), `${type}: Zustand "${st}" fehlt in den Szenen`);
    for (const st of seen) assert.ok(mod.STATES.includes(st), `${type}: Szene liefert undeklarierten Zustand "${st}"`);
  }
});

test('Render-Schlüssel: KEY_ATTRS und ENTITY_KEYS lösen Neuzeichnen aus, Altbestand bleibt unverändert', () => {
  const H = (attrs, extra = {}) => ({ states: { 'cover.r': { state: 'open', attributes: attrs }, ...extra } });
  const cover = { icon: 'cover', entity: 'cover.r' };
  assert.notEqual(renderKey(H({ current_position: 40 }), cover), renderKey(H({ current_position: 60 }), cover));
  const win = { icon: 'window', entity: 'cover.r' };
  assert.equal(renderKey(H({ current_position: 40 }), win), renderKey(H({ current_position: 60 }), win)); // Altbestand ignoriert Zusatzattribute weiterhin
  const vac = { icon: 'vacuum', entity: 'cover.r', battery: 'sensor.b' };
  assert.deepEqual(watchedEntities(vac), ['cover.r', 'sensor.b']);
  assert.notEqual(renderKey(H({}, { 'sensor.b': { state: '50', attributes: {} } }), vac), renderKey(H({}, { 'sensor.b': { state: '49', attributes: {} } }), vac));
  assert.deepEqual(watchedEntities({ icon: 'washer', entity: 'a', power: 'b' }), ['a', 'b']);
});

test('Bauformen: jede VARIANTS-Form kommt in einer Szene vor, Tonnen-Varianten = Galerie-Varianten', () => {
  for (const type of Object.keys(ICONS)) {
    const vs = variantsOf(type);
    if (!vs.length || type === 'bin') continue;
    const used = new Set(scenes.filter((x) => x.cfg.icon === type).map((x) => resolveVariant(x.cfg)));
    for (const v of vs) assert.ok(used.has(v), `${type}: Variante "${v}" fehlt in den Szenen`);
  }
  assert.deepEqual(variantsOf('bin'), VARIANTS);
});

test('Bauformen: Form-Module haben NAME und shape(), Registry passt zu VARIANTS', async () => {
  assert.deepEqual(Object.keys(LIGHT_SHAPES), variantsOf('light'));
  for (const type of ['tv', 'speaker', 'server', 'plug', 'cover']) {
    const { SHAPES } = await import(`../src/icons/${type}/shapes.js`);
    assert.deepEqual(Object.keys(SHAPES), variantsOf(type).slice(1), type + ': shapes.js ohne Standard');
  }
  for (const type of ['light', 'tv', 'speaker', 'server', 'plug', 'cover']) {
    for (const f of readdirSync(new URL(`../src/icons/${type}/`, import.meta.url)).filter((x) => x !== 'shapes.js')) {
      const m = await import(`../src/icons/${type}/${f}`);
      assert.equal(typeof m.NAME, 'string', `${type}/${f}: NAME fehlt`);
      assert.equal(typeof m.shape, 'function', `${type}/${f}: shape fehlt`);
    }
  }
});

test('Licht-Formen teilen die Logik: gleiche state/label/act/dim für gleiche States', () => {
  const lightStates = scenes.filter((x) => x.cfg.icon === 'light').flatMap((x) => x.states.map(([, st]) => [x.cfg.entity, st]));
  assert.ok(lightStates.length >= 10);
  for (const [entity, st] of lightStates) {
    const h = mkHass(st);
    const pick = (r) => ({ state: r.state, label: r.label, act: !!r.act, dim: !!r.dim });
    const ref = pick(renderIcon('light', h, { icon: 'light', entity }, 1));
    for (const variant of variantsOf('light')) {
      const r = renderIcon('light', h, { icon: 'light', entity, variant }, 1);
      assertValidSvg(r.svg, 'light/' + variant);
      assert.deepEqual(pick(r), ref, `light/${variant}: Logik weicht ab`);
    }
  }
});

test('Varianten: Standard, unbekannte Variante wirft verständlichen Fehler', () => {
  assert.equal(resolveVariant({ icon: 'light' }), 'bulb');
  assert.equal(resolveVariant({ icon: 'cover', variant: 'garage' }), 'garage');
  assert.equal(resolveVariant({ icon: 'bin', variant: 'Countdown' }), 'Countdown');
  assert.equal(resolveVariant({ icon: 'washer' }), null);
  assert.throws(() => resolveVariant({ icon: 'light', variant: 'xyz' }), /Unbekannte Variante „xyz“ für Icon „light“\. Gültige Varianten: bulb, ceiling/);
  assert.throws(() => resolveVariant({ icon: 'bin', variant: 'Garten' }), /Gültige Varianten: Straßenrand, Fähnchen/);
  assert.throws(() => resolveVariant({ icon: 'washer', variant: 'bulb' }), /hat keine Varianten/);
});

test('plug: temperature und threshold optional, Label ohne sie unverändert', () => {
  const h = { states: { 'switch.p': { state: 'on', attributes: {} }, 'sensor.p': { state: '3.4', attributes: {} }, 'sensor.t': { state: '4.5', attributes: {} } } };
  assert.equal(renderIcon('plug', h, { icon: 'plug', entity: 'switch.p', power: 'sensor.p' }, 1).label, 'an · 3,4 W');
  assert.equal(renderIcon('plug', h, { icon: 'plug', entity: 'switch.p', power: 'sensor.p', temperature: 'sensor.t' }, 1).label, 'an · 3,4 W · 4,5 °C');
  assert.deepEqual(watchedEntities({ icon: 'plug', entity: 'switch.p', power: 'sensor.p', temperature: 'sensor.t' }), ['switch.p', 'sensor.p', 'sensor.t']);
});

test('keine Hex-Farben in den Dateien unter src/icons/**', () => {
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(new URL(e.name + '/', dir)) : [new URL(e.name, dir)]));
  const files = walk(new URL('../src/icons/', import.meta.url)).filter((u) => u.pathname.endsWith('.js'));
  assert.ok(files.length > 40);
  for (const f of files) assert.doesNotMatch(readFileSync(f, 'utf8'), /#[0-9a-fA-F]{3,8}/, f.pathname + ' enthält eine Hex-Farbe');
});
