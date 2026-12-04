/* Standard-Theme „indigo“ = der abgenommene Look. Schlüssel = Token-Name ohne Präfix (--sd-<schlüssel>).
   Werte sind Standardwerte; von außen überschreibbar über --sd-<schlüssel> (HA-Theme, eigenes CSS, card-mod).
   null = kein Standardwert (Token wirkt nur, wenn von außen gesetzt). */
export default {
  name: 'indigo',
  tokens: {
    /* Hauptpalette */
    'primary': '#6f86ff', 'primary-light': '#9fb0ff', 'accent': '#ff8a65', 'active': '#ffb347',
    'ok': '#2fd58a', 'alert': '#ff5d5d', 'water': '#3fa9ff',
    'device-body': '#eef1ff', 'device-shade': '#c9d1f7', 'device-stroke': 'var(--_primary)', 'screen': '#0b0d1c',
    /* Erweiterte Palette (Details in den Icons) */
    'line-soft': '#c3cbf5', 'device-inner': '#d8def8', 'device-edge': '#b4bde8', 'screen-2': '#11142a',
    'panel': '#2a2f4a', 'muted': '#8f9bd6', 'cyan': '#7ee0ff', 'blue': '#5b7cff', 'purple': '#c792ea',
    'yellow': '#ffd166', 'sun': '#ffd27a', 'warm': '#ff9f5b', 'heat': '#ff8a4c', 'violet': '#7e6bff',
    'water-light': '#bfe6ff', 'drum-dark': '#21160f', 'leaf': '#7fbf4d', 'white': '#fff', 'moon': '#e6eaff',
    'window-night': '#1a2b4a', 'filament-off': '#4a5278', 'filament-on': 'rgba(0,0,0,.35)', 'light-edge': 'rgba(255,255,255,.5)',
    /* M2: neue Icons (Rauch, Rollo-Lamelle, Türblatt) */
    'smoke': '#b8bfdc', 'lamella': '#dfe4fb', 'door': '#e4e8fb',
    /* M4: Formen und neue Typen (Christbaum, Rasen, Solarpaneel, Kaffee) */
    'tree': '#2f8f5b', 'tree-shade': '#1f6a42', 'trunk': '#8b5a2b', 'grass': '#5fbf5a', 'solar': '#2b3f8f', 'coffee': '#6b4226',
    /* Mülltonnen: Körper / Schatten / Kontur */
    'bin-paper': '#34a868', 'bin-paper-shade': '#237a4a', 'bin-paper-stroke': '#7fe0a8',
    'bin-plastic': '#f2c230', 'bin-plastic-shade': '#c99a12', 'bin-plastic-stroke': '#ffe17a',
    'bin-rest': '#33384a', 'bin-rest-shade': '#1c1f2b', 'bin-rest-stroke': '#8f9bd6',
    'bin-bio': '#8b5a2b', 'bin-bio-shade': '#5e3b1a', 'bin-bio-stroke': '#c99062',
    /* Kachel (wirkt bei `tile: true`) */
    'tile-bg': 'rgba(11,13,28,.55)', 'tile-border': '1px solid rgba(111,134,255,.16)', 'tile-radius': '22px',
    'tile-blur': '16px', 'tile-shadow': 'none', 'tile-texture': 'none', 'tile-padding': '8px 2px 6px',
    /* Icon und Text */
    'icon-size': '84px', 'icon-filter': 'none', 'shape-rendering': 'auto', 'stroke-width': '1',
    'name-color': 'rgba(230,234,255,.92)', 'state-color': 'rgba(159,176,255,.75)', 'state-active-color': 'var(--_accent)',
    'font-family': 'inherit', 'name-size': '13px', 'state-size': '11.5px', 'text-transform': 'none', 'letter-spacing': 'normal',
    /* Leuchten und Bewegung */
    'dim-opacity': '.5', 'halo-opacity': '.36', 'halo-min': '.12', 'spot-opacity': '.55', 'spot-min': '.2',
    'anim-speed': '1', 'anim-state': 'running', 'anim-easing': null,
    /* M4: Wert-Anzeige beim Ziehen (Part value) */
    'value-bg': 'rgba(11,13,28,.72)', 'value-color': 'var(--_white)', 'value-size': '18px', 'value-radius': '12px', 'value-shadow': '0 2px 10px rgba(0,0,0,.35)',
  },
};
