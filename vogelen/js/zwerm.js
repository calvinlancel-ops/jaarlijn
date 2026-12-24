// Duizenden kanoeten en bonte strandlopers boven het wad: één wolk die draait, wit oplicht en weer donker wordt, met een slechtvalk erachteraan
import * as THREE from '../vendor/three.module.min.js';
import { BY_ID } from './species.js';
import { PLEKKEN } from './world.js';
import { getij } from './getij.js';
import { weer } from './weer.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
let T = null, Z = null; export const start = ctx => { T = ctx; };
function maak() {
  const n = T.TOUCH ? 2600 : 9000, g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const u = rnd(-1, 1), h = rnd(6.283), r = Math.random() ** .72, s = Math.sqrt(1 - u * u); a.set([Math.cos(h) * s * r, u * r, Math.sin(h) * s * r, Math.random()], i * 4); }
  // romp als dun ruitje met dikte, twee vleugels in twee delen, staart
  const p = [.13, 0, 0, 0, .026, 0, 0, -.026, .02, .13, 0, 0, 0, -.026, .02, -.12, 0, 0, .13, 0, 0, -.12, 0, 0, 0, .026, 0, .045, .006, .015, -.045, .006, .015, .005, .006, .12, -.045, .006, .015, -.05, .006, .12, .005, .006, .12, .005, .006, .12, -.05, .006, .12, -.045, .006, .245, .045, .006, -.015, .005, .006, -.12, -.045, .006, -.015, -.045, .006, -.015, .005, .006, -.12, -.05, .006, -.12, .005, .006, -.12, -.045, .006, -.245, -.05, .006, -.12];
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aP', new THREE.InstancedBufferAttribute(a, 4));
  const u = { uT: { value: 0 }, uC: { value: V(0, 0, 0) }, uV: { value: V(0, 0, 0) }, uR: { value: V(34, 12, 24) }, uH: { value: V(0, 0, 0) }, uS: { value: 0 }, uF: { value: new THREE.Color() }, uZ: { value: V(0, 1, 0) }, uZk: { value: new THREE.Color(1, 1, 1) }, uL: { value: 1 }, uW: { value: 0 }, uFar: { value: 1400 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: `attribute vec4 aP; uniform float uT, uS; uniform vec3 uC, uV, uR, uH; varying float vD, vB, vZ; varying vec3 vN, vW;
    vec3 pl(float t){ vec3 q = aP.xyz; float r = length(q), a = t * (.34 + .22 * (1. - r)) + aP.w * .3, c = cos(a), s = sin(a); q = vec3(c * q.x - s * q.z, q.y * (.7 + .3 * sin(t * .6)), s * q.x + c * q.z);
      q.y += .55 * sin(q.x * 1.7 + t * .9) + .25 * sin(q.z * 2.3 - t * .7); q.z += .5 * sin(q.x * 1.4 - t * .8); q.x += .35 * sin(q.y * 2.2 + t * .5); q.x *= 1.3 + .5 * sin(t * .31); q += .025 * vec3(sin(t * 3. + aP.w * 60.), cos(t * 2.6 + aP.w * 90.), sin(t * 2.2 + aP.w * 40.)); q *= uR;
      vec3 w = q + uC - uH; float d = length(w); q += w / max(d, .5) * uS * 13. * smoothstep(26., 2., d); return q; }
    void main(){ vec3 p = pl(uT), v = (pl(uT + .06) - p) / .06 * .6 + uV, f = normalize(v + vec3(.001)), z0 = normalize(cross(f, vec3(0., 1., 0.)));
      float golf = sin(uT * .95 - dot(p, vec3(.036, .015, .024))) , rol = sign(golf) * pow(abs(golf), .55) * 1.25 + .2 * sin(aP.w * 40. + uT * 3.); vec3 y0 = cross(z0, f), z = z0 * cos(rol) + y0 * sin(rol), y = cross(z, f);
      float w = sin(uT * 48. + aP.w * 60.) * .75; vec3 l = position; l.y += abs(l.z) * w; l.z *= 1. - .22 * abs(w); vec3 q = uC + p + (f * l.x + y * l.y + z * l.z) * 2.1; vN = y; vW = cameraPosition - q; vB = abs(position.z); vZ = position.x; vec4 mv = viewMatrix * vec4(q, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `precision highp float; uniform vec3 uF, uZ, uZk; uniform float uL, uW, uFar; varying float vD, vB, vZ; varying vec3 vN, vW; void main(){ if (uW > .5) { gl_FragColor = vec4(vec3(.8), 1.); return; }
      float onder = step(dot(vN, vW), 0.); vec3 n = normalize(vN) * mix(1., -1., onder); vec3 k = mix(mix(vec3(.075, .066, .056), vec3(.04, .036, .032), smoothstep(.1, .22, vB)), mix(vec3(.98, .96, .92), vec3(.8, .78, .74), smoothstep(.12, .24, vB)), onder); if (onder < .5 && vB > .05 && vB < .075) k = vec3(.55);
      float zl = max(0., dot(n, uZ)) + max(0., -dot(n, uZ)) * .28; vec3 c = k * (uZk * zl * .32 + mix(vec3(.62, .66, .72), vec3(.86, .84, .78), onder) * uL * .62); c = mix(c, uF, smoothstep(uFar * .12, uFar, vD) * .9); gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.visible = false; T.scene.add(m); Z = { m, u, n, t: rnd(90), sterk: 0, pos: V(0, 0, 0), vel: V(0, 0, 0), kop: 0, schrik: 0, klaar: false, valkT: 14, valk: null };
}
const WAD = PLEKKEN.find(p => p.id === 'wad') ?? { x: -900, z: -1100 };
// rond hoogwater jagen ze boven de geul heen en weer, buiten het broedseizoen
export const kans = () => { const m = T.maand(); return (m >= 8 || m <= 4) && T.dag() > .3 && weer.regen < .4 && weer.mist < .35 ? ss(.02, .22, getij.stand) : 0; };
export function stap(dt, zon, zonk, licht) {
  if (!T) return; const P = T.P, d = Math.hypot(WAD.x - P.x, WAD.z - P.z), k = d < 1150 ? test.dwing ?? kans() : 0; if (!k && !(Z?.sterk > .01)) { if (Z) Z.m.visible = false; return; } if (!Z) maak();
  Z.sterk += (k - Z.sterk) * Math.min(1, dt * .25); if (test.dwing) Z.sterk = 1; Z.t += dt; const t = Z.t, u = Z.u, c = u.uC.value, ox = c.x, oy = c.y, oz = c.z, h = WAD.kijk ?? 0, vx = -Math.sin(h), vz = -Math.cos(h), langs = Math.sin(t * .085) * 110 + Math.sin(t * .21) * 40, uitw = 135 + Math.sin(t * .13) * 55;
  c.set(WAD.x + vx * uitw + -vz * langs, 34 + Math.sin(t * .23) * 14 + Math.sin(t * .11) * 6, WAD.z + vz * uitw + vx * langs); if (dt > 0) u.uV.value.set(c.x - ox, c.y - oy, c.z - oz).divideScalar(dt).clampLength(0, 22); Z.pos.copy(c); Z.vel.copy(u.uV.value); const knijp = 1 - .3 * Z.schrik; u.uR.value.set(46 * knijp, 14 / Math.max(.75, knijp), 30 * knijp);
  u.uT.value = t; u.uF.value.copy(T.scene.fog.color); u.uFar.value = T.scene.fog.far; u.uZ.value.copy(zon); u.uZk.value.copy(zonk); u.uL.value = licht; u.uW.value = T.uit.g === 'warmte' ? 1 : 0; Z.m.geometry.instanceCount = Math.round(Z.n * Z.sterk); Z.m.visible = Z.sterk > .02; Z.schrik = Math.max(0, Z.schrik - dt * .5);
  if (d < 420 && Z.sterk > .6 && !Z.gemeld) { Z.gemeld = 1; T.meld('gedrag', 'kanoeten', { pos: Z.pos, sp: BY_ID.kanoet }); }
  if (Z.valk?.klaar) Z.valk = null; if (Z.valk) { u.uH.value.copy(Z.valk.pos); const a = Z.valk.pos.distanceTo(c); u.uS.value += ((a < 60 ? 1 : 0) - u.uS.value) * Math.min(1, dt * 3); if (a < 45) Z.schrik = 1; } else u.uS.value *= Math.exp(-dt * 2);
  if (!Z.valk && d < 480 && Z.sterk > .7 && (Z.valkT -= dt) < 0) { Z.valkT = rnd(70, 160); const a = rnd(6.28), v = Z.valk = T.maak(BY_ID.slechtvalk, { pos: V(c.x + Math.cos(a) * 130, c.y + 55, c.z + Math.sin(a) * 130), soort: 'lucht', gebied: 'wad' }); v.jacht = { fase: 'aan', groep: [], n: 0, t: 0, c: Z.pos, zw: Z }; }
}
export const test = { get T() { return T; }, get Z() { return Z; }, dwing: undefined, WAD };
