// De schaduw van een buizerd die over het gras naar je toe glijdt en vlak voor je voeten langs gaat. De zangvogels vallen stil, en even later hoor je hem boven je.
import * as THREE from '../vendor/three.module.min.js';
import * as G from './game.js';
import { vloer, zone } from './world.js';
import { weer } from './weer.js';
import { deel } from './gedrag.js';
import { zwijg } from './koor.js';
const { P, BY_ID } = G, V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), wil = V(0, 0, 0);
const OPEN = new Set(['weiland', 'heide', 'duin', 'akker', 'rivier', 'heuvel', 'strand', 'dijk', 'park', 'wad', 'veen', 'riet']), H = 17, SNEL = 6.9, VOOR = 4.6; let T = null, nu = null, zT = 45, vx = 0, vz = 0, lx = 0, lz = 0; export const test = { get nu() { return nu; }, begin: () => begin(), stand: () => stand() };
// de schaduw zelf komt uit de schaduwkaart van de zon; hier regelen we dat de buizerd precies zo vliegt dat die schaduw voor je voeten langs glijdt
const R = V(0, 1, 0), stand = () => { const z = G.licht0().zon; R.copy(z.position).sub(z.target.position).normalize(); return R; };
const zonKan = L => L.zon.castShadow && L.zon.intensity > 1.5 && stand().y > .36;
function begin() { stand(); const k = Math.random() < .5 ? 1 : -1, fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), sc = rnd(.3, .8), dx = (-fz * k) * Math.cos(sc) - fx * Math.sin(sc), dz = (fx * k) * Math.cos(sc) - fz * Math.sin(sc), t0 = 9; /* hij komt van opzij en een beetje naar je toe */
  const v = G.nieuweVogel(BY_ID.buizerd, { pos: V(P.x + R.x / R.y * H - dx * SNEL * t0, vloer(P.x, P.z) + H, P.z + R.z / R.y * H - dz * SNEL * t0), soort: 'lucht', gebied: zone(P.x, P.z) }); v.m.houding('vlucht'); v.eigen = v.vast = 1; v.vel.set(dx * SNEL, 0, dz * SNEL); v.kop = Math.atan2(-dz, dx); lx = P.x; lz = P.z; vx = vz = 0;
  nu = { v, t: 0, t0, dx, dz, cx: P.x + fx * VOOR, cz: P.z + fz * VOOR, y: vloer(P.x, P.z), k }; v.regie = dt => glijd(dt); return nu; }
function glijd(dt) { const n = nu, v = n?.v; if (!n || v.klaar) return false; n.t += dt; const r = n.t - n.t0; stand();
  if (r < 6) { /* de schaduw is de baas: de vogel hangt precies daar waar die vandaan komt */ const sx = n.cx + n.dx * SNEL * (r + .25) + R.x / R.y * H, sz = n.cz + n.dz * SNEL * (r + .25) + R.z / R.y * H; wil.set((sx - v.pos.x) * 1.6 + n.dx * SNEL * .6, 0, (sz - v.pos.z) * 1.6 + n.dz * SNEL * .6).clampLength(3, 12); wil.y = cl((n.y + H - v.pos.y) * .8, -1.5, 1.5); v.koers(dt, wil, 2); v.slag(dt, .04); return true; }
  const a = n.a = (n.a ?? Math.atan2(-n.dx * n.k, n.dz * n.k)) + dt * .42 * n.k, g = r - 6; n.ox ??= v.pos.x + n.dz * -n.k * 19; n.oz ??= v.pos.z + n.dx * n.k * 19; /* daarna schroeft hij omhoog en drijft weg */ wil.set(n.ox + Math.cos(a) * 19 - v.pos.x, 0, n.oz + Math.sin(a) * 19 - v.pos.z).setLength(7.6); wil.y = 1.1; v.koers(dt, wil, 1.6); v.slag(dt, .02); if (g > 26) { v.regie = null; v.trek = V(n.dx, .1, n.dz); } return true; }
export function stap(dt) {
  if (!(T ??= deel())) return; if (nu) { const n = nu, v = n.v, r = n.t - n.t0; if (v.klaar || v.trek) { nu = null; zT = rnd(420, 900); return; }
    if (r < -.9) { const q = 1 - Math.exp(-dt * 2); vx += ((P.x - lx) / Math.max(dt, .004) - vx) * q; vz += ((P.z - lz) / Math.max(dt, .004) - vz) * q; lx = P.x; lz = P.z; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), e = 1 - Math.exp(-dt * 1.6); n.cx += (P.x + cl(vx, -5, 5) * -r + fx * VOOR - n.cx) * e; n.cz += (P.z + cl(vz, -5, 5) * -r + fz * VOOR - n.cz) * e; }
    if (r > -2.6 && !n.stil) { n.stil = 1; zwijg(9); } if (r > 0 && !n.meld) { n.meld = 1; G.meld('gedrag', 'roofglijd', v); } if (r > 1.6 && !n.roep) { n.roep = 1; T.roep(v); } return; }
  if ((zT -= dt) > 0) return; zT = 5; if (P.voertuig || G.W.binnen?.nu || G.dag < .7 || weer.regen > .05 || weer.mist > .3 || !OPEN.has(zone(P.x, P.z)) || !zonKan(G.licht0()) || G.W.bomenBij(P.x, P.z, 9).length > 2) return; begin(); }
export const zinnen = kant => ({ roofglijd: v => ['Een schaduw over het gras', `Kijk ${kant(v.pos)} omhoog: een buizerd. De zangvogels hadden hem eerder door dan jij.`, 3] });
