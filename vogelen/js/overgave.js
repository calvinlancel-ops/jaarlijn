// De prooi-overdracht van de bruine kiekendief. In het voorjaar broedt het vrouwtje diep in het riet en jaagt het mannetje voor twee. Hij komt aan met een muis en roept, zij vliegt op, hij laat los
// en zij draait zich op haar rug en vangt hem uit de lucht. Daarna verdwijnt ze met een omweg weer in het riet, zodat niemand ziet waar het nest is.
import * as THREE from '../vendor/three.module.min.js';
import * as G from './game.js';
import { grond, peil, zone } from './world.js';
import { weer } from './weer.js';
import { deel } from './gedrag.js';
const { P, BY_ID } = G, V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), af = (a, b, c, d) => Math.hypot(a - c, b - d), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, wil = V(0, 0, 0), q1 = V(0, 0, 0);
let T = null, nu = null, zT = 12; export const test = { get nu() { return nu; }, begin: (x, z) => begin(x, z) };
const vloerH = (x, z) => Math.max(grond(x, z), peil(x, z)), vlieg = (v, dt, bocht, extra, slag, rem = 0) => { v.rol -= v.sr ?? 0; v.koers(dt, wil, bocht); v.slag(dt, slag, rem); v.sr = extra; v.rol += extra; };
function begin(x, z) {
  const h = Math.atan2(z - P.z, x - P.x) + rnd(-.9, .9), y = vloerH(x, z), sp = BY_ID['bruine-kiekendief'], ver = 105, man = G.nieuweVogel(sp, { pos: V(x + Math.cos(h) * ver, y + 11, z + Math.sin(h) * ver), soort: 'lucht', gebied: zone(x, z) }), vrouw = G.nieuweVogel(sp, { pos: V(x, y + .7, z), soort: 'lucht', gebied: zone(x, z) });
  T.kleed(vrouw, 'v'); for (const v of [man, vrouw]) v.m.houding('vlucht'); for (const v of [man, vrouw]) { v.eigen = 1; v.vast = 1; } man.vel.set(-Math.cos(h) * 8, 0, -Math.sin(h) * 8); man.kop = Math.atan2(Math.sin(h), -Math.cos(h)); man.muis(true); vrouw.m.visible = false; vrouw.vel.set(0, 0, 0);
  nu = { man, vrouw, x, z, y, h, f: 'komt', u: 0, t: 0, prooi: null, k: Math.random() < .5 ? 1 : -1 }; man.regie = dt => hij(dt); vrouw.regie = dt => zij(dt); return nu;
}
function hij(dt) {
  const t = nu, v = t?.man; if (!t || v.klaar) return false; t.t += dt; t.u += dt; const a = t.t * .21 * t.k + t.h;
  if (t.f === 'komt' || t.f === 'roept' || t.f === 'geeft') { const d = af(v.pos.x, v.pos.z, t.x, t.z), cirkel = d < 26 || t.cirkel; if (cirkel) { t.cirkel = 1; t.ch = (t.ch ?? Math.atan2(v.pos.z - t.z, v.pos.x - t.x)) + dt * 5.6 / 20 * t.k; wil.set(t.x + Math.cos(t.ch + .35 * t.k) * 20 - v.pos.x, 0, t.z + Math.sin(t.ch + .35 * t.k) * 20 - v.pos.z).setLength(5.8); } else wil.set(t.x - v.pos.x, 0, t.z - v.pos.z).setLength(8.4); wil.y = cl((t.y + 13 - v.pos.y) * .6, -1.6, 1.6);
    vlieg(v, dt, 1.8, 0, t.f === 'geeft' ? .35 : .5 + .5 * (Math.sin(v.t * .9) > -.2)); if (t.f === 'komt' && d < 42) { t.f = 'roept'; t.u = 0; } if (t.f === 'roept' && (t.rT = (t.rT ?? .2) - dt) < 0) { t.rT = rnd(1.4, 2.6); T.roep(v); if (!t.op && t.u > .8) t.op = 1; } return true; }
  const h = a; wil.set(t.x + Math.cos(h) * 62 - v.pos.x, cl((t.y + 9 + 4 * Math.sin(t.t * .3) - v.pos.y) * .5, -1.4, 1.4), t.z + Math.sin(h) * 62 - v.pos.z); const y = wil.y; wil.y = 0; wil.setLength(7.2); wil.y = y; vlieg(v, dt, 1.2, 0, Math.sin(v.t * .8) > 0 ? 1 : .05); if (t.f === 'klaar' && t.u > 26) { v.regie = null; v.trek = V(Math.cos(h), .05, Math.sin(h)); v.sr = 0; } return true;
}
function zij(dt) {
  const t = nu, v = t?.vrouw; if (!t || v.klaar) return false; const M = t.man, m = v.m;
  if (t.f === 'komt' || t.f === 'roept' && !t.op) { v.m.visible = false; v.pos.set(t.x, t.y + .7, t.z); v.vel.set(0, 0, 0); return true; }
  m.visible = true; if (M.klaar && t.f !== 'klaar') { t.f = 'klaar'; t.u = 0; }
  if (t.f === 'roept') { // ze komt uit het riet en schuift schuin onder hem
    q1.copy(M.pos).addScaledVector(M.vel, .55); q1.y -= 2.1; wil.copy(q1).sub(v.pos); const l = wil.length(); wil.setLength(Math.min(9.5, 4.5 + l * .8)); if (l < 4) wil.lerp(M.vel, 1 - l / 5); vlieg(v, dt, 2.8, 0, 1); if (Math.random() < dt * .35) T.roep(v); if (l < 2.7 && M.pos.y - v.pos.y > 1) t.on = (t.on ?? 0) + dt; if (t.on > 1.5 || t.u > 24) { t.f = 'geeft'; t.u = 0; } return true; }
  if (t.f === 'geeft') { const g = t.prooi; if (!g && t.u > .25 && M.prooi) { const o = t.prooi = M.prooi.clone(); o.scale.setScalar(.1); o.position.set(M.pos.x, M.pos.y - .16, M.pos.z); G.scene.add(o); M.muis(false); t.pv = M.vel.clone().multiplyScalar(.82); t.pv.y = .4; t.pt = 0; if (M.afst < 190) G.meld('gedrag', 'overgave', v); }
    let op = 0, L = 9; if (t.prooi) { const o = t.prooi; t.pt += dt; t.pv.y -= 9.8 * dt; t.pv.x *= 1 - dt * .35; t.pv.z *= 1 - dt * .35; o.position.addScaledVector(t.pv, dt); o.rotation.x += dt * 7; o.rotation.z += dt * 4; op = ss(0, .34, t.pt); q1.copy(o.position).addScaledVector(t.pv, .1); L = o.position.distanceTo(v.pos); } else q1.copy(M.pos).addScaledVector(M.vel, .35).add(wil.set(0, -1.7, 0));
    wil.copy(q1).sub(v.pos).multiplyScalar(t.prooi ? 3.4 : 1.9).add(t.pv ?? M.vel); wil.clampLength(0, 12); vlieg(v, dt, t.prooi ? 7 : 4, t.k * Math.PI * .86 * op, op > .5 ? .12 : 1); m.landing(op); // op de rug, met de poten omhoog
    if (t.prooi && t.pt > .36 && (L < .55 || t.pt > .78)) { if (L < 2.4) v.muis(true); t.prooi.removeFromParent(); t.prooi = null; t.f = 'terug'; t.u = 0; } if (!t.prooi && t.u > 5) { t.f = 'terug'; t.u = 0; } return true; }
  if (t.f === 'terug' || t.f === 'klaar') { const uit = 1 - ss(0, .42, t.u), d = af(v.pos.x, v.pos.z, t.x, t.z); m.landing(uit); const om = t.u < 7; if (om) { const h = t.h + 2.2 + t.u * .5 * t.k; wil.set(t.x + Math.cos(h) * 34 - v.pos.x, 0, t.z + Math.sin(h) * 34 - v.pos.z).setLength(8); wil.y = cl(t.y + 5 - v.pos.y, -1.2, 1); } else { wil.set(t.x - v.pos.x, 0, t.z - v.pos.z); wil.setLength(Math.min(7, 1.6 + d * .5)); wil.y = cl((t.y + (d > 9 ? 3 : .3) - v.pos.y) * .9, -2.4, 1); }
    const rem = !om && d < 5 ? 1 - d / 5 : 0; vlieg(v, dt, 2.6, t.k * Math.PI * .86 * uit, rem ? .8 : Math.sin(v.t) > -.2 ? 1 : .1, rem * .7); if (t.f === 'terug' && t.u > 7) { t.f = 'klaar'; t.u = 0; t.terug = 1; } if (t.terug && d < 2.6 && v.pos.y < t.y + 1.3) { v.klaar = true; } t.u += M.klaar ? dt : 0; if (t.terug && t.u > 22) v.klaar = true; return true; }
  return true;
}
const weg = () => { nu.prooi?.removeFromParent(); for (const v of [nu.man, nu.vrouw]) { v.regie = null; if (!v.klaar && (v.afst > 240 || v === nu.vrouw)) v.klaar = true; else if (!v.klaar) v.trek ??= V(Math.cos(nu.h), .05, Math.sin(nu.h)); } nu = null; };
export function stap(dt) {
  if (!(T ??= deel())) return; if (nu) { if (nu.vrouw.klaar && (nu.man.klaar || nu.man.trek) || nu.t > 95 || af(P.x, P.z, nu.x, nu.z) > 420) { weg(); zT = rnd(150, 320); } return; }
  if ((zT -= dt) > 0) return; zT = 4; const m = G.maand(); if (m < 4 || m > 7 || G.dag < .55 || weer.regen > .12 || weer.mist > .35 || weer.wind > .85 || P.voertuig && P.snel > 9) return;
  const L = G.W.rietrand ?? []; if (!L.length) return; for (let i = 0; i < 60; i++) { const q = L[Math.random() * L.length | 0], d = af(q[0], q[1], P.x, P.z); if (d < 42 || d > 125) continue; if (L.filter(r => af(r[0], r[1], q[0], q[1]) < 12).length < 14) continue; begin(q[0], q[1]); return; } zT = 9;
}
export const zinnen = kant => ({ overgave: v => ['Een muis van poot tot poot', `Kijk ${kant(v.pos)} in de lucht. Het mannetje laat zijn prooi vallen en het vrouwtje draait zich op haar rug om hem te vangen.`, 4] });
