import { ICONS, renderIcon, renderKey, resolveVariant } from './icons/index.js';
import { cardCss } from './styles.js';
import { THEME_NAMES } from './themes/index.js';
import { Gesture, dragValue, previewHass, previewSettled, PREVIEW_HOLD_MS, VALUE_LINGER_MS, ERROR_MS } from './drag.js';
import { controlFor } from './controls/index.js';

let SD_UID = 0;
const bool = (el, name, on) => el.toggleAttribute(name, !!on);

export class SundialDashIconCard extends HTMLElement {
  static get themes() { return THEME_NAMES; }

  setConfig(config) {
    if (!config.icon || !ICONS[config.icon]) throw new Error('icon fehlt oder unbekannt: ' + Object.keys(ICONS).join(', '));
    const variant = resolveVariant(config); // wirft bei unbekannter Variante
    const theme = config.theme || 'indigo';
    const css = cardCss(theme); // wirft bei unbekanntem Theme
    this._config = config;
    this._uid = ++SD_UID;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style></style><ha-card part="tile"><svg part="icon" viewBox="0 0 120 120" aria-hidden="true"></svg><div class="nm" part="name"></div><div class="st" part="state"></div><div class="val" part="value"></div></ha-card>`;
      /* Tippen, Halten (500 ms -> more-info) und Ziehen laufen über einen gemeinsamen Gesten-Controller (src/drag.js) */
      this._gesture = new Gesture(this.shadowRoot.querySelector('ha-card'), {
        canDrag: () => !!this._ctl(),
        axis: () => this._axis,
        onHold: () => this._more(),
        onTap: () => this._tap(),
        onStart: () => this._dragStart(),
        onMove: (d) => this._dragMove(d),
        onEnd: (d) => this._dragEnd(d),
        onCancel: () => this._dragCancel(),
      });
    }
    this.shadowRoot.querySelector('style').textContent = css;
    this.setAttribute('data-icon', config.icon);
    this.setAttribute('data-theme', theme);
    this.setAttribute('data-style', config.style || 'glow');
    if (variant !== null) this.setAttribute('data-variant', variant); else this.removeAttribute('data-variant');
    bool(this, 'data-tile', config.tile);
    if (config.fill_mode) this.setAttribute('data-fill-mode', config.fill_mode); else this.removeAttribute('data-fill-mode');
    if (config.motion === 'reduce' || config.motion === 'full') this.setAttribute('data-motion', config.motion); else this.removeAttribute('data-motion');
    this._axis = config.drag_axis === 'y' ? 'y' : 'x';
    this._preview = null;
    this._key = null;
  }

  set hass(hass) {
    this._hass = hass;
    const p = this._preview;
    if (p && p.phase === 'wait' && previewSettled(p, hass.states[p.entity], p.ctl, Date.now())) this._preview = null; // E5: passender State da
    this._syncDrag();
    this._render(this._preview ? previewHass(hass, this._preview.entity, this._preview.patch) : hass);
  }

  _render(hass) {
    const c = this._config;
    let key = renderKey(hass, c);
    let r;
    if (c.icon === 'updates' || c.icon === 'calendar') { r = renderIcon(c.icon, hass, c, this._uid); key += r.key; }
    if (key === this._key) return;
    this._key = key;
    r = r || renderIcon(c.icon, hass, c, this._uid);
    const root = this.shadowRoot;
    root.querySelector('svg').innerHTML = r.svg;
    root.querySelector('svg').classList.toggle('dim', !!r.dim);
    root.querySelector('.nm').textContent = c.name || hass.states[c.entity]?.attributes?.friendly_name || '';
    const st = root.querySelector('.st');
    st.textContent = r.label;
    st.classList.toggle('act', !!r.act);
    this.setAttribute('data-state', r.state || '');
    bool(this, 'data-active', r.act);
    bool(this, 'data-dim', r.dim);
  }

  /* E7: ziehbar, wenn Konfig erlaubt (drag != false), die Domain eine Steuerung hat, die Entität sie unterstützt und nicht unavailable ist */
  _ctl() {
    const c = this._config, h = this._hass;
    if (!c || !h || c.drag === false || !c.entity) return null;
    return controlFor(c.entity, h.states[c.entity]);
  }
  _syncDrag() {
    const on = !!(this._ctl() || this._preview);
    bool(this, 'data-drag', on);
    if (on) this.setAttribute('data-drag-axis', this._axis); else this.removeAttribute('data-drag-axis');
  }

  /* Ziehen (E2, E5, E6, E9): Vorschau über einen hass-Klon, Service-Aufruf erst beim Loslassen */
  _dragStart() {
    const ctl = this._ctl() || this._preview?.ctl;
    if (!ctl) return;
    const e = this._config.entity;
    const real = this._hass.states[e];
    const start = this._preview ? this._preview.value : ctl.read(real).value; // neue Geste während des Wartens: ab dem angezeigten Wert
    const r = this.shadowRoot.querySelector('ha-card').getBoundingClientRect();
    clearTimeout(this._previewTimer); clearTimeout(this._valTimer);
    this._preview = { entity: e, ctl, spec: { ...ctl.read(real), span: ctl.span }, start, value: start, size: this._axis === 'y' ? r.height : r.width, phase: 'drag', patch: ctl.preview(real, start) };
    this.setAttribute('data-dragging', '');
    this._showValue(ctl.format(start, real));
    this._emit('start', start);
  }
  _dragMove(d) {
    const p = this._preview;
    if (!p || p.phase !== 'drag') return;
    const v = dragValue(p.start, d, p.spec, p.size);
    if (v === p.value) return;
    p.value = v;
    const real = this._hass.states[p.entity];
    p.patch = p.ctl.preview(real, v);
    this._showValue(p.ctl.format(v, real));
    this._schedule();
  }
  _dragEnd(d) {
    this._dragMove(d);
    this.removeAttribute('data-dragging');
    const p = this._preview;
    if (!p || p.phase !== 'drag') return;
    this._emit('end', p.value);
    this._valTimer = setTimeout(() => this._hideValue(), VALUE_LINGER_MS);
    const real = this._hass.states[p.entity];
    if (real && p.value === p.ctl.read(real).value && p.ctl.matches(real, p.value)) { this._endPreview(); return; } // unverändert: kein Aufruf
    p.phase = 'wait'; p.since = Date.now();
    const [domain, service, data] = p.ctl.call(p.entity, p.value);
    let res;
    try { res = this._hass.callService(domain, service, data); } catch (err) { res = Promise.reject(err); }
    Promise.resolve(res).catch(() => { if (this._preview === p) this._fail(); });
    this._previewTimer = setTimeout(() => { if (this._preview === p) this._endPreview(); }, PREVIEW_HOLD_MS);
  }
  _dragCancel() { // pointercancel (Browser übernimmt Scrollen): ohne Aufruf, Vorschau weg
    this.removeAttribute('data-dragging');
    if (this._preview?.phase !== 'drag') return;
    this._emit('end', null, true);
    this._hideValue();
    this._endPreview();
  }
  _fail() {
    this._endPreview();
    clearTimeout(this._valTimer);
    this._showValue('Fehler');
    this._valTimer = setTimeout(() => this._hideValue(), ERROR_MS);
  }
  _endPreview() {
    clearTimeout(this._previewTimer);
    this._preview = null;
    if (this._hass) { this._syncDrag(); this._render(this._hass); }
  }
  _schedule() { // Neuzeichnen während des Ziehens höchstens einmal je Frame
    if (this._raf) return;
    const raf = globalThis.requestAnimationFrame || ((f) => setTimeout(f, 16));
    this._raf = raf(() => {
      this._raf = 0;
      const p = this._preview;
      if (p) this._render(previewHass(this._hass, p.entity, p.patch));
    });
  }
  _showValue(text) { const v = this.shadowRoot.querySelector('.val'); v.textContent = text; v.classList.add('on'); }
  _hideValue() { this.shadowRoot.querySelector('.val').classList.remove('on'); }
  _emit(phase, value, cancelled = false) {
    this.dispatchEvent(new CustomEvent('sd-drag', { detail: { phase, value, cancelled, entity: this._config.entity }, bubbles: true, composed: true }));
  }

  _more() {
    const e = this._config.more_info || this._config.entity;
    if (e) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: e }, bubbles: true, composed: true }));
  }
  _tap() {
    const c = this._config;
    if (c.navigate) { history.pushState(null, '', c.navigate); window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } })); return; }
    if (c.tap === 'toggle' && c.entity) { this._hass.callService('homeassistant', 'toggle', { entity_id: c.entity }); return; }
    if (c.tap === 'none') return;
    this._more();
  }
  getCardSize() { return 2; }
  getGridOptions() { return { columns: 4, rows: 2 }; }
}
