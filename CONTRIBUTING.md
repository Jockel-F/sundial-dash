# Contributing to sundial-dash

Thanks for helping! Issues and pull requests are welcome. Code comments and UI texts are currently German;
English or German is fine for issues and PRs.

## Development

Requirements: Node 22 or newer. Playwright is only needed for the browser checks (drag test, visual comparison).

```sh
npm install
npm run build        # bundles src/ -> dist/sundial-dash.js (esbuild, minified)
npm test             # Node tests: every icon x every state renders valid SVG, tokens only, auto-mapping, controls, legacy snapshot
```

`dist/sundial-dash.js` is committed (HACS and jsDelivr serve it directly). **Run `npm run build` and commit the result**
together with your source changes; CI fails if `dist/` is out of date.

Browser checks (Playwright installed globally, e.g. `npm i -g playwright && npx playwright install chromium`):

```sh
NODE_PATH="$(npm root -g)" node test/drag.mjs                       # drag gestures in the gallery (npm run test:drag)
NODE_PATH="$(npm root -g)" node test/visual.mjs shots/before        # one screenshot per tile and state, all themes
NODE_PATH="$(npm root -g)" node test/visual.mjs --compare shots/before shots/after   # pixel comparison
```

Gallery: after `npm run build`, open `dev/gallery.html` in a browser. Click a tile to cycle its states, drag light/climate/
cover/fan tiles, switch themes at the top.

## Rules

- **Tokens, not hex.** Icons use colours only via `C.*` from `src/themes/index.js` (CSS custom properties `--sd-*`).
  A test rejects hex colours in `src/icons/**`. Shades via `opacity` / `fill-opacity` / `stop-opacity`.
- **Tests green.** `npm test` and, for gesture changes, `test/drag.mjs` must pass. Existing icons must stay
  character-identical to the legacy snapshot (`test/legacy.test.js`) unless a change is intended and explained in the PR.
- **No third-party brands or artwork.** Do not copy, trace or recreate icons, graphics, logos or texts from other products,
  icon packs or commercial dashboards. Draw everything from scratch. Device names in examples stay generic.
- **No private data** in examples or fixtures: no real entity ids, IP addresses, names or tokens.
- Animations only via the existing CSS classes `sd-anim-*`, only `opacity`/`transform`; respect reduced motion.
- No SVG filters (`<filter>`), no text or images inside icons; keep each state's SVG small (about 7 KB or less).
- Keep commits small and descriptive.

## Adding a new icon

1. Read [`docs/ICON-GUIDE-LLM.md`](docs/ICON-GUIDE-LLM.md). It is self-contained: module interface, helpers, tokens,
   animation classes, a full example and a copy-paste prompt if you want an LLM to draft the icon.
2. Follow the style in [`docs/ICON-STYLE.md`](docs/ICON-STYLE.md) ("Soft 3D", reference icons fridge, wallbox, garage door, Christmas tree).
3. Either a **new type** (`src/icons/<type>.js` + registry in `src/icons/index.js`) or a **variant** of an existing type
   (`src/icons/<type>/<variant>.js` + `shapes.js` + `VARIANTS`).
4. Add a scene file `dev/scenes/<name>.js` (config + states) and include it in `dev/gallery.html` and `dev/scenes/manifest.js`;
   the render tests pick it up automatically.
5. Optionally extend the auto-mapping in `src/icons/map.js` and its table test `test/map.test.js`.
6. `npm test`, `npm run build`, check both themes (`indigo`, `flat-light`) in the gallery, and attach a screenshot to the PR.
