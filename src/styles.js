import { themeCss, themePaused } from './themes/index.js';

export const baseCss = `
:host{display:block}
ha-card{background:none!important;border:none!important;box-shadow:none!important;padding:var(--_tile-padding);display:flex;flex-direction:column;align-items:center;gap:1px;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none}
:host([data-tile]) ha-card{background:var(--_tile-bg)!important;background-image:var(--_tile-texture)!important;backdrop-filter:blur(var(--_tile-blur));-webkit-backdrop-filter:blur(var(--_tile-blur));border:var(--_tile-border)!important;border-radius:var(--_tile-radius)!important;box-shadow:var(--_tile-shadow)!important}
svg{width:var(--_icon-size);height:var(--_icon-size);overflow:visible;transition:opacity .4s;filter:var(--_icon-filter);shape-rendering:var(--_shape-rendering)}
.nm,.st{font-family:var(--_font-family);text-transform:var(--_text-transform);letter-spacing:var(--_letter-spacing);text-align:center;line-height:1.2;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nm{font-size:var(--_name-size);color:var(--_name-color)}
.st{font-size:var(--_state-size);color:var(--_state-color)}
.st.act{color:var(--_state-active-color)}
.dim{opacity:var(--_dim-opacity)}
.sd-stroke{stroke-width:calc(2 * var(--_stroke-width))}
.sd-stroke-thin{stroke-width:calc(1.5 * var(--_stroke-width))}
:host([data-fill-mode="outline"]) .sd-body{fill:none}
/* M4 Ziehen: Wert-Anzeige (Part value) nur während/kurz nach dem Ziehen sichtbar; ohne Ziehen display:none -> keine Layoutwirkung.
   Absolut ohne top/left: liegt an seiner statischen Stelle (oben mittig im Flex-Container), ha-card braucht kein position:relative (Pixelgleichheit). */
.val{display:none;position:absolute;transform:translateY(calc(var(--_icon-size) * .55 - 50%));padding:4px 10px;background:var(--_value-bg);color:var(--_value-color);font-family:var(--_font-family);font-size:var(--_value-size);line-height:1.2;border-radius:var(--_value-radius);box-shadow:var(--_value-shadow);white-space:nowrap;pointer-events:none;font-variant-numeric:tabular-nums}
.val.on{display:block}
:host([data-drag]) ha-card{touch-action:pan-y}
:host([data-drag][data-drag-axis="y"]) ha-card{touch-action:none}
:host([data-dragging]) ha-card{cursor:grabbing}
[class*=sd-anim-]{animation-play-state:var(--_anim-state)}
.sd-anim-spin{animation:sdspin calc(1.6s * var(--_anim-speed)) linear infinite}.sd-anim-rot{animation:sdspin calc(14s * var(--_anim-speed)) linear infinite}
.sd-anim-slosh{animation:sdslosh calc(1.2s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}.sd-anim-shake{animation:sdshake calc(.18s * var(--_anim-speed)) linear infinite}
.sd-anim-blink{animation:sdblink calc(1s * var(--_anim-speed)) step-end infinite}.sd-anim-halo{animation:sdpulse calc(2s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}
.sd-anim-rise{animation:sdrise calc(1.8s * var(--_anim-speed)) var(--_anim-easing,ease-in) infinite}.sd-anim-swing{animation:sdswing calc(.5s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}
.sd-anim-bounce{transform-box:fill-box;transform-origin:50% 100%;animation:sdbounce calc(.7s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}
.sd-bars{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(.3)}
.sd-anim-ripple{transform-box:fill-box;transform-origin:center;animation:sdripple calc(1.4s * var(--_anim-speed)) var(--_anim-easing,ease-out) infinite}
.sd-anim-slide{animation:sdslide calc(3s * var(--_anim-speed)) linear infinite}.sd-anim-wave{animation:sdwave calc(1s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}
.sd-anim-drift{animation:sddrift calc(1.6s * var(--_anim-speed)) linear infinite}.sd-anim-float{animation:sdfloat calc(4s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}
.sd-anim-fall{animation:sdfall calc(1s * var(--_anim-speed)) linear infinite}.sd-anim-snow{animation:sdfall calc(2.4s * var(--_anim-speed)) linear infinite}.sd-anim-flash{animation:sdflash calc(2.2s * var(--_anim-speed)) linear infinite}
.sd-anim-hop{animation:sdhop calc(1.6s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}.sd-anim-charge{transform-box:fill-box;transform-origin:50% 100%;animation:sdcharge calc(2.4s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}
.sd-anim-charge-x{transform-box:fill-box;transform-origin:0% 50%;animation:sdchargex calc(2.4s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}
.sd-anim-binslide{animation:sdbinslide calc(2.6s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}.sd-anim-chev{animation:sdblink calc(1s * var(--_anim-speed)) step-end infinite}
.sd-anim-flag{transform-origin:84px 14px;animation:sdflag calc(.7s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite alternate}
.sd-anim-glow{animation:sdglow calc(1.8s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}
.sd-anim-roll{animation:sdroll calc(.8s * var(--_anim-speed)) linear infinite}.sd-anim-roll.sd-rev{animation-direction:reverse}
.sd-anim-patrol{transform-box:fill-box;transform-origin:50% 50%;animation:sdpatrol calc(4s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}
.sd-anim-latch{animation:sdlatch calc(2.4s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}
.sd-anim-scan{transform-box:fill-box;transform-origin:50% 50%;animation:sdscan calc(5s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}
.sd-anim-swing-slow{animation:sdswing calc(3s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}
.sd-anim-alarm{transform-box:fill-box;transform-origin:center;animation:sdalarm calc(.9s * var(--_anim-speed)) var(--_anim-easing,ease-out) infinite}
.sd-anim-spray{transform-box:fill-box;transform-origin:50% 100%;animation:sdspray calc(.6s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}
.sd-anim-twinkle{transform-box:fill-box;transform-origin:center;animation:sdtwinkle calc(1.8s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}
.sd-anim-feed{animation:sdfeed calc(2s * var(--_anim-speed)) var(--_anim-easing,ease-in-out) infinite}
.sd-anim-flow{animation:sdflow calc(.8s * var(--_anim-speed)) linear infinite}
@keyframes sdspin{to{transform:rotate(360deg)}}
@keyframes sdslosh{0%,100%{transform:translateX(-6px)}50%{transform:translateX(6px)}}
@keyframes sdshake{0%,100%{transform:translate(0,0)}25%{transform:translate(.6px,-.4px)}75%{transform:translate(-.6px,.4px)}}
@keyframes sdblink{50%{opacity:.2}}
@keyframes sdpulse{0%,100%{opacity:var(--_halo-min)}50%{opacity:var(--_halo-opacity)}}
@keyframes sdglow{0%,100%{opacity:var(--_spot-min)}50%{opacity:var(--_spot-opacity)}}
@keyframes sdrise{0%{transform:translateY(0);opacity:0}25%{opacity:.95}100%{transform:translateY(-16px);opacity:0}}
@keyframes sdswing{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}
@keyframes sdbounce{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}
@keyframes sdripple{0%{transform:scale(.7);opacity:.9}100%{transform:scale(1.5);opacity:0}}
@keyframes sdslide{to{transform:translateX(-80px)}}
@keyframes sdwave{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes sddrift{0%{transform:translateX(-6px);opacity:0}40%{opacity:1}100%{transform:translateX(14px);opacity:0}}
@keyframes sdfloat{0%,100%{transform:translateX(-3px)}50%{transform:translateX(3px)}}
@keyframes sdfall{0%{transform:translateY(-4px);opacity:0}30%{opacity:1}100%{transform:translateY(12px);opacity:0}}
@keyframes sdflash{0%,68%,80%,100%{opacity:0}72%,76%{opacity:1}}
@keyframes sdhop{0%,60%,100%{transform:translateY(0)}70%{transform:translateY(-5px)}80%{transform:translateY(0)}88%{transform:translateY(-2px)}}
@keyframes sdcharge{0%{transform:scaleY(.15)}90%,100%{transform:scaleY(1)}}
@keyframes sdchargex{0%{transform:scaleX(.15)}90%,100%{transform:scaleX(1)}}
@keyframes sdbinslide{0%{transform:translateX(-16px);opacity:0}15%{opacity:1}65%,100%{transform:translateX(10px);opacity:1}}
@keyframes sdflag{from{transform:scaleX(1) skewY(0)}to{transform:scaleX(.82) skewY(6deg)}}
@keyframes sdroll{to{transform:translateY(6px)}}
@keyframes sdpatrol{0%,100%{transform:translate(-14px,0) rotate(-6deg)}50%{transform:translate(14px,-4px) rotate(6deg)}}
@keyframes sdlatch{0%,60%,100%{transform:translateY(0)}15%,45%{transform:translateY(-5px)}}
@keyframes sdscan{0%,100%{transform:rotate(-20deg)}50%{transform:rotate(20deg)}}
@keyframes sdalarm{0%{transform:scale(.6);opacity:.9}100%{transform:scale(1.6);opacity:0}}
@keyframes sdspray{0%,100%{transform:scaleY(.7);opacity:.3}50%{transform:scaleY(1);opacity:1}}
@keyframes sdtwinkle{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.85)}}
@keyframes sdfeed{0%{transform:translateY(0);opacity:1}75%{opacity:1}100%{transform:translateY(8px);opacity:0}}
@keyframes sdflow{to{stroke-dashoffset:-12}}
/* nach allen animation-Shorthands, damit Theme-Token anim-state (paused) wirkt */
[class*=sd-anim-]{animation-play-state:var(--_anim-state)}
`;

/* Bewegung reduzieren: alles pausiert, Verzögerungen weg; Animationen, deren Frame 0 unsichtbar/falsch ist, durch feste Deckkraft ersetzt
   (kein transform setzen – Icons nutzen transform-Attribute). Aktiv bei prefers-reduced-motion (außer motion: full) oder motion: reduce. */
const staticCss = (h) => `
${h} .sd-anim-halo{animation:none!important;opacity:var(--_halo-opacity)}
${h} .sd-anim-glow{animation:none!important;opacity:var(--_spot-opacity)}
${h} :is(.sd-anim-rise,.sd-anim-fall,.sd-anim-snow,.sd-anim-drift,.sd-anim-binslide){animation:none!important;opacity:.8}
${h} :is(.sd-anim-ripple,.sd-anim-alarm,.sd-anim-wave){animation:none!important;opacity:.6}
${h} :is(.sd-anim-flash,.sd-anim-spray){animation:none!important;opacity:1}
${h} :is(.sd-anim-bounce,.sd-anim-charge,.sd-anim-charge-x){animation:none!important}
${h} :is(.sd-anim-flow,.sd-anim-feed){animation:none!important;opacity:1}`;
const reduceCss = (h) => `
${h} [class*=sd-anim-]{animation-delay:0s!important;animation-play-state:paused!important}
${h}{--_anim-state:paused}` + staticCss(h);

export const motionCss = `@media (prefers-reduced-motion:reduce){${reduceCss(':host(:not([data-motion="full"]))')}}${reduceCss(':host([data-motion="reduce"])')}`;

/* Themes mit Token anim-state: paused (z. B. flat-light) zeigen dieselben festen Ersatzwerte, sonst wären Frame-0-unsichtbare Teile (Tonnen, Dampf, Tropfen) weg. */
export const cardCss = (theme) => themeCss(theme) + baseCss + motionCss + (themePaused(theme) ? staticCss(':host') : '');
