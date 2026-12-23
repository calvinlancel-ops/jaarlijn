// Water: golfjes in lagen, spiegeling van de lucht, zonneglans, diepte uit de hoogtekaart en schuim langs de kant.
import * as THREE from '../vendor/three.module.min.js';
import { wind } from './groen.js';
import { GLSL as ZEE, uGetij } from './getij.js';
const U = { uT: wind, tN: { value: null }, uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uZon: { value: new THREE.Vector3(0, 1, 0) }, uZonK: { value: new THREE.Color() }, uDiep: { value: new THREE.Color() }, uOndiep: { value: new THREE.Color() }, uRg: { value: 0 }, uIjs: { value: 0 }, uGetij, tSp: { value: null }, uSpM: { value: new THREE.Matrix4() }, uSp: { value: 0 }, uSpY: { value: 0 } }; export { U as waterU }; export const waterWeer = (r, ijs) => { U.uRg.value = r; U.uIjs.value = ijs; };
export function waterLicht(l) { if (!l) { U.uTop.value.set('#050505'); U.uHor.value.set('#151515'); U.uZonK.value.set(0); U.uDiep.value.set('#0c0c0c'); U.uOndiep.value.set('#141414'); return; } U.uTop.value.copy(l.top); U.uHor.value.copy(l.hor); U.uZon.value.copy(l.zon); U.uZonK.value.copy(l.zonk); U.uDiep.value.copy(l.diep); U.uOndiep.value.copy(l.ondiep); }
function golf() { // naadloze golfhellingen, uit veel kleine sinussen
  const n = 256, d = new Uint8Array(n * n * 4), G = []; let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const k = 2 + r() * r() * 26, h = r() * 6.283, a = Math.round(Math.cos(h) * k), b = Math.round(Math.sin(h) * k); if (a || b) G.push([a, b, r() * 6.283, 1 / (1 + Math.hypot(a, b) * .55)]); }
  const w = 6.28318 / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let p = 0, q = 0, h = 0; for (const [a, b, f, e] of G) { const t = (a * x + b * y) * w + f, c = Math.cos(t) * e; p += c * a; q += c * b; h += Math.sin(t) * e; } const i = (y * n + x) * 4; d[i] = 128 + p * 9; d[i + 1] = 128 + q * 9; d[i + 2] = 128 + h * 40; d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
export function waterMat(H, N, HALF) { // zonder hoogtekaart: een sloot van vaste diepte
  U.tN.value ??= golf(); let th = null; if (H) { const h = new Uint16Array(H.length); for (let i = 0; i < H.length; i++) h[i] = THREE.DataUtils.toHalfFloat(H[i]); th = new THREE.DataTexture(h, N + 1, N + 1, THREE.RedFormat, THREE.HalfFloatType); th.magFilter = th.minFilter = THREE.LinearFilter; th.needsUpdate = true; }
  const m = new THREE.ShaderMaterial({ transparent: true, fog: true, side: H ? THREE.FrontSide : THREE.DoubleSide, defines: H ? { DIEP: '' } : {}, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...U, tH: { value: th } },
    vertexShader: 'varying vec3 vW; varying vec4 vSp; uniform mat4 uSpM;\n' + ZEE + '#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.);\n#ifdef DIEP\n w.y = uGetij * zeeDeel(w.xz);\n#endif\n vSp = uSpM * w; vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `precision highp float; varying vec3 vW; varying vec4 vSp; uniform sampler2D tSp; uniform float uSp, uSpY; uniform float uT; uniform sampler2D tN, tH; uniform vec3 uTop, uHor, uZon, uZonK, uDiep, uOndiep; uniform float uRg, uIjs;
float hw(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 kring(vec2 p, float t){ vec2 c = floor(p), f = fract(p) - .5, s = vec2(0.); float h1 = hw(c), ph = fract(t + h1); f -= (vec2(hw(c + 3.1), hw(c + 7.7)) - .5) * .5; float l = length(f), r = ph * .42; return normalize(f + 1e-4) * sin((l - r) * 60.) * smoothstep(.07, .0, abs(l - r)) * (1. - ph) * step(h1, uRg); }
#include <fog_pars_fragment>
void main(){
  vec3 V = cameraPosition - vW; float L = length(V); V /= L; vec2 p = vW.xz;
  #ifdef DIEP
    float d = vW.y - texture2D(tH, ((p + ${HALF.toFixed(1)}) / ${(2 * HALF).toFixed(1)} * ${N.toFixed(1)} + .5) / ${(N + 1).toFixed(1)}).r; float zee = max(smoothstep(-820., -980., p.x), smoothstep(-1150., -1300., p.y) * step(p.x, 700.) * .6);
  #else
    float kx = abs(mod(p.x + 697.5 + 45., 90.) - 45.); float d = .62 * smoothstep(2.02, 1.2, kx + (texture2D(tN, p * .11).b - .5) * .5), zee = 0.;
  #endif
  float rust = .55 + .9 * smoothstep(-.35, .35, texture2D(tN, p * .0045 + uT * .0012).b * 2. - 1.);
  vec3 a = texture2D(tN, p * .19 + uT * vec2(.021, .031)).rgb, b = texture2D(tN, p.yx * .53 - uT * vec2(.05, .034)).rgb, c = texture2D(tN, p * .037 + uT * vec2(.014, .004)).rgb;
  vec2 n = ((a.xy - .5) * .9 + (b.xy - .5) * .55 + (c.xy - .5) * (.7 + zee * 2.2)) * rust * (.17 + zee * .34); n *= .22 + .78 * exp(-L / 70.); if (uRg > .02) n += (kring(p * 2.3, uT * 1.4) + kring(p * 3.7 + 9., uT * 1.7)) * .35 * exp(-L / 22.);
  float ijs = uIjs * (1. - zee) * smoothstep(.62, .5, d * .55 + (texture2D(tN, p * .021).b - .5) * .7); n *= 1. - ijs * .95;
  vec3 N = normalize(vec3(-n.x, 1., -n.y)); float f = .02 + .98 * pow(1. - max(dot(N, V), 0.), 5.); f = min(f, .9 - zee * .18);
  vec3 R = reflect(-V, N); R.y = abs(R.y); vec3 lucht = mix(uHor, uTop, pow(R.y, .48)) * .92; vec2 wq = R.xz / (R.y + .13) * .06 + uT * .0002; lucht = mix(lucht, uHor * 1.05, smoothstep(.45, .75, texture2D(tN, wq).b) * .35 * smoothstep(.02, .2, R.y));
  float stil = uSp * (1. - zee) * (1. - ijs * .5) * (1. - uRg * .4) * smoothstep(.34, .06, abs(vW.y - uSpY)); if (stil > .01 && vSp.w > 0.) { vec2 q = vSp.xy / vSp.w * .5 + .5 + n * vec2(.32, .55) * clamp(6. / max(4., L * .35), .12, 1.); vec2 e = smoothstep(vec2(0.), vec2(.04), q) * smoothstep(vec2(1.), vec2(.96), q); vec4 sp = texture2D(tSp, clamp(q, .002, .998)); lucht = mix(lucht, sp.rgb, stil * e.x * e.y); }
  vec3 lijf = mix(uOndiep, uDiep, 1. - exp(-max(d, 0.) * 1.5)); lijf *= .85 + .5 * zee * (c.b - .3); float dek = 1. - exp(-max(d, 0.) * mix(2.3, 4.5, zee)); 
  float g = max(dot(R, uZon), 0.); vec3 glans = uZonK * (pow(g, 380.) * 2.2 + pow(g, 40.) * .06);
  vec3 k = mix(lijf, lucht, f) + glans; float al = mix(dek * .96, 1., f);
  float sch = zee * smoothstep(.62, .9, c.b * .6 + a.b * .55) * .35 * exp(-L / 260.) + smoothstep(.16, .0, d + (a.b - .5) * .16) * (.12 + .75 * zee) * smoothstep(.38, .62, b.b * .5 + a.b * .5); k = mix(k, (uHor + uTop * .3 + uZonK * .12) * .8, clamp(sch, 0., .9)); al = max(al, sch);
  if (ijs > .01) { float kr = smoothstep(.09, .0, abs(texture2D(tN, p * .07 + .3).b - .5)) * .25; k = mix(k, mix((uHor + uTop) * .42 + uZonK * .1, lucht, f * .6) * (1. + kr), ijs * .85); al = max(al, ijs * .94); }
  gl_FragColor = vec4(k, al);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}` });
  return m;
}
