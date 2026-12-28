// De huid van elk dier, los van het dier zelf: alleen rekenwerk, zodat het ook op de tweede rekenkern kan (zie hulp.js).
import { maakVee } from './vee.js';
import './wilddier.js'; import './kleinwild.js'; import './lam.js'; import './katlijf.js';
const mix = (a, b, t) => a + (b - a) * t;
export const ruis = (x, y, z) => { const h = (a, b, c) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1442695041); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }, X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), s = t => t * t * (3 - 2 * t), u = s(x - X), v = s(y - Y), w = s(z - Z), q = (c) => mix(mix(h(X, Y, c), h(X + 1, Y, c), u), mix(h(X, Y + 1, c), h(X + 1, Y + 1, c), u), v); return mix(q(Z), q(Z + 1), w); };
/** wat: 'lijf' geeft de vorm van dichtbij en van ver, 'vacht' de losse haarlagen */
export const maakLos = (soort, zaad, wat) => { const q = maakVee(soort, zaad, ruis, 1); return wat === 'vacht' ? q.vacht() : q.bouw(); };
