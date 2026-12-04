/* Auto-Zuordnung Entität -> Icon-Typ. Reine Funktion ohne DOM und ohne WS (Strategie folgt in M3).
   iconFor({ entity_id, attributes, entity_category, hidden, platform }, overrides) -> { icon, cfg } | null
   Reihenfolge: Override-Map > ausgeblendet/Kategorie (null) > Domain + device_class > Namensmuster > null.
   Bauform (`variant`) kommt aus Namensmustern und wird nur gesetzt, wenn der Typ sie in `VARIANTS` führt. */
import { variantsOf } from './index.js';

/* Umlaute/Akzente weg, kleingeschrieben: „Spülmaschine“ -> „spulmaschine“, „Läuft“ -> „lauft“ */
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').toLowerCase();

const APPLIANCES = [
  ['washer', /waschmaschine/],
  ['dryer', /trockner/],
  ['dishwasher', /spu?e?lmaschine|geschirrspu?e?ler/],
];
const applianceByName = (text) => APPLIANCES.find(([, re]) => re.test(text))?.[0] || null;

/* Namensmuster für Bauformen und neue Typen. Geprüft wird nur Objekt-ID + friendly_name (ohne Domain-Präfix),
   Sonderzeichen werden zu Leerzeichen, damit \b an „_“, „-“ und „.“ greift. Reihenfolge = Vorrang. */
const LIGHT_SHAPES = [
  ['tree', /christbaum|weihnacht|tannenbaum|xmas|\btree\b/],
  ['strip', /streifen|strip/],
  ['spot', /\bspot|strahler/],
  ['desk', /\btisch|nachttisch|schreibtisch|\bdesk/],
  ['floor', /\bsteh|\bfloor/],
  ['ceiling', /\bdecke|ceiling/],
  ['strip', /\bled/],                     // „LED“ allein zuletzt, nur in Domain light
];
const TREE = LIGHT_SHAPES[0][1];
const PROJECTOR = /beamer|projektor|projector/;
const CONSOLE = /playstation|\bps[345]\b|xbox|\bswitch\b|konsole|nintendo/;
const SOUNDBAR = /soundbar|sonos beam\b|\barc\b/;
const ROUTER = /router|fritz|gateway/;
const PLUG_SHAPES = [
  ['coffee', /kaffee|coffee|espresso/],
  ['oven', /backofen|\bofen\b|\boven\b/],    // nicht „Kachelofen“
  ['fridge', /ku(e)?hlschrank|fridge|gefrier/],
];
const SPRINKLER = /bewa(e)?sser|sprinkler|regner/;
const POOL = /\bpool/;
const CHARGER = /wallbox|ladestation|charger/;
const PRINTER = /drucker|printer/;
const SOLAR = /solar|\bpv\b|photovoltaik|wechselrichter/;
const PRINTER_STATES = ['idle', 'printing', 'stopped'];

const BIN_COLORS = [['green', /papier/], ['yellow', /gelbe|kunststoff|verpackung/], ['black', /restmull|restabfall/], ['brown', /bio/]];

const BINARY = {
  window: 'window', door: 'door', opening: 'door', garage_door: 'door',
  motion: 'motion', occupancy: 'motion', presence: 'motion',
  smoke: 'smoke', carbon_monoxide: 'smoke', gas: 'smoke',
  moisture: 'leak', connectivity: 'server', doorbell: 'doorbell',
};

export function iconFor(ent, overrides = {}) {
  if (!ent || !ent.entity_id) return null;
  const id = ent.entity_id;
  const at = ent.attributes || {};
  const entity = id;
  const withName = (cfg) => (at.friendly_name ? { ...cfg, name: at.friendly_name } : cfg);
  const make = (icon, extra = {}) => ({ icon, cfg: withName({ icon, entity, ...extra }) });

  // 1. Override (Wert: 'icon' oder { icon, ...cfg }) – gilt auch für versteckte Entitäten
  const ov = overrides && overrides[id];
  if (ov) return typeof ov === 'string' ? make(ov) : make(ov.icon, Object.fromEntries(Object.entries(ov).filter(([k]) => k !== 'icon')));

  // 2. Technik/versteckt: nie als Kachel
  if (ent.entity_category || ent.hidden) return null;

  const [domain, rest = ''] = id.split('.');
  const dc = at.device_class || '';
  const text = norm(id + ' ' + (at.friendly_name || ''));
  const words = norm(rest + ' ' + (at.friendly_name || '')).replace(/[^a-z0-9]+/g, ' ');
  // Bauform nur, wenn der Typ sie kennt
  const shape = (icon, v) => (v && variantsOf(icon).includes(v) ? { variant: v } : {});
  const pick = (list) => list.find(([, re]) => re.test(words))?.[0];

  switch (domain) {
    case 'light': return make('light', shape('light', pick(LIGHT_SHAPES)));
    case 'cover': return make('cover', { ...(dc ? { device_class: dc } : {}), ...shape('cover', dc === 'garage' || dc === 'gate' ? 'garage' : null) });
    case 'lawn_mower': return make('mower');
    case 'valve': return dc === 'water' || SPRINKLER.test(words) ? make('sprinkler') : null;
    case 'fan': return make('fan');
    case 'vacuum': return make('vacuum');
    case 'lock': return make('lock');
    case 'camera': return make('camera');
    case 'weather': return make('weather', { sun: 'sun.sun' });
    case 'person': return make('person');
    case 'assist_satellite': return make('voice');
    case 'climate': return make((at.hvac_modes || []).includes('cool') ? 'aircon' : 'heater');
    case 'media_player': {
      const tvShape = PROJECTOR.test(words) ? 'projector' : CONSOLE.test(words) ? 'console' : null;
      const spShape = SOUNDBAR.test(words) ? 'soundbar' : null;
      if (dc === 'tv') return make('tv', shape('tv', tvShape));
      if (dc === 'speaker') return make('speaker', shape('speaker', spShape));
      if (tvShape) return make('tv', shape('tv', tvShape));
      if (spShape) return make('speaker', shape('speaker', spShape));
      return make(/\btv\b|fernseher/.test(text.replace(/[_.]/g, ' ')) ? 'tv' : 'speaker');
    }
    case 'event': return dc === 'doorbell' ? make('doorbell') : null;
    case 'switch': {
      if (TREE.test(words)) return make('light', shape('light', 'tree'));   // Lichterkette an Steckdose
      const plugShape = pick(PLUG_SHAPES);
      if (dc === 'outlet' || /plug|steckdose/.test(text)) return make('plug', shape('plug', plugShape));
      const a = applianceByName(text);
      if (a) return make(a);
      if (SPRINKLER.test(words)) return make('sprinkler');
      if (POOL.test(words)) return make('pool');
      if (CHARGER.test(words)) return make('charger');
      return plugShape ? make('plug', shape('plug', plugShape)) : null;
    }
    case 'input_select': {
      // Status-Helfer Aus/Läuft/Fertig, gepflegt von Automationen
      const opts = (at.options || []).map(norm);
      if (opts.length && !(opts.includes('lauft') && opts.includes('fertig'))) return null;
      if (!opts.length && !/_status$/.test(rest)) return null;
      const a = applianceByName(text);
      return a ? make(a) : null;
    }
    case 'input_number':
      return /termine|kalender/.test(text) ? make('calendar') : null;
    case 'sensor': {
      if (dc === 'battery') return make(/tablet/.test(text) ? 'tablet' : 'battery', /tablet/.test(text) ? { charging: 'binary_sensor.' + rest.replace(/_battery(_level)?$/, '') + '_is_charging' } : {});
      if (dc === 'temperature') return make('climate');
      if (/waste_collection|abfall|mull/.test(text)) {
        const col = BIN_COLORS.find(([, re]) => re.test(text));
        return col ? make('bin', { color: col[0], variant_entity: 'input_select.waste_display' }) : null;
      }
      if (dc === 'power' && SOLAR.test(words)) return make('solar');
      // Drucker (IPP): nur der Status-Sensor, nicht Tinten-/Zähler-Sensoren
      if (PRINTER.test(words) && ((at.options || []).includes('printing') || PRINTER_STATES.includes(ent.state))) return make('printer');
      // Wallbox: nur Status-Sensor (ohne device_class oder enum), Leistung/Energie gehören in `power:`
      if (CHARGER.test(words) && (!dc || dc === 'enum')) return make('charger');
      return null;
    }
    case 'binary_sensor': {
      if (/doorbell|klingel/.test(text)) return make('doorbell');
      const icon = BINARY[dc];
      if (icon) return make(icon, icon === 'motion' || icon === 'smoke' ? { device_class: dc } : shape(icon, icon === 'server' && ROUTER.test(words) ? 'router' : null));
      return applianceByName(text) ? make(applianceByName(text)) : null;
    }
    default: return null;
  }
}
