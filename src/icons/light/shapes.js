/* Registry der Licht-Formen: Variante -> Form-Modul ({ NAME, shape(ctx) }). Reihenfolge = light.VARIANTS. */
import * as bulb from './bulb.js';
import * as ceiling from './ceiling.js';
import * as floor from './floor.js';
import * as desk from './desk.js';
import * as strip from './strip.js';
import * as spot from './spot.js';
import * as tree from './tree.js';

export const SHAPES = { bulb, ceiling, floor, desk, strip, spot, tree };
