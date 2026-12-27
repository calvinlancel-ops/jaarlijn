// Adem die je ziet als het koud is: wolkjes bij mensen, koeien, paarden, wild, jezelf en een zingende vogel, op de maat van hun adem en stem.
// Alles in één tekenopdracht: elk wolkje krijgt één keer zijn plek en vaart mee, de videokaart laat het groeien, stijgen, met de wind mee drijven en oplossen.
import { weer as koudweer } from './zithouding.js'; import * as THREE from '../vendor/three.module.min.js';
import * as G from './game.js';
import { LIJF } from './vee.js';
import { LAPTOP } from './stand.js';
import { nabije } from './mens.js';
import { zet as weer, nu as huidweer } from './weerhuid.js';
import { eigenWeer } from './handvorm.js';
import { windNaar } from './windrichting.js';
import { lijst as wolven } from './wolven.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a), N = LAPTOP ? 168 : 60, VER = LAPTOP ? 17 : 8;
const GEM = [2, 2.4, 5.6, 9.4, 13.6, 16.8, 18.8, 18.6, 15.4, 11, 6.4, 3.2], h1 = i => { const q = Math.sin(i * 91.7) * 43758.5453; return q - Math.floor(q); };
export const test = { t: null, get m() { return m; }, n: 0, wolk: (...a) => wolk(...a) };
/** hoe warm het nu ongeveer is, in graden: maand, uur, wolken, rijp en sneeuw */
export function graden() { if (test.t !== null) return test.t; const w = G.weer, dag = G.S.dag, mn = G.maand(), f = ((dag - 1) % 2) / 2, a = GEM[mn - 1], b = GEM[mn % 12]; let t = a + (b - a) * f * .5 + (h1(dag) - .5) * 6 + Math.cos((G.S.uur - 15) / 24 * 6.2832) * (1.4 + 4.2 * (1 - cl(w.bew))) - (w.mist > .2 ? 1 : 0); if (w.rijp > .1) t = Math.min(t, 1 - 4 * w.rijp); if (w.wit > .1) t = Math.min(t, .5 - 2.5 * w.wit); return t; }
/** 0 geen wolkjes, 1 dikke wolken */
export const kou = () => cl((5.5 - graden()) / 7.5) * (1 + .25 * cl(G.weer.mist * 2)) * (1 - .55 * cl(G.weer.wind - .45));
let m = null, U, A, V, K, kop = 0, tijd = 0, vuil0 = 1e9, vuil1 = -1, laatst = -9, zon = null; const p = new THREE.Vector3(), v = new THREE.Vector3(), q = new THREE.Quaternion();
function maak() {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = N; const at = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }; A = at('aP', 4); V = at('aW', 4); K = at('aK', 4); A.array.fill(-99);
  U = { uT: { value: 0 }, uWi: { value: new THREE.Vector2() }, uZon: { value: G.zonr }, uLucht: { value: new THREE.Color() }, uZk: { value: new THREE.Color() }, uLamp: { value: 0 } };
  m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: `attribute vec4 aP, aW, aK; uniform float uT, uLamp; uniform vec2 uWi; uniform vec3 uZon, uLucht, uZk; varying vec2 vU; varying vec4 vK; varying float vZ;
   void main() { float t = uT - aP.w, u = t / aK.x; if (u < 0. || u >= 1.) { gl_Position = vec4(2., 2., 2., 1.); return; } /* eerst een stoot vooruit die snel uitdooft, dan langzaam omhoog en met de wind mee */
    float rem = (1. - exp(-t * 3.4)) / 3.4, mee = t - (1. - exp(-t * 1.6)) / 1.6; vec3 w = aP.xyz + aW.xyz * rem + vec3(uWi.x, .1, uWi.y) * mee; float r = aW.w * (1. + aK.y * (1. - exp(-t * 2.2)) + .5 * t);
    vec4 mv = viewMatrix * vec4(w, 1.); float d = -mv.z, h = aK.w * 6.283 + t * (aK.w - .5) * 1.4; vec2 a = mat2(cos(h), sin(h), -sin(h), cos(h)) * position.xy; mv.xy += a * r; gl_Position = projectionMatrix * mv; vU = position.xy; vZ = aK.w * 57.;
    float tegen = max(0., dot(normalize(w - cameraPosition), uZon)); vec3 k = uLucht * 1.08 + uZk * (.2 + 1.7 * pow(tegen, 4.)) + vec3(1., .96, .88) * uLamp / (1. + 5. * d * d);
    vK = vec4(k, aK.z * smoothstep(0., .16, u) * pow(1. - u, 1.5) * smoothstep(.16, .55, d) * (.72 + .28 * smoothstep(0., .5, tegen))); }`,
    fragmentShader: `varying vec2 vU; varying vec4 vK; varying float vZ; float kh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float kn(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(kh(i), kh(i + vec2(1., 0.)), f.x), mix(kh(i + vec2(0., 1.)), kh(i + 1.), f.x), f.y); }
   void main() { float n = kn(vU * 1.7 + vZ) * .65 + kn(vU * 4.1 - vZ) * .35, r = length(vU) + (n - .5) * .7, a = vK.a * smoothstep(1., .1, r) * (.45 + .8 * n); if (a < .004) discard; gl_FragColor = vec4(vK.rgb, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }` })); m.frustumCulled = false; m.renderOrder = 6; m.userData.zacht = 1; G.scene.add(m);
}
/** één wolkje. x y z: waar de mond zit, w: vaart, r: begin in meters, groei, leven in seconden, sterkte */
function wolk(x, y, z, wx, wy, wz, r, groei, leven, st) { const i = kop; kop = (kop + 1) % N; A.setXYZW(i, x, y, z, tijd); V.setXYZW(i, wx, wy, wz, r); K.setXYZW(i, leven, groei, st, Math.random()); vuil0 = Math.min(vuil0, i); vuil1 = Math.max(vuil1, i); laatst = Math.max(laatst, tijd + leven); test.n++; }
// ───── wie er ademt ─────
const mond = new WeakMap(); // plek van de mond ten opzichte van het hoofdbot
const maat = new WeakMap(), staat = o => { let s = maat.get(o); if (!s) maat.set(o, s = { f: Math.random(), t: 0, st: 0 }); return s; };
const adem = (s, dt, duur, uit = .36) => { s.f = (s.f + dt / duur) % 1; return s.f < uit ? Math.sin(s.f / uit * Math.PI) : 0; }; // hoe hard er nu wordt uitgeademd
function mens(o, dt, k) {
  const B = o.m?.basis ?? o.m; if (!B?.gez || !o.bot || o.d2 > VER * VER) return; const e = o.matrixWorld.elements; if ((e[12] - G.cam.position.x) ** 2 + (e[14] - G.cam.position.z) ** 2 > VER * VER) return; const s = staat(o), pr = o.pr > .4 && o.lip, op = pr ? (o.lipv?.[0] ?? 0) : 0; let a = pr ? cl(op * 1.7) : adem(s, dt, (o.sn ?? o.snel ?? 0) > .5 ? 2.5 : 3.9); if (pr) s.f = .5; if ((s.t -= dt) > 0 || a < .28) return; s.t = pr ? .15 : .19;
  let L = mond.get(B); if (!L) { const h = B.kop[B.I.hoofd], g = B.kop[B.I.og_l]; mond.set(B, L = new THREE.Vector3(0, B.gez.y - h.y, g.z + .032 - h.z)); } const b = o.bot[B.I.hoofd]; p.copy(L).applyMatrix4(b.matrixWorld); v.set(0, -.18, 1).transformDirection(b.matrixWorld); const w = (pr ? 1.05 : 1.5) * (.6 + .5 * a); wolk(p.x, p.y, p.z, v.x * w + rnd(-.05, .05), v.y * w, v.z * w + rnd(-.05, .05), .02, 5.4, rnd(1.5, 2.5), k * (.34 + .36 * a) * (pr ? .8 : 1)); }
const DUUR = { koe: 3.6, paard: 4.4, schaap: 2.7, lam: 1.5, ree: 2.4, hert: 3.4, hinde: 3.1, wolf: 2.2, vos: 1.8, zwijn: 2.4 };
function dier(d, dt, k) { if (!d.m?.bot || !DUUR[d.soort] || (d.a ?? 0) > VER * 1.25) return; const D = d.m, L = LIJF[d.soort]; if (!L) return; const s = staat(D), snel = 1 + cl((D.sn ?? 0) / 3) * 1.2, a = adem(s, dt * snel, DUUR[d.soort], .4); if ((s.t -= dt) > 0 || a < .25) return; s.t = .16; const n = L.neus, o = L.piv.kop, gr = L.piv.kop[1]; const kant = s.k = -(s.k ?? 1); p.set(n[0] * kant, n[1] - o[1], n[2] - o[2] - n[3]).applyMatrix4(D.bot[2].matrixWorld); v.set(kant * .3, -.4, -1).transformDirection(D.bot[2].matrixWorld); const w = (.7 + .5 * a) * (.6 + gr * .4); wolk(p.x, p.y, p.z, v.x * w, v.y * w, v.z * w, .012 + .016 * gr, 5, rnd(1.6, 2.6), k * (.4 + .4 * a)); }
function vogel(b, k) { const s = staat(b); if (G.nuTijd() < s.t || (b.kr ?? 0) < .5) return; s.t = G.nuTijd() + .13; const c = b.sp.cm / 100, f = b.kop; const cx = Math.cos(f), cz = -Math.sin(f); wolk(b.pos.x + cx * c * .36, b.pos.y + c * .46, b.pos.z + cz * c * .36, cx * .17, .05, cz * .17, .006 + c * .02, 3.6, rnd(.9, 1.6), k * b.kr); }
const ik = { f: 0, t: 0 };
function zelf(dt, k) { const P = G.P; if (P.voertuig || G.spel.film || G.uit.g !== 'oog' || !(P.y > 0) || G.spel.praat) return; const hard = cl(P.snel / 4.5), a = adem(ik, dt, 4.1 - 2.3 * hard); if ((ik.t -= dt) > 0 || a < .3) return; ik.t = .2; G.cam.getWorldDirection(v); const c = G.cam.position, h = Math.hypot(v.x, v.z) || 1, x = v.x / h, z = v.z / h, y = cl(v.y, -.5, .5), loop = P.snel * .9; wolk(c.x + x * .3, c.y - .19 + y * .2, c.z + z * .3, x * (.8 + loop) + rnd(-.06, .06), y * .7 - .1, z * (.8 + loop) + rnd(-.06, .06), .03, 4.2, rnd(1.4, 2.2), k * (.23 + .23 * a)); }
let wT = 0; export function stap(dt) {
  if ((wT -= dt) < 0) { wT = 1; const t = graden(), nat = G.W.binnen?.nu ? 0 : huidweer.nat; weer({ t: G.W.binnen?.nu ? 20 : t, maand: G.maand(), dag: G.S.dag }); eigenWeer(nat * .9, cl((8.5 - t) / 11), cl((t - 21) / 9 + cl(G.P.snel / 9) * .4)); } /* de huid van mensen en van je eigen handen weet hoe warm het is */
  const k = kou(); koudweer(k); if (k < .04 || G.uit.g === 'warmte' || !(dt > 0)) { if (m) { m.visible = tijd < laatst && G.uit.g !== 'warmte'; tijd += dt; if (m.visible) U.uT.value = tijd; } return; }
  if (!m) maak(); tijd += dt; for (const [o] of nabije()) if (o.parent && o.visible) mens(o, dt, k); for (const d of G.W.kudde?.L ?? []) dier(d, dt, k); if (LAPTOP) for (const d of wolven()) dier(d, dt, k); const nu = G.nuTijd(); for (const b of G.vogels) if (b.afst < 13 && b.st === 'zit' && nu < (b.zingtTot ?? -1)) vogel(b, k); zelf(dt, k);
  m.visible = tijd < laatst; if (!m.visible) return; U.uT.value = tijd; const [wx, wz] = windNaar(G.S.dag, G.S.uur), w = .12 + 1.3 * G.weer.wind; U.uWi.value.set(wx * w, wz * w); zon ??= G.scene.children.find(o => o.isDirectionalLight); U.uLucht.value.copy(G.scene.fog?.color ?? G.scene.background).multiplyScalar(.92); if (zon) U.uZk.value.copy(zon.color).multiplyScalar(Math.min(1, zon.intensity * .3)); U.uLamp.value = G.uit.lamp && G.dag < .5 ? .5 : 0;
  if (vuil1 >= 0) { for (const [a, n] of [[A, 4], [V, 4], [K, 4]]) { a.clearUpdateRanges(); if (vuil1 - vuil0 < N * .6) a.addUpdateRange(vuil0 * n, (vuil1 - vuil0 + 1) * n); a.needsUpdate = true; } vuil0 = 1e9; vuil1 = -1; }
}
