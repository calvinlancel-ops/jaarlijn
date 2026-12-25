// Kraaien die een buizerd wegjagen: om de beurt stoten ze van boven op hem neer, net achter zijn rug langs, tot hij het zat is en vertrekt.
// Je hoort het eerst: twee of drie kraaien die hard schelden in de lucht, dat is bijna altijd een roofvogel.
import * as THREE from '../vendor/three.module.min.js';
import { BY_ID } from './species.js';
import { grond } from './world.js';
import { weer } from './weer.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), a1 = V(0, 0, 0), a2 = V(0, 0, 0);
let T = null, R = null, wT = 18; export const start = ctx => { T = ctx; R = null; };
const ROOF = new Set(['buizerd', 'ruigpootbuizerd', 'havik', 'zeearend', 'rode-wouw', 'zwarte-wouw', 'bruine-kiekendief', 'blauwe-kiekendief', 'wespendief', 'steenarend', 'visarend']), KRAAI = new Set(['zwarte-kraai', 'kauw', 'roek', 'bonte-kraai']);
const hoog = v => v.pos.y - Math.max(0, grond(v.pos.x, v.pos.z)), vrij = v => !v.klaar && v.st === 'zit' && !v.toneel && !v.vast && !v.streek && !v.nest && !v.eet && !(v.dut > 0);
export function begin(r, L) {
  R = { r, L: [], n: 0, max: 6 + (Math.random() * 6 | 0), t: 0, beurt: 1.2, wie: 0, h: Math.atan2(r.vel.z, r.vel.x), schrik: 0, kant: 1, weg: 0 };
  for (const v of L) { v.terugK = v.st === 'zit' ? v.plek : null; if (v.st === 'zit') { v.vlucht(V(v.pos.x, v.pos.y + 6, v.pos.z), 'x'); v.st = 'lucht'; } v.leider = null; v.trek = null; const s = { v, f: 'aan', t: 0, kant: R.L.length & 1 ? 1 : -1, d: rnd(4.5, 8), w: rnd(6) }; v.streek = { vlieg: (q, dt) => kraai(s, q, dt) }; R.L.push(s); }
  if (r.st === 'lucht') neemOver(r); return R; }
function neemOver(r) { r.tw = null; r.ver = 700; r.leider = null; r.trek = null; r.doel = null; r.streek = { vlieg: (q, dt) => roof(q, dt) }; R.h = Math.atan2(r.vel.z, r.vel.x); }
// ───── de roofvogel ─────
function roof(v, dt) {
  const q = R; if (!q || q.r !== v) { v.streek = null; return false; } q.schrik = Math.max(0, q.schrik - dt); const h = hoog(v), S = v.S, weg = q.weg > 0; if (!weg) q.h += (Math.sin(q.t * .37) * .35 + q.kant * (q.schrik > 0 ? 1.6 : 0)) * dt;
  a1.set(Math.cos(q.h), 0, Math.sin(q.h)).multiplyScalar(S.v * (weg ? 1.35 : q.schrik > 0 ? 1.15 : .85)); a1.y = q.schrik > .5 ? -3.2 : h < 14 ? 1.6 : h > 60 ? -.8 : weg ? .5 : .15; v.koers(dt, a1, q.schrik > 0 ? 3.4 : 1.5);
  v.slag(dt, q.schrik > 0 || weg || h < 14 ? 1 : .3 * Math.max(0, Math.sin(q.t * 1.1)), 0, 0, .5); if (q.schrik > .35) { const u = (q.schrik - .35) / .75; v.rol += (q.kant * 2 * Math.sin(u * 3.14) - v.rol) * Math.min(1, dt * 9); v.m.landing(.8 * Math.sin(u * 3.14)); } else v.m.landing(0); /* op zijn zij, klauwen naar de kraai */
  if (!weg && q.n >= q.max) { q.weg = .01; const P = T.P; q.h = Math.atan2(v.pos.z - P.z, v.pos.x - P.x) + rnd(-.6, .6); T.roep(v); } if (weg) { q.weg += dt; if (q.weg > 9) { v.streek = null; v.m.landing(0); v.trek = V(Math.cos(q.h) * 9, .05, Math.sin(q.h) * 9); q.klaar = 1; } } return true; }
// ───── een kraai ─────
function kraai(s, v, dt) {
  const q = R; if (!q || !q.L.includes(s)) { v.streek = null; return false; } const r = q.r, S = v.S, c = Math.cos(q.h), n = Math.sin(q.h); s.t += dt; s.w += dt;
  if (s.f === 'duik') { a1.copy(r.pos).addScaledVector(r.vel, .22); a1.y += .35 + r.r * .5; a1.sub(v.pos); const l = a1.length(); a1.setLength(Math.min(19, 9 + s.t * 11)); v.koers(dt, a1, 5.5); v.slag(dt, s.t < .3 ? .6 : .02, 0, .7, .05); v.m.bek = 1;
    if (l < 1.1 + r.r || s.t > 2.4) { if (l < 3.5 + r.r) { q.n++; q.schrik = 1.1; q.kant = s.kant * (Math.random() < .8 ? 1 : -1); if (Math.random() < .5) T.roep(r); } T.roep(v); s.f = 'op'; s.t = 0; s.x = v.vel.x; s.z = v.vel.z; s.kant *= -1; } return true; }
  if (s.f === 'op') { const l = Math.hypot(s.x, s.z) || 1; a1.set(s.x / l * 8 - n * s.kant * 3, 7.5, s.z / l * 8 + c * s.kant * 3); v.koers(dt, a1, 3.2); v.slag(dt, 1, 0, 0, .4); if (s.t > 1.1) { s.f = 'aan'; s.t = 0; } return true; }
  const af = q.weg > 5.5 ? 60 : 0; a1.set(r.pos.x - c * (s.d * .8 + af) - n * s.kant * s.d * .7 + Math.sin(s.w * 1.3) * 1.6, r.pos.y + s.d * .75 + Math.sin(s.w * 1.9) * 1.2, r.pos.z - n * (s.d * .8 + af) + c * s.kant * s.d * .7 + Math.cos(s.w * 1.1) * 1.6).sub(v.pos); const l = a1.length(); s.l = l; a1.multiplyScalar(1.1).addScaledVector(r.vel, .9).clampLength(3, S.v * (l > 25 ? 1.5 : 1.25)); v.koers(dt, a1, 2.6); v.slag(dt, 1); if (Math.random() < dt * (l < 40 ? .45 : .2)) { T.roep(v); v.m.bek = 1; } return true; }
function klaar() { for (const s of R.L) { const v = s.v; v.streek = null; if (v.klaar) continue; const p = v.terugK && !v.terugK.pos ? null : v.terugK ?? T.zoekPlek(v.sp, v.pos.x, v.pos.z, 70); if (p && p.soort !== 'lucht') { v.plek = p; v.vlucht(p.pos.clone(), 'zit'); } else { v.st = 'lucht'; v.trek = V(v.vel.x, .3, v.vel.z).setLength(10); } } if (R.r.streek) R.r.streek = null; R.r.m.landing(0); R = null; wT = rnd(110, 240); }
export function stap(dt) {
  if (!T) return; if (R) { const q = R; q.t += dt; q.L = q.L.filter(s => !s.v.klaar); if (q.r.klaar || !q.L.length || q.t > 75 || q.klaar) { klaar(); return; } if (q.r.st === 'zit') { if (q.n > 1) { const r = q.r; r.vlucht(V(r.pos.x, r.pos.y + 7, r.pos.z), 'x'); r.st = 'lucht'; r.hoog = r.pos.y + 12; r.basis.copy(r.pos); neemOver(r); } } else if (!q.r.streek) { klaar(); return; }
    if (!q.gemeld && q.n > 0 && q.r.afst < 170) { q.gemeld = 1; T.meld('gedrag', 'pesten', q.r); } if (q.weg < 4 && (q.beurt -= dt) < 0) { const L = q.L.filter(s => s.f === 'aan' && s.l < 14 && s.t > .5); if (L.length && !q.L.some(s => s.f === 'duik')) { const s = L[q.wie++ % L.length]; s.f = 'duik'; s.t = 0; q.beurt = rnd(.9, 2.5); } else q.beurt = .2; } return; }
  if ((wT -= dt) > 0) return; wT = 3.5; if (T.dag() < .35 || weer.regen > .35 || weer.mist > .6) return; const r = T.vogels.find(v => ROOF.has(v.sp.id) && !v.klaar && !v.jacht && !v.streek && !v.nest && !v.vast && v.afst > 22 && v.afst < 185 && (v.st === 'lucht' && hoog(v) < 75 && hoog(v) > 7 || v.st === 'zit' && ['boom', 'paal'].includes(v.plek.soort))); if (!r || Math.random() > .3) return;
  let L = T.vogels.filter(v => KRAAI.has(v.sp.id) && (vrij(v) || v.st === 'lucht' && !v.streek && !v.klaar) && v.pos.distanceTo(r.pos) < 150).sort((a, b) => a.pos.distanceTo(r.pos) - b.pos.distanceTo(r.pos)).slice(0, 2 + (Math.random() * 3 | 0));
  while (L.length < 2) { const P = T.P, h = Math.atan2(r.pos.z - P.z, r.pos.x - P.x) + rnd(-1, 1); a2.set(r.pos.x + Math.cos(h) * 95, 0, r.pos.z + Math.sin(h) * 95); a2.y = Math.max(0, grond(a2.x, a2.z)) + rnd(10, 16); const v = T.maak(BY_ID['zwarte-kraai'], { pos: a2.clone(), soort: 'lucht', gebied: 'weiland' }); L.push(v); } begin(r, L); }
export const test = { get R() { return R; }, nu: () => { wT = 0; }, stop: () => R && klaar() };
