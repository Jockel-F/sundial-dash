// Gesten-Controller und Ziehen-Mathematik (src/drag.js), ohne Browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dragValue, roundStep, classify, previewHass, previewSettled, Gesture, HOLD_MS, PREVIEW_HOLD_MS, PX_PER_STEP } from '../src/drag.js';
import * as light from '../src/controls/light.js';
import { controlFor, CONTROLS } from '../src/controls/index.js';

const pct = { min: 0, max: 100, step: 1, span: 'percent' };
const temp = { min: 7, max: 35, step: 0.5, span: 'step' };

test('dragValue: Prozent – 100 % ≙ 2 × Kachelbreite, relativ zum Startwert', () => {
  assert.equal(dragValue(0, 288, pct, 200), 72);
  assert.equal(dragValue(80, -200, pct, 200), 30);
  assert.equal(dragValue(50, 0, pct, 200), 50);
  assert.equal(dragValue(10, 400, pct, 200), 100); // Grenze oben
  assert.equal(dragValue(80, -360, pct, 200), 0);  // Grenze unten
  assert.equal(dragValue(0, 1, pct, 200), 0);      // 0,25 % -> gerundet
  assert.equal(dragValue(0, 3, pct, 200), 1);      // 0,75 % -> 1
  assert.equal(dragValue(0, 144, pct, 100), 72);   // schmale Kachel: kürzerer Weg
});

test('dragValue: Schritte – 1 Schritt je 12 px, Rundung auf den Schritt, min/max', () => {
  assert.equal(PX_PER_STEP, 12);
  assert.equal(dragValue(21, 12, temp, 200), 21.5);
  assert.equal(dragValue(21, 36, temp, 200), 22.5);
  assert.equal(dragValue(21, -17, temp, 200), 20.5); // -1,42 Schritte -> -1
  assert.equal(dragValue(21, 5, temp, 200), 21);
  assert.equal(dragValue(34, 120, temp, 200), 35);
  assert.equal(dragValue(8, -120, temp, 200), 7);
  assert.equal(dragValue(20, 12, { min: 7, max: 35, step: 1, span: 'step' }, 200), 21);
});

test('roundStep: keine Gleitkomma-Reste', () => {
  assert.equal(roundStep(21.49999, { step: 0.5 }), 21.5);
  assert.equal(roundStep(0.1 + 0.2, { step: 0.1 }), 0.3);
  assert.equal(roundStep(150, { min: 0, max: 100, step: 1 }), 100);
});

test('classify: Schwelle (Touch 10 px, Maus 4 px) und Achsensperre 1,5 ×', () => {
  assert.equal(classify(3, 0, 'mouse'), null);
  assert.equal(classify(4, 0, 'mouse'), 'drag');
  assert.equal(classify(9, 0, 'touch'), null);
  assert.equal(classify(10, 0, 'touch'), 'drag');
  assert.equal(classify(15, 10, 'touch'), 'move'); // 15 ist nicht > 1,5 × 10
  assert.equal(classify(16, 10, 'touch'), 'drag');
  assert.equal(classify(2, 30, 'mouse'), 'move');  // senkrecht -> kein Ziehen
  assert.equal(classify(0, -20, 'touch', 'y'), 'drag'); // drag_axis: y
  assert.equal(classify(20, 0, 'touch', 'y'), 'move');
});

test('previewHass: nur die eine Entität überschrieben, Original unverändert', () => {
  const s = { 'light.a': { entity_id: 'light.a', state: 'off', attributes: { rgb_color: [1, 2, 3] } }, 'sensor.b': { entity_id: 'sensor.b', state: '5', attributes: {} } };
  const hass = { states: s, callService() {}, language: 'de' };
  const h = previewHass(hass, 'light.a', light.preview(s['light.a'], 40));
  assert.equal(h.states['light.a'].state, 'on');
  assert.equal(h.states['light.a'].attributes.brightness, 102);
  assert.deepEqual(h.states['light.a'].attributes.rgb_color, [1, 2, 3]);
  assert.equal(h.states['sensor.b'], s['sensor.b']);
  assert.equal(h.callService, hass.callService);
  assert.equal(h.language, 'de');
  assert.equal(s['light.a'].state, 'off');
  assert.equal(s['light.a'].attributes.brightness, undefined);
  assert.equal(hass.states, s);
});

test('previewSettled (E5): hält bis passender State, 5 s oder Fehler', () => {
  const p = { value: 72, since: 1000 };
  const old = { state: 'off', attributes: {} };
  assert.equal(previewSettled(p, old, light, 1300), false);                                            // alter State: Vorschau bleibt
  assert.equal(previewSettled(p, { state: 'on', attributes: { brightness: 140 } }, light, 1300), false); // anderer Wert (55 %)
  assert.equal(previewSettled(p, { state: 'on', attributes: { brightness: 184 } }, light, 1300), true);  // 72 %
  assert.equal(previewSettled(p, { state: 'on', attributes: { brightness: 186 } }, light, 1300), true);  // 73 % (±1 Schritt)
  assert.equal(previewSettled(p, old, light, 1000 + PREVIEW_HOLD_MS - 1), false);
  assert.equal(previewSettled(p, old, light, 1000 + PREVIEW_HOLD_MS), true);                           // Zeitablauf
  assert.equal(previewSettled({ ...p, failed: true }, old, light, 1001), true);
  assert.equal(previewSettled(p, undefined, light, 1300), false);
});

test('controlFor (E7): Domain mit Steuerung, unterstützt, nicht unavailable', () => {
  assert.equal(controlFor('light.a', { state: 'on', attributes: {} }), CONTROLS.light);
  assert.equal(controlFor('light.a', { state: 'off', attributes: {} }), CONTROLS.light);
  assert.equal(controlFor('light.a', { state: 'unavailable', attributes: {} }), null);
  assert.equal(controlFor('light.a', { state: 'on', attributes: { supported_color_modes: ['onoff'] } }), null);
  assert.equal(controlFor('switch.a', { state: 'on', attributes: {} }), null);
  assert.equal(controlFor('climate.a', { state: 'heat', attributes: { temperature: 21 } }), CONTROLS.climate);
  assert.equal(controlFor('climate.a', { state: 'off', attributes: { temperature: 21 } }), null);
  assert.equal(controlFor('light.a', undefined), null);
  assert.equal(controlFor(undefined, { state: 'on', attributes: {} }), null);
  assert.deepEqual(Object.keys(CONTROLS).sort(), ['climate', 'cover', 'fan', 'light']);
});

/* Gesten-Controller mit einem Schein-Element */
function fakeEl() {
  const ls = {};
  return {
    captured: null,
    addEventListener(n, f) { (ls[n] ||= []).push(f); },
    setPointerCapture(id) { this.captured = id; },
    fire(n, o = {}) {
      const e = { pointerId: 1, pointerType: 'mouse', clientX: 0, clientY: 0, cancelable: true, prevented: false, preventDefault() { this.prevented = true; }, stopPropagation() {}, ...o };
      (ls[n] || []).forEach((f) => f(e));
      return e;
    },
  };
}
function setup(opts = {}) {
  const el = fakeEl();
  const log = [];
  new Gesture(el, {
    canDrag: () => opts.canDrag ?? true, axis: () => opts.axis || 'x',
    onHold: () => log.push('hold'), onTap: () => log.push('tap'),
    onStart: () => log.push('start'), onMove: (d) => log.push('move:' + d), onEnd: (d) => log.push('end:' + d), onCancel: () => log.push('cancel'),
  });
  return { el, log };
}

test('Gesture: Tippen wie bisher (click ohne Halten -> tap)', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { el, log } = setup();
  el.fire('pointerdown'); el.fire('pointerup'); el.fire('click');
  assert.deepEqual(log, ['tap']);
});

test('Gesture: Halten 500 ms -> hold, folgender click ohne tap', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { el, log } = setup();
  el.fire('pointerdown'); t.mock.timers.tick(HOLD_MS - 1); assert.deepEqual(log, []);
  t.mock.timers.tick(1); el.fire('pointerup'); el.fire('click');
  assert.deepEqual(log, ['hold']);
});

test('Gesture: pointerleave bricht Halten ab (wie bisher)', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { el, log } = setup({ canDrag: false });
  el.fire('pointerdown'); el.fire('pointerleave'); t.mock.timers.tick(HOLD_MS + 10);
  assert.deepEqual(log, []);
});

test('Gesture: waagerecht ziehen -> start/move/end, Pointer-Capture, Halten aus, click verschluckt', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { el, log } = setup();
  el.fire('pointerdown', { clientX: 100, clientY: 50 });
  el.fire('pointermove', { clientX: 102, clientY: 50 }); // unter Schwelle
  assert.deepEqual(log, []);
  const e = el.fire('pointermove', { clientX: 110, clientY: 51 });
  assert.equal(e.prevented, true);
  assert.equal(el.captured, 1);
  el.fire('pointermove', { clientX: 160, clientY: 52 });
  t.mock.timers.tick(HOLD_MS + 10); // kein Halten während des Ziehens
  el.fire('pointerup', { clientX: 180, clientY: 52 });
  el.fire('click');
  assert.deepEqual(log, ['start', 'move:10', 'move:60', 'end:80']);
  el.fire('pointerdown'); el.fire('pointerup'); el.fire('click'); // nächstes Tippen wieder normal
  assert.deepEqual(log.slice(-1), ['tap']);
});

test('Gesture: senkrecht -> kein Ziehen, auch nicht, wenn danach waagerecht', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { el, log } = setup();
  el.fire('pointerdown', { clientX: 100, clientY: 50, pointerType: 'touch' });
  el.fire('pointermove', { clientX: 102, clientY: 70, pointerType: 'touch' });
  el.fire('pointermove', { clientX: 160, clientY: 70, pointerType: 'touch' });
  el.fire('pointercancel', { pointerType: 'touch' });
  assert.deepEqual(log, []);
});

test('Gesture: pointercancel während des Ziehens -> cancel, kein end', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { el, log } = setup();
  el.fire('pointerdown', { clientX: 0, pointerType: 'touch' });
  el.fire('pointermove', { clientX: 30, pointerType: 'touch' });
  el.fire('pointercancel', { pointerType: 'touch' });
  assert.deepEqual(log, ['start', 'move:30', 'cancel']);
});

test('Gesture: nicht ziehbar -> Bewegung ändert nichts (Halten wie bisher)', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { el, log } = setup({ canDrag: false });
  el.fire('pointerdown', { clientX: 0 });
  el.fire('pointermove', { clientX: 80 });
  t.mock.timers.tick(HOLD_MS);
  el.fire('pointerup', { clientX: 80 }); el.fire('click');
  assert.deepEqual(log, ['hold']);
});

test('Gesture: drag_axis y – nach oben = mehr', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { el, log } = setup({ axis: 'y' });
  el.fire('pointerdown', { clientY: 100 });
  el.fire('pointermove', { clientY: 70 });
  el.fire('pointerup', { clientY: 60 });
  assert.deepEqual(log, ['start', 'move:30', 'end:40']);
});
