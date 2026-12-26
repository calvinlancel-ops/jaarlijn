// De reiger bij de viskraam: hij staat tussen de klanten te wachten tot er iets valt. Kom je te dichtbij, dan loopt hij statig een meter op.
import * as THREE from '../vendor/three.module.min.js';
import * as G from './game.js';
import { grond, nat, vloer } from './world.js';
import { geef, neem, mond } from './gewoonte.js';
import { bouw as maak, bol, doos } from './modellen.js';
import { klank, wijs, loop, los, vlieg } from './streken.js';
import { BY_ID } from './species.js';
import { deel } from './gedrag.js';
const { P } = G, af = (a, b, c, d) => Math.hypot(a - c, b - d), rnd = (a, b) => a + Math.random() * (b - a), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), V = (x, y, z) => new THREE.Vector3(x, y, z);
let T = null, r = null, zT = 0, visG = null; export const test = { get r() { return r; }, gooi: () => { if (r) r.gT = 0; } };
const vis = () => visG ??= maak([[bol, '#a9b6bd', [0, 0, 0], , [.011, .009, .045]], [bol, '#e2e8ea', [0, -.003, .002], , [.0098, .0075, .041]], [bol, '#5c6e78', [0, .004, 0], , [.0085, .006, .042]], [doos, '#8b9aa2', [.008, 0, -.05], [0, .55, 0], [.012, .002, .02]], [doos, '#8b9aa2', [-.008, 0, -.05], [0, -.55, 0], [.012, .002, .02]], [bol, '#14181a', [.0085, .002, .033], , [.0022, .0025, .0025]], [bol, '#14181a', [-.0085, .002, .033], , [.0022, .0025, .0025]]]);
// een plek voor de kraam langs de kade, vrij van palen en klanten
const plek = (k, i = 0) => { for (let j = i; j < i + 24; j++) { const a = (j % 2 ? 1 : -1) * (.5 + (j >> 1) * .35), d = 2.5 + (j % 5) * .35, x = k.x - d, z = k.z + a * 1.5, y = vloer(x, z); if (nat(x, z) || y < .3 || Math.abs(y - vloer(k.x - 2, k.z)) > .3 || G.W.botst(x, z, .3, y, false)) continue; return [x, z]; } return [k.x - 2.6, k.z + 1]; };
function begin(k) { const [x, z] = plek(k, Math.random() * 6 | 0), sp = BY_ID['blauwe-reiger'], y = vloer(x, z), v = G.nieuweVogel(sp, { pos: V(x, y, z), soort: 'grond', gebied: 'haven' }); v.eigen = 1; v.vast = 2; v.mak = .05; v.kop = Math.atan2(-(k.z - z), k.x - x); v.toneel = 'kraam'; r = { v, k, x, z, f: 'wacht', u: 0, t: 0, gT: rnd(7, 16), kijk: 0, weg: 0 }; }
function gooi() { const k = r.k, s = V(k.x - .85, vloer(k.x - 1.5, k.z) + 1.15, k.z + rnd(-.5, .5)), v = r.v, h = Math.atan2(v.pos.x - s.x, v.pos.z - s.z) + rnd(-.25, .25), d = Math.min(af(s.x, s.z, v.pos.x, v.pos.z) - .1, 2.6) + rnd(-.3, .3), tv = .62, o = new THREE.Mesh(vis(), new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 90, specular: 0x666666 })); o.castShadow = true; o.position.copy(s); T.scene.add(o); r.vis = { o, vx: Math.sin(h) * d / tv, vz: Math.cos(h) * d / tv, vy: 1.7, st: 0 }; }
const visWeg = () => { if (r?.vis) { r.vis.o.removeFromParent(); r.vis.o.material.dispose(); r.vis = null; } };
function werk(dt) {
  const { v, k } = r, m = v.m; r.t += dt; if (v.klaar) return false; const d = af(v.pos.x, v.pos.z, P.x, P.z);
  if (r.vis) { const q = r.vis, p = q.o.position, y = vloer(p.x, p.z) + .01; if (!q.st) { q.vy -= 9.8 * dt; p.x += q.vx * dt; p.z += q.vz * dt; p.y += q.vy * dt; q.o.rotation.x += dt * 9; if (p.y <= y && q.vy < 0) { p.y = y; if (Math.abs(q.vy) > 1.4) { q.vy *= -.28; q.vx *= .4; q.vz *= .4; } else { q.st = 1; q.o.rotation.set(0, rnd(0, 6), 1.5); } klank('n600:.03 _.01 n1500:.02', p.x, p.z, .6, 22); } } }
  if (v.st !== 'zit') { r.vT = (r.vT ?? 0) + dt; return r.vT < 40; } r.vT = 0; v.toneel = 'kraam'; v.naar = null; v.pikt = v.poets = v.gr0 = 0; v.pos.y = v.bodem(); v.plek.soort = 'grond'; r.u += dt; v.dein = 0;
  const druk = d < 1.15 || d < 6 && P.snel > 3.2 || P.voertuig && d < 7; if (druk && r.f !== 'weg') { m.pik(0); m.nekDoel = 0; const X = k.x + .3, Z = k.z + rnd(-14, 14); r.f = 'weg'; r.u = 0; T.roep(v); const h = Math.atan2(v.pos.x - P.x, v.pos.z - P.z) + rnd(-.5, .5), x = v.pos.x + Math.sin(h) * 12, z = Math.abs(Z - P.z) > 8 ? Z : P.z + 12; let nx = k.x - 3, nz = z; if (nat(nx, nz) || nat(x, z) && false) { nx = r.x; nz = r.z; } vlieg(v, nx, nz); return true; }
  if (r.f === 'weg') { r.f = 'terug'; r.u = 0; }
  if (r.vis?.st && r.f !== 'pak' && r.f !== 'slik') { r.f = 'pak'; r.u = 0; }
  if (r.f === 'pak') { const p = r.vis?.o.position; if (!p) { r.f = 'wacht'; return true; } const l = af(p.x, p.z, v.pos.x, v.pos.z), R = v.r * 1.02; if (l > R + .05 && !r.p) { m.opDoel = 0; loop(v, p.x + (v.pos.x - p.x) / l * R, p.z + (v.pos.z - p.z) / l * R, .95, dt); if (r.u > 8) { visWeg(); r.f = 'wacht'; } } else { wijs(v, p.x, p.z, dt, 5); r.p = (r.p ?? 0) + dt; m.pik(r.p < .5 ? r.p * .5 : r.p < .62 ? .25 + (r.p - .5) * 6.2 : 1); if (r.p > .72) { r.p = 0; visWeg(); geef(v, 'vis', 1e9); v.eet.l *= 1.15; m.pik(0); r.f = 'slik'; r.u = 0; if (!r.meld) { r.meld = 1; T.meld('gedrag', 'kraamvis', v); } } } }
  else if (r.f === 'slik') { m.pik(0); m.opDoel = r.u < 1 ? .3 : .95; m.steek = r.u > 1 && r.u < 2.4 ? .5 + .5 * Math.sin(r.u * 9) : 0; if (r.u > 2.2 && v.eet) neem(v); if (r.u > 3.4) { m.opDoel = 0; m.steek = 0; r.f = 'terug'; r.u = 0; } }
  else if (r.f === 'opzij') { const er = loop(v, r.ox, r.oz, .42, dt); m.opDoel = .25; if (er || r.u > 6) { r.f = 'wacht'; r.u = 0; r.stil = 2; } }
  else if (r.f === 'terug') { const [x, z] = [r.x, r.z], bezet = af(x, z, P.x, P.z) < 2.6; if (bezet || loop(v, x, z, .5, dt) || r.u > 30) { r.f = 'wacht'; r.u = 0; r.stil = 1.5; } }
  else { // stil en ineengedoken, met één oog op de visboer
    v.dein = m.stap(0); r.stil = (r.stil ?? 0) - dt; if (d < 2.5 && r.stil < 0) { const h = Math.atan2(v.pos.x - P.x, v.pos.z - P.z); for (const q of [0, .7, -.7, 1.3, -1.3]) { const x = v.pos.x + Math.sin(h + q) * 1.15, z = v.pos.z + Math.cos(h + q) * 1.15; if (nat(x, z) || nat(x - .5, z) || Math.abs(vloer(x, z) - vloer(v.pos.x, v.pos.z)) > .15 || G.W.botst(x, z, .28, vloer(x, z), false)) continue; r.ox = x; r.oz = z; r.f = 'opzij'; r.u = 0; T.meld('gedrag', 'kraam', v); break; } r.stil = .8; }
    if (r.f === 'wacht') { const open = G.S.uur > 8 && G.S.uur < 19; wijs(v, k.x, k.z, dt, 1.2); if ((r.kijk -= dt) < 0) { r.kijk = rnd(1.6, 4.5); r.kh = Math.random() < .3 ? rnd(-1, 1) : rnd(-.25, .25); r.ho = Math.random() < .3 ? .55 : 0; } m.draaiDoel = r.kh ?? 0; m.opDoel = r.ho ?? 0; if (af(r.x, r.z, v.pos.x, v.pos.z) > 1.6 && af(r.x, r.z, P.x, P.z) > 3.4 && r.u > 5) { r.f = 'terug'; r.u = 0; } if (open && G.dag > .25 && !r.vis && (r.gT -= dt) < 0) { r.gT = rnd(22, 48); if (d < 40 && d > 1.6) gooi(); } } }
  return true;
}
export const zinnen = kant => ({ kraam: () => ['Een reiger bij de viskraam', 'Hij stapt statig een meter op en blijft wachten. Elke dag staat hij hier.', 1], kraamvis: v => ['Raak', `De visboer gooide een kop en de reiger was er als eerste bij, ${kant(v.pos)}.`, 2] });
const weg = () => { visWeg(); if (r) { const v = r.v; neem(v); los(v); v.klaar = true; } r = null; };
export function stap(dt) {
  if (!(T ??= deel())) return; if (r) { const v = r.v; const gaat = werk(dt); if (v.st === 'zit' && !v.klaar) { if (v.afst < 160) v.m.leef(dt); if (v.eet) mond(v, dt); v.duw(); } if (!gaat) { visWeg(); r = null; zT = 20; } }
  if ((zT -= dt) > 0) return; zT = 1.5; const L = G.W.viskramen ?? [], k = L[1]; if (!k) return; const d = af(k.x, k.z, P.x, P.z); if (r) { if (d > 190 || G.dag < .15) weg(); } else if (d < 130 && d > 9 && G.dag > .3 && G.weer.wind < .85) begin(k);
}
