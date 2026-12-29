// Regen klinkt naar waar hij op valt: dof op gras, tikkend op blad, plinkend op water, hard op straat, hol op het dak van de hut en vlak boven je op een paraplu, een tent of een autodak.
// Je hoort links wat links van je ligt. Elke ondergrond is één kort, zelf berekend stukje dat rondloopt; het wordt pas gemaakt als het nodig is en verdwijnt als het droog is.
import * as G from './game.js';
import * as geluid from './audio.js';
import { zone, grond, nat, opWeg, loopHoogte } from './world.js';
const { P } = G, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a), SR = 24000, DUUR = 4.7;

// ruis: [van, tot] de gelijkmatige sluier van duizenden druppels samen, in hertz · n: losse druppels per tel die je er net bovenuit hoort · d: hun toon [laag, hoog] · t: hoe lang zo'n tik duurt · l: hoe hard de tikken naast de sluier zijn
// r: wat er heel licht meetrilt [laag, hoog, sterkte, lengte] · p: kans op een klein plinkje in het water · v: hoe hard het geheel is. Vooral ruis en nauwelijks tonen: echte regen zingt niet
const STOF = {
  gras: { ruis: [350, 3200], n: 60, d: [700, 2600], t: [.002, .005], l: .35, v: .5 }, blad: { ruis: [600, 4200], n: 90, d: [1300, 4800], t: [.0015, .005], l: .7, v: .75 }, zand: { ruis: [300, 2200], n: 40, d: [500, 1600], t: [.002, .005], l: .3, v: .42 },
  steen: { ruis: [900, 6500], n: 90, d: [2200, 8000], t: [.0008, .0028], l: .5, v: .7 }, water: { ruis: [700, 4600], n: 55, d: [1800, 6000], t: [.001, .003], l: .4, p: .16, v: .7 }, hout: { ruis: [220, 3000], n: 55, d: [500, 2400], t: [.002, .006], l: .75, r: [170, 380, .05, .012], v: .8 },
  doek: { ruis: [450, 3800], n: 45, d: [600, 2800], t: [.002, .005], l: .8, r: [170, 330, .035, .01], v: .8 }, blik: { ruis: [500, 5000], n: 60, d: [1200, 6000], t: [.0012, .004], l: .75, r: [500, 1500, .03, .012], v: .75 }, glas: { ruis: [1200, 6500], n: 40, d: [2400, 8000], t: [.0008, .003], l: .7, v: .55 }, pannen: { ruis: [300, 2600], n: 50, d: [500, 2200], t: [.002, .006], l: .5, r: [300, 600, .025, .01], v: .55 },
};
const kan = f => 1 - Math.exp(-6.2832 * f / SR);
export function reken(k) { // één rondlopend stukje: een zachte sluier van ruis met losse tikjes erin
  const q = STOF[k], N = DUUR * SR | 0, d = new Float32Array(N), w = new Float32Array(N), M = q.n * DUUR | 0, hoog = kan(q.ruis[1]), laag = kan(q.ruis[0]); let a = 0, b = 0, c = 0, r = 0;
  for (let i = 0; i < N; i++) w[i] = Math.random() * 2 - 1; for (let i = -4000; i < N; i++) { a += (w[(i + N) % N] - a) * hoog; b += (a - b) * hoog; c += (b - c) * laag; if (i >= 0) { const u = i / N * 6.2832, x = (b - c) * (1 + .1 * Math.sin(u * 2 + 1) + .07 * Math.sin(u * 5 + 3)); d[i] = x; r += x * x; } } r = Math.sqrt(r / N); // het filter loopt eerst door het eind heen, dan sluit de lus naadloos
  for (let i = 0; i < M; i++) { const o = Math.random() * N | 0, s = (.25 + .75 * Math.random() ** 4) * r * q.l * 17, f = q.d[0] * (q.d[1] / q.d[0]) ** Math.random(), hi = kan(f * 1.5), lo = kan(f * .6), t = rnd(...q.t) * SR, L = t * 6 | 0; let g = 0, h = 0; for (let j = 0; j < L; j++) { g += (Math.random() * 2 - 1 - g) * hi; h += (g - h) * lo; d[(o + j) % N] += (g - h) * s * Math.exp(-j / t) * Math.min(1, j / 5); }
    if (q.r) { const w2 = rnd(q.r[0], q.r[1]) / SR * 6.2832, e = q.r[3] * SR * rnd(.6, 1.2), n = e * 5 | 0; for (let j = 0; j < n; j++) d[(o + j) % N] += Math.sin(w2 * j) * s * q.r[2] * Math.exp(-j / e) * Math.min(1, j / 12); }
    if (q.p && Math.random() < q.p) { const w2 = rnd(1700, 4200) / SR * 6.2832, e = rnd(.003, .008) * SR, z = o + rnd(100, 500) | 0, n = e * 5 | 0; for (let j = 0; j < n; j++) d[(z + j) % N] += Math.sin(w2 * j) * s * .07 * Math.exp(-j / e) * Math.min(1, j / 14); } }
  let z = 0; for (const x of d) z += x * x; z = Math.sqrt(z / N) || 1; for (let i = 0; i < N; i++) d[i] = Math.tanh(d[i] * .11 / z) / 1.1; return d; // alles even hard, uitschieters zacht afgetopt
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
