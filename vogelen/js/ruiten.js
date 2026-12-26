// Alle losse ramen van huizen, boerderijen, kassa's en kantines als één tekenbeurt: elke ruit is een vierkantje met een eigen kamer erachter (zie kamer.js), lucht in de spiegel, en licht op de uren dat er iemand thuis is.
import * as THREE from '../vendor/three.module.min.js';
import { KAMER, kamerU, SOORT } from './kamer.js';
import { licht } from './groen.js';
import { LAPTOP } from './stand.js';
export { SOORT };
const LR = [], T = .085, h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
// een ruit in de wereld: midden, maat, richting (waar hij heen kijkt) en soort kamer
export const ruit = (x, y, z, b, hg, ry, so = 0) => { LR.push([x, y, z, b, hg, ry, so]); };
// alle kozijnen van een huis (L.ramen uit modellen.kozijn): boven slapen ze, achter is meestal de keuken
export function ruitenVan(g, ramen, so) { const c = Math.cos(g.rotation.y), s = Math.sin(g.rotation.y), { x: X, y: Y, z: Z } = g.position; for (const [x, y, z, b, hg, ry, o = {}] of ramen ?? []) { const e = .012, a = x + Math.sin(ry) * e, d = z + Math.cos(ry) * e, wx = X + a * c + d * s, wz = Z - a * s + d * c, q = h(Math.round(wx * 2), Math.round(wz * 2)); ruit(wx, Y + y, wz, b - T * 1.6, hg - T * 1.6, g.rotation.y + ry, o.soort ?? so ?? (y > 3 ? (q < .75 ? 1 : 0) : Math.abs(ry) > 3 ? (q < .62 ? 2 : 0) : 0)); } }
// R: de verlichte ramen van nacht.js [x, y, z, b, h, ry, k, uren]. Een ruit neemt de uren van het raam dat op zijn plek zit; wat nog geen ruit had krijgt er een
export function bouwRuiten(W, R) {
  const cel = new Map(), sl = (x, z) => Math.floor(x / 4) + ',' + Math.floor(z / 4), L = LR.splice(0); for (const q of L) { const k = sl(q[0], q[2]); (cel.get(k) ?? cel.set(k, []).get(k)).push(q); }
  for (const r of R) { let b = null, bd = .75; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const q of cel.get(sl(r[0] + i * 4, r[2] + j * 4)) ?? []) { const d = Math.hypot(q[0] - r[0], (q[1] - r[1]) * .8, q[2] - r[2]); if (d < bd) { bd = d; b = q; } } if (b) b[7] = r[7]; else L.push([r[0], r[1], r[2], r[3], r[4], r[5], r[8] ?? (r[6] ? 1 : 0), r[7]]); }
  for (let i = L.length; i--;) if (L[i][6] < 0) L.splice(i, 1); /* -1: hier zit echt glas met een echte ruimte erachter */
  const n = L.length, m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), glasMat(), n), o = new THREE.Object3D(), A = new Float32Array(n * 4), S = new Float32Array(n * 2); L.forEach(([x, y, z, b, hg, ry, so, a], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(b, hg, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); A.set(a ?? [99, 0, 99, 0], i * 4); S[i * 2] = so; S[i * 2 + 1] = h(Math.round(x * 3), Math.round(z * 3 + y * 7)); });
  m.geometry.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); m.geometry.setAttribute('aS', new THREE.InstancedBufferAttribute(S, 2)); m.frustumCulled = false; m.name = 'ruiten'; W.g.add(m); W.ruiten = m; return m;
}
export const AAN = `float aan(vec4 q, float u) { float v = u < 12. ? u + 24. : u; return max(step(q.x, v) * step(v, q.y), step(q.z, u) * step(u, q.w) * step(u, 12.)); }`; // avond van x tot y, ochtend van z tot w
function glasMat() { const m = new THREE.MeshBasicMaterial({ color: 0xffffff }), V = LAPTOP ? [48, 75] : [18, 30]; m.onBeforeCompile = s => { Object.assign(s.uniforms, kamerU(), licht); s.vertexShader = `attribute vec4 aA; attribute vec2 aS; uniform float uUur, uDk; varying vec2 vP, vM; varying vec3 vRw; varying vec4 vRa; varying vec3 vRn; ${AAN}\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 { vec3 ax = instanceMatrix[0].xyz, ay = instanceMatrix[1].xyz; vRn = instanceMatrix[2].xyz; vM = vec2(length(ax), length(ay)); vP = position.xy * vM; vRw = (instanceMatrix * vec4(position, 1.)).xyz; vRa = vec4(aS, aan(aA, uUur) * uDk, 0.); }`);
  s.fragmentShader = `uniform vec3 uZon, uZonK, uLh, uLt; varying vec2 vP, vM; varying vec3 vRw, vRn; varying vec4 vRa;\n${KAMER}\n` + s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 oog = cameraPosition - vRw, V = normalize(oog), N = normalize(vRn), X = vec3(N.z, 0., -N.x); float ver = length(oog), kv = smoothstep(${V[0]}., ${V[1]}., ver), fp = (length(dFdx(vP)) + length(dFdy(vP))) * .5; vec3 dg = mix(uLh, uLt, .4), k = dg * .075 + vRa.z * vec3(1., .66, .3) * .42 * (.75 + .5 * kh(33., vRa.y));
   if (kv < 1.) k = mix(kamer(vP, vM, vec3(-dot(V, X), -V.y, dot(V, N)), vRa.y, floor(vRa.x + .5), vRa.z, vec3(dot(uZon, X), uZon.y, -dot(uZon, N)), uZonK, dg, fp, ver), k, kv); outgoingLight = kGlas(k, V, N, uZon, uZonK, uLh, uLt, vP, vM, vRa.y); }
 #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'ruiten'; return m; }
