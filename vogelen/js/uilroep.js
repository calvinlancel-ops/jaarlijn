// Fluiten als een uil: door je handen, in de schemer. Woont er een bosuil in de buurt, dan antwoordt hij en komt hij bij elke keer dichterbij kijken.
import * as G from './game.js';
import * as geluid from './audio.js';
import { zone, grond } from './world.js';
import './leven.js';
const { P, uit, spel, haak, BY_ID, THREE } = G, T2 = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), BOS = new Set(['bos', 'naald', 'park', 'dorp', 'heide', 'heuvel', 'stad']), WOONT = { bos: .85, naald: .8, park: .7, dorp: .55, heuvel: .5, heide: .35, stad: .3 };
const hash = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
export const kan = () => !P.voertuig && !P.fiets && uit.g === 'oog' && !spel.praat && !spel.film && !spel.titel && !G.W.binnen?.nu && G.dag < .4 && BOS.has(zone(P.x, P.z)) && G.W.bomenBij(P.x, P.z, 45).some(t => t.t !== 'struik');
// hoe… hoe, hoehoehoehoe: een holle toon met wat adem erdoor
const toon = () => geluid.klankje('uilfluit', 3.7, sr => { let l = 0, a = 0, b = 0; const S = [[.05, .75, 640, 590], [1.75, .16, 610, 600], [2.08, 1.35, 640, 575]]; return t => { let e = 0, f = 600; for (const [q, d, f0, f1] of S) { const u = (t - q) / d; if (u > 0 && u < 1) { e = Math.min(1, u * d * 11) * Math.min(1, (1 - u) * d * 7) * (q > 2 ? .72 + .28 * Math.sin(T2 * 7.2 * (t - q)) : 1); f = f0 + (f1 - f0) * u + (q > 2 ? 11 * Math.sin(T2 * 7.2 * (t - q)) : 0); } } l += f / sr; const n = Math.random() * 2 - 1; a += (n - a) * .13; b += (a - b) * .04; return e * (Math.sin(T2 * l) * .62 + Math.sin(T2 * 2 * l) * .07 + Math.sin(T2 * 3 * l) * .03 + (a - b) * .5); }; });
let laatst = -99, klok = 0, stilT = 0, plan = [], uil = null, beurt = 0, nachtNr = -1, dichtbij = 0;
const straks = (s, f) => plan.push([klok + s, f]), nacht = () => Math.floor(G.S.dag + (G.S.uur > 12 ? .5 : -.5) + .01), sp = () => BY_ID.bosuil, V = (x, y, z) => new THREE.Vector3(x, y, z);
const leeft = v => v && !v.klaar && v.m.parent, tip = (n, t) => { const S = G.S; if ((S.uiltip ?? 0) < n) { S.uiltip = n; G.meld('toast', t, '', 6500); } };
// een boom op de goede afstand, het liefst waar je naar kijkt
function boom(a, b) { let g = null, gw = 1e9; for (const t of G.W.bomenBij(P.x, P.z, b)) { const d = Math.hypot(t.x - P.x, t.z - P.z); if (t.t === 'struik' || d < a || t.s < .5) continue; const h = Math.atan2(-(t.x - P.x), -(t.z - P.z)) - P.yaw, q = Math.abs(Math.atan2(Math.sin(h), Math.cos(h))) + Math.random() * .7; if (q < gw) { gw = q; g = t; } } return g; }
function plek(t) { const p = G.W.bomenG.zitplek(t, Math.atan2(P.z - t.z, P.x - t.x), Math.random); return { pos: p, soort: 'boom', gebied: zone(t.x, t.z), boom: t }; }
const roept = (v, soort = 'z') => leeft(v) && G.klinkt(v, soort);
function haalUil() { if (leeft(uil)) return uil; uil = G.vogels.filter(v => v.sp.id === 'bosuil' && v.afst < 170 && !v.toneel).sort((a, b) => a.afst - b.afst)[0] ?? null; if (uil) { uil.vast = 1; uil.mak = .22; } return uil; }
function kom(a, b, klaar) { // naar een boom dichterbij
  const t = boom(a, b); if (!t) return false; const p = plek(t); if (!haalUil()) { const h = Math.atan2(t.x - P.x, t.z - P.z), d = rnd(105, 130), x = P.x + Math.sin(h) * d, z = P.z + Math.cos(h) * d; uil = G.plaats(sp(), { ...p, pos: V(x, grond(x, z) + 9, z) }, 1, 1); if (!uil) return false; uil.mak = .22; }
  uil.plek = p; uil.vast = 1; uil.vlucht(p.pos, 'zit'); straks(rnd(6, 9), klaar); return true; }
function antwoord(n) {
  geluid.laad(sp()); if (n === 1 && !haalUil()) { const h = P.yaw + Math.PI + rnd(-1.6, 1.6), d = rnd(110, 160), x = P.x + Math.sin(h) * d, z = P.z + Math.cos(h) * d; G.klinkt({ sp: sp(), pos: V(x, Math.max(0, grond(x, z)) + 9, z), afst: d, st: 'zit', m: { parent: 1 }, plek: { gebied: zone(x, z), soort: 'boom' }, nachts: 1 }, 'z'); tip(2, '<b>Hij antwoordt</b>Een bosuil denkt dat hier een vreemde uil zit. Fluit nog eens, dan komt hij kijken.'); return; }
  if (n <= 2) { if (!kom(38, 75, () => { roept(uil); if (Math.random() < .4) straks(rnd(5, 8), () => { const h = rnd(0, T2), x = P.x + Math.sin(h) * 120, z = P.z + Math.cos(h) * 120; G.klinkt({ sp: sp(), pos: V(x, 9, z), afst: 120, st: 'zit', m: { parent: 1 }, plek: { gebied: zone(x, z), soort: 'boom' }, nachts: 1 }, 'r'); }); })) roept(uil); return; } /* soms roept het vrouwtje ertussendoor */
  if (n === 3) { if (!kom(13, 27, () => { dichtbij = 75; roept(uil); tip(3, '<b>Hij zit vlakbij</b>Beweeg niet te veel. Hij zoekt de uil die jij bent.'); })) { dichtbij = 60; roept(uil); } return; }
  if (n === 4) roept(uil, 'r'); // daarna heeft hij je door
}
export function fluit() {
  if (!kan() || klok - laatst < 4.2) return false; laatst = klok; const b = toon(); if (b) geluid.los(b, { vol: .3, pan: 0, ver: 0, wet: .35 }); haak.gefloten?.();
  if (nachtNr !== nacht()) { nachtNr = nacht(); beurt = 0; } const m = G.maand(), z = zone(P.x, P.z), kans = (WOONT[z] ?? 0) * (m > 4 && m < 9 ? .45 : 1) * (G.weer.regen > .3 || G.weer.wind > .75 ? .3 : 1), hier = hash(Math.floor(P.x / 260), Math.floor(P.z / 260), nachtNr) < kans || haalUil(); G.S.uilfluit = (G.S.uilfluit ?? 0) + 1;
  if (hier) { const n = ++beurt; if (n < 5) straks(3.6 + rnd(2.5, 6.5), () => antwoord(n)); } else tip(1, '<b>Het blijft stil</b>Hier woont geen bosuil, of hij heeft geen zin. Probeer het in een ander stuk bos.'); return true; }
function stap(dt) {
  klok += dt; stilT = P.snel < .25 ? stilT + dt : 0; if (plan.length) { const L = plan; plan = []; for (const q of L) if (q[0] > klok) plan.push(q); else if (!spel.pauze) q[1](); }
  if (dichtbij > 0 && (dichtbij -= dt) <= 0 && leeft(uil)) { uil.vast = 0; uil.mak = 1; uil.opvliegen(true); uil = null; } if (uil && !leeft(uil)) uil = null; if (uil && !dichtbij && klok - laatst > 90) { uil.vast = 0; uil.mak = 1; uil = null; } }
const oud = haak.speler; haak.speler = dt => { oud?.(dt); stap(dt); };
export const knop = () => stilT > 3 && (G.TOUCH || (G.S.uilfluit ?? 0) < 4) && kan() ? { tekst: 'Fluit als een uil', toets: 'KeyJ', f: fluit } : null;
export const test = { stand: () => ({ beurt, uil, dichtbij, plan: plan.length, klok }), antwoord, stap };
geluid.klaarzetten([toon]);
