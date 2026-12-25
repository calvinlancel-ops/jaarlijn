// Warme lucht: op zonnige dagen stijgt er lucht op boven het land. Buizerds, ooievaars, kraanvogels en arenden draaien daarin rond tot ze heel hoog zitten,
// trekken de vleugels iets in en glijden dan kilometers ver, zonder één slag, naar de volgende bel.
import * as THREE from '../vendor/three.module.min.js';
import { BY_ID } from './species.js';
import { grond, peil, zone, HALF } from './world.js';
import { weer } from './weer.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, a1 = V(0, 0, 0);
let T = null, bellen = [], komT = 25; export const start = ctx => { T = ctx; bellen = []; };
const MEE = new Set(['buizerd', 'ruigpootbuizerd', 'wespendief', 'ooievaar', 'zwarte-ooievaar', 'kraanvogel', 'zeearend', 'steenarend', 'rode-wouw', 'zwarte-wouw', 'vale-gier', 'schreeuwarend', 'bastaardarend', 'havik']), MAAND = [.1, .3, .7, .95, 1, 1, 1, .95, .75, .5, .2, .08];
export let dwing; export const zet = k => { dwing = k; };
export const kracht = () => dwing ?? (weer.regen > .06 || weer.mist > .5 ? 0 : MAAND[T.maand() - 1] * ss(8.8, 11, T.S.uur) * (1 - ss(17, 19.2, T.S.uur)) * (1 - .75 * cl(weer.bew)) * (1 - .5 * ss(.6, .95, weer.wind))); // 0 … 1
const droog = (x, z) => grond(x, z) > peil(x, z) + .1;
// een bel: een kolom warme lucht die langzaam met de wind meedrijft
function bel(x, z) { let b = null, bd = 150; for (const q of bellen) { const d = Math.hypot(q.x - x, q.z - z); if (d < bd && q.t < q.T - 60) { bd = d; b = q; } } if (b) return b; for (let i = 0; i < 10 && !droog(x, z); i++) { x += rnd(-60, 60); z += rnd(-60, 60); } b = { x, z, t: 0, T: rnd(300, 560), top: rnd(110, 210) * (.5 + .5 * kracht()), kant: Math.random() < .5 ? 1 : -1 }; bellen.push(b); return b; }
function volgende(v, b) { // waarheen: samen met wie in dezelfde bel zit. Vaak recht over jou heen
  if (b.naar && b.t - b.naarT < 45) return b.naar; const P = T.P, d = Math.hypot(P.x - v.pos.x, P.z - v.pos.z); let h = rnd(6.283); if (Math.random() < .5 && d > 60) h = Math.atan2(P.z - v.pos.z, P.x - v.pos.x) + rnd(-.18, .18); const l = rnd(900, 2100), g = HALF - 220; b.naarT = b.t; return b.naar = [cl(v.pos.x + Math.cos(h) * l, -g, g), cl(v.pos.z + Math.sin(h) * l, -g, g)]; }
export function vlieg(v, dt, gy) { // waar: de vogel zit in of tussen de warme lucht
  let w = v.tw; const k = kracht(); if (!w) { if (k < .3 || !MEE.has(v.sp.id) || v.jacht) return false; const b = bel(v.basis.x, v.basis.z); w = v.tw = { st: 'bel', b, R: rnd(13, 20) * (v.S.hz < 3 ? 1.35 : 1), hg: rnd(-16, 16), t: 0, n: 0 }; for (const q of T.vogels) if (q.leider === v) { q.leider = null; q.basis.copy(v.basis); q.tw = { st: 'bel', b, R: rnd(13, 20) * (v.S.hz < 3 ? 1.35 : 1), hg: rnd(-16, 16), t: 0, n: 0 }; } }
  const S = v.S, h = v.pos.y - gy; w.t += dt; v.zoekt = false; if (k < .12 && h < 45) { v.tw = null; v.ver = undefined; v.basis.set(v.pos.x, 0, v.pos.z); v.hoog = Math.max(v.pos.y, gy + 16); v.th = undefined; return false; }
  if (w.st === 'bel') { const b = w.b, dx = v.pos.x - b.x, dz = v.pos.z - b.z, l = Math.hypot(dx, dz) || 1, R = w.R * (1 - .25 * ss(20, 0, h)), e = cl((l - R) / R, -1, 1), q = b.kant, laag = h < 13; v.ver = 700;
    a1.set(-dz / l * q - dx / l * e, 0, dx / l * q - dz / l * e).setLength(S.v * .84); const top = b.top + w.hg, stijg = (.8 + 1.7 * Math.max(.3, k)) * (1 - .45 * ss(top * .5, top, h)) * (l < R * 1.8 ? 1 : .15); a1.y = laag ? 1.5 : stijg * (1 + .3 * Math.sin(w.t * .9 + w.hg)); a1.x += .9 * weer.wind * 1.1; a1.z += .42 * weer.wind * 1.1;
    v.koers(dt, a1, 2.6); v.slag(dt, laag || l > R * 3 ? 1 : 0, 0, 0, S.sp + .25); v.rol += Math.sin(w.t * 3.1 + w.hg) * Math.sin(w.t * 1.27) * dt * .5; v.zoekt = v.sp.fam === 'roof' && Math.sin(w.t * .31 + w.hg) > -.2; /* de lucht schudt een beetje */
    if (!w.gemeld && v.afst < 210 && h > 38) { w.gemeld = 1; T.meld('gedrag', 'bel', v); } if (h > top - 1 || b.t > b.T || k < .12) { w.st = 'glij'; w.t = 0; w.n++; w.naar = volgende(v, b); } return true; }
  const [x, z] = w.naar, dx = x - v.pos.x, dz = z - v.pos.z, l = Math.hypot(dx, dz); v.ver = 1500; a1.set(dx, 0, dz).setLength(S.v * 1.38); const val = S.v * 1.38 / (S.hz < 3 ? 15 : 13); a1.y = w.t < 2.5 ? -.2 : -val; a1.x += .9 * weer.wind; a1.z += .42 * weer.wind; // glijgetal van een buizerd: dertien meter vooruit voor elke meter omlaag
  v.koers(dt, a1, .8); v.slag(dt, h < 9 ? 1 : 0, 0, .26 * ss(0, 2.5, w.t), .1 + .5 * ss(2.5, 0, w.t)); v.rol += Math.sin(w.t * .8 + w.hg) * dt * .12;
  if (l < 50 || h < 24) { w.st = 'bel'; w.t = 0; w.b = bel(v.pos.x + v.vel.x * 5, v.pos.z + v.vel.z * 5); v.basis.set(w.b.x, 0, w.b.z); } return true;
}
const af = (x, z) => Math.hypot(x - T.P.x, z - T.P.z);
export function stap(dt) {
  if (!T) return; const k = kracht(); for (let i = bellen.length; i--;) { const b = bellen[i]; b.t += dt; b.x += .9 * weer.wind * 1.1 * dt; b.z += .42 * weer.wind * 1.1 * dt; if (b.t > b.T + 60) bellen.splice(i, 1); }
  for (const v of T.vogels) if (v.tw && v.tw.st === 'bel' && v.afst > 620) v.klaar = true;
  if ((komT -= dt) > 0) return; komT = rnd(50, 110) / Math.max(.35, k); if (k < .4) return; const P = T.P, g = zone(P.x, P.z); if (['strand', 'wad', 'zee', 'stad', 'naald'].includes(g) || T.vogels.filter(v => v.tw).length > (T.TOUCH ? 2 : 5) || T.vogels.length > 70) return; // er komt er een aanzeilen van ver
  const m = T.maand(), sp = BY_ID[m > 2 && m < 9 && ['weiland', 'rivier', 'dorp', 'akker', 'riet', 'plas'].includes(g) && Math.random() < .55 ? 'ooievaar' : 'buizerd'], n = sp.id === 'ooievaar' ? 1 + (Math.random() * 4 | 0) : 1 + (Math.random() < .35), h = rnd(6.283), D = 760, x = P.x + Math.cos(h) * D, z = P.z + Math.sin(h) * D; if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 60) return; const doel = [P.x + rnd(-110, 110), P.z + rnd(-110, 110)], y = Math.max(0, grond(P.x, P.z)) + 70 + rnd(45, 80);
  for (let i = 0; i < n; i++) { const v = T.maak(sp, { pos: V(x + rnd(-30, 30), y + rnd(-9, 9), z + rnd(-30, 30)), soort: 'lucht', gebied: 'weiland' }); v.vel.set(-Math.cos(h), 0, -Math.sin(h)).multiplyScalar(v.S.v * 1.3); v.kop = Math.atan2(Math.sin(h), -Math.cos(h)); v.ver = 1500; v.tw = { st: 'glij', b: null, naar: [doel[0] + rnd(-20, 20), doel[1] + rnd(-20, 20)], R: rnd(13, 20) * (v.S.hz < 3 ? 1.35 : 1), hg: rnd(-16, 16), t: 3, n: 1 }; } }
export const test = { get bellen() { return bellen; }, kom: () => { komT = 0; }, af };
