/* Steuerungen nach Domain (E8): Ziehen wirkt für alle Icons/Bauformen einer Domain. */
import * as light from './light.js';
import * as climate from './climate.js';
import * as cover from './cover.js';
import * as fan from './fan.js';

export const CONTROLS = { light, climate, cover, fan };

/* E7: Steuerung für eine Entität, wenn die Domain eine hat, die Entität sie unterstützt und sie nicht unavailable ist – sonst null. */
export function controlFor(entityId, stateObj) {
  if (!entityId || !stateObj || stateObj.state === 'unavailable') return null;
  const ctl = CONTROLS[entityId.split('.')[0]];
  return ctl && ctl.supports(stateObj) ? ctl : null;
}
