import { SundialDashIconCard } from './card.js';

if (!customElements.get('sundial-dash-icon-card')) customElements.define('sundial-dash-icon-card', SundialDashIconCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'sundial-dash-icon-card')) {
  window.customCards.push({ type: 'sundial-dash-icon-card', name: 'sundial-dash Icon Card', description: 'Animierte Geräte-Icons' });
}
