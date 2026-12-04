// Steuerung climate (src/controls/climate.js) (Ziehen: Wertebereich, Schritte, Service-Aufrufe).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as ctl from '../src/controls/climate.js';
import { dragValue } from '../src/drag.js';

const st = (state, attributes = {}) => ({ state, attributes });
const heat = (extra = {}) => st('heat', { supported_features: 385, temperature: 21, current_temperature: 19.2, ...extra });

test('Schnittstelle vollständig', () => {
  for (const k of ['supports', 'read', 'preview', 'call', 'format', 'matches']) assert.equal(typeof ctl[k], 'function', k);
  assert.equal(ctl.span, 'step');
});

test('supports: Bit TARGET_TEMPERATURE in supported_features', () => {
  assert.equal(ctl.supports(heat()), true);
  assert.equal(ctl.supports(heat({ supported_features: 1 })), true);
  assert.equal(ctl.supports(heat({ supported_features: 2 })), false); // nur Bereich
  assert.equal(ctl.supports(heat({ supported_features: 384 })), false); // nur an/aus
  assert.equal(ctl.supports(heat({ supported_features: 0 })), false);
  assert.equal(ctl.supports(st('cool', { supported_features: 3, temperature: 22 })), true);
});

test('supports: ohne supported_features reicht temperature', () => {
  assert.equal(ctl.supports(st('heat', { temperature: 20 })), true);
  assert.equal(ctl.supports(st('heat', { temperature: 0 })), true);
  assert.equal(ctl.supports(st('heat', { current_temperature: 20 })), false);
  assert.equal(ctl.supports(st('heat', { temperature: null })), false);
  assert.equal(ctl.supports(st('heat')), false);
  assert.equal(ctl.supports({ state: 'heat' }), false);
});

test('supports: nicht bei off, unavailable, heat_cool-Bereich', () => {
  assert.equal(ctl.supports(st('off', { supported_features: 1, temperature: 21 })), false);
  assert.equal(ctl.supports(st('off', { temperature: 21 })), false);
  assert.equal(ctl.supports(st('unavailable', { supported_features: 1, temperature: 21 })), false);
  assert.equal(ctl.supports(st('heat_cool', { supported_features: 3, temperature: null, target_temp_low: 19, target_temp_high: 24 })), false);
  assert.equal(ctl.supports(st('heat_cool', { target_temp_low: 19, target_temp_high: 24 })), false);
  assert.equal(ctl.supports(st('heat_cool', { supported_features: 1, temperature: 21 })), true); // heat_cool mit Einzelwert
  assert.equal(ctl.supports(st('auto', { supported_features: 1, temperature: 21 })), true);
  assert.equal(ctl.supports(undefined), false);
});

test('read: Wert, Standardgrenzen 7–35, Schritt 0,5', () => {
  assert.deepEqual(ctl.read(heat()), { value: 21, min: 7, max: 35, step: 0.5, unit: '°C' });
  assert.equal(ctl.read(heat({ temperature: 21.3 })).value, 21.5);
  assert.equal(ctl.read(heat({ temperature: 21.2 })).value, 21);
  assert.equal(ctl.read(heat({ temperature: '22.5' })).value, 22.5);
});

test('read: min_temp/max_temp/target_temp_step aus den Attributen, begrenzt', () => {
  const a = { min_temp: 16, max_temp: 30, target_temp_step: 1 };
  assert.deepEqual(ctl.read(heat({ ...a, temperature: 22.4 })), { value: 22, min: 16, max: 30, step: 1, unit: '°C' });
  assert.equal(ctl.read(heat({ ...a, temperature: 35 })).value, 30);
  assert.equal(ctl.read(heat({ ...a, temperature: 5 })).value, 16);
  assert.equal(ctl.read(heat({ target_temp_step: 0.1, temperature: 21.26 })).value, 21.3);
  assert.equal(ctl.read(heat({ target_temp_step: 0 })).step, 0.5); // ungültig -> Standard
  assert.equal(ctl.read(heat({ min_temp: null, max_temp: undefined })).min, 7);
});

test('read: fehlende Attribute', () => {
  assert.deepEqual(ctl.read(st('heat', { supported_features: 1, current_temperature: 19.2 })), { value: 19, min: 7, max: 35, step: 0.5, unit: '°C' });
  assert.equal(ctl.read(st('heat', { supported_features: 1 })).value, 7);
  assert.equal(ctl.read(undefined).value, 7);
});

test('Ziehen mit dragValue: 12 px je Schritt, Grenzen', () => {
  const spec = (s) => ({ ...ctl.read(s), span: ctl.span });
  assert.equal(dragValue(21, 36, spec(heat()), 200), 22.5);
  assert.equal(dragValue(21, -24, spec(heat()), 200), 20);
  assert.equal(dragValue(21, 5, spec(heat()), 200), 21);
  assert.equal(dragValue(21, 1000, spec(heat({ max_temp: 25 })), 200), 25);
  assert.equal(dragValue(21, -1000, spec(heat()), 200), 7);
  const s1 = heat({ target_temp_step: 1, min_temp: 16, max_temp: 30 });
  assert.equal(dragValue(21, 36, spec(s1), 200), 24);
  assert.equal(dragValue(21, 1000, spec(s1), 200), 30);
});

test('preview: nur temperature = v', () => {
  assert.deepEqual(ctl.preview(heat(), 22.5), { attributes: { temperature: 22.5 } });
});

test('call: climate.set_temperature', () => {
  assert.deepEqual(ctl.call('climate.h', 22.5), ['climate', 'set_temperature', { entity_id: 'climate.h', temperature: 22.5 }]);
  assert.deepEqual(ctl.call('climate.ac', 18), ['climate', 'set_temperature', { entity_id: 'climate.ac', temperature: 18 }]);
});

test('format: „21,5 °C“ mit Komma, Stellen nach Schritt', () => {
  assert.equal(ctl.format(21.5, heat()), '21,5 °C');
  assert.equal(ctl.format(21, heat()), '21,0 °C');
  assert.equal(ctl.format(22, heat({ target_temp_step: 1 })), '22 °C');
  assert.equal(ctl.format(21.5), '21,5 °C');
});

test('matches: ±1 Schritt', () => {
  assert.equal(ctl.matches(heat({ temperature: 22.5 }), 22.5), true);
  assert.equal(ctl.matches(heat({ temperature: 22 }), 22.5), true);
  assert.equal(ctl.matches(heat({ temperature: 23 }), 22.5), true);
  assert.equal(ctl.matches(heat({ temperature: 21.5 }), 22.5), false);
  assert.equal(ctl.matches(heat({ temperature: 21, target_temp_step: 1 }), 22), true);
  assert.equal(ctl.matches(heat({ temperature: 20, target_temp_step: 1 }), 22), false);
  assert.equal(ctl.matches(st('heat'), 21), false);
  assert.equal(ctl.matches(st('unavailable', { temperature: 21 }), 21), false);
  assert.equal(ctl.matches(undefined, 21), false);
});

test('Rundreise: Aufruf -> HA-State -> read/matches liefern den Zielwert', () => {
  for (let v = 7; v <= 35; v += 0.5) {
    const s = heat({ temperature: v });
    assert.equal(ctl.read(s).value, v, 'v=' + v);
    assert.equal(ctl.matches(s, v), true);
  }
});
