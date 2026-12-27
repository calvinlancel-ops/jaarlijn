// Puin onder een rotswand: blokken die naar beneden kwamen. Dicht tegen de wand ligt het fijne gruis, de grote brokken rolden het verst. Elk stuk ligt op zijn eigen stukje grond en zit er voor een derde in.
import * as THREE from '../vendor/three.module.min.js';
import { rotsMat } from './modellen.js';
import { LAPTOP } from './stand.js';
const T2 = Math.PI * 2;
// een afgebroken blok: een scheve doos met afgeslagen hoeken en vlakke breukkanten
function blok(fijn, zd) { const g = new THREE.IcosahedronGeometry(1, fijn), p = g.attributes.position, h = n => { const q = Math.sin((n + zd * 7.3) * 127.1) * 43758.5453; return q - Math.floor(q); }, V = Array.from({ length: 9 }, (_, i) => { const y = i < 6 ? [0, 0, 0, 0, 1, -1][i] : h(i) - .5, a = i * 1.571 + (h(i + 9) - .5) * .7, r = Math.sqrt(Math.max(0, 1 - y * y)); return [Math.cos(a) * r, y, Math.sin(a) * r, (i < 6 ? .62 : .74) + h(i + 20) * .22]; });
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let m = 1.12; for (const [a, b, c, d] of V) { const e = a * x + b * y + c * z; if (e > .05) m = Math.min(m, d / e); } p.setXYZ(i, x * m, y * m, z * m); } g.computeVertexNormals(); return g; } /* zonder gedeelde punten: elk vlak zijn eigen licht */
/** W: wereld met rotsvoet [[x, z, nx, nz, y], …], n wijst de berg in */
export function maak(W, { grond, opWeg, nat, hash }) {
  const V = new Map(), O = new THREE.Object3D(), K = new THREE.Color(), VORMEN = [blok(0, 3), blok(1, 5), blok(1, 11)], M = rotsMat('#e6dcbc', .35), N = LAPTOP ? 30 : 12;
  (W.rotsvoet ?? []).forEach(([x, z, nx, nz], q) => { const dicht = hash(x * 9, z * 9); if (dicht > .8) return; const n = Math.round(N * (1.15 - dicht));
    for (let i = 0; i < n; i++) { const a = hash(q * 31 + i, 611), b = hash(q * 17 + i, 612), c = hash(i, q * 13 + 5), s = .05 + .62 * c ** 4.2 + .05 * b, uit = -.9 + (a * a * 3.4 + s * 3.2 * a), langs = (b - .5) * (5 + 5 * hash(q, 613)), X = x - nx * uit - nz * langs, Z = z - nz * uit + nx * langs; if (opWeg(X, Z, .6) || nat(X, Z)) continue;
      const g = s < .16 ? 0 : 1 + (i & 1), k = Math.floor(X / 60) + ',' + Math.floor(Z / 60) + ',' + g, y = Math.min(grond(X, Z), grond(X + s * .6, Z), grond(X - s * .6, Z), grond(X, Z + s * .6), grond(X, Z - s * .6)); (V.get(k) ?? V.set(k, []).get(k)).push([X, y + s * (.1 + .16 * hash(i, q)), Z, s, a, b, c]); if (s > .34) W.obst.push([X, Z, s * .8]); } });
  for (const [k, L] of V) { const g = +k.split(',')[2], m = new THREE.InstancedMesh(VORMEN[g], M, L.length); L.forEach(([x, y, z, s, a, b, c], i) => { O.position.set(x, y, z); O.rotation.set((a - .5) * .7, b * T2, (c - .5) * .8); O.scale.set(s * (.85 + a * .4), s * (.62 + b * .36), s * (.7 + c * .4)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, K.setRGB(1.5 + a * .55, 1.42 + a * .5, 1.2 + a * .35)); }); m.computeBoundingSphere(); m.castShadow = g > 0; m.receiveShadow = true; if (!g) m.userData.zacht = 1; W.ver(m, g ? 260 : 90); W.g.add(m); }
}
