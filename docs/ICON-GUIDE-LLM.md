# Leitfaden: neue Icons für sundial-dash (für ein LLM)

Diese Datei ist **in sich vollständig**. Wer sie liest, braucht keine weiteren Dateien aus dem Projekt. Sie beschreibt,
wie man für **sundial-dash** ein neues animiertes SVG-Icon baut, und zwar entweder als neuen Gerätetyp oder als
neue Bauform eines bestehenden Typs. Das Ergebnis soll sich ohne Nacharbeit ins Projekt übernehmen lassen.

Am Ende stehen das **Lieferformat** (Abschnitt 12) und eine **Prompt-Vorlage** zum Kopieren (Abschnitt 13).
Zum Aussehen selbst gibt es in Abschnitt 8 keine Vorgabe.

---

## 1. Zweck und Umfeld

- sundial-dash ist ein selbstgebautes Dashboard für **Home Assistant (HA)**. Jede Kachel zeigt ein **animiertes SVG-Icon**,
  das den echten Gerätezustand nachspielt: Die Lampe zeigt ihre echte Farbe, der Wasserkocher dampft, das Tor fährt.
- Das Icon ist ein **SVG-Fragment** (nur der Inhalt, ohne `<svg>`-Hülle), gezeichnet im Koordinatensystem **`viewBox="0 0 120 120"`**.
  Die Karte setzt die Hülle selbst darum. Angezeigt wird es mit **84 × 84 px**, also müssen Details bei dieser Größe noch lesbar sein.
- Unter dem Icon stehen der Name und eine **Statuszeile** (das `label`). Das Label ist deutsch und schreibt Zahlen mit Komma.
- Es gibt zwei eingebaute Themes, und das Icon muss in beiden lesbar sein:
  - **indigo** (Standard): dunkler Grund, Animationen und Leuchten aktiv.
  - **flat-light**: heller, weißer Grund, **kein Leuchten** (Lichthöfe haben Deckkraft 0) und **keine Animation** (alles steht auf Frame 0).
- Farben kommen **nie** als feste Werte ins SVG, sondern nur als Token-Verweise (`C.*`, siehe Abschnitt 5). So können Themes alles umfärben.
- Animationen laufen **nur über CSS-Klassen** (`sd-anim-*`, siehe Abschnitt 6), nie über SMIL (`<animate>`) oder JavaScript.
- Code ist modernes JavaScript (ES-Module), keine Abhängigkeiten. Jede Funktion gibt das SVG als **String** zurück (Template-Literals).

---

## 2. Zwei Arten von Beiträgen

### A) Neuer Typ (neues Gerät mit eigener Logik)

Datei **`src/icons/<typ>.js`** (Typname klein, englisch, ein Wort, z. B. `kettle`). Exporte:

| Export | Pflicht | Bedeutung |
|---|---|---|
| `render(hass, cfg, uid)` | ja | zeichnet das Icon, Rückgabe siehe unten |
| `STATES` | ja | Array aller möglichen `state`-Werte, inklusive `'unavailable'` |
| `KEY_ATTRS` | nein | Attributnamen der Haupt-Entität, deren Änderung ein Neuzeichnen auslösen soll (z. B. `['current_position']`) |
| `ENTITY_KEYS` | nein | Konfig-Schlüssel mit **zusätzlichen** Entitäten, die beobachtet werden sollen (z. B. `['battery', 'temperature']`) |

**Parameter von `render`:**
- `hass.states[entity_id]` liefert `{ state: string, attributes: {...} }` oder `undefined`, wenn die Entität fehlt.
- `cfg` ist die Kachel-Konfiguration: `cfg.entity` (Haupt-Entität), dazu optionale Schlüssel wie `cfg.power`, `cfg.battery` oder `cfg.temperature`.
  Folgende Schlüssel werden **immer** beobachtet und brauchen keinen Eintrag in `ENTITY_KEYS`: `entity`, `power`, `humidity`, `sun`, `charging`.
  Bei der Haupt-Entität lösen schon `state`, `rgb_color`, `brightness`, `hvac_action`, `temperature`, `current_temperature` und `media_title` ein Neuzeichnen aus.
- `uid` ist eine eindeutige Kennung je Kachel (String oder Zahl). **Jede `id` im SVG muss sie enthalten**, z. B. `` `${uid}-kt-body` ``,
  sonst überschreiben sich Verläufe mehrerer Kacheln gegenseitig. Einen Standardwert setzen: `render(h, c, uid = 'kt')`.

**Rückgabe von `render`:** `{ svg, label, state, act, dim }`

| Feld | Typ | Bedeutung |
|---|---|---|
| `svg` | String | SVG-Fragment für die viewBox 0 0 120 120 |
| `label` | String | Statuszeile, deutsch, Zahlen mit Komma (`num()`), Teile mit „ · “ verbunden, z. B. `'kocht · 2,2 kW · 86 °C'` |
| `state` | String | ein Wert aus `STATES`; landet als `data-state` am Element und dient Themes als Haken |
| `act` | Boolean | aktiv: Statuszeile in Akzentfarbe |
| `dim` | Boolean | inaktiv: Die Karte dimmt das **ganze** Icon (Deckkraft .5). Das SVG selbst wird dafür nicht abgedunkelt. |

Robustheit: Fehlt die Entität (`hass.states[cfg.entity]` ist `undefined`) oder ist ihr Zustand `unavailable` oder `unknown`,
dann gilt `state: 'unavailable'` mit `label: 'nicht erreichbar'`. Das Icon muss auch mit `hass = { states: {} }` gültiges SVG liefern.

### B) Bauform eines bestehenden Typs (andere Gestalt, gleiche Logik)

Datei **`src/icons/<typ>/<variante>.js`**, z. B. `src/icons/light/wall.js`. Exporte:

| Export | Bedeutung |
|---|---|
| `NAME` | deutscher Anzeigename, z. B. `'Wandleuchte'` |
| `shape(ctx)` | gibt das SVG-Fragment als String zurück |

Eine Form liest **nur** `ctx`, die Tokens `C` und Helfer aus `util`. Sie liest keine Entitäten und berechnet weder Label noch Zustand,
`act` oder `dim`, denn das alles kommt aus dem Basismodul des Typs. Alle Bauformen eines Typs verhalten sich deshalb gleich, und ein Test prüft das.

**ctx-Felder je Typ:**

| Typ | Bestehende Bauformen (erste = Standard) | `ctx`-Felder |
|---|---|---|
| `light` | `bulb` Birne, `ceiling` Deckenlampe, `floor` Stehlampe, `desk` Tischlampe, `strip` LED-Streifen, `spot` Spot, `tree` Christbaum | `on` (bool), `unav` (bool), `b` (Helligkeit 0–1, aus = 0), `col` (echte Lichtfarbe als `'rgb(r,g,b)'`), `rgb` (`[r,g,b]`), `tone` (`'warm'`/`'neutral'`/`'kalt'`/`''`), `uid` |
| `tv` | `tv`, `projector` Beamer, `console` Konsole | `on`, `label`, `uid` |
| `speaker` | `speaker`, `soundbar` | `play`, `paused`, `off`, `uid` |
| `server` | `server`, `router` | `on`, `uid` |
| `plug` | `plug` Steckdose, `coffee` Kaffeemaschine, `oven` Backofen, `fridge` Kühlschrank | `on`, `unav`, `watts` (Zahl oder `null`), `run` (an **und** `watts` > Schwelle, Standard 5 W), `temp` (°C oder `null`), `uid` |
| `cover` | `shutter` Rollo, `garage` Garagentor | `p` (Position 0–100, 100 = offen), `state` (`open`/`closed`/`partial`/`opening`/`closing`/`unavailable`), `moving`, `opening`, `unav`, `act`, `uid` |

Hinweise:
- `ctx.col` ist die **echte Gerätefarbe** einer Lampe und die einzige Farbe, die nicht aus `C` kommt. Sie ist bereits `rgb(...)`, nie Hex.
- `plug` ist der Weg für **Haushaltsgeräte an einer Mess-Steckdose** (Toaster, Wasserkocher ohne eigene Logik, Mikrowelle …): `run` = Gerät arbeitet.
- `ctx.uid` ist bei Formen schon eindeutig; ids einfach `` `${uid}-xy` `` bilden.

Was passt wann? Braucht das Gerät **eigene Zustände oder ein eigenes Label** (z. B. „kocht“, „mäht“), wird es ein **neuer Typ**.
Reicht die Logik eines bestehenden Typs und nur die Gestalt ist anders (z. B. eine weitere Lampenform), wird es eine **Bauform**.

---

## 3. Verfügbare Helfer und Imports

```js
// in src/icons/<typ>.js
import { C } from '../themes/index.js';
import { num, dly, dur, halo, softHalo, check, heat, OFF } from '../util.js';
// in src/icons/<typ>/<variante>.js (eine Ebene tiefer)
import { C } from '../../themes/index.js';
import { dly, halo, softHalo } from '../../util.js';
```

| Helfer | Wirkung |
|---|---|
| `C.<token>` | Token-Verweis, z. B. `C.deviceBody` ergibt `'var(--_device-body)'`. Tokennamen in camelCase (Tabelle Abschnitt 5). |
| `num(v, dec = 0)` | Zahl als deutscher String mit Komma: `num('3.456', 1)` ergibt `'3,5'`, bei ungültigem Wert `null`. |
| `dly(s)` | Style-Text für eine Animationsverzögerung, skaliert mit dem Tempo-Token: `` style="${dly(.6)}" `` |
| `dur(s)` | Style-Text für eine Animationsdauer (z. B. Drehzahl): `` style="${dur(0.8)}" `` |
| `halo(color, cy = 64, r = 54)` | einfacher, gefüllter Lichthof-Kreis (`class="sd-halo sd-anim-halo"`), pulsiert. |
| `softHalo(color, uid, cy = 64, r = 54, k = 1, cx = 60)` | **weicher Lichthof**: Radialverlauf Farbe → transparent mit eigener id aus `uid`, pulsiert wie `halo()`; `k` = Stärke (1 = normal, >1 kräftiger). Bevorzugt verwenden. |
| `check(cx, cy)` | grüner Haken im Kreis (z. B. „fertig“) |
| `heat(y, delays, xs)` | drei aufsteigende Wärmewellen (`sd-anim-rise`) |
| `OFF` | `['off', 'unavailable', 'unknown', 'standby']` |

Es ist erlaubt und üblich, im Modul **kleine eigene Helfer** zu definieren, etwa für Linien und Verläufe (siehe Beispiele).

---

## 4. Beispiele (lauffähige technische Beispiele)

### 4a. Neuer Typ: `src/icons/kettle.js` (Wasserkocher)

```js
import { C } from '../themes/index.js';
import { num, dly } from '../util.js';

/* Wasserkocher (Beispieltyp). entity: switch des Wasserkochers; optional power: (W), temperature: (°C).
   heizt: an und Leistung > 300 W (ohne power-Sensor: an = heizt); warm: an, aber Leistung darunter; sonst aus.
   Bild: Kocher mit Körper, Basis, Griff rechts, Ausguss links und Wasserfenster mit Füllstand.
   heizt: Lichthof in C.active, Wasser leuchtet, drei Dampffahnen (sd-anim-rise). */
export const STATES = ['heating', 'warm', 'off', 'unavailable'];
export const ENTITY_KEYS = ['temperature']; /* power: wird schon als Basisschlüssel beobachtet */

/* Kleine Helfer: Linie, Verlaufsstopps, linearer/radialer Verlauf (ids immer mit uid) */
const ln = (d, col, op, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const st = (s) => s.map(([o, c, a = 1]) => `<stop offset="${o}" style="stop-color:${c};stop-opacity:${a}"/>`).join('');
const lin = (id, s, x2 = 1, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${st(s)}</linearGradient>`;
const rad = (id, s, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${st(s)}</radialGradient>`;
const val = (h, e) => { if (!e) return null; const n = parseFloat(h.states[e]?.state); return isNaN(n) ? null : n; };

/* Körper: unten breiter als oben, Ecken gerundet (r ≈ 6 bei 44 Breite) */
const BODY = 'M42 38 Q42 32 48 32 H72 Q78 32 78 38 L83 86 Q84 94 76 94 H44 Q36 94 37 86 Z';

export function render(h, c, uid = 'kt') {
  const s = h.states[c.entity];
  const raw = s?.state;
  const unav = !s || raw === 'unavailable' || raw === 'unknown';
  const w = val(h, c.power);
  const t = val(h, c.temperature);
  const on = raw === 'on';
  const state = unav ? 'unavailable' : !on ? 'off' : w === null || w > 300 ? 'heating' : 'warm';
  let label = unav ? 'nicht erreichbar' : ({ heating: 'kocht', warm: 'hält warm', off: 'aus' })[state];
  if (state === 'heating' && w !== null) label += ` · ${num(w / 1000, 1)} kW`;
  if (t !== null && !unav && state !== 'off') label += ` · ${num(t)} °C`;
  const heat = state === 'heating';
  const u = `${uid}-kt`;
  const led = unav ? C.alert : heat ? C.active : on ? C.ok : C.muted;
  const defs = `<defs>`
    + lin(`${u}-b`, [[0, C.white], [.3, C.deviceBody], [1, C.deviceShade]], .9, 1)          /* Körper: Verlauf von hell nach dunkel */
    + lin(`${u}-p`, [[0, C.deviceBody], [1, C.deviceEdge]], 0, 1)                          /* Basis */
    + lin(`${u}-w`, [[0, heat ? C.active : C.waterLight], [1, heat ? C.heat : C.water]], 0, 1) /* Wasser */
    + lin(`${u}-g`, [[0, C.screen2], [1, C.screen]], 0, 1)                                 /* leeres Fensterglas */
    + rad(`${u}-c`, [[0, C.screen, .55], [.6, C.screen, .3], [1, C.screen, 0]])            /* Kontaktschatten */
    + (heat ? rad(`${u}-h`, [[0, C.active, .9], [.55, C.active, .4], [1, C.active, 0]]) : '') /* Lichthof */
    + `</defs>`;
  const svg = defs
    /* aktiver Zustand: weicher Lichthof, pulsiert (sd-anim-halo); in flat-light/Reduced-Motion feste Deckkraft */
    + (heat ? `<circle class="sd-halo sd-anim-halo" cx="60" cy="64" r="54" fill="url(#${u}-h)"/>` : '')
    /* Kontaktschatten unter der Basis */
    + `<ellipse cx="61" cy="104" rx="34" ry="5" fill="url(#${u}-c)"/>`
    /* Basis mit Kontur */
    + `<rect x="30" y="92" width="60" height="10" rx="5" fill="url(#${u}-p)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2"/>`
    + ln('M35 94.5 H70', C.white, .7, 1.4)
    /* Griff rechts: schmaler Bügel mit runden Enden */
    + ln('M79 44 Q96 44 96 60 Q96 76 82 78', C.deviceStroke, .6, 8) + ln('M79 44 Q96 44 96 60 Q96 76 82 78', C.deviceShade, 1, 6)
    + ln('M80 45.5 Q93.5 46 94 58', C.white, .7, 1.5)
    /* Ausguss links */
    + `<path d="M43 40 L30 36 Q28 36 29 38.5 L41 50 Z" fill="url(#${u}-b)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2" stroke-linejoin="round"/>`
    /* Körper mit Kontur (stroke-opacity ≥ .6 für Lesbarkeit in flat-light), Glanzkante oben links, Schattenkante unten rechts */
    + `<path class="sd-body" d="${BODY}" fill="url(#${u}-b)" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.3"/>`
    + ln('M40.5 84 L44.4 39 Q44.6 34.4 49 34.4 H70', C.white, .8, 2)
    + ln('M46 92 H75 Q81.6 92 81 86', C.screen, .25, 2)
    /* Deckel und Knopf */
    + `<rect x="47" y="27" width="26" height="6" rx="2.5" fill="${C.deviceShade}" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1"/>`
    + `<circle cx="60" cy="25" r="3.2" fill="${C.deviceEdge}"/><circle cx="59" cy="24" r="1" fill="${C.white}" fill-opacity=".8"/>`
    /* Wasserfenster: Glas, Füllstand, Glanzstrich */
    + `<rect class="sd-screen" x="52" y="46" width="16" height="38" rx="3" fill="url(#${u}-g)"/>`
    + `<rect x="53.5" y="58" width="13" height="24.5" rx="2" fill="url(#${u}-w)"${state === 'off' || unav ? ' fill-opacity=".55"' : ''}/>`
    + ln('M55 49 V56', C.white, .5, 1.4)
    /* Status-LED am Schalter */
    + `<circle class="sd-led${unav ? ' sd-anim-blink' : ''}" cx="74" cy="88" r="2.2" fill="${led}"/>`
    /* Dampf: drei Fahnen, versetzt; Frame 0 unsichtbar -> Reduced-Motion/flat-light zeigen feste Deckkraft (styles.js) */
    + (heat ? [[30, 0], [36, .6], [24, 1.2]].map(([x, d]) => `<path class="sd-anim-rise" style="${dly(d)}" d="M${x} 30 q-3 -4 0 -8 q3 -4 0 -8" stroke="${C.smoke}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('') : '');
  return { svg, state, dim: state === 'off' || unav, act: heat, label };
}
```

### 4b. Bauform: `src/icons/light/wall.js` (Wandleuchte für den Typ `light`)

```js
import { C } from '../../themes/index.js';

/* Licht-Form „Wandleuchte“ (Beispiel-Bauform). Liest nur ctx (siehe light.js) und Tokens.
   Gerade Wandplatte mit Radius 1,5, runder Wandhalter, nach oben offener Schirm.
   an: Schirm leuchtet in ctx.col, Lichtkegel nach oben und unten, Stärke nach ctx.b; aus: gleiche Form, Schirm matt. */
export const NAME = 'Wandleuchte';

const f2 = (n) => n.toFixed(2);
const ln = (d, col, op, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const st = (s) => s.map(([o, c, a = 1]) => `<stop offset="${o}" style="stop-color:${c};stop-opacity:${a}"/>`).join('');
const lin = (id, s, x1, y1, x2, y2) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st(s)}</linearGradient>`;
const rad = (id, s, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${st(s)}</radialGradient>`;

/* Schirm: Schale, oben weiter als unten, weich gerundeter Boden */
const SHADE = 'M40 46 H80 Q79 70 66 74 H54 Q41 70 40 46 Z';

export function shape(ctx) {
  const { on, unav, b, col, uid } = ctx;
  const u = (id) => `${uid}-${id}`, url = (id) => `url(#${u(id)})`;
  const defs = [
    lin(u('wp'), [[0, C.white], [.3, C.deviceBody], [1, C.deviceShade]], 0, 0, 1, 1),
    rad(u('ar'), [[0, C.white], [.5, C.deviceBody], [1, C.deviceEdge]], .35, .3, .7),
    /* aus: matter weißer Schirm; an: Mitte hell, Rand in Lichtfarbe */
    on ? rad(u('sh'), [[0, C.white], [.45, col], [1, col, .85]], .4, .3, .8)
      : lin(u('sh'), [[0, C.white], [.35, C.deviceBody], [1, C.deviceShade]], 0, 0, 1, 1),
  ];
  if (on) defs.push(
    rad(u('ha'), [[0, col, .9], [.55, col, .4], [1, col, 0]]),
    lin(u('up'), [[0, col, 0], [1, col, .55]], 0, 0, 0, 1),
    lin(u('dn'), [[0, col, .55], [1, col, 0]], 0, 0, 0, 1),
  );
  let s = `<defs>${defs.join('')}</defs>`;
  /* Lichthof und Kegel: Deckkraft nach Helligkeit, Lichthof pulsiert über sd-anim-halo */
  if (on) s += `<g opacity="${f2(.35 + .65 * b)}"><circle class="sd-halo sd-anim-halo" cx="60" cy="58" r="54" fill="${url('ha')}"/></g>`
    + `<path d="M42 46 L30 10 H90 L78 46 Z" fill="${url('up')}" opacity="${f2(.3 + .7 * b)}"/>`
    + `<path d="M55 74 L44 110 H76 L65 74 Z" fill="${url('dn')}" opacity="${f2(.2 + .5 * b)}"/>`;
  /* Wandplatte: gerades Rechteck mit Seitenfläche (Versatz 3/-3) und Lichtkante */
  s += `<rect x="52" y="54" width="16" height="40" rx="1.5" fill="${C.deviceEdge}" transform="translate(3 -3)"/>`
    + `<rect class="sd-body" x="52" y="54" width="16" height="40" rx="1.5" fill="${url('wp')}" stroke="${C.deviceStroke}" stroke-opacity=".6" stroke-width="1.2"/>`
    + ln('M53.6 92 V55.6 H66', C.white, .8, 1.6) + ln('M54 92.4 H66.4 V56', C.screen, .25, 1.6);
  /* Wandhalter: runder Arm vom Schirm zur Platte */
  s += `<circle cx="60" cy="78" r="4.2" fill="${url('ar')}" stroke="${C.deviceStroke}" stroke-opacity=".5" stroke-width="1"/>`;
  /* Schirm: Kontur, Verlauf, Öffnung oben, Glanzbogen */
  s += `<path class="sd-body" d="${SHADE}" fill="${url('sh')}" stroke="${on ? C.white : C.deviceStroke}" stroke-opacity="${on ? .55 : .6}" stroke-width="1.3"/>`
    + `<ellipse cx="60" cy="46" rx="20" ry="3.4" fill="${on ? C.white : C.deviceShade}" fill-opacity="${on ? f2(.5 + .5 * b) : 1}" stroke="${C.deviceStroke}" stroke-opacity=".45" stroke-width="1"/>`
    + ln('M44.5 50 Q45.5 63 52 68', C.white, on ? .7 : .8, 1.8);
  /* Schalter-LED auf der Platte: aus = muted, offline = alert */
  s += `<circle class="sd-led" cx="60" cy="88" r="1.8" fill="${unav ? C.alert : on ? C.ok : C.muted}"/>`;
  return s;
}
```

Die Beispiele zeigen die Technik: Schnittstelle, Token-Verweise, ids mit `uid`, Animationsklassen und Theme-Klassen (`sd-body`, `sd-screen`, `sd-led`).
Die Gestaltung ist in beiden Beispielen eine Wahl und keine Vorgabe (siehe Abschnitt 8).

---

## 5. Farb-Tokens

**Regel:** Im Icon steht **niemals** eine Hex-Farbe (`#fff`, `#6f86ff` …), auch nicht in Kommentaren, denn der Test durchsucht die ganze Datei.
Erlaubt sind nur `C.*`, bei Lampen zusätzlich `ctx.col`. Hellere oder dunklere Abstufungen entstehen über
`opacity`, `fill-opacity`, `stroke-opacity` und `stop-opacity`, nicht über neue Farben. Auch `rgba(...)` oder Farbnamen wie `white` sind nicht erlaubt.
In Verläufen wird die Farbe so gesetzt: `<stop offset="0" style="stop-color:${C.deviceBody};stop-opacity:.6"/>`.
Ein Token, das nicht in dieser Liste steht, darf nicht verwendet werden. Fehlt eine Farbe, sag es im Lieferbericht, statt etwas zu erfinden.

Die Werte gelten für indigo und dienen nur zur Orientierung. Mit (fl) markierte Tokens haben in flat-light einen anderen Wert.

| `C.` | Bedeutung | indigo |
|---|---|---|
| `primary` (fl) | Hauptfarbe Indigo: Konturen, Linien | #6f86ff |
| `primaryLight` (fl) | helles Indigo: verbunden, Nebenakzente | #9fb0ff |
| `accent` (fl) | Orange: Akzent, Fähnchen, Kugeln | #ff8a65 |
| `active` | Bernstein: Betrieb, Wärme, LED läuft | #ffb347 |
| `ok` | Grün: fertig, online, lädt | #2fd58a |
| `alert` | Rot: Fehler, offline, Alarm | #ff5d5d |
| `water` | Wasser, Regen | #3fa9ff |
| `waterLight` | helles Wasser, Gischt | #bfe6ff |
| `deviceBody` (fl) | Gerätekörper (Hauptfläche) | #eef1ff |
| `deviceShade` (fl) | Schattenseite des Geräts, Verlaufsende | #c9d1f7 |
| `deviceInner` | Innenflächen, Einsätze | #d8def8 |
| `deviceEdge` | dunkle Kante, Seitenfläche, Fugen | #b4bde8 |
| `deviceStroke` (fl) | Gerätekontur (= primary) | var(primary) |
| `lineSoft` | weiche Linien, Girlanden, Kabel hell | #c3cbf5 |
| `screen` | fast Schwarz: Displays, Bullaugen, Schatten | #0b0d1c |
| `screen2` | Display etwas heller (Verlauf) | #11142a |
| `panel` (fl) | dunkle Blende, Bedienfeld | #2a2f4a |
| `muted` (fl) | gedämpft: aus, Symbole inaktiv | #8f9bd6 |
| `white` | reines Weiß: Glanz, Lichtkanten | #fff |
| `cyan` | Kälte, Eis, Daten | #7ee0ff |
| `blue` | kräftiges Blau | #5b7cff |
| `purple` | Lila | #c792ea |
| `violet` | Violett (TV-Leuchten) | #7e6bff |
| `yellow` | Gelb: Scheinwerfer, Blitz | #ffd166 |
| `sun` | Sonne, warmes Gold | #ffd27a |
| `warm` | warmes Orange | #ff9f5b |
| `heat` | Hitze, Glut | #ff8a4c |
| `moon` | Mond | #e6eaff |
| `windowNight` | Fenster bei Nacht, dunkler Innenraum | #1a2b4a |
| `filamentOff` | Glühfaden/Lämpchen aus | #4a5278 |
| `filamentOn` | Glühfaden an (halbtransparent dunkel) | rgba(0,0,0,.35) |
| `lightEdge` | Lichtkante halbtransparent weiß | rgba(255,255,255,.5) |
| `drumDark` | dunkle Trommel, Kaffeesatz | #21160f |
| `leaf` | Blattgrün hell | #7fbf4d |
| `smoke` | Rauch, Dampf | #b8bfdc |
| `lamella` | Rollo-/Tor-Lamelle | #dfe4fb |
| `door` | Türblatt | #e4e8fb |
| `tree` | Tannengrün | #2f8f5b |
| `treeShade` | Tanne Schattenseite | #1f6a42 |
| `trunk` | Holz, Stamm | #8b5a2b |
| `grass` | Rasen | #5fbf5a |
| `solar` | Solarzellen-Blau | #2b3f8f |
| `coffee` | Kaffeebraun | #6b4226 |
| `binPaper`, `binPaperShade`, `binPaperStroke` | Tonne Papier (grün) | #34a868 … |
| `binPlastic`, `binPlasticShade`, `binPlasticStroke` | Tonne Kunststoff (gelb) | #f2c230 … |
| `binRest`, `binRestShade`, `binRestStroke` | Tonne Restmüll (schwarz) | #33384a … |
| `binBio`, `binBioShade`, `binBioStroke` | Tonne Bio (braun) | #8b5a2b … |

In flat-light ist `deviceBody` reines Weiß, `deviceShade` sehr hell und `primary`/`deviceStroke` ein dunkleres Indigo.
Damit helle Flächen auf hellem Grund lesbar bleiben, trägt die Außenkontur mit `stroke-opacity` ≥ .6 (siehe Abschnitt 9).

Weitere Tokens wie Kachel, Schrift, `haloOpacity` oder `animSpeed` steuern Karte und CSS. In Icons werden sie nicht direkt verwendet.

---

## 6. Animation

Animiert wird nur, indem man einem Element eine Klasse gibt: `<g class="sd-anim-spin">…</g>`. Die Klassen animieren nur `transform` und `opacity`
(Ausnahme `flow`: `stroke-dashoffset`). Alle Dauern skalieren mit dem Theme-Tempo. Eigene `@keyframes`, `<style>`, `<animate>` oder JavaScript-Timer sind verboten.

| Klasse | Wirkung | Typische Nutzung |
|---|---|---|
| `sd-anim-halo` | Deckkraft pulsiert zwischen Halo-min und Halo-Stärke (2 s) | Lichthof aktiver Geräte (immer zusammen mit `sd-halo`) |
| `sd-anim-glow` | wie halo, mit Spot-Stärke (1,8 s) | Lichtkegel, Scheinwerfer |
| `sd-anim-spin` | volle Drehung (1,6 s, linear) | Trommel, Lüfterrad |
| `sd-anim-rot` | volle Drehung langsam (14 s) | Schneeflocke, Zahnrad, ruhige Drehung |
| `sd-anim-slosh` | ±6 px waagerecht hin und her (1,2 s) | Wasser in der Trommel |
| `sd-anim-shake` | Zittern < 1 px (0,18 s) | vibrierendes Gerät im Betrieb |
| `sd-anim-blink` | Deckkraft 1 ↔ .2, hart (1 s) | Warn-LED, Pfeil „fährt“, offline-LED |
| `sd-anim-chev` | wie blink | Lauf-Pfeile |
| `sd-anim-rise` | steigt 16 px, blendet ein und aus (1,8 s) | Dampf, Wärme, Duft |
| `sd-anim-fall` | fällt 16 px, blendet ein und aus (1 s) | Tropfen, Regen |
| `sd-anim-snow` | wie fall, langsam (2,4 s) | Schnee, Eiskristalle |
| `sd-anim-drift` | gleitet nach rechts, blendet ein und aus (1,6 s) | Luftstrom, Wind |
| `sd-anim-float` | ±3 px waagerecht schweben (4 s) | Wolken |
| `sd-anim-wave` | Deckkraft .25 ↔ 1 (1 s) | Schallwellen, Funk |
| `sd-anim-ripple` | Ring wächst (scale .7 → 1,5) und verblasst (1,4 s) | Wasserringe, Signal |
| `sd-anim-alarm` | Ring scale .6 → 1,6, verblasst (0,9 s) | Alarm, Rauchmelder |
| `sd-anim-flash` | kurzer Blitz, sonst unsichtbar (2,2 s) | Kamera-Blitz, Gewitter |
| `sd-anim-bounce` | scaleY .3 ↔ 1 von unten (0,7 s) | Equalizer-Balken |
| `sd-anim-hop` | kleiner Hüpfer nach oben mit Pause (1,6 s) | Benachrichtigung, Klingel |
| `sd-anim-swing` | Drehung ±14° (0,5 s) | Glocke, Pendel |
| `sd-anim-swing-slow` | Drehung ±14° (3 s) | Oszillieren (Ventilator, Sprenger) |
| `sd-anim-scan` | Drehung ±20° (5 s) | Kamera schwenkt |
| `sd-anim-patrol` | ±14 px hin und her mit ±6° (4 s) | Saug-/Mähroboter fährt |
| `sd-anim-latch` | 5 px hoch und zurück, mit Pause (2,4 s) | Riegel, Schlossbügel |
| `sd-anim-roll` | verschiebt um 6 px nach unten, endlos (0,8 s); mit `sd-rev` nach oben | laufende Lamellen, Förderband |
| `sd-anim-slide` | verschiebt um 80 px nach links, endlos (3 s) | Lauftext-artige Bänder |
| `sd-anim-charge` | scaleY .15 → 1 von unten (2,4 s) | Füllstand lädt (senkrecht) |
| `sd-anim-charge-x` | scaleX .15 → 1 von links (2,4 s) | Füllbalken waagerecht |
| `sd-anim-spray` | scaleY .7 ↔ 1 von unten, Deckkraft .3 ↔ 1 (0,6 s) | Wasserstrahl, Sprühnebel |
| `sd-anim-twinkle` | Deckkraft 1 → .45, scale .85, um die eigene Mitte (1,8 s) | Lichterketten, Sterne, LEDs |
| `sd-anim-feed` | sinkt 8 px und verblasst am Ende (2 s) | Blatt in die Biotonne, Papier einziehen |
| `sd-anim-flow` | `stroke-dashoffset` 0 → −12 (0,8 s) | Fluss in Kabel oder Leitung (Linie mit `stroke-dasharray`, z. B. `2 10`) |
| `sd-anim-binslide`, `sd-anim-flag` | Sonderfälle der Mülltonnen | nicht für neue Icons |

**Drehpunkt:** Bei `spin`, `rot`, `swing` und `swing-slow` ist der Drehpunkt (0,0), also die linke obere Ecke der viewBox. Deshalb das Element
um den gewünschten Punkt drehen, entweder mit `style="transform-box:fill-box;transform-origin:center"` am animierten Element oder
mit einer Gruppe: `<g transform="translate(60 60)"><g class="sd-anim-spin">…um (0,0) gezeichnet…</g></g>`.
Das Element mit der Animationsklasse darf **kein eigenes `transform`-Attribut** haben, weil die Animation es überschreiben würde.
Verschiebung oder Skalierung gehört auf eine äußere Gruppe.

**`dly(s)` und `dur(s)`:** Mehrere gleiche Teile versetzt laufen lassen: `` <path class="sd-anim-rise" style="${dly(.6)}" …/> ``.
Eine Drehzahl ändern: `` <g class="sd-anim-spin" style="${dur(0.8)}"> ``. Beide lassen sich in einem `style` kombinieren, getrennt durch `;`.

**Reduzierte Bewegung und flat-light (wichtig):** Wenn Nutzer „Bewegung reduzieren“ eingestellt haben oder das Theme flat-light aktiv ist,
werden alle Animationen auf **Frame 0** angehalten und Verzögerungen entfallen. Daraus folgt:
- Jeder Zustand muss im **angehaltenen Frame 0** gut und eindeutig aussehen. Das Gerät ist vollständig, nichts ist halb verschoben, und die Zustände bleiben unterscheidbar.
- Klassen, deren Frame 0 unsichtbar wäre, ersetzt das System dann durch feste Deckkraft:
  `halo` (Halo-Stärke, in flat-light 0), `glow` (Spot-Stärke, in flat-light 0), `rise`/`fall`/`snow`/`drift` (.8), `ripple`/`alarm`/`wave` (.6),
  `flash`/`spray`/`flow`/`feed` (1). Bei `bounce`, `charge` und `charge-x` entfällt die Animation, das Element erscheint in voller Größe.
- In flat-light sind Lichthöfe also **unsichtbar**. Der Zustand „an/aktiv“ darf deshalb nie nur am Lichthof hängen.
  Das Gerät selbst muss ihn zeigen, etwa durch Farbe, eine LED, Füllung oder Dampf.
- Ein mit `transform` animiertes Element darf nicht auf eine Bewegung angewiesen sein, um sichtbar zu werden (Frame 0 = Ausgangslage).

**Höchstens 12 animierte Elemente** je Icon und Zustand. Lieber eine Gruppe animieren als zwölf Einzelteile.

---

## 7. Komposition und Zustände

### 7.1 Aufbau
- Das Motiv sitzt zentriert in 0 0 120 120 mit etwa 8 px Rand. Lichthöfe dürfen bis an den Rand reichen.
- Zeichenreihenfolge: `<defs>` → Lichthof → Kontaktschatten → Rückseiten/Seitenflächen → Körper → Details → Glanz → animierte Effekte obenauf.
- Wiederholte Teile per Schleife erzeugen oder einmal in `<defs>` als `<g id="${uid}-x">` anlegen und per `<use href="#${uid}-x" x=".." y=".."/>` setzen. Das hält das SVG klein.
- Klassen für Themes vergeben, wo passend: `sd-body` (Hauptkörper), `sd-screen` (Display), `sd-led` (Status-LED), `sd-halo` (Lichthof),
  `sd-stroke`/`sd-stroke-thin` (Kontur, deren Stärke ein Theme ändern darf).
- Filter (`<filter>`, Blur) sind nicht erlaubt; Tiefe und Glanz entstehen über Verläufe, Deckkraft und Flächen.

### 7.2 Zustände darstellen
- **Aktiv** (läuft, an, lädt): ein Lichthof in einer passenden Farbe (`active`, `ok`, `cyan` oder `ctx.col`), dazu eine Bewegung, die den Vorgang zeigt, und eine farbige LED oder Füllung.
- **Aus:** gleiche Form, kein Leuchten; Lampen und LEDs in `C.filamentOff` oder `C.muted`. **Nicht** zusätzlich abdunkeln, das übernimmt die Karte über `dim`.
- **unavailable:** Die Form bleibt erkennbar. Wo sinnvoll, zeigt die Status-LED `C.alert` (gern mit `sd-anim-blink`). Kein Leuchten.
- Zwischenzustände (pausiert, fertig, Fehler, warm halten) sollen sich auf einen Blick unterscheiden, auch im angehaltenen Frame 0.

---

## 8. Aussehen frei wählbar

Der Stil ist frei. Es gibt keine Vorgabe für Licht, Verläufe, Rundungen, Plastizität oder Farbwahl innerhalb der Tokens.

- Wer zum bestehenden Icon-Satz passen will, orientiert sich an den vorhandenen Icons des Projekts (Galerie `dev/gallery.html`).
- Wer einen eigenen Icon-Satz baut, darf völlig anders aussehen (etwa flach, als Linien-Icons oder in einer anderen Gestaltung).
  Er muss aber die technischen Regeln aus Abschnitt 9 einhalten: Schnittstelle, Tokens, ids, Animationsregeln, Frame 0 und Lesbarkeit.
- Die gewünschte Optik wird in der Prompt-Vorlage über den Platzhalter `<STIL>` angegeben (Abschnitt 13).

---

## 9. Harte Regeln (Checkliste)

- [ ] **Keine Hex-Farben**, nirgends in der Datei, auch nicht in Kommentaren. Keine `rgb()`/`rgba()`-Literale und keine Farbnamen. Nur `C.*` (und bei Licht `ctx.col`).
- [ ] Nur Tokens aus der Tabelle in Abschnitt 5.
- [ ] **Kein `<filter>`**, kein `feGaussianBlur`, kein `<text>`, kein `<image>`, kein `<style>`, kein `<animate>`/SMIL, kein `<foreignObject>`.
- [ ] **Keine externen Ressourcen**: keine URLs, keine Fonts, keine Bilder, kein `href` außer `#${uid}-…`.
- [ ] Das SVG ist **wohlgeformtes XML**: jedes Element geschlossen, keine doppelten Attribute (Achtung: `class` nur einmal je Element).
- [ ] **Jede `id` enthält `uid`** (`` `${uid}-…` ``), und jeder `url(#…)`/`href="#…"` verweist auf eine solche id.
- [ ] **Höchstens ca. 7 KB** SVG-String je Zustand (Lichterketten mit vielen Lichtern höchstens 10 KB).
- [ ] **Nicht im SVG abdunkeln**, wenn das Gerät aus oder inaktiv ist; das macht die Karte über `dim: true`.
- [ ] **Höchstens 12 animierte Elemente** je Zustand; nur die Klassen aus Abschnitt 6; Verzögerungen und Dauern nur über `dly()`/`dur()`.
- [ ] Frame 0 jedes Zustands ist eindeutig (reduzierte Bewegung, flat-light); „aktiv“ ist auch ohne Lichthof erkennbar.
- [ ] **Lesbarkeit**: Das Icon ist bei 84 px in indigo **und** flat-light erkennbar. Außenkontur mit `stroke-opacity` ≥ .6, damit helle Flächen in flat-light nicht im Grund verschwinden.
- [ ] Viewbox 0 0 120 120.
- [ ] **Labels deutsch**, Zahlen mit Komma (`num()`), Einheiten mit Leerzeichen („2,2 kW“, „86 °C“, „64 %“), Teile mit „ · “ getrennt; offline = „nicht erreichbar“.
- [ ] `state` ist immer ein Wert aus `STATES`, und `STATES` enthält `'unavailable'`.
- [ ] Fehlende Entität oder `hass = { states: {} }` darf keinen Fehler werfen.
- [ ] Eine Form (`shape`) liest nur `ctx`, `C` und `util`, keine Entitäten.
- [ ] **Nichts von fremden Produkten oder Marken nachbauen:** keine Logos, kein Markendesign, keine Icons anderer Dashboards oder Icon-Sets, keine Markennamen
      in Code, Kommentaren oder Namen. Geräte generisch zeichnen.
- [ ] Code: ES-Module, keine Abhängigkeiten, keine Seiteneffekte beim Import, Kommentare deutsch.

---

## 10. Szenendatei für Galerie und Tests

Zu jedem neuen Typ und zu jeder neuen Bauform gehört eine **Szene** `dev/scenes/<name>.js`. Sie listet Beispielzustände für die Galerie
(Klick wechselt den Zustand) und für den automatischen Test. Name: bei einem Typ `<typ>.js`, bei einer Bauform `<typ>-<variante>.js`.

Das Format ist ein **klassisches Skript ohne import/export**. Jeder Zustand ist `[Anzeigename, { entity_id: [state, attributes?] }]`:

```js
/* Szene kettle (Wasserkocher). Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'kettle', entity: 'switch.wasserkocher', power: 'sensor.wasserkocher_p', temperature: 'sensor.wasserkocher_t', name: 'Wasserkocher' },
  states: [
    ['kocht', { 'switch.wasserkocher': ['on'], 'sensor.wasserkocher_p': ['2200'], 'sensor.wasserkocher_t': ['86'] }],
    ['hält warm', { 'switch.wasserkocher': ['on'], 'sensor.wasserkocher_p': ['40'], 'sensor.wasserkocher_t': ['80'] }],
    ['kocht ohne Sensor', { 'switch.wasserkocher': ['on'] }],
    ['aus', { 'switch.wasserkocher': ['off'], 'sensor.wasserkocher_p': ['0'] }],
    ['offline', { 'switch.wasserkocher': ['unavailable'] }],
  ],
});
```

Für eine Bauform steht die Variante in `cfg`, z. B. für die Wandleuchte (Attribute wie in HA: `color_mode`, `rgb_color` bzw. `color_temp_kelvin`, `brightness` 0–255):

```js
/* Szene Licht-Form wall – Wandleuchte. Klassisches Skript, kein import/export. */
(globalThis.SD_SCENE_PARTS ||= []).push({
  cfg: { icon: 'light', variant: 'wall', entity: 'light.flur_wand', name: 'Wandleuchte' },
  states: [
    ['warmweiß', { 'light.flur_wand': ['on', { color_mode: 'rgb', rgb_color: [255, 190, 112], brightness: 230 }] }],
    ['2700 K', { 'light.flur_wand': ['on', { color_mode: 'color_temp', color_temp_kelvin: 2700, brightness: 200 }] }],
    ['blau gedimmt', { 'light.flur_wand': ['on', { color_mode: 'rgb', rgb_color: [80, 130, 255], brightness: 50 }] }],
    ['aus', { 'light.flur_wand': ['off'] }],
    ['offline', { 'light.flur_wand': ['unavailable'] }],
  ],
});
```

Regeln für Szenen:
- **Jeder Wert aus `STATES` muss in mindestens einer Szene vorkommen**, und die Szene darf keinen Zustand liefern, der nicht in `STATES` steht (Test).
- Auch Randfälle zeigen: ohne optionalen Sensor, Einheit `kW` statt `W` (`['3.7', { unit_of_measurement: 'kW' }]`), offline.
- Bei Licht mindestens einmal warm, eine kräftige Farbe, gedimmt, aus und offline.

---

## 11. Wo neue Dateien eingetragen werden

Diese Stellen ändert der Projektbetreuer. Das LLM liefert dafür nur die **genaue Zeile** (siehe Lieferformat).

**Neuer Typ:**
1. `src/icons/index.js`: Import ergänzen (`import * as kettle from './kettle.js';`) und den Namen im Objekt `ICONS` anhängen.
   Optional kann die automatische Zuordnung (Domain/device_class oder Namensmuster → Typ) ergänzt werden; die Zuordnungsregel als Satz angeben.
2. `dev/scenes/manifest.js`: Szenenname im Array `globalThis.SD_SCENE_FILES` eintragen, vor den `drag-*`-Einträgen (z. B. `'kettle'`).
3. `dev/gallery.html`: `<script src="scenes/kettle.js"></script>` hinter die übrigen Szenen-Skripte.

**Bauform:**
1. `src/icons/<typ>/shapes.js`: Import ergänzen (`import * as wall from './wall.js';`) und im Objekt `SHAPES` anhängen.
   Bei `light` stehen **alle** Formen in `SHAPES`, auch der Standard `bulb`. Bei `tv`, `speaker`, `server`, `plug` und `cover` steht dort nur alles **außer** dem Standard.
2. `src/icons/<typ>.js`: den Variantennamen hinten an `VARIANTS` anhängen (z. B. `'wall'`). Die Reihenfolge von `SHAPES` muss zu `VARIANTS` passen.
3. `dev/scenes/manifest.js` und `dev/gallery.html` wie oben (Szene `light-wall`).

Danach laufen `npm test` (gültiges SVG, keine Hex-Farben, nur bekannte Tokens, alle `STATES` in Szenen, alle Varianten in Szenen,
Formen haben `NAME` und `shape`, alle Licht-Formen liefern gleiche Logik) und die Sichtprüfung in der Galerie in indigo und flat-light.

---

## 12. Lieferformat (so antwortest du)

Gib genau das zurück, ohne weitere Erklärungen davor:

1. **Jede neue Datei vollständig** als eigener Codeblock, direkt darüber eine Zeile mit dem Pfad in Backticks, z. B.:

   `src/icons/kettle.js`
   ```js
   …vollständiger Inhalt…
   ```

   `dev/scenes/kettle.js`
   ```js
   …vollständiger Inhalt…
   ```
   Keine Auslassungen („…“), keine Platzhalter, keine Schnipsel. Die Dateien müssen so wie sie sind lauffähig sein.
2. **Einträge in bestehenden Dateien** als kurze Liste mit Datei und genauer Zeile (siehe Abschnitt 11), ohne die ganze Datei neu auszugeben.
3. **Zustandsliste** als kleine Tabelle: `state` | Label-Beispiel | was man sieht | animierte Elemente (Anzahl, Klassen).
4. **Selbstprüfung** in höchstens 5 Zeilen: geschätzte Größe je Zustand in KB, Bestätigung der Checkliste (Abschnitt 9),
   und **offene Punkte** (fehlende Tokens, unklare Zustände der Entität, Annahmen).

---

## 13. Prompt-Vorlage zum Kopieren

Die Platzhalter in spitzen Klammern ersetzen und den Text zusammen mit **dieser ganzen Datei** an das LLM geben.

```text
Du bekommst unten den Leitfaden „Leitfaden: neue Icons für sundial-dash“. Halte dich genau daran.

Aufgabe: Baue ein neues Icon für <GERÄT>.

- Home Assistant: Domain/device_class <HA-DOMAIN/device_class>
  (z. B. „switch, Leistung über einen Sensor in W“ oder „lawn_mower“ oder „light“)
- Zustände, die das Icon zeigen soll: <ZUSTÄNDE>
  (je Zustand: Bedingung in HA → gewünschtes Label → was im Bild passiert)
- Art des Beitrags: Entscheide nach Abschnitt 2, ob es ein neuer Typ (src/icons/<typ>.js) oder eine Bauform
  eines bestehenden Typs (src/icons/<typ>/<variante>.js) wird, und begründe es in einem Satz.
- Optik: <STIL> (z. B. „flach“, „Soft 3D“ oder „Linien-Icons“; Details zur Wahl in Abschnitt 8)

Anforderungen:
- Die technischen Regeln aus Abschnitt 9 sind verbindlich: keine Hex-Farben, nur C.*-Tokens, ids mit uid, keine Filter,
  kein Text, ≤ 7 KB je Zustand, ≤ 12 animierte Elemente, Frame 0 eindeutig, Labels deutsch mit Komma,
  nichts von fremden Marken oder Produkten nachbauen.
- Lesbarkeit bei 84 px in indigo und flat-light.
- Szenendatei nach Abschnitt 10 mit allen Zuständen inklusive offline und Randfällen.
- Antwort genau im Lieferformat aus Abschnitt 12.

<HIER DEN LEITFADEN EINFÜGEN>
```
