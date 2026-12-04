import { C } from '../themes/index.js';
import { num, dly } from '../util.js';

const WEATHER_DE = { 'clear-night': 'klar', cloudy: 'bewölkt', exceptional: 'Unwetter', fog: 'Nebel', hail: 'Hagel', lightning: 'Gewitter', 'lightning-rainy': 'Gewitter', partlycloudy: 'teils bewölkt', pouring: 'Starkregen', rainy: 'Regen', snowy: 'Schnee', 'snowy-rainy': 'Schneeregen', sunny: 'sonnig', windy: 'windig', 'windy-variant': 'windig' };

export function render(h, c) {
  const s = h.states[c.entity];
  const cond = s?.state || 'cloudy';
  const night = c.sun ? h.states[c.sun]?.state === 'below_horizon' : cond === 'clear-night';
  let k = 'cloud';
  if (['sunny', 'clear-night'].includes(cond)) k = night ? 'night' : 'sun';
  else if (cond === 'partlycloudy') k = night ? 'nightcloud' : 'suncloud';
  else if (['rainy', 'pouring'].includes(cond)) k = 'rain';
  else if (['snowy', 'snowy-rainy', 'hail'].includes(cond)) k = 'snow';
  else if (['lightning', 'lightning-rainy', 'exceptional'].includes(cond)) k = 'storm';
  const sun = `<g class="sd-anim-rot" style="transform-origin:52px 46px" stroke="${C.sun}" stroke-width="3" stroke-linecap="round">${[[52, 18, 52, 12], [72, 26, 76, 22], [80, 46, 86, 46], [72, 66, 76, 70], [32, 66, 28, 70], [24, 46, 18, 46], [32, 26, 28, 22]].map(r => `<line x1="${r[0]}" y1="${r[1]}" x2="${r[2]}" y2="${r[3]}"/>`).join('')}</g><circle cx="52" cy="46" r="17" fill="${C.sun}"/>`;
  const moon = `<path d="M62 24 A24 24 0 1 0 84 58 A20 20 0 0 1 62 24Z" fill="${C.moon}"/><g fill="${C.moon}"><circle class="sd-anim-blink" cx="88" cy="26" r="2"/><circle class="sd-anim-blink" style="${dly(.5)}" cx="96" cy="50" r="1.5"/><circle class="sd-anim-blink" style="${dly(.9)}" cx="28" cy="26" r="1.5"/></g>`;
  const cloud = (fill = C.deviceBody) => `<g class="sd-anim-float" fill="${fill}"><circle cx="46" cy="68" r="14"/><circle cx="64" cy="58" r="18"/><circle cx="80" cy="68" r="13"/><rect x="46" y="66" width="34" height="16"/></g>`;
  const rain = `<g stroke="${C.water}" stroke-width="2.5" stroke-linecap="round"><line class="sd-anim-fall" x1="50" y1="88" x2="47" y2="96"/><line class="sd-anim-fall" style="${dly(.35)}" x1="62" y1="88" x2="59" y2="96"/><line class="sd-anim-fall" style="${dly(.7)}" x1="74" y1="88" x2="71" y2="96"/></g>`;
  const snow = `<g fill="${C.white}"><circle class="sd-anim-snow" cx="50" cy="90" r="2.5"/><circle class="sd-anim-snow" style="${dly(.8)}" cx="62" cy="92" r="2.5"/><circle class="sd-anim-snow" style="${dly(1.6)}" cx="74" cy="90" r="2.5"/></g>`;
  const bolt = `<path class="sd-anim-flash" d="M66 80 l-10 16 h8 l-5 14 l14 -19 h-8 l6 -11z" fill="${C.yellow}"/>`;
  const map = { sun, night: moon, suncloud: sun + cloud(), nightcloud: moon + cloud(), cloud: cloud(), rain: cloud() + rain, snow: cloud() + snow, storm: cloud(C.deviceEdge) + rain + bolt };
  const temp = num(s?.attributes?.temperature, 0);
  return { svg: map[k], state: k, dim: false, act: false, label: `${temp ?? '–'} °C · ${WEATHER_DE[cond] || cond}` };
}
