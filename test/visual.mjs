// Visueller Vergleich der Galerie, ein Foto pro Kachel und Zustand:
//   NODE_PATH=$(npm root -g) node test/visual.mjs <ausgabeordner> [theme]
// Ohne Theme werden alle Themes aufgenommen (Unterordner je Theme). Animationen werden bei 700 ms eingefroren.
// Dateiname: <icon>-<name>-<zustand>-<variante>.png (Tonnen: Tonnenvariante der Galerie, sonst cfg.variant oder "std").
// Mit SD_BUNDLE=/tmp/sd-<id>.js wird statt dist/sundial-dash.js ein eigenes Bundle geladen (Parallelarbeit, kein Build nach dist/).
// Mit ONLY=Straßenrand,... Tonnenvarianten einschränken. Mit SD_DATE=2026-12-01 läuft die Galerie mit fester Uhr
// (Kalender und Tonnen hängen vom Datum ab; für Vergleiche mit älteren Fotostrecken deren Aufnahmetag setzen).
// Zwei Ordner vergleichen (gemeinsame Fotos je Theme, Toleranz je Kanal, Standard 2/255):
//   NODE_PATH=$(npm root -g) node test/visual.mjs --compare <a> <b> [toleranz]
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 900 } });

if (process.argv[2] === '--compare') {
  const [a, b] = [resolve(process.argv[3]), resolve(process.argv[4])];
  const tol = Number(process.argv[5] ?? 2);
  await page.setContent('<canvas></canvas>');
  /* Pixel beider PNGs im Browser dekodieren, größte Kanal-Abweichung und Zahl der Pixel über der Toleranz */
  const diff = (x, y, tol) => page.evaluate(async ([x, y, tol]) => {
    const load = async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = new OffscreenCanvas(im.width, im.height); const g = c.getContext('2d'); g.drawImage(im, 0, 0); return { w: im.width, h: im.height, d: g.getImageData(0, 0, im.width, im.height).data }; };
    const [p, q] = await Promise.all([load(x), load(y)]);
    if (p.w !== q.w || p.h !== q.h) return { size: `${p.w}×${p.h} / ${q.w}×${q.h}` };
    let max = 0, over = 0;
    for (let i = 0; i < p.d.length; i += 4) {
      let m = 0; for (let k = 0; k < 4; k++) m = Math.max(m, Math.abs(p.d[i + k] - q.d[i + k]));
      if (m > max) max = m; if (m > tol) over++;
    }
    return { max, over };
  }, [x, y, tol]);
  let bad = 0;
  const themes = readdirSync(a).filter((t) => existsSync(join(b, t)));
  for (const t of themes) {
    const fa = readdirSync(join(a, t)).filter((f) => f.endsWith('.png'));
    const fb = new Set(readdirSync(join(b, t)));
    const common = fa.filter((f) => fb.has(f));
    let same = 0, small = 0; const out = [];
    for (const f of common) {
      const x = readFileSync(join(a, t, f)), y = readFileSync(join(b, t, f));
      if (x.equals(y)) { same++; continue; }
      const r = await diff(x.toString('base64'), y.toString('base64'), tol);
      if (r.size || r.over) { bad++; out.push(`  ABWEICHUNG ${f}: ${r.size ? 'Größe ' + r.size : `max ${r.max}/255, ${r.over} Pixel über ${tol}`}`); } else { small++; out.push(`  ok (max ${r.max}/255) ${f}`); }
    }
    console.log(`${t}: ${common.length} gemeinsame Fotos, ${same} bytegleich, ${small} innerhalb ±${tol}/255, ${common.length - same - small} darüber; nur in ${process.argv[3]}: ${fa.length - common.length}, nur in ${process.argv[4]}: ${fb.size - common.length}`);
    out.forEach((l) => console.log(l));
  }
  await browser.close();
  process.exit(bad ? 1 : 0);
}

const out = resolve(process.argv[2] || 'shots'); const themeArg = process.argv[3];
if (process.env.SD_DATE) await page.clock.setFixedTime(new Date(process.env.SD_DATE + 'T12:00:00'));
if (process.env.SD_BUNDLE) {
  const bundle = readFileSync(resolve(process.env.SD_BUNDLE), 'utf8');
  await page.route('**/dist/sundial-dash.js', (r) => r.fulfill({ contentType: 'application/javascript', body: bundle }));
}
const url = pathToFileURL(resolve('dev/gallery.html')).href;
const safe = (s) => String(s).trim().replace(/[\\/:*?"<>|\s]+/g, '_');
const freeze = (cell) => cell.evaluate(async (el) => {
  const raf = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  await raf();
  const own = [...el.querySelectorAll('sundial-dash-icon-card')].flatMap((c) => c.shadowRoot.getAnimations());
  await Promise.all(own.map((a) => a.ready));
  own.forEach((a) => { a.pause(); a.currentTime = 700; });
  await raf();
});
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
await page.goto(url);
const themes = themeArg ? [themeArg] : await page.evaluate(() => customElements.get('sundial-dash-icon-card').themes);
const variants = await page.evaluate(() => globalThis.SD_SCENES.VARIANTS);
let count = 0;
for (const theme of themes) {
  const dir = `${out}/${theme}`; mkdirSync(dir, { recursive: true });
  for (const v of variants) {
    if (only && !only.includes(v)) continue;
    await page.goto(url);
    await page.addStyleTag({ content: '#themebar,p{display:none}' });
    await page.evaluate((t) => window.sdSetTheme && window.sdSetTheme(t), theme);
    await page.getByRole('button', { name: 'Tonne: ' + v }).click();
    const cells = page.locator('#grid .cell');
    const n = await cells.count();
    for (let i = 0; i < n; i++) {
      const cell = cells.nth(i);
      const icon = await cell.locator('sundial-dash-icon-card').getAttribute('data-icon');
      if (icon !== 'bin' && v !== variants[0]) continue; // nur Tonnen hängen von der Variante ab
      const name = await cell.locator('sundial-dash-icon-card').evaluate((c) => c.shadowRoot.querySelector('.nm').textContent);
      const cfgVariant = await cell.locator('sundial-dash-icon-card').evaluate((c) => c._config.variant || '');
      const first = await cell.locator('small').textContent();
      for (let s = 0; s < 30; s++) {
        const state = await cell.locator('small').textContent();
        if (s > 0 && state === first) break;
        await freeze(cell);
        await cell.screenshot({ path: `${dir}/${safe(icon)}-${safe(name)}-${safe(state)}-${icon === 'bin' ? safe(v) : safe(cfgVariant || 'std')}.png`, animations: 'allow' });
        count++;
        await cell.dispatchEvent('click', { bubbles: false });
      }
    }
  }
}
await browser.close();
console.log('fertig:', out, count, 'Fotos');
