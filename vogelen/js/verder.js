// Ronde acht, nieuwe plekken: hier komen ze bij elkaar. Eén regel in leven.js bouwt ze, laat ze lopen en vraagt wat je er kunt doen.
import * as G from './game.js';
import * as kust from './branding.js';
import * as klapbrug from './klapbrug.js';
import * as toren from './torenstad.js';
import * as pier from './pier.js';
import * as wad from './wadloop.js';
import * as terp from './terp.js';
import * as spoor from './spoorlijn.js';
import * as ijswal from './ijswal.js';
import * as oudbos from './oudbos.js';
import * as sternplaat from './sternplaat.js';
import * as verdronken from './verdronken.js';
import * as kotter9 from './kottertocht.js';
import * as zuiden from './zuiden.js';
import { ZUID } from './zuidland.js';
import { hier6 } from './uithoek.js';
import { grond, zone } from './world.js';
import { zeepeil } from './getij.js';
import { V, rnd } from './vertegerei.js';
const { P, geluid } = G;
const DEEL = [{ bouw: klapbrug.bouwKlap, stap: klapbrug.stap }, { bouw: toren.bouwAlles, actie: toren.actie, gast: toren.gast }, { bouw: pier.bouwPier, actie: pier.actie, gast: pier.gast }, { bouw: wad.bouwWad, actie: wad.actie }, { bouw: terp.bouwTerp, gast: terp.gast }, { bouw: spoor.bouwSpoor, gast: spoor.gast }, { bouw: ijswal.bouwIjswal }, oudbos, sternplaat, verdronken, kotter9, zuiden]; // { bouw(W), stap(dt), actie(), gast() }
// wie er op elke plek zit: [soort, kans, waar, hoeveel, van maand, tot maand], en de eigen woorden voor 'waar'
export const LIJST8 = { zuiden: [], zuid: toren.LIJST, pier: pier.LIJST, wadloop: wad.LIJST, terp: terp.LIJST, spoor: spoor.LIJST, oudbos: oudbos.LIJST, sternplaat: sternplaat.LIJST, verdronken: verdronken.LIJST }, gast8 = DEEL.filter(d => d.gast).map(d => d.gast); const WOORD = { ...toren.woord, ...pier.woord, ...wad.woord, ...terp.woord, ...spoor.woord, ...oudbos.woord, ...sternplaat.woord, ...verdronken.woord };
export function vind8(sp, waar, x, z, plek, r) { const f = WOORD[waar]; if (!f) return undefined; for (let i = 0; i < 30; i++) { const R = r + i * 2, X = x + rnd(-R, R), Z = z + rnd(-R, R), h = grond(X, Z); if (hier6(X, Z) !== plek) continue; const u = f(X, Z, h, zeepeil(X, Z), zone(X, Z)); if (!u || u[0] !== 'lucht' && G.W.botst(X, Z, .4, u[1])) continue; return { pos: V(u[3] ?? X, u[1], u[4] ?? Z), soort: u[0], gebied: u[2], onder: u[5], ...u[6] }; } return null; }
export const bouwVerder = W => { for (const d of DEEL) d.bouw?.(W); };
export const actie = () => { for (const d of DEEL) { const a = d.actie?.(); if (a) return a; } return null; };
// ───── de branding hoor je per golf: eerst de klap, dan het ruisen over het zand ─────
const had = new Map(); function zeegeluid() { if (ZUID.aan || !kust.golf.aan || P.x > -900 && P.z > -1900) return; const w = kust.waterlijn(P.z), d0 = w === null ? P.z < -1900 && P.x > -720 && P.x < 420 ? Math.max(0, P.z + 2040) : 999 : Math.max(0, P.x - w); if (d0 > 170) return; const a = w === null ? P.x : P.z, n = Math.exp(-d0 / 55), pan = Math.sin(P.yaw - Math.PI / 2) * .7, buiten = P.voertuig && !P.voertuig.open ? .3 : 1;
  for (let j = 0; j < 3; j++) { const k = kust.klap(a, j), h = had.get(k.n) ?? 0; if (k.t < 0 && k.t > -.6 && !(h & 1)) { had.set(k.n, h | 1); geluid.ruisgolf((.05 + .13 * k.h) * n * buiten, pan, 520, 190, .35, 2.2 + k.h); geluid.ruisgolf((.02 + .05 * k.h) * n * buiten, pan, 1500, 700, .2, 1.5); } if (k.op < .3 && k.op > -.5 && !(h & 2)) { had.set(k.n, (had.get(k.n) ?? 0) | 2); geluid.ruisgolf(.045 * n * n * buiten, pan, 1900, 3600, 1.1, 3.6, .4); } } if (had.size > 12) for (const k of had.keys()) { had.delete(k); if (had.size < 6) break; } }
export const stop = e => klapbrug.stop(e), dicht = (x, z, r) => klapbrug.dicht(x, z, r); // het verkeer wacht, en jouw auto kan er niet door
export function stap(dt) { zeegeluid(); for (const d of DEEL) d.stap?.(dt); }
