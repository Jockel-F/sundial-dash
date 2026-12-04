// Erzeugt legacy-svg.json (SVG + label/state je Bestands-Szene). NUR vor Änderungen am Bestand ausführen: node test/fixtures/make-legacy.mjs
import { writeFileSync } from 'node:fs';
import { legacySnapshot } from './legacy-scenes.js';
const snap = legacySnapshot();
writeFileSync(new URL('./legacy-svg.json', import.meta.url), JSON.stringify(snap, null, 1));
console.log(Object.keys(snap).length, 'Einträge');
