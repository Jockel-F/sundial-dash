// Steuerung Ventilator (src/controls/fan.js) (Ziehen: Wertebereich, Schritte, Service-Aufrufe).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as fan from '../src/controls/fan.js';
import { dragValue } from '../src/drag.js';
import { controlFor } from '../src/controls/index.js';

const STEP3 = 100 / 3; // wie HA bei 3 Stufen: 33.333333333333336
const on = (percentage, extra = {}) => ({ state: 'on', attributes: { supported_features: 1, percentage, ...extra } });
const off = (extra = {}) => ({ state: 'off', attributes: { supported_features: 1, percentage: 0, ...extra } });

test('Schnittstelle vollständig', () => {
  for (const k of ['supports', 'read', 'preview', 'call', 'format', 'matches']) assert.equal(typeof fan[k], 'function', k);
  assert.equal(fan.span, 'percent');
});

test('supports: SET_SPEED in supported_features, sonst percentage vorhanden', () => {
  assert.equal(fan.supports(on(50)), true);
  assert.equal(fan.supports(off({ supported_features: 1 | 2 | 16 | 32 })), true);
  assert.equal(fan.supports(on(50, { supported_features: 2 | 16 | 32 })), false, 'ohne SET_SPEED, trotz percentage');
  assert.equal(fan.supports({ state: 'on', attributes: { percentage: 40 } }), true, 'Attribut fehlt, percentage da');
  assert.equal(fan.supports({ state: 'off', attributes: { percentage: 0 } }), true);
  assert.equal(fan.supports({ state: 'on', attributes: {} }), false, 'weder Attribut noch percentage');
  assert.equal(fan.supports({ state: 'on', attributes: { percentage: null } }), false);
  assert.equal(fan.supports({ state: 'on' }), false);
  assert.equal(fan.supports({ state: 'unavailable', attributes: { supported_features: 1, percentage: 50 } }), false);
  assert.equal(fan.supports(undefined), false);
});

test('controlFor: fan-Domain, unavailable und ohne SET_SPEED -> null', () => {
  assert.equal(controlFor('fan.a', on(50)), fan);
  assert.equal(controlFor('fan.a', { state: 'unavailable', attributes: { supported_features: 1 } }), null);
  assert.equal(controlFor('fan.a', { state: 'on', attributes: { supported_features: 0 } }), null);
});

test('read: Wert, Grenzen, Schritt 1', () => {
  assert.deepEqual(fan.read(on(60)), { value: 60, min: 0, max: 100, step: 1, unit: '%' });
  assert.equal(fan.read(on(100)).value, 100);
  assert.equal(fan.read(on(0)).value, 0);
  assert.equal(fan.read(off()).value, 0, 'aus = 0, auch wenn percentage noch gesetzt ist');
  assert.equal(fan.read(off({ percentage: 70 })).value, 0);
  assert.equal(fan.read({ state: 'on', attributes: { supported_features: 1 } }).value, 100, 'an ohne percentage');
  assert.equal(fan.read({ state: 'on', attributes: { percentage: null } }).value, 100);
  assert.equal(fan.read(undefined).value, 0);
  assert.equal(fan.read(on(150)).value, 100, 'begrenzt');
  assert.equal(fan.read(on(60, { percentage_step: 0 })).step, 1, 'ungültiger Schritt -> 1');
  assert.equal(fan.read(on(60, { percentage_step: 'x' })).step, 1);
});

test('read: percentage_step 33,33 (3 Stufen) legt den Wert aufs Raster', () => {
  const r = fan.read(on(33, { percentage_step: STEP3 }));
  assert.equal(r.step, STEP3);
  assert.ok(Math.abs(r.value - STEP3) < 1e-9);
  assert.ok(Math.abs(fan.read(on(66, { percentage_step: STEP3 })).value - 2 * STEP3) < 1e-9);
  assert.equal(fan.read(on(100, { percentage_step: STEP3 })).value, 100);
  assert.equal(fan.read(off({ percentage_step: STEP3 })).value, 0);
  assert.equal(fan.read(on(50, { percentage_step: 25 })).value, 50);
});

test('Ziehen mit 3 Stufen rastet auf 0/33/66/100 ein', () => {
  const spec = { ...fan.read(off({ percentage_step: STEP3 })), span: fan.span };
  const at = (dx) => fan.call('fan.a', dragValue(0, dx, spec, 200))[2].percentage;
  assert.equal(at(40), 0);
  assert.equal(at(100), 33);
  assert.equal(at(150), 33);
  assert.equal(at(260), 66);
  assert.equal(at(380), 100);
  assert.equal(at(900), 100);
  assert.equal(at(-100), 0);
  assert.equal(fan.format(dragValue(0, 260, spec, 200)), '66 %');
});

test('preview: percentage = v (ganze Prozent), state on/off', () => {
  assert.deepEqual(fan.preview(off(), 60), { state: 'on', attributes: { percentage: 60 } });
  assert.deepEqual(fan.preview(on(60), 0), { state: 'off', attributes: { percentage: 0 } });
  assert.deepEqual(fan.preview(on(60), 100), { state: 'on', attributes: { percentage: 100 } });
  assert.deepEqual(fan.preview(off(), 2 * STEP3), { state: 'on', attributes: { percentage: 66 } });
  assert.deepEqual(fan.preview(off(), 3 * STEP3), { state: 'on', attributes: { percentage: 100 } });
});

test('call: fan.set_percentage, 0 schaltet aus', () => {
  assert.deepEqual(fan.call('fan.a', 60), ['fan', 'set_percentage', { entity_id: 'fan.a', percentage: 60 }]);
  assert.deepEqual(fan.call('fan.a', 0), ['fan', 'set_percentage', { entity_id: 'fan.a', percentage: 0 }]);
  assert.deepEqual(fan.call('fan.a', 100), ['fan', 'set_percentage', { entity_id: 'fan.a', percentage: 100 }]);
  assert.deepEqual(fan.call('fan.a', STEP3), ['fan', 'set_percentage', { entity_id: 'fan.a', percentage: 33 }]);
  assert.deepEqual(fan.call('fan.a', 2 * STEP3), ['fan', 'set_percentage', { entity_id: 'fan.a', percentage: 66 }]);
});

test('format: „60 %“ / „aus“', () => {
  assert.equal(fan.format(60), '60 %');
  assert.equal(fan.format(100), '100 %');
  assert.equal(fan.format(0), 'aus');
  assert.equal(fan.format(STEP3), '33 %');
});

test('matches: ±1 Schritt, 0 = aus', () => {
  assert.equal(fan.matches(on(60), 60), true);
  assert.equal(fan.matches(on(61), 60), true);
  assert.equal(fan.matches(on(63), 60), false);
  assert.equal(fan.matches(off(), 60), false);
  assert.equal(fan.matches(off(), 0), true);
  assert.equal(fan.matches(on(5), 0), false);
  assert.equal(fan.matches(undefined, 0), false);
  assert.equal(fan.matches(on(66, { percentage_step: STEP3 }), 2 * STEP3), true);
  assert.equal(fan.matches(on(100, { percentage_step: STEP3 }), 100), true);
});

test('Rundreise 3 Stufen: Aufruf -> HA-Stufe -> HA-percentage -> read liefert den Rasterwert', () => {
  for (let k = 1; k <= 3; k++) {
    const v = k * STEP3 > 100 ? 100 : k * STEP3;
    const sent = fan.call('fan.a', v)[2].percentage;
    const level = Math.ceil((sent * 3) / 100); // HA: percentage_to_ranged_value + ceil
    assert.equal(level, k, 'Stufe ' + k);
    const back = Math.floor((level * 100) / 3); // HA: ranged_value_to_percentage
    const s = on(back, { percentage_step: STEP3 });
    assert.ok(Math.abs(fan.read(s).value - v) < 1e-6, 'k=' + k);
    assert.equal(fan.matches(s, v), true);
  }
});
