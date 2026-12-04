# CLAUDE.md – Working instructions for AI agents (sundial-dash)

Read this file completely before changing anything. Then read the docs relevant to your task:
`docs/THEMING.md` (tokens, host attributes, variants, drag), `docs/ICON-STYLE.md` (icon style) and
`docs/ICON-GUIDE-LLM.md` (how to build an icon). Human-facing rules are in `CONTRIBUTING.md`.

## Goal
sundial-dash provides animated SVG device icons for Home Assistant as a Lovelace card `custom:sundial-dash-icon-card`.
Each icon plays back the real device state (drum spins, lamp glows in its real colour, heater steams …).
It is shipped as one JS file (`dist/sundial-dash.js`) via HACS, jsDelivr or a manual `/local/` resource.
Planned: a dashboard strategy that builds a whole dashboard from Home Assistant areas, using the auto-mapping.

## Architecture
```
src/
  index.js            registers <sundial-dash-icon-card> (guarded with customElements.get) and window.customCards
  card.js             the card: setConfig, hass setter, render only when relevant state changes (_key), host attributes, parts
  drag.js             gesture controller (tap, hold 500 ms -> more-info, drag) + pure helpers testable in Node
  controls/<domain>.js  drag controls per domain (light, climate, cover, fan): span/supports/read/preview/call/format/matches
  icons/<type>.js     one module per icon type: render(hass, cfg, uid) -> { svg, label, state, act, dim }, optional VARIANTS
  icons/<type>/       variants (shapes) of a type, registry in shapes.js
  icons/index.js      registry ICONS, resolveVariant, variantsOf
  icons/map.js        auto-mapping entity -> { icon, cfg } (pure function, override map > hidden/category > domain/device_class > name patterns)
  styles.js           shared CSS (keyframes, sd-anim-* classes, reduced motion)
  themes/             token values per theme (indigo = default, flat-light); C.* = var(--_token)
  util.js             SVG helpers (softHalo, lin/rad gradients, box3d, stack3d, hull …)
dist/sundial-dash.js  bundled output (esbuild, committed)
dev/                  gallery.html + mock-ha.js + scenes (config and states per icon)
test/                 node:test suites, Playwright scripts drag.mjs and visual.mjs
```

## Rules
- **Colours only via tokens** (`C.*` from `src/themes/index.js`), never hex in `src/icons/**` (a test enforces this).
  Exception: real device colours such as a lamp's `rgb_color`.
- **Theming must stay possible without JS**: every colour, radius, spacing and animation parameter is a `--sd-*` custom property;
  elements expose `::part()` hooks; the host carries `data-icon`, `data-state`, `data-active`, `data-dim`, `data-variant` … .
  If a style cannot be expressed, add a token instead of bending the icon.
- **Legacy icons stay character-identical** to `test/fixtures/legacy-svg.json` unless the change is intentional.
  Only regenerate that fixture (`node test/fixtures/make-legacy.mjs`) **before** changing legacy icons, never to make a failing test pass.
- New icons follow `docs/ICON-STYLE.md` ("Soft 3D++"): `viewBox 0 0 120 120`, no `<filter>`, no text/images,
  gradient ids prefixed with the uid, animations only via `sd-anim-*` (opacity/transform), ≤ ~7 KB SVG per state.
- Respect `prefers-reduced-motion` and the `motion` option; animations only in CSS.
- Do not copy or recreate icons, graphics, texts or code from other products, icon packs or commercial dashboards.
- No private data in code, examples or fixtures (real entity ids, IPs, names, tokens). Use generic examples.
- Do not guess Home Assistant APIs; check the current frontend/core source or docs.
- UI language is German (decimal comma). Keep code changes minimal and focused; do not build what was not asked for.

## Theming
Two built-in themes: `indigo` (dark glass, default) and `flat-light` (light background, no halos, paused animations).
Precedence: card config (`theme:`) > own CSS / card-mod (`--sd-*` on the host, `::part`) > HA theme > built-in theme > default.
New theme: copy `src/themes/indigo.js`, register it in `src/themes/index.js`; full token list in `docs/THEMING.md`.

## Tests and checks
```sh
npm install
npm test                                         # must be green
npm run build                                    # then commit dist/sundial-dash.js (CI checks it is up to date)
NODE_PATH="$(npm root -g)" node test/drag.mjs    # drag gestures in the gallery (Playwright)
NODE_PATH="$(npm root -g)" node test/visual.mjs <dir> [theme]        # screenshots per tile/state
NODE_PATH="$(npm root -g)" node test/visual.mjs --compare <a> <b>    # pixel comparison
```
Visual check: open `dev/gallery.html` after building, in both themes. New scenes go into `dev/scenes/<name>.js`,
`dev/scenes/manifest.js` and `dev/gallery.html` (see `docs/ICON-GUIDE-LLM.md`, section 11).
