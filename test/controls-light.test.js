// Steuerung Licht (src/controls/light.js) (Ziehen: Wertebereich, Schritte, Service-Aufrufe).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as light from '../src/controls/light.js';

const on = (brightness, extra = {}) => ({ state: 'on', attributes: { brightness, ...extra } });
const off = (extra = {}) => ({ state: 'off', attributes: { ...extra } });

test('Schnittstelle vollständig', () => {
  for (const k of ['supports', 'read', 'preview', 'call', 'format', 'matches']) assert.equal(typeof light[k], 'function', k);
  assert.equal(light.span, 'percent');
});

test('supports: ohne supported_color_modes oder mit mehr als onoff', () => {
  assert.equal(light.supports(off()), true);
  assert.equal(light.supports(on(10, { supported_color_modes: ['brightness'] })), true);
  assert.equal(light.supports(on(10, { supported_color_modes: ['color_temp', 'rgb'] })), true);
  assert.equal(light.supports(on(10, { supported_color_modes: ['onoff'] })), false);
});

test('read: Helligkeit 0–100 %, aus = 0, an ohne brightness = 100', () => {
  assert.deepEqual(light.read(on(204)), { value: 80, min: 0, max: 100, step: 1, unit: '%' });
  assert.equal(light.read(on(184)).value, 72);
  assert.equal(light.read(on(1)).value, 0);
  assert.equal(light.read(on(255)).value, 100);
  assert.equal(light.read(off()).value, 0);
  assert.equal(light.read({ state: 'on', attributes: {} }).value, 100);
  assert.equal(light.read(undefined).value, 0);
});

test('preview: brightness = round(v · 2,55), state on/off', () => {
  assert.deepEqual(light.preview(off(), 72), { state: 'on', attributes: { brightness: 184 } });
  assert.deepEqual(light.preview(on(200), 0), { state: 'off', attributes: { brightness: 0 } });
  assert.deepEqual(light.preview(on(200), 100), { state: 'on', attributes: { brightness: 255 } });
});

test('call: turn_on mit brightness_pct, 0 = turn_off', () => {
  assert.deepEqual(light.call('light.a', 72), ['light', 'turn_on', { entity_id: 'light.a', brightness_pct: 72 }]);
  assert.deepEqual(light.call('light.a', 1), ['light', 'turn_on', { entity_id: 'light.a', brightness_pct: 1 }]);
  assert.deepEqual(light.call('light.a', 0), ['light', 'turn_off', { entity_id: 'light.a' }]);
});

test('format: „62 %“ / „aus“', () => {
  assert.equal(light.format(62), '62 %');
  assert.equal(light.format(0), 'aus');
});

test('matches: ±1 Schritt, 0 = aus', () => {
  assert.equal(light.matches(on(184), 72), true);
  assert.equal(light.matches(on(186), 72), true);
  assert.equal(light.matches(on(190), 72), false);
  assert.equal(light.matches(off(), 72), false);
  assert.equal(light.matches(off(), 0), true);
  assert.equal(light.matches(on(3), 0), false);
  assert.equal(light.matches(undefined, 0), false);
});

test('Rundreise: Aufruf -> HA-Helligkeit -> read liefert den Zielwert', () => {
  for (let v = 1; v <= 100; v++) {
    const b = Math.round((v * 255) / 100); // so rechnet HA brightness_pct um
    assert.equal(light.read(on(b)).value, v, 'v=' + v);
    assert.equal(light.matches(on(b), v), true);
  }
});
