// Ziehen in der Galerie, datengetrieben aus SD_DRAG_CASES (dev/scenes/drag-<domain>.js):
//   NODE_PATH=$(npm root -g) node test/drag.mjs        (npm run test:drag)
// Mit SD_BUNDLE=/tmp/sd-<id>.js wird statt dist/sundial-dash.js ein eigenes Bundle geladen.
// Maus: page.mouse in 10 Schritten. Touch: CDP Input.dispatchTouchEvent (Best-Effort, echtes Scrollen ist so nicht nachstellbar).
// Die geprüfte Kachel wird fest auf 200 px Breite gesetzt (100 % ≙ 400 px, E2).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
const { chromium } = createRequire(import.meta.url)('playwright');

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1400, height: 900 }, hasTouch: true });
const page = await context.newPage();
if (process.env.SD_BUNDLE) {
  const bundle = readFileSync(resolve(process.env.SD_BUNDLE), 'utf8');
  await page.route('**/dist/sundial-dash.js', (r) => r.fulfill({ contentType: 'application/javascript', body: bundle }));
}
const url = pathToFileURL(resolve('dev/gallery.html')).href;
/* Wartet auf einen Zustand in der Seite (Polling, max. timeout ms) statt fester Pause; true = eingetreten */
const settle = (fn, arg, timeout = 3000) => page.waitForFunction(fn, arg, { timeout }).then(() => true, () => false);
const valHidden = () => getComputedStyle(document.querySelector('#probe sundial-dash-icon-card').shadowRoot.querySelector('.val')).display === 'none';
const cdp = await context.newCDPSession(page);

await page.goto(url);
const cases = await page.evaluate(() => globalThis.SD_DRAG_CASES || []);
let ok = 0, failed = 0, warned = 0;

/* Kachel der Szene suchen, fest positionieren und auf den Szenenzustand schalten */
async function setup(c) {
  await page.goto(url);
  await page.evaluate((c) => {
    window.SD_EVENTS = [];
    window.addEventListener('hass-more-info', (e) => window.SD_EVENTS.push(e.detail.entityId));
    const cell = [...document.querySelectorAll('#grid .cell')].find((x) => x.querySelector('sundial-dash-icon-card')._config.name === c.scene);
    if (!cell) throw new Error('Szene fehlt: ' + c.scene);
    cell.id = 'probe';
    Object.assign(cell.style, { position: 'fixed', left: '600px', top: '200px', width: '210px', zIndex: 10, boxSizing: 'border-box' });
    for (let k = 0; k < 20 && cell.querySelector('small').textContent !== c.state; k++) cell.dispatchEvent(new MouseEvent('click', { bubbles: false }));
    if (cell.querySelector('small').textContent !== c.state) throw new Error('Zustand fehlt: ' + c.state);
    window.SD_CALLS.length = 0;
    window.SD_MOCK_HA.fail = !!c.fail;
  }, c);
  const box = await page.locator('#probe ha-card').boundingBox();
  if (Math.round(box.width) !== 200) throw new Error('Kachelbreite ' + box.width + ' statt 200 px');
  return box;
}
const probe = () => page.evaluate(() => {
  const card = document.querySelector('#probe sundial-dash-icon-card');
  const val = card.shadowRoot.querySelector('.val');
  return {
    calls: window.SD_CALLS.map((x) => [x.domain, x.service, x.data]),
    overlay: getComputedStyle(val).display === 'none' ? null : val.textContent,
    dragging: card.hasAttribute('data-dragging'), drag: card.hasAttribute('data-drag'),
    label: card.shadowRoot.querySelector('.st').textContent, scene: document.querySelector('#probe small').textContent,
    events: window.SD_EVENTS,
  };
});

async function run(c) {
  const box = await setup(c);
  const errs = [];
  const expect = (cond, msg) => { if (!cond) errs.push(msg); };
  const x0 = c.dx < 0 ? box.x + box.width - 30 : box.x + 30, y0 = box.y + 50;
  const want = c.call ? 1 : 0;
  if (c.kind === 'drag') {
    await page.mouse.move(x0, y0);
    await page.mouse.down();
    for (let k = 1; k <= 10; k++) await page.mouse.move(x0 + (c.dx * k) / 10, y0 + (c.dy * k) / 10);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const mid = await probe();
    expect(mid.calls.length === 0, `Aufruf während des Ziehens: ${JSON.stringify(mid.calls)}`);
    expect(mid.overlay === (c.overlay ?? null), `Wert-Anzeige beim Ziehen „${mid.overlay}“ statt „${c.overlay ?? null}“`);
    expect(mid.dragging === !!c.overlay, `data-dragging ${mid.dragging}`);
    if (c.overlay && !c.fail) expect(mid.label === c.label, `Vorschau-Label „${mid.label}“ statt „${c.label}“`);
    await page.mouse.up();
    const up = await probe();
    expect(up.calls.length === want, `${up.calls.length} Aufrufe direkt nach dem Loslassen statt ${want}`);
    if (c.call) {
      expect(isDeepStrictEqual(up.calls[0], c.call), `Aufruf ${JSON.stringify(up.calls[0])} statt ${JSON.stringify(c.call)}`);
      expect(!up.dragging, 'data-dragging nach dem Loslassen');
      expect(up.scene === c.state, `click nach dem Ziehen nicht verschluckt (Szene „${up.scene}“)`);
      // Mock antwortet erst nach 300 ms: direkt nach dem Loslassen ist die Vorschau noch da
      const hold = await probe();
      if (!c.fail) expect(hold.label === c.label, `Vorschau vor der Antwort nicht gehalten („${hold.label}“)`);
    }
    // Warten, bis der Aufruf beantwortet ist (Ergebnis steht im Protokoll)
    const answered = await settle(() => window.SD_CALLS.every((x) => x.result !== 'offen'), null);
    expect(answered, 'Aufruf wurde nie beantwortet');
    if (c.after) expect(await settle((t) => {
      const v = document.querySelector('#probe sundial-dash-icon-card').shadowRoot.querySelector('.val');
      return v.textContent === t && getComputedStyle(v).display !== 'none';
    }, c.after), `Wert-Anzeige nach der Antwort ohne „${c.after}“`);
    const end = await probe();
    expect(end.calls.length === want, `${end.calls.length} Aufrufe insgesamt statt ${want}`);
    if (c.label) expect(end.label === c.label, `Label nach der Antwort „${end.label}“ statt „${c.label}“`);
    if (c.after) expect(end.overlay === c.after, `Wert-Anzeige nach der Antwort „${end.overlay}“ statt „${c.after}“`);
    if (c.overlay) expect(await settle(valHidden, null), 'Wert-Anzeige verschwindet nicht');
  } else if (c.kind === 'tap') {
    await page.mouse.click(box.x + box.width / 2, y0);
    const p = await probe();
    expect(p.scene === c.nextState, `Tippen: Szene „${p.scene}“ statt „${c.nextState}“`);
    expect(p.calls.length === 0, 'Tippen löst Aufruf aus');
    expect(p.events.length === 0, 'Tippen löst more-info aus');
  } else if (c.kind === 'hold') {
    await page.mouse.move(box.x + box.width / 2, y0);
    await page.mouse.down();
    await settle(() => window.SD_EVENTS.length > 0, null); // Halten (500 ms) hat more-info ausgelöst
    await page.mouse.up();
    const p = await probe();
    expect(isDeepStrictEqual(p.events, [c.moreInfo]), `Halten: more-info ${JSON.stringify(p.events)}`);
    expect(p.calls.length === 0, 'Halten löst Aufruf aus');
  } else if (c.kind === 'touch') {
    const pt = (k) => [{ x: x0 + (c.dx * k) / 10, y: y0 + (c.dy * k) / 10, id: 1 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(0) });
    for (let k = 1; k <= 10; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(k) });
    const mid = await probe();
    expect(mid.calls.length === 0, 'Touch: Aufruf während des Ziehens');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await settle(() => window.SD_CALLS.every((x) => x.result !== 'offen'), null);
    const p = await probe();
    expect(p.calls.length === want, `Touch: ${p.calls.length} Aufrufe statt ${want}`);
    if (c.call && p.calls.length) expect(isDeepStrictEqual(p.calls[0], c.call), `Touch: Aufruf ${JSON.stringify(p.calls[0])}`);
  }
  return errs;
}

for (const c of cases) {
  let errs;
  try { errs = await run(c); } catch (e) { errs = [e.message]; }
  if (!errs.length) { ok++; console.log('ok      ', c.name); continue; }
  if (c.bestEffort) { warned++; console.log('Hinweis ', c.name, '–', errs.join('; ')); continue; }
  failed++; console.log('FEHLER  ', c.name, '–', errs.join('; '));
}
await browser.close();
console.log(`\n${cases.length} Fälle: ${ok} ok, ${failed} Fehler${warned ? `, ${warned} Best-Effort-Hinweis(e)` : ''}`);
process.exit(failed || !cases.length ? 1 : 0);
