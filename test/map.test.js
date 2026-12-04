// Auto-Zuordnung Entität -> Icon (Tabellentest mit typischen Beispiel-Entitäten)
import test from 'node:test';
import assert from 'node:assert/strict';
import { iconFor } from '../src/icons/map.js';
import { ICONS } from '../src/icons/index.js';

const e = (entity_id, attributes = {}, extra = {}) => ({ entity_id, attributes, ...extra });
const BIN = 'input_select.waste_display';

const TABLE = [
  // [Entität, erwartetes Icon, erwartete cfg-Teile]
  [e('weather.home'), 'weather', { sun: 'sun.sun' }],
  [e('person.alex'), 'person'],
  [e('person.sam'), 'person'],
  [e('input_number.termine_nachste_7_tage'), 'calendar'],
  [e('binary_sensor.front_door_doorbell'), 'doorbell'],
  [e('sensor.waste_collection_schedule_altpapier'), 'bin', { color: 'green', variant_entity: BIN }],
  [e('sensor.waste_collection_schedule_gelbe_tonne'), 'bin', { color: 'yellow', variant_entity: BIN }],
  [e('sensor.waste_collection_schedule_restmull_2_wochentlich'), 'bin', { color: 'black', variant_entity: BIN }],
  [e('sensor.waste_collection_schedule_biomull_sommer_winter_rhythmus'), 'bin', { color: 'brown', variant_entity: BIN }],
  [e('light.wohnzimmer_wohnzimmer'), 'light'],
  [e('light.esszimmer_esszimmer_2'), 'light'],
  [e('light.flur'), 'light'],
  [e('input_select.waschmaschine_status', { options: ['Aus', 'Läuft', 'Fertig'] }), 'washer'],
  [e('input_select.trockner_status', { options: ['Aus', 'Läuft', 'Fertig'] }), 'dryer'],
  [e('input_select.spuelmaschine_status', { options: ['Aus', 'Läuft', 'Fertig'] }), 'dishwasher'],
  [e('input_select.geschirrspueler_status'), 'dishwasher'],
  [e('input_select.x', { friendly_name: 'Spülmaschine Status', options: ['Aus', 'Läuft', 'Fertig'] }), 'dishwasher'],
  [e('sensor.tablet_battery_level', { device_class: 'battery' }), 'tablet', { charging: 'binary_sensor.tablet_is_charging' }],
  [e('climate.bt_wohnzimmer', { hvac_modes: ['off', 'heat'] }), 'heater'],
  [e('climate.bt_schlafzimmer'), 'heater'],
  [e('sensor.wohnzimmer_temperatur', { device_class: 'temperature' }), 'climate'],
  [e('binary_sensor.bad_badfenster_tur', { device_class: 'window' }), 'window'],
  [e('media_player.fernseher_im_wohnzimmer', { device_class: 'tv' }), 'tv'],
  [e('media_player.fernseher_im_wohnzimmer'), 'tv'],
  [e('media_player.kitchen_speaker'), 'speaker'],
  [e('media_player.x', { device_class: 'speaker' }), 'speaker'],
  [e('assist_satellite.home_assistant_voice_assist_satellit'), 'voice'],
  [e('binary_sensor.nas_online', { device_class: 'connectivity' }), 'server'],
  [e('binary_sensor.mini_pc_online', { device_class: 'connectivity' }), 'server'],
  [e('switch.garden_plug'), 'plug'],
  [e('switch.esszimmer_steckdose', { device_class: 'outlet' }), 'plug'],
  // neue Typen
  [e('cover.rollo_bad', { device_class: 'shutter' }), 'cover'],
  [e('cover.vorhang'), 'cover'],
  [e('fan.ventilator'), 'fan'],
  [e('vacuum.roborock'), 'vacuum'],
  [e('lock.haustuer'), 'lock'],
  [e('camera.garten'), 'camera'],
  [e('climate.klima_buero', { hvac_modes: ['off', 'cool', 'heat'] }), 'aircon'],
  [e('binary_sensor.tuer', { device_class: 'door' }), 'door'],
  [e('binary_sensor.tuer2', { device_class: 'opening' }), 'door'],
  [e('binary_sensor.flur_motion', { device_class: 'motion' }), 'motion', { device_class: 'motion' }],
  [e('binary_sensor.flur_occ', { device_class: 'occupancy' }), 'motion', { device_class: 'occupancy' }],
  [e('binary_sensor.flur_pres', { device_class: 'presence' }), 'motion'],
  [e('binary_sensor.melder', { device_class: 'smoke' }), 'smoke'],
  [e('binary_sensor.co', { device_class: 'carbon_monoxide' }), 'smoke', { device_class: 'carbon_monoxide' }],
  [e('binary_sensor.gas', { device_class: 'gas' }), 'smoke'],
  [e('binary_sensor.wasser', { device_class: 'moisture' }), 'leak'],
  [e('sensor.fernbedienung_batterie', { device_class: 'battery' }), 'battery'],
];

test('Tabelle: erwartetes Icon, cfg und Existenz in ICONS', () => {
  for (const [ent, icon, cfg = {}] of TABLE) {
    const r = iconFor(ent);
    assert.ok(r, ent.entity_id + ' -> null');
    assert.equal(r.icon, icon, ent.entity_id);
    assert.equal(r.cfg.icon, icon);
    assert.equal(r.cfg.entity, ent.entity_id);
    assert.ok(ICONS[r.icon], r.icon + ' fehlt in ICONS');
    for (const [k, v] of Object.entries(cfg)) assert.equal(r.cfg[k], v, ent.entity_id + ' cfg.' + k);
  }
});

test('Ausgeblendet, Kategorie und unbekannte Domains -> null', () => {
  assert.equal(iconFor(e('light.a', {}, { hidden: true })), null);
  assert.equal(iconFor(e('sensor.x_battery', { device_class: 'battery' }, { entity_category: 'diagnostic' })), null);
  assert.equal(iconFor(e('button.dockhand_restart')), null);
  assert.equal(iconFor(e('update.core')), null);
  assert.equal(iconFor(e('sensor.irgendwas')), null);
  assert.equal(iconFor(e('input_select.theme_auswahl', { options: ['a', 'b'] })), null);
  assert.equal(iconFor(e('input_select.foo_status', { options: ['Aus', 'Läuft', 'Fertig'] })), null);
  assert.equal(iconFor(null), null);
});

test('Override gewinnt (auch gegen hidden), String oder Objekt', () => {
  assert.equal(iconFor(e('switch.trockner'), { 'switch.trockner': 'dryer' }).icon, 'dryer');
  assert.equal(iconFor(e('light.a', {}, { hidden: true }), { 'light.a': 'plug' }).icon, 'plug');
  const r = iconFor(e('sensor.x'), { 'sensor.x': { icon: 'battery', charging: 'binary_sensor.c' } });
  assert.deepEqual(r.cfg, { icon: 'battery', entity: 'sensor.x', charging: 'binary_sensor.c' });
});

test('Namensmuster auf switch/binary_sensor, friendly_name wird als name übernommen', () => {
  assert.equal(iconFor(e('switch.waschmaschine')).icon, 'washer');
  assert.equal(iconFor(e('binary_sensor.geschirrspuler_laeuft')).icon, 'dishwasher');
  assert.equal(iconFor(e('light.a', { friendly_name: 'Wohnzimmer' })).cfg.name, 'Wohnzimmer');
  assert.equal('name' in iconFor(e('light.a')).cfg, false);
});

// U20: Bauformen (variant) und neue Typen. [Entität, Icon, Variante (undefined = keine)]
const fn = (friendly_name, more = {}) => ({ friendly_name, ...more });
const SHAPES = [
  // Licht-Formen (Namen mit Umlauten und gemischter Schreibweise)
  [e('light.decke_wohnzimmer', fn('Deckenleuchte Wohnzimmer')), 'light', 'ceiling'],
  [e('light.ceiling_office'), 'light', 'ceiling'],
  [e('light.stehlampe', fn('Stehlampe')), 'light', 'floor'],
  [e('light.x', fn('Floor Lamp')), 'light', 'floor'],
  [e('light.nachttischlampe', fn('Nachttischlampe')), 'light', 'desk'],
  [e('light.x', fn('Schreibtisch')), 'light', 'desk'],
  [e('light.tischlampe'), 'light', 'desk'],
  [e('light.x', fn('LED-Streifen Küche')), 'light', 'strip'],
  [e('light.tv_lightstrip'), 'light', 'strip'],
  [e('light.led_kueche'), 'light', 'strip'],
  [e('light.x', fn('Spots Flur')), 'light', 'spot'],
  [e('light.x', fn('Deckenstrahler Bad')), 'light', 'spot'],
  [e('light.x', fn('WEIHNACHTSBAUM')), 'light', 'tree'],
  [e('light.christbaum'), 'light', 'tree'],
  [e('light.xmas_tree'), 'light', 'tree'],
  [e('switch.tannenbaum', fn('Tannenbaum')), 'light', 'tree'],
  [e('switch.christbaum_steckdose', { device_class: 'outlet' }), 'light', 'tree'],
  [e('light.wohnzimmer_wohnzimmer'), 'light', undefined],
  // tv / speaker
  [e('media_player.beamer', fn('Beamer')), 'tv', 'projector'],
  [e('media_player.x', fn('Projektor Keller')), 'tv', 'projector'],
  [e('media_player.ps5', fn('PlayStation 5')), 'tv', 'console'],
  [e('media_player.xbox'), 'tv', 'console'],
  [e('media_player.nintendo_switch', fn('Nintendo Switch')), 'tv', 'console'],
  [e('media_player.x', fn('Konsole')), 'tv', 'console'],
  [e('media_player.wz', fn('Beamer', { device_class: 'tv' })), 'tv', 'projector'],
  [e('media_player.soundbar', fn('Soundbar')), 'speaker', 'soundbar'],
  [e('media_player.sonos_beam'), 'speaker', 'soundbar'],
  [e('media_player.x', fn('Sonos Arc', { device_class: 'speaker' })), 'speaker', 'soundbar'],
  [e('media_player.fernseher_im_wohnzimmer'), 'tv', undefined],
  [e('media_player.kitchen_speaker'), 'speaker', undefined],
  // server / router
  [e('binary_sensor.fritz_box_connection', { device_class: 'connectivity' }), 'server', 'router'],
  [e('binary_sensor.x', fn('Router online', { device_class: 'connectivity' })), 'server', 'router'],
  [e('binary_sensor.zigbee_gateway', { device_class: 'connectivity' }), 'server', 'router'],
  [e('binary_sensor.nas_online', { device_class: 'connectivity' }), 'server', undefined],
  // plug-Formen
  [e('switch.kaffeemaschine', fn('Kaffeemaschine')), 'plug', 'coffee'],
  [e('switch.espresso_plug'), 'plug', 'coffee'],
  [e('switch.backofen', fn('Backofen')), 'plug', 'oven'],
  [e('switch.ofen'), 'plug', 'oven'],
  [e('switch.x', fn('Kühlschrank Keller')), 'plug', 'fridge'],
  [e('switch.kuehlschrank'), 'plug', 'fridge'],
  [e('switch.gefriertruhe', { device_class: 'outlet' }), 'plug', 'fridge'],
  [e('switch.garden_plug'), 'plug', undefined],
  // cover / garage
  [e('cover.garagentor', { device_class: 'garage' }), 'cover', 'garage'],
  [e('cover.hoftor', { device_class: 'gate' }), 'cover', 'garage'],
  [e('cover.rollo_bad', { device_class: 'shutter' }), 'cover', undefined],
  // neue Typen
  [e('lawn_mower.automower'), 'mower', undefined],
  [e('valve.garten', { device_class: 'water' }), 'sprinkler', undefined],
  [e('valve.x', fn('Bewässerung Beet')), 'sprinkler', undefined],
  [e('switch.bewaesserung'), 'sprinkler', undefined],
  [e('switch.rasen_sprinkler'), 'sprinkler', undefined],
  [e('switch.x', fn('Regner Garten')), 'sprinkler', undefined],
  [e('switch.poolpumpe', fn('Pool Pumpe')), 'pool', undefined],
  [e('switch.wallbox_laden'), 'charger', undefined],
  [e('sensor.ladestation_status', { options: ['bereit', 'laedt'], device_class: 'enum' }), 'charger', undefined],
  [e('sensor.x', fn('EV Charger')), 'charger', undefined],
  [e('sensor.drucker', fn('Drucker', { options: ['idle', 'printing', 'stopped'] })), 'printer', undefined],
  [{ entity_id: 'sensor.hp_printer', state: 'idle', attributes: {} }, 'printer', undefined],
  [e('sensor.solar_leistung', fn('Solar Leistung', { device_class: 'power' })), 'solar', undefined],
  [e('sensor.pv_power', { device_class: 'power' }), 'solar', undefined],
  [e('sensor.x', fn('Wechselrichter', { device_class: 'power' })), 'solar', undefined],
  [e('sensor.photovoltaik_aktuell', { device_class: 'power' }), 'solar', undefined],
];

test('U20: Bauformen und neue Typen per Domain/device_class/Namensmuster', () => {
  for (const [ent, icon, variant] of SHAPES) {
    const r = iconFor(ent);
    const label = ent.entity_id + ' ' + (ent.attributes.friendly_name || '');
    assert.ok(r, label + ' -> null');
    assert.equal(r.icon, icon, label);
    assert.ok(ICONS[r.icon], r.icon + ' fehlt in ICONS');
    assert.equal(r.cfg.variant, variant, label + ' variant');
    if (variant) assert.ok((ICONS[icon].VARIANTS || []).includes(variant), icon + ' kennt ' + variant + ' nicht');
  }
});

test('U20: jede Bauform und jeder neue Typ hat mindestens ein Positivbeispiel', () => {
  const seen = new Set(SHAPES.map(([, i, v]) => i + '/' + (v || '')));
  for (const t of ['light', 'tv', 'speaker', 'server', 'plug', 'cover']) {
    for (const v of ICONS[t].VARIANTS.slice(1)) assert.ok(seen.has(t + '/' + v), t + '/' + v + ' ohne Beispiel');
  }
  for (const t of ['printer', 'sprinkler', 'pool', 'mower', 'charger', 'solar']) assert.ok([...seen].some((k) => k.startsWith(t + '/')), t + ' ohne Beispiel');
});

test('U20: mehrdeutige Muster greifen nicht', () => {
  const v = (ent) => iconFor(ent)?.cfg.variant;
  // Deckenventilator ist fan, kein Licht
  assert.equal(iconFor(e('fan.deckenventilator', fn('Deckenventilator'))).icon, 'fan');
  assert.equal(v(e('fan.deckenventilator', fn('Deckenventilator'))), undefined);
  assert.equal(iconFor(e('switch.deckenventilator')), null);
  // „switch“ als Konsole nur bei media_player, nicht bei der Domain switch
  assert.equal(iconFor(e('switch.nintendo_switch')), null);
  assert.equal(iconFor(e('switch.flur_switch')), null);
  // „LED“ außerhalb von light: keine Lampenform
  assert.equal(iconFor(e('switch.status_led_router', fn('Status-LED Router'))), null);
  assert.equal(iconFor(e('binary_sensor.status_led_router', fn('Status-LED Router'))), null);
  const led = iconFor(e('binary_sensor.status_led_router', fn('Status-LED Router', { device_class: 'connectivity' })));
  assert.equal(led.icon, 'server');
  assert.equal(led.cfg.variant, 'router');
  // Ofen: Kachelofen-Temperatur bleibt Klima bzw. null, nie Steckdose
  assert.equal(iconFor(e('sensor.kachelofen_temperatur', fn('Kachelofen-Temperatur', { device_class: 'temperature' }))).icon, 'climate');
  assert.equal(iconFor(e('sensor.kachelofen_temperatur', fn('Kachelofen-Temperatur'))), null);
  assert.equal(iconFor(e('switch.kachelofen')), null);
  assert.equal(v(e('switch.kachelofen_plug')), undefined);
  // Esstisch ist keine Tischlampe
  assert.equal(v(e('light.x', fn('Esstisch'))), undefined);
  // Waschmaschine/Trockner bleiben bei ihrer Zuordnung, Garage-binary_sensor bleibt Tür
  assert.equal(iconFor(e('switch.trockner')).icon, 'dryer');
  assert.equal(iconFor(e('binary_sensor.garage', { device_class: 'garage_door' })).icon, 'door');
  // Drucker: Tinten-Sensor ist kein Drucker-Status
  assert.equal(iconFor(e('sensor.drucker_black_ink', fn('Drucker Schwarz', { unit_of_measurement: '%' }))), null);
  // Wallbox-Leistung ist kein eigenes Wallbox-Icon (gehört in power:)
  assert.equal(iconFor(e('sensor.wallbox_leistung', { device_class: 'power' })), null);
  // Solar nur mit device_class power
  assert.equal(iconFor(e('sensor.solar_energie_heute', { device_class: 'energy' })), null);
  // Ventil ohne Wasser/Namensmuster (z. B. Gas) wird nicht zum Regner
  assert.equal(iconFor(e('valve.gas_haupthahn', { device_class: 'gas' })), null);
  // Override schlägt Domain und Namensmuster
  assert.equal(iconFor(e('switch.christbaum'), { 'switch.christbaum': 'plug' }).icon, 'plug');
  assert.equal(iconFor(e('switch.christbaum'), { 'switch.christbaum': 'plug' }).cfg.variant, undefined);
  assert.deepEqual(iconFor(e('light.a'), { 'light.a': { icon: 'light', variant: 'spot' } }).cfg, { icon: 'light', entity: 'light.a', variant: 'spot' });
});

test('U20: variant nur, wenn der Typ sie kennt (Christbaum über switch bleibt light/tree)', () => {
  for (const [ent] of SHAPES) {
    const r = iconFor(ent);
    if (r.cfg.variant !== undefined) assert.ok(ICONS[r.icon].VARIANTS.includes(r.cfg.variant), ent.entity_id);
  }
  // neue Typen ohne Bauformen bekommen nie variant
  for (const id of ['lawn_mower.m', 'valve.v_bewaesserung', 'switch.pool']) assert.equal('variant' in iconFor(e(id, { device_class: 'water' })).cfg, false, id);
});
