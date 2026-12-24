// Het landschap: Nederland in het klein, van de zee in het westen tot de heuvels in het zuidoosten.
// x: west → oost, z: noord → zuid, in meters. Waterpeil = 0.
import * as THREE from '../vendor/three.module.min.js';
import { Kudde, vachtMat, veeMat } from './dieren.js';
import { Aankleding } from './aankleding.js';
import * as pad from './pad.js';
import * as flora from './flora.js';
import * as land from './land.js';
import { oordZone, oordHoogte, holte, PLANK, bolVak, moerasD, VERGETEN, GEHEIM, STEEN, BOOTHUIS, BRON } from './oord.js';
import { bouwMolen, bouwOorden, oordBomen, bolBloei, zetDek, molen } from './oorden.js';
import { streek, relief, VLONDER, STEIGER, WEGEN2, oogBij } from './oog.js';
import { huisGevel, kerkGevel, torenGevel } from './modellen.js';
import { Bomen, KROON, groen, halm, halmKleur, grondMat, steenMat, wegMat, plaat, wind, licht, gevelStad, RELIEF, RELIEF_N } from './groen.js';
import { stolp, rijtjes, grachten } from './huizen.js';
import { getij, zeepeil } from './getij.js';
import { BEEK, VIJVER, beekBij, beekPeil, inDal, dalHoogte, bouwDal } from './limburg.js';
import { waterMat } from './water.js';
import { Binnen } from './binnen.js';
import { kraam, winkels, rails, halte } from './markt.js';
import { LAND, plekZone, plekHoogte, WEGEN3, DEKKEN, grachtRijen, bijGracht, vastLand, GRACHTZ, parkBoom, LAAN, bouwGracht, bouwHaven, bouwKasteel } from './plekken.js';

export const HALF = 2400;
const N = 640, CEL = HALF * 2 / N; // hoogteraster
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export function hash(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); }
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 9, y * 2.1) * .3 + noise(x * 4.3, y * 4.3 + 7) * .15;

export const DORP = { x: -190, z: 70, r: 150 };
export const STAD = { x: -150, z: 1800, r: 330 }, EIL = { x: -150, z: -1850, a: 640, b: 210 }, GEUL = -230;
export const HAVEN = { x0: -1300, x1: -862, z0: 402, z1: 562, pieren: [[420, -1290], [545, -1190]] };
const PLASSEN = [{ x: 150, z: -480, a: 270, b: 200 }, { x: 1500, z: -1800, a: 400, b: 300 }];
const PARK = { x: STAD.x + 160, z: STAD.z - 160 };
const VENNEN = [[860, -760, 52], [1130, -560, 40]]; // het vergeten ven staat in oord.js
const GROEVE = [1060, 1120, 95];
export const rivierZ = x => 640 + 70 * Math.sin(x / 260) + 25 * Math.sin(x / 97);
export const BRUGGEN = [-180, 760, 1980];
const plasE = (P, x, z) => { const h = Math.atan2(z - P.z, x - P.x); return Math.hypot((x - P.x) / P.a, (z - P.z) / P.b) * (1 + .1 * Math.sin(h * 3 + 1) + .07 * Math.sin(h * 7)); };
const plasD = (x, z) => Math.min(plasE(PLASSEN[0], x, z), plasE(PLASSEN[1], x, z));
const eilD = (x, z, n) => Math.hypot((x - EIL.x) / EIL.a, (z - EIL.z) / EIL.b) * (1 + (n - .5) * .3);
const warp = (x, z) => [(noise(x / 130, z / 130) - .5) * 90, (noise(x / 130 + 40, z / 130 + 11) - .5) * 90];

export const GEBIED = { zee: 'Noordzee', strand: 'Strand', duin: 'Duinen', wad: 'Wad', weiland: 'Weiland', plas: 'Open water', riet: 'Rietmoeras', bos: 'Loofbos', naald: 'Naaldbos', heide: 'Heide', dorp: 'Dorp', stad: 'Stad', haven: 'Haven', akker: 'Akkers', rivier: 'Uiterwaarden', heuvel: 'Heuvelland', veen: 'Hoogveen', park: 'Landgoed' };
export function zone(x, z) {
  if (x > HAVEN.x0 && x < HAVEN.x1 && z > HAVEN.z0 && z < HAVEN.z1) return 'haven';
  { const q = streek(x, z, noise) ?? plekZone(x, z, noise) ?? oordZone(x, z); if (q) return q; }
  const [wx, wz] = warp(x, z), X = x + wx * .8, Z = z + wz * .8, kx = x + wx * .25;
  if (z < -1300 && x < 640) { const e = eilD(x, z, noise(x / 90, z / 90)), u = (z - EIL.z) / EIL.b; if (e < 1) return u < -.42 && e > .62 ? 'strand' : u > .5 && Math.abs(x - EIL.x) > 190 ? 'weiland' : 'duin'; if (e < 1.5 && u > 0) return 'wad'; if (e < 1.08) return 'strand'; }
  if (kx < -1060) return 'zee'; if (x < -800 && z < -1145) return z < -1192 ? 'zee' : 'strand'; if (kx < -985) return 'strand';
  if (z < -1010 && x > -800 && x < 655) return z < -1330 ? 'zee' : 'wad';
  if (X < -770) return 'duin';
  if (Math.max(Math.abs(x - PARK.x), Math.abs(z - PARK.z)) < 74) return 'dorp';
  if (Math.max(Math.abs(x - STAD.x), Math.abs(z - STAD.z)) < STAD.r) return 'stad';
  const p = plasD(x, z); if (p < 1) return 'plas'; if (p < 1.38) return 'riet';
  if (Math.hypot(x - DORP.x, z - DORP.z) < DORP.r) return 'dorp';
  if (x > 600 && z < -1130) return 'weiland';
  const r = Math.abs(z - rivierZ(x)); if (r < 105) return 'rivier';
  if (z > rivierZ(x)) return X > 380 && X < 1560 || inDal(x, z) ? 'heuvel' : 'akker';
  if (X > 560) { if (Z < -270) return X > 1680 ? noise(x / 210 + 5, z / 210) > .52 ? 'heide' : 'bos' : 'heide'; return X > 1720 ? 'bos' : X > 990 || Z < -120 ? 'naald' : 'bos'; }
  return 'weiland';
}
function hoogteFn(x, z) {
  const [wx, wz] = warp(x, z), kx = x + wx * .25, X = x + wx * .8, Z = z + wz * .8, n = fbm(x / 60, z / 60);
  let h = .75 + (n - .5) * .25;
  const oost = ss(480, 640, X) * ss(520, 380, z) * ss(-1190, -1080, z); h = mix(h, 2 + n * 5 + noise(x / 170, z / 170) * 4, oost);
  const heuvel = ss(330, 620, X) * ss(rivierZ(x) + 90, rivierZ(x) + 330, z); h += heuvel * (8 + 34 * fbm(x / 260 + 3, z / 260));
  h = dalHoogte(x, z, h, fbm); const g = Math.hypot(x - GROEVE[0], z - GROEVE[1]) + (n - .5) * 30; h = mix(h, Math.min(h, 9 + n * 1.5), ss(GROEVE[2] + 9, GROEVE[2] - 9, g));
  const duin = ss(-1010, -940, kx) * ss(-690, -800, X); h = mix(h, 2.4 + 21 * Math.pow(fbm(x / 70 + 5, z / 70), 1.95) + 3 * ss(-900, -960, kx), duin);
  const st = ss(-960, -1000, kx); h = mix(h, mix(1.9, .25, cl((-995 - kx) / 62)) + n * .12, st);
  const zee = ss(-1052, -1130, kx); h = mix(h, -3.5, zee);
  const w = ss(-985, -1035, z) * ss(-860, -800, x) * ss(700, 630, x); h = mix(h, (fbm(x / 95, z / 38) - .485) * 1.9 - ss(-1290, -1400, z) * 4, w); h = mix(h, -3.5, ss(-1135, -1230, z) * ss(-780, -840, x));
  if (z < -1290 && x < 700) { const e = eilD(x, z, noise(x / 90, z / 90)), u = (z - EIL.z) / EIL.b; if (u > -.2) h = mix(h, Math.max(h, (fbm(x / 90, z / 40) - .47) * 1.7), ss(1.55, 1.3, e) * ss(-.2, .1, u)); h = mix(h, .2 + ss(1.05, .75, e) * 1.2 + n * .2 + 13 * Math.pow(fbm(x / 70 + 8, z / 70), 1.7) * ss(.92, .55, e) * ss(.75, .35, u), ss(1.12, .98, e)); }
  h = relief(x, z, h, noise, fbm);
  if (x > -262 && x < -198 && z < -1000 && z > -1660) h = Math.min(h, mix(h, -2.6, ss(27, 11, Math.abs(x - GEUL)) * ss(-1002, -1018, z) * ss(-1655, -1640, z)));
  const dijk = Math.max(0, 1 - Math.abs(z + 985) / 22) * ss(-800, -760, x) * ss(600, 540, x); if (dijk > 0) h = Math.max(h, 5.2 * ss(0, .75, dijk));
  const p = plasD(x, z); if (p < 1.5) { h = mix(h, .3 - ss(1.3, 1, p) * .55, ss(1.48, 1.32, p)); h = mix(h, -2.6, ss(1.02, .8, p)); }
  for (const [a, b, c] of VENNEN) { const d = Math.hypot(x - a, z - b) / c * (1 + (n - .5) * .3); h = mix(h, d < 1 ? -1.4 : .25, ss(1.9, .95, d)); }
  const r = Math.abs(z - rivierZ(x)); const inzee = ss(-1050, -960, kx);
  h = mix(h, .55 + (n - .5) * .5, ss(150, 105, r) * inzee); h = mix(h, -2.8, ss(40, 22, r) * inzee);
  const D = Math.hypot(x - DORP.x, z - DORP.z); h = mix(h, 1, ss(DORP.r + 40, DORP.r - 20, D) * ss(80, 120, r));
  h = mix(h, 1.35, ss(425, 345, Math.max(Math.abs(x - STAD.x), Math.abs(z - STAD.z))));
  h = plekHoogte(x, z, h, noise); h = oordHoogte(x, z, h, n, noise);
  if (z > 380 && z < 585 && x < -845) { h = mix(h, x < -962 ? -3 : 2, ss(-845, -862, x) * ss(385, 402, z) * ss(580, 562, z)); for (const [pz, px] of HAVEN.pieren) if (x > px) h = Math.max(h, 2.2 - Math.max(0, Math.abs(z - pz) - 5) * .34); }
  for (const b of BRUGGEN) { const op = Math.max(0, 1 - Math.abs(x - b) / 14) * ss(100, 48, r) * (r > 34 ? 1 : 0); if (op > 0) h = Math.max(h, 2.42 * ss(0, .42, op)); }
  return h;
}
// [breedte (halve), punten]: 2.9 asfalt, 3.4 straat, 1.5 fietspad
const straat = []; for (const o of [-240, -80, 80, 240]) { straat.push([3.4, [[STAD.x + o, STAD.z - 330], [STAD.x + o, STAD.z + 330]]], [3.4, [[STAD.x - 330, STAD.z + o], [STAD.x + 330, STAD.z + o]]]); }
export const WEGEN = [
  [2.9, [[-985, 180], [-760, 130], [-420, 100], [-330, 80], [-190, 70], [-60, 70], [250, 90], [540, 130], [740, 155], [960, 120], [1130, 40], [1420, 50], [1700, 100], [1950, -40], [2100, -150]]],
  [2.9, [[-190, 70], [-180, 250], [-180, 420], [-180, 900], [-160, 1200], [-70, 1400], [-70, 1475]]],
  [2.9, [[-190, 70], [-330, -120], [-470, -320], [-420, -620], [-260, -962], [100, -966], [450, -958], [690, -900], [880, -960], [1000, -1190], [1200, -1285], [1500, -1275], [1900, -1330], [2020, -1120], [2060, -900], [2110, -500], [2100, -150]]],
  [2.9, [[-895, 480], [-760, 430], [-600, 375], [-420, 400], [-180, 420]]], [2.9, [[-180, 900], [-420, 1010], [-800, 1050], [-790, 1400], [-480, 1720]]],
  [2.9, [[740, 155], [760, 420], [760, 680], [760, 960], [900, 1040], [1000, 1080], [1250, 1160], [1500, 1200], [1880, 950], [1980, 840], [1980, 740], [1980, 520], [1880, 260], [1700, 100]]],
  [2.9, [[-180, 900], [250, 960], [760, 960]]], [2.9, [[180, 1720], [450, 1650], [700, 1400], [760, 1150], [760, 960]]],
  [2.9, [[-150, 1200], [-390, 1300], [-390, 1475]]], [2.9, [[1500, 1200], [1450, 1650], [1000, 2050], [500, 2000], [180, 1880]]],
  [1.5, [[-985, 180], [-1012, 150]]], [1.5, [[-190, 70], [-180, -40]]], [1.5, [[-60, 70], [40, -80], [140, -190], [150, -228]]],
  [1.5, [[-470, -320], [-700, -280], [-880, -250], [-930, 0], [-895, 180], [-895, 480]]], [1.5, [[740, 155], [760, -100], [830, -420], [900, -650], [1120, -720], [1300, -650], [1650, -780], [2060, -900]]],
  [1.5, [[-180, 420], [60, 470], [310, rivierZ(300) - 80], [560, 480], [760, 420]]], [1.5, [[1500, -1275], [1500, -1392]]], [1.5, [[1130, 40], [1250, -250], [1120, -720]]],
  [1.5, [[-240, -1668], [-190, -1760], [-420, -1850], [-600, -1840]]], [1.5, [[-190, -1760], [100, -1840], [340, -1850]]], [1.5, [[-190, -1760], [-150, -1985]]],
  [2.9, [[1880, 950], [1925, 1110], [1955, 1290], [1905, 1420], [1868, 1540], [1945, 1610], [2060, 1680], [2170, 1790], [2300, 1880]]], [1.5, [[1868, 1540], [1805, 1590], [1700, 1650], [1450, 1650]]], [1.5, [[1868, 1540], [1912, 1640], [1990, 1735], [2045, 1840], [2170, 1790]]],
  ...WEGEN2, ...WEGEN3, ...straat,
].map(([w, p]) => { const c = new THREE.CatmullRomCurve3(p.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'), l = c.getSpacedPoints(Math.ceil(c.getLength() / 5)).map(({ x, z }) => { for (const b of BRUGGEN) if (Math.abs(x - b) < 14) x += (b - x) * ss(88, 56, Math.abs(z - rivierZ(b))); return [x, z]; }); l.w = w; return l; }); // recht over de brug, midden tussen de leuningen
const wegSet = new Set(); for (const w of WEGEN) for (const [x, z] of w) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) wegSet.add((Math.round(x / 4) + a) * 4096 + Math.round(z / 4) + b);
export const opWeg = (x, z) => wegSet.has(Math.round(x / 4) * 4096 + Math.round(z / 4));
const wegCel = new Map(); for (const w of WEGEN) for (let i = 1; i < w.length; i++) { const [a, b] = w[i - 1], [c, d] = w[i]; for (let X = Math.floor((Math.min(a, c) - 9) / 12); X <= (Math.max(a, c) + 9) / 12; X++) for (let Z = Math.floor((Math.min(b, d) - 9) / 12); Z <= (Math.max(b, d) + 9) / 12; Z++) { const k = X * 4096 + Z; (wegCel.get(k) ?? wegCel.set(k, []).get(k)).push([a, b, c, d, w.w]); } }
// afstand tot de rand van de dichtstbijzijnde weg; onder nul is op de weg, 9 is ver weg
export function wegAf(x, z) { let m = 9; for (const [a, b, c, d, w] of wegCel.get(Math.floor(x / 12) * 4096 + Math.floor(z / 12)) ?? []) { const dx = c - a, dz = d - b, u = cl(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)); m = Math.min(m, Math.hypot(x - a - dx * u, z - b - dz * u) - w); } return m; }
const bijBrug = (x, z) => BRUGGEN.some(b => Math.abs(x - b) < 6 && Math.abs(z - rivierZ(b)) < 64);
// huizenrijen in de stad: rechthoeken met de voorkant naar de straat
export const STADRIJ = []; { const L = [[-330, -246], [-234, -86], [-74, 74], [86, 234], [246, 330]], D = 10; for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) { if ((a === 2 && b === 2) || (a === 3 && b === 1)) continue; const [p, q] = L[a].map(v => v + STAD.x), [u, v] = L[b].map(k => k + STAD.z), zet = (x0, z0, x1, z1, kant) => STADRIJ.push({ x0, z0, x1, z1, kant, vak: a * 5 + b }); const n0 = a > 0 ? 3.5 : 0, n1 = a < 4 ? 3.5 : 0, m0 = b > 0 ? 3.5 : 0, m1 = b < 4 ? 3.5 : 0, mx = (p + q) / 2, mz = (u + v) / 2;
  if (b > 0) { zet(p + n0, u + m0, mx - 4, u + m0 + D, 'n'); zet(mx + 4, u + m0, q - n1, u + m0 + D, 'n'); } if (b < 4) { zet(p + n0, v - m1 - D, mx - 4, v - m1, 'z'); zet(mx + 4, v - m1 - D, q - n1, v - m1, 'z'); }
  const s0 = u + (b > 0 ? m0 + D + 5 : 0), s1 = v - (b < 4 ? m1 + D + 5 : 0), nat = b === 1 && a > 0; for (const [e, f] of nat ? [[s0, GRACHTZ - 31], [GRACHTZ + 31, s1]] : [[s0, s1]]) { if (a > 0) zet(p + n0, e, p + n0 + D, f, 'w'); if (a < 4) zet(q - n1 - D, e, q - n1, f, 'o'); } if (nat) grachtRijen(zet, a, p, q, n0, n1); } }
// steigers: [x0, z0, x1, z1, hoogte bij z0, hoogte bij z1]. De hellingen naar de wal komen er na het terrein bij
const HUT = { x: 150, z: -262, y: 1.2 };
export const DEK = [[GEUL - 17, -1052, GEUL - 13, -1003, 1.3], [GEUL - 15, -1052, GEUL - 7, -1048, 1.3], [GEUL - 17, -1672, GEUL - 13, -1618, 1.3], [GEUL - 15, -1622, GEUL - 7, -1618, 1.3], [1498.5, -1520, 1501.5, -1388, 1.1], [1494, -1524, 1506, -1516, 1.1],
  [HUT.x - 3.2, HUT.z - 2.4, HUT.x + 3.2, HUT.z + 2.4, HUT.y], [HUT.x - 1.1, HUT.z + 2.3, HUT.x + 1.1, -236, HUT.y], ...STEIGER, ...VLONDER, ...PLANK].map(d => [...d.slice(0, 5), d[5] ?? d[4]]);
const H = new Float32Array((N + 1) ** 2);
for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[j * (N + 1) + i] = hoogteFn(i * CEL - HALF, j * CEL - HALF);
{ // wegen liggen vlak in het terrein
  const dicht = new Map(), ruw = (x, z) => H[Math.round((z + HALF) / CEL) * (N + 1) + Math.round((x + HALF) / CEL)];
  for (const w of WEGEN) { const y = w.map(p => ruw(p[0], p[1])); w.forEach(([x, z], i) => { const br = BRUGGEN.reduce((m, b) => Math.abs(x - b) < 14 ? Math.min(m, Math.abs(z - rivierZ(b))) : m, 999); if (br < 46) return; let s = 0, n = 0; const R = Math.min(8, Math.round((br - 46) / 8)); for (let k = Math.max(0, i - R); k <= Math.min(w.length - 1, i + R); k++) { s += y[k]; n++; } const h = Math.max(.6, s / n); for (let j = Math.floor((z + HALF - 15) / CEL); j <= (z + HALF + 15) / CEL; j++) for (let k = Math.floor((x + HALF - 15) / CEL); k <= (x + HALF + 15) / CEL; k++) { const d = Math.hypot(k * CEL - HALF - x, j * CEL - HALF - z), q = j * (N + 1) + k, o = dicht.get(q) ?? [99, 0, 0], g = 1 / (d * d + 4) ** 2; if (d < 15) dicht.set(q, [Math.min(o[0], d), o[1] + h * g, o[2] + g]); } }); } // op kruisingen tellen alle wegen mee
  for (const [q, [d, h, g]] of dicht) if (H[q] > .1) H[q] = mix(H[q], h / g, ss(15, 8, d));
  const bij = [...dicht].filter(([q, [d]]) => d < 9.5 && H[q] > .1 && !vastLand(q % (N + 1) * CEL - HALF, Math.floor(q / (N + 1)) * CEL - HALF)).map(e => e[0]), h2 = new Float32Array(bij.length); for (let r = 0; r < 18; r++) { bij.forEach((q, i) => h2[i] = H[q] * .4 + (H[q - 1] + H[q + 1] + H[q - N - 1] + H[q + N + 1]) * .15); bij.forEach((q, i) => H[q] = h2[i]); }
  for (let j = Math.floor((1180 + HALF) / CEL); j < (1440 + HALF) / CEL; j++) for (let i = Math.floor((1860 + HALF) / CEL); i < (2010 + HALF) / CEL; i++) H[j * (N + 1) + i] += holte(i * CEL - HALF, j * CEL - HALF);
  // het laatste stuk pad naar de hut en de steigers krijgt een opgehoogd voetpad, zodat het nergens onder water duikt
  for (const [x0, z0, x1, z1, h] of [[140, -190, 150, -226, .7], [150, -226, 150, -230, .7], [1500, -1372, 1500, -1384, .8], [-245, -996, -245, -1000, 1.3], [-245, -1674, -240, -1664, 1.2]]) for (let j = Math.floor((Math.min(z0, z1) - 12 + HALF) / CEL); j <= (Math.max(z0, z1) + 12 + HALF) / CEL; j++) for (let i = Math.floor((Math.min(x0, x1) - 12 + HALF) / CEL); i <= (Math.max(x0, x1) + 12 + HALF) / CEL; i++) { const x = i * CEL - HALF, z = j * CEL - HALF, l2 = (x1 - x0) ** 2 + (z1 - z0) ** 2, u = cl(((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / l2), d = Math.hypot(x - x0 - (x1 - x0) * u, z - z0 - (z1 - z0) * u), q = j * (N + 1) + i; if (d < 11) H[q] = Math.max(H[q], mix(H[q], h, ss(11, 6.5, d))); }
}
const ZV = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) ZV.push(zone(i * CEL - HALF, j * CEL - HALF)); // gebied per rasterpunt
function vlak(x, z) { // hoogte van het raster
  const a = cl((x + HALF) / CEL, 0, N - .001), b = cl((z + HALF) / CEL, 0, N - .001), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = j * (N + 1) + i;
  const h00 = H[k], h10 = H[k + 1], h01 = H[k + N + 1], h11 = H[k + N + 2]; return u + v < 1 ? h00 + (h10 - h00) * u + (h01 - h00) * v : h11 + (h01 - h11) * (1 - u) + (h10 - h11) * (1 - v);
}
// sloten: op een rasterkolom, elke 90 m. DIP houdt per rasterrij bij hoe diep de sloot is (0 = dam of geen sloot)
const SX = -697.5, SLOOT = []; export const sloten = [];
{ const rij = z => Math.round((z + HALF) / CEL); for (let i = 0; i < 34; i++) { const x = SX + i * 90, dip = new Float32Array(N + 1); let s = []; const af = () => { if (s.length > 5) { const st = { x, z0: s[0], z1: s.at(-1), i }; s.forEach((z, k) => { const dam = k === 0 || k === s.length - 1 || (k + i * 5) % 14 < 2 && k > 3 && k < s.length - 4; dip[rij(z)] = dam ? 0 : 1; }); sloten.push(st); } s = []; };
  for (let j = rij(-2350); j < rij(560); j++) { const z = j * CEL - HALF, ok = zone(x, z) === 'weiland' && zone(x, z + 25) === 'weiland' && zone(x, z - 25) === 'weiland' && ![-8, -4, 0, 4, 8].some(o => opWeg(x + o, z) || opWeg(x + o, z + 5) || opWeg(x + o, z - 5)) && vlak(x, z) < 1.3 && vlak(x, z) > .3 && (z > -1000 || x > 700); ok ? s.push(z) : af(); } af(); SLOOT.push(dip); } }
const PROF = [[0, 1], [1.25, 1], [2.05, .42], [2.75, 0]], profiel = d => { for (let i = 1; i < 4; i++) if (d < PROF[i][0]) return mix(PROF[i - 1][1], PROF[i][1], (d - PROF[i - 1][0]) / (PROF[i][0] - PROF[i - 1][0])); return 0; };
export function slootDip(x, z) { const i = Math.round((x - SX) / 90), d = SLOOT[i]; if (!d || Math.abs(x - SX - i * 90) >= 2.75) return 0; const b = cl((z + HALF) / CEL, 0, N - .001), j = Math.floor(b), k = mix(d[j], d[j + 1], b - j); return k && k * profiel(Math.abs(x - SX - i * 90)); }
export function grond(x, z) { const k = slootDip(x, z); return k ? vlak(x, z) - k * 1.05 : vlak(x, z); } // hoogte van het getekende terrein
// hellingen van dek naar wal
for (const [x0, z0, x1, z1, y] of [[HUT.x - 1.1, -236.01, HUT.x + 1.1, -227, HUT.y], [1498.5, -1388.01, 1501.5, -1380, 1.1], [GEUL - 17, -1003.01, GEUL - 13, -997, 1.3]]) DEK.push([x0, z0, x1, z1, y, vlak((x0 + x1) / 2, z1) + .04]); DEK.push([-1502, -1205, -1498, -1195.99, vlak(-1500, -1205) + .04, 1.3]); DEK.push([GEUL - 17, -1677, GEUL - 13, -1671.99, vlak(GEUL - 15, -1677) + .04, 1.3]);
DEK.push(...DEKKEN);
const dekH = (d, z) => mix(d[4], d[5], cl((z - d[1]) / (d[3] - d[1])));
export const ijs = { hard: 0 }; // strenge vorst: Het Wijde Meer is dicht, op een wak in het midden na
export const opIjs = (x, z) => { if (!ijs.hard || z > -1450 || x < 1050) return false; const p = plasE(PLASSEN[1], x, z), e = Math.hypot((x - 1500) / 400, (z + 1800) / 300); return e > .47 && p < 1.1 && grond(x, z) < -.02; };
export function dekHoogte(x, z) { let h = ijs.hard && opIjs(x, z) ? .03 : -99; for (const d of DEK) if (x > d[0] && x < d[2] && z > d[1] && z < d[3]) h = Math.max(h, dekH(d, z)); for (const b of BRUGGEN) if (Math.abs(x - b) < 4) { const r = Math.abs(z - rivierZ(b)); if (r < 47) h = Math.max(h, 2.45); else if (r < 62) h = Math.max(h, mix(2.45, vlak(x, z), (r - 47) / 15)); } return h; }
// Het wegdek ligt een stukje boven het terrein: vogels lopen eroverheen, niet erin. De driehoeken staan per vak van 8 meter klaar.
const WEGVAK = new Map(), vakje = (x, z) => Math.floor(x / 8) * 8192 + Math.floor(z / 8);
function legWegvlak(p, ix) { for (let i = 0; i < ix.length; i += 3) { const t = [ix[i], ix[i + 1], ix[i + 2]].flatMap(q => [p[q * 3], p[q * 3 + 1], p[q * 3 + 2]]), X = [t[0], t[3], t[6]], Z = [t[2], t[5], t[8]]; for (let a = Math.floor(Math.min(...X) / 8); a <= Math.floor(Math.max(...X) / 8); a++) for (let b = Math.floor(Math.min(...Z) / 8); b <= Math.floor(Math.max(...Z) / 8); b++) { const k = a * 8192 + b; (WEGVAK.get(k) ?? WEGVAK.set(k, []).get(k)).push(t); } } }
export function wegHoogte(x, z) { let h = -99; for (const t of WEGVAK.get(vakje(x, z)) ?? []) { const d = (t[5] - t[8]) * (t[0] - t[6]) + (t[6] - t[3]) * (t[2] - t[8]); if (!d) continue; const a = ((t[5] - t[8]) * (x - t[6]) + (t[6] - t[3]) * (z - t[8])) / d, b = ((t[8] - t[2]) * (x - t[6]) + (t[0] - t[6]) * (z - t[8])) / d; if (a >= -.001 && b >= -.001 && a + b <= 1.001) h = Math.max(h, a * t[1] + b * t[4] + (1 - a - b) * t[7]); } return h; }
export const vloer = (x, z) => Math.max(grond(x, z), dekHoogte(x, z), wegHoogte(x, z));
export const peil = (x, z) => { const i = Math.round((x - SX) / 90); return slootDip(x, z) > 0 ? vlak(SX + i * 90, z) - .52 : beekPeil(x, z) ?? zeepeil(x, z); }; // waterspiegel: in een sloot hoger dan in de plas
export function loopHoogte(x, z) { return Math.max(grond(x, z), dekHoogte(x, z)); }
// hier kun je niet staan: open water, dieper dan je enkels
export const ondiep = (x, z) => slootDip(x, z) < .3 && dekHoogte(x, z) < -9 && (beekPeil(x, z) ?? zeepeil(x, z)) - vlak(x, z) < .62; // hier kun je nog doorheen waden
export function nat(x, z) { if (dekHoogte(x, z) > -9) return false; if (slootDip(x, z) > .36) return true; const d = (beekPeil(x, z) ?? zeepeil(x, z)) - vlak(x, z); return d > .1 && (d > .32 || !['wad', 'strand'].includes(zone(x, z))); }

export const PLEKKEN = [
  { id: 'hut', naam: 'Kijkhut Rietveen', x: 150, z: -262.6, kijk: 0, zones: ['riet', 'plas'] },
  { id: 'strand', naam: 'Strand Zilt', x: -1016, z: 150, kijk: Math.PI / 2 - .35, zones: ['strand', 'zee'] },
  { id: 'duin', naam: 'De Blonde Duinen', x: -870, z: -250, kijk: -.6, zones: ['duin'] },
  { id: 'wad', naam: 'Wierdijk aan het wad', x: -250, z: -985, kijk: 0, zones: ['wad'] },
  { id: 'polder', naam: 'Gruttopolder', x: -482.3, z: -331.4, kijk: -1.2, zones: ['weiland'] },
  { id: 'dorp', naam: 'Elzerdorp', x: -165, z: 85, kijk: .5, zones: ['dorp'] },
  { id: 'bos', naam: 'Hollebos', x: 740, z: 160, kijk: 1.2, zones: ['bos'] },
  { id: 'naald', naam: 'Dennenhorst', x: 1120, z: 40, kijk: -.4, zones: ['naald'] },
  { id: 'heide', naam: 'Stuifheide', x: 900, z: -640, kijk: .3, zones: ['heide'] },
  { id: 'rivier', naam: 'Uiterwaard De Bocht', x: 300, z: 0, kijk: Math.PI, zones: ['rivier'] },
  { id: 'akker', naam: 'De Korenakkers', x: -420, z: 1000, kijk: 2, zones: ['akker'] },
  { id: 'groeve', naam: 'Groeve Mergelberg', x: 1000, z: 1080, kijk: -2.4, zones: ['heuvel'] },
  { id: 'haven', naam: 'Haven van Zilt', x: -950, z: 452, kijk: Math.PI / 2, zones: ['haven', 'zee'] },
  { id: 'stad', naam: 'Merelstad', x: -76, z: 1712, kijk: .8, zones: ['stad'] },
  { id: 'meer', naam: 'Het Wijde Meer', x: 1500, z: -1505, kijk: 0, zones: ['plas', 'riet', 'weiland'] },
  { id: 'eiland', naam: 'Eiland Vlierplaat', x: -150, z: -1975, kijk: 0, zones: ['strand', 'duin', 'wad'] },
  { id: 'oog', naam: 'Eiland Lepeloog', x: -1500, z: -1240, kijk: .5, zones: ['strand', 'duin', 'wad'] },
  { id: 'veen', naam: 'Het Stille Veen', x: 2058, z: -548, kijk: Math.PI / 2, zones: ['veen'] },
  { id: 'beekdal', naam: 'Beekdal Eikerade', x: 1958, z: 1694, kijk: 2.05, zones: ['heuvel'] },
  { id: 'landgoed', naam: 'Landgoed Valkenhorst', x: 405, z: 24, kijk: 0, zones: ['park', 'plas'] },
];
PLEKKEN[9].z = rivierZ(300) - 62;
// ───── kleuren per seizoen ─────
const C = h => new THREE.Color(h);
const KL = {
  L: { gras: '#698042', gras2: '#829350', bos: '#6b6a34', heide: '#7d7050', heide2: '#8a8a58', akker: '#8a7350', akker2: '#87a04a', riet: '#8f8c56', blad: '#8aa054', rietk: '#c4b890', heidek: '#8a7a5c', graan: '#8fae50' },
  Z: { gras: '#64783f', gras2: '#818b50', bos: '#5c6230', heide: '#8a5f7c', heide2: '#7d7a50', akker: '#cdaa58', akker2: '#c9b060', riet: '#7d8a48', blad: '#647f40', rietk: '#93a266', heidek: '#b06aa4', graan: '#dcb860' },
  H: { gras: '#7b8f42', gras2: '#8f9448', bos: '#86684a', heide: '#7a5648', heide2: '#8a7a4c', akker: '#7d6546', akker2: '#8a7a52', riet: '#a08e54', blad: '#c08c4c', rietk: '#c2ad7c', heidek: '#86604c', graan: '#a08c5c' },
  W: { gras: '#7f8d58', gras2: '#949a68', bos: '#6d583e', heide: '#6b5448', heide2: '#85805e', akker: '#6e5a44', akker2: '#7c7c4e', riet: '#a49668', blad: '#7b6a58', rietk: '#cabb94', heidek: '#6e5648', graan: '#8c7e5a' },
};
// Gevelplaat voor de stad: vier vakken van 2,9 × 3 m per verdieping. Doorzichtig wordt muur, de rest is kozijn, deur of pui. Naast de kleur een masker: r opening, g glas, b licht
function gevelPlaat() {
  const W = 2048, H = 1024, k = document.createElement('canvas'), m = document.createElement('canvas'); k.width = m.width = W; k.height = m.height = H; const x = k.getContext('2d'), y = m.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, W, H);
  const R = (c, kl, a, b, w, h) => { c.fillStyle = kl; c.fillRect(a, b, w, h); }, glas = (a, b, w, h, l, o = {}) => { const g = x.createLinearGradient(0, b, 0, b + h); g.addColorStop(0, '#3c4c58'); g.addColorStop(.5, '#1c262e'); g.addColorStop(1, '#141b20'); x.fillStyle = g; x.fillRect(a, b, w, h); R(y, `rgb(255,255,${l ? 255 : 0})`, a, b, w, h);
      if (o.gordijn) for (const [p, q] of [[0, .2], [.8, .2]]) for (let i = 0; i < 9; i++) R(x, i % 2 ? '#d8d2c4' : '#b9b2a2', a + w * (p + q * i / 9), b, w * q / 9 + 1, h * o.gordijn); if (o.vitrage) { R(x, 'rgba(226,224,214,.55)', a, b + h * .52, w, h * .48); for (let i = 0; i < w; i += 7) R(x, 'rgba(255,255,255,.12)', a + i, b + h * .52, 3, h * .48); } if (o.rol) { for (let i = 0; i < h * o.rol; i += 7) { R(x, '#cfc8b6', a, b + i, w, 6); R(x, '#a59e8c', a, b + i + 5, w, 2); } } if (o.plant) for (let i = 0; i < 26; i++) { x.fillStyle = ['#2f5a2a', '#47763a', '#24461f'][i % 3]; x.beginPath(); x.ellipse(a + w * (.15 + .7 * (i * .618 % 1)), b + h - 8 - (i * 13) % 40, 5 + i % 6, 15 + i % 9, i, 0, 7); x.fill(); } R(x, 'rgba(0,0,0,.35)', a, b, w, 7); },
    kozijn = (a, b, w, h, kl, verd, l, o) => { R(y, '#f00', a, b, w, h); R(x, kl, a, b, w, h); R(x, 'rgba(0,0,0,.22)', a, b + h - 4, w, 4); const t = 13, rij = verd.length; let yy = b + t; const hh = h - t * (rij + 1); verd.forEach(([d, n]) => { const H1 = hh * d, ww = (w - t * (n + 1)) / n; for (let i = 0; i < n; i++) { glas(a + t + i * (ww + t), yy, ww, H1, l, H1 > hh * .5 ? o : {}); R(x, 'rgba(255,255,255,.55)', a + t + i * (ww + t) - 2, yy, 2, H1); R(x, 'rgba(0,0,0,.4)', a + t + i * (ww + t) + ww, yy, 2, H1); } yy += H1 + t; }); },
    latei = (a, b, w) => { for (let i = 0; i < w / 11; i++) R(x, ['#8a5a48', '#7a4c3c', '#946454'][i * 7 % 3], a + i * 11, b - 36, 9.5, 35); for (let i = 0; i <= w / 11; i++) R(x, '#a39c92', a + i * 11 - 1.5, b - 36, 1.6, 35); }, dorpel = (a, b, w) => { R(x, '#c8c2b4', a - 12, b, w + 24, 15); R(x, '#8c867a', a - 12, b + 12, w + 24, 5); R(x, '#3c3630', a - 10, b + 17, w + 20, 4); }, raam = (a, b, w, h, kl, verd, l, o = {}) => { latei(a - 8, b, w + 16); kozijn(a, b, w, h, kl, verd, l, o); dorpel(a, b + h, w); },
    deur = (a, b, w, h, kl, dk) => { latei(a - 8, b, w + 16); R(y, '#f00', a, b, w, h); R(x, '#ece8dc', a, b, w, h); glas(a + 12, b + 12, w - 24, 58, 1); const X = a + 12, Y = b + 82, w1 = w - 24, h1 = h - 82; R(x, kl, X, Y, w1, h1); for (const [p, q] of [[.05, .36], [.5, .42]]) { R(x, dk, X + 20, Y + h1 * p + 10, w1 - 40, h1 * q); R(x, kl, X + 26, Y + h1 * p + 16, w1 - 52, h1 * q - 12); R(x, 'rgba(255,255,255,.16)', X + 26, Y + h1 * p + h1 * q + 2, w1 - 52, 3); } glas(X + 40, Y + h1 * .05 + 30, w1 - 80, h1 * .36 - 44, 1); R(x, '#d8b860', X + w1 * .3, Y + h1 * .47, w1 * .4, 9); x.fillStyle = '#e6cc80'; x.beginPath(); x.arc(X + w1 - 16, Y + h1 * .5, 7, 0, 7); x.fill(); R(x, '#8f8a80', a - 14, b + h - 8, w + 28, 8); };
  const wit = '#f0ece0', V = 512; // boven
  raam(150, 110, 212, 290, wit, [[.3, 1], [.7, 1]], 1, { gordijn: 1 }); raam(V + 96, 110, 320, 290, wit, [[.28, 3], [.72, 3]], 0, { vitrage: 1 }); raam(V * 2 + 150, 110, 212, 290, '#2c4438', [[.5, 1], [.5, 1]], 1, { rol: .4 }); raam(V * 3 + 60, 110, 160, 290, wit, [[.3, 1], [.7, 1]], 1, { gordijn: 1 }); raam(V * 3 + 292, 110, 160, 290, wit, [[.3, 1], [.7, 1]], 0, { gordijn: 1 });
  for (let v = 0; v < 4; v++) { R(x, '#c9c3b5', v * V, V - 14, V, 14); R(x, '#8d877b', v * V, V - 3, V, 4); } // band tussen de verdiepingen
  // onder
  const o = V; raam(40, o + 126, 214, 270, wit, [[.24, 2], [.76, 1]], 1, { gordijn: 1, plant: 1 }); deur(318, o + 92, 150, 420, '#1f4a3a', '#15352a');
  raam(V + 70, o + 126, 372, 270, wit, [[.24, 3], [.76, 1]], 1, { plant: 1, gordijn: 1 });
  { const a = V * 2, b = o; R(x, '#26302f', a + 14, b + 58, V - 28, 454); R(y, '#f00', a + 40, b + 150, V - 80, 362); R(x, '#26302f', a + 40, b + 150, V - 80, 362); glas(a + 52, b + 162, 236, 270, 1); for (let i = 0; i < 15; i++) R(x, ['#c8583c', '#e0b050', '#5a8a9c', '#d8d2c0', '#7a9a58'][i % 5], a + 66 + (i % 8) * 27, b + 300 + (i / 8 | 0) * 62 + i % 3 * 7, 20, 40 - i % 3 * 7); R(x, '#8a6a48', a + 52, b + 341, 236, 6); R(x, '#8a6a48', a + 52, b + 402, 236, 6); R(x, '#26302f', a + 52, b + 432, 236, 80); glas(a + 306, b + 162, 154, 300, 1); R(x, '#d8d4c8', a + 318, b + 300, 8, 60); R(x, '#a8322c', a + 14, b + 58, V - 28, 82); R(x, '#f2ead6', a + 14, b + 134, V - 28, 6); x.fillStyle = '#f6efdc'; x.font = '800 50px Overpass, Arial, sans-serif'; x.textAlign = 'center'; x.fillText('Boeken & Zo', a + V / 2, b + 117); }
  deur(V * 3 + 44, o + 92, 150, 420, '#7c2420', '#591712'); raam(V * 3 + 258, o + 126, 200, 270, wit, [[.24, 2], [.76, 1]], 0, { rol: .55 });
  const T = (c, s) => { const t = new THREE.CanvasTexture(c); if (s) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }; return [T(k, 1), T(m)];
}
const gevelZij = () => { const m = new THREE.MeshLambertMaterial({ map: plaat('baksteen'), vertexColors: true, side: THREE.DoubleSide, color: new THREE.Color(1.5, 1.5, 1.5) }); m.onBeforeCompile = s => { s.fragmentShader = RELIEF + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n gH = dot(sampledDiffuseColor.rgb, vec3(.33)) * .03;').replace('#include <normal_fragment_maps>', RELIEF_N); }; m.customProgramCacheKey = () => 'gevelzij'; return m; };
function tex(w, h, f, rep = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
let sd = 7; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };

export { licht };
const FLUIT = [[84, 300], [204, 240], [318, 335], [430, 262]]; // plek van de grote schermen in het plaatje
const TULP = ['#d8242c', '#f2c81e', '#f08ab0', '#f6f2ea', '#7a3a9a', '#f07a24'];
export const HOEVEN = [[880, -1480, .4], [2180, -1650, 1.1], [1080, -2230, .2], [1760, -2260, 1.4], [1250, 1330, .7], [950, 1700, 1.2], [-620, 1750, .5], [-660, 2100, 1.3], [400, 2200, .2], [2250, 620, 1], [1650, 420, .5], [-620, 40, .3], [-330, -500, 1.2], [330, 300, .2], [-650, 960, 1.4], [150, 1080, .5], [600, 1250, .9]]; // boerderijen: x, z, draai
const molenDraai = molen.draai;
export const EXTRA = [], OPEN = []; // aanbouw uit andere bestanden, en plekken waar geen boom mag staan
export class World {
  constructor(scene, laag, ren) {
    this.ren = ren; this.scene = scene; this.laag = laag; this.bomen = []; this.vak = new Map(); this.daken = []; this.palen = []; this.struiken = []; this.obst = []; this.muren = []; this.straal = new THREE.Raycaster();
    this.g = new THREE.Group(); scene.add(this.g);
    this.maakTexturen(); this.terrein(); this.water(); this.sloten(); this.begroeiing(); this.wegen(); this.gebouwen(); this.paaltjes(); this.dieren(); this.nabij(); pad.bouwPaden(this, grond, (x, z) => nat(x, z) || opWeg(x, z) || slootDip(x, z) > .02 || dekHoogte(x, z) > grond(x, z)); this.kaal = new Set(); this.binnen = new Binnen(this); for (const e of this.binnen.L) for (let a = -e.hw - .4; a <= e.hw + .4; a += .4) for (let b = -e.hd - .4; b <= e.hd + 2.4; b += .4) { const [x, z] = e.W(a, b); this.kaal.add(Math.round(x * 2) * 16384 + Math.round(z * 2)); } this.aankleding = new Aankleding(this); for (const f of EXTRA) f(this); this.botsvakken(); this.bundel();
  }
  maakTexturen() {
    const grijs = l => `rgb(${l},${l},${l * .92 | 0})`;
    const steel = (x, X, Y0, Y1, k = '#5f7f3a') => { x.strokeStyle = k; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X + (R() - .5) * 8, Y0); x.quadraticCurveTo(X, (Y0 + Y1) / 2, X, Y1); x.stroke(); }, stip = (x, X, Y, r, k) => { x.fillStyle = k; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
    this.tFluit = tex(512, 768, x => { // fluitenkruid: dun vertakte stengels, varenachtig blad en losse schermpjes
      const lijn = (a, b, c, d, w, k, bocht = 0) => { x.strokeStyle = k; x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + c) / 2 + bocht, (b + d) / 2, c, d); x.stroke(); };
      const blad = (X, Y, h, l) => { const c = Math.cos(h), s = Math.sin(h); lijn(X, Y, X + c * l, Y + s * l, 3, '#4c6e34'); for (let i = 2; i < 11; i++) for (const q of [-1, 1]) { const u = i / 11, m = l * .42 * (1 - u) + 6, a = h + q * 1.05, bx = X + c * l * u, by = Y + s * l * u; lijn(bx, by, bx + Math.cos(a) * m, by + Math.sin(a) * m, 2.6, '#4f7436'); for (let k = 1; k < 5; k++) for (const r of [-1, 1]) { const e = k / 5, ex = bx + Math.cos(a) * m * e, ey = by + Math.sin(a) * m * e, z = a + r * .9; lijn(ex, ey, ex + Math.cos(z) * m * .3 * (1.1 - e), ey + Math.sin(z) * m * .3 * (1.1 - e), 4, i % 2 ? '#5d8440' : '#527838'); } } };
      const scherm = (X, Y, r) => { for (let k = 0; k < 9; k++) { const t = (k - 4) / 4, a = X + t * r, b = Y - r * .42 * (1 - t * t * .75) + (k % 2) * 4; lijn(X, Y, a, b, 1.8, '#7f9a58', t * 5); for (let q = 0; q < 15; q++) { const u = a + (R() - .5) * r * .3, v = b + (R() - .5) * r * .16; stip(x, u, v, 1.6 + R() * 1.7, q % 4 ? '#eeeee4' : '#d3d8c4'); } } };
      for (let i = 0; i < 4; i++) for (let k = 0; k < 11; k++) { const a = k * 2.4, r = k ? 14 + 40 * Math.sqrt(k / 11) : 0; for (let q = 0; q < 26; q++) stip(x, 64 + i * 128 + Math.cos(a) * r + (R() - .5) * 19, 62 + Math.sin(a) * r + (R() - .5) * 19, 1.6 + R() * 1.7, q % 4 ? '#eeeee4' : '#cfd6bc'); } // bovenin: de schermen van boven gezien
      for (let i = 0; i < 4; i++) { const [X, Y] = FLUIT[i], B = X + (R() - .5) * 50; for (let k = 0; k < 3; k++) blad(B + (R() - .5) * 16, 740 - k * 85 - R() * 40, (k + i) % 2 ? -.35 - R() * .4 : -2.8 + R() * .4, 105 - k * 16); lijn(B, 768, X, Y, 5, '#5c7a3e', (R() - .5) * 20); scherm(X, Y - 18, 50 + R() * 14); lijn(X, Y, X, Y - 18, 3, '#6d8a48'); for (const s of [-1, 1]) { const u = Y + 60 + R() * 90, a = Math.min(462, Math.max(50, X + s * (48 + R() * 26))), b = u - 90 - R() * 50; lijn(X + (B - X) * (u - Y) / (768 - Y), u, a, b, 3, '#658444', s * 9); scherm(a, b, 30 + R() * 14); } }
    }, false);
    this.tTulp = tex(512, 384, x => { for (let i = 0; i < 9; i++) { const X = 34 + i * 54 + R() * 14, Y = 62 + R() * 62, g = ['#6d8f58', '#5f8a50', '#7a9c62'][i % 3]; x.strokeStyle = '#7c9a60'; x.lineWidth = 6; x.beginPath(); x.moveTo(X + (R() - .5) * 16, 384); x.quadraticCurveTo(X + 4, 220, X, Y + 28); x.stroke(); for (const s of [-1, 1]) { const a = X + s * (20 + R() * 12), b = 190 + R() * 60; x.fillStyle = s > 0 ? g : '#56804a'; x.beginPath(); x.moveTo(X - 7, 384); x.quadraticCurveTo(X + s * 4, 270, a, b); x.quadraticCurveTo(X + s * 26, 300, X + 7, 384); x.fill(); }
      for (const [o, w, k] of [[-10, 15, '#dedede'], [10, 15, '#e6e6e6'], [0, 16, '#ffffff']]) { x.fillStyle = k; x.beginPath(); x.moveTo(X + o * .5, Y + 40); x.bezierCurveTo(X + o - w * 1.25, Y + 30, X + o - w, Y - 16, X + o * 1.1, Y - 36); x.bezierCurveTo(X + o + w, Y - 16, X + o + w * 1.25, Y + 30, X + o * .5, Y + 40); x.fill(); } x.strokeStyle = 'rgba(0,0,0,.1)'; x.lineWidth = 2; for (const o of [-6, 0, 6]) { x.beginPath(); x.moveTo(X + o * .4, Y + 32); x.quadraticCurveTo(X + o, Y, X + o * .5, Y - 24); x.stroke(); } } }, false);
    this.tHeide = tex(128, 128, x => { for (let i = 0; i < 40; i++) { const a = 8 + R() * 112, t = 10 + R() * 50; x.strokeStyle = '#a89a88'; x.lineWidth = 2; x.beginPath(); x.moveTo(64 + (a - 64) * .4, 128); x.lineTo(a, t); x.stroke(); for (let k = 0; k < 9; k++) { x.fillStyle = grijs(170 + R() * 85 | 0); x.beginPath(); x.arc(a + (R() - .5) * 9, t + R() * 40, 2.6, 0, 7); x.fill(); } } }, false);
  }
  kleur(z, x, y, S, uit) {
    const k = this.pal, n = fbm(x / 34, y / 34), h = grond(x, y), n2 = noise(x / 9, y / 9);
    const m = (a, b, t) => uit.copy(a).lerp(b, cl(t));
    if (bijGracht(x, y, 5)) return m(k.steen, k.gras, n2 * .1);
    switch (z) {
      case 'zee': return m(k.zand, k.nat, .8);
      case 'strand': return m(k.zand, k.nat, ss(1, .35, h));
      case 'duin': return m(k.zand, k.duin, ss(.36, .56, n) * ss(2.2, 3.4, h));
      case 'wad': return m(k.slik, k.nat2, ss(.1, -.1, h) + n2 * .2);
      case 'plas': return uit.copy(k.modder);
      case 'riet': return m(k.riet, k.modder, .25 + n2 * .3);
      case 'bos': return m(k.bos, k.gras, ss(.5, .75, n) * .7);
      case 'naald': return m(k.naaldg, k.bos, n);
      case 'veen': return h < .28 ? m(k.veenn, k.veen, cl(h * 3)) : m(k.veen, k.veeng, ss(.35, .65, n * .6 + n2 * .4));
      case 'heide': return n > .64 && n2 > .4 ? m(k.zand, k.heide2, .3) : m(k.heide, k.heide2, ss(.4, .62, n));
      case 'park': case 'dorp': return m(k.gras, k.gras2, n);
      case 'stad': return m(k.steen, k.gras, STADRIJ.some(b => x > b.x0 - 9 && x < b.x1 + 9 && y > b.z0 - 9 && y < b.z1 + 9) || Math.max(Math.abs(x - STAD.x), Math.abs(y - STAD.z)) < 88 ? n2 * .1 : .75);
      case 'haven': return h > .3 ? m(k.steen, k.zand, n2 * .4) : m(k.nat2, k.steen, .4);
      case 'akker': { const v = hash(Math.floor((x + n * 6) / 115), Math.floor(y / 150)); return v < .4 ? m(k.akker, k.modder, .1 + n2 * .15) : v < .75 ? m(k.akker2, k.gras2, n * .4) : pad.tulpT(this.maand, v) ? uit.set(TULP[((Math.floor(x / 15) % 6) + 6) % 6]).lerp(k.modder, .45).lerp(k.gras, .66) : m(k.gras, k.gras2, n); }
      case 'heuvel': if (inDal(x, y)) { const b = beekBij(x, y); if (b && b.d < 5) return m(k.modder, k.nat, .5); return m(k.gras, k.gras2, n + n2 * .2 - (b ? .35 : 0)); } if (Math.hypot(x - GROEVE[0], y - GROEVE[1]) < GROEVE[2] + 14 && h < 30) return m(k.mergel, k.zand, n2 * .6); return m(k.gras, k.gras2, n + n2 * .2);
      default: { const v = hash(Math.floor((x + 700) / 90), Math.floor(y / 220)); m(k.gras, k.gras2, v * .8 + n * .4); return uit; }
    }
  }
  gewicht(z, x, y, h, uit, o) { // aandeel gras, blad, zand, aarde
    const n = fbm(x / 34, y / 34); let g = 1, b = 0, s = 0, a = 0;
    if (bijGracht(x, y, 5)) { g = 0; a = 2; } else if (z === 'haven' && h > 1.7 && x > -960 && y > 428) { g = 0; a = 2; } else if (z === 'zee' || z === 'strand' || z === 'haven') { g = 0; s = 1; } else if (z === 'duin') { g = ss(.36, .56, n) * ss(2.2, 3.4, h) * .9; s = 1 - g; } else if (z === 'wad' || z === 'plas') { g = 0; s = .35; a = .65; } else if (z === 'riet') { g = .5; a = .5; } else if (z === 'veen') { g = .5 + n * .3; a = .5 - n * .3; } else if (z === 'bos') { g = ss(.5, .75, n) * .8; b = 1 - g; } else if (z === 'naald') { g = ss(.6, .8, n) * .5; b = .45; a = .55 - g * .5; } else if (z === 'heide') { g = .45; a = .55; } else if (z === 'stad') { const st = STADRIJ.some(b => x > b.x0 - 9 && x < b.x1 + 9 && y > b.z0 - 9 && y < b.z1 + 9) || Math.max(Math.abs(x - STAD.x), Math.abs(y - STAD.z)) < 88; g = st ? 0 : .8; a = st ? 2 : .2; }
    else if (z === 'akker') { const v = hash(Math.floor((x + n * 6) / 115), Math.floor(y / 150)); if (v < .4) { g = 0; a = 1; } else if (v < .75) { g = .4; a = .6; } } else if (z === 'heuvel' && Math.hypot(x - GROEVE[0], y - GROEVE[1]) < GROEVE[2] + 14 && h < 30) { g = 0; s = .6; a = .4; }
    if (z === 'heuvel' && inDal(x, y)) { const q = beekBij(x, y); if (q && q.d < 6.5) { const k = ss(6.5, 4, q.d); g *= 1 - k; a += k * .5; s += k * .5; } }
    if (h < .25 && g) { const k = ss(.25, -.05, h) * g; g -= k; a += k; } if (o) { const k = ss(.1, .5, o); g *= 1 - k; b *= 1 - k; a += k; } uit.push(g, b, s, a);
  }
  terrein() {
    this.chunks = []; const K = 16, S = N / K, snee = new Set(); for (const s of sloten) for (let z = s.z0; z < s.z1; z += CEL) { const j = Math.round((z + HALF) / CEL), i = Math.round((s.x + HALF) / CEL); snee.add(j * N + i).add(j * N + i - 1); } this.mGrond = grondMat();
    for (let cj = 0; cj < K; cj++) for (let ci = 0; ci < K; ci++) {
      const p = [], u = [], ix = [], nn = [], aw = [];
      for (let j = 0; j <= S; j++) for (let i = 0; i <= S; i++) {
        const gi = ci * S + i, gj = cj * S + j, x = gi * CEL - HALF, z = gj * CEL - HALF; p.push(x, H[gj * (N + 1) + gi], z); u.push(x / 7, z / 7); this.gewicht(ZV[gj * (N + 1) + gi], x, z, H[gj * (N + 1) + gi], aw);
        const h = (a, b) => H[cl(b, 0, N) * (N + 1) + cl(a, 0, N)], dx = h(gi + 1, gj) - h(gi - 1, gj), dz = h(gi, gj + 1) - h(gi, gj - 1), l = Math.hypot(dx, 2 * CEL, dz); nn.push(-dx / l, 2 * CEL / l, -dz / l);
      }
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { if (snee.has((cj * S + j) * N + ci * S + i)) continue; const a = j * (S + 1) + i, b = a + 1, c = a + S + 1; ix.push(a, c, b, b, c, c + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('aG', new THREE.Float32BufferAttribute(aw, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.length), 3)); g.setIndex(ix);
      const m = new THREE.Mesh(g, this.mGrond); m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.i = [ci * S, cj * S]; g.computeBoundingSphere(); this.ver(m, 2000); this.g.add(m); this.chunks.push(m);
    }
  }
  seizoen(S, vroeg = false, maand = this.maand ?? 5) { this.vroeg = vroeg; this.maand = maand; ijs.hard = maand === 1 ? 1 : 0; pad.blad.uBlad.value = { 10: .55, 11: 1, 12: .8, 1: .5, 2: .4 }[maand] ?? 0;  const B = vroeg ? 'W' : S; // B: hoe de bomen erbij staan
    const k = this.pal = {}; for (const [a, b] of Object.entries({ ...KL[S], zand: '#dcc99c', nat: '#a8946c', slik: '#8a7c64', nat2: '#6c6452', duin: S === 'W' ? '#9c9660' : '#8f9a58', modder: '#5a4c38', veen: { L: '#8a7a4c', Z: '#7a7844', H: '#94703c', W: '#8a7450' }[S], veeng: { L: '#7d7f42', Z: '#6d7a3c', H: '#7e6a3a', W: '#7a6c48' }[S], veenn: '#3c3424', naaldg: '#6e5a3c', mergel: '#e6d9b0', steen: '#a39c92' })) k[a] = C(b);
    if (pad.paars(maand)) { k.heide = C('#85697a'); k.heidek = C('#a67d9e'); k.heide2 = C('#86704e'); } else if (S === 'Z' || S === 'H') { k.heide = C(S === 'Z' ? '#6c6848' : '#74564a'); k.heidek = C(S === 'Z' ? '#86845a' : '#8a6654'); }
    const c = new THREE.Color(), oe = C(S === 'W' ? '#6d6a44' : '#5d7034'), mo = C('#43392a'); for (const m of this.chunks) { const p = m.geometry.attributes.position, q = m.geometry.attributes.color, rij = m.userData.i, w = N / 16 + 1; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const gz = rij ? ZV[(rij[1] + (i / w | 0)) * (N + 1) + rij[0] + i % w] : 'weiland'; this.kleur(rij ? ZV[(rij[1] + (i / w | 0)) * (N + 1) + rij[0] + i % w] : 'weiland', x, z, S, c); { const t = land.grasTint(gz, x, z); c.r *= t[0]; c.g *= t[1]; c.b *= t[2]; } if (!rij) { const o = m.userData.o[i]; if (o > .02) c.lerp(oe, .75).lerp(mo, cl(o * 1.6 - .25)); } const v = 1.06 + (noise(x / 5, z / 5) - .5) * .14; q.setXYZ(i, c.r * v, c.g * v, c.b * v); } q.needsUpdate = true; }
    const M = this.mat, gm = k.gras.clone().lerp(k.gras2, .5); halmKleur(M.gras, 'gras', gm, S === 'W' ? .66 : S === 'H' ? .68 : .74, S === 'W' ? 1.15 : S === 'H' ? 1 : .8); halmKleur(M.riet, 'riet', k.rietk, S === 'Z' ? .6 : S === 'L' ? .68 : .76); halmKleur(M.helm, 'helm', C(S === 'W' ? '#9a8f66' : '#7f8c58'), .72); halmKleur(M.graan, 'graan', k.graan, .95); M.heide.color.copy(k.heidek); this.bomenG.seizoen(B).then(() => this.bomenG.S === B && this.aankleding && this.aankleding.seizoen(B, this.bomenG.mLoof.map));
    this.S = S; this.bolKleur?.(maand); this.nabijKey = null; for (const q of this.ringen ?? []) q.cel.clear();
  }
  water() {
    this.mWater = waterMat(H, N, HALF); this.mSloot = waterMat(null, N, HALF);
    const X = [-5000, -2400, -1000, -960, -920, -880, -840, -800, -760, -720, -680, -640, 0, 640, 670, 700, 730, 760, 2400, 5000], Z = [-5000, -2400, -1005, -995, -985, 0, 2400, 5000], wp = [], wi = []; Z.forEach((z, j) => X.forEach((x, i) => { wp.push(x, 0, z); if (i && j) { const a = j * X.length + i; wi.push(a - X.length - 1, a - 1, a - X.length, a - X.length, a - 1, a); } })); const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setIndex(wi); const m = new THREE.Mesh(wg, this.mWater); m.frustumCulled = false; this.g.add(m); this.waterMesh = m;
    const s = this.schuim = []; const t = tex(256, 32, (x) => { for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(255,255,255,${R() * .7})`; x.beginPath(); x.arc(R() * 256, 16 + (R() - .5) * 22 * R(), 1 + R() * 3, 0, 7); x.fill(); } }); t.repeat.set(60, 1);
    for (let i = 0; i < 4; i++) { const p = [], u = [], ix = []; for (let k = 0; k <= 238; k++) { const z = -1170 + k * 15; let x = -1100; while (grond(x, z) < 0 && x < -900) x += 2; for (const o of [-2.2, 2.2]) { p.push(x + o, z > 380 && z < 600 ? -9 : 0, z); u.push(k / 200, (o + 2.2) / 4.4); } if (k) { const a = k * 2; ix.push(a - 2, a, a - 1, a - 1, a, a + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); const q = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide })); q.position.y = .16; q.frustumCulled = false; this.g.add(q); s.push(q); }
  }
  strook(delen, mat) { // delen: lijst van [x,z][] met breedte
    const p = [], u = [], ix = []; for (const { pts, w, y } of delen) { const o = p.length / 3; pts.forEach(([x, z], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (const s of [-1, 1]) { const X = x + nx * w * s, Z = z + nz * w * s; p.push(X, y(X, Z), Z); u.push(s * .5 + .5, i); } if (i) { const k = o + i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); this.g.add(m); return m;
  }
  sloten() {
    const O = [-7.5, -2.75, -2.05, -1.25, 0, 1.25, 2.05, 2.75, 7.5], wat = []; this.sloot = [];
    for (const s of sloten) { const heel = []; for (let z = s.z0; z <= s.z1; z += CEL) heel.push([s.x, z]); this.sloot.push(heel);
      for (let a = 0; a < heel.length - 1; a += 40) { const d = heel.slice(a, a + 41), p = [], u = [], ix = [], ov = [], aw = []; d.forEach(([x, z], r) => { O.forEach((o, k) => { const q = slootDip(x + o * .9999, z); p.push(x + o, vlak(x + o, z) - q * 1.05, z); ov.push(q); u.push((x + o) / 7, z / 7); this.gewicht('weiland', x + o, z, 1, aw, q); if (r && k) { const e = r * 9 + k; ix.push(e - 10, e - 1, e - 9, e - 9, e - 1, e); } }); });
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aG', new THREE.Float32BufferAttribute(aw, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.length), 3)); g.setIndex(ix); g.computeVertexNormals(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, this.mGrond); m.receiveShadow = true; m.userData.o = ov; this.ver(m, 1500); this.g.add(m); this.chunks.push(m); }
      wat.push({ pts: heel, w: 1.9, y: (x, z) => vlak(s.x, z) - .52 }); }
    this.stilWater = [this.strook(wat, this.mSloot)];
  }
  // ───── planten ─────
  fluit(w, h) { // staande planten met de bloemschermen als platte schijfjes erop, zodat ze ook van boven kloppen
    const g = this.kruis(w, h * 5 / 6), P = [...g.attributes.position.array], N2 = [...g.attributes.normal.array], U = [...g.attributes.uv.array].map((v, i) => i % 2 ? v * 5 / 6 : v), I = [...g.index.array];
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const a = k * Math.PI / 2 + .3, t = FLUIT[i][0] / 512 - .5, x = Math.cos(a) * w * t, z = Math.sin(a) * w * t, y = h * (768 - FLUIT[i][1] + 38) / 768, r = .1, o = P.length / 3; for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x + p * r, y - (p * .012), z + q * r); N2.push(0, 1, 0); U.push((64 + i * 128 + p * 62) / 512, 1 - (64 + q * 62) / 768); } I.push(o, o + 2, o + 1, o, o + 3, o + 2); }
    const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(N2, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); m.setIndex(I); return m;
  }
  kruis(w, h, n = 2) { const p = [], nn = [], u = [], ix = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI + .3, c = Math.cos(a) * w / 2, s = Math.sin(a) * w / 2, o = p.length / 3; p.push(-c, 0, -s, c, 0, s, c, h, s, -c, h, -s); for (let k = 0; k < 4; k++) nn.push(0, 1, 0); u.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(o, o + 1, o + 2, o, o + 2, o + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; }
  begroeiing() {
    const los = { los: 1 }, hal = plaat('halmen', los), M = this.mat = { riet: groen(hal, .035), heide: groen(this.tHeide, .03, {}, { rand: this.laag ? 32 : 46 }), gras: groen(hal, .12, {}, { laag: 1, rand: this.laag ? 32 : 46, zacht: 1 }), helm: groen(hal, .1, {}, { rand: this.laag ? 32 : 46 }), graan: groen(hal, .06, {}, { laag: 1, rand: this.laag ? 32 : 46 }), flora: flora.bloemMat({ rand: this.laag ? 32 : 46 }), fluit: groen(this.tFluit, .06, {}, { rand: this.laag ? 32 : 46 }), tulp: groen(this.tTulp, .04, {}, { rand: this.laag ? 32 : 46, bloei: 1 }) }; { const rv = { rand: this.laag ? 115 : 180, binnen: this.laag ? 32 : 46 }; this.matVer = { heide: groen(this.tHeide, .03, {}, rv), gras: groen(hal, .1, {}, { ...rv, zacht: 1 }), helm: groen(hal, .1, {}, rv), graan: groen(hal, .06, {}, rv), flora: flora.bloemMat(rv), fluit: groen(this.tFluit, .06, {}, rv), tulp: groen(this.tTulp, .04, {}, { ...rv, bloei: 1 }) }; for (const k in this.matVer) this.matVer[k].color = M[k].color; }
    this.bomenG = new Bomen(this.ren, this.g, this.laag);
    const zet = (t, x, z, s) => { const y = grond(x, z) - .08, K = KROON[t], v = .82 + hash(x * 9, z * 9) * .34, b = { t, x, z, y, s, r: K.r * s, cy: y + K.cy * s, ch: K.ch * s, sr: K.sr * s, h: R() * 7, m: this.bomenG.kies(t === 'struik' && ['duin', 'strand'].includes(zone(x, z)) && hash(z, x) < .8 ? 'duin' : t, hash(x * 3, z * 5)), k: [v * (.94 + hash(z, x) * .16), v, v * .92] }; this.bomen.push(b); const q = Math.floor(x / 20) + ',' + Math.floor(z / 20); (this.vak.get(q) ?? this.vak.set(q, []).get(q)).push(b); };
    const vrij = [...PLEKKEN.map(p => [p.x, p.z]), ...OPEN, [STEEN[0], STEEN[1]], [STEEN[0] - 18, STEEN[1]], BOOTHUIS, BRON, ...GEHEIM.slice(1, 4).map(g => [g.x, g.z])], rij = (x, z, m) => STADRIJ.some(b => x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m);
    for (let z = -HALF; z < HALF; z += 7) for (let x = -HALF; x < HALF; x += 7) {
      const a = hash(x, z), X = x + (hash(z, x) - .5) * 6, Z = z + (hash(x + 5, z) - .5) * 6; if (opWeg(X, Z) || grond(X, Z) < .12) continue; const g = zone(X, Z), n = noise(X / 45, Z / 45), s = .75 + hash(x, z + 9) * .55; if (vrij.some(p => Math.hypot(p[0] - X, p[1] - Z) < 11) || pad.padBij(X, Z) < 1.3 || bijGracht(X, Z, 2) || Math.abs(X - PARK.x) < 33 && Math.abs(Math.abs(Z - GRACHTZ) - 24) < 12) continue;
      if (g === 'bos') { if (a < .4 && n > .25) zet(a < .07 ? 'berk' : a < .19 ? 'beuk' : 'loof', X, Z, s * (a < .19 && a > .07 ? 1.05 : 1.2)); else if (a > .87) zet('struik', X, Z, s * 1.3); }
      else if (g === 'naald') { if (a < .42 && n > .2) zet(a < .03 ? 'berk' : a < .03 + .3 * ss(.45, .62, noise(X / 90, Z / 90)) ? 'spar' : 'den', X, Z, s * 1.15); else if (a > .95) zet('struik', X, Z, s); }
      else if (g === 'veen') { if (a < .045 && n > .42) zet('berk', X, Z, s * .62); else if (a > .96) zet('struik', X, Z, s * .7); }
      else if (g === 'heide') { if (a < .014) zet(a < .009 ? 'vliegden' : 'berk', X, Z, s * (a < .009 ? 1.05 : .8)); else if (a > .965) zet('struik', X, Z, s * .75); }
      else if (g === 'duin') { if (a < .1 && n > .52) zet(a < .015 ? 'berk' : 'struik', X, Z, s * (a < .015 ? .65 : 1.15)); }
      else if (g === 'stad') { if (a < .05 && !rij(X, Z, 4) && Math.max(Math.abs(X - STAD.x), Math.abs(Z - STAD.z)) > 95) zet(a < .036 ? 'loof' : 'struik', X, Z, s * .8); }
      else if (g === 'park') parkBoom(X, Z, a, n, s, zet);
      else if (g === 'dorp') { if (a < .06) zet(a < .035 ? 'loof' : 'struik', X, Z, s * (a < .035 ? .8 : 1)); }
      else if (g === 'riet') { if (a < .018) zet(a < .008 ? 'wilg' : 'struik', X, Z, s * 1.1); }
      else if (g === 'rivier') { if (a < .03 && n > .45) zet(a < .02 ? 'wilg' : 'struik', X, Z, s * 1.3); }
      else if (g === 'heuvel' && inDal(X, Z)) { const b = beekBij(X, Z), bg = Math.hypot(X - 1955, Z - 1540) < 40 || Math.hypot(X - 1990, Z - 1500) < 40; if (b && b.d < 8 || bg || Math.hypot(X - VIJVER[0], Z - VIJVER[1]) < 38 || Math.hypot(X - 1890, Z - 1480) < 46) continue; const y = grond(X, Z), hel = Math.hypot(grond(X + 6, Z) - grond(X - 6, Z), grond(X, Z + 6) - grond(X, Z - 6)) / 12; if (hel > .55) continue; if (b && b.d < 17) { if (a < .16) zet(a < .1 ? 'wilg' : 'populier', X, Z, s * 1.05); else if (a > .9) zet('struik', X, Z, s); } else if (hel > .17 && n > .3 || n > .7) { if (a < .4) zet(a < .24 ? 'beuk' : a < .3 ? 'berk' : 'loof', X, Z, s); else if (a > .88) zet('struik', X, Z, s * 1.2); } else if (a > .984) zet('struik', X, Z, s * 1.2); }
      else if (g === 'heuvel') { if ((n > .66 && a < .4) || a < .006) zet(a < .1 ? 'beuk' : a < .27 ? 'loof' : 'struik', X, Z, s * 1.05); else if (a > .985) zet('struik', X, Z, s); }
      else if (g === 'weiland') { if (X > 640 && a > .9975) zet(a > .9985 ? 'wilg' : 'struik', X, Z, s); }
      else if (g === 'akker') { if (Math.abs(((Z % 150) + 150) % 150 - 3) < 4 && a < .5) zet(a < .1 ? 'loof' : 'struik', X, Z, s); }
    }
    this.sloot.forEach((s, i) => { if (i % 2) return; for (let k = 3; k < s.length - 2; k += 3) if (hash(i, k) < .55) zet('wilg', s[k][0] + 4.2, s[k][1], .85 + hash(k, i) * .3); });
    for (const [x, z] of LAAN) zet('loof', x, z, 1.5 + hash(z, x) * .25); // de oude eiken van de oprijlaan
    // bomenrijen langs de dorpsweg
    WEGEN[0].forEach(([x, z], i) => { if (i % 4 === 0 && x > -720 && x < 500 && Math.abs(x + 190) > 60) for (const s of [-8, 8]) if (!opWeg(x, z + s)) zet('loof', x, z + s, .85); });
    WEGEN[6].forEach(([x, z], i) => { if (i % 5 === 2 && x > -120 && x < 700) for (const s of [-8, 8]) if (!opWeg(x, z + s) && Math.hypot(x - 760, z - 960) > 30) zet('populier', x, z + s, .95); });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) { const x = 1938 + i * 8.5 + j * 1.6, z = 1516 + j * 8.5 - i * 1.6; if (!opWeg(x, z) && !opWeg(x + 4, z) && !opWeg(x - 4, z)) zet('appel', x, z, .92 + hash(i, j) * .2); } // hoogstamboomgaard
    for (const w of WEGEN.slice(-8)) w.forEach(([x, z], i) => { if (i % 5 === 3 && Math.max(Math.abs(x - STAD.x), Math.abs(z - STAD.z)) < 318) { const v = w[0][0] === w[1][0], s = i % 2 ? 5.6 : -5.6, X = v ? x + s : x, Z = v ? z : z + s; if (!opWeg(X + Math.sign(s) * (v ? 0 : 0), Z) || 1) if (!bijGracht(X, Z, 2) && ![-240, -80, 80, 240].some(o => Math.abs((v ? z - STAD.z : x - STAD.x) - o) < 10)) zet('berk', X, Z, .62); } });
    land.bomen(zet, vrij, { GROEVE, inDal }); zetDek(dekHoogte); oordBomen(zet);
    const d = new THREE.Object3D(), c = new THREE.Color(); this.im = []; this.bomenG.ver(this.bomen, hash, m => this.ver(m, 1900));
    // riet
    const rp = new Map(); const rg = halm('riet', 2.5, 2.6, 2, .25), stap = this.laag ? 2 : 1.6; this.rietrand = [];
    const rz = (x0, x1, z0, z1, f) => { for (let z = z0; z < z1; z += stap) for (let x = x0; x < x1; x += stap) { const X = x + (hash(x * 7, z * 7) - .5) * 2, Z = z + (hash(z * 7, x * 7) - .5) * 2, h = grond(X, Z); if (h < -.75 || !f(X, Z, h)) continue; const k = Math.floor(X / 130) + ',' + Math.floor(Z / 130); (rp.get(k) ?? rp.set(k, []).get(k)).push([X, h, Z]); } };
    rz(930, 2080, -2260, -1370, (x, z, h) => { const p = plasE(PLASSEN[1], x, z); if (opWeg(x, z) || Math.abs(x - 1500) < 3 + Math.max(0, -1440 - z) * .5 && z > -1560) return false; const o = p > .95 && p < 1.27 && noise(x / 26, z / 26) > (p < 1.02 ? .45 : .4); if (o && p < 1.06 && hash(x * 3, z * 3) < .2) this.rietrand.push([x, z]); return o; });
    rz(-240, 530, -780, -200, (x, z, h) => { const p = plasD(x, z); if (moerasD(x, z) < 1.05 && (noise(x / 9, z / 9) < .62 || h > .15 || [0, 1.4, -1.4].some(q => dekHoogte(x + q, z) > -9 || dekHoogte(x, z + q) > -9))) return false; if (Math.abs(x - HUT.x) < 26 - (z + 330) * .2 && z > -330 && Math.abs(x - HUT.x) < 34 || opWeg(x, z)) return z > -290 && Math.abs(x - HUT.x) > 7 && !opWeg(x, z) && z > -262; const o = p > .93 && p < 1.33 && noise(x / 22, z / 22) > (p < 1.02 ? .42 : .3); if (o && p < 1.06 && hash(x * 3, z * 3) < .25) this.rietrand.push([x, z]); return o; });
    for (const s of this.sloot) for (const [x, z0] of s) for (let q = 0; q < 5; q++) for (const e of [-1, 1]) { const z = z0 + q * 1.5 + hash(z0 + q, x + e) * 1.2, n = noise(x / 7 + e * 5, z / 26); if (n < .56 || slootDip(x, z) < .5) continue; const X = x + e * (1.5 + hash(z, x) * .5), k = Math.floor(X / 130) + ',' + Math.floor(z / 130); (rp.get(k) ?? rp.set(k, []).get(k)).push([X, grond(X, z) - .25, z, .42 + (n - .56) * 1.1]); }
    for (let x = -700; x < 2380; x += 3) for (const s of [-1, 1]) if (noise(x / 40, s * 9) > .55 && !BRUGGEN.some(b => Math.abs(x - b) < 14)) { const z = rivierZ(x) + s * (32 + hash(x, s) * 3), k = Math.floor(x / 130) + ',' + Math.floor(z / 130), h = grond(x, z); if (h < .6) (rp.get(k) ?? rp.set(k, []).get(k)).push([x, h, z]); }
    for (const L of rp.values()) { const im = new THREE.InstancedMesh(rg, M.riet, L.length); L.forEach(([x, y, z, kl = 1], i) => { d.position.set(x, y - .1, z); d.rotation.set(0, hash(x * 5, z * 5) * 7, 0); d.scale.set(kl < 1 ? .6 : 1, (.75 + hash(z * 5, x) * .5) * kl, kl < 1 ? .6 : 1); d.updateMatrix(); im.setMatrixAt(i, d.matrix); const v = .78 + hash(x, z * 2) * .35; im.setColorAt(i, c.setRGB(v, v, v)); }); im.computeBoundingSphere(); this.ver(im, this.laag ? 800 : 1100); this.g.add(im); this.im.push(im); }
  }
  ver(m, r1, r0 = 0) { const b = m.boundingSphere ?? m.geometry?.boundingSphere, c = b ? b.center : m.position; (this.afstand ??= []).push([m, c.x, c.z, r1, r0]); return m; } // zichtbaar tussen r0 en r1 meter
  bomenBij(x, z, r) { const o = []; for (let a = Math.floor((x - r) / 20); a <= Math.floor((x + r) / 20); a++) for (let b = Math.floor((z - r) / 20); b <= Math.floor((z + r) / 20); b++) for (const t of this.vak.get(a + ',' + b) ?? []) if ((t.x - x) ** 2 + (t.z - z) ** 2 < r * r) o.push(t); return o; }
  zicht(a, b, eigen) { // vrij zicht van a naar b? (kronen als ellipsoïde)
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dz); let blok = 0; const gezien = new Set();
    for (let s = 8; s < L - 1; s += 12) for (const t of this.bomenBij(a.x + dx * s / L, a.z + dz * s / L, 14)) { if (t === eigen || gezien.has(t)) continue; gezien.add(t); const u = cl(((t.x - a.x) * dx + (t.z - a.z) * dz) / (L * L)), px = a.x + dx * u - t.x, py = a.y + dy * u - t.cy, pz = a.z + dz * u - t.z, q = (px * px + pz * pz) / (t.r * t.r * .55) + py * py / (t.ch * t.ch * .55); if (q < 1) blok += this.S === 'W' && t.t !== 'den' && t.t !== 'spar' ? .3 : 1; if (px * px + pz * pz < t.sr * t.sr && py < 0) blok += 1; }
    if (blok >= 1) return false; const T = Math.hypot(L, dy); this.straal.set(a, new THREE.Vector3(dx / T, dy / T, dz / T)); this.straal.far = T - .35; if (this.straal.intersectObjects(this.dichtbij(a, T), false).length) return false; for (let s = 10; s < L; s += 10) { const u = s / L; if (u > .97) break; if (grond(a.x + dx * u, a.z + dz * u) > a.y + dy * u + .1) return false; } return true;
  }
  demping(a, b) { // hoeveel geluid blijft er onderweg hangen? 0 = open veld, 1 = dicht bos of een muur
    const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1; let n = 0; const G = new Set(); for (let s = 6; s < L; s += 14) for (const t of this.bomenBij(a.x + dx * s / L, a.z + dz * s / L, 12)) { if (G.has(t)) continue; G.add(t); const u = ((t.x - a.x) * dx + (t.z - a.z) * dz) / (L * L); if (u <= .02 || u >= 1 - 3 / L) continue; const q = Math.hypot(a.x + dx * u - t.x, a.z + dz * u - t.z); if (q < t.r * .8) n += t.t === 'struik' ? .1 : .17; } if (n < .8 && L < 220 && this.vrij(a, b) < .97) n += .6; return Math.min(1, n);
  }
  vrij(a, b) { const d = b.clone().sub(a), T = d.length(); if (T < .01) return 1; this.straal.set(a, d.multiplyScalar(1 / T)); this.straal.far = T + .3; const h = this.straal.intersectObjects(this.dichtbij(a, T), false)[0]; return h ? Math.max(.05, (h.distance - .3) / T) : 1; }
  dichtbij(a, T) { return this.muren.filter(m => { const e = m.matrixWorld.elements; return Math.hypot(e[12] - a.x, e[14] - a.z) < T + (m.userData.r ?? 14); }); }
  bundel() { // losse blokken samenvoegen tot één tekenopdracht per materiaal en vak
    const per = new Map(), L = [], fijn = new Set(this.fijn), gem = (this.afstand ?? []).filter(a => !fijn.has(a[0])); this.afstand = gem;
    const loop = (o, f) => { if (o === this.wieken) return; if (o.isMesh && o.geometry === this.unit && !Array.isArray(o.material)) { if (o.visible) L.push([o, f || fijn.has(o)]); return; } for (const c of o.children) loop(c, f || fijn.has(o)); }; loop(this.g, false);
    for (const [m, f] of L) { const e = m.matrixWorld.elements, k = m.material.uuid + f + Math.floor(e[12] / 300) + ',' + Math.floor(e[14] / 300); (per.get(k) ?? per.set(k, { f, a: [] }).get(k)).a.push(m); m.removeFromParent(); }
    for (const { f, a } of per.values()) { const q = new THREE.InstancedMesh(this.unit, a[0].material, a.length); a.forEach((m, i) => q.setMatrixAt(i, m.matrixWorld)); q.castShadow = !f; q.receiveShadow = true; q.computeBoundingSphere(); this.ver(q, f ? 260 + q.boundingSphere.radius : 1750); this.g.add(q); }
  }
  // ───── botsen: gedraaide blokken en cirkels in vakken van 16 m ─────
  rail(x, z, hx, hz, y0, y1, ry = 0) { (this.dicht ??= []).push({ x, z, c: Math.cos(ry), s: Math.sin(ry), hx, hz, y0, y1 }); }
  botsvakken() {
    this.g.updateMatrixWorld(true); this.los = []; this.bv = new Map(); const L = this.dicht ?? []; for (const m of this.muren) { if (m.geometry !== this.unit) continue; const e = m.matrixWorld.elements, sx = Math.hypot(e[0], e[1], e[2]), sy = Math.hypot(e[4], e[5], e[6]), sz = Math.hypot(e[8], e[9], e[10]); if (Math.abs(e[5]) / sy < .98) continue; L.push({ x: e[12], z: e[14], c: e[0] / sx, s: -e[2] / sx, hx: sx / 2, hz: sz / 2, y0: e[13] - sy / 2, y1: e[13] + sy / 2 }); }
    for (const [x, z, r] of this.obst) L.push({ x, z, r, y0: -9, y1: 99 }); for (const [x, z] of this.lantaarns) L.push({ x, z, r: .1, y0: -9, y1: 99 });
    for (const b of L) { const h = b.r ?? Math.hypot(b.hx, b.hz); for (let i = Math.floor((b.x - h) / 16); i <= (b.x + h) / 16; i++) for (let j = Math.floor((b.z - h) / 16); j <= (b.z + h) / 16; j++) { const k = i * 1024 + j; (this.bv.get(k) ?? this.bv.set(k, []).get(k)).push(b); } }
  }
  // Duwt een cirkel uit alles waar hij in zit. p: {x, z}, y: voethoogte. Geeft terug of er contact was
  duw(p, r, y, los = true) {
    let raak = false; for (let keer = 0; keer < 3; keer++) { let nu = false; const bij = []; for (let i = Math.floor((p.x - r) / 16); i <= Math.floor((p.x + r) / 16); i++) for (let j = Math.floor((p.z - r) / 16); j <= Math.floor((p.z + r) / 16); j++) bij.push(this.bv.get(i * 1024 + j) ?? []); if (los) bij.push(this.los);
      for (const L of bij) for (const b of L) { if (b.y0 > y + 1.75 || b.y1 < y + .45) continue; const dx = p.x - b.x, dz = p.z - b.z;
        if (b.r) { const d = Math.hypot(dx, dz), m = b.r + r; if (d >= m) continue; if (d < .001) p.x += m; else { p.x += dx * (m - d) / d; p.z += dz * (m - d) / d; } nu = true; continue; }
        const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c, qx = cl(lx, -b.hx, b.hx), qz = cl(lz, -b.hz, b.hz); let ex = lx - qx, ez = lz - qz, ux, uz; const d = Math.hypot(ex, ez); if (d >= r) continue;
        if (d > 1e-5) { ux = ex / d * (r - d); uz = ez / d * (r - d); } else { const a = b.hx - Math.abs(lx) + r, e = b.hz - Math.abs(lz) + r; if (a < e) { ux = (lx < 0 ? -1 : 1) * a; uz = 0; } else { ux = 0; uz = (lz < 0 ? -1 : 1) * e; } }
        p.x += ux * b.c + uz * b.s; p.z += -ux * b.s + uz * b.c; nu = true; }
      for (const t of this.bomenBij(p.x, p.z, r + .9)) { if (!t.sr || t.t === 'struik' && r < .5) continue; const dx = p.x - t.x, dz = p.z - t.z, d = Math.hypot(dx, dz) || .01, m = t.sr + r; if (d < m) { p.x += dx * (m - d) / d; p.z += dz * (m - d) / d; nu = true; } }
      if (!nu) return raak; raak = true; } return true;
  }
  botst(x, z, r, y = grond(x, z), los = true) { const p = { x, z }; this.duw(p, r, y, los); return Math.hypot(p.x - x, p.z - z) > .01; }
  // Dichtstbijzijnde plek waar je kunt staan
  vrijePlek(x, z, r = .34) { const goed = (a, b) => Math.abs(a) < HALF - 14 && Math.abs(b) < HALF - 14 && !nat(a, b) && !this.botst(a, b, r, loopHoogte(a, b)); if (goed(x, z)) return [x, z]; for (let d = .5; d < 400; d += d < 12 ? .5 : 4) for (let i = 0; i < 20; i++) { const a = x + Math.cos(i * .314) * d, b = z + Math.sin(i * .314) * d; if (goed(a, b)) return [a, b]; } return [x, z]; }
  wegen() {
    const zij = WEGEN.map(w => [w[0], w.at(-1)].filter(([x, z]) => WEGEN.some(q => q !== w && q.w >= w.w && q.slice(2, -2).some(p => Math.hypot(p[0] - x, p[1] - z) < 4)))); // een zijweg duikt aan het eind net onder de doorgaande weg
    for (const [wi, w] of WEGEN.entries()) { let d = [], L = []; for (const p of w) if (!BRUGGEN.some(b => Math.abs(p[0] - b) < 4 && Math.abs(p[1] - rivierZ(b)) < 41)) d.push(p); else if (d.length) { L.push(d); d = []; } if (d.length > 1) L.push(d); const m = this.strook(L.map(pts => ({ pts, w: w.w, y: (x, z) => bijBrug(x, z) ? Math.max(grond(x, z), dekHoogte(BRUGGEN.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a), z)) + .06 : grond(x, z) + (w.w < 2 ? .08 : .11) - zij[wi].reduce((m, e) => Math.max(m, ss(11, 5, Math.hypot(e[0] - x, e[1] - z))), 0) * (w.w < 2 ? .03 : .055) })), this['weg' + w.w] ??= wegMat(w.w)); m.receiveShadow = true; legWegvlak(m.geometry.attributes.position.array, m.geometry.index.array); }
    land.eindes(this, m => legWegvlak(m.geometry.attributes.position.array, m.geometry.index.array));
  }
  botstRuw(x, z, r) { return this.binnen?.bezet(x, z, r) || this.muren.some(m => { const e = m.matrixWorld.elements; return m.geometry === this.unit && Math.abs(e[12] - x) < Math.abs(e[0]) / 2 + Math.abs(e[8]) / 2 + r && Math.abs(e[14] - z) < Math.abs(e[2]) / 2 + Math.abs(e[10]) / 2 + r; }) || (this.obst ?? []).some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + r) || (this.lantaarns ?? []).some(o => Math.hypot(o[0] - x, o[1] - z) < r); }
  stof(kl) { // kleur → materiaal: baksteen, dakpan, hout of effen
    const M = this.mm ??= {}; if (M[kl]) return M[kl]; const st = [0x94705c, 0x9c7864, 0x7c6052, 0x947464, 0x8c6c5c, 0xa08070, 0xac9080], dk = [0xa4745a, 0x5a5c60, 0x946a54, 0x50545a], ho = [0xa38a66, 0x7c6448, 0x977d5a, 0x5a4430, 0x8a6a48, 0x9a8260], c = f => C(kl).multiplyScalar(f);
    return M[kl] = st.includes(kl) ? steenMat('baksteen', 1.7, { color: c(1.75) }) : dk.includes(kl) ? steenMat('pannen', 2.1, { color: c(2.1) }) : ho.includes(kl) ? steenMat('planken', 1.3, { color: c(2.2) }) : kl === 0x9a7061 ? steenMat('klinkers', 1.7, { color: new THREE.Color(1.5, 1.2, 1.1) }) : kl === 0x77787a ? steenMat('asfalt', 3, { color: c(2) }) : new THREE.MeshLambertMaterial({ color: kl });
  }
  doos(g, w, h, d, x, y, z, kl, ry = 0) { const m = new THREE.Mesh(this.unit ??= new THREE.BoxGeometry(1, 1, 1), this.stof(kl)); m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); if (w * h * d > .3) this.muren.push(m); return m; }
  dak(g, w, h, d, y, kl, gevel) { // zadeldak, nok langs z
    const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [0, h]].map(p => new THREE.Vector2(...p))), m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), gevel ? [this.stof(gevel), this.stof(kl)] : this.stof(kl)); m.position.set(0, y, -d / 2); m.castShadow = true; g.add(m); this.muren.push(m);
  }
  huis(x, z, ry, k = 0, groot = 1) { (this.erven ??= []).push({ x, z, ry, w: 7 * groot, d: 9.5 * groot, groot, k });
    const g = new THREE.Group(), w = 7 * groot, d = 9.5 * groot, h = (groot > 1.2 ? 2.6 : 3.2); g.position.set(x, grond(x, z), z); g.rotation.y = ry; const muur = [0x94705c, 0x9c7864, 0x7c6052, 0xe4ddcc][k % 4], dakk = [0xa4745a, 0x5a5c60, 0x946a54][k % 3];
    this.doos(g, w, h + .4, d, 0, h / 2 - .2, 0, muur); this.dak(g, w + .9, w * .72, d + .02, h, dakk, muur); this.doos(g, .7, 1.8, .7, 0, h + w * .72, d * .28, muur);
    const fijn = new THREE.Group(); g.add(fijn); (this.fijn ??= []).push(fijn); (this.afstand ??= []).push([g, x, z, 1700, 0]);
fijn.add(huisGevel(k, w, d, h, muur)); fijn.traverse(o => { o.castShadow = false; });
    this.g.add(g); g.updateMatrixWorld(); for (const q of [-.4, -.15, .1, .45]) this.daken.push(new THREE.Vector3(0, h + w * .72 * ((w) / (w + .9)) + .32 * groot, d * q).applyMatrix4(g.matrixWorld));
  }
  gebouwen() {
    this.mm = {}; const { x: dx, z: dz } = DORP; let i = 0;
    for (const [a, b, r] of [[-60, 28, 0], [-34, 32, .1], [-60, -26, 3.1], [-32, -24, 3.2], [40, 30, -.1], [66, 28, .05], [44, -30, 3.1], [72, -28, 3.2], [92, 24, 0], [-26, 62, 1.6], [22, 66, -1.5], [-24, 96, 1.5], [24, 100, -1.6], [-92, 26, .2], [-26, -66, 1.5], [22, -70, -1.6]]) this.huis(dx + a, dz + b, r, i++);
    // kerk
    const k = new THREE.Group(), kx = dx + 34, kz = dz - 62; k.position.set(kx, grond(kx, kz), kz); this.doos(k, 9, 7, 18, 0, 3.5, 5, 0x947464); this.dak(k, 10, 6, 18.02, 7, 0x50545a, 0x947464); k.children.at(-1).position.z = -4.01; this.doos(k, 6, 19, 6, 0, 9.5, -7, 0x8c6c5c); const sp = new THREE.Mesh(new THREE.ConeGeometry(4.6, 13, 4), new THREE.MeshLambertMaterial({ color: 0x50545a })); sp.position.set(0, 25.5, -7); sp.rotation.y = Math.PI / 4; sp.castShadow = true; k.add(sp); k.add(kerkGevel()); this.g.add(k); this.daken.push(new THREE.Vector3(kx + 2.9, grond(kx, kz) + 19.05, kz - 9.9), new THREE.Vector3(kx - 2.9, grond(kx, kz) + 19.05, kz - 4.1));
    // molen
    bouwMolen(this);
    // boerderijen
    for (const [x, z, r] of HOEVEN) { if (i++ % 3) stolp(this, x, z, r, i, grond); else this.huis(x, z, r, x & 3, 1.7); this.huis(x + 22, z + 7, r + 1.57, 1, 1.3); }
    this.tuin = []; rijtjes(this, { grond, WEGEN, DORP, opWeg, slootDip, nat, zone }); grachten(this, grond); { const w = { grond, noise }; bouwGracht(this, w); bouwHaven(this, w); bouwKasteel(this, w); }
    // vuurtoren
    const vx = -905, vz = 330, v = new THREE.Group(), vy = grond(vx, vz); v.position.set(vx, vy - 1, vz); for (let q = 0; q < 6; q++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(2.9 - q * .28, 3.15 - q * .28, 4.2, 14), new THREE.MeshLambertMaterial({ color: q % 2 ? 0xf2efe6 : 0xc23a2a })); c.position.y = 2.1 + q * 4.2; c.castShadow = true; v.add(c); } this.lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.2, 10), new THREE.MeshBasicMaterial({ color: 0xfff2c0 })); this.lamp.position.y = 26.3; v.add(this.lamp); const kp = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.8, 12), new THREE.MeshLambertMaterial({ color: 0x333333 })); kp.position.y = 28.3; v.add(kp); this.g.add(v); this.obst.push([vx, vz, 3.6]);
    // vogelkijkhut op palen, met steiger
    const h = new THREE.Group(); h.position.set(HUT.x, 0, HUT.z); const hout = 0xa38a66, don = 0x7c6448; for (const k of [hout, don]) { const m = this.stof(k); m.emissive.set(k); m.emissiveIntensity = .16; } this.mHut = [this.mm[hout], this.mm[don]]; for (const m of this.mHut) { m.emissiveMap = m.map; m.emissive.set(0xffe2b8); m.defines = { ...m.defines, GEENWIT: '' }; } this.doos(h, 6.4, .16, 4.8, 0, HUT.y - .08, 0, hout); for (const a of [-3, 3]) for (const b of [-2.2, 2.2]) this.doos(h, .2, 4.8, .2, a, 1.3, b, don);
    this.doos(h, 6.4, .95, .1, 0, HUT.y + .47, -2.35, hout); this.doos(h, 6.4, .5, .1, 0, HUT.y + 2.35, -2.35, hout); for (const a of [-3.15, 3.15]) this.doos(h, .1, 2.6, 4.8, a, HUT.y + 1.3, 0, hout); for (const a of [-2.1, 2.1]) this.doos(h, 2.2, 2.6, .1, a, HUT.y + 1.3, 2.35, hout); this.doos(h, 7.2, .14, 5.8, 0, HUT.y + 2.72, 0, 0xa8955a); this.doos(h, 5.8, .08, .4, 0, HUT.y + .98, -2.15, don);
    const e = -227 - HUT.z, k0 = -236 - HUT.z, yl = DEK.find(d => d[1] < -236 && d[1] > -236.1)[5]; for (let q = 2.5; q < e; q += .34) { const y = q < k0 ? HUT.y : mix(HUT.y, yl, (q - k0) / (e - k0)); const p = this.doos(h, 2.2, .07, .31, 0, y - .035, q, (q * 100 | 0) % 3 ? hout : 0x977d5a); p.rotation.x = q < k0 ? 0 : (HUT.y - yl) / (e - k0); }
    for (const a of [-1, 1]) { this.doos(h, .12, .16, k0 - 2, a * .9, HUT.y - .13, k0 / 2 + 1, don); for (let q = 3; q <= k0 + .1; q += 2.9) this.doos(h, .11, 3.2, .11, a * 1.08, .65, q, don); for (const y of [.5, 1]) this.doos(h, .06, .09, k0 - 2.5, a * 1.06, HUT.y + y, k0 / 2 + 1.25, hout); this.rail(HUT.x + a * 1.1, (HUT.z + 2.4 - 236) / 2, .05, (-236 - HUT.z - 2.4) / 2, .6, 2.4); } this.g.add(h);
    this.stad(); this.havens();
    // bruggen
    for (const b of BRUGGEN) { const q = new THREE.Group(), z = rivierZ(b); q.position.set(b, 0, z); this.doos(q, 8, .4, 94, 0, 2.24, 0, 0x77787a); for (const a of [-3.9, 3.9]) this.doos(q, .12, .1, 94, a, 3.4, 0, 0xf0f0ea); for (let w = -45; w <= 45; w += 6) for (const a of [-3.9, 3.9]) this.doos(q, .12, 1.1, .12, a, 2.9, w, 0xf0f0ea); for (const w of [-14, 14]) this.doos(q, 6.6, 5, 1.2, 0, 0, w, 0x8a8478); for (const a of [-3.9, 3.9]) this.rail(b + a, z, .1, 47, 2, 3.6); this.g.add(q); }
    // wegwijzers bij de kijkplekken
    for (const p of PLEKKEN) { if (p.id === 'hut' || p.id === 'meer') continue; const wh = p.id === 'wad' ? -2.3 : 2.3, x = p.x + Math.sin(p.kijk + wh) * 7, z = p.z + Math.cos(p.kijk + wh) * 7, g = new THREE.Group(); g.position.set(x, grond(x, z), z); g.rotation.y = Math.atan2(p.x - x, p.z - z); this.doos(g, .1, 1.7, .1, 0, .85, 0, 0xf4f2ec); const t = tex(512, 96, c => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, 512, 96); c.fillStyle = '#c4142c'; c.font = '700 46px Overpass, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.naam, 256, 52, 480); }, false); const b = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .4), new THREE.MeshLambertMaterial({ map: t })), b2 = b.clone(); b.position.set(0, 1.6, .07); b2.position.set(0, 1.6, -.07); b2.rotation.y = Math.PI; g.add(b, b2); this.g.add(g); }
  }
  samen(delen, mat, straal) { // losse vierhoeken in één mesh. delen: {v:[4 punten], u:[4×2], k:kleur}
    const p = [], u = [], c = [], ix = [], q = new THREE.Color(); for (const d of delen) { const o = p.length / 3; q.set(d.k); d.v.forEach((w, i) => { p.push(...w); u.push(...(d.u?.[i] ?? [0, 0])); c.push(q.r, q.g, q.b); }); ix.push(o, o + 1, o + 2); if (d.v.length > 3) ix.push(o, o + 2, o + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; this.ver(m, straal); this.g.add(m); return m;
  }
  blokmuur(x0, z0, x1, z1, h) { const m = new THREE.Mesh(this.unit, this.mm[0x4a4c50] ??= new THREE.MeshLambertMaterial({ color: 0x4a4c50 })), y = grond((x0 + x1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, h, z1 - z0); m.position.set((x0 + x1) / 2, y + h / 2, (z0 + z1) / 2); m.visible = false; m.userData.r = Math.hypot(x1 - x0, z1 - z0) / 2 + 2; this.g.add(m); this.muren.push(m); }
  stad() {
    const [gk, gm] = gevelPlaat(), mG = this.mGevel = gevelStad(gk, gm), mD = new THREE.MeshLambertMaterial({ map: plaat('pannen'), vertexColors: true, side: THREE.DoubleSide, color: new THREE.Color(1.9, 1.9, 1.9) }), mZ = gevelZij(), MK = ['#b08a78', '#a07a6a', '#bc9c8a', '#efe6d2', '#8c6c60', '#d4bfa0', '#c4b8ac', '#f4efe2'], DK = ['#5a5c62', '#94705e', '#6a5c56', '#4c5056'], vakken = new Map();
    for (const b of STADRIJ) { const [gv, dk, zm] = vakken.get(b.vak) ?? vakken.set(b.vak, [[], [], []]).get(b.vak), langs = b.kant === 'n' || b.kant === 'z', len = langs ? b.x1 - b.x0 : b.z1 - b.z0; let a = 0, mh = 0; while (a < len - 3) {
      const q = hash(b.x0 + a * 3, b.z0 + a), w = len - a < 11 ? len - a : 5.4 + Math.floor(q * 3) * 1.6, n = 2 + Math.floor(hash(a * 7 + b.x0, b.z1) * 2.7), h = .35 + n * 3, y = grond((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2) - .3, k = MK[hash(a, b.z0 + b.x1) * 8 | 0], vk = Math.max(1, Math.round(w / 2.9)), P = (l, d) => langs ? [b.x0 + l, b.z0 + d * (b.z1 - b.z0)] : [b.x0 + d * (b.x1 - b.x0), b.z0 + l]; mh = Math.max(mh, h);
      for (const d of [0, 1]) for (let f = 0; f < n; f++) { const [xa, za] = P(a, d), [xb, zb] = P(a + w, d), y0 = y + (f ? .3 + f * 3 : 0), y1 = y + .3 + (f + 1) * 3, v0 = f ? .5 : 0, v1 = f ? 1 : .5; gv.push({ v: [[xa, y0, za], [xb, y0, zb], [xb, y1, zb], [xa, y1, za]], u: [[0, v0], [vk, v0], [vk, v1], [0, v1]], k }); }
      const zij = '#' + C(k).multiplyScalar(.85).getHexString(), top = y + .3 + n * 3, nok = top + 3 + hash(a, a) * 1.4, [ma, mc] = P(a, .5), [na, nc] = P(a + w, .5), dkk = DK[hash(a + 5, b.x0) * 4 | 0]; for (const d of [-.04, 1.04]) { const [xa, za] = P(a, d), [xb, zb] = P(a + w, d); dk.push({ v: [[xa, top - .1, za], [xb, top - .1, zb], [na, nok, nc], [ma, nok, mc]], u: [[0, 0], [w / 2.1, 0], [w / 2.1, 2.6], [0, 2.6]], k: dkk }); }
      if (vk > 2) { const nd = b.kant === 'n' || b.kant === 'w' ? 0 : 1, [xa, za] = P(a + w * 2.5 / vk, nd), nx = langs ? 0 : nd ? 1 : -1, nz = langs ? nd ? 1 : -1 : 0; (this.winkelL ??= []).push({ x: xa, z: za, y, nx, nz, w: w / vk }); } for (const l of [a + .02, a + w - .02]) { const e = P(l, 0), g = P(l, 1), t = P(l, .5); const br = (b.x1 - b.x0 + b.z1 - b.z0 - len) / 1.7, ho = (top - y) / 1.7, hk = (nok - y) / 1.7; zm.push({ v: [[e[0], y, e[1]], [g[0], y, g[1]], [g[0], top, g[1]], [e[0], top, e[1]]], u: [[0, 0], [br, 0], [br, ho], [0, ho]], k: zij }, { v: [[e[0], top, e[1]], [g[0], top, g[1]], [t[0], nok, t[1]]], u: [[0, ho], [br, ho], [br / 2, hk]], k: zij }); }
      const sx = (ma + na) / 2, sz = (mc + nc) / 2; if (q > .4) { const c = .4, H = nok + .9, B = nok - .8; for (const [i, j] of [[-c, -c], [c, -c], [c, c], [-c, c]]) { const I = -j, J = i; dk.push({ v: [[sx + i, B, sz + j], [sx + I, B, sz + J], [sx + I, H, sz + J], [sx + i, H, sz + j]], k: '#7a4a3a' }); } dk.push({ v: [[sx - c, H, sz - c], [sx + c, H, sz - c], [sx + c, H, sz + c], [sx - c, H, sz + c]], k: '#4a4440' }); this.daken.push(new THREE.Vector3(sx, H, sz)); } this.daken.push(new THREE.Vector3(ma + (na - ma) * .25, nok, mc + (nc - mc) * .25)); a += w; }
      this.blokmuur(b.x0, b.z0, b.x1, b.z1, mh + 1.5); }
    for (const [gv, dk, zm] of vakken.values()) { this.samen(gv, mG, 1700); this.samen(dk, mD, 1700); this.samen(zm, mZ, 1700); }
    bouwDal(this, { grond, hash, noise, GROEVE, opWeg });
    // stadstoren op de markt, met richels voor een slechtvalk
    const t = new THREE.Group(), tx = STAD.x - 20, tz = STAD.z - 28, ty = grond(tx, tz); t.position.set(tx, ty, tz); this.doos(t, 11, 34, 11, 0, 17, 0, 0xa08070); this.doos(t, 12, 1, 12, 0, 34.4, 0, 0xe4dcc8); this.doos(t, 8, 11, 8, 0, 40, 0, 0xac9080); this.doos(t, 9, .8, 9, 0, 45.8, 0, 0xe4dcc8); const sp = new THREE.Mesh(new THREE.ConeGeometry(6.2, 16, 4), new THREE.MeshLambertMaterial({ color: 0x50545a })); sp.position.y = 54; sp.rotation.y = Math.PI / 4; sp.castShadow = true; t.add(sp); t.add(torenGevel()); { const dk = this.dak(t, 9.8, 5, 22.4, 9.2, 0x50545a, 0xa08070); t.children.at(-1).position.z = 5; } this.doos(t, 9, 9, 22, 0, 4.5, 16, 0xa08070); this.g.add(t); for (const [a, b] of [[5.5, 5.5], [-5.5, 5.5], [5.5, -5.5], [-5.5, -5.5]]) this.daken.push(new THREE.Vector3(tx + a, ty + 34.9, tz + b));
    // weekmarkt: twee rijen kramen met de voorkanten naar elkaar toe
    this.kramen = []; for (let i = 0; i < 8; i++) { const x = STAD.x + 12 + (i % 4) * 8.5, z = STAD.z - 14 + (i / 4 | 0) * 11, g = kraam(i + (i / 4 | 0)), r = i < 4 ? 0 : Math.PI; g.position.set(x, grond(x, z), z); g.rotation.y = r; this.g.add(g); this.ver(g, 420); this.rail(x, z + (i < 4 ? .45 : -.45), 2.1, .62, 0, 4); this.kramen.push({ x, z, r }); this.obst.push([x, z, 2.4]); }
    this.winkelG = winkels(this.winkelL); this.g.add(this.winkelG); this.tramX = STAD.x - 80; this.g.add(rails(this.tramX, STAD.z - 330, STAD.z + 330, (x, z) => loopHoogte(x, z))); this.haltes = [-205, 0, 205].map(q => { const x = this.tramX - 5.4, z = STAD.z + q, g = halte(); g.position.set(x, grond(x, z) - .02, z); this.g.add(g); this.ver(g, 500); this.obst.push([x, z, 2.5]); this.rail(x - .75, z, .06, 2.3, 0, 9); return { x, z }; });
    // lantaarns in stad en dorp
    const L = []; for (const w of WEGEN) if (w.w === 3.4) w.forEach(([x, z], i) => { if (i % 7 === 3) { const v = w[0][0] === w[1][0]; L.push(v ? [x + 4.4, z, 0] : [x, z + 4.4, 1]); } }); WEGEN[0].forEach(([x, z], i) => { if (i % 7 === 0 && Math.abs(x - DORP.x) < 130) L.push([x, z + 4.6, 1]); }); for (let a = 0; a < 4; a++) L.push([-900, 415 + a * 42, 0]); for (let i = L.length; i--;) for (const e of [0, 1.5, 3, -9, -10.5, 99]) { if (e === 99) { L.splice(i, 1); break; } const q = [L[i][0] + (L[i][2] ? 0 : e), L[i][1] + (L[i][2] ? e : 0)]; if (!opWeg(...q)) { L[i][0] = q[0]; L[i][1] = q[1]; break; } }
    const paal = new THREE.InstancedMesh(new THREE.CylinderGeometry(.05, .08, 5, 6).translate(0, 2.5, 0), new THREE.MeshLambertMaterial({ color: 0x3c4a46 }), L.length), kap = new THREE.InstancedMesh(new THREE.SphereGeometry(.26, 8, 6), this.mLicht = new THREE.MeshBasicMaterial({ color: 0xffe2a0 }), L.length), m = new THREE.Matrix4(); this.lantaarns = L; this.lampen = [0, 1].map(() => { const p = new THREE.PointLight(0xffd090, 0, 30, 1.4); this.g.add(p); return p; }); L.forEach(([x, z], i) => { const y = grond(x, z); paal.setMatrixAt(i, m.makeTranslation(x, y, z)); kap.setMatrixAt(i, m.makeTranslation(x, y + 5.1, z)); }); for (const q of [paal, kap]) { q.computeBoundingSphere(); this.g.add(q); }
  }
  havens() {
    const rots = [], rm = new THREE.MeshLambertMaterial({ color: 0xb8b4ae, map: plaat('rots') }); for (const [z, x0] of HAVEN.pieren) for (let x = x0 - 6; x < -960; x += 2.2) for (const k of [-1, 1]) for (let q = 0; q < 2; q++) rots.push([x + R() * 1.6, z + k * (5.6 + q * 2.4 + R()), .8 + R() * .7]);
    const im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), rm, rots.length), d = new THREE.Object3D(), c = new THREE.Color(); rots.forEach(([x, z, s], i) => { d.position.set(x, grond(x, z) - .1, z); d.rotation.set(R() * 7, R() * 7, R() * 7); d.scale.set(s, s * .7, s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); const v = .75 + R() * .5; im.setColorAt(i, c.setRGB(v, v, v)); }); im.computeBoundingSphere(); im.castShadow = im.receiveShadow = true; this.ver(im, 1500); this.g.add(im);
    for (const [i, [z, x]] of HAVEN.pieren.entries()) { const g = new THREE.Group(); g.position.set(x + 3, grond(x + 3, z), z); this.doos(g, 1, 5, 1, 0, 2.5, 0, i ? 0x2e7d46 : 0xc4142c); this.doos(g, 1.4, .8, 1.4, 0, 5.3, 0, 0xf4f2ec); this.g.add(g); this.obst.push([x + 3, z, .8]); }
    for (const [x, z, r, k] of [[-880, 420, 1.57, 1], [-880, 442, 1.57, 3], [-880, 520, 1.57, 0], [-880, 546, 1.57, 2]]) this.huis(x, z, r, k, 1.25);
    // paalhoofden: rijen palen in de branding
    const pp = []; for (let z = -1050; z < 2300; z += 150) { if (z > 330 && z < 640) continue; let x = -1100; while (grond(x, z) < 1 && x < -850) x += 2; for (let i = 0; i < 26; i++) for (const k of [0, 1]) pp.push([x - i * 2.1 + R() * .3, z + k * 1.5 + R() * .3, 1.3 - i * .035 + R() * .2]); }
    const pm = new THREE.InstancedMesh(new THREE.CylinderGeometry(.13, .16, 1, 7).translate(0, .5, 0), new THREE.MeshLambertMaterial({ color: 0x8a8274, map: plaat('planken') }), pp.length); pp.forEach(([x, z, h], i) => { const y = grond(x, z) - .6, t = Math.max(y + 1.1, h); d.position.set(x, y, z); d.rotation.set((R() - .5) * .08, R() * 6, (R() - .5) * .08); d.scale.set(1, t - y, 1); d.updateMatrix(); pm.setMatrixAt(i, d.matrix); const v = .6 + R() * .4; pm.setColorAt(i, c.setRGB(v, v * .98, v * .9)); this.obst.push([x, z, .17]); }); pm.computeBoundingSphere(); pm.castShadow = true; this.g.add(pm);
    // kade: betonrand, bolders, visbakken en netten
    { let kx = -905; while (grond(kx, 485) > .9 && kx > -990) kx -= 1; const g = new THREE.Group(); g.position.set(kx + 1.4, 0, 484); this.doos(g, 1.6, 4.4, 116, 0, -.1, 0, 0x9a958c); this.doos(g, 1.75, .14, 116, 0, 2.12, 0, 0x5c5a56); for (let i = -5; i <= 5; i++) { this.doos(g, .28, .5, .28, .1, 2.4, i * 10.5, 0x2a2c30); this.doos(g, .2, 2.2, .3, -.95, .8, i * 10.5 + 4, 0x3a3027); } this.g.add(g); }
    // eiland: een paar huizen; steigers
    for (const [x, z, r, k] of [[-330, -1800, .2, 3], [-355, -1822, .4, 0], [-270, -1792, -.2, 1], [-90, -1800, .1, 2], [-450, -1866, .5, 3]]) this.huis(x, z, r, k, 1);
    for (const e of DEK) { if (e.kaal || Math.abs(e[0] - HUT.x) < 4) continue; const g = new THREE.Group(), w = e[2] - e[0], l = e[3] - e[1]; g.position.set((e[0] + e[2]) / 2, 0, (e[1] + e[3]) / 2); this.doos(g, w, .14, Math.hypot(l, e[5] - e[4]) + .1, 0, (e[4] + e[5]) / 2 - .07, 0, 0xa38a66).rotation.x = Math.atan2(e[4] - e[5], l); if (e[4] !== e[5]) { this.g.add(g); continue; } for (let a = -w / 2 + .15; a <= w / 2; a += Math.max(1.5, w - .3)) for (let b = -l / 2 + .2; b <= l / 2; b += 5) this.doos(g, .2, 4, .2, a, e[4] - 1.6, b, 0x7c6448); this.g.add(g); }
  }
  paaltjes() {
    const P = []; const pr = (x, z) => { if (!opWeg(x, z) && ['weiland', 'akker', 'duin', 'heuvel', 'rivier', 'heide'].includes(zone(x, z)) && grond(x, z) > .3) P.push([x, grond(x, z), z]); };
    for (const s of this.sloot) s.forEach(([x, z], i) => { if (i % 2 === 0) pr(x + 3.6, z); }); for (let x = -700; x < 350; x += 12) for (const z of [800, 955, 1105]) pr(x, z); for (let z = -600; z < 700; z += 11) pr(-790, z); for (const w of [WEGEN[14], WEGEN[2], WEGEN[5]]) w.forEach(([x, z], i) => { if (i % 3 === 0) pr(x + 7, z + 3); });
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.06, .07, 1.35, 5), new THREE.MeshLambertMaterial({ color: 0x7d6e58 }), P.length), d = new THREE.Matrix4(); P.forEach(([x, y, z], i) => { im.setMatrixAt(i, d.makeTranslation(x, y + .6, z)); this.palen.push(new THREE.Vector3(x, y + 1.27, z)); }); im.computeBoundingSphere(); im.castShadow = true; this.g.add(im);
  }
  dieren() { // vee en wild; zie dieren.js
    const thuis = { koe: ['weiland', 'rivier', 'heuvel', 'duin'], schaap: ['weiland', 'rivier', 'dijk', 'heide', 'wad', 'veen'], paard: ['rivier', 'riet', 'weiland'], ree: ['bos', 'naald', 'heide', 'weiland', 'heuvel', 'park'], haas: ['akker', 'weiland'], konijn: ['duin', 'heide'], vos: ['bos', 'naald', 'heide', 'duin', 'weiland', 'akker', 'heuvel'], eekhoorn: ['bos', 'naald', 'dorp', 'heuvel', 'stad', 'park'], egel: ['dorp', 'stad'] };
    this.kudde = new Kudde(this.g, (x, z, s) => { const y = grond(x, z); if (s === 'zeehond') return zone(x, z) === 'wad' && y > .02; return Math.abs(x) < HALF - 40 && Math.abs(z) < HALF - 40 && y > .22 && !opWeg(x, z) && slootDip(x, z) < .02 && loopHoogte(x, z) < y + .25 && (s === 'schaap' || thuis[s].includes(zone(x, z))) && !(this.bv && this.botst(x, z, ['haas', 'konijn', 'eekhoorn', 'egel', 'vos'].includes(s) ? .15 : .55, y, false)); }, grond); const k = this.kudde, rn = () => R();
    for (const [x, z, n] of [[-430, -260, 7], [-250, -330, 6], [60, 230, 7], [-520, 330, 6], [250, rivierZ(250) - 75, 5], [780, -2120, 8], [960, -1360, 7], [2060, -1500, 7], [1240, -2300, 6], [2200, -2050, 7], [1800, 1660, 6], [2090, 1860, 5]]) k.zet('koe', x, z, 38, n, rn);
    for (let i = 0; i < 4; i++) k.zet('schaap', -390 + i * 180, -968, 26, 5, rn); for (const [x, z] of [[2010, 1590], [1640, 1560]]) k.zet('schaap', x, z, 30, 7, rn); k.zet('koe', -1500, -1290, 45, 6, rn); k.zet('schaap', -1640, -1330, 50, 7, rn); k.zet('schaap', -1340, -1330, 40, 6, rn); k.zet('schaap', 1860, -700, 26, 6, rn); k.zet('paard', 560, rivierZ(560) - 60, 45, 5, rn); k.zet('paard', -640, rivierZ(-640) - 60, 45, 4, rn);
    const zoek = (z0, n, s, r) => { for (let i = 0, p = 0; i < n && p < 900; p++) { const x = (R() - .5) * 4300, z = (R() - .5) * 4300; if (z0.includes(zone(x, z)) && k.vrij(x, z, s)) { k.zet(s, x, z, r, s === 'vos' || s === 'egel' ? 1 : s === 'eekhoorn' ? 2 : s === 'ree' ? 1 + (R() * 3 | 0) : s === 'haas' ? 2 : 4, rn); i++; } } };
    zoek(['bos', 'naald', 'heide'], 11, 'ree', 14); zoek(['akker', 'weiland'], 12, 'haas', 20); zoek(['duin', 'heide'], 12, 'konijn', 9); zoek(['bos', 'heide', 'duin', 'weiland', 'heuvel'], 14, 'vos', 45); zoek(['bos', 'naald'], 20, 'eekhoorn', 16); zoek(['dorp'], 6, 'egel', 14); zoek(['stad'], 5, 'egel', 14); k.zet('eekhoorn', 700, 175, 26, 3, rn); k.zet('eekhoorn', STAD.x + 160, STAD.z - 175, 55, 3, rn); k.zet('eekhoorn', 420, 50, 40, 4, rn); k.zet('ree', 300, -20, 34, 5, rn); k.peil = peil; k.bomen = (x, z, r) => this.bomenBij(x, z, r);
    { const P = []; for (let z = -1070; z > -1300; z -= 8) for (const s of [-1, 1]) for (let q = 24; q < 100; q += 6) { const x = GEUL + s * q, y = grond(x, z); if (y > .12 && y < .5) P.push([y - q * .004, x, z]); } P.sort((a, b) => b[0] - a[0]); const G2 = []; for (const [, x, z] of P) if (G2.length < 4 && G2.every(e => Math.hypot(e[0] - x, e[1] - z) > 45)) G2.push([x, z]); for (const [x, z] of G2) k.zet('zeehond', x, z, 8, 5, rn); this.platen = G2; } this.mWarm = [vachtMat, veeMat];
  }
  nabij() { // gras vlakbij waar je kijkt; schuift mee in vakjes van 8 m
    // twee ringen: dichtbij halm voor halm, daarbuiten bredere pollen tot ver in het veld. Zo groeit er niets meer op waar je bij staat
    const L = this.laag, vorm = [['gras', halm('gras', .62, .37, 2, .06)], ['heide', this.kruis(1.25, .55)], ['helm', halm('helm', 1.1, .95, 2, .15)], ['graan', halm('graan', .9, .95, 2, .05)], ['bloem', this.kruis(.7, .42)], ['fluit', this.fluit(.8, 1.2)], ['tulp', this.kruis(.95, .5)]], bl = [flora.vormen(0), flora.vormen(1)];
    this.ringen = [{ sz: 8, R: L ? 32 : 46, n: L ? 200 : 290, mat: this.mat }, { sz: 24, R: L ? 115 : 180, n: L ? 200 : 270, ver: 1, mat: this.matVer }]; for (const r of this.ringen) { r.cel = new Map(); r.nm = {}; r.q = Math.ceil(r.R / r.sz); r.tijd = 0; let c = 0; for (let i = -r.q; i <= r.q; i++) for (let j = -r.q; j <= r.q; j++) if (Math.hypot(i, j) <= r.q + .6) c++;
      for (const [k, g] of [...vorm, ...bl[r.ver ? 1 : 0]]) { const m = new THREE.InstancedMesh(g, r.mat[k] ?? r.mat.flora, k[1] === '_' ? Math.min(2600, c * r.n) : c * r.n); m.setColorAt(0, new THREE.Color(1, 1, 1)); m.frustumCulled = false; m.count = 0; m.receiveShadow = !r.ver; this.g.add(m); r.nm[k] = m; } }
  }
  maakVak(ci, cj, sz = 8, n = 150, ver = 0) {
    const u = {},  d = this._d ??= new THREE.Object3D(), c = this._c ??= new THREE.Color();
    for (let i = 0; i < n; i++) {
      const a = hash(ci * 911 + i, cj * 577), X = (ci + a) * sz, Z = (cj + hash(cj * 733 + i, ci * 389 + 7)) * sz, g = zone(X, Z), y = grond(X, Z); if (y < .1 || y < (beekPeil(X, Z) ?? -9) + .04 || wegAf(X, Z) < .14 || dekHoogte(X, Z) > y || g === 'wad' && this.platen?.some(p => Math.hypot(p[0] - X, p[1] - Z) < 30 + noise(X / 9, Z / 9) * 14) || bijGracht(X, Z, 5) || this.kaal.has(Math.round(X * 2) * 16384 + Math.round(Z * 2))) continue; let t, tint = null; const f = fbm(X / 34, Z / 34), b = hash(i * 7 + ci, cj * 3 + 1), hei = hash(i + 3, ci + cj * 9);
      if (g === 'veen') t = b < .34 ? 'gras' : b < .5 ? 'heide' : b < .62 ? 'helm' : null; else if (g === 'heide') t = f > .64 ? null : b < .55 ? 'heide' : b < .8 ? 'gras' : null; else if (g === 'duin') t = b < .4 ? 'helm' : null; else if (g === 'akker' && bolVak(X, Z) >= 0) { const q = bolVak(X, Z), k = bolBloei(this.maand, q), o = ((X + 764) % 10 + 10) % 10, m = (o - .9) % 4.3; if (slootDip(X, Z) || o < .9 || o > 9.1 || m > 3.9) continue; if (k) { t = 'tulp'; tint = k; } else t = this.maand > 2 && this.maand < 8 && b < .7 ? 'gras' : null; } else if (g === 'akker') { const q = hash(Math.floor((X + f * 6) / 115), Math.floor(Z / 150)); t = q < .4 ? null : q < .75 ? this.S === 'Z' ? 'graan' : 'gras' : 'gras'; if (q >= .75 && pad.tulpT(this.maand, q)) { const r = ((X % 1.25) + 1.25) % 1.25; if (r > .8 || ((X % 15) + 15) % 15 < 1.6) continue; t = 'tulp'; tint = TULP[((Math.floor(X / 15) % 6) + 6) % 6]; } } else if (g === 'naald' || g === 'bos') t = b < .1 + ss(.45, .7, f) * .7 ? 'gras' : null; else if (['weiland', 'dorp', 'park', 'rivier', 'heuvel', 'riet'].includes(g)) { t = 'gras'; if (g === 'heuvel' && Math.hypot(X - GROEVE[0], Z - GROEVE[1]) < 100) t = f > .5 && b < .6 ? 'gras' : b < .04 ? 'helm' : null; const sl = slootDip(X, Z); if (sl > .5) t = null; if (t && (this.S === 'L' || this.S === 'Z') && !this.vroeg) { if ((this.maand === 5 || this.maand === 6 && b > .97) && b > .925 && (g === 'weiland' || g === 'dorp' || g === 'rivier') && [[3, 0], [-3, 0], [0, 3], [0, -3]].some(o => opWeg(X + o[0], Z + o[1]))) t = 'fluit'; } } else if (g === 'strand') t = b < .22 && y > 1.3 && f > .46 ? 'helm' : null; else if (g === 'wad') t = b < .5 && y > .14 || b < .8 && X < -880 && y > .32 ? 'gras' : null; { const pd = pad.padBij(X, Z); if (pd < -.1 || pd < .5 && b > .35) continue; } const berm = () => wegAf(X, Z) < 3.4 || g === 'akker' && Math.abs(((Z % 150) + 150) % 150 - 3) < 6; { const bk = t === 'tulp' ? null : flora.bloeit(this.maand, g, X, Z, hash(i * 13 + cj, ci * 5 + i), y, noise, berm, slootDip(X, Z)); if (bk) t = bk; else if (t === 'gras' && ver && wegAf(X, Z) < 1.2) continue; } if (!t) continue;
      const bloem = t[1] === '_', maai = g === 'dorp' ? .45 : g === 'park' ? .4 + ss(.5, .7, noise(X / 26, Z / 26)) * .75 : g === 'riet' || slootDip(X, Z) > .02 ? 1.8 : g === 'weiland' ? .34 + ss(.45, .8, noise(X / 6, Z / 6)) * .4 + (this.S === 'L' || this.S === 'Z' ? ss(.55, .66, noise(X / 64, Z / 64)) * 1.05 : 0) : .55 + ss(.35, .7, noise(X / 6, Z / 6)) * .85; d.position.set(X, y - .02 - (t === 'helm' || ver ? Math.min(.3, Math.abs(grond(X + .5, Z) - y) + Math.abs(grond(X, Z + .5) - y)) * (ver ? 1.6 : 1) + (t === 'helm' ? .07 : 0) : 0), Z); d.rotation.set(0, t === 'tulp' ? 1.27 + (a * 40 % .3) : a * 40, 0); { const br = (bloem ? .85 + a * 5 % .4 : ver && t !== 'tulp' ? 2.3 : 1); d.scale.set(br, (.65 + hei * .7) * (t === 'gras' ? g === 'wad' ? .7 : maai : bloem && (g === 'dorp' || g === 'weiland' && maai < .5) ? .75 : 1) * (ver ? 1.05 : 1), br); } d.updateMatrix(); u[t] ??= [[], []]; for (const e of d.matrix.elements) u[t][0].push(e);
      const v = .82 + hash(i, ci + cj * 7) * .32, w = noise(X / 9, Z / 9) - .5; c.setRGB(v * (1 + w * .35), v, v * (1 - w * .2)); if (t === 'heide') { const q = noise(X / 6 + 3, Z / 6), o = q < .42 ? 1 : 0; c.r *= o ? .98 : 1.32; c.g *= o ? 1.42 : 1.3; c.b *= o ? .72 : 1.18; } if (!bloem && t === 'gras') { const q = g === 'heide' ? [1.5, .8, .62] : land.grasTint(g, X, Z); c.r *= q[0]; c.g *= q[1]; c.b *= q[2]; } if (!bloem && (g === 'bos' || g === 'naald')) c.multiply(this._bk ??= new THREE.Color(.74, .66, .6)); if (tint) c.set(tint); u[t][1].push(c.r, c.g, c.b);
    }
    for (const t in u) u[t] = u[t][0].length ? [new Float32Array(u[t][0]), new Float32Array(u[t][1])] : null; return u;
  }
  nabijUpdate(x, z) { this.aankleding.update(x, z, wind.value);
    this.bomenG.bij(x, z, (a, b, r) => this.bomenBij(a, b, r)); const alles = this.nabijKey === null; this.nabijKey = 1; for (const r of this.ringen) this.vulRing(r, x, z, alles);
  }
  vulRing(r, x, z, alles) {
    const ci = Math.floor(x / r.sz), cj = Math.floor(z / r.sz), nieuw = r.ci !== ci || r.cj !== cj, sprong = alles || Math.hypot((r.ci ?? 1e6) - ci, (r.cj ?? 0) - cj) > r.q * .6; if (nieuw || alles) { r.ci = ci; r.cj = cj; const l = []; for (let i = -r.q - 1; i <= r.q + 1; i++) for (let j = -r.q - 1; j <= r.q + 1; j++) { const d = Math.hypot(i, j); if (d <= r.q + 1.6) l.push([d, ci + i, cj + j]); } l.sort((a, b) => a[0] - b[0]); r.lijst = l; r.todo = l.filter(e => !r.cel.has(e[1] + ',' + e[2])); r.vuil = 1; }
    const t0 = performance.now(), max = alles ? 1e9 : sprong ? 26 : 2.5; while (r.todo.length) { const [d, i, j] = r.todo.shift(); r.cel.set(i + ',' + j, this.maakVak(i, j, r.sz, r.n, r.ver)); if (d <= r.q + .6) r.vuil = 1; if (performance.now() - t0 > max) break; }
    if (!r.vuil || !nieuw && !sprong && r.todo.length && r.todo[0][0] <= r.q + .6 && t0 - r.tijd < 130) return; r.vuil = 0; r.tijd = t0; const cnt = {}; for (const k in r.nm) cnt[k] = 0;
    for (const [d, i, j] of r.lijst) { if (d > r.q + .6) break; const u = r.cel.get(i + ',' + j); if (!u) continue; for (const t in u) if (u[t]) { const m = r.nm[t], n = u[t][1].length / 3; if (cnt[t] + n > m.instanceMatrix.count) continue; m.instanceMatrix.array.set(u[t][0], cnt[t] * 16); m.instanceColor.array.set(u[t][1], cnt[t] * 3); cnt[t] += n; } }
    if (r.cel.size > r.lijst.length * 3) { const h = new Set(r.lijst.map(e => e[1] + ',' + e[2])); for (const k of r.cel.keys()) if (!h.has(k)) r.cel.delete(k); }
    for (const k in cnt) { const m = r.nm[k]; m.count = cnt[k]; m.visible = cnt[k] > 0; for (const a of [m.instanceMatrix, m.instanceColor]) { a.clearUpdateRanges(); a.addUpdateRange(0, cnt[k] * a.itemSize); a.needsUpdate = true; } }
  }
  lampjes(x, z, k) { // de twee dichtstbijzijnde lantaarns geven echt licht
    const n = k ? this.lantaarns.map(l => [Math.hypot(l[0] - x, l[1] - z), l]).filter(l => l[0] < 60).sort((a, b) => a[0] - b[0]) : []; const e = this.binnen?.bij(x, z, 3); this.winkelG?.avond(k); this.lampen.forEach((p, i) => { if (e && !i) { p.position.set(e.x, e.y + 2.4, e.z); p.intensity = 9 + 9 * k; return; } p.intensity = n[i] ? 60 * k : 0; if (n[i]) p.position.set(n[i][1][0], grond(n[i][1][0], n[i][1][1]) + 4.7, n[i][1][1]); }); this.mGevel.emissiveIntensity = k * .9; }
  zichtbaar(x, z) { for (const [m, a, b, r1, r0] of this.afstand) { const d = Math.hypot(a - x, b - z); m.visible = d < r1 * (this.verder ?? 1) + (r0 ? 0 : 130) && d >= (r0 ? r0 + 130 : 0); } }
  update(t, dt) {
    wind.value = t; this.wieken.rotation.z = -t * .5; if (molenDraai.length) for (const [o, k] of molenDraai) o.rotation.y = t * .5 * k;
    this.schuim.forEach((s, i) => { const f = (t * .09 + i / 4) % 1; s.position.x = -26 + f * 30 + getij.stand * (getij.stand > 0 ? 34 : 16); s.material.opacity = Math.sin(f * Math.PI) * .85; s.position.y = getij.stand + .1 + Math.max(0, f - .8) * .6; });
  }
}
// ───── wegennet: knopen elke 5 m, voor route en verkeer ─────
export const NET = { p: [], b: [] }; { const G = new Map(), sl = (x, z) => Math.floor(x / 9) * 4096 + Math.floor(z / 9); WEGEN.forEach((w, wi) => w.forEach(([x, z], i) => { const n = NET.p.length; NET.p.push([x, z, w.w, wi]); NET.b.push(i ? [n - 1] : []); if (i) NET.b[n - 1].push(n); }));
  NET.p.forEach(([x, z], n) => { const k = sl(x, z); (G.get(k) ?? G.set(k, []).get(k)).push(n); }); NET.bij = (x, z, r) => { const o = []; for (let a = Math.floor((x - r) / 9); a <= (x + r) / 9; a++) for (let b = Math.floor((z - r) / 9); b <= (z + r) / 9; b++) for (const n of G.get(a * 4096 + b) ?? []) o.push(n); return o; };
  NET.p.forEach(([x, z, , wi], n) => { let b = null, bd = 6; for (const m of NET.bij(x, z, 6)) if (NET.p[m][3] !== wi) { const d = Math.hypot(NET.p[m][0] - x, NET.p[m][1] - z); if (d < bd) { bd = d; b = m; } } if (b !== null && !NET.b[n].includes(b)) { NET.b[n].push(b); if (!NET.b[b].includes(n)) NET.b[b].push(n); } }); }
export function dichtstbij(x, z, min = 0, max = 400) { for (let r = 25; r <= max; r *= 2) { let b = -1, bd = r; for (const n of NET.bij(x, z, r)) if (NET.p[n][2] >= min) { const d = Math.hypot(NET.p[n][0] - x, NET.p[n][1] - z); if (d < bd) { bd = d; b = n; } } if (b >= 0) return b; } return -1; }
export function route(x0, z0, x1, z1) { // kortste weg over het wegennet
  const a = dichtstbij(x0, z0), b = dichtstbij(x1, z1); if (a < 0 || b < 0) return null; const D = new Map([[b, 0]]), V = new Map(), Q = [[0, b]], duw = e => { let i = Q.push(e) - 1; while (i) { const p = i - 1 >> 1; if (Q[p][0] <= e[0]) break; Q[i] = Q[p]; i = p; } Q[i] = e; }, pop = () => { const t = Q[0], e = Q.pop(); if (Q.length) { let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= Q.length) break; if (c + 1 < Q.length && Q[c + 1][0] < Q[c][0]) c++; if (Q[c][0] >= e[0]) break; Q[i] = Q[c]; i = c; } Q[i] = e; } return t; };
  while (Q.length) { const [d, n] = pop(); if (d > D.get(n)) continue; if (n === a) break; for (const m of NET.b[n]) { const e = d + Math.hypot(NET.p[m][0] - NET.p[n][0], NET.p[m][1] - NET.p[n][1]) * (NET.p[m][2] < 2 ? 1.25 : 1); if (e < (D.get(m) ?? 1e9)) { D.set(m, e); V.set(m, n); duw([e, m]); } } }
  if (!D.has(a)) return null; const o = []; for (let n = a; n !== undefined; n = V.get(n)) o.push([NET.p[n][0], NET.p[n][1]]); return o;
}
// de kaart, getekend als een oude wandelkaart
export function kaart(px, erven = []) {
  const M = N + 1, k0 = document.createElement('canvas'); k0.width = k0.height = M; const d = k0.getContext('2d').createImageData(M, M), K = { zee: '#a9cdd2', strand: '#f3e6bd', duin: '#ecdca6', wad: '#d6cfb0', weiland: '#dfe3ac', plas: '#a9cdd2', riet: '#d9d093', bos: '#b3c98c', naald: '#9fbb8c', heide: '#dcbcc4', dorp: '#ecd6b4', stad: '#e6d5bd', haven: '#dcd3bb', akker: '#f1e4b4', rivier: '#d2dda4', heuvel: '#cbd69a', veen: '#cfc08c', park: '#c3d3a0' }, rgb = Object.fromEntries(Object.entries(K).map(([k, v]) => [k, [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16))]));
  const natN = n => H[n] < (ZV[n] === 'wad' ? -.12 : 0); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const n = j * M + i, w = natN(n), k = rgb[w ? 'zee' : ZV[n]], s = 1 + cl((H[Math.max(0, n - M - 1)] - H[Math.min(M * M - 1, n + M + 1)]) * -.045, -.2, .1) + (hash(i, j) - .5) * .035; for (let q = 0; q < 3; q++) d.data[n * 4 + q] = Math.min(255, k[q] * s); d.data[n * 4 + 3] = 255; }
  k0.getContext('2d').putImageData(d, 0, 0); const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'), s = px / HALF / 2, P = ([a, b]) => [(a + HALF) * s, (b + HALF) * s], u = px / 1440; x.imageSmoothingQuality = 'high'; x.drawImage(k0, 0, 0, px, px); x.lineJoin = x.lineCap = 'round';
  const lijn = (w, test) => { const e = px / N, V = (i, j) => w(j * M + i); x.beginPath(); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = V(i, j), b = V(i + 1, j), f = V(i + 1, j + 1), g = V(i, j + 1), p = []; if (a > 0 !== b > 0) p.push([i + a / (a - b), j]); if (b > 0 !== f > 0) p.push([i + 1, j + b / (b - f)]); if (g > 0 !== f > 0) p.push([i + g / (g - f), j + 1]); if (a > 0 !== g > 0) p.push([i, j + a / (a - g)]); if (p.length < 2 || test && !test(j * M + i)) continue; x.moveTo(p[0][0] * e, p[0][1] * e); x.lineTo(p[1][0] * e, p[1][1] * e); } x.stroke(); };
  x.lineWidth = .8 * u; x.strokeStyle = 'rgba(150,104,60,.42)'; for (const h of [3, 6, 10, 15, 21, 28]) lijn(n => H[n] - h); x.strokeStyle = 'rgba(70,122,140,.3)'; for (const h of [-1, -2.1, -3]) lijn(n => H[n] - h); x.lineWidth = 1.5 * u; x.strokeStyle = 'rgba(52,96,116,.85)'; lijn(n => H[n] - (ZV[n] === 'wad' ? -.12 : 0));
  for (let j = 3; j < N; j += 5) for (let i = 3; i < N; i += 5) { const n = j * M + i, g = ZV[n], r = hash(i, j), X = (i + (r - .5) * 4) * px / N, Y = (j + (hash(j, i) - .5) * 4) * px / N; if (natN(n) || opWeg(X / s - HALF, Y / s - HALF)) continue; x.lineWidth = .9 * u; x.beginPath(); // tekentjes per landschap
    if ((g === 'bos' || g === 'park' && r < .4) && r < .75) { x.strokeStyle = 'rgba(58,92,48,.75)'; x.fillStyle = 'rgba(140,175,105,.8)'; x.arc(X, Y - 3 * u, 3.1 * u, 0, 7); x.fill(); x.moveTo(X, Y); x.lineTo(X, Y + 2.6 * u); x.stroke(); } else if (g === 'naald' && r < .75) { x.strokeStyle = 'rgba(40,78,58,.8)'; x.fillStyle = 'rgba(118,156,116,.85)'; x.moveTo(X, Y - 7 * u); x.lineTo(X + 2.9 * u, Y); x.lineTo(X - 2.9 * u, Y); x.closePath(); x.fill(); x.stroke(); }
    else if (g === 'riet' || g === 'veen' && r < .7) { x.strokeStyle = 'rgba(96,96,44,.7)'; for (const q of [-2.4, 0, 2.4]) { x.moveTo(X + q * u, Y); x.lineTo(X + q * 1.5 * u, Y - (q ? 3.4 : 5) * u); } x.moveTo(X - 4 * u, Y); x.lineTo(X + 4 * u, Y); x.stroke(); } else if (g === 'heide' && r < .5) { x.strokeStyle = 'rgba(140,72,104,.65)'; for (const q of [-1.8, 1.8]) { x.moveTo(X, Y); x.lineTo(X + q * u, Y - 3.4 * u); } x.stroke(); }
    else if (['duin', 'strand', 'wad'].includes(g)) { x.fillStyle = g === 'wad' ? 'rgba(120,104,70,.45)' : 'rgba(160,122,60,.55)'; for (let q = 0; q < 3; q++) x.fillRect(X + (hash(i + q, j) - .5) * 14 * u, Y + (hash(i, j + q) - .5) * 14 * u, 1.3 * u, 1.3 * u); } else if (['weiland', 'rivier'].includes(g) && r < .16) { x.strokeStyle = 'rgba(112,132,62,.6)'; for (const q of [-1.6, 0, 1.6]) { x.moveTo(X + q * u, Y); x.lineTo(X + q * 1.4 * u, Y - 2.8 * u); } x.stroke(); } else if (g === 'akker' && r < .5) { x.strokeStyle = 'rgba(166,130,62,.4)'; for (const q of [-3, 0, 3]) { x.moveTo(X - 5 * u, Y + q * u); x.lineTo(X + 5 * u, Y + q * u); } x.stroke(); } }
  x.fillStyle = '#b5796a'; x.strokeStyle = '#7c4a40'; x.lineWidth = .8 * u; for (const b of STADRIJ) { const [a, e] = P([b.x0, b.z0]); x.fillRect(a, e, (b.x1 - b.x0) * s, (b.z1 - b.z0) * s); x.strokeRect(a, e, (b.x1 - b.x0) * s, (b.z1 - b.z0) * s); }
  for (const [a, b, w, d] of [[10, 1615.5, 57, 11], [10, 1669.5, 57, 11], [LAND.x + 1, LAND.z - 13, 27, 11], [LAND.x - 17, LAND.z + 1, 10, 19], [LAND.x + 16, LAND.z - 5, 9, 9]]) { const [p, q] = P([a - w / 2, b - d / 2]); x.fillRect(p, q, w * s, d * s); x.strokeRect(p, q, w * s, d * s); }
  for (const laag of [0, 1]) for (const g of WEGEN) { const f = g.w < 2; x.setLineDash(f && laag ? [5 * u, 3.2 * u] : []); x.lineWidth = f ? laag ? 1.7 * u : 4 * u : (g.w > 2.5 ? 5 : 3.8) * u + (laag ? 0 : 2 * u); x.strokeStyle = laag ? f ? '#a34a34' : g.w > 2.5 ? '#f2cf78' : '#fffaf0' : f ? 'rgba(252,246,226,.75)' : '#6d5540'; x.beginPath(); g.forEach((p, i) => i ? x.lineTo(...P(p)) : x.moveTo(...P(p))); x.stroke(); } x.setLineDash([]);
  x.fillStyle = '#5c2f28'; for (const e of erven) { const [a, b] = P([e.x, e.z]), w = Math.max(3.4 * u, e.w * s * 1.25), h = Math.max(4.4 * u, e.d * s * 1.25); x.save(); x.translate(a, b); x.rotate(-e.ry); x.fillRect(-w / 2, -h / 2, w, h); x.restore(); }
  { const X = 1335 * u, Y = 1330 * u, R = 58 * u; x.strokeStyle = x.fillStyle = 'rgba(74,56,40,.85)'; x.lineWidth = 1.2 * u; for (const r of [1, .9]) { x.beginPath(); x.arc(X, Y, R * r, 0, 7); x.stroke(); } for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = R * (i % 2 ? .6 : 1.12), w = R * .16; for (const q of [-1, 1]) { x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.sin(a + q * Math.PI / 8) * w * 1.6, Y - Math.cos(a + q * Math.PI / 8) * w * 1.6); x.lineTo(X + Math.sin(a) * r, Y - Math.cos(a) * r); x.closePath(); q > 0 ? x.fill() : x.stroke(); } } x.font = `italic 700 ${24 * u}px Georgia, "Times New Roman", serif`; x.textAlign = 'center'; x.fillText('N', X, Y - R * 1.2); }
  x.globalCompositeOperation = 'multiply'; for (const [a, b, v] of [[1 / 3, 0, 1], [2 / 3, 0, 1], [0, .5, 0]]) { const p = (v ? a : b) * px, g = v ? x.createLinearGradient(p - 26 * u, 0, p + 26 * u, 0) : x.createLinearGradient(0, p - 26 * u, 0, p + 26 * u); g.addColorStop(0, '#fff'); g.addColorStop(.48, '#efe6d0'); g.addColorStop(.5, '#cfc1a2'); g.addColorStop(.52, '#f7f1e2'); g.addColorStop(1, '#fff'); x.fillStyle = g; v ? x.fillRect(p - 26 * u, 0, 52 * u, px) : x.fillRect(0, p - 26 * u, px, 52 * u); } const g = x.createRadialGradient(px / 2, px / 2, px * .45, px / 2, px / 2, px * .74); g.addColorStop(0, '#fff'); g.addColorStop(1, '#dcc79a'); x.fillStyle = g; x.fillRect(0, 0, px, px); x.globalCompositeOperation = 'source-over'; return c;
}
