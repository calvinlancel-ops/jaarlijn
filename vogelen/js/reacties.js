// Mensen merken je op. Loop je tegen iemand aan, dan stapt die opzij; kom je te hard aanrijden, dan springt die weg en kijkt je boos na. Een claxon laat hoofden draaien, en wie rakelings passeert krijgt een blik.
// Het werkt op iedereen die in de buurt beweegt (mens.js houdt dat bij): een verschuiving en een houding bovenop wat iemand al deed.
import * as THREE from '../vendor/three.module.min.js';
import * as G from './game.js';
import * as geluid from './audio.js';
import * as stem from './stem.js';
import { nabije } from './mens.js';
import { vloer, nat } from './world.js';
const { P } = G, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, hoek = a => Math.atan2(Math.sin(a), Math.cos(a)), kies = L => L[Math.random() * L.length | 0], v = new THREE.Vector3();
const SORRY = ['Sorry!', 'O, pardon.', 'Oeps, sorry.', 'Ga je gang.', 'Pardon.'], BOOS = ['Hé, kijk uit!', 'Kun je niet uitkijken?', 'Doe even rustig, zeg.', 'Nou zeg!'], ERG = ['Nu is het wel genoeg.', 'Laat me met rust!', 'Alweer jij?'], SCHRIK = ['Hé!', 'Kijk uit!', 'Rustig aan!', 'Ho!'], KIND = ['Hé!', 'Au!', 'Kijk uit!'];
let roepT = 0; const fout = new WeakMap(); // hoe vaak je iemand al raakte
function roep(m, L) { if (roepT > 0 || G.spel.praat || G.spel.film) return; roepT = 3; const t = kies(m.kind ? KIND : L); m.getWorldPosition(v); G.meld('roept', t, v.clone(), (m.kind ? 1.25 : 1.75) * 1.02, 2.1); if (!stem.stand().praat) { stem.zeg(t, 'voorbijganger' + (m.nr + (m.vorm?.k ?? 0) * 8), m.nr, null, { kind: m.kind, hard: .9 }); m.lip = stem.lip; } m.praat = 1; setTimeout(() => { if (!G.spel.praat) m.praat = 0; }, 900); }
// een reactie: s = opzij | spring | kijk; doel = verschuiving in de wereld; bron = waar iemand naar kijkt
const zet = (m, s, o = {}) => { const r = m.re; if (r && r.s === 'spring' && r.t < 1.2) return null; return m.re = { s, t: 0, d: 2, x0: r?.x ?? 0, z0: r?.z ?? 0, x: r?.x ?? 0, z: r?.z ?? 0, dx: r?.x ?? 0, dz: r?.z ?? 0, w: r?.w ?? 0, ...o }; };
const vrij = (x, z, y) => !nat(x, z) && Math.abs(vloer(x, z, y) - y) < .5 && !G.W.botst(x, z, .22, y);
/** plek naast de lijn (ux, uz) waar iemand op px, pz naartoe kan, op afstand af */
function uitwijk(px, pz, y, ux, uz, af) { const zij = Math.sign((px - P.x) * uz - (pz - P.z) * ux) || (Math.random() < .5 ? 1 : -1); for (const k of [af, af * .7, af * .45]) for (const s of [zij, -zij]) for (const voor of [.15, .5, -.1]) { const x = px + uz * s * k + ux * voor * k, z = pz - ux * s * k + uz * voor * k; if (vrij(x, z, y)) return [x - px, z - pz]; } return null; }
/** iedereen binnen r kijkt om naar (x, z) */
export function omkijken(x, z, r, duur = 2.2, behalve) { for (const [m] of nabije()) { if (m === behalve || m.eigen || m.praat || !m.visible || !m.parent) continue; const e = m.matrixWorld.elements, d = Math.hypot(e[12] - x, e[14] - z); if (d > r || d < .5) continue; const q = m.re; if (q && q.s !== 'kijk') continue; zet(m, 'kijk', { t: -Math.random() * .45 - d * .01, d: duur * (.8 + Math.random() * .5), bx: x, bz: z, schrik: d < 9 ? .45 : .15 }); } }
/** je claxon of bel: wie vlak voor je loopt gaat opzij, de rest kijkt om */
export function toeter(bel) { const s = -Math.sin(P.yaw), c = -Math.cos(P.yaw), h = P.voertuig ? P.voertuig.h : P.yaw, ux = P.voertuig ? -Math.sin(h) : s, uz = P.voertuig ? -Math.cos(h) : c; omkijken(P.x, P.z, bel ? 14 : 28, bel ? 1.4 : 2.6); for (const [m] of nabije()) { if (m.eigen || !m.parent || m.staat !== 'loop') continue; const e = m.matrixWorld.elements, dx = e[12] - P.x, dz = e[14] - P.z, voor = dx * ux + dz * uz, zij = Math.abs(dx * uz - dz * ux); if (voor > .5 && voor < (bel ? 7 : 10) && zij < 1.5) { const u = uitwijk(e[12], e[14], e[13], ux, uz, bel ? .9 : 1.5); if (u) zet(m, 'opzij', { dx: u[0], dz: u[1], d: 2.6, bx: P.x, bz: P.z, snel: 2, pardon: 0, schrik: bel ? .15 : .4 }); } } }
let px = P.x, pz = P.z;
export function stap(dt) {
  roepT -= dt; const vx = (P.x - px) / Math.max(dt, .004), vz = (P.z - pz) / Math.max(dt, .004); px = P.x; pz = P.z; const rijdt = P.voertuig && !P.voertuig.vaart, wiel = rijdt || P.fiets, echt = Math.hypot(vx, vz), wx = wiel ? vx : P.wx ?? 0, wz = wiel ? vz : P.wz ?? 0, w = Math.hypot(wx, wz), ux = w ? wx / w : 0, uz = w ? wz / w : 0, stil = G.spel.praat || G.spel.film || echt > 60;
  for (const [m] of nabije()) {
    if (m.eigen || !m.parent) continue; const e = m.matrixWorld.elements, ox = m.re?.x ?? 0, oz = m.re?.z ?? 0, mx = e[12] + ox, mz = e[14] + oz, dx = mx - P.x, dz = mz - P.z, d = Math.hypot(dx, dz), hoog = Math.abs(e[13] - (P.gy ?? e[13])) < 1.4; let r = m.re;
    if (!stil && hoog && m.visible && m.staat === 'loop' && !(r?.s === 'spring' && r.t < 1)) {
      const voor = dx * ux + dz * uz, zij = Math.abs(dx * uz - dz * ux);
      if (wiel && w > 4 && voor > 0 && voor < w * 1.05 + 1 && zij < (rijdt ? 1.6 : 1.0) && d < 15) { const u = uitwijk(mx, mz, e[13], ux, uz, rijdt ? 2.1 - zij * .5 : 1.5); if (u && zet(m, 'spring', { dx: ox + u[0], dz: oz + u[1], d: 4.2, bx: P.x, bz: P.z, volg: 1, schrik: 1, boos: 1 })) { roep(m, SCHRIK); fout.set(m, (fout.get(m) ?? 0) + 1); continue; } }
      else if (!wiel && w > .5 && d < .74 && voor > .2 && !(r?.s === 'opzij' && r.t < .7)) { const n = (fout.get(m) ?? 0) + 1; fout.set(m, n); const hard = w > 4.3 || n > 2, u = uitwijk(mx, mz, e[13], ux, uz, hard ? .85 : .62); if (zet(m, 'opzij', { dx: ox + (u?.[0] ?? 0), dz: oz + (u?.[1] ?? 0), d: hard ? 3.6 : 2.6, bx: P.x, bz: P.z, volg: 1, schrik: hard ? .7 : .28, boos: hard ? 1 : 0, pardon: hard ? 0 : 1 })) { roep(m, n > 4 ? ERG : hard ? BOOS : SORRY); geluid.tik.stap?.('gras'); if (n === 1) continue; } }
      else if (!r && w > .5 && d < 1.7 && !m.praat && (m.blikT ?? 0) < m.t) { m.blikT = m.t + 14 + Math.random() * 10; zet(m, 'kijk', { d: 1.5 + Math.random(), bx: P.x, bz: P.z, volg: 1, knik: Math.random() < .5 ? 1 : 0 }); }
      r = m.re; }
    if (!r) continue; r.t += dt; if (r.t < 0) continue; if (r.volg) { r.bx = P.x; r.bz = P.z; }
    const uit = cl((r.d - r.t) * 2.2), op = cl(r.t * (r.s === 'spring' ? 9 : 5)), T = r.s === 'spring' ? .52 : .62; m.rk = sm(Math.min(op, uit)); m.rkh = hoek(Math.atan2(-(r.bx - mx), -(r.bz - mz)) - m.rotation.y); m.rz = (r.schrik ?? 0) * sm(cl(r.t * 10)) * (1 - sm((r.t - (r.s === 'spring' ? .55 : .35)) / .6)); m.rb = (r.boos ?? 0) * sm((r.t - .7) * 2) * uit; m.rp = (r.pardon ?? 0) * sm((r.t - .15) * 4) * sm((1.7 - r.t) * 2.5); m.rn = (r.knik ?? 0) * Math.sin(cl((r.t - .35) / .5) * Math.PI);
    const u = cl(r.t / T), heen = r.s === 'spring' ? 1 - (1 - u) ** 2 : sm(u); let tx = r.dx, tz = r.dz; // eerst opzij, daarna langzaam terug zodra jij weg bent
    if (r.t < T) { r.x = r.x0 + (tx - r.x0) * heen; r.z = r.z0 + (tz - r.z0) * heen; const l = Math.hypot(tx - r.x0, tz - r.z0); m.rs = l > .05 ? Math.sin(u * Math.PI) : 0; m.rsp = u; } else { m.rs = 0; const l = Math.hypot(r.x, r.z); if (l > .001 && (d > 1.5 || r.t > r.d) && r.t > 1.4) { const k = Math.max(0, l - dt * .55) / l, nx = r.x * k, nz = r.z * k; if (Math.hypot(e[12] + nx - P.x, e[14] + nz - P.z) > .62 || wiel) { r.x = nx; r.z = nz; r.terug = 1; } } }
    const h = m.rotation.y, c = Math.cos(h), s = Math.sin(h), rx = r.x * c - r.z * s, rz = r.x * s + r.z * c, q = m.scale.x || 1; m.wrap.position.set(rx / q, (r.s === 'spring' && r.t < T ? Math.sin(u * Math.PI) * .13 : 0) + (Math.abs(r.x) + Math.abs(r.z) > .01 ? (vloer(e[12] + r.x, e[14] + r.z, e[13]) - vloer(e[12], e[14], e[13])) || 0 : 0), rz / q); m.rzij = Math.sign((tx - r.x0) * c - (tz - r.z0) * s) || 1; m.rvoor = cl(((tx - r.x0) * -s - (tz - r.z0) * c) * 1.2, -1, 1);
    if (r.t > r.d && Math.hypot(r.x, r.z) < .01) { m.re = null; m.wrap.position.set(0, 0, 0); m.rk = m.rz = m.rb = m.rp = m.rs = m.rn = 0; }
  }
}
export const test = { zet, fout, uitwijk };
