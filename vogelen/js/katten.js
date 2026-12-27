// De kat: op het hooi bij de boer en op de schutting in het dorp. Ze zit, met een echte vacht, een smalle pupil en een staart die blijft zwiepen.
// Het lijf wordt meteen zittend gebouwd: billen op de grond, voorpoten recht en de staart om zich heen.
import * as THREE from '../vendor/three.module.min.js';
import { LIJF, VERF, LAGEN, afstand } from './vee.js';
import { Dier, BOUW } from './dieren.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, meng = (a, b, t) => a.map((q, i) => q + (b[i] - q) * cl(t));
LIJF.kat = { cel: .0084, spier: [
  [0, .085, .1, 0, .15, .05, .073, .066, 0, .98, .04], [0, .15, .05, 0, .222, -.028, .064, .05, 0, .92, .04], [0, .19, -.05, 0, .24, -.048, .045, .04, 0, .95, .03],
  [0, .235, -.04, 0, .292, -.066, .043, .036, 1, .95, .03],
  [0, .33, -.08, 0, .329, -.099, .0425, .0395, 2, 1.12, .016], [0, .334, -.118, 0, .3225, -.1365, .0165, .0088, 2, 1.05, .013], [.0095, .3125, -.126, .0085, .3115, -.1325, .0155, .0125, 2, 1, .008], [0, .303, -.118, 0, .3015, -.1265, .0135, .0105, 2, 1.05, .01], [.025, .316, -.096, .024, .312, -.108, .0215, .0175, 2, 1, .016],
  [.033, .2, -.055, .031, .1, -.08, .029, .0165, 3, 1, .016], [.031, .1, -.08, .029, .028, -.088, .0155, .0125, 4, 1, .006], [.029, .014, -.092, .029, .0125, -.108, .0145, .0128, 4, 1.18, .005],
  [.046, .092, .1, .058, .07, .03, .06, .042, 7, .82, .028], [.06, .034, .055, .063, .015, -.01, .02, .0145, 8, 1.1, .012], [.063, .0135, -.02, .063, .0125, -.04, .0145, .0132, 8, 1.2, .005],
  [0, .05, .155, 0, .024, .225, .022, .0175, 11, 1, .02], [0, .0225, .23, 0, .0165, .33, .0172, .0155, 14, 1, .012], [0, .0165, .335, 0, .015, .4, .0155, .0095, 14, 1, .01]],
  piv: { nek: [0, .235, -.04], kop: [0, .302, -.075], v: [.033, .19, -.058], vk: [.031, .1, -.08], a: [.048, .09, .09], ak: [.06, .034, .055], staart: [0, .042, .16], st2: [0, .022, .238], oor: [.0265, .357, -.082] },
  staart: [], oog: [.0185, .3375, -.1318, .0076], neus: [.003, .3185, -.148, .0017], oor: { l: .046, b: .0255, r: [.46, .88, .02], dik: .004, vorm: [.08, .95], draai: .42, buig: .04 },
  haar: (b, x, y, z) => b === 2 ? z < -.114 ? .1 : .34 : b === 11 || b === 14 ? .95 : b >= 3 && b <= 10 ? y > .07 ? .7 : .22 : b === 1 ? 1.1 : 1, kam: b => b === 0 ? [0, -.86, .5] : b === 1 ? [0, -.9, .4] : null };
{ const L = LIJF.kat, f = afstand(L.spier), [, y, z, r0] = L.oog, n = L.neus; let x = .1; while (x > 0 && f(x, y, z) > 0) x -= .0003; L.oog = [x - r0 * .52, y, z, r0]; let e = n[2] - .04; while (e < n[2] + .05 && f(n[0], n[1], e) > 0) e += .0003; n[2] = e - n[3] * .3; }
LAGEN.kat = [7, .015]; BOUW.kat = { knie: .08, lig: 0, stap: .2, hoog: .4, graas: -.3, staart: [.2, .02, 0] };
// 0 cyperse kat, 1 rood met wit, 2 grijs met wit, 3 zwart met witte bef en sokjes
const KL = [[[.17, .125, .085], [.03, .024, .019], [.5, .43, .34]], [[.5, .235, .085], [.27, .1, .032], [.74, .68, .58]], [[.24, .225, .21], [.075, .07, .066], [.72, .7, .66]], [[.02, .018, .017], [.012, .011, .011], [.74, .71, .66]]];
LIJF.kat.oorkl = s => meng(KL[s % 4][0], KL[s % 4][1], .35);
VERF.kat = (x, y, z, r, s, b) => { const [basis, streep, wit] = KL[s % 4], X = Math.abs(x), n = r(x * 120, y * 120, z * 60), n2 = r(x * 22 + 3, y * 22, z * 22), neus = sm(.0062, .0042, Math.hypot(x, (y - .3195) * 1.15, z + .1468)); if (neus > .01) return [meng(basis, s % 4 === 0 ? [.32, .12, .1] : s % 4 === 3 ? [.03, .02, .02] : [.52, .23, .2], neus), basis, 0, neus * .8];
  let k = meng(meng(basis, streep, .18), meng(basis, wit, .16), n); let st = 0; /* strepen: over de flank omlaag, ringen om poot en staart, lijnen over kruin en wang */
  if (s % 4 !== 3) { const g = (q, w) => sm(.5 - w, .5 + w, .5 + .5 * Math.sin(q)); st = b === 0 || b === 7 || b === 9 ? g((z * .8 - y * .62) * 150 + n2 * 5, .3) * sm(.012, .035, X) * .85 + .7 * sm(.014, .004, X) * sm(.02, .06, z + y * .6) : b === 11 || b === 14 ? Math.max(g(z * 125 + n2 * 2, .25), sm(.37, .385, z)) : b >= 3 ? g(y * 190 + n2 * 3, .3) * .75 : b === 1 ? g(y * 170 + X * 60, .35) * .5 : Math.max(sm(.342, .352, y) * g(X * 520, .3) * sm(-.125, -.112, z), g((y - .02 * sm(-.13, -.07, z)) * 420, .3) * sm(.02, .028, X) * sm(.335, .325, y) * .8); k = meng(k, streep, st * (s % 4 === 1 ? .8 : .72)); }
  const soort = s % 4, bef = Math.max(b === 1 || b === 0 ? sm(-.055, -.075, z + (n2 - .5) * .02) * sm(.05, .025, X) : 0, b === 2 ? Math.max(sm(.004, -.002, X - .004 - .017 * sm(.342, .314, y)) * sm(-.108, -.118, z) * sm(.36, .345, y), sm(.313, .307, y) * sm(-.085, -.105, z)) : 0, b === 4 || b === 6 || b === 8 || b === 10 ? sm(.042, .032, y + (n - .5) * .01) : 0, b === 14 && soort === 3 ? sm(.385, .395, z) : 0);
  return [k, wit, soort === 0 ? bef * .42 : bef, 0]; };
/** een zittende kat met een kop die meekijkt. i: tekening */
export function katMaak(i = 0) { const g = new THREE.Group(), d = new Dier('kat', i % 4, 1); d.t = Math.random() * 40; g.add(d); g.d = d; g.t = d.t; g.h = 0; g.w = 0; g.om = Math.random() < .5 ? 1 : -1; return g; }
/** kijkt: 0 dromen en zich wassen, 1 volgt iemand; h: waar die is, ten opzichte van haar neus */
export function katStap(k, dt, kijkt, h) { k.t += dt; const d = k.d, b = d.bot, t = k.t; const was = !kijkt && Math.sin(t * .13 + 1) > .72; k.w += ((was ? 1 : 0) - k.w) * Math.min(1, dt * 2.5); k.h += ((kijkt ? cl(h, -1.25, 1.25) : was ? 0 : Math.sin(t * .3) * .7) - k.h) * Math.min(1, dt * 4); d.loop(dt, 0); { const g = (d.vk2 ?? 0) > 150 ? d.d.ver : d.d.g; if (d.vel.geometry !== g) d.vel.geometry = g; }
  const w = k.w, lik = Math.sin(t * 5.2), sl = Math.sin(t * .4) > 0 ? 1 : .25; b[1].rotation.set(-.42 * w, k.h * .4, 0); b[2].rotation.set((kijkt ? .04 : 0) - w * (.35 + .16 * lik), k.h * .6, .1 * w * k.om); b[0].scale.setScalar(1 + .006 * Math.sin(t * 2.1));
  const e = k.om > 0 ? 3 : 5; b[e].rotation.x = 1.0 * w; b[e + 1].rotation.x = (1.15 + .14 * lik) * w; /* ze likt haar poot */ b[11].rotation.set(0, k.om * (.95 + .12 * Math.sin(t * 1.3) * sl), 0); b[14].rotation.set(0, k.om * (1.05 + .3 * Math.sin(t * 1.3 - .7) * sl), 0); }
