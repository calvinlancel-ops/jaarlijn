// Wie je op straat tegenkomt: haastige mensen, ouderen met een rollator, ouders met een kinderwagen, kinderen die vooruit rennen, honden die trekken.
import { riem, nieuw } from './honden.js';
import { Mens, mode } from './mens.js';
import { Dier } from './dieren.js';
import * as tooi from './tooi.js';
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), kies = L => L[Math.random() * L.length | 0], cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), hoek = a => Math.atan2(Math.sin(a), Math.cos(a));
const TEMPO = { haast: [1.65, 1.95], slenter: [.8, 1.05], stijf: [.85, 1.05], veer: [1.35, 1.6], sjok: [.95, 1.15], gewoon: [1.15, 1.45] };
export function wandelaar(stad) {
  const q = Math.random(), tas = Math.random() < .25 ? kies(['#5a4a34', '#2c3a50']) : 0; if (q < (stad ? .13 : .04)) { const m = new Mens({ oud: 1, ding: 1, tas: 0, schouder: 0 }), ding = tooi.rollator(); m.grijp = { l: [.24, .93, .42, 1], r: [-.24, .93, .42, 1] }; return { m, ding, dz: .47, wil: rnd(.5, .68) }; }
  if (q < (stad ? .23 : .08)) { const m = new Mens({ ding: 1, nr: kies([0, 2, 3, 5, 7]), tas: 0, schouder: 0, gang: 'gewoon' }), ding = tooi.kinderwagen(kies(['#2c3f63', '#3f4a42', '#7a3a3a', '#5a5a5e'])); m.grijp = { l: [.2, 1.0, .42, 1], r: [-.2, 1.0, .42, 1] }; return { m, ding, dz: .92, wil: rnd(1, 1.25), kids: Math.random() < .4 ? [kind()] : null }; }
  if (q < (stad ? .36 : .2)) return { m: new Mens({ nr: kies([0, 2, 3, 4, 5, 7]), tas, gang: 'slenter' }), wil: rnd(.95, 1.15), kids: Array.from({ length: 1 + (Math.random() * 2 | 0) }, kind) };
  if (q < (stad ? .36 : .2) + .24) { const m = new Mens({ tas, ding: 1, gang: kies(['gewoon', 'veer', 'slenter']) }), hond = nieuw(.62, .98); return { m, hond, riem: tooi.riem(), wil: rnd(1.1, 1.45), trek: Math.random() < .5 ? 1 : .2 }; }
  const oud = Math.random() < .12, g = kies(['haast', 'slenter', 'veer', 'sjok', 'gewoon', 'gewoon']), m = new Mens({ tas, ...(oud ? { oud: 1 } : { gang: g }) }); if (!m.plu && Math.random() < (stad ? .5 : .15)) m.houd(kies(mode.warm ? ['ijs', 'ijs', 'beker', 'bel', 'scherm'] : ['beker', 'beker', 'bel', 'scherm', 'appel']), Math.random() < .8 ? 'r' : 'l'); return { m, wil: oud ? rnd(.65, .85) : rnd(...TEMPO[g]) };
}
function kind() { return { m: new Mens({ kind: 1, tas: 0 }), u: rnd(-.6, .6), v: -rnd(.4, 1.2), t: rnd(3), du: 0, dv: 0, h: null }; }
const K = {};
export function mee(e, dt, x, z, hoog, tijd) { // alles wat bij iemand hoort: x en z zijn waar hij nu loopt
  const s = Math.sin(e.h), c = Math.cos(e.h), top = e.m.position.y, plek = (o, u, v) => { o.x = x - s * v + c * u; o.z = z - c * v - s * u; return o; }; // v = vooruit, u = naar rechts
  if (e.ding) { const p = plek(K, 0, e.dz), y = hoog(p.x, p.z), y0 = hoog(x, z); e.ding.position.set(p.x, y, p.z); e.ding.rotation.set(Math.atan2(y - y0, e.dz), e.h, 0, 'YXZ'); }
  if (e.kids) for (const k of e.kids) { // vooruit rennen, wachten, om de ouder heen, dan weer een eindje aan de hand
    if ((k.t -= dt) < 0) { k.t = rnd(1.5, 5); const r = Math.random(); [k.du, k.dv] = r < .4 ? [rnd(-1, 1), rnd(2, 5)] : r < .6 ? [rnd(-1.2, 1.2), rnd(-3, -1)] : [Math.random() < .5 ? .62 : -.62, 0]; k.ren = rnd(1.8, 3.2); } const p = plek(K, k.du, k.dv); if (k.x === undefined) { k.x = p.x; k.z = p.z; k.h = e.h; } const dx = p.x - k.x, dz = p.z - k.z, d = Math.hypot(dx, dz), w = d < .15 ? 0 : Math.min(d * 1.6 + e.v * .8, d > 1 ? k.ren + e.v * .5 : e.v + d); k.s = (k.s ?? 0) + (w - (k.s ?? 0)) * Math.min(1, dt * 5); if (d > .1) { k.x += dx / d * Math.min(d, k.s * dt); k.z += dz / d * Math.min(d, k.s * dt); k.h += hoek(Math.atan2(-dx, -dz) - k.h) * Math.min(1, dt * 7); } if (d > 14) { k.x = p.x; k.z = p.z; } k.m.position.set(k.x, hoog(k.x, k.z), k.z); k.m.rotation.y = k.h; k.m.loop(dt, k.s < .1 ? 0 : k.s); }
  if (e.hond) { // de hond trekt vooruit, blijft snuffelen en moet dan weer mee
    e.hs = (e.hs ?? rnd(2, 6)) - dt; if (e.hs < 0) { e.snuf = !e.snuf; e.hs = e.snuf ? rnd(1, 3) : rnd(4, 11); } const wv = e.snuf ? -.35 : 1.15 + e.trek * .5, wu = e.snuf ? 1 : .45; e.hv = (e.hv ?? 1.2) + (wv - (e.hv ?? 1.2)) * Math.min(1, dt * (e.snuf ? 1 : 1.6)); e.hu = (e.hu ?? .5) + (wu - (e.hu ?? .5)) * Math.min(1, dt * 1.2); e.traag = 1 + (e.snuf ? -.45 : 0) * cl(1 - e.hv); const p = plek(K, e.hu, e.hv), y = hoog(p.x, p.z), ox = e.hx ?? p.x, oz = e.hz ?? p.z, v = Math.hypot(p.x - ox, p.z - oz) / Math.max(dt, .001); e.hx = p.x; e.hz = p.z; e.hsn = (e.hsn ?? 1) + (Math.min(v, 4) - (e.hsn ?? 1)) * Math.min(1, dt * 6); e.hond.position.set(p.x, y, p.z); e.hond.rotation.y = e.h + (e.snuf ? -.5 : Math.sin(tijd * .5 + e.wil * 9) * .12); e.hond.loop(dt, e.hsn < .08 ? 0 : e.hsn, e.snuf ? 1 : 0, 0, Math.sin(tijd * .5 + e.wil * 9) * .4); riem(e, dt);
    const tr = e.snuf ? .3 : e.trek; e.m.grijp = { r: [-.2 - .12 * (e.snuf ? 1 : 0), .98 + .08 * tr, e.snuf ? -.1 : .12 + .24 * tr, 1] }; e.m.lh = e.snuf ? 0 : -.07 * tr * cl(e.v);
    if (e.riem) { const hs = e.hond.scale.x, hr = e.hond.rotation.y, ax = x - s * (e.snuf ? -.08 : .1 + .24 * tr) + c * .22, ay = top + .95, az = z - c * (e.snuf ? -.08 : .1 + .24 * tr) - s * .22, bx = p.x - Math.sin(hr) * .34 * hs, by = y + (e.snuf ? .42 : .56) * hs, bz = p.z - Math.cos(hr) * .34 * hs, L = Math.hypot(ax - bx, ay - by, az - bz); e.riem.position.set(ax, ay, az); e.riem.scale.y = L; e.riem.quaternion.setFromUnitVectors(neer, richt.set((bx - ax) / L, (by - ay) / L, (bz - az) / L)); e.riem.visible = e.m.d2 < 900; } }
}
import { Vector3 } from '../vendor/three.module.min.js';
const neer = new Vector3(0, -1, 0), richt = new Vector3();
