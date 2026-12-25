// Een heel gebouw pas neerzetten als je in de buurt komt: ook de muren waar je tegenaan loopt gaan dan alsnog in de vakken van de wereld.
import { later } from './lui.js';
export const laat = (W, x, z, r, maak, eerst = 0) => later(x, z, r, () => { const a = (W.dicht ??= []).length, b = W.obst.length; maak(); if (!W.bv) return; const L = W.dicht.slice(a); for (const [X, Z, R] of W.obst.slice(b)) { const q = { x: X, z: Z, r: R, y0: -9, y1: 99 }; W.dicht.push(q); L.push(q); }
  for (const q of L) { const h = q.r ?? Math.hypot(q.hx, q.hz); for (let i = Math.floor((q.x - h) / 16); i <= (q.x + h) / 16; i++) for (let j = Math.floor((q.z - h) / 16); j <= (q.z + h) / 16; j++) { const k = i * 1024 + j; (W.bv.get(k) ?? W.bv.set(k, []).get(k)).push(q); } } }, eerst);
