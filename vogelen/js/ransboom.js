// Een boom vol slapende ransuilen, midden in het dorp naast de kerk. Van december tot en met februari zitten ze er overdag met zijn tienen, smal en rechtop, de ogen half dicht. In de schemering vliegen ze een voor een weg.
// Wie omhoog kijkt vindt ze, de rest loopt eronderdoor. Op de grond verraden braakballen en witte spatten de boom.
import * as THREE from '../vendor/three.module.min.js';
import * as G from './game.js';
import { bouw, bol, gevelMat } from './modellen.js';
import { hash, DORP, vloer } from './world.js';
const { P, BY_ID } = G, V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), cl = (x, a, b) => Math.min(b, Math.max(a, x)), T2 = Math.PI * 2, rond = a => Math.atan2(Math.sin(a), Math.cos(a));
let boom = null, zit = [], grp = null, uilen = [], weg = 0, dagNr = -1, gezien = 0, t = 0, sT = 0;
const seizoen = () => [12, 1, 2].includes(G.maand()), wakker = () => G.dag < .3;
function kies() { // de dikste boom vlak bij de kerk
  let b = 0; for (const q of G.W.bomenBij(DORP.x, DORP.z, 48)) { if (q.t !== 'loof' && q.t !== 'beuk') continue; const w = q.s - Math.hypot(q.x - DORP.x, q.z - DORP.z) * .004; if (w > b) { b = w; boom = q; } }
}
// eigen takken aan de boom, zo dik dat een uil er graag zit: daardoor staan de poten er precies op
const TAK = 10, krom = (pts, r0, r1, uit) => { // een gebogen tak die dunner wordt, met bast erop
  const B = new THREE.CatmullRomCurve3(pts), l = B.getLength(), g = new THREE.TubeGeometry(B, TAK, 1, 7), a = g.attributes.position, u = g.attributes.uv; for (let i = 0; i <= TAK; i++) { const c = B.getPointAt(i / TAK), r = r0 + (r1 - r0) * Math.pow(i / TAK, .8); for (let j = 0; j <= 7; j++) { const n = i * 8 + j; a.setXYZ(n, c.x + (a.getX(n) - c.x) * r, c.y + (a.getY(n) - c.y) * r, c.z + (a.getZ(n) - c.z) * r); u.setXY(n, j / 7 * Math.max(.12, r0 * 5), i / TAK * l * .8); } } uit.push(g); return B;
};
export function samen(L) { // losse geïndexeerde vormen tot één vorm met bastplaat
  const g = new THREE.BufferGeometry(), ix = []; let n = 0; for (const q of L) { for (const i of q.index.array) ix.push(i + n); n += q.attributes.position.count; } for (const [k, d] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * d); let o = 0; for (const q of L) { a.set(q.attributes[k].array, o); o += q.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(a, d)); } g.setIndex(ix); return g;
}
function bouwTak() {
  const L = [], H = [], q = boom, n = 5; zit = []; for (let i = 0; i < n; i++) {
    const h = i * 2.399 + .9 + q.h, y = q.y + 4.7 * q.s + i * .62, hart = G.W.bomenG.stamOp(q, (y - q.y) / q.s), l = 2.25 - i * .17, c = Math.cos(h), s = Math.sin(h), op = .1 + .05 * (i % 3), P0 = V(hart.x - c * .05, y - .1, hart.z - s * .05), B = krom([P0, ...[.2, .45, .72, 1].map(f => V(hart.x + c * l * f + s * Math.sin(f * 4 + i) * .1, y + op * l * f + Math.sin(f * 3.1) * .07, hart.z + s * l * f - c * Math.sin(f * 4 + i) * .1))], .066, .016, H), p = f => B.getPointAt(f);
    for (const [f, z, o] of [[.55, 1, .5], [.8, -1, .7], [1, .6, .9], [.36, -1, .35]]) { const b = p(f), e = V(b.x + (c * .6 - s * z) * o * .7, b.y + .24 * o, b.z + (s * .6 + c * z) * o * .7), m = b.clone().lerp(e, .55).add(V(0, .03, 0)); krom([b, m, e], .014, .004, H); krom([m, V(m.x + c * .14, m.y + .05, m.z + s * .14), V(e.x + c * .3, e.y + .1, e.z + s * .3)], .007, .003, H); }
    for (const f of i > 3 ? [.42] : i % 2 ? [.3, .62] : [.26, .5, .76]) { const b = p(f), kant = hash(i * 7, f * 90) < .72 ? 1 : -1, r = .066 - .05 * Math.pow(f, .8); zit.push({ p: V(b.x, b.y + r * .92, b.z), kop: Math.atan2(-c * kant, -s * kant) + (hash(i, f * 31) - .5) * .5, dun: .84 + hash(f * 50, i) * .1, k: hash(i * 3, f * 77) }); }
  }
  zit.sort((a, b) => a.k - b.k);
  for (let i = 0; i < 46; i++) { const u = zit[i % zit.length].p, x = u.x + (hash(i, 3) - .5) * .7, z = u.z + (hash(i, 4) - .5) * .7, y = vloer(x, z), h = hash(i, 5) * T2; // braakballen, grijs en zo groot als een duim, met witte spatten ertussen
    if (i % 5 < 2) L.push([bol, hash(i, 6) < .5 ? '#5d564c' : '#4a443c', [x, y + .016, z], [0, h, 0], [.028 + hash(i, 7) * .012, .014, .015]]); else L.push([bol, '#d9d8d0', [x, y + .004, z], [0, h, 0], [.02 + hash(i, 8) * .045, .003, .015 + hash(i, 9) * .025]]); }
  for (const z of zit) for (let i = 0; i < 2; i++) L.push([bol, '#d3d1c6', [z.p.x + (hash(i, z.k * 90) - .5) * .12, z.p.y - .012, z.p.z + (hash(z.k * 70, i) - .5) * .12], [0, 0, 0], [.022, .008, .016]]);
  grp = new THREE.Group(); const bast = new THREE.MeshLambertMaterial({ map: G.W.bomenG.modellen[q.m].mh.map, color: 0xbdb5a8 }); for (const m of [new THREE.Mesh(bouw(L), gevelMat), new THREE.Mesh(samen(H), bast)]) { m.castShadow = m.receiveShadow = true; grp.add(m); } H.forEach(g => g.dispose()); G.scene.add(grp);
}
const ruim = () => { for (const v of uilen) v.klaar = true; uilen = []; if (grp) { grp.removeFromParent(); for (const m of grp.children) m.geometry.dispose(); grp.children[1].material.dispose(); grp = null; } };
function houding(v, q, dt, d) { // smal en rechtop, de kop recht, de ogen op een kier
  const m = v.m; v.wacht = 9; v.kijkT = 9; v.pikt = v.poets = v.gr0 = 0; m.kantel?.scale.set(.94, 1.09, q.dun); if (m.tak) m.tak.visible = false; m.nekDoel = 0;
  if ((q.t = (q.t ?? rnd(0, 6)) - dt) < 0) { q.t = rnd(5, 16); q.kijk = d < 13 && Math.random() < (q.k < .5 ? .75 : .25); q.z = rnd(-.35, .35); q.sch = Math.random() < .2 ? rnd(-.3, .3) : 0; }
  if (q.kijk && d < 17) { const rl = rond(Math.atan2(-(P.z - v.pos.z), P.x - v.pos.x) - v.kop); m.draaiDoel = cl(rl, -2.3, 2.3); m.opDoel = -cl(Math.atan2(v.pos.y - P.y - 1.4, d) * .62, .05, .62); m.scheefDoel = q.sch ?? 0; } else { m.draaiDoel = q.z ?? 0; m.opDoel = -.06; m.scheefDoel = 0; }
}
export function stap(dt) {
  if (!G.W?.bomenG) return; t += dt; if (!seizoen()) { if (grp) ruim(); return; } if (!boom) { kies(); if (!boom) return; } const d = Math.hypot(boom.x - P.x, boom.z - P.z); if (d > 190) { if (grp) ruim(); return; }
  if (d < 215 && !uilen.length) G.voorraad.vraag(BY_ID.ransuil, ''); if (!grp) { if (d > 170) return; bouwTak(); weg = 0; dagNr = -1; }
  if (!wakker() && dagNr !== G.S.dag && (d > 38 || dagNr < 0)) { dagNr = G.S.dag; weg = 0; for (const v of uilen) v.klaar = true; uilen = []; const n = Math.min(zit.length, G.TOUCH ? 6 : 9 + Math.floor(hash(dagNr, 88) * 4)); for (const q of zit.slice(0, n)) { const v = G.nieuweVogel(BY_ID.ransuil, { pos: q.p.clone(), soort: 'boom', gebied: 'dorp' }); v.eigen = 1; v.vast = 2; v.mak = .04; v.kop = q.kop; v.q = q; uilen.push(v); } }
  uilen = uilen.filter(v => !v.klaar); if (wakker()) { if (uilen.length && (weg -= dt) < 0) { weg = rnd(2.5, 9); const v = uilen.pop(), h = rnd(0, T2); v.m.kantel?.scale.set(1, 1, 1); if (d < 60) G.roepVan(v); v.vlucht(V(v.pos.x + Math.cos(h) * 330, v.pos.y + 16, v.pos.z + Math.sin(h) * 330), 'weg'); } return; }
  if (d > 70) return; let kijkt = 0; for (const v of uilen) if (v.st === 'zit') { houding(v, v.q, dt, Math.hypot(v.pos.x - P.x, v.pos.z - P.z)); kijkt ||= v.q.kijk && d < 17; } else v.m.kantel?.scale.set(1, 1, 1);
  for (const v of uilen) v.m.lodderig = kijkt ? .4 : .6; // half dicht
  if ((sT -= dt) < 0) { sT = .4; uilen.map(v => [v, v.pos.distanceTo(P)]).sort((a, b) => a[1] - b[1]).forEach(([v], i) => v.m.traverse(o => { if (o.isMesh && (o.castShadow || o.userData.schaduw)) { o.userData.schaduw = 1; o.castShadow = i < 3; } })); } // alleen de dichtste drie werpen schaduw, anders tekent de zon ze allemaal nog twee keer
  if (!gezien && d < 12 && P.pitch > .3 && uilen.length > 3) { gezien = 1; G.meld('gedrag', 'ransuilen', uilen[0]); }
}
G.op('reis', () => { dagNr = -1; });
export const test = { get boom() { return boom; }, get uilen() { return uilen; }, get zit() { return zit; } };
