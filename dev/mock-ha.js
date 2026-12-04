/* Mock-HA für Galerie und test/drag.mjs. Klassisches Skript, kein import/export.
   SD_MOCK_HA.mkHass(states, onCall): states = { entity_id: { entity_id, state, attributes } }.
   callService protokolliert in window.SD_CALLS (und im Panel #calls, falls vorhanden) und wendet den Aufruf nach 300 ms an:
   onCall(neueStates, eintrag) bekommt eine Kopie mit dem neuen Zustand (wie HA, das den State erst nach dem Gerät meldet).
   SD_MOCK_HA.fail = true: Aufruf schlägt nach 300 ms fehl (Promise wird abgelehnt, Zustand bleibt). */
{
const g = globalThis;
g.SD_CALLS ||= [];
const DELAY = 300;
const clone = (s) => JSON.parse(JSON.stringify(s));

/* Aufruf auf eine Kopie der States anwenden (light, climate, cover, fan). Unbekannte Services ändern nichts. */
function applyCall(states, domain, service, data) {
  const next = clone(states);
  const ids = [].concat(data?.entity_id || []);
  for (const id of ids) {
    const s = next[id] || (next[id] = { entity_id: id, state: 'unknown', attributes: {} });
    const a = s.attributes ||= {};
    const key = domain + '.' + service;
    if (key === 'light.turn_on') {
      s.state = 'on';
      if (data.brightness_pct !== undefined) a.brightness = Math.round(data.brightness_pct * 255 / 100);
      if (data.brightness !== undefined) a.brightness = data.brightness;
      if (a.brightness === undefined) a.brightness = 255;
    } else if (key === 'light.turn_off') {
      s.state = 'off'; delete a.brightness;
    } else if (key === 'climate.set_temperature') {
      a.temperature = data.temperature;
    } else if (key === 'cover.set_cover_position') {
      a.current_position = data.position; s.state = data.position > 0 ? 'open' : 'closed';
    } else if (key === 'fan.set_percentage') {
      a.percentage = data.percentage; s.state = data.percentage > 0 ? 'on' : 'off';
    }
  }
  return next;
}

function logCall(entry) {
  g.SD_CALLS.push(entry);
  const el = g.document?.getElementById('calls');
  if (!el) return;
  const line = g.document.createElement('div');
  line.textContent = `${new Date(entry.t).toLocaleTimeString('de-DE')}  ${entry.domain}.${entry.service} ${JSON.stringify(entry.data)}`;
  entry.el = line;
  el.prepend(line);
}

function mkHass(states, onCall) {
  return {
    states,
    callService(domain, service, data) {
      const entry = { domain, service, data, t: Date.now(), result: 'offen' };
      logCall(entry);
      const fail = api.fail;
      return new Promise((resolve, reject) => setTimeout(() => {
        entry.result = fail ? 'Fehler' : 'ok';
        if (entry.el) entry.el.textContent += fail ? '  → Fehler' : '  → ok';
        if (fail) { reject(new Error('Mock: Aufruf fehlgeschlagen')); return; }
        if (onCall) onCall(applyCall(states, domain, service, data), entry);
        resolve({});
      }, DELAY));
    },
  };
}

const api = { mkHass, applyCall, fail: false, DELAY };
g.SD_MOCK_HA = api;
}
