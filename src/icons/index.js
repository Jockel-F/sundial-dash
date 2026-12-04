/* Registry Icon-Typ -> Render-Funktion. Neuer Typ: Datei anlegen, hier eintragen. */
import * as washer from './washer.js';
import * as dryer from './dryer.js';
import * as light from './light.js';
import * as heater from './heater.js';
import * as tv from './tv.js';
import * as speaker from './speaker.js';
import * as doorbell from './doorbell.js';
import * as window_ from './window.js';
import * as plug from './plug.js';
import * as climate from './climate.js';
import * as server from './server.js';
import * as weather from './weather.js';
import * as person from './person.js';
import * as bin from './bin.js';
import * as voice from './voice.js';
import * as tablet from './tablet.js';
import * as updates from './updates.js';
import * as calendar from './calendar.js';
import * as cover from './cover.js';
import * as fan from './fan.js';
import * as vacuum from './vacuum.js';
import * as lock from './lock.js';
import * as door from './door.js';
import * as motion from './motion.js';
import * as smoke from './smoke.js';
import * as dishwasher from './dishwasher.js';
import * as leak from './leak.js';
import * as battery from './battery.js';
import * as camera from './camera.js';
import * as aircon from './aircon.js';
import * as printer from './printer.js';
import * as sprinkler from './sprinkler.js';
import * as pool from './pool.js';
import * as mower from './mower.js';
import * as charger from './charger.js';
import * as solar from './solar.js';

export const ICONS = { washer, dryer, light, heater, tv, speaker, doorbell, window: window_, plug, climate, server, weather, person, bin, voice, tablet, updates, calendar,
  cover, fan, vacuum, lock, door, motion, smoke, dishwasher, leak, battery, camera, aircon, printer, sprinkler, pool, mower, charger, solar };
export const renderIcon = (type, hass, cfg, uid) => ICONS[type].render(hass, cfg, uid);

/* Bauformen (Konfig `variant`): Icon-Module mit Varianten exportieren `VARIANTS`, erster Eintrag = Standard. */
export const variantsOf = (type) => ICONS[type]?.VARIANTS || [];

/* Prüft cfg.variant und liefert den aufgelösten Namen (ohne `variant` den Standard), bei Typen ohne Varianten null.
   Unbekannte Variante -> verständlicher Fehler mit der Liste der gültigen Werte. */
export function resolveVariant(cfg) {
  const vs = variantsOf(cfg.icon);
  const v = cfg.variant;
  if (v === undefined || v === null || v === '') return vs.length ? vs[0] : null;
  if (!vs.length) throw new Error(`Icon „${cfg.icon}“ hat keine Varianten (variant: ${v}). Bitte „variant“ entfernen.`);
  if (!vs.includes(v)) throw new Error(`Unbekannte Variante „${v}“ für Icon „${cfg.icon}“. Gültige Varianten: ${vs.join(', ')}`);
  return v;
}

/* Beobachtete Entitäten einer Kachel: Basisliste plus Konfig-Schlüssel, die das Icon per `ENTITY_KEYS` anfordert (z. B. ['battery']). */
export const watchedEntities = (cfg) => [cfg.entity, cfg.power, cfg.humidity, cfg.sun, cfg.variant_entity, cfg.charging, ...(ICONS[cfg.icon]?.ENTITY_KEYS || []).map((k) => cfg[k])].filter(Boolean);

/* Render-Schlüssel: neu gezeichnet wird nur, wenn er sich ändert. Basisattribute gelten für alle Icons (Verhalten der Altbestand-Icons unverändert),
   `KEY_ATTRS` eines Icons (z. B. ['current_position']) kommen je Entität dazu. */
export const renderKey = (hass, cfg) => {
  const extra = ICONS[cfg.icon]?.KEY_ATTRS || [];
  return watchedEntities(cfg).map((e) => {
    const s = hass.states[e];
    return s ? s.state + JSON.stringify(s.attributes.rgb_color || '') + (s.attributes.brightness || '') + (s.attributes.hvac_action || '') + (s.attributes.temperature || '') + (s.attributes.current_temperature || '') + (s.attributes.media_title || '') + extra.map((a) => '~' + JSON.stringify(s.attributes[a] ?? '')).join('') + new Date().getDate() : 'x';
  }).join('|');
};
