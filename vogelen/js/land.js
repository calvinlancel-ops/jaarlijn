// Het gezicht van elk gebied: kleur van het gras per perceel, heggen, houtwallen, bosranden en bomenrijen, en kleine dingen die ergens zijn blijven liggen.
import * as ruigte from './ruigte.js';
import { tint as verteTint, leeg } from './nieuwegrond.js';
import * as THREE from '../vendor/three.module.min.js';
import { VORM } from './aankleding.js';
import { buis, bouw, keisteen } from './modellen.js';
import { wegMat } from './groen.js';
import { spullen as wegkant } from './wegkant.js';
import { KERN } from './wijd.js';
import { grond, opWeg, nat, zone, hash, noise, slootDip, loopHoogte, wegAf, WEGEN, PLEKKEN, HOEVEN, HALF, STAD, DORP } from './world.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), T1 = [1, 1, 1], D90 = Math.PI / 2;
// ───── kleur van het gras ─────
const PER = [[.82, .98, .74], [.9, 1.02, .8], [1.14, 1.08, .84], [1, 1, .94], [1.06, 1.0, .8]];
export const grasTint = (g, x, z) => ruigte.tint(g, x, z, grasTint0(g, x, z), noise);
function grasTint0(g, x, z) {
  const v = verteTint(g, x, z); if (v) return v;
  switch (g) {
    case 'weiland': { const v = hash(Math.floor((x + 700) / 90), Math.floor(z / 220)) * 5 | 0, t = PER[v]; if (v === 2) { const s = 1 + (Math.sin(x * .7) > 0 ? .045 : -.045); return [t[0] * s, t[1] * s, t[2] * s]; } return t; }
    case 'rivier': return [1.1, 1.04, .78]; case 'riet': return [1.12, 1.02, .72]; case 'park': return [.96, .95, .8]; case 'dorp': return [1.02, .97, .82];
    case 'heuvel': { const [u, v] = draai(x, z), q = hash(Math.floor(u / 92) + 50, Math.floor(v / 130) + 9); return q < .3 ? [.9, 1.05, .8] : q < .5 ? [1.18, 1.1, .8] : q < .75 ? [1.02, 1.06, .86] : [1.08, 1, .84]; }
    case 'duin': return [1.02, 1, .88]; case 'veen': return [1.12, .96, .7]; default: return T1;
  }
}
const CR = Math.cos(.42), SR = Math.sin(.42), draai = (x, z) => [x * CR + z * SR, -x * SR + z * CR], terug = (u, v) => [u * CR - v * SR, u * SR + v * CR];
// ───── bomen en struiken in lijnen en groepen ─────
export function bomen(zet, vrij, { GROEVE, inDal }) {
  const ok = (x, z, m = 2.2) => Math.abs(x) < HALF - 20 && Math.abs(z) < HALF - 20 && wegAf(x, z) > m && grond(x, z) > .4 && slootDip(x, z) < .02 && !nat(x, z) && !leeg(x, z) && !vrij.some(p => Math.hypot(p[0] - x, p[1] - z) < 24) && !HOEVEN.some(p => Math.hypot(p[0] - x, p[1] - z) < 40) && Math.hypot(x - GROEVE[0], z - GROEVE[1]) > GROEVE[2] + 28;
  const meidoorn = (x, z, k) => { const h = hash(x * 5, z * 5); if (h < .07) return zet(h < .025 ? 'beuk' : 'loof', x, z, .72 + h * 3); zet('struik', x, z, .95 + hash(z * 3, x * 3) * .6 + k); };
  // heuvelland: heggen en graften om de weitjes, met af en toe een doorgang
  const lijn = (f, n0, n1, g, stap, zet2) => { for (let t = n0; t < n1; t += stap) { const [x, z] = f(t); if (zone(x, z) !== g || !ok(x, z) || g === 'heuvel' && inDal(x, z) && noise(x / 60, z / 60) < .4) continue; if (Math.floor(t / 7) % 9 === 4) continue; zet2(x, z, t); } };
  for (let i = -10; i < 40; i++) for (let b = -30; b < 30; b++) { if (hash(i * 3 + 7, b) < .4) continue; lijn(t => { const w = (noise(t / 70 + i, i) - .5) * 26; return terug(i * 92 + w, t); }, b * 130, b * 130 + 128, 'heuvel', 2.3, (x, z) => meidoorn(x + hash(x, z) - .5, z, 0)); }
  for (let j = -30; j < 30; j++) for (let b = -12; b < 40; b++) { if (hash(b * 5 + 1, j * 3) < .5) continue; lijn(t => terug(t, j * 130 + (noise(t / 60, j + 5) - .5) * 24), b * 92, b * 92 + 90, 'heuvel', 2.3, (x, z) => meidoorn(x, z + hash(z, x) - .5, .1)); }
  // akkers: hagen op de perceelsgrens
  for (let i = -20; i < 20; i++) for (let b = -2; b < 16; b++) if (hash(i + 90, b * 7) > .62) lijn(t => [i * 115 + (noise(t / 40, i) - .5) * 5, t], b * 150 + 8, b * 150 + 142, 'akker', 2.4, (x, z) => meidoorn(x, z, 0));
  // noordoostelijke weilanden: elzensingels
  for (let j = -11; j < -4; j++) for (let b = 7; b < 26; b++) if (hash(b * 3, j + 40) > .45) lijn(t => [t, j * 220 + 3 + (hash(t, j) - .5) * 1.2], b * 90 - 697, b * 90 - 612, 'weiland', 3.4, (x, z) => { if (x > 660) hash(x, z) < .72 ? zet('els', x, z, .72 + hash(z, x) * .4) : zet('struik', x, z, 1.1); });
  // bosrand: braam en vuilboom, zodat het bos niet als een muur ophoudt
  for (let z = -KERN; z < KERN; z += 4.6) for (let x = 540; x < KERN; x += 4.6) { const h = hash(x * 3 + 1, z * 3); if (h > .56) continue; const X = x + (h * 9 % 3), Z = z + (hash(z, x) * 3), g = zone(X, Z), bos = q => q === 'bos' || q === 'naald'; if (!bos(g) || [[9, 0], [-9, 0], [0, 9], [0, -9]].every(o => bos(zone(X + o[0], Z + o[1]))) || !ok(X, Z, 1.6)) continue; zet('struik', X, Z, .9 + h * 1.5); }
  // geriefbosjes in het open land
  for (let i = -7; i < 7; i++) for (let j = -7; j < 7; j++) { const h = hash(i + 33, j + 71), cx = i * 340 + h * 200, cz = j * 340 + hash(j, i) * 200, g = zone(cx, cz); if (h < .45 || !(g === 'akker' || g === 'rivier' || g === 'weiland' && cx > 640)) continue; for (let q = 0; q < 24; q++) { const a = q * 2.4, r = Math.sqrt(q / 24) * (13 + h * 9), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r * .7; if (zone(x, z) === g && ok(x, z)) q > 15 ? zet('struik', x, z, 1.2) : zet(['loof', 'els', 'beuk', 'berk'][(q * 7 + i + 14) % 4], x, z, .7 + hash(q, i) * .4); } }
  // bomen langs de landwegen: populieren in de polder, eiken bij de akkers, linden in het heuvelland
  WEGEN.forEach((w, wi) => { if (wi < 2 || wi === 6 || w.w < 2.5 || w.w > 3.2) return; w.forEach(([x, z], i) => { if (i % 3 || !i || noise(i / 26 + wi * 7, wi) < .46) return; const g = zone(x, z), t = { weiland: x > 640 ? 'populier' : null, akker: 'loof', heuvel: 'beuk', rivier: 'populier' }[g]; if (!t) return; const [a, b] = w[i - 1], l = Math.hypot(x - a, z - b) || 1; for (const s of [-8.4, 8.4]) { const X = x - (z - b) / l * s, Z = z + (x - a) / l * s; if (ok(X, Z, 3)) zet(t, X, Z, .78 + hash(X, Z) * .22); } }); });
}
// ───── waar een fietspad ophoudt ligt een rond plein van schelpen ─────
export function eindes(W, leg) {
  const m = W.mEinde ??= wegMat(1.9); m.polygonOffsetFactor = m.polygonOffsetUnits = -11; /* ligt over het eind van het fietspad heen */ for (const w of WEGEN) if (w.w < 2) for (const [x, z] of [w[0], w.at(-1)]) {
    if (WEGEN.some(q => q !== w && q.some(p => Math.hypot(p[0] - x, p[1] - z) < 7)) || loopHoogte(x, z) > grond(x, z) + .1) continue; const p = [], u = [], ix = [], R = 4.6, N = 28; if (W.kaal) for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) if (i * i + j * j < 82) W.kaal.add((Math.round(x * 2) + i) * 16384 + Math.round(z * 2) + j); for (let r = 0; r <= 5; r++) for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, d = R * r / 5, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; p.push(X, grond(X, Z) + .1, Z); u.push(.5 + r / 10, -1 - i * .2); if (r && i) { const e = r * (N + 1) + i; ix.push(e - N - 2, e - N - 1, e - 1, e - N - 1, e, e - 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); g.computeBoundingSphere(); const q = new THREE.Mesh(g, m); q.receiveShadow = true; W.ver(q, 700); W.g.add(q); leg(q); }
}
// ───── kleine dingen ─────
const box = new THREE.BoxGeometry(1, 1, 1), bol = new THREE.SphereGeometry(1, 10, 7), cil = new THREE.CylinderGeometry(1, 1, 1, 14), kei = keisteen(.3, 3, 7);
const D = (k, x, y, z, a, b, c, r) => [box, k, [x, y, z], r, [a, b, c]], C = (k, x, y, z, r, h, rot) => [cil, k, [x, y, z], rot, [r, h, r]], B = (k, x, y, z, a, b = a, c = a, r) => [bol, k, [x, y, z], r, [a, b, c]], K = (k, x, y, z, a, b, c, r) => [kei, k, [x, y, z], r, [a, b, c]], rij = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat(1);
const toon = (h, f) => '#' + new THREE.Color(h).multiplyScalar(f).getHexString(), hout = i => toon('#8f7452', .75 + hash(i, 5) * .5);
const NIEUW = {
  want: () => [D('#6a5a44', 0, .62, 0, .1, 1.3, .1), D('#b8342c', 0, 1.31, 0, .1, .11, .06), ...rij(4, i => [B('#c23c32', -.036 + i * .024, 1.4, 0, .013, .042, .014)]), B('#c23c32', .065, 1.33, 0, .014, .036, .014, [0, 0, -.7]), D('#ece4d4', 0, 1.25, 0, .108, .035, .068)],
  emmer: () => [[new THREE.CylinderGeometry(.15, .11, .28, 18, 1, true), '#5a7f9a', [0, .14, 0]], C('#6f97b4', 0, .275, 0, .155, .012), C('#26333c', 0, .272, 0, .142, .012), C('#8a6f4a', 0, .2, 0, .13, .02), [new THREE.TorusGeometry(.15, .006, 4, 14, Math.PI), '#a8acae', [0, .27, 0], [1.25, 0, 0]]],
  brandhout: () => [...rij(66, i => { const l = i / 11 | 0, x = -1 + (i % 11) * .19 + (l % 2) * .09, r = .075 + hash(i, 2) * .024, k = toon('#6a5642', .8 + hash(i, 3) * .4); return [C(k, x, .1 + l * .16, 0, r, .92, [D90, 0, 0]), C(toon('#d0ae7a', .8 + hash(i, 4) * .3), x, .1 + l * .16, 0, r * .84, .935, [D90, 0, 0]), C(toon('#a8824e', .8 + hash(i, 4) * .3), x, .1 + l * .16, 0, r * .3, .94, [D90, 0, 0])]; }), D('#4f4032', -1.14, .6, .3, .07, 1.2, .07), D('#4f4032', 1.14, .6, .3, .07, 1.2, .07), D('#4f4032', -1.14, .6, -.3, .07, 1.2, .07), D('#4f4032', 1.14, .6, -.3, .07, 1.2, .07), D('#6c3f30', 0, 1.2, 0, 2.6, .04, 1.25, [.08, 0, 0])],
  kruiwagen: () => [D('#3f6b46', 0, .5, 0, .56, .04, .72), D('#47784f', -.3, .62, 0, .03, .26, .74, [0, 0, .25]), D('#47784f', .3, .62, 0, .03, .26, .74, [0, 0, -.25]), D('#47784f', 0, .62, .38, .58, .26, .03, [.4, 0, 0]), ...[-.24, .24].flatMap(x => [buis([x, .42, -.95], [x * .5, .42, .62], .018, '#9aa0a2'), buis([x, .42, -.25], [x, 0, -.3], .018, '#9aa0a2'), C('#1c1d1e', x, .425, -.9, .024, .16, [D90, 0, 0])]), [new THREE.TorusGeometry(.15, .045, 7, 16), '#1b1c1d', [0, .19, .62], [0, D90, 0]], ...rij(9, i => [K('#5a4630', (hash(i, 1) - .5) * .4, .6 + hash(i, 2) * .1, (hash(i, 3) - .5) * .5, .13, .1, .13)])],
  melkbus: () => rij(3, i => { const x = i * .46 - .46, z = i % 2 * .18; return [C('#b4babc', x, .3, z, .17, .56), [new THREE.CylinderGeometry(.1, .17, .16, 14), '#a8aeb0', [x, .66, z]], C('#bcc2c4', x, .78, z, .11, .1), C('#d0d4d5', x, .84, z, .125, .04), [new THREE.TorusGeometry(.175, .012, 5, 18), '#8c9294', [x, .16, z], [D90, 0, 0]], [new THREE.TorusGeometry(.175, .012, 5, 18), '#8c9294', [x, .5, z], [D90, 0, 0]]]; }),
  pallets: () => rij(5, i => { const y = i * .15, a = (hash(i, 6) - .5) * .1; return [...rij(7, q => [D(hout(i * 7 + q), -.5 + q * .167, y + .135, 0, .11, .022, 1.15, [0, a, 0])]), ...[-.5, 0, .5].map(z => D(hout(i + z), 0, y + .06, z, 1.12, .1, .1, [0, a, 0]))]; }),
  molshoop: () => rij(5, i => { const a = i * 2.2, r = i ? .5 + i * .32 : 0, s = .16 + hash(i, 1) * .1; return [K('#4a3826', Math.cos(a) * r, .02, Math.sin(a) * r, s, s * .6, s), K('#5a4530', Math.cos(a) * r + .03, .07, Math.sin(a) * r, s * .55, s * .45, s * .55)]; }),
  konijnenhol: () => [B('#1c140c', 0, .05, 0, .13, .11, .15), B('#120c08', 0, .07, .05, .1, .09, .1), K('#a58f62', 0, .1, -.12, .3, .13, .2), ...rij(9, i => { const q = i / 8, w = .1 + q * .3; return [K(toon('#d9c594', .92 + hash(i, 3) * .16), (hash(i, 1) - .5) * w, .015, .14 + q * .62, .17 + q * .1, .05 * (1.3 - q), .16)]; }), ...rij(16, i => [B('#4a3a24', (hash(i, 7) - .5) * .8, .035, .2 + hash(i, 8) * .8, .012, .01, .012)])], /* gat in het zand met een waaier uitgegraven zand en keutels */
  zwerfkei: () => [K('#8f8a82', 0, .22, 0, .62, .42, .5), K('#a39c90', .72, .08, .22, .22, .16, .2), K('#7c7870', -.55, .06, .4, .16, .11, .15)],
  puin: () => rij(26, i => { const a = i * 2.4, r = Math.sqrt(i / 26) * 2.3, s = .52 - r * .16 + hash(i, 2) * .2; return [K(toon('#cfc39a', .72 + hash(i, 3) * .45), Math.cos(a) * r, .1 + (2.3 - r) * .16, Math.sin(a) * r * .8, s, s * .72, s * .85, [i, i * 2, 0])]; }),
  kiezel: () => rij(22, i => { const a = i * 2.4, r = Math.sqrt(i / 22) * .8, s = .014 + hash(i, 2) * .03; return [K(['#9a948a', '#7f7a72', '#b8ae9c', '#6c6860', '#a08a70'][i % 5], Math.cos(a) * r, s * .3, Math.sin(a) * r, s, s * .7, s)]; }),
  houtstapel: () => rij(15, i => { const l = i < 6 ? 0 : i < 11 ? 1 : 2, n = i - [0, 6, 11][l], x = -1.35 + n * .54 + l * .27, r = .24 + hash(i, 1) * .035, len = 4 + hash(i, 2) * .5; return [C(toon('#6c5238', .75 + hash(i, 3) * .4), x, .24 + l * .45, 0, r, len, [D90, 0, 0]), ...[-1, 1].flatMap(s => [C('#d8b882', x, .24 + l * .45, s * (len / 2 + .004), r * .9, .01, [D90, 0, 0]), C('#b8904e', x, .24 + l * .45, s * (len / 2 + .009), r * .42, .01, [D90, 0, 0])])]; }),
  bijenkast: () => rij(3, i => { const x = i * .78 - .78, k = ['#d8b04a', '#7fa0b0', '#e0dccc'][i]; return [D('#6a563e', x, .14, 0, .5, .28, .42), D(k, x, .48, 0, .48, .4, .46), D(toon(k, .85), x, .8, 0, .48, .22, .46), D('#8f9698', x, .94, 0, .56, .05, .54), D('#1a1610', x, .32, .235, .3, .025, .012), D('#8a7352', x, .29, .28, .34, .015, .1)]; }),
  laars: () => [C('#2f4a34', 0, .2, 0, .06, .34, [0, 0, .14]), B('#2f4a34', .05, .045, 0, .13, .05, .055), D('#1a1c1a', .05, .01, 0, .25, .025, .1), C('#17201a', -.024, .372, 0, .052, .01, [0, 0, .14])],
  wol: () => rij(7, i => [B('#e4dccb', (hash(i, 1) - .5) * .2, 1.02 + (hash(i, 2) - .5) * .09, (hash(i, 3) - .5) * .03, .035, .022, .016, [0, 0, i])]),
  knoopbord: () => [D('#5a4834', 0, .6, 0, .12, 1.2, .12), D('#3f7a48', 0, 1.0, .066, .1, .1, .01), D('#f2efe4', 0, .84, .066, .1, .1, .01), D('#d8a020', 0, .7, .066, .1, .06, .01), [new THREE.ConeGeometry(.1, .1, 4), '#4a3a2a', [0, 1.24, 0], [0, .785, 0]]],
};
export const ERFSPUL = ['brandhout', 'kruiwagen', 'melkbus', 'pallets', 'emmer', 'emmer'];
export function spullen(A) {
  wegkant(A); /* inritten, bordjes en zwerfvuil */
  Object.assign(VORM, NIEUW);
  const W = A.W, V = (x, z, r = .5) => A.vrij(x, z, r) && !W.bomenBij(x, z, r + .4).length, zet = (k, x, z, s = 1, r) => A.zet(k, x, z, r ?? hash(x, z) * 6.28, s);
  // bladhopen onder de bomen in dorp, stad en park
  A.eigen.bladhoop = { R: 95, maand: m => m > 9 && m < 13, m: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), g: () => bouw([[kei, '#6a4520', [0, .02, 0], , [.78, .3, .72]], ...rij(150, i => { const a = i * 2.4, r = Math.sqrt(i / 150) * 1.15, y = Math.max(.02, .33 * (1 - r * r * 1.25)); return [D(['#b0702c', '#8a5222', '#c89038', '#6e4420', '#a85a24'][i % 5], Math.cos(a) * r, y + hash(i, 4) * .03, Math.sin(a) * r, .13, .004, .09, [(hash(i, 1) - .5) * 1.1, a, (hash(i, 2) - .5) * 1.1])]; })]) };
  let bn = 0; for (let x = -KERN; x < KERN; x += 60) for (let z = -KERN; z < KERN; z += 60) for (const b of W.bomenBij(x, z, 42)) if (hash(b.x, b.z) < .3 && bn < 260 && ['dorp', 'stad', 'park'].includes(zone(b.x, b.z)) && b.t !== 'struik') { const X = b.x + 1.7, Z = b.z + 1.1; if (A.vrij(X, Z, .8)) { zet('bladhoop', X, Z, .7 + hash(b.z, b.x) * .6); bn++; } }
  // op het erf
  W.erven.forEach((e, i) => { const c = Math.cos(e.ry), s = Math.sin(e.ry), n = e.groot > 1.5 ? 5 : e.groot > 1.2 ? 2 : 1; for (let q = 0, m = 0; q < 16 && m < n; q++) { const kant = q % 2 ? 1 : -1, a = kant * (e.w / 2 + 1.5 + hash(i, q) * (n > 2 ? 4 : .8)), b = (hash(q, i) - .5) * e.d, x = e.x + a * c + b * s, z = e.z - a * s + b * c; if (V(x, z, 1.1)) { A.zet(ERFSPUL[(i + q * 5) % 6], x, z, e.ry + D90 * kant + (hash(q, 3) - .5) * .3, 1); m++; } } });
  // langs draad en paaltjes
  W.palen.forEach((p, i) => { const h = hash(i, 17); if (h < .016) A.zet('want', p.x, p.z, h * 400, 1, p.y - 1.3); else if (h > .93 && ['weiland', 'heide', 'heuvel'].includes(zone(p.x, p.z))) A.zet('wol', p.x + .5, p.z + 3, D90, 1, p.y - 1.2); else if (h > .5 && h < .515) { const x = p.x + .6, z = p.z + .4; if (V(x, z, .2)) zet('laars', x, z); } });
  // verspreid door het land, per gebied iets anders
  for (let i = -KERN + 40; i < KERN; i += 26) for (let j = -KERN + 40; j < KERN; j += 26) { const h = hash(i * 3 + 5, j * 7), x = i + hash(j, i) * 22, z = j + hash(i + 9, j) * 22; if (h > .4) continue; const g = zone(x, z), k = { weiland: h < .12 ? 'molshoop' : 0, rivier: h < .08 ? 'molshoop' : 0, heuvel: h < .05 ? 'molshoop' : h < .07 ? 'zwerfkei' : h < .076 ? 'bijenkast' : 0, duin: h < .3 ? 'konijnenhol' : 0, heide: h > .3 ? 'konijnenhol' : h < .06 ? 'zwerfkei' : h < .072 ? 'bijenkast' : 0, bos: h < .02 ? 'zwerfkei' : h < .055 ? 'houtstapel' : 0, naald: h < .05 ? 'houtstapel' : 0, akker: h < .012 ? 'pallets' : h < .03 ? 'zwerfkei' : 0, park: h < .03 ? 'molshoop' : 0 }[g]; if (!k || k === 'molshoop' /* die maakt molshoop.js nu zelf */ || !V(x, z, k === 'houtstapel' ? 2.4 : .8)) continue; zet(k, x, z, .85 + hash(z, x) * .5); if (k === 'houtstapel') { const e = A.L.houtstapel.at(-1); W.rail(x, z, 1.6 * e.s, 2.1 * e.s, e.y, e.y + 1.4 * e.s, e.ry); } else if (k === 'zwerfkei') { const e = A.L.zwerfkei.at(-1); if (e.s > .9) W.obst.push([x, z, .5 * e.s]); } }
  // losse stenen langs wegen, puin en struiken onder de rotswand
  WEGEN.forEach((w, wi) => { if (w.w > 3) return; w.forEach(([x, z], i) => { if (!i) return; const [a, b] = w[i - 1], l = Math.hypot(x - a, z - b) || 1; for (const s of [-1, 1]) { const h = hash(i * 7 + wi, s + 3); if (h > .42) continue; const o = s * (w.w + .1 + h), X = x - (z - b) / l * o, Z = z + (x - a) / l * o; if (!nat(X, Z) && grond(X, Z) > .2 && loopHoogte(X, Z) < grond(X, Z) + .05) zet('kiezel', X, Z, .8 + h); } }); });
  for (const [x, z, nx, nz, y] of W.rotsvoet ?? []) { const h = hash(x * 9, z * 9); if (h < .62) { const X = x - nx * (.2 + h), Z = z - nz * (.2 + h); if (!opWeg(X, Z) && !nat(X, Z)) { const e = A.zet('puin', X, Z, h * 12, .6 + hash(z, x) * .75, Math.max(y, grond(X, Z)) - .25); W.obst.push([X, Z, 1.1 * e.s]); } } }
}
export { STAD, DORP, PLEKKEN };
