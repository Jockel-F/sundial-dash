# sundial-dash

Animated SVG device icons for Home Assistant, as a single Lovelace card: `custom:sundial-dash-icon-card`.

![Gallery (indigo theme)](docs/images/gallery.png)

![Gallery (flat-light theme)](docs/images/gallery-light.png)

> **Unofficial community project.** Not affiliated with or endorsed by Home Assistant / Nabu Casa or any device manufacturer.

[Deutsch weiter unten](#deutsch)

---

## English

### What it is
`sundial-dash` draws one animated device per tile: a washing machine that spins while running, a lamp that glows in its real
light colour, a lawn mower that drives over its lawn, a wallbox with a flowing charge cable. All icons are hand-built SVG,
coloured through design tokens, and react to the state of a Home Assistant entity.

### Features
- **States**: every icon knows its device states (running, done, off, unavailable, …) and shows a short status line (watts, %, °C …).
- **Real light colour**: lamps take `rgb_color`, colour temperature and brightness from the light entity.
- **Drag to dim / adjust**: drag horizontally over a tile to set brightness (`light`), target temperature (`climate`),
  position (`cover`) or speed (`fan`). The service call is sent once on release; tap and hold still work.
- **Themes**: built-in `indigo` (dark glass) and `flat-light`; every colour, radius and animation parameter is a CSS custom
  property (`--sd-*`), so you can write your own theme without touching JS (see [`docs/THEMING.md`](docs/THEMING.md)).
- **Shapes via `variant`**: e.g. `light` as bulb, ceiling, floor, desk, strip, spot or Christmas tree; `plug` as coffee
  machine, oven or fridge; `cover` as shutter or garage door; `tv` as projector or console.
- **Auto-mapping**: a pure function (`src/icons/map.js`) maps entities to icon + variant by domain, `device_class` and
  name patterns. It is the foundation for the planned dashboard strategy.
- Respects `prefers-reduced-motion`; no SVG filters, so it stays light on wall tablets.

Available icons: `washer` `dryer` `dishwasher` `light` `heater` `climate` `aircon` `fan` `tv` `speaker` `voice` `doorbell`
`window` `door` `lock` `cover` `plug` `server` `weather` `person` `bin` `calendar` `updates` `tablet` `battery` `vacuum`
`motion` `smoke` `leak` `camera` `printer` `sprinkler` `pool` `mower` `charger` `solar`.

### Installation

**HACS (custom repository)**
1. HACS → ⋮ → *Custom repositories* → add `https://github.com/Jockel-F/sundial-dash`, type **Dashboard** (formerly *Plugin*).
2. Install *sundial-dash*; HACS adds the resource automatically (otherwise add `/hacsfiles/sundial-dash/sundial-dash.js` as a JavaScript module).

**Manual**
1. Copy `dist/sundial-dash.js` to `<config>/www/sundial-dash/sundial-dash.js`.
2. Settings → Dashboards → ⋮ → *Resources* → add `/local/sundial-dash/sundial-dash.js`, type *JavaScript module*.

**jsDelivr (no download)**
Add `https://cdn.jsdelivr.net/gh/Jockel-F/sundial-dash@main/dist/sundial-dash.js` as a *JavaScript module* resource.

### Configuration

Minimal:
```yaml
type: custom:sundial-dash-icon-card
icon: light
entity: light.living_room
```

All options:
```yaml
type: custom:sundial-dash-icon-card
icon: washer                 # required, one of the icons above
entity: input_select.washer_status   # main entity
name: Washing machine        # label (default: none)
variant: ...                 # shape, only for icons with variants (see table)
theme: indigo                # indigo (default) | flat-light
tile: true                   # draw the glass tile background
style: glow                  # free CSS hook, sets data-style on the card (default glow)
fill_mode: outline           # optional: draw device bodies as outline only
motion: reduce               # reduce | full (default: follow the OS setting)
drag: true                   # false disables drag-to-adjust
drag_axis: x                 # x (default) | y (vertical; page does not scroll on this tile)
tap: more-info               # default more-info | toggle | none
more_info: sensor.other      # entity for the more-info dialog (tap/hold)
navigate: /dashboard-x/room  # tap navigates instead
power: sensor.washer_power   # W, shown in the status line (washer, dryer, plug, charger …)
humidity: sensor.room_humidity   # climate: humidity next to temperature
```

Icon-specific keys:

| Icon | Extra keys |
|---|---|
| `plug` | `power`, `temperature` (sensor, e.g. fridge), `threshold` (W, default 5: above = "running") |
| `climate` | `humidity` |
| `weather` | `sun: sun.sun` (day/night) |
| `tablet` | `charging: binary_sensor.tablet_is_charging` |
| `bin` | `color` (`green`/`yellow`/`black`/`brown`), `variant_entity` (input_select that selects the display variant) |
| `printer` | `ink` (sensor, %) |
| `pool` | `temperature` |
| `mower`, `vacuum` | `battery` |
| `charger` | `power`, `plugged`, `battery` |
| `solar` | `energy` (kWh today) |
| `motion`, `smoke` | `device_class` |

Variants (`variant:`; the first one is the default):

| Icon | Variants |
|---|---|
| `light` | `bulb` `ceiling` `floor` `desk` `strip` `spot` `tree` |
| `tv` | `tv` `projector` `console` |
| `speaker` | `speaker` `soundbar` |
| `server` | `server` `router` |
| `plug` | `plug` `coffee` `oven` `fridge` |
| `cover` | `shutter` `garage` |

Examples:
```yaml
type: custom:sundial-dash-icon-card
icon: light
variant: tree
entity: switch.christmas_tree
name: Christmas tree
tap: toggle
---
type: custom:sundial-dash-icon-card
icon: plug
variant: fridge
entity: switch.fridge
power: sensor.fridge_power
temperature: sensor.fridge_temperature
---
type: custom:sundial-dash-icon-card
icon: cover
variant: garage
entity: cover.garage_door
theme: flat-light
drag_axis: y
```

Custom theme as a CSS resource (more in [`docs/THEMING.md`](docs/THEMING.md)):
```css
sundial-dash-icon-card { --sd-primary: #1D9E75; --sd-accent: #FFB347; --sd-halo-opacity: .2; }
sundial-dash-icon-card::part(state) { letter-spacing: .02em; }
```

### View the gallery locally
```sh
npm install && npm run build
```
Then open `dev/gallery.html` in a browser (click a tile to cycle states, drag light tiles, switch themes).

### Contributing
New icons are welcome. Start with [`docs/ICON-GUIDE-LLM.md`](docs/ICON-GUIDE-LLM.md) (self-contained guide, also usable as an LLM
prompt), the style rules in [`docs/ICON-STYLE.md`](docs/ICON-STYLE.md) and [`CONTRIBUTING.md`](CONTRIBUTING.md).

### Roadmap
- **Dashboard strategy**: build a complete dashboard automatically from your areas, using the auto-mapping.
- **More icon sets / styles** (e.g. modern, parchment, cyberpunk, comic, retro).
- **Existing icons in the new style**: redraw the older icons in the "Soft 3D" style of the newer ones.

### License
[MIT](LICENSE). Note: labels and status texts are currently German.

---

## Deutsch

### Was es ist
`sundial-dash` zeichnet je Kachel ein animiertes Gerät für Home Assistant, als Lovelace-Karte `custom:sundial-dash-icon-card`:
eine Waschmaschine, deren Trommel sich dreht, eine Lampe in ihrer echten Lichtfarbe, ein Mähroboter auf seinem Rasen,
eine Wallbox mit fließendem Ladekabel. Alle Icons sind handgebaute SVGs, über Design-Tokens eingefärbt.

> **Inoffizielles Community-Projekt.** Nicht verbunden mit Home Assistant / Nabu Casa oder Geräteherstellern.

### Funktionen
- **Zustände**: jedes Icon kennt die Zustände seines Geräts (läuft, fertig, aus, nicht erreichbar …) und zeigt eine kurze Statuszeile.
- **Echte Lichtfarbe**: Lampen übernehmen `rgb_color`, Farbtemperatur und Helligkeit.
- **Ziehen zum Dimmen/Regeln**: waagerecht über die Kachel ziehen stellt Helligkeit, Solltemperatur, Position oder
  Lüfterstufe ein; der Service-Aufruf geht beim Loslassen raus. Tippen und Halten bleiben wie gewohnt.
- **Themes**: `indigo` (dunkles Glas) und `flat-light`; alle Farben, Radien und Animationen sind CSS-Variablen (`--sd-*`),
  eigene Themes gehen ohne JS (siehe [`docs/THEMING.md`](docs/THEMING.md)).
- **Bauformen über `variant`**: z. B. `light` als Birne, Decken-, Steh-, Tischlampe, LED-Streifen, Spot oder Christbaum;
  `plug` als Kaffeemaschine, Backofen oder Kühlschrank; `cover` als Rollo oder Garagentor.
- **Auto-Zuordnung**: `src/icons/map.js` ordnet Entitäten nach Domain, `device_class` und Namensmustern Icon und Bauform zu
  (Grundlage für die geplante Dashboard-Strategie).

### Installation
- **HACS**: *Benutzerdefinierte Repositories* → `https://github.com/Jockel-F/sundial-dash`, Typ **Dashboard** (früher *Plugin*), dann installieren.
- **Manuell**: `dist/sundial-dash.js` nach `<config>/www/sundial-dash/` kopieren und `/local/sundial-dash/sundial-dash.js`
  als Ressource (*JavaScript-Modul*) eintragen.
- **jsDelivr**: `https://cdn.jsdelivr.net/gh/Jockel-F/sundial-dash@main/dist/sundial-dash.js` als Ressource eintragen.

### Konfiguration
Alle Optionen und Beispiele stehen oben im englischen Abschnitt ([Configuration](#configuration)); sie gelten unverändert.
Kurzform:
```yaml
type: custom:sundial-dash-icon-card
icon: washer
entity: input_select.waschmaschine_status
power: sensor.waschmaschine_leistung
name: Waschmaschine
```

### Galerie lokal ansehen
`npm install && npm run build`, dann `dev/gallery.html` im Browser öffnen.

### Mitmachen
Neue Icons sind willkommen: [`docs/ICON-GUIDE-LLM.md`](docs/ICON-GUIDE-LLM.md), [`docs/ICON-STYLE.md`](docs/ICON-STYLE.md)
und [`CONTRIBUTING.md`](CONTRIBUTING.md).

### Roadmap
- **Dashboard-Strategie**: automatischer Aufbau eines Dashboards aus den Bereichen.
- **Weitere Icon-Sätze / Styles**.
- **Bestands-Icons im neuen Stil** („Soft 3D“) neu zeichnen.

### Lizenz
[MIT](LICENSE).
