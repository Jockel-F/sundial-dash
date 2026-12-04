/* Mock-Szenen für Galerie und Node-Test: je Icon eine Konfig und Zustände (Name, states-Objekt). */
{
const SCENES = [
  { cfg: { icon: 'washer', entity: 'input_select.wm', power: 'sensor.wm_p', name: 'Waschmaschine' }, states: [
    ['läuft', { 'input_select.wm': ['Läuft'], 'sensor.wm_p': ['1850'] }], ['fertig', { 'input_select.wm': ['Fertig'] }], ['aus', { 'input_select.wm': ['Aus'] }]] },
  { cfg: { icon: 'dryer', entity: 'input_select.tr', power: 'sensor.tr_p', name: 'Trockner' }, states: [
    ['läuft', { 'input_select.tr': ['Läuft'], 'sensor.tr_p': ['640'] }], ['fertig', { 'input_select.tr': ['Fertig'] }], ['aus', { 'input_select.tr': ['Aus'] }]] },
  { cfg: { icon: 'light', entity: 'light.a', name: 'Licht' }, states: [
    ['warm', { 'light.a': ['on', { rgb_color: [255, 206, 166], brightness: 230 }] }], ['rot', { 'light.a': ['on', { rgb_color: [255, 60, 60], brightness: 160 }] }],
    ['blau', { 'light.a': ['on', { rgb_color: [80, 130, 255], brightness: 90 }] }], ['aus', { 'light.a': ['off'] }]] },
  { cfg: { icon: 'heater', entity: 'climate.h', name: 'Heizung' }, states: [
    ['heizt', { 'climate.h': ['heat', { hvac_action: 'heating', current_temperature: 19.2, temperature: 21 }] }],
    ['erreicht', { 'climate.h': ['heat', { hvac_action: 'idle', current_temperature: 21.1, temperature: 21 }] }], ['aus', { 'climate.h': ['off'] }]] },
  { cfg: { icon: 'tv', entity: 'media_player.tv', name: 'Fernseher' }, states: [['an', { 'media_player.tv': ['on', { app_name: 'Netflix' }] }], ['aus', { 'media_player.tv': ['off'] }]] },
  { cfg: { icon: 'speaker', entity: 'media_player.sp', name: 'Lautsprecher' }, states: [['spielt', { 'media_player.sp': ['playing', { media_title: 'Eis Eis Baby' }] }], ['Pause', { 'media_player.sp': ['paused'] }]] },
  { cfg: { icon: 'doorbell', entity: 'binary_sensor.db', name: 'Türklingel' }, states: [['klingelt', { 'binary_sensor.db': ['on'] }], ['ruhig', { 'binary_sensor.db': ['off'] }], ['offline', { 'binary_sensor.db': ['unavailable'] }]] },
  { cfg: { icon: 'window', entity: 'binary_sensor.w', name: 'Badfenster' }, states: [['offen', { 'binary_sensor.w': ['on'] }], ['zu', { 'binary_sensor.w': ['off'] }]] },
  { cfg: { icon: 'plug', entity: 'switch.p', power: 'sensor.p', name: 'Steckdose' }, states: [['an', { 'switch.p': ['on'], 'sensor.p': ['3.4'] }], ['aus', { 'switch.p': ['off'] }]] },
  { cfg: { icon: 'climate', entity: 'sensor.t', humidity: 'sensor.hu', name: 'Raumklima' }, states: [['normal', { 'sensor.t': ['21.3'], 'sensor.hu': ['48'] }], ['feucht', { 'sensor.t': ['19.3'], 'sensor.hu': ['71'] }]] },
  { cfg: { icon: 'server', entity: 'binary_sensor.s', name: 'NAS' }, states: [['online', { 'binary_sensor.s': ['on'] }], ['offline', { 'binary_sensor.s': ['off'] }]] },
  { cfg: { icon: 'weather', entity: 'weather.h', sun: 'sun.sun', name: 'Wetter' }, states: [
    ['sonnig', { 'weather.h': ['sunny', { temperature: 18 }], 'sun.sun': ['above_horizon'] }], ['teils', { 'weather.h': ['partlycloudy', { temperature: 12 }], 'sun.sun': ['above_horizon'] }],
    ['bewölkt', { 'weather.h': ['cloudy', { temperature: 6 }], 'sun.sun': ['above_horizon'] }], ['Regen', { 'weather.h': ['rainy', { temperature: 7 }], 'sun.sun': ['above_horizon'] }],
    ['Schnee', { 'weather.h': ['snowy', { temperature: -2 }], 'sun.sun': ['above_horizon'] }], ['Gewitter', { 'weather.h': ['lightning-rainy', { temperature: 21 }], 'sun.sun': ['above_horizon'] }],
    ['Nacht', { 'weather.h': ['clear-night', { temperature: 3 }], 'sun.sun': ['below_horizon'] }]] },
  { cfg: { icon: 'person', entity: 'person.alex', name: 'Alex', color: '#7ee0ff' }, states: [['zuhause', { 'person.alex': ['home'] }], ['unterwegs', { 'person.alex': ['not_home'] }]] },
  { cfg: { icon: 'voice', entity: 'assist_satellite.v', name: 'Voice' }, states: [['hört zu', { 'assist_satellite.v': ['listening'] }], ['bereit', { 'assist_satellite.v': ['idle'] }], ['offline', { 'assist_satellite.v': ['unavailable'] }]] },
  { cfg: { icon: 'tablet', entity: 'sensor.bat', charging: 'binary_sensor.chg', name: 'Tablet' }, states: [
    ['lädt', { 'sensor.bat': ['64'], 'binary_sensor.chg': ['on'] }], ['voll', { 'sensor.bat': ['100'], 'binary_sensor.chg': ['off'] }], ['leer', { 'sensor.bat': ['8'], 'binary_sensor.chg': ['off'] }]] },
  { cfg: { icon: 'updates', name: 'Updates' }, states: [['4 offen', { 'update.a': ['on'], 'update.b': ['on'], 'update.c': ['on'], 'update.d': ['on'] }], ['aktuell', { 'update.a': ['off'] }]] },
  { cfg: { icon: 'calendar', entity: 'input_number.cal', name: 'Kalender' }, states: [['3 Termine', { 'input_number.cal': ['3'] }], ['frei', { 'input_number.cal': ['0'] }]] },
];
const BIN_COLORS = [['green', 'Papier'], ['yellow', 'Kunststoff'], ['black', 'Restmüll'], ['brown', 'Bio']];
const VARIANTS = ['Straßenrand', 'Fähnchen', 'Spotlicht', 'Countdown'];
globalThis.SD_SCENE_PARTS ||= []; // Szenen der neuen Typen: dev/scenes/<typ>.js hängen sich hier an (nach den Tonnen)
globalThis.SD_SCENES = { SCENES, BIN_COLORS, VARIANTS };
}
