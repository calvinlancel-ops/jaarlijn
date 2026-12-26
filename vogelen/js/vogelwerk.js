// Wat vogels de hele dag doen: slakken stukslaan, holen hakken, spelen, wachten op vis en langs de maan trekken. Elk onderdeel heeft zijn eigen bestand.
import * as smidse from './smidse.js';
import * as hakken from './hakken.js';
const D = [smidse, hakken];
export function bouw(W) { for (const d of D) d.bouw?.(W); }
export function stap(dt) { for (const d of D) d.stap(dt); }
export const actie = () => { for (const d of D) { const a = d.actie?.(); if (a) return a; } return null; };
export const zinnen = kant => Object.assign({}, ...D.map(d => d.zinnen?.(kant)));
export const deel = Object.fromEntries([['smidse', smidse], ['hakken', hakken]]);
