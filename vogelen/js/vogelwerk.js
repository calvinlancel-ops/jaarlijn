// Wat vogels de hele dag doen: slakken stukslaan, holen hakken, spelen, wachten op vis en langs de maan trekken. Elk onderdeel heeft zijn eigen bestand.
import { deel as deel_ } from './doorloop.js';
import * as smidse from './smidse.js';
import * as hakken from './hakken.js';
import * as friet from './friet.js';
import * as kraamreiger from './kraamreiger.js';
import * as maantrek from './maantrek.js';
import * as spelen from './spelen.js';
import * as drijfhut from './drijfhut.js';
import * as aflossen from './aflossen.js';
import * as moetrek from './moetrek.js';
import * as overgave from './overgave.js';
import * as nestdief from './nestdief.js';
import * as roofglijd from './roofglijd.js';
const D = [smidse, hakken, friet, kraamreiger, maantrek, spelen, drijfhut, aflossen, moetrek, overgave, nestdief, roofglijd];
export function bouw(W) { for (const d of D) d.bouw?.(W); }
const L = D.map((d, i) => deel_('vogelwerk ' + i, dt => d.stap(dt))); export function stap(dt) { for (const f of L) f(dt); }
export const actie = () => { for (const d of D) { const a = d.actie?.(); if (a) return a; } return null; };
export const zinnen = kant => Object.assign({}, ...D.map(d => d.zinnen?.(kant)));
export const deel = Object.fromEntries([['smidse', smidse], ['hakken', hakken], ['friet', friet], ['kraamreiger', kraamreiger], ['maantrek', maantrek], ['spelen', spelen], ['drijfhut', drijfhut], ['aflossen', aflossen], ['moetrek', moetrek], ['overgave', overgave], ['nestdief', nestdief], ['roofglijd', roofglijd]]);
