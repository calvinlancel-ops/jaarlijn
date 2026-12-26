// Zeevonk: op een paar warme zomernachten licht de zee blauw op waar het water beweegt. In de brekers, onder je voeten in het natte zand, om een zeehond, in elke spat.
import * as THREE from '../vendor/three.module.min.js';
import * as G from './game.js';
import { grond, hash, peil, zone } from './world.js';
import { waterU } from './water.js';
import { maanstand } from './hemel.js';
import { LAPTOP } from './stand.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const vonk = { nu: 0, dwing: false };
/** wordt het vanavond zo'n nacht? Juni tot en met september, ongeveer één op de drie, niet bij storm of volle maan */
export const vanavond = () => vonk.dwing || G.maand() > 5 && G.maand() < 10 && hash(G.S.dag * 17 + 3, 29) < .34;
const kracht = () => vanavond() ? ss(.34, .1, G.dag) * ss(.5, .2, G.weer.regen) * ss(.95, .6, G.weer.wind) * (maanstand().y > 0 ? 1 - .55 * maanstand().k : 1) : 0;
// ───── plekken die nagloeien: je stappen, een zwemmende zeehond, waden ─────
const N = LAPTOP ? 64 : 28, L = Array.from({ length: N }, () => ({ t: 9, d: 1 })); let vlek = null, A = null, nr = 0, vx = 0, vz = 0, weg = 0, voet = 1, zT = 0;
function maak() { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1], 3)); g.setIndex([0, 2, 1, 1, 2, 3]); A = { aP: new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), aV: new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4) }; for (const k in A) { A[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, A[k]); }
  vlek = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12, uniforms: { tN: waterU.tN }, vertexShader: 'attribute vec4 aP, aV; varying vec2 vQ; varying vec3 vV; void main(){ float c = cos(aP.w), s = sin(aP.w); vec2 p = position.xz * vec2(aV.x, aV.y); p = vec2(p.x * c + p.y * s, -p.x * s + p.y * c); vQ = position.xz; vV = vec3(aV.z, aV.w, aP.x + aP.z); gl_Position = projectionMatrix * viewMatrix * vec4(aP.x + p.x, aP.y, aP.z + p.y, 1.); }',
    fragmentShader: 'uniform sampler2D tN; varying vec2 vQ; varying vec3 vV; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } void main(){ float r = length(vQ); if (r > 1.) discard; float a = exp(-r * r * 5.) * .5, k = texture2D(tN, vQ * .35 + vV.z).b, ring = vV.y > .5 ? smoothstep(.16, .0, abs(r - .25 - .6 * (1. - vV.x)) ) * .7 : 0.; a += ring * smoothstep(.4, .6, k); vec2 c = vQ * 13. + vV.z + (k - .5) * 9., i = floor(c); float s = smoothstep(.16 + .1 * h(i + 5.), .0, length(fract(c) - .15 - .7 * vec2(h(i), h(i + 3.)))) * step(.68, h(i + 7.)) * smoothstep(1., .3, r); vec3 k3 = vec3(.05, .42, 1.) * a * (.5 + k) + vec3(.35, .85, 1.2) * s * 1.6 * smoothstep(0., .5, vV.x); gl_FragColor = vec4(k3 * vV.x, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); vlek.frustumCulled = false; vlek.renderOrder = 4; vlek.userData.zacht = 1; G.scene.add(vlek); }
export function gloei(x, y, z, h, br, le, d = 1.6, ring = 0) { const q = L[nr = (nr + 1) % N]; Object.assign(q, { t: 0, d, x, y, z, h, br, le, ring }); }
export const nat = (x, z) => ['strand', 'zee', 'wad'].includes(zone(x, z)) && grond(x, z) < peil(x, z) + .42;
export function stap(dt) {
  const W = G.W, P = G.P; if (!W?.g || !P || G.spel.titel) return; const doel = kracht(); vonk.nu += (doel - vonk.nu) * Math.min(1, dt * (vonk.dwing ? 9 : .4)); if (vonk.nu < .004) vonk.nu = 0; waterU.uVonk.value = vonk.nu; if (!vonk.nu) { if (vlek) vlek.visible = false; return; } if (!vlek) maak(); vlek.visible = true;
  const dx = P.x - vx, dz = P.z - vz, l = Math.hypot(dx, dz); vx = P.x; vz = P.z; if (l < 2 && !P.voertuig) { weg += l; const diep = peil(P.x, P.z) - grond(P.x, P.z); if (weg > (diep > .1 ? .5 : .72)) { weg = 0; voet = -voet; if (nat(P.x, P.z)) { const h = Math.atan2(dx, dz), x = P.x + Math.cos(h) * .13 * voet, z = P.z - Math.sin(h) * .13 * voet; if (diep > .06) gloei(x, peil(x, z) + .03, z, h, .55, .75, 2.2, 1); else { gloei(x, grond(x, z) + .015, z, h, .13, .24, 2.6); gloei(x, grond(x, z) + .012, z, h, .42, .5, 1.1); } } } }
  if ((zT -= dt) < 0) { zT = .28; for (const d of W.kudde?.L ?? []) if (d.soort === 'zeehond' && d.m && d.zw > .4 && d.a < 160) { const s = Math.sin(d.h), c = Math.cos(d.h), w = peil(d.x, d.z) + .04; gloei(d.x + s * .5, w, d.z + c * .5, d.h, .7, 1.1, 2.4, 1); if (d.duikt > 3.6 || Math.random() < .12) gloei(d.x - s * .4, w, d.z - c * .4, d.h, 1.1, 1.1, 1.8, 1); } }
  L.forEach((q, i) => { q.t += dt; const u = q.t / q.d, a = u < 1 ? (1 - u) ** 1.6 * Math.min(1, q.t * 9) : 0, gr = 1 + (q.ring ? 1.1 : .15) * u; A.aP.array.set(a ? [q.x, q.y, q.z, q.h] : [0, -99, 0, 0], i * 4); A.aV.array.set(a ? [q.br * gr, q.le * gr, a * vonk.nu, q.ring] : [0, 0, 0, 0], i * 4); }); A.aP.needsUpdate = A.aV.needsUpdate = true;
}
export const test = { vonk, L, get vlek() { return vlek; } };
