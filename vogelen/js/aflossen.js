// Ganzen, zwanen en kraanvogels vliegen in een V, en voorop vliegen kost de meeste kracht. Daarom lossen ze elkaar af: de voorste zakt opzij naar achteren,
// de volgende neemt het over en de rest schuift een plek op. Wie de groep leidt (v.leider) wisselt dus echt van vogel.
import * as G from './game.js';
import { V_VORM } from './vlucht.js';
import { deel } from './gedrag.js';
const rnd = (a, b) => a + Math.random() * (b - a), STUUR = ['trek', 'doel', 'basis', 'hoog', 'hk', 'kant', 'dT', 'zwl', 'terug', 'plek0']; // wat de voorste weet over de reis
let T = null, zT = 0, groepen = []; export const test = { get groepen() { return groepen; }, los: () => { for (const g of groepen) g.t = 0; } };
function zoek() {
  const M = new Map(); for (const v of T.vogels) { const L = v.leider; if (!L || v.klaar || L.klaar || !v.off || v.st !== 'lucht' || L.st !== 'lucht' || !V_VORM.has(v.sp.arch) || v.zw || L.regie || L.toneel || v.off[3] !== .22 && !v.offD) continue; (M.get(L) ?? M.set(L, []).get(L)).push(v); }
  const oud = groepen; groepen = []; for (const [L, l] of M) if (l.length > 2 && l.length < 60 && L.afst < 420) { const o = oud.find(g => g.L === L); groepen.push({ L, l, t: o?.t ?? rnd(5, 16), a: L.va ??= Math.max(1, Math.min(...l.map(v => Math.abs(v.off[2])).filter(z => z > .2))) }); }
}
function wissel(g) {
  const { L, l, a } = g, been = k => l.filter(v => Math.sign((v.offD ?? v.off)[2]) === k).sort((p, q) => (q.offD ?? q.off)[0] - (p.offD ?? p.off)[0]), B = [been(1), been(-1)], i = B[0].length >= B[1].length ? 0 : 1, N = B[i].shift(); if (!N) return; // de voorste van het langste been komt op kop
  for (const f of STUUR) N[f] = f === 'basis' || f === 'doel' || f === 'trek' ? L[f]?.clone?.() ?? L[f] : L[f]; N.va = a; L.va = undefined; N.leider = null; N.vel.copy(L.vel); const c = Math.cos(N.kop), s = Math.sin(N.kop); B[i].push(L);
  const plek = (v, k, kant, kop) => { const x = v.pos.x - N.pos.x, z = v.pos.z - N.pos.z; v.leider = N; v.off = [x * c - z * s, v.pos.y - N.pos.y, x * s + z * c, .22]; v.offD = [-k * a, rnd(-.15, .15), kant * k * a]; v.uitw = kop ? kant * a * 1.15 : 0; };
  B.forEach((b, j) => b.forEach((v, k) => plek(v, k + 1, j ? -1 : 1, v === L))); N.off = N.offD = undefined; T.roep(N); if (Math.random() < .6) T.roep(L); if (L.afst < 190) G.meld('gedrag', 'aflossen', N); zT = 0;
}
export function stap(dt) {
  if (!(T ??= deel())) return; if ((zT -= dt) < 0) { zT = 1.7; zoek(); }
  for (const g of groepen) { if (g.L.klaar || g.L.leider) continue; for (const v of g.l) if (v.offD) { const o = v.off, d = v.offD, dx = d[0] - o[0], ver = Math.min(1, Math.abs(dx) / (g.a * 1.5)), z = d[2] + (v.uitw ?? 0) * ver, k = Math.min(1, dt * .9), m = dt * 1.7, zet = (i, w) => { const q = (w - o[i]) * k; o[i] += Math.max(-m, Math.min(m, q)); }; zet(2, z); zet(0, v.uitw && Math.abs(o[2]) < g.a * .8 && ver > .8 ? o[0] - g.a : d[0]); zet(1, d[1] - (v.uitw ? .5 * ver : 0)); } // eerst een stukje opzij, dan pas naar achteren
    if ((g.t -= dt) < 0) { g.t = rnd(16, 34); wissel(g); } }
}
export const zinnen = () => ({ aflossen: v => [`${v.sp.arch === 'zwaan' ? 'Zwanen' : v.sp.arch === 'kraan' ? 'Kraanvogels' : v.sp.arch === 'gans' ? 'Ganzen' : 'Ze'} lossen elkaar af`, 'De voorste zakt naar achteren en een ander gaat voorop. Daar voorin kost het vliegen de meeste kracht.', 2] });
