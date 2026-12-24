// Druppels op glas: regen die langs de autoruiten loopt met ruitenwissers die ze wegvegen, waas in de hoeken als het koud is, vlekken op de lens van je kijker als je in de bui staat,
// en natte of beslagen ramen in de gebouwen. De druppels zitten vast op het glas: draai je je hoofd in de auto, dan blijven ze op hun plek.
import * as THREE from '../vendor/three.module.min.js';
import * as G from './game.js';

import { grond, peil } from './world.js';
import { klink } from './dorpsleven.js';
import { DROP, G_ } from './glas.js';
const { P } = G, W = v => ({ value: v }), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
let m = null, rt, veeg = 0, loop = 0, zijL = 0, nat = 0, waas = 0, lens = 0, wt = 0, wAan = 0, wZ = 0, tijd = 0, wasG = 'oog', leeg = true, aanNu = false; const U = { uRt: W(0), uRk: W(0), uRl: W(0) };
function begin() {
  m = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', depthTest: false, depthWrite: false, uniforms: { tD: W(null), uP: W(new THREE.Vector4()), uR: W(new THREE.Matrix3()), uO: W(new THREE.Vector3()), uN: W(new THREE.Vector4()), uV: W(new THREE.Vector4()), uL: W(new THREE.Vector4()), uAs: W(1) }, fragmentShader: `precision highp float; varying vec2 u; uniform highp sampler2D tD; uniform vec4 uP, uN, uV, uL; uniform mat3 uR; uniform vec3 uO; uniform float uAs;${DROP}
    // uN: nat, waas, tijd, soort (1 auto, 2 lens); uV: wissertijd, wisser aan, looplengte voorruit, looplengte zijruit
    void main(){ vec3 o = vec3(0.); float bes = 0., blad = 0.;
      if (uN.w < 1.5) { float z = uP.w / (texture2D(tD, u).r * 2. - 1. + uP.z); vec3 r = uR * vec3((u * 2. - 1.) / uP.xy, -1.); float l = length(r); r /= l; float D = z * l;
        // het glas om je heen, gezien vanaf je oog: schuine voorruit, zijruiten, achterruit
        vec3 nv = vec3(0., .77, -.64), p0 = vec3(0., 0., -.8); float dn = dot(nv, r), tv = dn > .01 ? dot(nv, p0) / dn : 99., tz = r.x < 0. ? (-.74 - uO.x) / min(-1e-4, r.x) : (.74 - uO.x) / max(1e-4, r.x), ta = r.z > 0. ? 1.7 / r.z : 99., t = min(tv, min(tz, ta)); vec3 p = r * t; vec2 q; float lp, voor = 0.; if (t == tv) { q = vec2(p.x + uO.x, dot(p - p0, vec3(0., .64, .77))); lp = uV.z; voor = 1.; } else if (t == tz) { q = vec2(p.z * sign(r.x), p.y); lp = uV.w; } else { q = p.xy + 3.; lp = uV.w * .5; }
        float in_ = smoothstep(t + .1, t + .22, D); if (in_ > 0.) { float oud = 9.; if (voor > .5) { if (uV.y > 0.) for (int i = 0; i < 2; i++) { vec2 c = vec2(i == 0 ? -.62 : .02, -.42), v = q - c; float L = length(v), h = atan(v.y, v.x); if (L > .1 && L < .62 && h > -.05 && h < 1.95) { float A = 1.9, f = clamp(h / A, 0., 1.), ph = acos(1. - 2. * f) / 6.28318, x = fract(uV.x); oud = min(oud, min(fract(x - ph), fract(x - 1. + ph)) * 1.5 + uL.w); float hn = A * (.5 - .5 * cos(x * 6.28318)); blad = max(blad, smoothstep(.009, .006, abs(h - hn) * L) * uV.y); } } }
          float sc, sc2; oud = oud > 8. ? 9. : oud * 1.1; vec3 a1 = stil(q, .013, uN.z, uN.x, oud), a2 = stil(q + 1.7, .0062, uN.z * .7, uN.x * .9, oud * 1.5), b1 = loopt(q, .052, uN.z, lp, uN.x * .8, sc), b2 = loopt(q + vec2(.021, .3), .034, uN.z, lp * .8, uN.x * .5, sc2); float vg = smoothstep(.3, 1.4, oud); b1 *= vg; b2 *= vg; sc = max(sc, sc2) * vg; a1 *= 1. - sc; a2 *= 1. - sc;
          o = b1.z > .01 ? b1 : b2.z > .01 ? b2 : a1.z > .01 ? a1 : a2; o.xy *= .8;
          float ra = voor > .5 ? smoothstep(.12, .62, length(q * vec2(.72, 1.25) - vec2(.0, -.12)) - .1) : smoothstep(-.32, .2, abs(q.y) * .9 - .1) * .75 + .25; bes = uN.y * clamp(ra * (1.1 + .25 * hr(floor(q * 900.))), 0., 1.) * (1. - sc) * (1. - o.z) * (voor > .5 ? 1. : 1.15); bes *= in_; o *= in_; blad *= in_; } else blad = 0.; }
      else { vec2 q = (u - .5) * vec2(uAs, 1.); for (int i = 0; i < 11; i++) { float k = float(i), g = hr(vec2(k, uL.y)), s = .02 + .05 * hr(vec2(k, 3.3 + uL.y)); if (g > uL.x * 1.05) continue; vec2 c = (hr2(vec2(k * 1.7, uL.y + 5.)) - .5) * vec2(uAs * .95, .95); c.y -= max(0., uL.x - g) * .1 * s * 20. * fract(uN.z * .013 + g); vec2 d = (q - c) / s; d += .16 * vec2(sin(d.y * 3. + k), cos(d.x * 2.6 + k * 2.)); float l = length(d); if (l < 1.) { float e = smoothstep(1., .35, l); o.xy += d * l * e * .55; o.z = max(o.z, e * .62); } } bes = uN.y * smoothstep(.34, .62, length(q * vec2(.8, 1.))); }
      gl_FragColor = vec4(clamp(o.xy * .5 + .5, 0., 1.), blad > .5 ? 1. : o.z * .9, bes); }` });
  rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
}
// na het tekenen van de wereld: de druppels op hun eigen plaat, het eindbeeld kijkt erdoorheen
export function pas({ hoofd, camera, e, pas, w, h }) {
  const v = P.voertuig, auto = v && !v.vaart && v.type !== 'scooter' && !(P.cam > .05) && G.uit.g !== 'warmte', kijk = !auto && ['kijker', 'scope', 'camera'].includes(G.uit.g) && !(P.cam > .05); aanNu = auto ? nat > .02 || waas > .02 : kijk && (lens > .03 || waas > .5); U.uRt.value = aanNu ? 1 : 0; if (!aanNu) return; if (!m) begin(); { const f = G.TOUCH ? 1 : 0; if (rt.width !== w >> f || rt.height !== h >> f) rt.setSize(w >> f, h >> f); }
  const q = m.uniforms; q.tD.value = hoofd.depthTexture; q.uP.value.set(e[0], e[5], e[10], e[14]); if (auto) { M4.makeRotationY(-v.h).multiply(M5.extractRotation(camera.matrixWorld)); q.uR.value.setFromMatrix4(M4); q.uO.value.set(-.36, 0, 0); } q.uN.value.set(auto ? nat : lens, auto ? waas * .85 : 0, tijd, auto ? 1 : 2); q.uV.value.set(wt, wAan, loop, zijL); q.uL.value.set(lens, wZ, 0, wPt); q.uAs.value = w / h; pas(m, rt); U.uRk.value = auto ? .05 : .085; U.uRl.value = .35 + .65 * G.dag;
}
const M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4();
export function koppel(na) { na.tussen.push(pas); na.ruit(U, () => rt?.texture ?? null); }
export function stap(dt) {
  const w = G.weer, v = P.voertuig, auto = v && !v.vaart && v.type !== 'scooter', m0 = G.maand(), koud = m0 < 3 || m0 > 11 || w.wit > .3 ? 1 : m0 === 3 || m0 === 11 ? .55 : m0 === 4 || m0 === 10 ? .3 : 0; tijd = (tijd + dt) % 5000; const vv = Math.abs(v?.v ?? 0);
  nat += ((auto ? cl(w.regen * 1.15 + w.sneeuw * .35) : 0) - nat) * Math.min(1, dt * (w.regen > nat ? .5 : .12)); if (auto && leeg) { nat = cl(w.regen); waas = cl(koud * .85 + w.regen * .3 + w.rijp * .4); } leeg = !auto; loop = (loop + dt * (.05 + nat * .05 - cl(vv - 9, 0, 16) * .009)) % 1000; zijL = (zijL + dt * (.045 + nat * .03)) % 1000;
  const wd = cl(koud * .6 + w.regen * .28 + w.rijp * .3) * (vv > 2 ? .25 : 1); waas += (wd - waas) * Math.min(1, dt * (wd < waas ? .035 : .02)); // rijden met de blazer aan maakt de ruit weer helder
  if (auto && (w.regen > .08 || w.sneeuw > .2)) { const T = w.regen > .6 ? 1.15 : w.regen > .3 ? 1.7 : 3.2, o = wt; wAan = 1; wt += dt / Math.min(T, 1.5); if (Math.floor(wt) > Math.floor(o)) { wP = T > 1.5 ? T - 1.5 : 0; klink('n240~7:.5@30', P.x, P.z, .1, 12); } if (wP > 0) { wP -= dt; wPt += dt; wt = Math.floor(wt); } else wPt = 0; wt %= 1000; } else if (wAan) { wt += dt / 1.5; if (wt % 1 < .1 && wt > .2) { wAan = 0; wt = 0; } }
  const g = G.uit.g, buiten = !auto && !G.W.binnen?.nu && !(Math.abs(P.x - 150) < 3.2 && Math.abs(P.z + 262) < 2.4); if (g !== wasG) { if (g === 'oog' || wasG === 'oog') { lens *= .15; wZ = Math.floor(Math.random() * 90); } wasG = g; } lens = cl(lens + dt * (buiten && w.regen > .12 && g !== 'oog' ? w.regen * .022 : -.012));
  druip(dt); G_.uGn.value = cl(w.regen * 1.2); G_.uGk.value = koud * (w.regen > .1 ? .9 : .65) + w.rijp * .2 + w.regen * .15; G_.uGt.value = loop;
}
let wP = 0, wPt = 0;
// ───── druppels van de dakrand: bij de kijkhut vallen ze vlak voor het kijkgat langs, bij winkels en bushokjes van de luifel ─────
const ND = G.TOUCH ? 40 : 130, O = new THREE.Object3D(); let dr = null, randen = null, dT = 0, bij = [], dn = 0; const DL = Array.from({ length: ND }, (_, i) => ({ u: Math.random(), f: Math.random(), v: .5 + Math.random() * .7, r: 0 }));
function druip(dt) {
  dn += ((G.weer.regen > .06 ? cl(.35 + G.weer.regen) : 0) - dn) * Math.min(1, dt * (G.weer.regen > .06 ? .4 : .03)); if (dn < .04 || G.uit.g === 'warmte') { if (dr) dr.visible = false; return; } if (!randen) { randen = [[146.4, -264.93, 153.6, -264.93, 3.84]]; for (const s of G.W.winkelL ?? []) if (s.luifel) { const x = s.x + s.nx * 1.12, z = s.z + s.nz * 1.12, w = s.w * .45, y = grond(x, z) + 1.95; randen.push([x - s.nz * w, z + s.nx * w, x + s.nz * w, z - s.nx * w, y]); } }
  if ((dT -= dt) < 0) { dT = 1; bij = randen.filter(r => Math.hypot((r[0] + r[2]) / 2 - P.x, (r[1] + r[3]) / 2 - P.z) < 24); } if (!bij.length) { if (dr) dr.visible = false; return; } if (!dr) { dr = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshLambertMaterial({ color: '#dfe8ee', emissive: '#8fa0aa', emissiveIntensity: .25, transparent: true, opacity: .72, depthWrite: false, defines: { GEENWIT: '' } }), ND); dr.frustumCulled = false; G.scene.add(dr); } dr.visible = true; dr.material.emissiveIntensity = .05 + .3 * G.dag;
  let n = 0; for (let i = 0; i < ND * Math.min(1, dn * 1.1); i++) { const d = DL[i]; d.f += dt * d.v; if (d.f > 1.9) { d.f = 0; d.u = (Math.round(Math.random() * 26) + (Math.random() - .5) * .25) / 26; d.r = Math.random() * bij.length | 0; } const r = bij[d.r % bij.length], x = r[0] + (r[2] - r[0]) * d.u, z = r[1] + (r[3] - r[1]) * d.u, t = Math.max(0, d.f - .9) / d.v, y = r[4] - 4.9 * t * t, s = 9.8 * t; if (y < Math.max(grond(x, z), peil(x, z))) { d.f = 9; continue; } const k = Math.min(1, d.f / .9); O.position.set(x + G.weer.wind * t * .4, y - .004 * k, z); O.scale.set(.0032, .003 + .003 * k + s * .008, .0032); O.updateMatrix(); dr.setMatrixAt(n++, O.matrix); } dr.count = n; dr.instanceMatrix.needsUpdate = true;
}
export const test = { zet(n, b, l) { nat = n; waas = b; lens = l; leeg = false; }, get st() { return { nat, waas, lens, wt, wAan, aanNu }; } };
