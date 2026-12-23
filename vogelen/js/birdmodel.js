// Bouwt per soort een 3D-vogel: lijf, kop, snavel, vleugels, staart en poten, met een per veer geschilderde textuur.
// Een lijf loopt langs 9 stations: 0 snavelbasis · 1 voorhoofd/teugel · 2 oog en kruin · 3 achterkop · 4 hals · 5 borst/schouder · 6 buik · 7 anaalstreek · 8 staartbasis
import { stijl, vleugelstand } from './vlucht.js';
import * as THREE from '../vendor/three.module.min.js';
import { MATEN, GRAM, BEK } from './maten.js';

// ───── lichaamsbouw per vogeltype ─────
// L/D/B lijflengte, -diepte, -breedte · hel stand van het lijf (graden) · h kopmidden t.o.v. het lijf · hl/hr koplengte en -hoogte (halve) · nr halsdikte · hb kopbreedte
// been/staart/span/koorde/punt: poot, staart, spanwijdte, vleugeldiepte, spitsheid (klein = spits) · pp handpenprojectie voorbij de staartbasis
const A = (b, o) => ({ ...b, ...o });
const zang = { L: .47, D: .262, B: .92, hel: 24, h: [.215, .165], hl: .185, hr: .088, nr: .092, hb: .95, been: .125, staart: [.36, .062], span: 1.6, koorde: .27, punt: .3, pp: .1 };
const eend = { L: .66, D: .30, B: 1.16, hel: 3, h: [.325, .205], hl: .165, hr: .062, nr: .054, hb: .86, been: .09, staart: [.14, .085], span: 1.55, koorde: .17, punt: .15, pp: .02, water: .36, web: 1, wig: .4 };
const stelt = { L: .48, D: .235, B: .92, hel: 9, h: [.255, .20], hl: .15, hr: .062, nr: .052, hb: .85, been: .27, staart: [.17, .055], span: 1.85, koorde: .2, punt: .1, pp: .13 };
const meeuw = { L: .52, D: .235, B: .95, hel: 6, h: [.27, .165], hl: .17, hr: .066, nr: .066, hb: .86, been: .15, staart: [.2, .075], span: 2.35, koorde: .19, punt: .08, pp: .2, water: .3, web: 1 };
const reiger = { L: .40, D: .19, B: .82, hel: 22, h: [.27, .50], hl: .17, hr: .042, nr: .031, hb: .8, been: .42, staart: [.12, .065], span: 1.95, koorde: .3, punt: .5, pp: .01, vingers: 1, sleep: 1, s: 1 };
const roof = { L: .53, D: .315, B: 1.02, hel: 58, h: [.13, .315], hl: .178, hr: .074, nr: .098, hb: 1.04, been: .13, staart: [.33, .09], span: 2.4, koorde: .38, punt: .42, pp: .2, vingers: 1, broek: 1 };
const uil = { L: .53, D: .415, B: 1.08, hel: 74, h: [.05, .345], hl: .22, hr: .172, nr: .185, hb: 1.2, been: .07, staart: [.2, .1], span: 2.4, koorde: .34, punt: .55, pp: .08, uil: 1, broek: 1 };
export const ARCH = {
  zang, mees: A(zang, { L: .46, D: .28, h: [.19, .155], hl: .19, hr: .1, nr: .108, staart: [.34, .05], punt: .4 }), staartmees: A(zang, { L: .34, D: .235, h: [.155, .125], hl: .155, hr: .085, nr: .088, staart: [.56, .045], punt: .45 }),
  zanger: A(zang, { L: .46, D: .222, hel: 26, h: [.215, .165], hl: .18, hr: .074, nr: .074, staart: [.36, .052], pp: .09 }), roodb: A(zang, { D: .29, hel: 32, h: [.18, .19], hr: .098, nr: .108, been: .2 }), lijster: A(zang, { L: .46, D: .245, hel: 28, h: [.215, .185], hl: .16, hr: .076, nr: .082, been: .15, staart: [.38, .068] }),
  vink: A(zang, { D: .258, hr: .086 }), pieper: A(zang, { L: .46, D: .215, hel: 14, h: [.235, .125], hl: .165, hr: .07, nr: .066, been: .17, staart: [.37, .05], pp: .05 }), kwik: A(zang, { L: .41, D: .2, hel: 9, h: [.21, .115], hl: .15, hr: .066, nr: .064, been: .17, staart: [.46, .045], pp: .04 }),
  leeuw: A(zang, { L: .48, D: .24, hel: 13, h: [.24, .14], hl: .175, hr: .078, nr: .076, been: .15, staart: [.34, .06] }), winterk: A(zang, { L: .52, D: .33, hel: 16, h: [.23, .15], hl: .22, hr: .105, nr: .115, been: .19, staart: [.27, .06], punt: .55, pp: 0 }), klauw: A(zang, { L: .42, D: .225, hel: 38, h: [.165, .19], hl: .155, hr: .082, nr: .08, staart: [.44, .055], been: .13 }),
  tapuit: A(zang, { L: .5, D: .27, hel: 34, h: [.2, .215], hl: .18, hr: .085, nr: .086, been: .21, staart: [.28, .065], pp: .14 }), spreeuw: A(zang, { L: .52, D: .255, hel: 28, h: [.235, .2], hl: .175, hr: .077, nr: .08, been: .15, staart: [.26, .06], pp: .12 }), kruiper: A(zang, { L: .46, D: .21, hel: 82, h: [.01, .3], hl: .18, hr: .07, nr: .075, been: .05, staart: [.36, .04] }), klever: A(zang, { L: .56, D: .265, hel: 4, h: [.29, .06], hl: .21, hr: .092, nr: .105, been: .09, staart: [.24, .07] }),
  kraai: A(zang, { L: .5, D: .24, hel: 20, h: [.245, .16], hl: .165, hr: .072, nr: .078, been: .16, staart: [.33, .08], span: 1.95, koorde: .32, punt: .45, vingers: 1, pp: .16 }), ekster: A(zang, { L: .36, D: .2, hel: 18, h: [.185, .125], hl: .135, hr: .06, nr: .062, been: .15, staart: [.56, .05], span: 1.35, koorde: .3, punt: .55, pp: .02 }),
  zwaluw: A(zang, { L: .46, D: .205, hel: 18, h: [.21, .12], hl: .165, hr: .074, nr: .08, been: .03, staart: [.34, .055], span: 2.05, koorde: .19, punt: .05, pp: .24 }), gierzw: A(zang, { L: .56, D: .2, hel: 12, h: [.26, .08], hl: .17, hr: .076, nr: .086, been: .02, staart: [.26, .055], span: 2.5, koorde: .15, punt: .02, pp: .42 }), nachtz: A(zang, { L: .46, D: .2, B: 1.15, hel: 5, h: [.235, .07], hl: .19, hr: .082, nr: .092, hb: 1.1, been: .015, staart: [.42, .065], span: 2.05, koorde: .22, punt: .15, pp: .2 }),
  ijsvogel: A(zang, { L: .44, D: .3, hel: 46, h: [.16, .235], hl: .25, hr: .112, nr: .115, hb: .85, been: .03, staart: [.17, .055], span: 1.5, pp: .03 }), bijeneter: A(zang, { L: .36, D: .175, hel: 44, h: [.15, .185], hl: .14, hr: .062, nr: .066, been: .03, staart: [.4, .05], span: 1.65, koorde: .22, punt: .08, pp: .14 }), hop: A(zang, { L: .38, D: .19, hel: 16, h: [.2, .145], hl: .125, hr: .053, nr: .053, been: .08, staart: [.36, .06], span: 1.6, koorde: .32, punt: .75 }),
  koekoek: A(zang, { L: .42, D: .185, hel: 6, h: [.215, .09], hl: .145, hr: .062, nr: .066, been: .05, staart: [.47, .06], span: 1.75, koorde: .23, punt: .12, pp: .24 }), scharrelaar: A(zang, { L: .46, D: .24, hel: 40, h: [.17, .215], hl: .18, hr: .084, nr: .084, been: .06, staart: [.36, .075], span: 2.1, koorde: .28, punt: .35, pp: .16 }), pape: A(zang, { L: .4, D: .215, hel: 44, h: [.145, .19], hl: .135, hr: .078, nr: .08, been: .03, staart: [.52, .04], span: 1.15, koorde: .2, punt: .08, pp: .1 }),
  duif: A(zang, { L: .56, D: .29, B: .95, hel: 17, h: [.265, .19], hl: .13, hr: .06, nr: .072, been: .09, staart: [.32, .09], span: 1.75, koorde: .26, punt: .18, pp: .14 }),
  hoen: A(zang, { L: .52, D: .34, B: .98, hel: 14, h: [.25, .27], hl: .135, hr: .062, nr: .062, been: .17, staart: [.2, .075], span: 1.5, koorde: .28, punt: .5, pp: -.04 }), kwartel: A(zang, { L: .66, D: .4, B: .98, hel: 20, h: [.27, .27], hl: .17, hr: .075, nr: .08, been: .13, staart: [.08, .06], span: 1.9, koorde: .27, punt: .3, pp: -.06 }), trap: A(zang, { L: .46, D: .29, hel: 8, h: [.25, .37], hl: .12, hr: .045, nr: .042, been: .3, staart: [.22, .08], span: 2.3, koorde: .3, punt: .45, pp: 0, vingers: 1 }),
  eend, duikeend: A(eend, { L: .70, D: .34, h: [.325, .24], hl: .19, hr: .08, nr: .066, staart: [.09, .07], pp: -.02, water: .3 }), zeeeend: A(eend, { L: .70, D: .33, h: [.33, .22], hl: .185, hr: .075, nr: .07, staart: [.15, .06], water: .3 }), eider: A(eend, { L: .68, D: .32, h: [.325, .215], hl: .215, hr: .07, nr: .066, staart: [.1, .07], water: .3 }), zaagbek: A(eend, { L: .68, D: .265, h: [.325, .235], hl: .19, hr: .068, nr: .058, staart: [.13, .07], water: .34 }),
  gans: { L: .6, D: .33, B: 1.02, hel: 9, h: [.325, .40], hl: .125, hr: .047, nr: .042, hb: .85, been: .15, staart: [.13, .085], span: 2.05, koorde: .22, punt: .25, pp: .06, water: .34, web: 1 }, zwaan: { L: .52, D: .26, B: 1.16, hel: 3, h: [.29, .46], hl: .088, hr: .029, nr: .025, hb: .86, been: .08, staart: [.1, .07], span: 1.6, koorde: .2, punt: .3, pp: -.02, water: .3, web: 1, s: .3, nh: .42 },
  fuut: A(eend, { L: .62, D: .24, B: 1.12, hel: 2, h: [.30, .38], hl: .125, hr: .039, nr: .029, s: -.35, been: .02, staart: [.03, .04], span: 1.6, koorde: .15, punt: .25, pp: -.05, water: .46 }), dodaars: A(eend, { L: .78, D: .4, h: [.33, .25], hl: .185, hr: .08, nr: .075, been: .02, staart: [.02, .05], pp: -.08, water: .3 }), kuifduik: A(eend, { L: .7, D: .31, h: [.31, .33], hl: .155, hr: .06, nr: .044, been: .02, staart: [.03, .05], pp: -.06, water: .36 }),
  duiker: A(eend, { L: .72, D: .25, h: [.36, .27], hl: .165, hr: .052, nr: .046, been: .02, staart: [.05, .05], span: 1.7, koorde: .13, punt: .1, pp: -.03, water: .5 }), aalscholver: { L: .48, D: .21, B: .95, hel: 42, h: [.225, .47], hl: .15, hr: .042, nr: .04, hb: .85, been: .08, staart: [.24, .055], span: 1.65, koorde: .22, punt: .4, pp: 0, water: .15, web: 1 },
  gent: A(meeuw, { L: .52, D: .2, h: [.285, .17], hl: .17, hr: .055, nr: .062, staart: [.23, .06], span: 1.95, koorde: .155, punt: .05, pp: .16 }), alk: { L: .6, D: .29, B: 1, hel: 56, h: [.215, .40], hl: .19, hr: .066, nr: .07, hb: .85, been: .03, staart: [.13, .06], span: 1.65, koorde: .16, punt: .12, pp: -.02, water: .33, web: 1, waterhel: 3, waterh: [.33, .235] },
  storm: A(meeuw, { L: .58, D: .205, h: [.28, .1], hl: .19, hr: .062, nr: .068, been: .03, staart: [.18, .06], span: 2.35, koorde: .15, punt: .03, pp: .16 }), stormv: A(meeuw, { L: .52, D: .22, h: [.255, .11], hl: .19, hr: .072, nr: .074, been: .1, staart: [.24, .075], span: 2.4, koorde: .22, punt: .08, pp: .2 }),
  meeuw, kleinm: A(meeuw, { L: .52, D: .225, h: [.265, .16], hl: .165, hr: .069, nr: .064, span: 2.45, koorde: .175, pp: .25 }), stern: A(meeuw, { L: .44, D: .165, hel: 5, h: [.225, .095], hl: .165, hr: .05, nr: .05, been: .055, staart: [.36, .05], span: 2.25, koorde: .155, punt: .02, pp: .3 }), jager: A(meeuw, { L: .5, D: .23, staart: [.24, .06], span: 2.4, koorde: .2, punt: .06, pp: .22 }),
  rail: { L: .56, D: .3, B: .78, hel: 8, h: [.265, .20], hl: .19, hr: .07, nr: .072, hb: .8, been: .22, staart: [.12, .05], span: 1.45, koorde: .23, punt: .5, pp: -.04, water: .38, kont: 1 }, koet: { L: .66, D: .37, B: 1.0, hel: 3, h: [.30, .25], hl: .165, hr: .065, nr: .062, hb: .82, been: .13, staart: [.08, .06], span: 1.8, koorde: .22, punt: .4, pp: -.03, water: .3 },
  stelt, plevier: A(stelt, { L: .56, D: .28, hel: 12, h: [.255, .195], hl: .195, hr: .092, nr: .083, hb: .95, been: .23, staart: [.22, .06], pp: .12 }), kievit: A(stelt, { L: .52, D: .275, hel: 11, h: [.24, .225], hl: .155, hr: .073, nr: .072, been: .27, staart: [.24, .075], span: 2.55, koorde: .43, punt: .85, pp: .1 }), strand: A(stelt, { L: .52, D: .27, hel: 8, h: [.255, .175], hl: .175, hr: .072, nr: .068, been: .19, staart: [.19, .055], pp: .15 }),
  ruiter: A(stelt, { L: .46, D: .21, h: [.25, .205], been: .34 }), wulp: A(stelt, { L: .46, D: .225, h: [.245, .235], hl: .13, hr: .052, nr: .044, been: .29 }), snip: A(stelt, { L: .5, D: .27, hel: 7, h: [.245, .15], hl: .175, hr: .066, nr: .07, been: .13, staart: [.18, .055], pp: .05 }), kluut: A(stelt, { L: .44, D: .2, h: [.235, .235], hl: .13, hr: .054, nr: .044, been: .42 }), griel: A(stelt, { L: .46, D: .22, h: [.215, .22], hl: .15, hr: .072, nr: .055, been: .27, staart: [.28, .06] }),
  vorkst: A(stelt, { L: .46, D: .2, hel: 14, h: [.2, .155], hl: .16, hr: .07, nr: .066, been: .13, staart: [.3, .05], span: 2.4, koorde: .19, punt: .03, pp: .3 }),
  reiger, kwak: A(reiger, { L: .56, D: .27, hel: 30, h: [.255, .285], hl: .22, hr: .066, nr: .075, been: .24, s: 0, staart: [.15, .065] }), roerdomp: A(reiger, { L: .5, D: .24, hel: 26, h: [.24, .365], hl: .18, hr: .05, nr: .062, been: .24, s: .4 }), ooievaar: A(reiger, { L: .42, D: .22, hel: 24, h: [.24, .35], hl: .14, hr: .044, nr: .042, been: .5, s: 0, staart: [.13, .075], span: 2, sleep: 0, koorde: .34 }), kraan: A(reiger, { L: .42, D: .22, hel: 14, h: [.26, .53], hl: .115, hr: .037, nr: .031, been: .58, s: 0, staart: [.16, .09], sleep: 0 }), ibis: A(reiger, { L: .44, D: .215, hel: 20, h: [.24, .325], hl: .14, hr: .045, nr: .037, been: .38, s: .3, sleep: 0, staart: [.12, .06], span: 1.6 }),
  roof, valk: A(roof, { L: .5, D: .27, hel: 60, h: [.115, .33], hl: .16, hr: .082, nr: .098, staart: [.36, .066], span: 2.3, koorde: .235, punt: .05, pp: .33, vingers: 0 }), kiek: A(roof, { L: .46, D: .235, hel: 52, h: [.13, .295], hl: .14, hr: .066, nr: .073, been: .17, staart: [.42, .06], span: 2.4, koorde: .26, punt: .35, pp: .3 }), sperwer: A(roof, { L: .46, D: .23, hel: 64, h: [.09, .315], hl: .14, hr: .066, nr: .078, been: .17, staart: [.42, .06], span: 1.95, koorde: .3, punt: .6, pp: .1 }),
  arend: A(roof, { L: .52, D: .29, hel: 52, h: [.165, .32], hl: .175, hr: .065, nr: .084, staart: [.26, .1], span: 2.45, koorde: .44, punt: .55, pp: .2 }), gier: A(roof, { L: .54, D: .31, hel: 50, h: [.2, .33], hl: .13, hr: .048, nr: .052, staart: [.24, .1], span: 2.6, koorde: .46, punt: .6 }), wouw: A(roof, { L: .44, D: .235, hel: 54, h: [.13, .29], hl: .145, hr: .062, nr: .072, staart: [.42, .07], span: 2.65, koorde: .3, punt: .45, pp: .32 }),
  uil, ooruil: A(uil, { D: .345, hel: 78, hr: .15, hl: .19, nr: .155, h: [.035, .345], koorde: .29, span: 2.6 }),
  specht: A(zang, { L: .5, D: .235, hel: 82, h: [.0, .345], hl: .175, hr: .073, nr: .08, been: .04, staart: [.31, .045], span: 1.6, koorde: .3, punt: .45, pp: .06, stam: 1 }), draaihals: A(zang, { L: .48, D: .215, hel: 22, h: [.235, .14], hl: .165, hr: .066, nr: .07, been: .06, staart: [.36, .06] }),
};

const rad = Math.PI / 180;
const dof = h => { h = String(h).replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map((i, k) => Math.round(parseInt(h.slice(i, i + 2), 16) * .38 + [186, 182, 174][k] * .62).toString(16).padStart(2, '0')).join(''); }; // ondervleugel is bijna altijd vaal, ook bij een gele buik
function stations(a, st = 0) { // st 0 staand · 1 zwemmend · 2 vliegend
  let { L, D, h, hl, hr, nr, hel } = a, hx = h[0], hy = h[1]; if (st === 1) { hel = a.waterhel ?? Math.min(hel, 5); if (a.waterh) [hx, hy] = a.waterh; } const B = a.B, hb = a.hb;
  if (st === 2) { const nk = Math.max(0, Math.hypot(hx, hy) - L * .5); hx = L * .5 + (a.sleep ? .02 : a.uil ? hl * .1 : nk * .92); hy = .015; hel = 0; if (a.sleep) nr = Math.max(nr, D * .28); }
  const c = Math.cos(hel * rad), s = Math.sin(hel * rad), r = D / 2, p = (x, y) => [x * L * c - y * r * s, x * L * s + y * r * c], up = a.uil && st < 2;
  const wt = a.water && !a.broek ? 1 : 0, S5 = p(.27, .06 + wt * .1), S6 = p(-.05, -.04 + wt * .04), S7 = p(-.35, .17), S8 = p(-.6, .44); let N4;
  if (up) N4 = [hx * .8, (hy - hr * .72 + S5[1]) / 2 + .02]; else { const v = st === 2 ? 0 : a.s ?? .35; N4 = [S5[0] + (hx - hl * .34 - S5[0]) * .55 + v * (st === 2 ? 0 : .045), S5[1] + (hy - S5[1]) * (st === 2 ? .5 : a.nh ?? .5)]; }
  const af = Math.hypot(hx - S5[0], hy - S5[1]), nk = up || st === 2 && a.sleep ? nr : Math.max(nr, Math.min(1, Math.max(0, (.3 - af) / .13)) * (a.web || a.water ? hr * .42 + r * .6 : hr * .5 + r * .62)); // korte nek: kop loopt vloeiend over in de borst
  const q = (x, y, t, b, w) => [x, y, t, b, w];
  const kopst = up ? [q(hx + hr * .2, hy + hr * 1.0, .03, .03, .03), q(hx + hr * .16, hy + hr * .82, hr * .62, hr * .55, hr * .72 * hb), q(hx + hr * .08, hy + hr * .25, hr * .98, hr * .9, hr * hb), q(hx + hr * .03, hy - hr * .45, hr * .98, hr * .92, hr * .98 * hb)]
    : [a.sn ? q(hx + hl * .53, hy - hr * .15, a.sn, a.sn, a.sn * .86) : q(hx + hl * .5, hy - hr * .16, hr * .34, hr * .34, hr * .34), q(hx + hl * .3, hy - (a.sn ? hr * .03 : 0), hr * (a.sn ? .7 : .74), hr * .66, hr * .62 * hb), q(hx, hy + hr * .04, hr, hr * .9, hr * .93 * hb), q(hx - hl * (a.s < -1 && st < 2 ? .46 : .3), hy - hr * (a.s < -1 && st < 2 ? .22 : .06), hr * .93, hr * .9, hr * .95 * hb)];
  const uit = [...kopst, q(N4[0], N4[1], nk * (up || nk < nr * 1.02 ? 1 : Math.max(.74, nr / nk)), nk, nk * (up ? hb * .9 : .98)), q(S5[0], S5[1], r * (.88 - wt * .14), r * (1 - wt * .08), r * (.96 - wt * .05) * B), q(S6[0], S6[1], r * (.92 - wt * .1), r * (1.03 - wt * .04), r * B), q(S7[0], S7[1], r * .62, r * (.74 + wt * .1), r * (.7 + wt * .08) * B), q(S8[0], S8[1], r * .23, r * .36, r * .36)].map((k, i) => st === 2 && i > 4 ? [k[0], k[1], k[2] * (i > 7 ? .5 : .86), k[3] * (i > 7 ? .5 : .86), k[4] * [.84, .82, .72, .5][i - 5]] : k); if (st < 2) uit.zak = a.water ? .06 : a.broek ? .1 : .2; return uit;
}

// ───── kleine meetkundehulp ─────
class Geo {
  constructor() { this.p = []; this.u = []; this.i = []; this.s = []; this.v = []; }
  grid(nu, nv, f, flip = false, st = 9) { // rooster; f(a,b) → [x,y,z,u,v,(station)]
    const o = this.p.length / 3;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = f(i / nu, j / nv); this.p.push(q[0], q[1], q[2]); this.u.push(q[3], q[4]); this.s.push(q[5] ?? st); this.v.push(q[6] ?? 0, q[7] ?? 0, q[8] ?? 0); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = o + i * (nv + 1) + j, b = a + 1, c = a + nv + 1, d = c + 1; flip ? this.i.push(a, b, c, b, d, c) : this.i.push(a, c, b, b, c, d); }
  }
  tube(pts, uv, seg = 6, st = 9) { // pts: [x,y,z,r,(breedte)]
    this.grid(pts.length - 1, seg, (a, b) => {
      const k = Math.round(a * (pts.length - 1)), P = pts[k], Q = pts[Math.min(k + 1, pts.length - 1)], R = pts[Math.max(k - 1, 0)];
      const t = new THREE.Vector3(Q[0] - R[0], Q[1] - R[1], Q[2] - R[2]).normalize(), n1 = new THREE.Vector3(0, 0, 1); if (Math.abs(t.z) > .8) n1.set(1, 0, 0);
      const e1 = n1.clone().cross(t).normalize(), e2 = t.clone().cross(e1), h = b * Math.PI * 2, w = P[4] ?? 1;
      return [P[0] + (e1.x * Math.cos(h) + e2.x * Math.sin(h)) * P[3], P[1] + (e1.y * Math.cos(h) + e2.y * Math.sin(h)) * P[3], P[2] + (e1.z * Math.cos(h) + e2.z * Math.sin(h)) * P[3] * w, ...uv(a, b)];
    }, true, st);
  }
  build(P, morf) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('aV', new THREE.Float32BufferAttribute(this.v, 3)); g.setIndex(this.i); g.computeVertexNormals();
    // naden dichtstrijken: punten op dezelfde plek krijgen dezelfde normaal
    const n = g.attributes.normal, m = new Map(); for (let i = 0; i < n.count; i++) { if (this.s[i] >= 9) continue; const k = ((Math.round(this.p[i * 3] * 2e3) + 16384) * 32768 + Math.round(this.p[i * 3 + 1] * 2e3) + 16384) * 32768 + Math.round(this.p[i * 3 + 2] * 2e3) + 16384; (m.get(k) ?? m.set(k, []).get(k)).push(i); }
    for (const l of m.values()) if (l.length > 1) { let x = 0, y = 0, z = 0; for (const i of l) { x += n.getX(i); y += n.getY(i); z += n.getZ(i); } const d = Math.hypot(x, y, z) || 1; for (const i of l) n.setXYZ(i, x / d, y / d, z / d); }
    if (morf) { // kop draaien (links, rechts) en bukken
      const N4 = P[4], W = s => s >= 9 ? 0 : 1 - Math.min(1, Math.max(0, (s - 2.9) / 1.9)) ** 1.5, base = P[5], mk = f => { const o = new Float32Array(this.p.length); for (let i = 0; i < this.s.length; i++) { const w = this.s[i] < 0 ? 1 : W(this.s[i]), x = this.p[i * 3], y = this.p[i * 3 + 1], z = this.p[i * 3 + 2], q = f(x, y, z, w, this.s[i]); o[i * 3] = q[0] - x; o[i * 3 + 1] = q[1] - y; o[i * 3 + 2] = q[2] - z; } return new THREE.Float32BufferAttribute(o, 3); };
      const px = (P[2][0] + P[3][0]) / 2 - .01, dr = t => mk((x, y, z, w) => { const c = Math.cos(t * w), s = Math.sin(t * w); return [px + (x - px) * c + z * s, y, -(x - px) * s + z * c]; });
      const buk = mk((x, y, z, w, s) => { const ww = s < 0 ? 1 : s >= 9 ? 0 : 1 - Math.min(1, Math.max(0, (s - 3) / 2.6)), t = -morf * ww, c = Math.cos(t), k = Math.sin(t), X = x - base[0] + .02, Y = y - base[1]; return [base[0] - .02 + X * c - Y * k, base[1] + X * k + Y * c, z]; });
      g.morphTargetsRelative = true; const steek = mk((x, y, z, w) => [x + .05 * w, y - .004 * w, z]); g.morphAttributes.position = [dr(1.05), dr(-1.05), buk, steek];
    }
    return g;
  }
}
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
function op(P, s) { s = Math.max(0, Math.min(P.length - 1.0001, s)); const i = Math.floor(s), t = s - i, g = k => P[Math.max(0, Math.min(P.length - 1, k))]; return [0, 1, 2, 3, 4].map(k => cr(g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k], t)); }
const FC = new WeakMap(); function frame(P, s) { let c = FC.get(P); if (!c) FC.set(P, c = new Map()); let f = c.get(s); if (!f) c.set(s, f = frame0(P, s)); return f; } // zelfde station komt tientallen keren terug
function frame0(P, s) { const q = op(P, s), a = op(P, s - .15), b = op(P, s + .15); let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; return { x: q[0], y: q[1], t: Math.max(q[2], .004), b: Math.max(q[3], .004), w: Math.max(q[4], .004), tx, ty, nx: ty, ny: -tx, r: Math.max((q[2] + q[3]) / 2, .004) }; }
// punt op het lijf: station s, hoogte v (0 onder, 1 boven), kant ±1, f = afstand tot de huid
function huid(P, s, v, side, f = 1) { const F = frame(P, s), h = v * Math.PI, c = -Math.cos(h), k = c * (c > 0 ? F.t : F.b) * f, z = Math.sin(h) ** .92 * F.w * f * side; return [F.x + F.nx * k, F.y + F.ny * k, z]; }

// ───── textuur ─────
const TW = 1024, TH = 512, hex = c => '#' + c;
const REG = { lijf: [0, 0, 640, 320, 8], vleugel: [640, 0, 384, 192, 1], boven: [640, 192, 384, 160, 1], onder: [640, 352, 384, 160, 1], staart: [0, 320, 256, 128, 1] };
const uvR = (n, u, v) => { const [x, y, w, h] = REG[n]; return [(x + 1 + Math.min(1, Math.max(0, u)) * (w - 2)) / TW, 1 - (y + 5 + (1 - Math.min(1, Math.max(0, v))) * (h - 10)) / TH]; };
const VAK = { snavel: [256, 320, 128, 64], oog: [384, 320, 64, 64], poot: [448, 320, 64, 32], teen: [576, 320, 32, 32], kuif: [448, 352, 64, 32], knob: [512, 320, 32, 32], kuif2: [512, 352, 32, 32], tak: [544, 320, 32, 32], klauw: [576, 352, 32, 32] };
const uvV = (n, u = .5, v = .5) => { const [x, y, w, h] = VAK[n]; return [(x + 2 + u * (w - 4)) / TW, 1 - (y + 2 + (1 - v) * (h - 4)) / TH]; };
function rng(seed) { let a = 0; for (const c of seed) a = (a * 31 + c.charCodeAt(0)) | 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Tekentaaltje voor kenmerken: r vlak · e ovaal · l lijn · s lengtestrepen · b dwarsbanden · d stippen · v V-vlekken (allemaal in station × hoogte)
//   f s0 s1 v0 v1 kleur [sterkte]   lichte of donkere veerranden   ·   c s0 s1 v0 v1 kleur [breedte]   donkere veercentra
function paint(ctx, reg, marks, R, na = 0) { // na 1: stippen en V's overslaan · na 2: alleen die, bovenop de veren
  if (!marks) return; const [X, Y, W, H, U] = REG[reg]; ctx.save(); ctx.beginPath(); ctx.rect(X, Y, W, H); ctx.clip();
  const x = s => X + s / U * W, y = v => Y + (1 - v) * H, sc = W / 512;
  for (const m of marks.split(';')) {
    const t = m.trim().split(/\s+/); if (t.length < 3 || t[0] === 'f' || t[0] === 'c') continue; const stip = t[0] === 'd' || t[0] === 'v' || t[0] === 's'; if (na === 1 && stip || na === 2 && !stip) continue; if (na === 2) ctx.globalAlpha = .82; const n = t.slice(1).map(Number);
    if (t[0] === 'e') { ctx.fillStyle = hex(t[5]); ctx.beginPath(); ctx.ellipse(x(n[0]), y(n[1]), n[2] / U * W, n[3] * H, 0, 0, 7); ctx.fill(); continue; }
    if (t[0] === 'w') { const [a, b, d] = n, N = 90; ctx.strokeStyle = hex(t[4]); ctx.lineCap = 'round'; for (let i = 0; i < N; i++) { const f = i / (N - 1), s = a + (b - a) * f, taps = Math.min(1, .5 + f * 2.2) * Math.min(1, (1 - f) * 2.6 + .12), v = .662 + .034 * Math.sin(Math.min(1, f * 1.25) * Math.PI * .72) + d * .3, hh = d * H * taps; ctx.globalAlpha = .5 + R() * .32; ctx.lineWidth = Math.max(1, 1.5 * sc); const yy = y(v) + (R() - .5) * hh; ctx.beginPath(); ctx.moveTo(x(s), yy); ctx.lineTo(x(s) + (5 + R() * 6) * sc, yy + (R() - .5) * 2 * sc); ctx.stroke(); ctx.globalAlpha = .5; ctx.beginPath(); ctx.moveTo(x(s), y(v)); ctx.lineTo(x(s) + 7 * sc, y(v)); ctx.lineWidth = Math.max(1, hh * .75); ctx.stroke(); } ctx.globalAlpha = 1; continue; }
    if (t[0] === 'l') { ctx.strokeStyle = hex(t[6]); ctx.lineWidth = n[4] * H; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x(n[0]), y(n[1])); ctx.lineTo(x(n[2]), y(n[3])); ctx.stroke(); continue; }
    const c = hex(t[5]), k = n[5] || 10, x0 = x(n[0]), x1 = x(n[1]), y0 = y(n[3]), y1 = y(n[2]), w = x1 - x0, h = y1 - y0; ctx.fillStyle = c; ctx.strokeStyle = c;
    if (t[0] === 'r') { ctx.beginPath(); const e = Math.min(7 * sc, w * .08), st = 18; for (let i = 0; i <= st; i++) ctx.lineTo(x0 + w * i / st, y0 + (y0 <= Y + 1 ? 0 : (R() - .5) * 6 * sc)); for (let i = 0; i <= st; i++) ctx.lineTo(x1 + (n[1] >= U ? 0 : (R() - .5) * e), y0 + h * i / st); for (let i = st; i >= 0; i--) ctx.lineTo(x0 + w * i / st, y1 + (y1 >= Y + H - 1 ? 0 : (R() - .5) * 6 * sc)); for (let i = st; i >= 0; i--) ctx.lineTo(x0 + (n[0] <= 0 ? 0 : (R() - .5) * e), y0 + h * i / st); ctx.fill(); }
    else if (t[0] === 's') { for (let i = 0; i < k * 2.4; i++) { const L = w * (.1 + R() * .13), a = x0 + R() * (w - L), b = y0 + h * ((i % k + .5) / k), d = (1.5 + R() * 1.9) * sc; ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(a + L * .7, b - d, a + L, b); ctx.quadraticCurveTo(a + L * .7, b + d, a, b); ctx.fill(); } } // druppelstreepjes
    else if (t[0] === 'b') { for (let i = 0; i < k; i++) { const a = x0 + w * (i + .5) / k, d = Math.max(1.3, w / k * .4) * .5, q = 3 * sc; ctx.beginPath(); for (let j = 0; j <= 10; j++) ctx.lineTo(a - d + Math.sin(j * 2.1 + i) * q * .35 + q * Math.sin(j / 10 * Math.PI), y0 + h * j / 10); for (let j = 10; j >= 0; j--) ctx.lineTo(a + d + Math.sin(j * 1.7 + i) * q * .35 + q * Math.sin(j / 10 * Math.PI), y0 + h * j / 10); ctx.fill(); } }
    else if (t[0] === 'd') { for (let i = 0; i < k; i++) { const s = (1.6 + R() * 2) * sc, a = x0 + R() * w, b = y0 + R() * h; ctx.beginPath(); ctx.moveTo(a - s * 1.7, b); ctx.quadraticCurveTo(a + s * .3, b - s * 1.25, a + s * 1.2, b - s * .35); ctx.lineTo(a + s * 1.5, b); ctx.lineTo(a + s * 1.2, b + s * .35); ctx.quadraticCurveTo(a + s * .3, b + s * 1.25, a - s * 1.7, b); ctx.fill(); } }
    else if (t[0] === 'v') { ctx.lineWidth = 1.7 * sc; for (let i = 0; i < k; i++) { const a = x0 + R() * w, b = y0 + R() * h, s = (2.5 + R() * 2.5) * sc; ctx.beginPath(); ctx.moveTo(a - s, b - s); ctx.lineTo(a, b); ctx.lineTo(a - s, b + s); ctx.stroke(); } }
  }
  ctx.restore();
}
// Veren: per beeldpunt vooraf uitgerekend bij welke veer het hoort. Geeft [midden-offset, plek op de veer 0…255, zijwaarts 0…255] per punt.
const LUT = new Map();
function veerBij(reg, fijn, W, H) {
  const schub = (px, py, w, h, lang, dirx) => { // schubben die naar de staart (of achterrand) wijzen
    let U = dirx ? px / w : py / w, V = dirx ? py / h : px / h, i = Math.floor(U), fu = U - i, v = V + (i & 1) * .5, j = Math.floor(v), fv = v - j - .5, v2 = V + ((i - 1) & 1) * .5, j2 = Math.floor(v2), fv2 = v2 - j2 - .5, k = lang; const rand = k * Math.sqrt(Math.max(0, 1 - 4 * fv2 * fv2));
    if (fu < rand) { const t = (1 + fu) / (1 + rand); return [(i - 1 + .75) * w, (j2 + .5 - ((i - 1) & 1) * .5) * h, t, fv2, hsh(i - 1, j2)]; } const t = fu / (1 + k * .8), sch = Math.max(0, 1 - (fu - rand) * 5); return [(i + .75) * w, (j + .5 - (i & 1) * .5) * h, t * .8 - sch * .3, fv, hsh(i, j)];
  };
  return (px, py) => {
    let r, pen = 0, br = H * .11; const u = px / W, v = 1 - py / H;
    if (reg === 'lijf') { const s = u * 8, g = s < 3.2 ? .42 : s < 4.6 ? .42 + (s - 3.2) / 1.4 * .5 : .92; br = 15 * g * fijn * (s < 4.6 ? 1.25 : 1); r = schub(px, py, 17 * g * fijn, 15 * g * fijn * (s < 4.6 ? 1.25 : 1), .75, 1); }
    else if (reg === 'vleugel') {
      if (u < .24) { br = 13 * fijn; r = schub(px, py, 13 * fijn, 13 * fijn, .75, 1); } else if (u < .5) br = H / 11, r = schub(px - W * .24, py, W * .13, H / 11, .5, 1).map((q, i) => i === 0 ? q + W * .24 : q);
      else { pen = 1; br = H / 9; const n = 9, V = v * n + (u - .5) * 1.4, j = Math.floor(V), f = V - j; r = [px, py, f < .1 ? 1 : .35 + .35 * (1 - f), f - .5, hsh(j, 3)]; if (f > .93) r[2] = 0; }
    } else if (reg === 'boven' || reg === 'onder') {
      if (v > .8) r = schub(px, py, H * .067, H * .11, .7, 0); else if (v > .56) br = W / 24, r = schub(px, py - H * .2, H * .12, W / 24, .4, 0).map((q, i) => i === 1 ? q : q); else { pen = 1; br = W / 21; const n = 21, V = u * n + (.56 - v) * (u > .5 ? 1.5 : .8), j = Math.floor(V), f = V - j; r = [px, py, f > .9 ? 1 : .35 + .3 * f, f - .5, hsh(j, 5)]; if (f < .07) r[2] = 0; }
      if (v <= .8 && v > .56 || v > .8) { const a = r[0], b = r[1]; r[0] = v > .56 ? b : a; r[1] = v > .56 ? a + (v > .8 ? 0 : H * .2) : b; }
    } else { pen = 1; br = H / 6; const n = 6, V = v * n, j = Math.floor(V), f = V - j; r = [px, py, f < .09 ? 1 : .4 + .25 * (1 - f), f - .5, hsh(j, 7)]; if (f > .93) r[2] = 0; }
    r[5] = pen; r[6] = br; return r;
  };
}
function veren(reg, fijn) {
  const key = reg + fijn; if (LUT.has(key)) return LUT.get(key); const [, , W, H] = REG[reg], mid = new Int32Array(W * H), T = new Uint8Array(W * H), Z = new Uint8Array(W * H), G = new Uint8Array(W * H), bij = veerBij(reg, fijn, W, H);
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const r = bij(px, py), o = py * W + px, mx = Math.min(W - 1, Math.max(0, r[0] | 0)), my = Math.min(H - 1, Math.max(0, r[1] | 0)); mid[o] = my * W + mx; T[o] = Math.min(255, Math.max(0, r[2] * 230 + 12)); Z[o] = Math.min(255, Math.abs(r[3]) * 510); G[o] = r[4] * 255;
  }
  // rafel: elk beeldpunt leest zijn kleur een stukje verschoven, langs de baarden van de veer. Zo lopen kleurvlakken rommelig in elkaar over
  const bron = new Int32Array(W * H), toon = new Float32Array(W * H), lijf = reg === 'lijf'; for (let py = 0, o = 0; py < H; py++) for (let px = 0; px < W; px++, o++) {
    const kop = lijf ? .45 + .55 * Math.min(1, Math.max(0, (px / W * 8 - 2.6) / 1.6)) : .35, dx = ((vr(px / 26, py * .8) - .5) * 20 + (vr(px / 9 + 40, py / 2.2) - .5) * 9) * kop, dy = ((vr(px / 8, py / 7 + 90) - .5) * 9 + (vr(px / 3 + 7, py / 9) - .5) * 3) * kop, qx = Math.min(W - 1, Math.max(0, px + dx | 0)), qy = Math.min(H - 1, Math.max(0, py + dy | 0)); bron[o] = qy * W + qx;
    toon[o] = (vr(px / 70, py / 60) - .5) * .16 + (vr(px / 19 + 9, py / 10) - .5) * .12 + (vr(px / 13, py * .9) - .5) * .16 + (hsh(px >> 1, py) - .5) * .07; }
  const L = { mid, T, Z, G, bron, toon }; LUT.set(key, L); return L;
}
const vr = (x, y) => { const i = Math.floor(x), j = Math.floor(y), s = q => q * q * (3 - 2 * q), a = s(x - i), b = s(y - j), h = (p, q) => hsh(p, q); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
const hsh = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function bevederen(ctx, reg, marks, fijn, kracht = 1) {
  const [X, Y, W, H, U] = REG[reg], im = ctx.getImageData(X, Y, W, H), d = im.data, b = new Uint8ClampedArray(d), { mid, T, Z, G, bron, toon } = veren(reg, fijn), M = [];
  for (const m of (marks ?? '').split(';')) { const t = m.trim().split(/\s+/); if (t[0] !== 'f' && t[0] !== 'c') continue; const n = t.slice(1).map(Number), c = parseInt(t[5], 16); M.push({ f: t[0] === 'f', x0: n[0] / U * W, x1: n[1] / U * W, y0: (1 - n[3]) * H, y1: (1 - n[2]) * H, r: c >> 16, g: c >> 8 & 255, b: c & 255, k: n[5] || (t[0] === 'f' ? .8 : .5) }); }
  const smal = reg !== 'lijf', vl = reg === 'vleugel' || reg === 'boven';
  for (let o = 0, py = 0; py < H; py++) for (let px = 0; px < W; px++, o++) {
    const i = o * 4, s0 = bron[o] * 4, q = mid[o] * 4, t = T[o] / 255, z = Z[o] / 255; let mix = smal ? .55 : .3; const df = Math.abs(b[q] - b[s0]) + Math.abs(b[q + 1] - b[s0 + 1]) + Math.abs(b[q + 2] - b[s0 + 2]); if (df > 90) mix *= .4;
    let r = b[s0] + (b[q] - b[s0]) * mix, g = b[s0 + 1] + (b[q + 1] - b[s0 + 1]) * mix, l = b[s0 + 2] + (b[q + 2] - b[s0 + 2]) * mix;
    for (const m of M) if (px >= m.x0 && px <= m.x1 && py >= m.y0 && py <= m.y1) { if (m.f) { const a = (smal ? Math.min(1, Math.max(0, (t - .86) * 9)) * (1 - z * .5) * .8 : Math.min(1, Math.max(0, (t - .84) * 9))) * m.k; r += (m.r - r) * a; g += (m.g - g) * a; l += (m.b - l) * a; } else { const a = z < m.k && t < .9 ? .85 * Math.min(1, (m.k - z) * 6) : 0; r += (m.r - r) * a; g += (m.g - g) * a; l += (m.b - l) * a; } }
    const lum = (r * .3 + g * .55 + l * .15), wit = lum / 255, s = 1 + toon[o] * (smal ? .7 : 1) + ((t - .5) * .16 - (t < .1 ? .1 : 0) + (G[o] / 255 - .5) * .1) * kracht * (1 - wit * .35) + (vl ? (t > .9 ? .16 : 0) * (reg === 'boven' ? 1 : .3) - (t < .12 ? .26 : 0) * (reg === 'boven' ? 1 : .25) - (z < .08 ? .08 : 0) : 0), plus = lum < 62 ? (1 - lum / 62) * (16 + (t - .3) * 24 * kracht + toon[o] * 60) : 0, sat = .8; // echte veren zijn doffer dan verf
    r = lum + (r - lum) * sat; g = lum + (g - lum) * sat; l = lum + (l - lum) * sat; const top = 1 - Math.max(0, wit - .72) * .28; d[i] = (r * s + plus * 1.02) * top; d[i + 1] = (g * s + plus) * top; d[i + 2] = (l * s + plus * 1.02) * top;
  }
  ctx.putImageData(im, X, Y);
}
// Vleugelstrepen bestaan in het echt uit lichte veertoppen: teken ze als rijtje afgeronde toppen, na het bevederen
const isBand = (reg, q) => { const t = q.trim().split(/\s+/); if (t[0] !== 'l') return false; const n = t.slice(1, 6).map(Number); return reg === 'vleugel' ? Math.abs(n[2] - n[0]) < .13 && Math.abs(n[3] - n[1]) > .3 && n[4] < .12 : Math.abs(n[3] - n[1]) < .06 && n[2] - n[0] > .3 && n[4] < .12; };
const zonder = (reg, m) => (m ?? '').split(';').filter(q => !isBand(reg, q)).join(';');
// Koptekening zoals bij echte vogels: de wenkbrauwstreep ligt vlak boven het oog, is smal, loopt taps toe en stopt achter de oorstreek
const meng = (a, b, k) => { [a, b] = [a, b].map(h => { h = String(h); return h.length === 3 ? [...h].map(c => c + c).join('') : h; }); return [0, 2, 4].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join(''); };
const lichtheid = h => { h = meng(h, h, 0); return (parseInt(h.slice(0, 2), 16) * .3 + parseInt(h.slice(2, 4), 16) * .59 + parseInt(h.slice(4, 6), 16) * .11) / 255; };
function gezicht(m) {
  return m.split(';').map(q => { const t = q.trim().split(/\s+/), n = t.slice(1).map(Number);
    if (t[0] === 'e' && Math.abs(n[0] - 1.42) < .06 && Math.abs(n[1] - .62) < .03 && n[2] < .4 && n[3] < .15) return `e 1.42 .617 ${n[2] * .66} ${n[3] * .72} ${t[5]}`; // oogring
    if (t[0] !== 'l') return q; const h = (n[1] + n[3]) / 2, w = n[4], vlak = Math.abs(n[3] - n[1]) < .09;
    if (vlak && n[0] < 1.55 && n[2] > 2.2 && n[2] < 4.2 && h > .665 && h < .8 && w < .16 && lichtheid(t[6]) > .5) return `w ${Math.max(.35, n[0])} ${Math.min(n[2], 2.45 + w * 5)} ${(.016 + w * .3).toFixed(3)} ${t[6]}`;
    if (vlak && n[0] < .5 && n[2] > 2.5 && n[2] < 3.3 && h > .56 && h < .65 && w < .1) return `l ${n[0]} ${n[1]} 2.5 ${n[3]} ${(w * .8).toFixed(3)} ${t[6]}`; return q; }).join(';');
}
function toppen(x, reg, m) {
  const [X, Y, W, H] = REG[reg]; x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip();
  for (const q of (m ?? '').split(';')) if (isBand(reg, q)) { const t = q.trim().split(/\s+/), [a, b, c, d, w] = t.slice(1, 6).map(Number), x0 = X + a * W, y0 = Y + (1 - b) * H, x1 = X + c * W, y1 = Y + (1 - d) * H, l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(4, Math.round(l / 15)), st = reg === 'vleugel', br = w * H * .5; for (let i = 0; i < n; i++) { const f = (i + .5) / n, w1 = hsh(i, n) - .5, w2 = hsh(n, i + 5) - .5, px = x0 + (x1 - x0) * f + (st ? w1 * br * .9 : 0), py = y0 + (y1 - y0) * f + (st ? 0 : w1 * br * .9), e = l / n * (.56 + w2 * .16), b2 = br * (.92 + w2 * .3); x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); st ? x.ellipse(px + 1.6, py, b2, e, 0, 0, 7) : x.ellipse(px, py + 1.6, e, b2, 0, 0, 7); x.fill(); x.strokeStyle = hex(t[6]); x.lineCap = 'round'; for (let k = 0; k < 13; k++) { const q = (k / 12 - .5) * 2, h = Math.sqrt(1 - q * q * .8) * b2 * (.75 + hsh(k, i) * .5); x.globalAlpha = .6 + hsh(i, k) * .35; x.lineWidth = Math.max(1, e / 5); x.beginPath(); if (st) { x.moveTo(px - h * .8, py + q * e); x.lineTo(px + h, py + q * e); } else { x.moveTo(px + q * e, py - h * .8); x.lineTo(px + q * e, py + h); } x.stroke(); } x.globalAlpha = 1; } }
  x.restore();
}
let RG; function rug(x) { // mantel en schouderveren vallen over de vleugelbocht
  const [X, Y, W, H] = REG.vleugel, [r, g, b] = [0, 2, 4].map(i => parseInt(kleurBij(x, 5.2, .93).slice(i, i + 2), 16)), im = x.getImageData(X, Y, W, H), d = im.data; RG ??= Float32Array.from({ length: W * H }, (_, i) => (vr(i % W / 11, (i / W | 0) / 5) - .5) * .12); for (let py = 0; py < H; py++) for (let px = 0, i = py * W * 4; px < W * .72; px++, i += 4) { const u = px / W / .72, v = 1 - py / H, e = .9 - .42 * Math.sin(Math.min(1, u * 1.3 + .14) * Math.PI) ** .8 + RG[i >> 2], a = Math.min(1, Math.max(0, (v - e) * 9)); if (a && u < 1) { d[i] += (r - d[i]) * a; d[i + 1] += (g - d[i + 1]) * a; d[i + 2] += (b - d[i + 2]) * a; } } x.putImageData(im, X, Y);
}
const vlekje = (x, cx, cy, rx, ry, a) => { x.save(); x.translate(cx, cy); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(24,16,8,${a})`); g.addColorStop(1, 'rgba(24,16,8,0)'); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); };
function atlas(sp, L, ar) {
  const R = rng(sp.id), c = document.createElement('canvas'); c.width = TW; c.height = TH; const x = c.getContext('2d', { willReadFrequently: true });
  const fill = (r, col) => { x.fillStyle = hex(col); x.fillRect(r[0], r[1], r[2], r[3]); }, fijn = sp.cm < 17 ? 1.25 : sp.cm < 30 ? 1.05 : sp.cm < 60 ? .85 : .7, [, , LW, LH] = REG.lijf;
  const vb = L.vb ?? .45, zacht = 22; let m = ar.uil ? L.m ?? '' : gezicht(L.m ?? ''); if (ar.uil) m = m.replace(/r 0 1\.\d+ 0 1 (\w+)/, `e 1.95 0 1.12 .43 ${L.rand ?? '4a3018'};e 1.95 0 1.02 .39 $1;b 1.1 2.85 .02 .33 ${L.rand ?? '7a6a58'} 9`.replace(/;b.*/, L.kring ? `$&` : ''));
  fill(REG.lijf, L.b); paint(x, 'lijf', `r 0 8 0 ${vb} ${L.u}`, R); const g = x.createLinearGradient(0, LH * (1 - vb) - zacht, 0, LH * (1 - vb) + zacht); g.addColorStop(0, hex(L.b)); g.addColorStop(1, hex(L.u)); x.fillStyle = g; x.fillRect(0, LH * (1 - vb) - zacht, LW, zacht * 2);
  paint(x, 'lijf', m, R, 1); if (!ar.uil && !ar.water) { vlekje(x, LW * .115, LH * .43, LW * .055, LH * .06, .34); vlekje(x, LW * .285, LH * .56, LW * .06, LH * .05, .16); vlekje(x, LW * .29, LH * .43, LW * .085, LH * .16, .07); } vlekje(x, LW * .75, LH * .98, LW * .3, LH * .28, .13); // teugel, oorstreek, schaduw onder de buik
  bevederen(x, 'lijf', m, fijn, (L.glad ?? 1) * .5); paint(x, 'lijf', m, R, 2);
  if (L.gl) { x.globalCompositeOperation = 'screen'; const q = x.createLinearGradient(0, 0, 0, LH); q.addColorStop(0, hex(L.gl) + '66'); q.addColorStop(.35, hex(L.gl) + '22'); q.addColorStop(1, hex(L.gl) + '00'); x.fillStyle = q; x.fillRect(0, 0, LW * (L.gls ?? 1), LH); x.globalCompositeOperation = 'source-over'; } // metaalglans
  fill(REG.vleugel, L.w ?? L.b); paint(x, 'vleugel', L.wp === 0 ? '' : `r .62 1 0 .34 ${L.hp ?? donker(L.w ?? L.b)}`, R); paint(x, 'vleugel', zonder('vleugel', L.wm), R); if (!L.geenrug) rug(x); bevederen(x, 'vleugel', L.wm, fijn, sp.cm < 22 ? .9 : 1.25); toppen(x, 'vleugel', L.wm);
  const spg = !L.fm && (L.wm ?? '').match(/r \.42 \.6 \.1 \.3 (\w+)/), band = !L.fm && !spg && (L.wm ?? '').match(/l \.(?:2\d*|3|12|15) [^;]* (\w{3,6})(?:;|$)/); const fm = spg ? `r .08 .5 .05 .4 ${spg[1]};l .08 .43 .5 .43 .045 f4f2ee;l .08 .025 .5 .025 .05 f4f2ee` : band && !ar.vingers ? `l .06 .66 .62 .62 .07 ${band[1]}` : L.fm; const [fb, fo, fp] = (L.fly ?? `${L.w ?? L.b} ${dof(L.u)} 3a3632`).split(' ');
  fill(REG.boven, fb); paint(x, 'boven', `r .66 1 0 1 ${fp}`, R); paint(x, 'boven', spg ? fm : zonder('boven', fm), R); bevederen(x, 'boven', fm, 1, 1.5); if (!spg) toppen(x, 'boven', fm); fill(REG.onder, fo); paint(x, 'onder', `r .86 1 0 1 ${fp};r .5 1 0 .16 ${fp}`, R); paint(x, 'onder', L.fu, R); bevederen(x, 'onder', L.fu, 1, 1.2);
  fill(REG.staart, L.t ?? L.b); paint(x, 'staart', L.tm, R); if (L.tt) paint(x, 'staart', `r .7 1 0 1 ${L.tt}`, R); if (L.to) paint(x, 'staart', `r .1 1 0 .2 ${L.to}`, R); if (L.tb) paint(x, 'staart', `r 0 .5 0 .8 ${L.tb}`, R); bevederen(x, 'staart', '', 1, 1.6);
  // snavel: kleurverloop, mondspleet, neusgat, glimlicht
  const [s1, s2] = (L.bill?.[2] ?? '333').split('/'), sn = VAK.snavel, gg = x.createLinearGradient(sn[0], 0, sn[0] + sn[2], 0), [bx, by, bw, bh] = sn; gg.addColorStop(0, hex(s1)); gg.addColorStop(.5, hex(s1)); gg.addColorStop(.68, hex(s2 ?? s1)); gg.addColorStop(1, hex(s2 ?? s1)); if (ar.broek && !ar.uil) { x.fillStyle = hex(s2 ?? '2a2c30'); x.fillRect(...sn); x.fillStyle = hex(L.was ?? 'ecc42c'); x.fillRect(sn[0], sn[1], sn[2] * .36, sn[3]); } else { x.fillStyle = gg; x.fillRect(...sn); }
  if (L.onders) { x.fillStyle = hex(L.onders); x.fillRect(bx, by + bh * .56, bw * .75, bh * .44); } x.save(); x.beginPath(); x.rect(...sn); x.clip(); if (L.bm) for (const q of L.bm.split(';')) { const [a, b, r1, r2, k] = q.split(' '); x.fillStyle = hex(k); x.beginPath(); x.ellipse(bx + a * bw, by + (1 - b) * bh, r1 * bw, r2 * bh, 0, 0, 7); x.fill(); } x.restore();
  const gv = x.createLinearGradient(0, by, 0, by + bh); gv.addColorStop(0, 'rgba(255,255,255,.22)'); gv.addColorStop(.3, 'rgba(255,255,255,0)'); gv.addColorStop(.75, 'rgba(0,0,0,0)'); gv.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = gv; x.fillRect(...sn); x.fillStyle = 'rgba(0,0,0,.62)'; x.fillRect(bx, by + bh * .55, bw * .93, 2.2); x.beginPath(); x.ellipse(bx + bw * .2, by + bh * .36, 7, 2.6, 0, 0, 7); x.fill();
  // oog: ooglid, iris, pupil, glimlicht
  const [ox, oy, ow] = VAK.oog, mx = ox + ow / 2, my = oy + ow / 2, cir = (r, k, a = 0, b = 0) => { x.fillStyle = k; x.beginPath(); x.arc(mx + a, my + b, r, 0, 7); x.fill(); }, iris = L.eye ?? (L.oogring ? null : null); fill(VAK.oog, L.oogring ?? donker(kleurBij(x, ar.uil ? 1.9 : 1.5, ar.uil ? .2 : .6), .55)); cir(26, L.oogring ? hex(L.oogring) : '#14100d'); cir(23, '#0c0a09'); cir(21.5, iris ? hex(iris) : '#2a1a10'); if (iris) { const q = x.createRadialGradient(mx, my, 8, mx, my, 22); q.addColorStop(0, 'rgba(0,0,0,.28)'); q.addColorStop(.6, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.4)'); x.fillStyle = q; x.beginPath(); x.arc(mx, my, 21.5, 0, 7); x.fill(); } cir(iris ? (ar.uil ? 11.5 : 11) : 15, '#050404'); cir(6.2, 'rgba(255,255,255,1)', 7, -9); cir(2.2, 'rgba(255,255,255,.4)', -7, 9);
  fill(VAK.poot, L.leg?.[1] ?? '6a5a4c'); fill(VAK.teen, L.teen ?? L.leg?.[1] ?? '6a5a4c'); const [px, py, pw, ph] = VAK.poot; x.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < pw; i += 5) x.fillRect(px + i, py, 1.4, ph); fill(VAK.kuif, L.k?.[2] ?? L.b); x.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 32; i += 6) x.fillRect(VAK.kuif[0], VAK.kuif[1] + i, 64, 1.5); fill(VAK.kuif2, L.k?.[3] ?? '141210'); fill(VAK.tak, '5a4634'); fill(VAK.klauw, L.klauw ?? (ar.broek || ar.uil ? '16130f' : donker(L.teen ?? L.leg?.[1] ?? '6a5a4c', .45))); fill(VAK.knob, L.knob ?? '111');
  return c;
}
const kleurBij = (x, s, v) => { const d = x.getImageData(REG.lijf[0] + s / 8 * REG.lijf[2] | 0, REG.lijf[1] + (1 - v) * REG.lijf[3] | 0, 1, 1).data; return [d[0], d[1], d[2]].map(q => q.toString(16).padStart(2, '0')).join(''); };
function donker(h, f = .72) { if (h.length === 3) h = [...h].map(q => q + q).join(''); return [0, 2, 4].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join(''); }

// ───── onderdelen ─────
// Keel en kin: gladgestreken, anders vouwt het lijf zich dubbel waar de nek buigt
function skin(P, s, v, side, f = 1) {
  const q = huid(P, s, v, side, f); if (v > .56 || s < .5 || s > 5.4) return q; const g = zw(.56, .3, v) * zw(.5, 1.5, s) * (1 - zw(4.3, 5.4, s)); if (g < .02) return q; let x = 0, y = 0, z = 0, n = 0; for (let i = -2; i <= 2; i++) { const w = 3 - Math.abs(i), a = huid(P, Math.max(0, s + i * .56), v, side, f); x += a[0] * w; y += a[1] * w; z += a[2] * w; n += w; } q[0] += (x / n - q[0]) * g; q[1] += (y / n - q[1]) * g; q[2] += (z / n - q[2]) * g * .5; return q;
}
function body(G, P) {
  const M = 36, N = 72;
  G.grid(N, M, (a, b) => { const s = a * 8, v = b <= .5 ? b * 2 : 2 - b * 2, side = b <= .5 ? 1 : -1; return [...skin(P, s, v, side), ...uvR('lijf', a, v), s]; }, true);
  const F = frame(P, 0), E = frame(P, 7.99); // kapjes voor en achter
  G.grid(1, M, (a, b) => { const v = b <= .5 ? b * 2 : 2 - b * 2, q = skin(P, 0, v, b <= .5 ? 1 : -1); return a === 0 ? [F.x - F.tx * F.r * .3, F.y - F.ty * F.r * .3, 0, ...uvR('lijf', 0, v), 0] : [...q, ...uvR('lijf', .015, v), 0]; }, true);
  G.grid(1, M, (a, b) => { const v = b <= .5 ? b * 2 : 2 - b * 2, q = skin(P, 8, v, b <= .5 ? 1 : -1); return a === 1 ? [E.x + E.tx * E.r * .5, E.y + E.ty * E.r * .5, 0, ...uvR('lijf', 1, v), 8] : [...q, ...uvR('lijf', .985, v), 8]; }, true);
}
function staartas(P, L) { const F = frame(P, 7.9), m = L.sth ?? .55, tx = F.tx * m + (P[7][0] - P[5][0]) * (1 - m) * 2.2, ty = F.ty * m + (P[7][1] - P[5][1]) * (1 - m) * 2.2 - (P.zak ?? 0) * Math.hypot(tx, F.ty * m), l = Math.hypot(tx, ty); return [tx / l, ty / l]; }
// Eén losse veer op een vlak: V(a, b, dikte) geeft het punt; van a0 naar a1, midden b0 → b1, halve breedte w; spits 0 (rond) … 1 (puntig). aV: dwars, langs, sterkte van rand en schacht
function veer(G, V, a0, a1, b0, b1, w, hoog, spits, flip, st = 1, n = 7) {
  G.grid(n, 4, (t, q) => { const k = q * 2 - 1, u = 1 - (1 - t) ** 1.35, top = spits > .5 ? Math.max(0, 1 - u ** 2.6) ** .75 : Math.sqrt(Math.max(0, 1 - Math.max(0, (u - .68) / .32) ** 2)), br = w * Math.min(1, .5 + u * 1.6) * top; const p = V(a0 + (a1 - a0) * u - Math.abs(k) * 0, b0 + (b1 - b0) * u + k * br, hoog * (.35 + .65 * u) - hoog * .25 * k * k); p[5] = 9; p[6] = k; p[7] = u; p[8] = st; return p; }, flip);
}
function gevouwen(G, P, ar, L) { // vleugel: dekveren + armpennen als schild over de flank, handpennen als smalle punt langs de staart; daaroverheen echte losse veren
  const F = frame(P, 7.9), pp = ar.pp ?? .1, [sx, sy] = staartas(P, L), los = L.rand2 ?? 1;
  for (const side of [1, -1]) {
    const schild = (a, b, h = 0) => { const s = 4.7 + a * 3.0, k = b * 2 - 1, vm = .615 + a * .2, half = (.3 - .09 * a) * Math.pow(Math.sin(Math.PI * Math.min(.93, .07 + a * .92)), .42) * (a > .55 ? 1 - ((a - .55) / .45) ** 1.6 * .62 : 1), v = Math.min(.985, vm + k * half), rand = Math.max(Math.abs(k), a < .14 ? 1 - a / .14 : 0, a > .9 ? (a - .9) * 6 : 0);
      return [...skin(P, s, v, side, 1.13 - .125 * Math.min(1, rand) ** 3 + .025 * a + h + (ar.boog ?? 0) * Math.sin(Math.min(1, a * 1.08) * 3.1416) * b * (1 - b) * 4), ...uvR('vleugel', a * .72, b), 9]; };
    G.grid(18, 10, (a, b) => { const p = schild(a, b); p[7] = zw(.44, .56, a) * zw(.02, .1, b) * zw(.02, .1, 1 - b); p[8] = -1; return p; }, side > 0);
    const p0 = 6.25, st = skin(P, p0, .63, side, 1.1), lang = Math.max(.02, pp), tx = F.x + sx * lang + F.nx * F.t * .55, ty = F.y + sy * lang + F.ny * F.t * .55; // handpennen
    const hand = d => (a, b, h = 0) => { const k = b * 2 - 1, w = ar.D * (.1 + .075 * (1 - a)) * Math.min(1, .3 + a * 3.2) * (1 - a ** 2.6 * .93) * (ar.uil ? .62 : ar.broek ? .78 : ar.koorde > .25 ? 1.2 : 1), z = side * (F.w * .55 * (1 - a) + .008 + (1 - a) * F.w * .25), t = a;
      const kw = k * w * (k > 0 ? .5 : 1); return [st[0] * (1 - t) + tx * t + F.nx * kw, st[1] * (1 - t) + ty * t + Math.sin(t * Math.PI) * .012 + F.ny * kw, st[2] * (1 - t) ** 1.1 + z * (1 - (1 - t) ** 1.1) + side * (d * (d > 0 ? 1 - k * k : 1) + h), ...uvR('vleugel', .6 + a * .4, .03 + b * .34), 9]; };
    G.grid(12, 4, (a, b) => { const p = hand(.004)(a, b); p[7] = .2; p[8] = -1; return p; }, side > 0); G.grid(12, 4, hand(-.003), side < 0);
    if (ar.geenvleugel) continue; const H = hand(.004), fl = side > 0, nH = 7;
    for (let i = 0; i < nH; i++) { const f = (i + 1) / nH, e = .36 + .64 * f ** .85; veer(G, H, Math.max(0, e - .62), e, .5 + .34 * (1 - f), .5 + .24 * (1 - f), .5 - .12 * (1 - f), .0011 * (nH - i) + .0008, .8, fl, 1, 6); } // de buitenste is het langst en ligt onderop
    for (let i = 0; i < 5; i++) veer(G, schild, .46, .82 + i * .035, .16 + i * .085, .14 + i * .1, .075, .006 + i * .0035, .3, fl, .8, 6); // armpennen
    for (let i = 0; i < 3; i++) veer(G, schild, .44, [.84, .93, .99][i], .6 + i * .11, .52 + i * .15, .135, .026 + i * .007, .2, fl, 1.25, 8); // tertials
    for (let i = 0; i < 9; i++) { const b = .1 + i * .1, m = Math.sin((b + .05) * 2.6); veer(G, schild, .3, .5 + .07 * m, b, b - .015, .072, .034 + i * .0016, .1, fl, 1, 5); } // grote dekveren
    for (let i = 0; i < 8; i++) { const b = .13 + i * .105, m = Math.sin((b + .05) * 2.6); veer(G, schild, .17, .325 + .05 * m, b, b - .01, .074, .041 + i * .0014, .1, fl, .8, 4); } // middelste dekveren
  }
}
function tail(G, P, ar, len, w, L, dx = null, open = 0) {
  const F = frame(P, 7.9), wip = L.wip && !dx; let tx = dx ? dx[0] : F.tx, ty = dx ? dx[1] : F.ty; if (!dx) [tx, ty] = staartas(P, L); if (wip) { const h = L.wip === 1 ? 1.15 : L.wip, c = Math.cos(-h), s = Math.sin(-h); [tx, ty] = [tx * c - ty * s, tx * s + ty * c]; } const nx = ty, ny = -tx, vork = L.vork ?? 0, wig = L.wig ?? ar.wig ?? 0, x0 = F.x - tx * .035, y0 = F.y - ty * .035;
  const f = hoog => (a, b, h = 0) => {
    const z = b * 2 - 1, az = Math.abs(z), W = w * (.42 + .58 * Math.min(1, a * (open ? 1.1 : 1.8))) * (open ? .85 + a * .4 : 1); let l = a * (len + .035) * (vork ? 1 - Math.min(1, vork) * .52 * (1 - az ** 1.4) * a : wig ? 1 - wig * az ** 1.5 * a : 1 - .035 * (1 - az) * a) * (1 - .1 * az ** 5 * a);
    const WW = vork > 1 ? W * (1 - .72 * a ** 1.3) * (az < .5 ? .6 : 1) + az * a * .03 * vork : W, y = hoog + h - az * az * w * (open ? .1 : .5) - a * a * .01; return [x0 + tx * l + nx * y, y0 + ty * l + ny * y, z * WW, ...uvR('staart', a, 1 - az), 9];
  };
  if (vork > 1) { G.grid(8, 12, f(.006), false); G.grid(8, 12, f(-.001), true); return; }
  // zes paar pennen, de middelste bovenop; onder dezelfde pennen, zodat de staartpunt niet meer als een plankje eindigt
  for (const on of [0, 1]) { const V = f(on ? -.0015 : .003); for (let i = 5; i >= 0; i--) for (const s of i ? [1, -1] : [1]) { const c = i / 5.4 * (open ? 1 : .86), h = (on ? -1 : 1) * (open ? .0007 : .0011) * (6 - i) * (on ? -.4 : 1); veer(G, V, 0, 1, .5 + s * c * .36, .5 + s * c * .5 * (1 - (open ? .1 : .16)), open ? .1 : .13, h, 0, !!on, on ? .7 : 1, 8); } }
}
function head(G, P, ar, L, vlieg) {
  let F = frame(P, 0); const up = ar.uil; if (up) { const q = skin(P, vlieg ? .3 : 2.12, vlieg ? .55 : 0, 1, .985); F = { x: q[0], y: vlieg ? q[1] : q[1] + .004, r: .03, t: .03 }; if (vlieg) F.x = frame(P, 0).x; }
  const roofv = ar.broek && !up; let [bl, bt, , bc = 0, vm] = L.bill ?? [.06, .03, '333']; if (roofv) { bl = Math.max(bl, .062) * .98; bt = Math.max(bt, .042) * 1.12; bc = -.16; } const x0 = F.x - .02, y0 = F.y + (up ? 0 : ar.sn ? 0 : F.t * .02 + .02 * ar.hr), haak = vm === 'haak' || up || ar.broek, plat = vm === 'plat', lep = vm === 'lepel', kegel = vm === 'kegel' || !vm && !ar.web && !ar.water && bt / bl > .5 && bl < .085, N = 12, down = up ? -1.15 : ar.s < -1 ? -.42 : ar.broek ? -.18 : ar.s === 1 ? -.1 : plat ? -.14 : -.07;
  const Lb = (ar.broek && !up ? bl * .78 : bl) + .02, dk = haak || plat || lep || ar.web || ar.water ? .56 : kegel ? .84 : bl < .09 ? .74 : .64, ring = i => { const t = i / N; let r = bt * dk * (haak ? (1 - t ** (roofv ? 2.2 : 3)) ** .8 : kegel ? (1 - t) ** .8 * (1 + .25 * t) : (1 - t) ** .55 * (.55 + .45 * (1 - t))) + .0018, w = haak ? .72 : .78, y = Lb * t * down + bc * Lb * t * t * .75; if (L.fam === 'meeuw' || L.fam === 'jager') { r = bt * .54 * (t < .66 ? 1 - .2 * t : .868 * (1 - ((t - .66) / .34) ** 2.1) ** .7) * (1 + .1 * Math.exp(-(((t - .64) / .1) ** 2))) + .0015; w = .6; if (t > .72) y -= ((t - .72) / .28) ** 2 * bt * .34; } if (L.fam === 'gans' && !plat) { r = bt * .72 * (.4 + .6 * (1 - t) ** 1.2) * (t > .92 ? 1 - (t - .92) * 5 : 1); w = .78; y += bt * .16 * (1 - t); } if (plat) { r = bt * .62 * (.3 + .7 * (1 - t) ** 1.8); y -= bt * .1 * t; if (t > .9) y -= (t - .9) * bt * .8; w = .95 + t * 1.5; if (i === N) { r *= .5; w = 1.2; } } if (lep) { r = bt * (.5 - t * .33); w = 1 + (t > .62 ? Math.sin((t - .62) / .38 * Math.PI * .72) * 5.4 : t * .5); if (i === N) w = 3; } if (haak && t > .55) y -= ((t - .55) / .45) ** 2 * bt * (roofv ? .62 : .5); return [x0 + Lb * t * (up ? .5 : 1) * (haak ? 1 - .1 * t ** 4 : 1), y0 + y, r, w]; };
  G.grid(N, 24, (a, b) => { const [X, Y, r, w] = ring(Math.round(a * N)), h = b * Math.PI * 2, c = -Math.cos(h); const t = X > x0 + Lb * .9 && c < -.1 && !plat && !lep ? .7 : 1, sp = 1 - .13 * Math.exp(-(((c + .12) / .13) ** 2)) * Math.min(1, (1 - a) * 6), nok = c > .8 ? 1 + (c - .8) * .28 : 1; return [X, Y + c * r * (c < 0 && (haak) ? .72 : 1) * t * nok, Math.sin(h) * r * w * sp, ...uvV('snavel', a, c * .5 + .5), -1]; }, true);
  if (L.knob) { const bol = new Geo(); G.grid(8, 10, (a, b) => { const t = a * Math.PI, h = b * 7, r = bt * .42; return [x0 + bl * .1 + Math.sin(t) * Math.cos(h) * r * 1.25, y0 + bt * .42 + Math.cos(t) * r, Math.sin(t) * Math.sin(h) * r, ...uvV('knob'), -1]; }, true); }
  const hr = up ? ar.hr : ar.hr, groot = L.kopgroot ? 1.35 : 1; // ogen als bolle schijfjes op de kop
  for (const side of [1, -1]) {
    const s = up ? 1.92 : 1.42, v = up ? .19 : .615, q = skin(P, s, v, side, up ? 1.0 : .985), n1 = skin(P, s, v, side, 1.25), d = new THREE.Vector3(n1[0] - q[0], n1[1] - q[1], n1[2] - q[2]).normalize(); if (up) d.set(.92, .02, side * .36).normalize(); else { d.x += .18; d.y += .06; d.normalize(); }
    const r = hr * (up ? .235 : .178 + Math.max(0, .075 - hr) * 1.6) * groot * (L.oog ?? 1), e1 = new THREE.Vector3(-d.z * side, 0, d.x * side).normalize().multiplyScalar(side), e2 = new THREE.Vector3().crossVectors(d, e1).normalize(); if (e2.y < 0) e2.negate();
    G.grid(5, 14, (a, b) => { const t = a * 1.5, h = b * Math.PI * 2, k = Math.sin(t), c = Math.cos(t) * .62, X = Math.cos(h) * k, Y = Math.sin(h) * k; return [q[0] + (d.x * c + e1.x * X + e2.x * Y) * r - d.x * r * .2, q[1] + (d.y * c + e1.y * X + e2.y * Y) * r - d.y * r * .2, q[2] + (d.z * c + e1.z * X + e2.z * Y) * r - d.z * r * .2, ...uvV('oog', .5 + Math.cos(h) * a * .5 * (e1.x >= 0 ? 1 : -1), .5 + Math.sin(h) * a * .5), -1]; }, side > 0 === (e1.clone().cross(e2).dot(d) < 0));
  }
  if (roofv) for (const side of [1, -1]) { const pt = (s, v, f) => skin(P, s, v, side, f); G.tube([[...pt(.95, .7, .95), .003], [...pt(1.2, .73, 1.02), hr * .13], [...pt(1.5, .75, 1.04), hr * .15], [...pt(1.95, .74, .98), .004]], (a, b) => uvR('lijf', (1.1 + a) / 8, .8), 6, -1); } // wenkbrauw: de strenge blik
  if (L.k) { // kuif, oorpluimen, waaier
    const [t, l] = L.k, uv = (a, b) => uvV('kuif', a, b), B = (s, v, side = 1) => skin(P, s, v, side, .85);
    if (t === 'kuif') { const b = B(2.6, 1); for (const z of [-.3, 0, .3]) G.tube([[b[0] + .04, b[1] - .004, z * hr * .8, hr * .34], [b[0] - l * .4, b[1] - l * .02 - Math.abs(z) * .02, z * hr * .8, hr * .26], [b[0] - l, b[1] - l * .32 - Math.abs(z) * .05, z * hr * .4, .002]], uv, 6, -1); }
    if (t === 'op') { const b = B(2.1, 1); for (const z of [-.25, .25]) G.tube([[b[0] + .035, b[1] - .012, z * hr, hr * .42], [b[0] - l * .35, b[1] + l * .42, z * hr * .6, hr * .24], [b[0] - l * .85, b[1] + l * (z > 0 ? 1 : .85), z * hr * .2, .002]], uv, 6, -1); }
    if (t === 'pluim') { const b = B(2.5, 1); for (const z of [-.14, .1]) { const P2 = []; for (let i = 0; i <= 6; i++) { const f = i / 6; P2.push([b[0] - l * f * .95, b[1] - .012 + l * (.1 * f + .42 * f * f) * (z > 0 ? 1 : .8), z * hr * (1 - f), .0135 * (1 - f) + .0025]); } G.tube(P2, uv, 6, -1); } } // lange, omhoog krullende kuifveren
    if (t === 'oor') for (const s of [1, -1]) { const b = up ? B(1.35, .62, s) : B(2.5, .82, s); G.tube([[b[0], b[1] - .02, b[2] * .8, hr * .3, .8], [b[0] - l * .1, b[1] + l * .55, b[2] * .85 + s * l * .06, hr * .22, .75], [b[0] - l * .2, b[1] + l, b[2] * .9 + s * l * .14, .002]], uv, 6, -1); }
    if (t === 'waaier') for (let i = 0; i < 9; i++) { const h = .55 + i * .26, b = B(1.1 + i * .22, 1); G.tube([[b[0], b[1] - .01, 0, .012], [b[0] + Math.cos(h) * l * .75, b[1] + Math.sin(h) * l * .75, 0, .013], [b[0] + Math.cos(h) * l * .78, b[1] + Math.sin(h) * l * .78, 0, .015], [b[0] + Math.cos(h) * l, b[1] + Math.sin(h) * l, 0, .004]], (a, q) => a > .6 ? uvV('kuif2') : uv(a, q), 5, -1); }
    if (t === 'sier') { const b = B(2.7, .97); for (const z of [-.2, .2]) G.tube([[b[0], b[1], z * hr, .006], [b[0] - l * .5, b[1] - l * .15, z * hr, .0045], [b[0] - l, b[1] - l * .45, z * hr, .002]], uv, 4, -1); }
    if (t === 'pluis') for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const b = skin(P, 1.7 + i * .05, .62 + i * .035, s, .97); G.tube([[b[0], b[1], b[2], .008], [b[0] - l, b[1] + (i - 1.5) * l * .16, b[2] * 1.12, .002]], uv, 4, -1); }
  }
}
function legs(G, P, ar, L, len) {
  const F = frame(P, ar.hel > 40 ? 6.5 : 6.2), y0 = F.y - F.b * .55, yb = Math.min(...[5, 5.5, 6, 6.5, 7].map(s => { const q = frame(P, s); return q.y - q.b * (ar.hel > 40 ? .75 : 1); })) - len, k = ar.broek ? 1.3 : 1, r = Math.max(.0044, .0074 - len * .005) * k, uv = (a, b) => uvV('poot', a, b), uvt = (a, b) => uvV('teen', a, b), x = F.x + (ar.hel > 40 ? .015 : 0), l0 = ar.broek ? .06 : .05;
  for (const s of [1, -1]) {
    const S = s > 0 ? 20 : 21;
    const z = s * F.w * .42, hoog = len < .2, kx = x - len * (ar.broek ? .05 : hoog ? .17 : .1), ky = yb + len * (hoog ? .84 : .56), bz = s * F.w * .5;
    const dij = [[x + .01, y0 + .03, bz * .9, F.b * .42], [x + .004, y0 - .02, bz * .95, F.b * (ar.broek ? .42 : .27)], [x - .004, ar.broek ? yb + len * .5 : Math.max(ky + len * .1, yb + len * (len < .2 ? .93 : .8)), z, r * (ar.broek ? 2.6 : 1.12)]]; G.tube(dij, (a, b) => uvR('lijf', .76 + a * .02, .2 + Math.sin(b * Math.PI * 2) * .06), 8, S); // bevederde dij
    const gr = r * (len > .2 ? 1.5 : 1.35); G.tube([[x - .004, yb + len * (len < .2 ? 1.02 : .92), z, r * 1.1], [kx + len * .02, ky + len * .06, z, r * 1.02], [kx, ky, z, gr], [kx + len * .012, ky - len * .07, z, r * 1.0], [(kx + x) / 2, (ky + yb) / 2, z, r * .84], [x + .001, yb + len * .08 + .006, z, r * .96], [x + .006, yb + .006, z, r * 1.25]], uv, 8, S);
    // tenen met kussentjes en nagels; specht, uil en koekoek: twee voor, twee achter
    const klim = ['specht', 'uil', 'koekoek'].includes(L.fam), lob = L.id === 'meerkoet' || L.fam === 'fuut' || (L.id ?? '').includes('franjepoot'), tl = l0 + len * .07, dk = ar.broek ? 1.15 : 1, uvk = () => uvV('klauw', .5, .5), kl = ar.broek ? .024 : ar.uil ? .018 : ar.web || ar.water ? .006 : len > .2 ? .007 : .0105, T = [];
    for (const [h, m] of klim ? [[-.42, .92], [.36, 1], [2.55, .8], [-2.7, .72]] : [[-.44, .86], [0, 1], [.44, .9], [Math.PI + s * .12, ar.web || ar.water ? .32 : len > .2 ? .42 : .72]]) {
      const c = Math.cos(h), q = Math.sin(h), l = tl * m, pt = (f, y, d, b) => [x + .004 + c * l * f, yb + y, z + q * l * f, d, b], w = lob && m > .8 ? 3.4 : 1.1; if (T.length < 3) T.push([x + c * l, z + q * l]);
      G.tube([pt(0, .009, r * 1.02 * dk), pt(.22, .0085, r * .82 * dk, w), pt(.36, .0065, r * .7 * dk, lob ? 1.4 : 1), pt(.52, .0085, r * .76 * dk, w), pt(.68, .006, r * .6 * dk, lob ? 1.4 : 1), pt(.86, .0072, r * .64 * dk, w), pt(1, .006, r * .42 * dk)], uvt, 7, S);
      G.tube([0, .25, .5, .75, 1].map(f => [x + .004 + c * (l * .97 + kl * Math.sin(f * 1.5)), yb + .0068 + kl * (.42 * Math.sin(f * 2.2) - .62 * f * f * f), z + q * (l * .97 + kl * Math.sin(f * 1.5)), r * .4 * dk * (1 - f) ** .75 + .0003]), uvk, 5, S);
    }
    if (ar.web) for (const fl of [false, true]) G.grid(1, 2, (a, b) => { const t = b * 2, q = t <= 1 ? [T[0][0] + (T[1][0] - T[0][0]) * t, T[0][1] + (T[1][1] - T[0][1]) * t] : [T[1][0] + (T[2][0] - T[1][0]) * (t - 1), T[1][1] + (T[2][1] - T[1][1]) * (t - 1)]; return [x + (q[0] - x) * a, yb + .005, z + (q[1] - z) * a, ...uv(.3 + a * .3, .5), S]; }, fl);
  }
  return yb;
}
// Vliegvleugel: arm en hand (deel 0/1), kant ±1
function vlerk(half, side, ar, L) {
  const breed = L.breed ?? 1, c0 = ar.koorde * breed, punt = L.spits ?? ar.punt;
  const vorm = p => { const pols = .22 * Math.sin(Math.min(1, p / .46) * Math.PI * .5) * (p < .46 ? 1 : 1), lead = c0 * (.38 + pols - (punt < .2 ? .92 : .3) * Math.max(0, (p - .46) / .54) ** (punt < .2 ? 1.5 : 2.2)), k = c0 * (p < .5 ? 1 - .06 * Math.sin(p * 2 * Math.PI) - p * .08 : .96 * (1 - ((p - .5) / .5) ** (punt > .35 ? 3.4 : 1.3) * (1 - punt * .9))); return [lead, Math.max(.012, k * (p > .985 ? .7 : 1))]; };
  const g = new Geo(), eind = ar.vingers ? .8 : 1, N = 64, pen = 24, pols = .46 * half, glad = p => { const q = Math.min(1, Math.max(0, (p - .34) / .24)); return q * q * (3 - 2 * q); };
  const f = (hoog, reg) => (a, b) => { const p = a * eind, [le, k] = vorm(p), ko = k * (1 - (b > .9 ? .045 * Math.abs(Math.sin(p * pen * Math.PI)) : 0)), welf = Math.sin(Math.min(1, b * 1.3) * Math.PI) * c0 * .07; return [le - ko * b, hoog + welf - b * b * c0 * .1, side * p * half, ...uvR(reg, p, 1 - b)]; };
  g.grid(N, 8, f(.005, 'boven'), side > 0); g.grid(N, 8, f(-.004, 'onder'), side < 0);
  if (ar.vingers) { // losse handpennen aan de punt, zoals bij buizerd, ooievaar en kraai
    const [le, k] = vorm(.79), n = 6, lg = [.2, .245, .262, .25, .218, .18]; for (let i = 0; i < n; i++) for (const on of [0, 1]) { const h = .1 - i * .2, L0 = lg[i] * half * (c0 > .4 ? 1.08 : 1), br = c0 * .105, x0 = le - .012 - k * (i + .35) / n * .82, z0 = .765 * half; g.grid(7, 2, (a, b) => { const q = (b * 2 - 1) * br * (a < .5 ? 1 : 1 - ((a - .5) / .5) ** 2.2 * .86), X = x0 + Math.sin(h) * L0 * a + Math.cos(h) * q, Z = z0 + Math.cos(h) * L0 * a - Math.sin(h) * q; return [X, .02 * (1 - a) + a * a * L0 * .16 - (on ? .004 : -.001) - i * .0012, side * Z, ...uvR(on ? 'onder' : 'boven', .8 + a * .19, .22 + b * .4), 9, b * 2 - 1, a, .8]; }, side < 0 === !on); }
  }
  const G = g.build(), n = G.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const h = Math.abs(G.attributes.position.getZ(i)) / half, w = glad(h), q = Math.min(1, Math.max(0, (h - .6) / .26)), w2 = q * q * (3 - 2 * q); si[i * 4 + 1] = 1; si[i * 4 + 2] = 2; sw[i * 4] = 1 - w; sw[i * 4 + 1] = w * (1 - w2); sw[i * 4 + 2] = w * w2; } G.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); G.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); G.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), half * 1.15); return G;
}

function loopbaar(g, yb, len, st) { // poot naar voren, poot optillen; links en rechts apart
  const p = g.attributes.position, n = p.count, mk = (kant, f) => { const o = new Float32Array(n * 3); for (let i = 0; i < n; i++) if ((st[i] === 20 ? 1 : -1) === kant) { const h = Math.min(1, Math.max(0, 1 - (p.getY(i) - yb) / (len * 1.15 + .03))), q = f(h, p.getX(i), p.getY(i) - yb); o[i * 3] = q[0]; o[i * 3 + 1] = q[1]; } return new THREE.Float32BufferAttribute(o, 3); };
  g.morphTargetsRelative = true; const voor = h => [h * len * .5, 0], op = (h, x, y) => [-Math.sin(Math.min(1, h * 1.3) * Math.PI) * len * .22 - h * len * .12, h * len * .34]; g.morphAttributes.position = [mk(1, voor), mk(-1, voor), mk(1, op), mk(-1, op)]; return g;
}
// ───── verenkleed: reliëf per veer, fijne baarden, zachte rand, en een vacht van donslagen voor vogels die je groot in beeld hebt ─────
const HOOGTE = new Map(), VELD = new Map(), DS = 2;
// Eén gedeeld detailveld voor alle vogels, twee keer zo scherp als de kleuren: r = reliëf, g = tint. Schacht, baarden en rand per veer
function veerveld(reg, fijn) {
  const key = reg + fijn; if (VELD.has(key)) return VELD.get(key); const [, , W0, H0] = REG[reg], W = W0 * DS, H = H0 * DS, R = new Uint8Array(W * H), G = new Uint8Array(W * H), bij = veerBij(reg, fijn, W0, H0), dwars = reg === 'boven' || reg === 'onder', k = reg === 'lijf' ? .5 : 1;
  for (let py = 0, o = 0; py < H; py++) for (let px = 0; px < W; px++, o++) {
    const q = bij(px / DS, py / DS), pen = q[5], t = Math.min(1, Math.max(0, q[2])), z = q[3], br = q[6] * DS, d = Math.abs(z) * br, langs = dwars ? py : px, fase = langs - d * (pen ? .8 : 1.1), baard = Math.sin(fase * (pen ? 1.25 : 1.45)), kier = hsh(Math.floor(fase / 6), q[4] * 999 | 0) > .93 && Math.abs(z) > .2 ? 1 : 0, sch = pen ? Math.exp(-(((z - .08) * br / 1.5) ** 2)) : t > .12 && t < .86 ? Math.exp(-((d / 1.1) ** 2)) : 0;
    const top = pen ? 0 : t > .9 ? (t - .9) * 10 : 0, onder = t < .1 ? 1 - t * 10 : 0, h = 118 + ((pen ? .5 - Math.abs(z) * .7 : t - .45) * 95 - onder * 45 + sch * 46 + baard * 9 - kier * 34) * k; R[o] = Math.min(255, Math.max(0, h));
    G[o] = Math.min(255, Math.max(0, 128 * (1 + (baard * .055 - onder * .15 + top * .05 - kier * .16 + sch * (pen ? -.2 : -.07)) * (reg === 'lijf' ? .75 : 1))));
  }
  const L = [R, G]; VELD.set(key, L); return L;
}
function hoorn(zet) { // snavel: groeilijnen, neusgat met rand, mondspleet · poten: schilden voor, korrels achter · tenen: ringen
  const [X, Y, W, H] = VAK.snavel.map(q => q * DS); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, n = Math.hypot((u - .2) / .062, (v - .36) / .05), sp = Math.exp(-(((v - .56) / .022) ** 2)) * (u < .95 ? 1 : 0), gr = vr(u * 9, v * 34) - .5, gl = vr(u * 46, v * 5 + 30) - .5, bas = u < .07 ? 1 - u / .07 : 0; let h = 128 + gr * 20 + gl * 9 - sp * 80, t = 1 + gr * .1 + gl * .05 - sp * .3 - bas * .22 + (v < .16 ? .1 : 0); if (n < 1) { h -= 85 * (1 - n * n); t -= .5 * (1 - n * n * n); } else if (n < 1.9) { h += 22 * (1.9 - n); t += .06; } zet(X + x, Y + y, h, t); }
  for (const [vak, ringen] of [['poot', 19], ['teen', 11]]) { const [X, Y, W, H] = VAK[vak].map(q => q * DS); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, voor = Math.abs(v - .5) > .22 || vak === 'teen'; let h, t; if (voor) { const f = (u * ringen + Math.cos(v * 6.283) * .14) % 1, r = f < .16 ? 1 - f / .16 : 0; h = 118 + f * 46 - r * 60; t = 1.04 - r * .32 + f * .05; } else { const f = Math.hypot((u * ringen * 1.9) % 1 - .5, (v * 9 + (Math.floor(u * ringen * 1.9) & 1) * .5) % 1 - .5); h = 158 - f * 95; t = 1.05 - f * .32; } zet(X + x, Y + y, h, t); } }
}
function hoogte(fijn) {
  if (HOOGTE.has(fijn)) return HOOGTE.get(fijn); const w = TW * DS, hh = TH * DS, a = new Uint8Array(w * hh * 4).fill(128); for (let i = 3; i < a.length; i += 4) a[i] = 255; for (const reg in REG) { const [X, Y, W, H] = REG[reg].map(q => q * DS), [R, G] = veerveld(reg, reg === 'lijf' || reg === 'vleugel' ? fijn : 1); for (let y = 0; y < H; y++) for (let x = 0, o = ((hh - 1 - Y - y) * w + X) * 4, i = y * W; x < W; x++, o += 4, i++) { a[o] = R[i]; a[o + 1] = G[i]; } }
  hoorn((x, y, h, t) => { const o = ((hh - 1 - y) * w + x) * 4; a[o] = Math.min(255, Math.max(0, h)); a[o + 1] = Math.min(255, Math.max(0, t * 128)); });
  const t = new THREE.DataTexture(a, w, hh); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; HOOGTE.set(fijn, t); return t;
}
export const warm = () => [1.25, 1.05, .85, .7].forEach(f => { hoogte(f); for (const r in REG) veren(r, r === 'lijf' || r === 'vleugel' ? f : 1); }); // vooraf klaarzetten, anders hapert het bij de eerste vogel van elke maat
let STR; function strengen() { // herhaalbaar veld van korte baardjes, helderheid = lengte van het baardje
  if (STR) return STR; const n = 256, a = new Uint8Array(n * n * 4), R = rng('dons'); for (let i = 0; i < 5200; i++) { const x = R() * n, y = R() * n, l = 10 + R() * 26, h = 70 + R() * 185, w = R() < .5 ? 1 : 2, sl = (R() - .5) * .22; for (let k = 0; k < l; k++) for (let q = 0; q < w; q++) { const o = (((y + q + k * sl | 0) + n) % n * n + (x + k | 0) % n) * 4, v = h * Math.sin(Math.min(1, (k + 2) / l) * Math.PI) ** .5; if (v > a[o]) a[o] = a[o + 1] = a[o + 2] = v; a[o + 3] = 255; } }
  for (let i = 3; i < a.length; i += 4) a[i] = 255; STR = new THREE.DataTexture(a, n, n); STR.wrapS = STR.wrapT = THREE.RepeatWrapping; STR.minFilter = THREE.LinearMipmapLinearFilter; STR.magFilter = THREE.LinearFilter; STR.generateMipmaps = true; STR.anisotropy = 4; STR.needsUpdate = true; return STR;
}
export const DONS = 12; export const rand = { value: .55 };
export const natheid = { value: 0 };
function veermat(tex, fijn, glans, dons, zoom = .7, knip = { value: 0 }, water = 0) {
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: glans ? .5 : .86, metalness: 0, bumpMap: dons ? null : hoogte(fijn), bumpScale: 1.5 }), len = { value: dons || 0 };
  m.onBeforeCompile = s => { s.uniforms.tStr = { value: strengen() }; s.uniforms.uLen = len; s.uniforms.uRand = rand; s.uniforms.uZoom = { value: zoom }; s.uniforms.uKnip = knip; s.uniforms.uNatV = natheid; if (dons) s.uniforms.tHg = { value: hoogte(fijn) };
    s.vertexShader = 'attribute vec3 aV; varying vec3 vV;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vV = aV;'); if (dons) s.vertexShader = 'attribute vec4 aD; uniform float uLen; varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float hh = (float(gl_InstanceID) + 1.) / ${DONS}.; vH = hh; transformed += (objectNormal * hh * (1. - .35 * hh) + vec3(aD.xy, 0.) * hh * hh * .95) * aD.w * uLen;`);
    s.fragmentShader = 'varying vec3 vV; uniform float uZoom, uKnip, uNatV; ' + (dons ? 'uniform sampler2D tHg; ' : '') + 'uniform sampler2D tStr; uniform float uRand; varying float vH;\n'.replace(dons ? '' : ' varying float vH;', '') + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      bool lijf = vMapUv.x < .625 && vMapUv.y > .375, hoorn = vMapUv.x > .25 && vMapUv.x < .625 && vMapUv.y > .25 && vMapUv.y <= .375;
      float str = texture2D(tStr, lijf ? vMapUv * vec2(7., 6.) : vMapUv * vec2(9., 9.)).r;
      ${dons ? 'float vh = smoothstep(.22, .66, texture2D(tHg, vMapUv).r); str *= .66 + .46 * vh; float dun = (str - vH * .93 - .04) / max(fwidth(str) * 1.1, .02) + .5; if (dun < .06) discard; diffuseColor.a = min(1., dun); diffuseColor.rgb *= (.74 + .36 * vH) * (.7 + .5 * vh);' : 'float fij = 1. - smoothstep(.25, 1.1, fwidth(vMapUv.x * 30.) * 14.); if (fij > 0. && !hoorn) { float s2 = texture2D(tStr, vMapUv * vec2(26., 22.)).r; diffuseColor.rgb *= 1. + (s2 - .42) * .34 * fij; } if (lijf) diffuseColor.rgb *= .84 + .24 * str; else if (!hoorn) diffuseColor.rgb *= .95 + .09 * str; float vg = texture2D(bumpMap, vBumpMapUv).g * 1.992; if (vV.z > 0.) {          float ax = abs(vV.x), e = 1. - ax, px = fwidth(vV.x) + 1e-4, lb = dot(diffuseColor.rgb, vec3(.3, .59, .11)), zoom = 1. - smoothstep(.13, .13 + max(.13, px * 1.2), e), diep = 1. - smoothstep(.0, max(.05, px), e), fijnheid = clamp(1.4 - px * 14., 0., 1.);         vec3 licht = diffuseColor.rgb * (1. + .75 * uZoom) + vec3(.085, .074, .056) * uZoom * (1. - lb); diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .3 * uZoom), licht, zoom * min(1., .85 * vV.z)); diffuseColor.rgb *= 1. - .5 * diep; diffuseColor.rgb *= mix(.72, 1.06, smoothstep(.0, .5, vV.y)) * (1. - .1 * smoothstep(-.2, 1., vV.x));         float sch = 1. - smoothstep(.025, .025 + max(.03, px), ax); diffuseColor.rgb *= 1. - .3 * sch * smoothstep(1., .85, vV.y); diffuseColor.rgb *= 1. + fijnheid * .1 * sin(vV.y * 95. - ax * 13.); vg = mix(1., vg, .3); } else if (vV.z < 0.) diffuseColor.rgb *= 1. - .5 * vV.y; diffuseColor.rgb *= vg; vec2 oq = (vMapUv - vec2(.40625, .3125)) * vec2(1024., 512.); float oR = length(oq), oH = atan(oq.y, oq.x); bool oog = hoorn && vMapUv.x > .375 && vMapUv.x < .4375; if (oog) { float dr = fract(sin(floor(oH * 11.) * 17.3) * 431.7), dr2 = fract(sin(floor(oH * 23. + oR * .2) * 9.1) * 917.3); if (oR > 11. && oR < 21.5) diffuseColor.rgb *= (.78 + .34 * dr + .22 * dr2) * (1. - .55 * smoothstep(18.5, 21.5, oR)) * (1. + .35 * smoothstep(3., -14., oq.y)); if (oR > 22.) diffuseColor.rgb *= .72 + .5 * smoothstep(-.3, .8, sin(oH * 22. + sin(oR) * .6)) * smoothstep(22., 25., oR); }'}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n if (hoorn) roughnessFactor = vMapUv.x > .375 && vMapUv.x < .4375 ? (length((vMapUv - vec2(.40625, .3125)) * vec2(1024., 512.)) < 22. ? .05 : .55) : vMapUv.x < .375 ? .3 : .5;')
      .replace('#include <opaque_fragment>', `{ float rnd = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.);
#if NUM_DIR_LIGHTS > 0
 ${glans ? 'if (lijf) { vec3 hv = normalize(normalize(vViewPosition) + directionalLights[0].direction); float gg = max(dot(normal, hv), 0.); vec3 k2 = mix(diffuseColor.rgb, diffuseColor.rbg * vec3(1.2, .8, 1.5), smoothstep(.25, .75, rnd)); outgoingLight = mix(outgoingLight, outgoingLight * k2 / max(diffuseColor.rgb, vec3(.004)), .7) + k2 * directionalLights[0].color * (pow(gg, 9.) * .2 + pow(gg, 42.) * .16) * (.5 + str); }' : ''}
#endif
${dons ? '' : ' if (oog && oR < 21.5) { vec3 rf = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix); outgoingLight += vec3(.55, .66, .78) * smoothstep(.05, .75, rf.y) * (.05 + .5 * pow(rnd, 2.)) * smoothstep(21.5, 19., oR) * (1. - uKnip);\n#if NUM_DIR_LIGHTS > 0\n outgoingLight += directionalLights[0].color * pow(max(0., dot(reflect(-normalize(vViewPosition), normal), directionalLights[0].direction)), 90.) * .9 * (1. - uKnip);\n#endif\n float lid = 21.5 - 43. * uKnip; if (uKnip > .02 && oq.y > lid) outgoingLight = mix(vec3(.16, .14, .12), vec3(.42, .38, .33), .5 + .5 * sin(oq.y * .9)) * (.25 + .75 * max(0., rf.y)) * .8; }'}
 ${`float nv = max(uNatV, ${water ? '.45' : '0.'}); if (lijf && nv > .02) { vec2 c = vMapUv * vec2(210., 150.), ci = floor(c), f = fract(c) - .5; float h = fract(sin(dot(ci, vec2(12.99, 78.23))) * 43758.55), px = 1. - smoothstep(.12, .5, fwidth(c.x)); vec2 o = f - (vec2(h, fract(h * 7.7)) - .5) * .5; float R = .1 + .16 * fract(h * 31.), d = length(o) / R; if (h < nv * .5 && d < 1. && px > 0.) outgoingLight = mix(outgoingLight, outgoingLight * .75 + vec3(.5, .58, .66) * smoothstep(.55, .0, length(o / R - vec2(-.3, .35))) * 1.5 + vec3(.1) * d * d, px); outgoingLight *= 1. - .16 * uNatV; }`}
 if (!hoorn) outgoingLight += diffuseColor.rgb * (rnd * rnd * uRand * .5 + max(0., uRand - .55) * .34 ${glans ? '+ 0.' : ''});\n#if NUM_HEMI_LIGHTS > 0\n outgoingLight += diffuseColor.rgb * hemisphereLights[0].skyColor * max(0., -inverseTransformDirection(normal, viewMatrix).y) * .16;\n#endif\n }\n#include <opaque_fragment>`); };
  if (dons) { m.alphaToCoverage = true; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.ZeroFactor; m.blendSrcAlpha = m.blendDstAlpha = THREE.OneFactor; } // zachte randen, doek zelf blijft dekkend
  m.customProgramCacheKey = () => 'veer' + (dons ? 'd' : '') + (glans ? 'g' : '') + (water ? 'w' : ''); return m;
}
function zw(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
function donslaag(P, ar, vlucht) { // alleen het lijf; per punt de veerrichting (naar de staart) en de lengte
  const g = new Geo(), M = 34, N = 64, D = []; g.grid(N, M, (a, b) => { const s = a * 8, v = b <= .5 ? b * 2 : 2 - b * 2, F = frame(P, s); let l = .3 + .35 * zw(.5, 2.4, s) + .45 * zw(2.8, 4.6, s) + .35 * zw(6, 7.6, s); if (!vlucht) l *= 1 - .92 * zw(4.55, 5.1, s) * (1 - zw(7.3, 7.9, s)) * zw(.3, .42, v) * (1 - zw(.93, .99, v)); l *= 1 + .45 * zw(2.4, 3.4, s) * (1 - zw(4.8, 6, s)) * zw(.55, .85, v); const es = ar.uil ? 1.92 : 1.42, ev = ar.uil ? .19 : .615; l *= zw(.13, .4, Math.hypot(s - es, (v - ev) * 2.6)); D.push(F.tx, F.ty, 0, l); return [...skin(P, s, v, b <= .5 ? 1 : -1), ...uvR('lijf', a, v), s]; }, true); return [g, D];
}
const cache = new Map();
export const maat = cm => cm / 100 * (1.02 + .62 * Math.exp(-cm / 24)); // ware grootte, alleen de kleinste iets groter zodat je ze op een telefoon nog ziet
const lang = (P, bl, tl) => { let l = bl + tl; for (let i = 0; i < 8; i++) l += Math.hypot(P[i][0] - P[i + 1][0], P[i][1] - P[i + 1][1]); return l; };
// kleed: '' (volwassen man of zomer), 'v' (vrouw), 'wi' (winterkleed), 'zo' (zomerkleed), 'j' (jong)
// Dichtheid met veren en al (kg/l): uilen zijn bijna alleen dons, duikers zitten strak in het pak
const RHO = { mees: .37, roodb: .35, staartmees: .27, winterk: .37, zwaluw: .5, gierzw: .6, leeuw: .48, pieper: .48, kwik: .41, kraai: .4, ekster: .3, spreeuw: .48, specht: .48, klever: .52, kruiper: .5, hoen: .42, kwartel: .5, eend: .36, duikeend: .38, zeeeend: .42, eider: .42, zaagbek: .42, gans: .38, zwaan: .26, fuut: .58, dodaars: .4, kuifduik: .48, duiker: .55, aalscholver: .5, gent: .38, alk: .62, storm: .5, meeuw: .37, kleinm: .4, stern: .46, rail: .42, koet: .42, stelt: .48, ruiter: .5, plevier: .46, kievit: .46, wulp: .5, kluut: .42, reiger: .36, ooievaar: .42, kraan: .5, ibis: .4, roerdomp: .3, kwak: .36, roof: .37, valk: .42, kiek: .38, sperwer: .42, arend: .4, gier: .38, wouw: .37, uil: .125, ooruil: .14, trap: .52, draaihals: .64, klauw: .46 };
export function inhoud(ar, sp, bl, tl) { const P = stations(ar); let V = 0, l = 0; for (let i = 0; i < 40; i++) { const a = op(P, i / 5), b = op(P, (i + 1) / 5), d = Math.hypot(b[0] - a[0], b[1] - a[1]); l += d; V += Math.PI * (a[2] + a[3]) / 2 * a[4] * d; } return V * (sp.cm / 100 / lang(P, bl, tl)) ** 3 * 1e6; }
function pasGewicht(ar, sp, bl, tl) { // maakt het lijf zo dik als bij het echte gewicht hoort
  const doel = GRAM[sp.id] / (RHO[sp.arch] ?? .45); if (!doel) return; const D0 = ar.D, min = ar.uil ? .93 : .8, max = ar.uil ? 1.16 : 1.3; ar.h = [...ar.h];
  for (let i = 0; i < 4; i++) { const k = Math.sqrt(doel / inhoud(ar, sp, bl, tl)), D = Math.max(D0 * min, Math.min(D0 * max, ar.D * k ** .9)); ar.h[1] += (D - ar.D) * .3; ar.D = D; }
  const q = Math.sqrt(ar.D / D0); ar.nr *= q; ar.hr *= q ** .7; const rest = Math.cbrt(doel / inhoud(ar, sp, bl, tl)); if (rest > 1.02) ar.L *= Math.min(1.12, rest); else if (rest < .98) ar.L *= Math.max(.92, rest);
}
export const uiterlijk = (sp, kleed) => { const a = sp.look, b = kleed && a[kleed]; if (!b) return a; const L = { ...a, ...b }; if (b.mm) L.m = (L.m ? L.m + ';' : '') + b.mm; if (b.vorm) L.vorm = { ...a.vorm, ...b.vorm }; return L; };
export function birdKit(sp, kleed = '') {
  if (!sp.look[kleed]) kleed = ''; const key = sp.id + kleed; let k = cache.get(key); if (k) return k;
  const L = { ...uiterlijk(sp, kleed), fam: sp.fam, id: sp.id }, ar = { ...(ARCH[sp.arch] ?? ARCH.zang), ...L.vorm }; if (L.kop) { ar.hr *= L.kop; ar.nr *= (1 + L.kop) / 2; } if (L.dik) ar.D *= L.dik; if (L.koplang) ar.hl *= L.koplang;
  const mt = MATEN[sp.id]; let tl0 = null; if (mt) { const c = sp.cm * 10, wad = ['reiger', 'ooievaar', 'kraan', 'kwak', 'roerdomp'].includes(sp.arch) ? 1.9 : ar.been > .22 ? 1.5 : 1.08; L.span = Math.min(3, mt[0] / sp.cm); L.bill = [...(L.bill ?? [.06, .03, '333'])]; const oud = L.bill[0]; L.bill[0] = mt[1] / c * (mt[1] < 22 && sp.cm < 30 && sp.arch !== 'stelt' ? .73 : mt[1] < 30 && sp.cm < 45 ? .84 : 1); if (L.bill[1] / oud < .5) L.bill[1] *= Math.min(1.25, Math.max(.8, L.bill[0] / oud)); L.leg = [Math.max(.02, mt[2] / c * wad), L.leg?.[1] ?? '6a5a4c']; tl0 = Math.max(.02, mt[3] / c * .84); if (ar.uil) { tl0 *= .62; L.leg[0] *= .62; L.bill[1] *= 1.7; } }
  if (!mt && BEK[sp.id]) { const b = BEK[sp.id], o = L.bill?.[0] ?? .06; L.bill = [...(L.bill ?? [.06, .03, '333'])]; L.bill[0] = b / sp.cm / 10 * (b < 30 && sp.cm < 45 ? .84 : 1); L.bill[1] *= Math.min(1.2, Math.max(.7, L.bill[0] / o)); }
  if (!ar.uil && !ar.broek) { const [bl, bt, , , vm] = L.bill ?? [.06, .03], mf = L.fam === 'meeuw' || L.fam === 'jager', plat = vm === 'plat', nat = ar.web || ar.water, keg = vm === 'kegel' || !vm && !nat && bt / bl > .5 && bl < .085, d = plat ? .62 : mf ? .54 : L.fam === 'gans' ? .72 : keg ? .84 : vm === 'haak' || vm === 'lepel' || nat ? .56 : bl < .09 ? .74 : .64; ar.sn = Math.max(ar.hr * .2, Math.min(ar.hr * .62, bt * d * 1.1 + .002)); } // de snavelbasis past precies op het gezicht
  if (tl0 && !(L.vork > .9) && !['jager', 'ekster', 'staartmees', 'stern', 'zwaluw', 'koekoek', 'pape', 'bijeneter'].includes(sp.arch)) tl0 = Math.min(tl0, (L.tail ?? ar.staart)[0] * 1.3); const tlm = t => sp.id === 'kleinste-jager' ? .28 : t; pasGewicht(ar, sp, L.bill?.[0] ?? .06, tlm(tl0 ?? (L.tail ?? ar.staart)[0])); // de lange staartpunten tellen niet mee in de lengte
  const P = stations(ar), W = ar.water ? stations(ar, 1) : null, Q = stations(ar, 2), [tl, tw] = [tl0 ?? (L.tail ?? ar.staart)[0], (L.tail ?? ar.staart)[1]], been = L.leg?.[0] ?? ar.been;
  const maak = (S, vlieg) => { const g = new Geo(); body(g, S); if (!vlieg) gevouwen(g, S, ar, L); if (!vlieg) tail(g, S, ar, tl, tw, L); head(g, S, ar, L, vlieg); if (L.k?.[0] === 'krul') { const F = frame(S, 7.8); g.tube([0, 1, 2, 3, 4, 5, 6, 7].map(i => { const h = i * .56; return [F.x + .012 - Math.sin(h) * .03, F.y + .042 - Math.cos(h) * .028 + i * .002, 0, .011 - i * .0011]; }), (a, b) => uvV('kuif', a, b)); } return g; };
  const zit = maak(P), poot = new Geo(), yb = legs(poot, P, ar, L, been), vl = maak(Q, 1), stg = new Geo(), F8 = frame(Q, 7.7); tail(stg, Q, ar, tl, tw * 1.45, L, [-1, 0], 1);
  { const F = frame(Q, 7), lang = been > .2, l = lang ? been * 1.25 : .07; for (const s of [1, -1]) if (lang || ar.vingers) vl.tube([[F.x, F.y - F.b * .7, s * .028, .012], [F.x - l * .8, F.y - F.b * .75, s * .02, .0085], [F.x - l, F.y - F.b * .8, s * .018, .012], [F.x - l - .05, F.y - F.b * .8, s * .016, .003]], (a, b) => uvV('poot', a, b), 5); }
  const span = (L.span ?? ar.span) / 2, tex = new THREE.CanvasTexture(atlas(sp, L, ar)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const fijn = sp.cm < 17 ? 1.25 : sp.cm < 30 ? 1.05 : sp.cm < 60 ? .85 : .7, zm = L.zoom ?? (['meeuw', 'kleinm', 'stern', 'gent', 'alk', 'jager', 'storm'].includes(sp.arch) ? .3 : L.gl ? .4 : ar.uil ? .45 : sp.arch === 'zang' || ['steltloper', 'plevier'].includes(L.fam) ? 1 : .75), knip = { value: 0 }, mat = veermat(tex, fijn, !!L.gl, 0, zm, knip, ar.water || ar.web), dmat = veermat(tex, fijn, !!L.gl, L.dons ?? (ar.uil ? .04 : ar.broek ? .026 : ar.water ? .013 : sp.cm < 20 ? .03 : .022), .7, knip, ar.water || ar.web), dg = (S, morf, vl) => { const [g, D] = donslaag(S, ar, vl), q = g.build(S, morf); q.setAttribute('aD', new THREE.Float32BufferAttribute(D, 4)); return q; }, F5 = frame(Q, 5.1), nekL = Math.hypot(P[2][0] - P[5][0], P[2][1] - P[5][1]), bereik = Math.min(1.75, .75 + been * 1.2 + nekL * .5);
  k = { sp, key, kleed, knip, ar, L, schaal: maat(sp.cm) / lang(P, (L.bill?.[0] ?? .06), tlm(tl)), zit: zit.build(P, bereik), dob: null, poot: loopbaar(poot.build(P), yb, been, poot.s), heup: [frame(P, 6.3), frame(Q, 6.3)].map(f => [f.x, f.y - f.b * .55]), been, vlieg: vl.build(Q, .6), staart: stg.build(Q), stp: [F8.x, F8.y], hel: ar.hel * rad, opk: { P: frame(P, 5.1), W: W && frame(W, 5.1), Q: F5 }, R: vlerk(span, 1, ar, L), Li: vlerk(span, -1, ar, L), half: span, mat, dmat, dons: { zit: () => dg(P, bereik), dob: () => dg(W, .5), vl: () => dg(Q, .6, 1) }, dgeo: {}, tex, voet: yb, schouder: [F5.x - .02, F5.y + F5.t * .5, F5.w * .55], n: 0, buk: Math.min(.55, been * .9 + (ar.hel > 30 ? .1 : 0)) };
  if (W) { k.dob = maak(W).build(W, .5); const F = frame(W, 6); k.water = F.y - F.b * (1 - (ar.water ?? .3) * 1.1); }
  mat.bumpScale = k.schaal * .011; cache.set(key, k); return k;
}
export function dropKit(k) { if (!k || k.n > 0) return; for (const g of [k.zit, k.dob, k.poot, k.vlieg, k.staart, k.R, k.Li]) g?.dispose(); for (const g in k.dgeo) k.dgeo[g].dispose(); k.dmat.dispose(); k.tex.dispose(); k.mat.dispose(); cache.delete(k.key); }
export const klaarKit = (sp, kleed = '') => cache.has(sp.id + (sp.look[kleed] ? kleed : ''));

const HEET = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
const takGeo = new THREE.CylinderGeometry(.5, .8, 1, 5), takMat = new THREE.MeshLambertMaterial({ color: 0x5a4634 }), rietMat = new THREE.MeshLambertMaterial({ color: 0xa8955a });

// kringen en weerspiegeling om een zwemmende vogel
let kringMat, kringGeo; function maakKring() {
  if (!kringMat) { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.scale(1, .5); const g = x.createRadialGradient(128, 128, 20, 128, 128, 104); g.addColorStop(0, 'rgba(14,26,30,.62)'); g.addColorStop(.42, 'rgba(14,26,30,.42)'); g.addColorStop(1, 'rgba(14,26,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.lineWidth = 3; for (const [r, a] of [[66, .5], [88, .3], [112, .16]]) { x.strokeStyle = `rgba(226,238,240,${a})`; x.beginPath(); x.ellipse(122, 128, r, r, 0, .5, 5.8); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; kringMat = new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); kringGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); }
  const m = new THREE.Mesh(kringGeo, kringMat); m.renderOrder = 2; return m;
}
export class BirdMesh extends THREE.Group {
  constructor(sp, kleed = '') {
    super(); const k = this.kit = birdKit(sp, kleed); k.n++; this.draai = 0; this.draaiDoel = 0; this.buk = 0;
    this.lijf = new THREE.Group(); this.add(this.lijf); this.lijf.scale.setScalar(k.schaal);
    this.zit = new THREE.Group(); this.kantel = new THREE.Group(); this.zit.add(this.kantel); this.kantel.add(this.mZit = new THREE.Mesh(k.zit, k.mat)); this.zit.add(this.mPoot = new THREE.Mesh(k.poot, k.mat)); if (k.dob) this.zit.add(this.mDob = new THREE.Mesh(k.dob, k.mat));
    this.vl = new THREE.Group(); this.vl.add(new THREE.Mesh(k.vlieg, k.mat)); this.vPoot = new THREE.Mesh(k.poot, k.mat); this.vPoot.position.set(k.heup[1][0] - k.heup[0][0], k.heup[1][1] - k.heup[0][1], 0); this.vPoot.visible = false; this.vl.add(this.vPoot); this.pas = 0; this.steek = 0; this.vleugels = [];
    this.st = new THREE.Group(); this.st.position.set(k.stp[0], k.stp[1], 0); { const q = new THREE.Mesh(k.staart, k.mat); q.position.set(-k.stp[0], -k.stp[1], 0); this.st.add(q); } this.vl.add(this.st); this.wg = new THREE.Group(); this.vl.add(this.wg);
    for (const [side, W] of [[1, k.R], [-1, k.Li]]) { const s = new THREE.Bone(), e = new THREE.Bone(), t = new THREE.Bone(), q = new THREE.SkinnedMesh(W, k.mat), z = side * k.half * .46, z2 = side * k.half * .27, T = d => new THREE.Matrix4().makeTranslation(0, 0, -d); s.position.set(k.schouder[0], k.schouder[1], side * k.schouder[2]); e.position.z = z; t.position.z = z2; s.add(e); e.add(t); this.wg.add(s, q); q.bind(new THREE.Skeleton([s, e, t], [T(0), T(z), T(z + z2)]), new THREE.Matrix4()); q.boundingSphere = W.boundingSphere; this.vleugels.push([s, e, side, q, t]); }
    this.lijf.add(this.zit, this.vl); this.traverse(o => { if (o.isMesh) o.castShadow = true; }); this.houding('grond');
  }
  donzig(aan) { // vacht aan of uit; pas gemaakt als een vogel groot in beeld komt
    if (!aan && !this.laag) return; const k = this.kit, w = this.vl.visible ? 'vl' : this.mDob?.visible ? 'dob' : 'zit'; this.laag ??= {}; if (aan && !this.laag[w]) { const g = k.dgeo[w] ??= k.dons[w](), m = new THREE.InstancedMesh(g, k.dmat, DONS), E = new THREE.Matrix4(); for (let i = 0; i < DONS; i++) m.setMatrixAt(i, E); m.frustumCulled = false; const b = { vl: this.vl.children[0], dob: this.mDob, zit: this.mZit }[w]; if (b.morphTargetInfluences) m.morphTargetInfluences = b.morphTargetInfluences; b.add(m); m.userData.dons = 1; m.receiveShadow = true; this.laag[w] = m; } for (const q in this.laag) this.laag[q].visible = aan && q === w && !this.isHeet;
  }
  houding(h) { // grond · water · tak · stengel · stam · vlucht
    if (this.h === h) return; this.h = h; if (this.kring) this.kring.visible = h === 'water'; this.open(0); this.lijf.rotation.z = 0; this.lijf.position.set(0, 0, 0); const k = this.kit, v = h === 'vlucht', w = h === 'water' && this.mDob; this.vl.visible = v; this.zit.visible = !v; this.mPoot.visible = h !== 'water' && h !== 'stam'; this.kantel.visible = !w; if (this.mDob) this.mDob.visible = !!w;
    this.basis = h === 'stam' ? (this.om ? -84 - k.ar.hel : 84 - k.ar.hel) * Math.PI / 180 : h === 'tak' || h === 'stengel' ? Math.max(0, 14 - k.ar.hel * .2) * Math.PI / 180 : 0; this.kantel.rotation.z = this.basis; this.zit.rotation.z = 0; this.zit.position.y = v || h === 'stam' ? 0 : w ? -k.water : -k.voet;
    if (this.tak) { this.remove(this.tak); this.tak = null; }
    if (h === 'tak' || h === 'stengel') { const m = this.tak = new THREE.Mesh(takGeo, h === 'tak' ? takMat : rietMat), s = k.schaal, d = h === 'tak' ? .055 : .032; m.scale.set(d * Math.max(.35, s), h === 'tak' ? .9 : 1.5, d * Math.max(.35, s)); if (h === 'tak') { m.rotation.x = Math.PI / 2 - .12; m.position.y = -.022 * s; } else m.position.y = -.72; this.add(m); }
  }
  leef(dt) { // kop draait schokkerig, zoals bij echte vogels
    this.draai += (this.draaiDoel - this.draai) * Math.min(1, dt * 9); const m = this.vl.visible ? this.vl.children[0] : this.mDob?.visible ? this.mDob : this.mZit, f = m.morphTargetInfluences; f[0] = Math.max(0, this.draai); f[1] = Math.max(0, -this.draai); f[2] = this.buk; f[3] = this.steek; if (this.laag) { this.kt = (this.kt ?? 2) - dt; if (this.kt < 0) this.kt = 1.5 + Math.random() * 5; this.kit.knip.value = this.kt < .22 ? Math.sin((.22 - this.kt) / .22 * Math.PI) : 0; }
  }
  // zet poten neer voor een afgelegde afstand; hip: beide poten tegelijk
  stap(afstand, hip, knik) {
    const f = this.mPoot.morphTargetInfluences, k = this.kit, A = k.been * .5 * k.schaal; if (!f) return 0; if (!afstand) { for (let i = 0; i < 4; i++) f[i] *= .8; this.steek *= .8; return 0; }
    if (hip) { this.pas = (this.pas + afstand / (k.schaal * .55)) % 1; const s = Math.sin(this.pas * Math.PI); f[0] = f[1] = .5 - s * 1.1; f[2] = f[3] = s * .8; return s * k.schaal * .13; }
    this.pas = (this.pas + afstand / (4 * A * .9)) % 1; for (const i of [0, 1]) { const p = (this.pas + i * .5) % 1; f[i] = p < .5 ? .9 - p * 3.6 : -.9 + (p - .5) * 3.6; f[i + 2] = p < .5 ? 0 : Math.sin((p - .5) * 2 * Math.PI); }
    if (knik) { const q = (this.pas * 2) % 1; this.steek = q < .25 ? q * 4 : 1 - (q - .25) / .75; } return Math.abs(Math.sin(this.pas * 6.2832)) * k.schaal * k.been * .05;
  }
  landing(a) { if (this.vPoot.visible !== a > .02) this.vPoot.visible = a > .02; if (a > .02) { this.vPoot.rotation.z = -1.2 + a * 1.75; const f = this.vPoot.morphTargetInfluences; if (f) { f[0] = f[1] = a * .6; } } }
  // slag van dit moment, zie vlucht.js
  slaat(ph, kr, dicht, pijl, rem) { vleugelstand(this, this.stijl ??= stijl(this.kit.sp), ph, kr, dicht, pijl, rem); }
  stuur(spreid, draai = 0, neer = 0) { this.st.scale.z = .62 + spreid * .75; this.st.rotation.set(draai, 0, neer); }
  // vleugels open terwijl de vogel zit of zwemt: drogen, strekken, klapperen
  open(a) { const k = this.kit, z = !this.vl.visible, aan = z && a > .02; if (!aan) { if (this.wg.parent !== this.vl) { this.wg.position.set(0, 0, 0); this.wg.rotation.z = 0; this.wg.scale.setScalar(1); this.vl.add(this.wg); } return; }
    const w = this.mDob?.visible, F = w ? k.opk.W : k.opk.P, h = w ? 0 : k.hel, c = Math.cos(h), s = Math.sin(h), [sx, sy] = k.schouder, d = F.t * .5; if (this.wg.parent === this.vl) (w ? this.zit : this.kantel).add(this.wg); this.wg.rotation.z = h; this.wg.position.set(F.x - s * d - (sx * c - sy * s), F.y + c * d - (sx * s + sy * c), 0); }
  kaal() { this.landing(0); this.slaat(0, 0, 0, 0, 0); this.stuur(.3); }
  pik(a) { this.buk = Math.max(0, Math.min(1, a)); this.kantel.rotation.z = this.basis - this.kit.buk * this.buk; }
  dobber() { if (this.kring) return; const k = this.kit, L = k.ar.L * k.schaal, W = k.ar.D * k.ar.B * k.schaal; this.add(this.kring = maakKring()); this.kring.scale.set(L * 1.75, 1, Math.max(W * 2.1, L * .8)); }
  heet(aan) { this.isHeet = aan; this.traverse(o => { if (o.userData.dons) o.visible = false; else if (o.isMesh && o !== this.tak && o !== this.kring) o.material = aan ? HEET : this.kit.mat; }); }
  weg() { this.removeFromParent(); for (const q in this.laag) this.laag[q].dispose(); for (const w of this.vleugels) w[3].skeleton.dispose(); this.kit.n--; if (!this.kit.n) dropKit(this.kit); }
}

// ───── plaatjes voor de gids ─────
let R2, sc2, cam2, plaat = new Map(), P2D;
export function plaatje(sp, vlucht = false, kleed = '') {
  const key = sp.id + kleed + (vlucht ? '~' : ''); if (plaat.has(key)) return plaat.get(key);
  if (!R2) {
    R2 = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R2.setSize(1280, 960, false); P2D = document.createElement('canvas'); P2D.width = 640; P2D.height = 480; R2.toneMapping = THREE.NeutralToneMapping;
    sc2 = new THREE.Scene(); sc2.add(new THREE.HemisphereLight(0xf4f8ff, 0x9a8f74, 1.9)); const d = new THREE.DirectionalLight(0xfff0d8, 3.3); d.position.set(3, 5, 5); sc2.add(d); cam2 = new THREE.PerspectiveCamera(16, 4 / 3, .1, 50);
  }
  const m = new BirdMesh(sp, kleed); m.lijf.scale.setScalar(1); const bs = m.kit.mat.bumpScale; m.kit.mat.bumpScale = .011; m.houding(vlucht ? 'vlucht' : m.kit.ar.water && m.kit.ar.water !== .15 && (m.kit.been < .13 || ['fuut', 'duiker'].includes(sp.fam)) && !['meeuw', 'kleinm', 'stern', 'gent', 'alk', 'storm', 'jager', 'stormv'].includes(sp.arch) && /\/water/.test(sp.plek) ? 'water' : 'grond'); m.draai = m.draaiDoel = m.kit.ar.uil ? -.38 : -.16; m.leef(1);
  if (vlucht) { m.slaat(.4, .55, 0, 0, 0); m.stuur(.35); m.rotation.set(.95, .5, 0); } else m.rotation.y = -.38;
  let stam; if (!vlucht && m.kit.ar.hel > 70 && !m.kit.ar.uil && /stam/.test(sp.plek)) { m.houding('stam'); m.rotation.y = -.3; stam = new THREE.Mesh(new THREE.CylinderGeometry(.16, .17, 1.9, 14), new THREE.MeshLambertMaterial({ color: 0x7a6750 })); stam.position.set(m.kit.ar.D * .5 + .19, .1, 0); m.add(stam); }
  sc2.add(m); m.updateMatrixWorld(true); const bx = new THREE.Box3(); m.traverseVisible(o => { if (o.isMesh && !o.userData.dons && o !== stam) bx.union(new THREE.Box3().setFromObject(o, true)); }); const c = bx.getCenter(new THREE.Vector3()), s = bx.getSize(new THREE.Vector3()), d = Math.max(s.y * 1.12, s.x * .82, .3) / 2 / Math.tan(8 * Math.PI / 180) + s.z / 2;
  cam2.position.set(c.x, c.y + d * .13, c.z + d); cam2.lookAt(c); m.donzig(true); R2.render(sc2, cam2); const x2 = P2D.getContext('2d'); x2.clearRect(0, 0, 640, 480); x2.imageSmoothingQuality = 'high'; x2.drawImage(R2.domElement, 0, 0, 640, 480); const u = P2D.toDataURL('image/webp', .88); m.kit.mat.bumpScale = bs; m.weg(); if (plaat.size > 500) plaat.clear(); plaat.set(key, u); return u;
}
