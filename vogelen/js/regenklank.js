// Regen klinkt naar waar hij op valt: dof op gras, tikkend op blad, plinkend op water, hard op straat, hol op het dak van de hut en vlak boven je op een paraplu, een tent of een autodak.
// Je hoort links wat links van je ligt. Elke ondergrond is één kort, zelf berekend stukje dat rondloopt; het wordt pas gemaakt als het nodig is en verdwijnt als het droog is.
import * as G from './game.js';
import * as geluid from './audio.js';
import { zone, grond, nat, opWeg, loopHoogte } from './world.js';
const { P } = G, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a), SR = 24000, DUUR = 2.6;

// n: druppels per tel · f: hoe helder de tik · t: hoe lang hij naklinkt · r: toon van wat er meetrilt [laag, hoog, sterkte, lengte] · p: kans op een plinkje in het water · v: hoe hard het geheel is
const STOF = {
  gras: { n: 420, f: [.1, .22], t: [.0016, .004], v: .5 }, blad: { n: 300, f: [.25, .55], t: [.0012, .0035], r: [900, 2100, .25, .004], v: .85 }, zand: { n: 460, f: [.05, .1], t: [.0014, .003], v: .4 },
  steen: { n: 640, f: [.6, .95], t: [.0008, .003], v: .8 }, water: { n: 330, f: [.4, .75], t: [.001, .003], p: .4, v: .9 }, hout: { n: 230, f: [.3, .6], t: [.0012, .003], r: [230, 520, .9, .022], v: 1 },
  doek: { n: 260, f: [.2, .42], t: [.0014, .004], r: [150, 330, 1.1, .016], v: 1.15 }, blik: { n: 250, f: [.55, .9], t: [.0008, .002], r: [620, 1900, .7, .03], v: 1 }, glas: { n: 170, f: [.6, .95], t: [.0007, .002], r: [1700, 3600, .4, .009], v: .7 }, pannen: { n: 380, f: [.16, .34], t: [.0014, .004], r: [420, 780, .35, .01], v: .6 },
};
export function reken(k) { // één rondlopend stukje: elke druppel is een tikje, met wat er meetrilt
  const q = STOF[k], N = DUUR * SR | 0, d = new Float32Array(N), M = q.n * DUUR | 0;
  for (let i = 0; i < M; i++) { const a = rnd(0, N) | 0, s = Math.random() ** 3.2 * .92 + .08, f = rnd(...q.f), t = rnd(...q.t) * SR, L = Math.min(N, t * 6 | 0); let l = 0; for (let j = 0; j < L; j++) { l += (Math.random() * 2 - 1 - l) * f; d[(a + j) % N] += l * s * Math.exp(-j / t); }
    if (q.r) { const w = rnd(q.r[0], q.r[1]) / SR * 6.2832, e = q.r[3] * SR * rnd(.7, 1.3), h = Math.min(N, e * 5 | 0), u = s * q.r[2] * .32; for (let j = 0; j < h; j++) d[(a + j) % N] += Math.sin(w * j) * u * Math.exp(-j / e) * Math.min(1, j / 6); }
    if (q.p && Math.random() < q.p) { const f0 = rnd(900, 3100), e = rnd(.008, .03) * SR, b = a + rnd(60, 340) | 0, h = e * 5 | 0; let fz = 0; for (let j = 0; j < h; j++) { fz += f0 * (1 + .32 * j / e) / SR * 6.2832; d[(b + j) % N] += Math.sin(fz) * s * .42 * Math.exp(-j / e) * Math.min(1, j / 10); } } }
  let r = 0; for (const x of d) r += x * x; r = Math.sqrt(r / N) || 1; let top = 0; for (let i = 0; i < N; i++) { d[i] *= .1 / r; d[i] = Math.tanh(d[i] * 1.2) / 1.2; top = Math.max(top, Math.abs(d[i])); } return d; // alles even hard, uitschieters zacht afgetopt
}

// ───── waar valt hij op? ─────
const waarop = (x, z) => { const h = loopHoogte(x, z), g = zone(x, z); if (h > grond(x, z) + .08) return 'hout'; if (nat(x, z)) return 'water'; if (opWeg(x, z) || g === 'stad' || g === 'haven') return 'steen'; if (g === 'strand' || g === 'wad') return 'zand'; if (g === 'bos' || g === 'naald' || g === 'riet') return 'blad'; return 'gras'; };
const tent = (x, z) => { const T = G.W.tenten; if (T) for (const [a, b, r] of T) if (Math.hypot(a - x, b - z) < r + 2.6) return [a, b]; return null; };
let W = new Map(), mT = 0; const bij = (k, l, r) => { const q = W.get(k) ?? [0, 0]; q[0] += l; q[1] += r; W.set(k, q); };
function meet() {
  W = new Map(); const auto = P.voertuig && !P.voertuig.vaart && !P.voertuig.open, bin = G.W.binnen.nu, hut = !bin && G.droogHut();
  if (auto) { bij('blik', 1.1, 1.1); bij('glas', .5, .5); return; } if (bin) { bij('pannen', .42, .42); bij('glas', .22, .22); return; }
  const buit = hut ? .3 : P.plu ? .62 : 1, s = Math.sin(P.yaw), c = Math.cos(P.yaw); if (hut) bij('hout', .95, .95); else if (P.plu) bij('doek', .8, .95); else bij('doek', .1, .1); // op je eigen jas
  for (const [R, w] of [[2, .13], [6.5, .09]]) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832 + R, zij = Math.sin(a), v = Math.cos(a), x = P.x + (c * zij - s * v) * R, z = P.z + (-s * zij - c * v) * R, g = w * buit, l = g * (1 - zij * .8), r = g * (1 + zij * .8); let k = waarop(x, z); if (G.maand() > 3 && G.maand() < 12 && k !== 'water' && G.W.bomenBij(x, z, 3).some(t => t.t !== 'riet')) k = 'blad'; bij(k, l, r); }
  const t = tent(P.x, P.z); if (t) { const dx = t[0] - P.x, dz = t[1] - P.z, d = Math.hypot(dx, dz) || 1, zij = (dx * c - dz * s) / d, g = .7 * cl(1.6 - d / 3.4); bij('doek', g * (1 - zij * .8), g * (1 + zij * .8)); }
}

// ───── laten klinken ─────
const S = new Map(); let bus = null, dT = 0;
function bron(k) { const K = geluid.keten(); if (!K) return null; bus ??= (() => { const g = K.ctx.createGain(); g.gain.value = 1; g.connect(K.uit); return g; })(); const b = K.ctx.createBuffer(1, DUUR * SR | 0, SR); b.copyToChannel(reken(k), 0); const uit = [-1, 1].map(z => { const s = K.ctx.createBufferSource(), g = K.ctx.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = z < 0 ? .985 : 1.03; /* net anders, dan hoor je de herhaling niet */ g.gain.value = 0; let e = g; if (K.ctx.createStereoPanner) { e = K.ctx.createStereoPanner(); e.pan.value = z * .8; g.connect(e); } s.connect(g); e.connect(bus); s.start(0, Math.random() * DUUR); return { s, g, e }; }); return { uit, stil: 0 }; }
export function stap(dt) {
  if ((mT -= dt) > 0) return; mT = .45; const r = G.weer.regen, K = geluid.keten(), aan = !G.spel.titel && G.weer.wit < .4 && r > .03 && K?.ctx.state === 'running' && geluid.aan; if (!aan && !S.size) return; if (aan) meet(); else W = new Map();
  const nu = K?.ctx.currentTime ?? 0, h = .95 * r ** .75; for (const [k, [l, q]] of W) if (l + q > .05 && !S.has(k)) { if ((dT -= mT) > 0) continue; dT = .4; const b = bron(k); if (b) S.set(k, b); } // hooguit één nieuwe per keer
  for (const [k, b] of S) { const g = W.get(k) ?? [0, 0]; b.uit.forEach((u, i) => u.g.gain.setTargetAtTime(Math.min(1.1, g[i]) * STOF[k].v * h, nu, .5)); b.stil = g[0] + g[1] > .02 ? 0 : b.stil + .45; if (b.stil > 12) { b.uit.forEach(u => { u.s.stop(); u.e.disconnect(); }); S.delete(k); } }
}
export const test = { S, STOF, reken, meet: () => (meet(), W), waarop };
