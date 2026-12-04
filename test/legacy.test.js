// Bestands-Szenen müssen zeichengleich zum Snapshot vor M4 (test/fixtures/legacy-svg.json) bleiben.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const expected = JSON.parse(readFileSync(new URL('./fixtures/legacy-svg.json', import.meta.url), 'utf8'));
// Kalender und Tonnen hängen vom Datum ab: Uhr auf den Tag der Snapshot-Erzeugung (01.12.2026) stellen.
mock.timers.enable({ apis: ['Date'], now: new Date(2026, 11, 1, 12).getTime() });
const { legacySnapshot } = await import('./fixtures/legacy-scenes.js');
const actual = legacySnapshot();
mock.timers.reset();

test('Snapshot deckt dieselben Szenen ab', () => {
  assert.deepEqual(Object.keys(actual), Object.keys(expected));
});

for (const [key, e] of Object.entries(expected)) {
  test('zeichengleich: ' + key, () => {
    const a = actual[key];
    assert.equal(a.svg, e.svg);
    assert.deepEqual({ ...a, svg: 0 }, { ...e, svg: 0 });
  });
}
