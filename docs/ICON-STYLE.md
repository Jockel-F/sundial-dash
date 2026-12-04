# Icon-Stil „Soft 3D++, weich gerundet“ (verbindlich für alle neuen Icons)

Der Stil ist **Soft 3D++**: sichtbare Ober- und Seitenfläche, leicht isometrisch, kräftige Glanzlichter,
dazu eine **maßvolle Rundung** – nicht kantig, aber auch nicht alles rund.
Geräte wirken wie echte, sanft entgratete Produkte; was in echt eckig oder spitz ist, bleibt es.

## Rundungen (Pflicht) – „so rund wie das echte Gerät“
- **Gerätekörper** (Kühlschrank, Wallbox, Drucker, Ofen, Kaffeemaschine, Router, Konsole, Beamer): Eckradius **ca. 10–15 % der kürzeren Seite** – erkennbar abgerundet wie ein modernes Gerät, aber klar kastenförmig, **keine Kissen-/Pillenform**. Ober- und Seitenfläche als echte Flächen mit kleinem Radius an den Kanten (2–4), die Kante Front/Seite darf als Knick sichtbar sein.
- **Bleibt spitz/gerade** (nur minimal entgratet, Radius 1–2 bzw. `stroke-linejoin="round"`): Dächer, Giebel und Torrahmen (Garage), Tannenspitze und Tannenetagen (Christbaum = klare, gestaffelte Dreiecke/Etagen mit leicht gewellter Unterkante, **nicht bauchig**), Stern, Solarpaneel und Zellen, Leinwand, Lamellen/Paneele, Tischplatte, Wand.
- **Darf rund sein**, weil es in echt rund ist: Lampenschirme, Kuppeln (Mähroboter), Linsen, Knöpfe, LEDs, Kugeln, Kabel, Wasserbögen, Pool-Ecken (moderater Radius), Rasenscheibe.
- Details: Griffe als schmale Stäbe mit runden Enden (nicht als dicke Pillen), Displays mit kleinem Radius (2–3).
- Faustregel: Wenn ein Laie das Icon „aufgeblasen“ oder „aus Knete“ nennen würde, ist es zu rund.

## Referenz-Icons
Diese vier Icons sind der **verbindliche Maßstab** für Rundung, Tiefe und Detailgrad aller neuen und künftig überarbeiteten Icons
(ansehen in `dev/gallery.html`):
| Icon | Datei | Was es vorgibt |
|---|---|---|
| Kühlschrank | `src/icons/plug/fridge.js` | Gerätekörper: Kasten mit Radius ≈ 13 %, ebene Ober-/Seitenfläche mit sichtbarer Kante, schmale Stabgriffe, Display r 2–3 |
| Wallbox | `src/icons/charger.js` | Wandgerät kastenförmig (r ≈ 6 bei 46×62), runde Teile nur wo echt rund (Display, LED-Ring, Kabel) |
| Garagentor | `src/icons/cover/garage.js` | Bauliches bleibt gerade: spitzer Giebel, gerader Rahmen (r ≈ 1,5), Paneele r 1 |
| Christbaum | `src/icons/light/tree.js` | Organisches mit Charakter: gestaffelte spitze Etagen mit leicht gewellter Unterkante, Lichter/Kugeln rund |
Neue Icons sollen neben diesen vier wie aus einem Guss wirken.

## Erkenntnisse aus der Entwicklung
- **flat-light:** Weiße Geräte verschwinden auf hellem Grund. Die Außenkontur der Silhouette deshalb immer in `C.deviceStroke` mit `stroke-opacity` ≥ .6 (in indigo wirkt das weich, in flat-light ist `deviceStroke` dunkler und trägt).
- **Lichterketten:** Warmweiße Lichter heben sich bei 84 px nur mäßig von der Girlande ab → Lichthof je Licht etwas größer/kräftiger (r 5–6, Deckkraft .5–.6·`b`), Girlande dezent (`C.lineSoft`, .4).
- **SVG-Größe:** S3 braucht mehr Pfade; Richtwert **≤ 7 KB je Zustand** (statt 4 KB), Lichterketten mit vielen Lichtern max. 10 KB. Wiederholte Elemente per Schleife erzeugen, Verläufe je Icon wiederverwenden.
Bestands-Icons bleiben vorerst unverändert (Pixelgleichheit); eine Umstellung des Bestands ist ein eigener späterer Schritt.

## Anmutung
- Plastisch, weich, freundlich, hochwertig. Gut lesbar bei 84×84 px auf dunklem Glas (indigo) **und** auf hellem Grund (flat-light).
- Licht kommt von **oben links**. Jede größere Fläche hat einen Verlauf hell (oben links) → dunkler (unten rechts).
- „Mehr 3D“ als in der Vorlage heißt konkret:
  1. **Körperverlauf** kräftiger: `deviceBody` → `deviceShade` (Geräte), bei farbigen Körpern Grundfarbe → Schattenton.
  2. **Lichtkante (Rim-Light)**: dünne Linie (1,5–2,5) entlang der oberen/linken Kante in `C.white`, `stroke-opacity` .55–.8.
  3. **Schattenkante**: dünne Linie entlang unten/rechts in `C.deviceStroke` oder `C.screen`, `stroke-opacity` .25–.4.
  4. **Seitenfläche/Tiefe** bei kastenförmigen Geräten (Drucker, Ofen, Kühlschrank, Router, Wallbox, Konsole …): rechts/unten eine 3–6 px tiefe, dunklere Fläche (leichte Isometrie, kein echtes 3D-Rendering).
  5. **Kontaktschatten** unter freistehenden Objekten: Ellipse in `C.screen`, `fill-opacity` .45–.6 (rx ≈ halbe Objektbreite, ry 3–5).
  6. **Glanzlicht** auf Glas, Bildschirmen, Kugeln, Wasser: kurzer Bogen oder kleine Ellipse in `C.white`, Deckkraft .35–.7.
  7. **Leuchtende Teile** (Lampen, LEDs, Lichterketten): Radialverlauf `C.white` (Mitte, oben links versetzt) → Lichtfarbe → etwas dunklerer Rand; dazu ein weicher Lichthof (Radialverlauf Lichtfarbe → transparent) statt Blur-Filter.
- Konturen sparsam: Hauptsilhouette darf eine dezente Kontur in `C.deviceStroke` haben (`sd-stroke-thin` oder stroke-opacity .4–.6); Tiefe entsteht vor allem über Verläufe, nicht über dicke Linien.

## Technik (Pflicht)
- `viewBox` 0 0 120 120, Motiv zentriert, ca. 8 px Rand. Kein Text, keine Bilder, keine Filter (`<filter>`, `feGaussianBlur`) – Performance auf Wandtablets.
- **Farben nur über Tokens** (`C.*` aus `src/themes/index.js`), keine Hex-Werte (Test prüft das). Abstufungen über `opacity`/`fill-opacity`/`stop-opacity`.
- **Verläufe**: in `<defs>` im eigenen SVG; **ids immer mit uid**: `` id="${uid}-body" `` (Form-Module: `ctx.uid`, Typen: Parameter `uid`). Farben im Verlauf so: `<stop offset="0" style="stop-color:${C.deviceBody}"/>`. Lichtfarbe von Lampen: `ctx.col`.
- Weiße Haushaltsgeräte: Körper `C.deviceBody`/`C.deviceShade` (Design-Regel „Haushaltsgeräte sind weiß“).
- Animation nur über vorhandene Klassen `sd-anim-*` (siehe `src/styles.js`, `docs/THEMING.md`), Verzögerungen über `dly()`, Dauer über `dur()`. Max. 12 gleichzeitig animierte Elemente je Icon, nur `opacity`/`transform` animieren. Animierte Gruppen so bauen, dass Reduced-Motion (pausiert, Frame 0) und flat-light (pausiert, statische Ersatzwerte) noch gut aussehen.
- Aktive Zustände bekommen einen weichen Lichthof: `softHalo()` aus util (Radialverlauf, pulsiert; `halo()` als Vollkreis bleibt dem Bestand vorbehalten), inaktive Zustände dimmt die Karte selbst (`dim`) – **nicht** zusätzlich im SVG abdunkeln. „Aus“ heißt: gleiche Form, kein Leuchten (Lampen/LEDs in `C.filamentOff`/`C.muted`).
- `unavailable`: Form bleibt erkennbar, Status-LED in `C.alert` wo sinnvoll.
- SVG-String je Zustand möglichst ≤ 7 KB (siehe oben).

## Abnahme je Icon
- Sichtprüfung **indigo und flat-light**, alle Zustände der Szene, auf 84 px: Tiefe erkennbar, nichts abgeschnitten, Zustände unterscheidbar, wirkt zusammen mit den anderen neuen Icons wie aus einem Guss.
- `npm test` grün (gültiges SVG, keine Hex, nur bekannte Tokens).
