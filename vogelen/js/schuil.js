// Schuilen: valt er een bui, dan schrikt iedereen. De een klapt een paraplu open, de ander rent met een hand boven het hoofd naar een luifel, bushokje, kraam of dichte boom,
// en blijft daar staan tot het droog is. Hoort bij de wandelaars (leven.js) en bij de drukte op de markt (publiek.js).
import * as G from './game.js';
import { loopHoogte, STAD } from './world.js';
import { mee } from './volk.js';
import * as dorpsleven from './dorpsleven.js';
const { P } = G, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), af = (a, b, c, d) => Math.hypot(a - c, b - d), hoek = a => Math.atan2(Math.sin(a), Math.cos(a));
export const nat = () => G.weer.regen > .16, droog = () => G.weer.regen < .06;
let L = null; // droge plekken: [x, z, kijkrichting, bezet]
function plekken() {
  if (L) return L; const W = G.W; L = []; const zet = (x, z, h) => L.push({ x, z, h, van: null });
  for (const s of W.winkelL ?? []) if (s.luifel) for (const u of [-.72, -.26, .22, .7]) zet(s.x - s.nz * s.w * .47 * u + s.nx * .52, s.z + s.nx * s.w * .47 * u + s.nz * .52, Math.atan2(-s.nx, -s.nz));
  for (const q of dorpsleven.test.halte) { const h = Math.atan2(q.uz, -q.ux), c = Math.cos(h), s = Math.sin(h); for (const [a, b] of [[-1.2, .2], [-.4, .25], [.4, .2], [1.2, .25]]) zet(q.x + c * a + s * b, q.z - s * a + c * b, h + Math.PI); } for (const q of W.haltes ?? []) for (const b of [-1.7, -.6, .6, 1.7]) zet(q.x - .05, q.z + b, -Math.PI / 2);
  for (const k of W.kramen ?? []) { const s = k.r ? -1 : 1; for (const u of [-1.5, -.5, .5, 1.5]) zet(k.x + u, k.z + s * 1.12, k.r ? Math.PI : 0); } return L;
}
export function zoek(x, z, R, wie) { let b = null, bd = R; for (const p of plekken()) { if (p.van) continue; const d = af(p.x, p.z, x, z); if (d < bd) { bd = d; b = p; } } if (!b && G.maand() > 3) { let t = null; for (const q of G.W.bomenBij(x, z, Math.min(R, 28))) { const d = af(q.x, q.z, x, z); if (q.sr > .15 && q.t !== 'struik' && d < bd) { bd = d; t = q; } } if (t) { const h = Math.atan2(x - t.x, z - t.z) + rnd(-.5, .5); b = { x: t.x + Math.sin(h) * (t.sr + .5), z: t.z + Math.cos(h) * (t.sr + .5), h: h + Math.PI, boom: 1 }; } } if (b) b.van = wie; return b; }
export const weg = p => { if (p) p.van = null; };
const hand = { r: [-.07, 1.76, .17, 1] }, armen = { l: [-.13, 1.2, .21, 1], r: [.14, 1.13, .24, 1] };
// een wandelaar: geeft true als hij nu zijn eigen gang gaat, los van de weg
export function loop(e, dt, tijd) {
  const m = e.m, q = e.sch; if (!q) {
    if (!nat() || e.x === undefined) { if (droog()) e.schT = undefined; return false; } if (m.plu || m.nat || m.kk || e.schT === null) return false; if ((e.schT ??= rnd(.2, 5)) > 0) { e.schT -= dt; return false; }
    if (m.kanPlu && !m.grijp && !m.vh && Math.random() < .42) { e.schT = null; m.wilPlu = true; m.gebaar?.('schouder', 1.1); m.klapuit(); return false; } m.wilPlu = false; const s = zoek(e.x, e.z, 46, e); if (!s) { e.schT = null; e.wil *= 1.25; return false; }
    e.sch = { s, st: 0, t: rnd(.35, .8), x: e.x + (e.ox ?? 0), z: e.z + (e.oz ?? 0), g: m.grijp }; m.gebaar?.('schouder', .9); return true; }
  if (af(q.x, q.z, P.x, P.z) > 210) { weg(q.s); e.sch = null; m.grijp = q.g; return false; } const vrij = !m.vh && !e.ding && !e.hond && !m.plu, snel = e.ding ? 1.5 : m.kind ? 3 : e.kids ? 2.6 : m.gang?.kad < .95 ? 2.1 : 3.4; let doel = q.s, v = 0;
  if (q.st === 0) { if ((q.t -= dt) < 0) { q.st = 1; q.t = 0; } } else if (q.st === 1) { v = snel; if (vrij) m.grijp = hand; if (droog()) q.st = 3; } else if (q.st === 2) { e.h += hoek(q.s.h - e.h) * Math.min(1, dt * 4); if (vrij) m.grijp = armen; if ((q.t -= dt) < 0) { q.t = rnd(4, 11); m.gebaar?.(['weg', 'schouder', 'denk', 'weg'][Math.random() * 4 | 0], 1.8, Math.random() < .5 ? 1 : -1); } if (droog()) { q.d = (q.d ?? rnd(2, 15)) - dt; if (q.d < 0) { q.st = 3; weg(q.s); } } } else { v = e.wil; doel = { x: e.x, z: e.z }; if (vrij) m.grijp = q.g; if (nat()) { const s = zoek(q.x, q.z, 40, e); if (s) { q.s = s; q.st = 1; } } }
  if (v) { const dx = doel.x - q.x, dz = doel.z - q.z, d = Math.hypot(dx, dz); q.t += dt; if (d < .22 || q.t > 40) { if (q.st === 3) { e.sch = null; e.schT = undefined; e.ox = e.oz = 0; m.grijp = q.g; if (q.t > 40) { q.x = e.x; q.z = e.z; } } else { q.st = 2; q.t = rnd(1, 4); q.d = undefined; } } else { const w = Math.min(v, d / dt), h = Math.atan2(-dx, -dz); e.h += hoek(h - e.h) * Math.min(1, dt * 7); const p = { x: q.x + dx / d * w * dt, z: q.z + dz / d * w * dt }; if (d > 1.2) G.W.duw(p, .24, loopHoogte(p.x, p.z), false); const s = af(p.x, p.z, q.x, q.z); if (s < w * dt * .3) { p.x += dz / d * w * dt * (q.k ??= Math.random() < .5 ? 1 : -1); p.z -= dx / d * w * dt * q.k; } q.x = p.x; q.z = p.z; } }
  e.v += (v - e.v) * Math.min(1, dt * 5); m.position.set(q.x, loopHoogte(q.x, q.z), q.z); m.rotation.y = e.h; m.loop(dt, v ? e.v : 0); mee(e, dt, q.x, q.z, loopHoogte, tijd); return true;
}
// wie op een bank zit of voor een kraam staat: opstaan en schuilen, na de bui terug naar zijn plek
export function blijver(e, dt, tijd) {
  if (e.s !== 'bank' && e.s !== 'winkelt') return false; const m = e.m; if (e.s === 'bank') m.kanPlu = false; if (!e.sch) { if (e.terug) { e.terug = 0; m.grijp = null; if (e.s === 'bank') { m.position.set(e.x, e.b0.y + .02, e.z); m.rotation.y = e.h = e.h0s; } } if (!nat()) { e.schT = undefined; return false; } e.h0s = e.h = m.rotation.y; e.v ??= 0; e.wil ??= 1.25; } if (!loop(e, dt, tijd)) return false; e.terug = 1; return true;
}
// iemand uit de drukte op de markt: paraplu op of rennen
export function druk(e, dt) {
  if (e.sch) { if (droog()) { e.schD = (e.schD ?? rnd(2, 16)) - dt; if (e.schD < 0) { weg(e.sch); e.sch = null; e.schT = undefined; e.rol = e.kind ? 'loop' : e.rolO; e.wil = e.wilO; e.wacht = 0; return 'klaar'; } } else e.schD = undefined; return ''; }
  if (!nat()) { if (droog() && e.schT !== undefined) { e.schT = undefined; e.plu = 0; } return ''; } if (e.schT === null || (e.schT = (e.schT ?? rnd(.2, 7)) - dt) > 0) return ''; e.schT = null; if (!e.kind && Math.random() < .34) { e.plu = 1; if (e.wacht > 6) e.wacht = 1; return ''; } const s = zoek(e.x, e.z, 60, e); if (!s) { e.plu = e.kind ? 0 : 1; return ''; }
  e.sch = s; e.rolO = e.rol === 'praat' ? 'loop' : e.rol; e.rol = 'schuil'; e.wilO = e.wil; e.wil = rnd(2.9, 3.9); e.wacht = 0; e.dx = s.x; e.dz = s.z; e.dh = s.h; e.vast = 0; e.rT = 0; return '';
}
export const test = { plekken, STAD };
