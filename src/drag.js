/* Gesten-Controller der Kachel: Tippen, Halten und Ziehen (M4; die Kürzel E1–E9 in den Kommentaren benennen die einzelnen Gesten-Regeln).
   Reine Hilfsfunktionen (dragValue, roundStep, previewHass, previewSettled) sind ohne DOM in Node testbar. */

export const THRESHOLD = { touch: 10, mouse: 4, pen: 4 }; // E3: Mindestweg in px, bevor ein Ziehen beginnt
export const AXIS_RATIO = 1.5;    // E3: Hauptachse muss 1,5 × so weit sein wie die Querachse
export const HOLD_MS = 500;       // E4: Halten = more-info (wie bisher)
export const PX_PER_STEP = 12;    // E2: Schritt-Werte (Temperatur) – 1 Schritt je 12 px
export const PREVIEW_HOLD_MS = 5000; // E5: Vorschau höchstens so lange halten, bis ein passender State kommt
export const VALUE_LINGER_MS = 800;  // E6: Wert-Anzeige nach dem Loslassen
export const ERROR_MS = 1500;        // E9: „Fehler“ so lange zeigen

const decimals = (step) => { const s = String(step); const i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; };

/* Auf den Schritt runden und auf min/max begrenzen (ohne Gleitkomma-Reste wie 21.499999). */
export function roundStep(v, { min = -Infinity, max = Infinity, step = 1 } = {}) {
  const r = Number((Math.round(v / step) * step).toFixed(decimals(step)));
  return Math.min(max, Math.max(min, r));
}

/* E2: relativer Wert aus dem Weg. `spec` = { min, max, step, span: 'percent'|'step' }, `width` = Kachelmaß entlang der Zieh-Achse.
   percent: 100 % des Bereichs ≙ 2 × width; step: 1 Schritt je PX_PER_STEP px. */
export function dragValue(start, dx, spec, width) {
  const { min = 0, max = 100, step = 1, span = 'percent' } = spec;
  const delta = span === 'step' ? (dx / PX_PER_STEP) * step : (dx / (2 * (width || 1))) * (max - min);
  return roundStep(start + delta, { min, max, step });
}

/* E3: Ab wann ist eine Bewegung ein Ziehen? Liefert 'drag', 'move' (über Schwelle, aber falsche Achse) oder null (noch unter Schwelle). */
export function classify(dx, dy, pointerType, axis = 'x') {
  const main = Math.abs(axis === 'y' ? dy : dx), cross = Math.abs(axis === 'y' ? dx : dy);
  const th = THRESHOLD[pointerType] ?? THRESHOLD.mouse;
  if (Math.max(main, cross) < th) return null;
  return main >= th && main > AXIS_RATIO * cross ? 'drag' : 'move';
}

/* E5: hass-Klon, in dem nur eine Entität überschrieben ist (state und geänderte Attribute). Das Original bleibt unberührt. */
export function previewHass(hass, entityId, patch) {
  const s = hass.states[entityId] || { entity_id: entityId, state: 'unknown', attributes: {} };
  const next = { ...s, state: patch.state ?? s.state, attributes: { ...s.attributes, ...(patch.attributes || {}) } };
  return { ...hass, states: { ...hass.states, [entityId]: next } };
}

/* E5: Darf die Vorschau nach dem Loslassen weg? Ja, wenn HA einen passenden State meldet, 5 s vergangen sind oder der Aufruf fehlschlug. */
export function previewSettled(p, stateObj, control, now) {
  if (p.failed) return true;
  if (now - p.since >= PREVIEW_HOLD_MS) return true;
  return !!stateObj && control.matches(stateObj, p.value);
}

/* Controller an einem Element (ha-card). Callbacks:
   canDrag() -> bool, axis() -> 'x'|'y', size() -> px entlang der Achse, onHold(), onTap(),
   onStart(), onMove(delta), onEnd(delta), onCancel(). `delta` = Weg in px entlang der Achse (rechts bzw. oben = mehr). */
export class Gesture {
  constructor(el, cb) {
    this.el = el; this.cb = cb;
    this._t = null; this._p = null; this.held = false; this.dragging = false; this._swallow = false;
    const on = (n, f) => el.addEventListener(n, f);
    on('pointerdown', (e) => this._down(e));
    on('pointermove', (e) => this._move(e));
    on('pointerup', (e) => this._up(e));
    on('pointercancel', (e) => this._cancel(e));
    on('pointerleave', () => { if (!this.dragging) this._clearHold(); });
    on('click', (e) => this._click(e));
  }
  _clearHold() { clearTimeout(this._t); this._t = null; }
  _delta(e) {
    const dx = e.clientX - this._p.x, dy = e.clientY - this._p.y;
    return { dx, dy, d: this._p.axis === 'y' ? -dy : dx };
  }
  _down(e) {
    this.held = false; this._swallow = false; this.dragging = false;
    this._clearHold();
    this._t = setTimeout(() => { this._t = null; this.held = true; this.cb.onHold?.(); }, HOLD_MS);
    const armed = !!this.cb.canDrag?.();
    this._p = { id: e.pointerId, x: e.clientX, y: e.clientY, type: e.pointerType || 'mouse', armed, axis: armed ? (this.cb.axis?.() || 'x') : 'x' };
  }
  _move(e) {
    const p = this._p;
    if (!p || e.pointerId !== p.id || !p.armed) return;
    const { dx, dy, d } = this._delta(e);
    if (!this.dragging) {
      if (this.held) return;
      const k = classify(dx, dy, p.type, p.axis);
      if (!k) return;
      this._clearHold();
      if (k !== 'drag') { p.armed = false; return; } // falsche Richtung: dieses Mal kein Ziehen (Browser scrollt)
      this.dragging = true;
      try { this.el.setPointerCapture?.(e.pointerId); } catch (_) { /* Zeiger schon weg */ }
      this.cb.onStart?.();
    }
    if (e.cancelable) e.preventDefault();
    this.cb.onMove?.(d);
  }
  _up(e) {
    this._clearHold();
    const p = this._p;
    if (!p || e.pointerId !== p.id) return;
    const { d } = this._delta(e);
    this._p = null;
    if (this.dragging) { this.dragging = false; this._swallow = true; this.cb.onEnd?.(d); }
  }
  _cancel(e) {
    this._clearHold();
    const p = this._p;
    if (!p || e.pointerId !== p.id) return;
    this._p = null;
    if (this.dragging) { this.dragging = false; this._swallow = true; this.cb.onCancel?.(); }
  }
  _click(e) {
    if (this._swallow) { this._swallow = false; e.stopPropagation?.(); return; } // E4: click nach einem Ziehen verschlucken
    if (!this.held) this.cb.onTap?.();
  }
}
