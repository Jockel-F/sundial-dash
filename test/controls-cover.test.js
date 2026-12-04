// Steuerung cover (src/controls/cover.js) (Ziehen: Wertebereich, Schritte, Service-Aufrufe).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as ctl from '../src/controls/cover.js';
import { controlFor } from '../src/controls/index.js';
import { previewHass } from '../src/drag.js';
import { render } from '../src/icons/cover.js';

const cv = (state, attributes = {}) => ({ state, attributes });
const SET = 15; // OPEN|CLOSE|SET_POSITION|STOP

test('Schnittstelle vollständig', () => {
  for (const k of ['supports', 'read', 'preview', 'call', 'format', 'matches']) assert.equal(typeof ctl[k], 'function', k);
  assert.equal(ctl.span, 'percent');
});

test('supports: Bit SET_POSITION (4) in supported_features', () => {
  assert.equal(ctl.supports(cv('open', { supported_features: 4 })), true);
  assert.equal(ctl.supports(cv('closed', { supported_features: SET, current_position: 0 })), true);
  assert.equal(ctl.supports(cv('open', { supported_features: 7 })), true);
  assert.equal(ctl.supports(cv('open', { supported_features: 3, current_position: 50 })), false); // nur auf/zu
  assert.equal(ctl.supports(cv('open', { supported_features: 0, current_position: 50 })), false);
  assert.equal(ctl.supports(cv('open', { supported_features: 8 + 3 })), false); // STOP, kein SET_POSITION
});

test('supports: ohne supported_features entscheidet current_position', () => {
  assert.equal(ctl.supports(cv('open', { current_position: 40 })), true);
  assert.equal(ctl.supports(cv('closed', { current_position: 0 })), true);
  assert.equal(ctl.supports(cv('open', {})), false);
  assert.equal(ctl.supports(cv('open')), false);
  assert.equal(ctl.supports({ state: 'open' }), false);
  assert.equal(ctl.supports(undefined), false);
});

test('supports: nicht bei unavailable/unknown', () => {
  assert.equal(ctl.supports(cv('unavailable', { supported_features: SET, current_position: 50 })), false);
  assert.equal(ctl.supports(cv('unknown', { supported_features: SET, current_position: 50 })), false);
  assert.equal(controlFor('cover.x', cv('unknown', { current_position: 50 })), null);
  assert.equal(controlFor('cover.x', cv('open', { current_position: 50 })), ctl);
});

test('read: current_position 0–100, Schritt 1, Begrenzung', () => {
  assert.deepEqual(ctl.read(cv('open', { current_position: 40 })), { value: 40, min: 0, max: 100, step: 1, unit: '%' });
  assert.equal(ctl.read(cv('closed', { current_position: 0 })).value, 0);
  assert.equal(ctl.read(cv('open', { current_position: 100 })).value, 100);
  assert.equal(ctl.read(cv('open', { current_position: 140 })).value, 100);
  assert.equal(ctl.read(cv('closed', { current_position: -5 })).value, 0);
  assert.equal(ctl.read(cv('open', { current_position: 40.4 })).value, 40);
  assert.equal(ctl.read(cv('opening', { current_position: 30 })).value, 30);
});

test('read: ohne current_position aus dem Zustand', () => {
  assert.equal(ctl.read(cv('open', { supported_features: 4 })).value, 100);
  assert.equal(ctl.read(cv('closed', { supported_features: 4 })).value, 0);
  assert.equal(ctl.read(cv('opening', { supported_features: 4 })).value, 50);
  assert.equal(ctl.read(cv('open', { current_position: 'x' })).value, 100);
  assert.equal(ctl.read(undefined).value, 50);
});

test('preview: current_position = v, state open/closed', () => {
  assert.deepEqual(ctl.preview(cv('closed', { current_position: 0 }), 40), { state: 'open', attributes: { current_position: 40 } });
  assert.deepEqual(ctl.preview(cv('open', { current_position: 100 }), 0), { state: 'closed', attributes: { current_position: 0 } });
  assert.deepEqual(ctl.preview(cv('closing', { current_position: 70 }), 100), { state: 'open', attributes: { current_position: 100 } });
  assert.deepEqual(ctl.preview(cv('open', { current_position: 3 }), 1), { state: 'open', attributes: { current_position: 1 } });
});

test('call: set_cover_position mit position', () => {
  assert.deepEqual(ctl.call('cover.a', 40), ['cover', 'set_cover_position', { entity_id: 'cover.a', position: 40 }]);
  assert.deepEqual(ctl.call('cover.a', 0), ['cover', 'set_cover_position', { entity_id: 'cover.a', position: 0 }]);
  assert.deepEqual(ctl.call('cover.a', 100), ['cover', 'set_cover_position', { entity_id: 'cover.a', position: 100 }]);
});

test('format: „40 % offen“ / „zu“ / „offen“', () => {
  assert.equal(ctl.format(40), '40 % offen');
  assert.equal(ctl.format(1), '1 % offen');
  assert.equal(ctl.format(99), '99 % offen');
  assert.equal(ctl.format(0), 'zu');
  assert.equal(ctl.format(100), 'offen');
});

test('matches: ±1, ohne Position nach Zustand, offline nie', () => {
  assert.equal(ctl.matches(cv('open', { current_position: 40 }), 40), true);
  assert.equal(ctl.matches(cv('open', { current_position: 41 }), 40), true);
  assert.equal(ctl.matches(cv('open', { current_position: 42 }), 40), false);
  assert.equal(ctl.matches(cv('closed', { current_position: 0 }), 0), true);
  assert.equal(ctl.matches(cv('open', { current_position: 100 }), 100), true);
  assert.equal(ctl.matches(cv('closed', {}), 0), true);
  assert.equal(ctl.matches(cv('open', {}), 100), true);
  assert.equal(ctl.matches(cv('open', {}), 40), false);
  assert.equal(ctl.matches(cv('unavailable', { current_position: 40 }), 40), false);
  assert.equal(ctl.matches(undefined, 0), false);
});

test('Rundreise 0–100: preview -> read/matches, Icon-Label folgt der Vorschau (Rollo und Garagentor)', () => {
  const hass = { states: { 'cover.a': { entity_id: 'cover.a', ...cv('closed', { supported_features: SET, current_position: 0 }) } } };
  for (const variant of [undefined, 'garage']) {
    for (let v = 0; v <= 100; v++) {
      const h = previewHass(hass, 'cover.a', ctl.preview(hass.states['cover.a'], v));
      const s = h.states['cover.a'];
      assert.equal(ctl.read(s).value, v);
      assert.equal(ctl.matches(s, v), true);
      const r = render(h, { entity: 'cover.a', variant }, 't');
      assert.equal(r.label, ctl.format(v), `variant=${variant} v=${v}`);
    }
  }
});
