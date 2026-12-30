// Het weer. Volgt helemaal uit dag en uur, dus er hoeft niets bewaard te worden: na heropenen regent het nog steeds, of niet.
// Eén stand stuurt lucht, licht, mist, water, wegen, wind, geluid en vogels.
import * as THREE from '../vendor/three.module.min.js';
import { licht as L } from './groen.js';
import { PARS, LAAG, LICHT, PARSV, VLAKV, pak } from './sneeuw.js';
// nachten met noorderlicht: twee per jaar in de herfst, één in de winter en één in het voorjaar
export const poolnacht = dag => [1, 13, 14, 20].includes((((dag - 1) % 24) + 24) % 24) && dag > 2;
// vier keer per 24 dagen raast er 's nachts een storm: in april, juli, oktober en november. Dit zijn de ochtenden erna
export const stormochtend = dag => [4, 10, 16, 18].includes(((dag % 24) + 24) % 24) && dag > 2;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, h = (n, k = 0) => { const s = Math.sin(n * 127.13 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const NAT = [.26, .22, .18, .14, .14, .15, .17, .17, .2, .26, .28, .27], MIST = [.3, .3, .35, .25, .15, .1, .1, .2, .5, .5, .5, .35];
export const weer = { bew: 0, regen: 0, sneeuw: 0, mist: 0, wind: .3, wit: 0, dooi: 0, nat: 0, plas: 0, droog: 0, hitte: 0, onweer: 0, dauw: 0, rijp: 0, pool: 0, slier: 0, slierO: 0, dwing: null, aan: true }; // dooi: het pak smelt; alles 0…1; dwing: vaste stand, voor testen
const DROOG = { 5: .1, 6: .4, 7: .8, 8: 1, 9: .4 };
const HELDER = { bew: .05, bui: 0, wind: .25, on: 0 };
function blok(b, maand) { // drie uur weer
  if (b < 16) return HELDER; const r = h(b), t = h(b, 1), w = h(b, 2), p = NAT[maand - 1]; if (r < p) return t < .22 && maand > 4 && maand < 10 ? { bew: 1, bui: 1, wind: .9, on: 1 } : t < .6 ? { bew: .92, bui: .85, wind: .55 + w * .35, on: 0 } : { bew: .85, bui: .4, wind: .2 + w * .3, on: 0 };
  if (r < p + .26) return { bew: .55 + t * .3, bui: 0, wind: .2 + w * .6, on: 0 }; return { bew: t * .3, bui: 0, wind: .12 + w * .5, on: 0 }; }
const bui = (u, m) => { const b = Math.floor(u / 3), k = ss(.8, 1, u / 3 - b), A = blok(b, m), B = blok(b + 1, m); return [mix(A.bew, B.bew, k), mix(A.bui, B.bui, k), mix(A.wind, B.wind, k), k < .5 ? A.on : B.on]; };
export function weerStap(dag, uur, maand, op) {
  const W = weer, u = dag * 24 + uur; if (W.dwing) return Object.assign(W, { bew: 0, regen: 0, sneeuw: 0, mist: 0, wind: .3, wit: 0, dooi: 0, nat: 0, plas: 0, droog: 0, hitte: 0, onweer: 0, dauw: 0, rijp: 0, pool: 0, slier: 0, slierO: 0 }, W.dwing);
  W.dauw = W.rijp = W.pool = W.slier = W.slierO = 0; let [bew, val, wind, on] = bui(u, maand); { const nd = uur < 12 ? dag - 1 : dag; if (poolnacht(nd)) { const k = ss(18, 20.5, uur < 12 ? uur + 24 : uur) * (1 - ss(29, 31, uur < 12 ? uur + 24 : uur)); bew *= 1 - .92 * k; val *= 1 - k; on = k > .5 ? 0 : on; W.pool = k * (.55 + .45 * h(nd, 21)); } }
  let na = 0; if (W.aan) { const nd = uur < 12 ? dag - 1 : dag, t = uur < 12 ? uur + 24 : uur; if (stormochtend(nd + 1)) { const k = ss(18.5, 21.5, t) * (1 - ss(28.3, 30.2, t)); bew = mix(bew, 1, k); val = mix(val, .82, k); wind = mix(wind, 1.15, k); if (k > .2) on = 0; } if (stormochtend(dag) && uur < 14) { na = ss(4.5, 5.5, uur) * (1 - ss(11, 14, uur)); val *= 1 - na; bew = mix(bew, .32, na); wind = mix(wind, .42, na); na = ss(3, 4.5, uur) * (1 - ss(6, 13, uur)); } }
  const winter = maand === 12 || maand < 3, sn = pak(dag, uur), wit = sn.wit > .004 ? sn.wit : 0; val = Math.max(val, sn.val); if (sn.val > .1) { bew = Math.max(bew, .9 * Math.min(1, sn.val * 2)); on = 0; }
  W.wit = wit; W.dooi = sn.dooi; if (!W.aan) return Object.assign(W, { bew: Math.min(bew, .4), regen: 0, sneeuw: 0, mist: 0, wind: Math.min(wind, .5), nat: 0, plas: 0, droog: DROOG[maand] ?? 0, hitte: 0, onweer: 0 });
  W.bew = bew; const vlok = wit && !sn.dooi || sn.val > .05; W.regen = vlok ? 0 : val; W.sneeuw = vlok ? val : 0; W.wind = wind; W.onweer = on && !wit ? val : 0; W.nat = wit || sn.val > .05 ? .25 + .4 * sn.dooi : cl(Math.max(val * 1.3, W.pool > .5 ? 0 : bui(u - .5, maand)[1], bui(u - 1, maand)[1] * .75, bui(u - 1.6, maand)[1] * .4));
  { let p = W.nat; for (let k = 1.5; k < 14 && !wit; k += 1.5) p = Math.max(p, bui(u - k, maand)[1] * (1 - k / 14)); p = Math.max(p, na); W.nat = Math.max(W.nat, na * .8); W.plas = wit ? 0 : p; W.droog = (DROOG[maand] ?? 0) * (1 - p * .7); { const nacht = bui(dag * 24 + op - 3, maand), stil = (1 - ss(.45, .75, nacht[0])) * (1 - ss(.4, .7, nacht[2])) * (1 - val); if (maand > 7 && maand < 11 && p < .75) W.dauw = stil * ss(op - 4, op - 1, uur) * (1 - ss(op + 2, op + 4, uur)); if (!wit && (winter || maand === 11 && h(dag, 5) < .5)) W.rijp = stil * ss(op - 6, op - 2, uur) * (1 - ss(op + 1.6, op + 4.2, uur)) * (p < .8 ? 1 : 0); } W.hitte = maand > 5 && maand < 9 ? ss(10, 13, uur) * (1 - ss(17, 19.5, uur)) * (1 - ss(.35, .7, bew)) * (1 - p) : 0; } W.mist = dag > 1 && h(dag, 7) < MIST[maand - 1] ? (.55 + .45 * h(dag, 8)) * ss(op - 2.5, op - .4, uur) * (1 - ss(op + 1, op + 3, uur)) * (1 - val) : 0;
  { const N = bui(dag * 24 + op - 3, maand), kalm = (1 - ss(.55, .85, N[0])) * (1 - ss(.45, .75, N[2])) * (1 - val), mis = dag > 1 && h(dag, 7) < MIST[maand - 1] ? 1 : 0; W.slier = Math.max(mis, wit ? 0 : kalm * .8) * (.3 * ss(op - 8, op - 6, uur) + .7 * ss(op - 3, op - 1, uur)) * (1 - ss(op + 2.6, op + 4.2, uur)) * (1 - val); W.slierO = ss(op + .6, op + 4, uur); } return W; // slierten boven water en in dalen, en hoe ver ze al opgelost zijn
}
export const naam = () => weer.onweer > .3 ? 'onweer' : weer.sneeuw > .15 ? 'sneeuw' : weer.regen > .55 ? 'regen' : weer.regen > .1 ? 'lichte regen' : weer.mist > .25 ? 'mist' : weer.bew > .5 ? 'bewolkt' : weer.bew > .22 ? 'half bewolkt' : 'helder';

// ── mist en sneeuwlaag in elk materiaal. De breuk achter de komma van fogNear is de mist, die van fogFar de sneeuw: zo hoeft geen enkel materiaal een eigen knop
const C = THREE.ShaderChunk;
C.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth; varying float vFogY;\n#endif';
C.fog_vertex = '#ifdef USE_FOG\n vFogDepth = - mvPosition.z; vFogY = dot(viewMatrix[1].xyz, mvPosition.xyz) + cameraPosition.y;\n#endif';
C.fog_pars_fragment = `#ifdef USE_FOG
 // onder de helft is het sneeuw, daarboven rijp
 #ifdef FOG_EXP2
 #define WITSN (fract(fogFar) < .5 ? fract(fogFar) * 2.04 : 0.)
 #define WITRP (fract(fogFar) < .5 ? 0. : (fract(fogFar) - .5) * 2.04)
 #else
 #define WITSN 0.
 #define WITRP 0.
 #endif
 uniform vec3 fogColor; varying float vFogDepth; varying float vFogY; uniform float fogNear; uniform float fogFar;
 float laagMist(float m, float y0, float y1, float d) { float a = max(y0, 0.) / 7., b = max(y1, 0.) / 7., e = abs(b - a) < .01 ? exp(-a) : (exp(-a) - exp(-b)) / (b - a); return 1. - exp(-m * m * .034 * d * e); }
#endif`;
C.fog_fragment = '#ifdef USE_FOG\n float fogFactor = smoothstep(floor(fogNear), floor(fogFar), vFogDepth); { float mi = fract(fogNear); if (mi > .004) fogFactor = 1. - (1. - fogFactor) * (1. - laagMist(mi, cameraPosition.y, vFogY, vFogDepth)); }\n gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);\n#endif';
C.fog_pars_fragment = C.fog_pars_fragment.replace(/#endif\s*$/, PARS + '\n#endif'); C.lights_lambert_fragment = LAAG + C.lights_lambert_fragment; C.lights_fragment_end += LICHT; // de sneeuwlaag en de rijp, zie sneeuw.js
C.lights_phong_fragment = LAAG.replace('!defined(GEENWIT)', '!defined(GEENWIT) && defined(WITG)') + C.lights_phong_fragment + '\n#ifdef SNEEUW_AAN\n material.specularStrength *= 1. - snK;\n#endif\n'; // glad spul van gebouwen (gevelMat)
C.fog_pars_vertex += PARSV; C.project_vertex = C.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;', VLAKV + '\n mvPosition = modelViewMatrix * mvPosition;'); // het pak heeft dikte

// ── vallende druppels en vlokken: een bak lucht die met je meeloopt
export class Neerslag {
  constructor(scene, n) {
    const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aP', new THREE.InstancedBufferAttribute(a, 4)); this.n = n; g.instanceCount = 0;
    this.u = { uT: { value: 0 }, uC: { value: new THREE.Vector3() }, uF: { value: new THREE.Vector3() }, uV: { value: new THREE.Vector3() }, uS: { value: 0 }, uK: { value: new THREE.Color() }, uHut: { value: new THREE.Vector4() }, uIn: { value: 0 }, uA: { value: 1 } };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute vec4 aP; uniform float uT, uS, uIn; uniform vec3 uC, uV, uF; uniform vec4 uHut; varying float vA; varying vec2 vQ;
      void main(){ vec3 B = vec3(15., 12., 15.), M = uC + uF * 4.6, v = uV * (.8 + .4 * aP.w), p = aP.xyz * B + v * uT; if (uS > .5) p.xz += vec2(sin(uT * 1.3 + aP.w * 40.), cos(uT * 1.1 + aP.x * 40.)) * .35; p = mod(p - M, B) - B * .5 + M;
        vec3 d = p - uC; float l = length(d); vec3 ra = 1. - abs(p - M) * 2. / B; vA = smoothstep(10., 6., l) * smoothstep(0., .16, min(ra.x, min(ra.y, ra.z))) * /* de bak hangt voor je ogen in plaats van om je heen: wat achter je valt hoeft er niet te zijn, dus even dicht met de helft van de druppels */ (uS > .5 ? smoothstep(.3, 1.2, l) : smoothstep(.7, 2.6, l)); /* vlak voor je oog zie je geen druppel, anders wordt het een streep */ if (abs(p.x - uHut.x) < uHut.z && abs(p.z - uHut.y) < uHut.w && p.y < 5.2 || uIn > 0. && l < uIn) vA = 0.;
        vec3 as = uS > .5 ? vec3(0., 1., 0.) : normalize(v), zij = normalize(cross(as, d + vec3(.001))); float br = uS > .5 ? .012 + .012 * aP.w : max(.0006, l * .00095), le = uS > .5 ? br * 2. : .13 + .17 * aP.w * aP.w; if (uS < .5) vA *= .3 + .7 * min(1., .0032 / br) - .32 * smoothstep(-.05, .22, d.y / l); /* een druppel is een haarfijn, kort streepje; tegen de lichte lucht zie je hem bijna niet */ vQ = vec2(position.x, position.y); if (vA <= 0.) br = le = 0.;
        gl_Position = projectionMatrix * viewMatrix * vec4(p + zij * position.x * br - as * (position.y - .5) * le, 1.); }`,
      fragmentShader: 'precision highp float; uniform vec3 uK; uniform float uS, uA; varying float vA; varying vec2 vQ; void main(){ float a = uS > .5 ? smoothstep(1., .3, length(vec2(vQ.x, vQ.y * 2. - 1.))) * .9 : (1. - abs(vQ.x)) * smoothstep(0., .3, vQ.y) * smoothstep(1., .6, vQ.y) * .52; gl_FragColor = vec4(uK, a * vA * uA);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.visible = false; scene.add(this.m); }
  stap(t, cam, kleur, hut, binnen, uit, m) { const s = weer.sneeuw > weer.regen, k = Math.max(weer.sneeuw, weer.regen); this.m.visible = k > .03 && !uit; if (!this.m.visible) return; this.m.geometry.instanceCount = Math.round(this.n * .52 * k * (s ? .8 : 1)); const u = this.u; u.uT.value = t % 2000; u.uC.value.copy(cam); if (m) u.uF.value.set(-m[8], -m[9], -m[10]); u.uS.value = s ? 1 : 0; u.uV.value.set(s ? .5 + weer.wind : weer.wind * 3.4, s ? -1.05 : -9.5, s ? .3 : weer.wind * 1.6); u.uK.value.copy(kleur).multiplyScalar(s ? 1.25 : 1.1); u.uHut.value.set(...hut); u.uIn.value = binnen ? 2 : 0; }
}
export const zetGroen = () => { L.uNat.value = weer.nat; L.uDauw.value = weer.dauw; L.uPl.value = weer.plas; L.uDroog.value = weer.droog; L.uWk.value.set(.45 + weer.wind * 1.5, Math.max(0, weer.wind - .12) * 1.1); };
