# Theming – Pflichtvorgabe

Ziel: Es soll **verschiedene Styles** geben können, und alles muss von Anfang an so gebaut sein,
dass **eigene CSS-Themes für die Kacheln/Buttons** möglich sind – ohne den JS-Code anzufassen.

Das betrifft schon Meilenstein 1: Beim Modularisieren werden **alle festen Farben, Radien, Abstände und Animationsparameter**
aus `SD_CSS` und den SVG-Strings durch CSS-Variablen ersetzt. Keine Hex-Farbe mehr direkt im Icon-Code
(Ausnahme: echte Gerätefarben wie `rgb_color` einer Lampe oder die Tonnenfarben – auch die aber über Variablen überschreibbar).

## 1. Design-Tokens (CSS Custom Properties)

Alle mit Präfix `--sd-`, mit Fallback auf HA-Theme-Variablen, wo sinnvoll. Vorschlag (darf erweitert werden, Namen dann in dieser Datei pflegen):

| Token | Standard (Theme „indigo“) | Verwendung |
|---|---|---|
| `--sd-primary` | #6F86FF | Hauptfarbe: Konturen, Linien, Beschriftung |
| `--sd-primary-light` | #9FB0FF | helle Hauptfarbe |
| `--sd-accent` | #FF8A65 | Akzent: aktive Statuszeile, Badges, Fähnchen |
| `--sd-active` | #FFB347 | Betrieb / Wärme / LED läuft |
| `--sd-ok` | #2FD58A | fertig / online / zu |
| `--sd-alert` | #FF5D5D | Fehler / offline / Akku leer |
| `--sd-water` | #3FA9FF | Wasser, Regen, Feuchte |
| `--sd-device-body` | #EEF1FF | Gerätekörper (weiß) |
| `--sd-device-shade` | #C9D1F7 | Schattierung am Gerät |
| `--sd-device-stroke` | var(--sd-primary) | Gerätekontur |
| `--sd-screen` | #0B0D1C | Displays, Bullaugen, Fernsehbild aus |
| `--sd-tile-bg` | transparent | Kachelhintergrund |
| `--sd-tile-border` | none | Kachelrand |
| `--sd-tile-radius` | 22px | |
| `--sd-tile-padding` | 8px 2px 6px | |
| `--sd-tile-blur` | 0 | Glas-Effekt der Kachel (z. B. 16px) |
| `--sd-icon-size` | 84px | |
| `--sd-name-color` / `--sd-state-color` / `--sd-state-active-color` | … | Texte |
| `--sd-font-family`, `--sd-name-size`, `--sd-state-size` | … | Schrift |
| `--sd-dim-opacity` | .5 | inaktive Geräte |
| `--sd-halo-opacity` | .36 | Stärke des Leuchtens (0 = aus) |
| `--sd-anim-speed` | 1 | Faktor für alle Animationsdauern (`calc(1.6s * var(--sd-anim-speed))`) |
| `--sd-bin-paper` / `-plastic` / `-rest` / `-bio` | grün / gelb / schwarz / braun | Tonnenfarben (je Körper/Schatten/Kontur) |

### Zusätzliche Tokens, damit die Wunsch-Styles möglich sind
Farben allein reichen für Comic, Pergament oder Retro nicht. Deshalb auch diese Stellschrauben als Variablen vorsehen:

| Token | Zweck |
|---|---|
| `--sd-stroke-width` | Linienstärke aller Konturen (Faktor oder px), Comic = dick |
| `--sd-outline-color` | separate Außenkontur (Comic: Schwarz) |
| `--sd-icon-filter` | CSS-Filter auf das ganze Icon (z. B. `sepia(.6) contrast(.9)`, `drop-shadow(0 0 6px …)` für Neon) |
| `--sd-tile-texture` | `background-image` der Kachel (Papier-Struktur, Raster, Scanlines) |
| `--sd-tile-shadow` | Schatten (Comic: harter Versatzschatten `4px 4px 0 #000`) |
| `--sd-shape-rendering` | `auto` / `crispEdges` (Retro-Pixel-Look) |
| `--sd-font-family`, `--sd-text-transform`, `--sd-letter-spacing` | Schrift-Charakter |
| `--sd-anim-easing` | z. B. `steps(4)` für ruckelige Retro-Animation |
| `--sd-fill-mode` | `solid` / `outline` (Linienzeichnung ohne Flächen für „modern“) – per Klasse am Host umgesetzt |

Für Effekte, die CSS nicht kann (Papier-Rauschen, Halbtonraster, Glitch), darf ein Theme **SVG-Filter-Defs** mitliefern
(`<filter id="sd-paper">` mit feTurbulence usw.), die die Karte in jedes Icon einbindet, wenn das Theme sie anfordert.

## 1b. Geplante Styles (Ideen)

| Style | Idee | Wichtigste Mittel |
|---|---|---|
| **Indigo** (Standard) | heutiger sundial-dash-Look: dunkles Glas, weiße Geräte, Indigo/Orange, sanftes Leuchten | Basis-Tokens |
| **Modern** | ruhig und flach, helle oder dunkle Fläche, feine Linien, kaum Leuchten, dezente Bewegung | dünne Striche, `--sd-halo-opacity: 0`, langsame Animation, optional Outline-Modus |
| **Pergament** | alte Karte/Skizzenbuch: beige Papier, sepiafarbene Tinte, leicht unregelmäßige Linien | Papier-Textur, `sepia()`-Filter, Serifen- oder Handschrift-Font, SVG-Filter für Rauheit |
| **Cyberpunk** | dunkel mit Neon (Magenta/Cyan/Gelb), Leuchtkonturen, Scanlines, kleiner Glitch bei Zustandswechsel | `drop-shadow`-Neon, Scanline-Textur, Mono-Font, Großbuchstaben |
| **Comic** | kräftige Farben, dicke schwarze Konturen, harter Versatzschatten, Halbtonpunkte, „Boing“-Animation | `--sd-stroke-width` hoch, `--sd-outline-color: #000`, Halbton-Textur, Overshoot-Easing |
| **Retro** | 8-/16-Bit-Pixel-Look oder 70er-Farben, begrenzte Palette, stufige Animation | `crispEdges`, `steps()`-Animation, Pixel-Font, reduzierte Palette |

Jeder Style ist ein eigenes Theme-Paket (`src/themes/<name>/`: Token-Werte + optional Filter-Defs + optional Font-Import)
und in `dev/gallery.html` umschaltbar. Neue Styles sollen ohne Änderungen an den Icon-Modulen möglich sein –
falls ein Style das nicht schafft, fehlt ein Token: dann den Token ergänzen, nicht das Icon verbiegen.

## 2. Struktur und Hooks für eigenes CSS

- Shadow DOM bleibt, aber jedes Element bekommt ein **`part`**: `tile`, `icon`, `name`, `state`, `badge` –
  damit von außen stylebar: `sundial-dash-icon-card::part(tile) { ... }`.
- Das Host-Element trägt Attribute für zustandsabhängiges Styling:
  `data-icon="washer"`, `data-state="run|done|off|on|…"`, `data-active`, `data-dim`, `data-style="glow"`.
  Beispiel: `sundial-dash-icon-card[data-icon="light"][data-active] { --sd-halo-opacity: .6; }`
- SVG-Teile tragen sprechende Klassen (`.sd-body`, `.sd-stroke`, `.sd-screen`, `.sd-led`, `.sd-halo`, `.sd-anim-*`),
  damit Themes auch ins Icon eingreifen können.

## 3. Wie Themes geladen werden (alle drei Wege unterstützen)

1. **Eingebaute Styles** per Option: `style: glow | float | flat` + `theme: indigo | …`
   – je ein Satz Token-Werte, in `src/themes/<name>.js` (oder `.css`).
2. **HA-Theme**: Token können im normalen HA-Theme (`frontend: themes:`) gesetzt werden, weil CSS-Variablen
   durch das Shadow DOM erben. Beispiel-Theme `themes/sundial-dash-indigo.yaml` mitliefern.
3. **Eigene CSS-Datei**: als Lovelace-Ressource Typ `css` (`/local/sundial-dash/themes/mein-theme.css`), wirkt über
   `::part` und die Host-Attribute. Optional zusätzlich ein `custom_css:`-Feld in der Karten-/Strategie-Konfig.
   card-mod soll weiterhin funktionieren, ist aber **keine Voraussetzung**.

Rangfolge: Karten-Konfig > eigenes CSS > HA-Theme > eingebaute Style-Werte > Standard.

## 4. Lieferumfang zu M1/M2
- `src/themes/indigo.js` (Standard = heutiger Look, pixelgleich)
- mindestens ein zweites Theme als Beweis, z. B. `flat-light` (heller Hintergrund, keine Halos, keine Animation)
- `dev/gallery.html` mit Theme-Umschalter
- `docs/THEMING.md` aktualisieren: vollständige Token-Liste und ein Beispiel-Theme zum Kopieren

## Beispiel: eigenes Theme als CSS-Ressource
```css
sundial-dash-icon-card {
  --sd-primary: #1D9E75;
  --sd-accent: #FFB347;
  --sd-tile-bg: rgba(4,52,44,.55);
  --sd-tile-border: 1px solid rgba(29,158,117,.2);
  --sd-tile-blur: 16px;
  --sd-halo-opacity: .2;
}
sundial-dash-icon-card[data-style="flat"] { --sd-halo-opacity: 0; --sd-anim-speed: 0; }
sundial-dash-icon-card::part(state) { letter-spacing: .02em; }
```

## 5. Stand der Umsetzung (M1)

**Funktionsweise.** Jedes Token `--sd-<name>` hat einen Standardwert im Theme (`src/themes/<theme>.js`). Intern löst die Karte
`--_<name>: var(--sd-<name>, <Theme-Wert>)` auf. Dadurch gilt die Rangfolge: Karten-Konfig (`theme:`) > eigenes CSS / card-mod
(`--sd-*` auf dem Host oder `::part`) > HA-Theme (`--sd-*` in `frontend: themes:`) > eingebautes Theme > Standard (indigo).
Icon-Module verwenden nur `C.<token>` aus `src/themes/index.js` (= `var(--_<token>)`); die Tests verbieten feste Hex-Farben in Icons.
Ausnahmen (bewusst nicht per Token): Lampenfarbe (`rgb_color`), Personenfarbe (`color:` in der Konfig).

**Konfig-Optionen der Karte:** `theme: indigo | flat-light` · `tile: true` (Glaskachel mit `--sd-tile-*`) · `style:` (nur Attribut `data-style`, Standard `glow`) ·
`fill_mode: outline` (nur Konturen, setzt `data-fill-mode`).

**Host-Attribute:** `data-icon`, `data-theme`, `data-style`, `data-state` (je Icon, Auswahl: `run|done|off`, `on|off`, `playing|paused|idle`, `open|closed`, `due|idle`;
M2: cover `open|closed|partial|opening|closing` · fan `on|off` · vacuum `cleaning|docked|returning|paused|idle|error` · lock `locked|unlocked|locking|unlocking|open|jammed` · door `open|closed` · motion `detected|clear` · smoke `alarm|ok` · dishwasher `run|done|off` · leak `wet|dry` · battery `normal|low|charging|unknown` · camera `streaming|recording|idle` · aircon `cool|dry|fan|heat|off`; überall zusätzlich `unavailable`),
`data-active`, `data-dim`, `data-tile`, `data-fill-mode`; M4: `data-variant`, `data-drag`, `data-drag-axis`, `data-dragging` (Abschnitt 7).
**Parts:** `tile` (ha-card), `icon` (svg), `name`, `state`, M4: `value` (Wert-Anzeige beim Ziehen, Abschnitt 7). (`badge` folgt, sobald es ein Badge-Element gibt.)
**SVG-Klassen:** `sd-body`, `sd-stroke`, `sd-stroke-thin`, `sd-screen`, `sd-led`, `sd-halo`, Animationen `sd-anim-<name>`.
**Neue Animationsklassen (M2, alle mit `--sd-anim-speed`, `--sd-anim-state`, `--sd-anim-easing`):** `sd-anim-roll` (translateY 0→6 px linear, Lamellen laufen; mit zusätzlicher Klasse `sd-rev` umgekehrt) ·
`sd-anim-patrol` (±14 px hin und her, ±6° Drehung, 4 s) · `sd-anim-latch` (Riegel/Bügel 5 px hoch und zurück mit Pause, 2,4 s) · `sd-anim-scan` (±20°, 5 s) ·
`sd-anim-swing-slow` (wie `sd-anim-swing`, 3 s) · `sd-anim-alarm` (Ring: scale .6→1.6, Deckkraft .9→0, 0,9 s) · `sd-anim-spray` (scaleY .7→1, Deckkraft .3→1, 0,6 s) · `sd-anim-charge-x` (wie `sd-anim-charge`, aber scaleX ab linker Kante, für waagerechte Füllbalken).
`anim-state` greift über eine Regel nach allen `animation`-Shorthands; Themes mit `anim-state: paused` (flat-light) bekommen zusätzlich die festen Ersatzwerte aus „Bewegung“ (sonst wären Tonnen, Dampf, Tropfen im Frame 0 unsichtbar).
Hilfsfunktion `dur(s)` (`src/util.js`) liefert `animation-duration:calc(<s>s * var(--_anim-speed))` für Drehzahlen o. Ä.
**Icon-Module (optional):** `export const STATES` (alle möglichen `data-state`-Werte, vom Test gegen die Szenen geprüft), `KEY_ATTRS` (Attribute, die ein Neuzeichnen auslösen, z. B. `['current_position']`),
`ENTITY_KEYS` (Konfig-Schlüssel mit Zusatz-Entitäten, z. B. `['battery']`); Auswertung in `renderKey()`/`watchedEntities()` (`src/icons/index.js`).

### Vollständige Token-Liste (Standardwerte = Theme „indigo“)
| Gruppe | Tokens |
|---|---|
| Palette | `primary` #6f86ff · `primary-light` #9fb0ff · `accent` #ff8a65 · `active` #ffb347 · `ok` #2fd58a · `alert` #ff5d5d · `water` #3fa9ff |
| Gerät | `device-body` #eef1ff · `device-shade` #c9d1f7 · `device-stroke` = `primary` · `screen` #0b0d1c |
| Details | `line-soft` #c3cbf5 · `device-inner` #d8def8 · `device-edge` #b4bde8 · `screen-2` #11142a · `panel` #2a2f4a · `muted` #8f9bd6 · `cyan` #7ee0ff · `blue` #5b7cff · `purple` #c792ea · `yellow` #ffd166 · `sun` #ffd27a · `warm` #ff9f5b · `heat` #ff8a4c · `violet` #7e6bff · `water-light` #bfe6ff · `drum-dark` #21160f · `leaf` #7fbf4d · `white` #fff · `moon` #e6eaff · `window-night` #1a2b4a · `filament-off` #4a5278 · `filament-on` · `light-edge` · M2 (neue Icons): `smoke` #b8bfdc (Rauch) · `lamella` #dfe4fb (Rollo-Lamelle) · `door` #e4e8fb (Türblatt) · M4 (Formen/neue Typen): `tree` #2f8f5b (Tanne) · `tree-shade` #1f6a42 (Schattenseite) · `trunk` #8b5a2b (Stamm) · `grass` #5fbf5a (Rasen) · `solar` #2b3f8f (Solarzellen) · `coffee` #6b4226 (Kaffee) |
| Mülltonnen | `bin-paper` / `bin-plastic` / `bin-rest` / `bin-bio`, je mit `-shade` und `-stroke` |
| Kachel (nur bei `tile: true`) | `tile-bg` · `tile-border` · `tile-radius` · `tile-blur` · `tile-shadow` · `tile-texture` · `tile-padding` |
| Icon/Text | `icon-size` 84px · `icon-filter` none · `shape-rendering` auto · `stroke-width` 1 (Faktor für `sd-stroke`) · `name-color` · `state-color` · `state-active-color` · `font-family` · `name-size` · `state-size` · `text-transform` · `letter-spacing` |
| Leuchten/Bewegung | `dim-opacity` .5 · `halo-opacity` .36 · `halo-min` .12 · `spot-opacity` .55 · `spot-min` .2 · `anim-speed` 1 (Faktor auf alle Dauern und Verzögerungen) · `anim-state` running/paused · `anim-easing` (ohne Standard: wirkt nur, wenn gesetzt) |
| Wert-Anzeige (M4, Part `value` beim Ziehen, ab U0b genutzt) | `value-bg` rgba(11,13,28,.72) · `value-color` = `white` · `value-size` 18px · `value-radius` 12px · `value-shadow` 0 2px 10px rgba(0,0,0,.35) |

**Noch offen (M2/Themes):** `--sd-outline-color` (Außenkontur), SVG-Filter-Defs pro Theme (Pergament-Rauschen, Halbton), Theme-Pakete Modern/Pergament/Cyberpunk/Comic/Retro.

### Bewegung (`prefers-reduced-motion`)
Konfig `motion: auto|reduce|full` (Standard `auto`) -> Host-Attribut `data-motion` (bei `auto` fehlt es).
- `auto`: folgt `@media (prefers-reduced-motion: reduce)`; `reduce`: immer reduziert; `full`: ignoriert die Media-Query.
- Reduziert: `--_anim-state: paused`, Verzögerungen 0, Frame 0 eingefroren. Animationen mit unsichtbarem Frame 0 (`halo` `glow` `rise` `fall` `snow` `drift` `binslide` `ripple` `alarm` `wave` `flash` `spray`, M4: `flow` `feed`)
  werden abgeschaltet und zeigen feste Deckkraft (Halo: `--sd-halo-opacity`, Glow: `--sd-spot-opacity`, sonst .6–1). `transform` wird nie überschrieben.
- Ohne Media-Query/Option bleibt alles unverändert.

### Neues Theme anlegen
1. `src/themes/mein-theme.js`: `export default { name: 'mein-theme', tokens: { 'primary': '#1D9E75', ... } }` (nur abweichende Tokens; der Rest kommt aus „indigo“).
2. In `src/themes/index.js` eintragen. 3. `npm run build`; in `dev/gallery.html` erscheint der Umschalter automatisch.

## 6. Bauformen und neue Typen (M4, Stand U0a)

**Konfig `variant`** (optional): Bauform eines Icons, z. B. `icon: light` + `variant: tree`. Ohne `variant` gilt der Standard (erster Eintrag von `VARIANTS`).
Eine unbekannte Variante lässt `setConfig` mit Liste der gültigen Werte scheitern („Unbekannte Variante „xyz“ für Icon „light“. Gültige Varianten: bulb, …“);
`variant` bei einem Icon ohne Bauformen ist ebenfalls ein Fehler. Prüfung: `resolveVariant(cfg)`, Liste: `variantsOf(type)` (`src/icons/index.js`).
**Host-Attribut `data-variant`** = aufgelöster Name (auch ohne Konfig der Standard, z. B. `bulb`), nur bei Icons mit `VARIANTS`.
Beispiel: `sundial-dash-icon-card[data-icon="light"][data-variant="tree"] { --sd-tree: #1e7a4c; }`

| Icon | `VARIANTS` (erster = Standard) |
|---|---|
| `light` | `bulb` Birne · `ceiling` Deckenlampe · `floor` Stehlampe · `desk` Tischlampe · `strip` LED-Streifen · `spot` Spot · `tree` Christbaum |
| `tv` | `tv` · `projector` Beamer · `console` Konsole |
| `speaker` | `speaker` · `soundbar` |
| `server` | `server` · `router` |
| `plug` | `plug` · `coffee` Kaffeemaschine · `oven` Backofen · `fridge` Kühlschrank |
| `cover` | `shutter` Rollo · `garage` Garagentor |
| `bin` | `Straßenrand` · `Fähnchen` · `Spotlicht` · `Countdown` (Anzeige-Variante wie bisher; `variant_entity` hat Vorrang und bleibt bin-spezifisch) |

**Form-Modul-Schnittstelle.** `src/icons/<typ>/<variante>.js` exportiert `NAME` (deutscher Anzeigename) und `shape(ctx) -> svg` (String).
Formen lesen nur `ctx`, `C` (Tokens) und `util` – keine Entitäten, keine eigene Zustands-/Label-Logik, keine Hex-Farben.
Registry je Typ: `src/icons/<typ>/shapes.js` (`export const SHAPES = { … }`). Bei `light` liegt **jede** Form dort (auch `bulb`, zeichengleich zum Stand vor M4);
bei tv/speaker/server/plug/cover zeichnet das Basismodul den Standard unverändert selbst, `shapes.js` enthält nur die übrigen Formen.
Zustand, Label, `act` und `dim` kommen immer aus dem Basismodul – alle Formen eines Typs verhalten sich gleich (Test in `render.test.js`).

| Typ | `ctx`-Felder |
|---|---|
| `light` | `on`, `unav`, `b` (Helligkeit 0–1), `col` (`'rgb(r,g,b)'`, echte Farbe aus `rgb_color`/Kelvin), `rgb` ([r,g,b]), `tone` (`warm`/`neutral`/`kalt`/`''`), `uid` |
| `tv` | `on`, `unav` (nur Bauformen: `unavailable` → rote Status-LED `C.alert`, `data-state` `unavailable`, Label „nicht erreichbar“; der Fernseher ohne `variant` bleibt bei `off`/„aus“), `label`, `uid` |
| `speaker` | `play`, `paused`, `off`, `uid` |
| `server` | `on`, `uid` (Basis setzt `act: !on`: „offline“ ist aktiv und färbt die Statuszeile orange – gewollt als Warnung, gilt auch für den Router) |
| `plug` | `on`, `unav`, `watts` (Zahl oder null, aus `power:`), `run` (an und `watts` > `threshold`), `temp` (Zahl oder null, aus `temperature:`), `uid` |
| `cover` | `p` (0–100, 100 = offen), `state`, `moving`, `opening`, `unav`, `act`, `uid` |

**plug, Watt im Label:** Bauformen (`variant` coffee/oven/fridge) zeigen ganze Watt („an · 1320 W“), die Steckdose ohne `variant` weiter mit einer Nachkommastelle („an · 3,4 W“).

**plug, neue Konfig-Schlüssel:** `temperature:` (Sensor, erscheint als „· 4,5 °C“ im Label, nur wenn gesetzt) · `threshold` (W, Standard 5; ab hier „läuft“ das Gerät, z. B. Kompressor).

**Neue Animationsklassen (M4):** `sd-anim-twinkle` (Deckkraft 1 → .45 → 1, scale .85, 1,8 s, `transform-box:fill-box`; Reduced-Motion: nur pausiert, Frame 0 sichtbar) ·
`sd-anim-feed` (Blatt translateY 0 → 8 px, Deckkraft am Ende 0, 2 s; reduziert: aus, Deckkraft 1) ·
`sd-anim-flow` (`stroke-dashoffset` 0 → −12, 0,8 s linear, für gestrichelte Linien; reduziert: aus, Deckkraft 1). Alle mit `--sd-anim-speed`, `--sd-anim-state`, `--sd-anim-easing`.

**Neue Typen (M4)** – Optik in U0a Platzhalter, `data-state` und Labels endgültig:

| Typ | Konfig | `data-state` | Label |
|---|---|---|---|
| `printer` | `entity` (Sensor `idle`/`printing`/`stopped`), optional `ink:` (%) | `printing` `idle` `stopped` `unavailable` | „druckt“, „bereit“, „gestoppt!“, + „· Tinte 12 %“ unter 20 % |
| `sprinkler` | `entity` (`valve`: `open`/`opening` = wässert; `switch`: `on`) | `watering` `off` `unavailable` | „wässert“, „aus“ |
| `pool` | `entity` (Pumpe), optional `temperature:` | `on` `off` `unavailable` | „Pumpe an · 26,5 °C“, „aus · 24,0 °C“ |
| `mower` | `entity` (`lawn_mower`), optional `battery:` (sonst Attribut `battery_level`) | `mowing` `docked` `paused` `returning` `error` `unavailable` | „mäht“, „in der Station“, „pausiert“, „fährt zurück“, „Fehler“, + „· 64 %“ |
| `charger` | `entity` (Wallbox), optional `power:` (W), `plugged:`, `battery:` | `charging` `connected` `idle` `unavailable` | „lädt · 11,0 kW · 64 %“, „verbunden“, „bereit“ |
| `solar` | `entity` (Leistung W), optional `energy:` (kWh heute) | `producing` `idle` `unavailable` | „1,8 kW · 12,4 kWh heute“ (unter 1000 W in W), „keine Erzeugung“ |

**Gemeinsame Bausteine für M4-Icons (`src/util.js`, U0c).** Bestandsicons nutzen weiter `halo()` (Vollkreis) und bleiben zeichengleich; alle neuen Formen und Typen nutzen:

| Helfer | Zweck |
|---|---|
| `softHalo(c, uid, cy = 64, r = 54, k = 1, cx = 60)` | weicher Lichthof: Radialverlauf `c` (Mitte, Deckkraft .9·k) → transparent, Klassen `sd-halo sd-anim-halo` (Puls, `--sd-halo-opacity`/`--sd-halo-min`, Reduced-Motion, flat-light aus). Verlauf-id `${uid}-halo`. Lampen: `k = .4 + .6·b`, alle Lampen pulsieren. |
| `stops(s)`, `lin(id, s, x2 = 1, y2 = 1, x1 = 0, y1 = 0)`, `rad(id, s, cx = .5, cy = .5, r = .5)` | Verläufe aus Stopp-Listen `[[offset, farbe, deckkraft = 1], …]` |
| `line(d, col, op, w, extra)` | offene Linie mit runden Enden (Licht-/Schattenkanten, Kabel) |
| `box3d(u, x, y, w, h, r, dx, dy, o)` | Gerätekörper mit Front, Ober- und Seitenfläche nach dem Maßstab Kühlschrank (Kühlschrank, Drucker, Wallbox); bringt Verläufe `${u}-sd/-tp/-fr/-sp` mit, Feinwerte über `o` |
| `stack3d(u, x, y, w, h, r, dx, dy)` | weicherer Körper aus gestaffelten Rechtecken (Backofen, Kaffeemaschine) |
| `hull()`, `hullBody()`, `hullLine()` | flache Geräte mit runder Seitenfläche (Beamer, Konsole, Router, Soundbar): Umriss, Körper, dünne Außenkontur |

Lampen-Formen haben keine Offline-LED; „nicht erreichbar“ steht nur im Label.

Regeln: Wallbox lädt bei Zustand `on`/`charging` oder `power` > 50 W, verbunden bei `plugged` = `on`; Solar erzeugt ab > 5 W.
Leistungssensoren mit `unit_of_measurement: kW` werden umgerechnet. Überall: fehlende oder `unavailable`/`unknown` Entität → `unavailable`, „nicht erreichbar“.

## 7. Ziehen (M4, Stand U0b)

Waagerecht über die Kachel ziehen regelt den Hauptwert (rechts = mehr: heller, wärmer, weiter offen, schneller). Relativ: neuer Wert = Startwert + Weg;
Prozentwerte: 100 % ≙ 2 × Kachelbreite, Schrittwerte (Temperatur): 1 Schritt je 12 px; gerundet auf den Schritt, begrenzt auf min/max.
Die Geste beginnt erst ab 10 px (Touch) bzw. 4 px (Maus) und wenn die Bewegung mehr als 1,5 × so weit in Zieh-Richtung geht wie quer dazu; sonst bleibt es Tippen/Halten bzw. Scrollen.
Während des Ziehens zeigt die Kachel eine Vorschau (Icon und Statuszeile folgen dem Wert); der **Service-Aufruf geht erst beim Loslassen** raus (genau einer je Geste).
Die Vorschau bleibt, bis HA einen passenden Zustand meldet (±1 Schritt), höchstens 5 s; schlägt der Aufruf fehl, zeigt der Wert 1,5 s „Fehler“ und die Kachel springt auf den echten Zustand.
Tippen und Halten (500 ms → more-info) verhalten sich wie bisher; der `click` nach einem Ziehen wird verschluckt.
`pointercancel` (Browser übernimmt das Scrollen) bricht ohne Aufruf ab. Grenze: Bei „aus“ liefert HA keine Farbe – beim Ziehen aus „aus“ zeigt die Vorschau die Standardfarbe.

**Konfig:** `drag: false` schaltet Ziehen ab (Standard an) · `drag_axis: y` zieht senkrecht (nach oben = mehr; setzt auf dieser Kachel `touch-action: none`, dort scrollt die Seite dann nicht).
Ziehbar ist eine Kachel nur, wenn die Konfig es erlaubt, die Domain der Entität eine Steuerung hat, die Entität sie unterstützt und nicht `unavailable` ist.

**Host-Attribute:** `data-drag` (Kachel ist ziehbar; setzt `touch-action: pan-y` auf `ha-card`) · `data-drag-axis` (`x`/`y`, nur zusammen mit `data-drag`) · `data-dragging` (während der Geste).
**Event:** `sd-drag` (`bubbles`, `composed`), `detail = { phase: 'start' | 'end', value, cancelled, entity }`.
**Part `value`:** `<div class="val" part="value">` absolut über dem Icon, sichtbar während des Ziehens und 800 ms danach (Text „62 %“, „aus“, „Fehler“ …), sonst `display:none` (keine Layoutwirkung).
Tokens: `value-bg`, `value-color`, `value-size`, `value-radius`, `value-shadow`. Beispiel:
`sundial-dash-icon-card::part(value) { font-weight: 600; }` · `sundial-dash-icon-card[data-dragging] { --sd-halo-opacity: .6; }`

**Steuerungen nach Domain** (`src/controls/<domain>.js`, Registry `src/controls/index.js`, `controlFor(entityId, stateObj)`): reine Funktionen, in Node testbar.

| Export | Bedeutung |
|---|---|
| `span` | `'percent'` (100 % ≙ 2 × Kachelbreite) oder `'step'` (1 Schritt je 12 px) |
| `supports(stateObj) -> bool` | Entität ist ziehbar (z. B. Licht: `supported_color_modes` fehlt oder kann mehr als `onoff`) |
| `read(stateObj) -> { value, min, max, step, unit }` | aktueller Wert und Bereich |
| `preview(stateObj, value) -> { state, attributes }` | Vorschau: neuer Zustand und nur die geänderten Attribute |
| `call(entityId, value) -> [domain, service, data]` | Aufruf beim Loslassen |
| `format(value, stateObj) -> string` | Text im Part `value` |
| `matches(stateObj, value) -> bool` | gemeldeter Zustand passt zum Zielwert (±1 Schritt), beendet die Vorschau |

| Domain | Stand | Wert | Aufruf | Anzeige |
|---|---|---|---|---|
| `light` | fertig (U0b) | Helligkeit 0–100 %, aus = 0 | `light.turn_on {brightness_pct}`, bei 0 `light.turn_off` | „62 %“ / „aus“ |
| `climate` | Bit 1 `TARGET_TEMPERATURE` (oder `temperature` vorhanden), nicht bei `off`/`heat_cool`-Bereich | Solltemperatur, Schritt `target_temp_step` (0,5) | `climate.set_temperature` | „21,5 °C“ |
| `cover` | Bit 4 `SET_POSITION` (oder `current_position` vorhanden) | Position 0–100 | `cover.set_cover_position` | „40 % offen“ / „zu“ / „offen“ |
| `fan` | Bit 1 `SET_SPEED` (oder `percentage` vorhanden) | Prozent, Schritt `percentage_step` | `fan.set_percentage` | „60 %“ / „aus“ |

**Testen:** `test/drag.test.js` (Mathematik, Gesten-Controller), `test/controls-<domain>.test.js`, Playwright `npm run test:drag` (`NODE_PATH=$(npm root -g)`, Fälle aus `SD_DRAG_CASES` in `dev/scenes/drag-<domain>.js`).
In der Galerie protokolliert Mock-HA (`dev/mock-ha.js`) die Aufrufe unter der Kachelliste und wendet sie nach 300 ms an; Schalter „Aufruf schlägt fehl“ für den Fehlerfall.
