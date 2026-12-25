// Ronde acht, nieuwe plekken: hier komen ze bij elkaar. Eén regel in leven.js bouwt ze, laat ze lopen en vraagt wat je er kunt doen.
import * as G from './game.js';
import * as kust from './branding.js';
import * as klapbrug from './klapbrug.js';
const { P, geluid } = G;
const DEEL = [{ bouw: klapbrug.bouwKlap, stap: klapbrug.stap }]; // { bouw(W), stap(dt), actie() }
export const bouwVerder = W => { for (const d of DEEL) d.bouw?.(W); };
export const actie = () => { for (const d of DEEL) { const a = d.actie?.(); if (a) return a; } return null; };
// ───── de branding hoor je per golf: eerst de klap, dan het ruisen over het zand ─────
const had = new Map(); function zeegeluid() { if (!kust.golf.aan || P.x > -900 && P.z > -1900) return; const w = kust.waterlijn(P.z), d0 = w === null ? P.z < -1900 && P.x > -720 && P.x < 420 ? Math.max(0, P.z + 2040) : 999 : Math.max(0, P.x - w); if (d0 > 170) return; const a = w === null ? P.x : P.z, n = Math.exp(-d0 / 55), pan = Math.sin(P.yaw - Math.PI / 2) * .7, buiten = P.voertuig && !P.voertuig.open ? .3 : 1;
  for (let j = 0; j < 3; j++) { const k = kust.klap(a, j), h = had.get(k.n) ?? 0; if (k.t < 0 && k.t > -.6 && !(h & 1)) { had.set(k.n, h | 1); geluid.ruisgolf((.05 + .13 * k.h) * n * buiten, pan, 520, 190, .35, 2.2 + k.h); geluid.ruisgolf((.02 + .05 * k.h) * n * buiten, pan, 1500, 700, .2, 1.5); } if (k.op < .3 && k.op > -.5 && !(h & 2)) { had.set(k.n, (had.get(k.n) ?? 0) | 2); geluid.ruisgolf(.045 * n * n * buiten, pan, 1900, 3600, 1.1, 3.6, .4); } } if (had.size > 12) for (const k of had.keys()) { had.delete(k); if (had.size < 6) break; } }
export const stop = e => klapbrug.stop(e), dicht = (x, z, r) => klapbrug.dicht(x, z, r); // het verkeer wacht, en jouw auto kan er niet door
export function stap(dt) { zeegeluid(); for (const d of DEEL) d.stap?.(dt); }
