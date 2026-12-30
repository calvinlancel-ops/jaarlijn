// Water: golfjes in lagen, spiegeling van de lucht, zonneglans, diepte uit de hoogtekaart en schuim langs de kant.
import * as THREE from '../vendor/three.module.min.js';
import { wind, licht, bedU } from './groen.js';
import { GLSL as ZEE, uGetij, getij } from './getij.js';
import { LAPTOP } from './stand.js';
import { wolkU, HOOG, RONDE } from './wolken.js';
import { MEER, meerD } from './gewest.js'; import { WU, WATER_P, waterkleur } from './waterlijn.js';
// het zoete meer achter de lange dijk: afstand tot de kruin (onder nul is binnen), en de kant uit de wind. uLuw: waar de wind heen waait (x, z) en hoe hard
const uLuw = { value: new THREE.Vector3(1, 0, .4) }, MEERGL = `uniform vec3 uLuw; float meerD(vec2 p){ vec2 m = abs(p - vec2(${MEER.x.toFixed(1)}, ${MEER.z.toFixed(1)})) - vec2(${(MEER.a - MEER.r).toFixed(1)}, ${(MEER.b - MEER.r).toFixed(1)}); return length(max(m, 0.)) + min(max(m.x, m.y), 0.) - ${MEER.r.toFixed(1)}; }
float luwte(vec2 p, float d){ if (abs(d) > 420. || p.x > 700.) return 0.; vec2 q = p - vec2(${MEER.x.toFixed(1)}, ${MEER.z.toFixed(1)}), m = abs(q) - vec2(${(MEER.a - MEER.r).toFixed(1)}, ${(MEER.b - MEER.r).toFixed(1)}), g = max(m.x, m.y) < 0. ? (m.x > m.y ? vec2(1., 0.) : vec2(0., 1.)) : normalize(max(m, 0.)); return dot(g * sign(q) * sign(d), uLuw.xy) * exp(-abs(d) / 110.) * smoothstep(700., 600., p.x); }\n`; // 1 = vlak achter de dijk, uit de wind; -1 = de wind staat er vol op
// golven met echte hoogte rond de kijker: vier lopende golven, hoog op zee en laag op een plas. x, z: richting, daarna golflengte, hoogte en snelheid
const GOLF = [[.94, .34, 23, .42, 4.6], [.80, -.6, 13.5, .26, 3.7], [.99, .12, 7.3, .13, 2.8], [.55, .83, 4.1, .06, 2.1]], KRING = 175;
const uHoog = { value: .4 }, uMd = { value: new THREE.Vector2() };
const GOLFGL = MEERGL + `uniform float uHoog; uniform vec2 uMd; float zeeDl(vec2 p){ return max(smoothstep(-820., -980., p.x), smoothstep(-1150., -1300., p.y) * step(p.x, 700.) * .6) * smoothstep(-20., 20., meerD(p)); }
vec3 golven(vec2 p, float t, float grof, float diepte){ float zd = zeeDl(p), a = uHoog * mix(.10, 1., zd) * smoothstep(.05, mix(.6, 2.2, zd), diepte) * smoothstep(${KRING}., ${(KRING * .55).toFixed(1)}, distance(p, uMd)); vec3 s = vec3(0.); if (a < .004) return s; float gr = .72 + .5 * sin(dot(p, vec2(.021, .013)) + t * .21) * sin(dot(p, vec2(-.012, .027)) - t * .13);
${GOLF.map(([x, z, l, h, v]) => `{ float k = ${(6.28318 / l).toFixed(5)}, f = dot(p, vec2(${x.toFixed(2)}, ${z.toFixed(2)})) * k - t * ${(v * 6.28318 / l).toFixed(4)}, w = ${h.toFixed(3)} * smoothstep(${l.toFixed(1)}, ${(l * .4).toFixed(1)}, grof) * a * gr, q = sin(f), c = cos(f); s += vec3(w * (q - .28 * cos(2. * f)), vec2(${x.toFixed(2)}, ${z.toFixed(2)}) * w * k * (c + .56 * sin(2. * f))); }`).join('\n')} return s; }\n`;
let bodem = null; const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function golfH(x, z) { // dezelfde golf voor vogels en boten. 0 als er geen golven getekend worden
  if (!LAPTOP || !bodem) return 0; const zd = Math.max(sst(-820, -980, x), x < 700 ? sst(-1150, -1300, z) * .6 : 0) * sst(-20, 20, meerD(x, z)), t = wind.value, a = uHoog.value * (.1 + .9 * zd) * sst(.05, .6 + 1.6 * zd, getij.stand * (zd > 0 ? 1 : 0) - bodem(x, z)) * sst(KRING, KRING * .55, Math.hypot(x - uMd.value.x, z - uMd.value.y)); if (a < .004) return 0; const gr = .72 + .5 * Math.sin(x * .021 + z * .013 + t * .21) * Math.sin(-x * .012 + z * .027 - t * .13); let s = 0; for (const [dx, dz, l, h, v] of GOLF) { const f = ((x * dx + z * dz) - t * v) * 6.28318 / l; s += h * a * gr * (Math.sin(f) - .28 * Math.cos(2 * f)); /* naar het strand toe, met scherpe toppen en platte dalen */ } return s;
}
export function golfStap(x, z, w, grond) { bodem = grond; uMd.value.set(x, z); uHoog.value = .22 + w * 1.25; if (W0) { W0.position.set(x, 0, z); } }
let W0 = null;
export function golfVeld(mat) { // rooster van kringen, fijn bij de kijker en grover verderop
  const p = [], ix = [], n = 120, R = [0]; for (let r = .5; r < KRING; r *= 1.052) R.push(r); R.push(KRING + 1); R.forEach((r, j) => { for (let i = 0; i <= n; i++) { const a = i / n * 6.28318; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); if (i && j) { const q = j * (n + 1) + i; ix.push(q - n - 2, q - n - 1, q - 1, q - 1, q - n - 1, q); } } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); W0 = new THREE.Mesh(g, mat); W0.frustumCulled = false; return W0;
}
const U = { tWo: wolkU.tW, uWo: { value: new THREE.Vector2(0, 1) }, uVonk: { value: 0 }, uLuw, uHoog, uMd, uT: wind, tN: bedU.tWv, uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uZon: { value: new THREE.Vector3(0, 1, 0) }, uZonK: { value: new THREE.Color() }, uDiep: { value: new THREE.Color() }, uOndiep: { value: new THREE.Color() }, uRg: { value: 0 }, uIjs: { value: 0 }, uGetij, tSp: licht.tSp, uSpM: licht.uSpM, uDroog: licht.uDroog, uSp: { value: 0 }, uSpY: { value: 0 }, uRol: { value: 0 }, uOn: { value: [new THREE.Vector4(0, 0, 1, 0), new THREE.Vector4(0, 0, 1, 0)] }, uOb: { value: [new THREE.Vector2(), new THREE.Vector2()] }, ...WU }; export { U as waterU }; export const waterWeer = (r, ijs) => { U.uRg.value = r; U.uIjs.value = ijs; };
export function waterLicht(l) { if (!l) { U.uTop.value.set('#050505'); U.uHor.value.set('#151515'); U.uZonK.value.set(0); U.uDiep.value.set('#0c0c0c'); U.uOndiep.value.set('#141414'); waterkleur(U.uHor.value, U.uDiep.value); return; } U.uTop.value.copy(l.top); U.uHor.value.copy(l.hor); U.uZon.value.copy(l.zon); U.uZonK.value.copy(l.zonk); U.uDiep.value.copy(l.diep); U.uOndiep.value.copy(l.ondiep); waterkleur(l.hor, l.diep); }
function golf() { // naadloze golfhellingen, uit veel kleine sinussen
  const n = 256, d = new Uint8ClampedArray(n * n * 4) /* begrensd: anders slaan de steilste golfjes om naar de andere kant en liggen er harde vlekjes op het water */, G = []; let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const k = 2 + r() * r() * 26, h = r() * 6.283, a = Math.round(Math.cos(h) * k), b = Math.round(Math.sin(h) * k); if (a || b) G.push([a, b, r() * 6.283, 1 / (1 + Math.hypot(a, b) * .55)]); }
  const w = Math.PI * 2 / n, M = n - 1, T = G.map(([a, b, f, e]) => { const c = new Float32Array(n), s = new Float32Array(n); for (let i = 0; i < n; i++) { c[i] = Math.cos(i * w + f) * e; s[i] = Math.sin(i * w + f) * e; } return [a, b, c, s]; }); /* elke golf past een heel aantal keren op de plaat: één tabel per golf */ for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let p = 0, q = 0, h = 0; for (let g = 0; g < T.length; g++) { const t = T[g], a = t[0], b = t[1], k = a * x + b * y & M, c = t[2][k]; p += c * a; q += c * b; h += t[3][k]; } const i = (y * n + x) * 4; d[i] = 128 + p * 9; d[i + 1] = 128 + q * 9; d[i + 2] = 128 + h * 40; d[i + 3] = 255; }
  const t = new THREE.DataTexture(new Uint8Array(d.buffer), n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
let diepT = null; // één hoogtekaart voor alle wateren samen
export function waterMat(H, N, HALF, veld = 0, beek = 0) { // zonder hoogtekaart: een sloot van vaste diepte. beek: een strook die op zijn eigen hoogte ligt en stroomt
  U.tN.value ??= golf(); let th = H ? diepT : null; if (H && !th) { const h = new Uint16Array(H.length); for (let i = 0; i < H.length; i++) h[i] = THREE.DataUtils.toHalfFloat(H[i]); th = new THREE.DataTexture(h, N + 1, N + 1, THREE.RedFormat, THREE.HalfFloatType); th.magFilter = th.minFilter = THREE.LinearFilter; th.needsUpdate = true; diepT = th; }
  const m = new THREE.ShaderMaterial({ transparent: true, fog: true, side: H && !beek ? THREE.FrontSide : THREE.DoubleSide, defines: { ...(H ? { DIEP: '' } : {}), ...(beek ? { BEEK: '' } : {}), ...(veld ? { ['VELD' + veld]: '' } : {}) }, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...U, tH: { value: th } },
    vertexShader: 'varying vec3 vW; varying vec4 vSp; uniform mat4 uSpM; varying float vK;\n#ifdef BEEK\nvarying vec2 vB;\n#endif\n' + ZEE + '#include <fog_pars_vertex>\n#ifdef VELD1\nuniform sampler2D tH; uniform float uT;\n' + GOLFGL + '#endif\nvoid main(){ vK = 0.; vec4 w = modelMatrix * vec4(position, 1.);\n#ifdef BEEK\n vB = uv;\n#endif\n#if defined(DIEP) && !defined(BEEK)\n w.y = uGetij * zeeDeel(w.xz);\n#endif\n vSp = uSpM * w;\n#ifdef VELD1\n { float bd = texture2D(tH, ((w.xz + ' + HALF.toFixed(1) + ') / ' + (2 * HALF).toFixed(1) + ' * ' + N.toFixed(1) + ' + .5) / ' + (N + 1).toFixed(1) + ').r; vec3 gv = golven(w.xz, uT, length(position.xz) * .12, w.y - bd); w.y += gv.x; vSp = uSpM * w; /* de spiegeling golft mee, anders hangt het spiegelbeeld van een vogel los onder zijn buik */ vK = gv.x; }\n#endif\n vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `precision highp float; varying vec3 vW; varying vec4 vSp; varying float vK; uniform sampler2D tSp; uniform float uSp, uSpY, uRol; uniform float uT; uniform sampler2D tN, tH; uniform vec3 uTop, uHor, uZon, uZonK, uDiep, uOndiep; uniform float uRg, uIjs, uDroog; uniform sampler2D tWo; uniform vec2 uWo; uniform float uVonk; uniform vec4 uOn[2]; uniform vec2 uOb[2]; float kijkgat(vec2 p, vec4 a, vec2 b) { vec2 d = p - a.xy; return a.w * smoothstep(a.z, a.z * .35, length(d - b * clamp(dot(d, b) / max(dot(b, b), 1e-4), 0., 1.))); } // uOn: hier zwemt een duiker onder water (x, z, straal, hoe helder)
float hw(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 kring(vec2 p, float t){ vec2 c = floor(p), f = fract(p) - .5, s = vec2(0.); float h1 = hw(c), ph = fract(t + h1); f -= (vec2(hw(c + 3.1), hw(c + 7.7)) - .5) * .5; float l = length(f), r = ph * .42; return normalize(f + 1e-4) * sin((l - r) * 60.) * smoothstep(.07, .0, abs(l - r)) * (1. - ph) * step(h1, uRg); }
${WATER_P}#include <fog_pars_fragment>
#ifdef VELD1
${GOLFGL}
#else
${MEERGL}
#endif
#ifdef VELD2
uniform vec2 uMd;
#endif
#ifdef BEEK
varying vec2 vB;
#endif
void main(){
  #ifdef VELD2
  if (distance(vW.xz, uMd) < ${KRING}.) discard;
  #endif
  vec3 V = cameraPosition - vW; float L = length(V); V /= L; vec2 p = vW.xz;
  #ifdef DIEP
    float d = vW.y - texture2D(tH, ((p + ${HALF.toFixed(1)}) / ${(2 * HALF).toFixed(1)} * ${N.toFixed(1)} + .5) / ${(N + 1).toFixed(1)}).r; float zee = max(smoothstep(-820., -980., p.x), smoothstep(-1150., -1300., p.y) * step(p.x, 700.) * .6); float md = meerD(p), luw = luwte(p, md); zee *= smoothstep(-20., 20., md); float kreek = smoothstep(-1500., -1440., p.x) * smoothstep(-940., -960., p.x) * step(3500., p.y) * step(p.y, 4545.), slib = max(max(kreek, smoothstep(-1395., -1450., p.x) * smoothstep(-1700., -1600., p.x) * step(3500., p.y)), smoothstep(-1010., -1060., p.y) * smoothstep(-1900., -1700., p.y) * step(p.x, 760.)); zee *= 1. - .93 * kreek;
  #else
    float kx = abs(mod(p.x + 697.5 + 45., 90.) - 45.); float d = .62 * smoothstep(2.02, 1.2, kx + (texture2D(tN, p * .11).b - .5) * .5), zee = 0., luw = 0., md = 999., slib = 0.;
  #endif
  float bruin = 0., helder = 0., ven = 0., glim = 1.; vec2 wp = p, wt = vec2(uT);
  #if defined(BEEK)
    helder = 1.; if (d < .004) discard; glim = .3; { float mid = 1. - pow(abs(vB.x * 2. - 1.), 2.); wp = vec2((vB.x - .5) * 15.2 + sin(vB.y * .7) * .5, vB.y * 3.4 + uT * .34 * mid); wt *= .55; } // de golfjes lopen met de stroom mee, in het midden het hardst
  #elif defined(DIEP)
    ven = max(smoothstep(74., 60., length(p - vec2(860., -760.))), smoothstep(60., 47., length(p - vec2(1130., -560.)))); bruin = max(ven, smoothstep(1.2, .95, length((p - vec2(1860., -485.)) / vec2(200., 262.)))); bruin = max(bruin, 1.5 * max(smoothstep(82., 66., length((p - vec2(-218., -470.)) * vec2(1., .92))), smoothstep(34., 24., length(p - vec2(1480., 330.))))); helder = smoothstep(56., 40., length(p - vec2(1690., 1405.)));
    d -= ven * uDroog * .42; if (ven > .5 && d < .004) discard;
  #else
    helder = step(1500., p.x) * step(1300., p.y); if (helder > .5) d *= .6;
  #endif
  float rust = .55 + .9 * smoothstep(-.35, .35, texture2D(tN, p * .0045 + uT * .0012).b * 2. - 1.);
  vec3 a = texture2D(tN, wp * .19 + wt * vec2(.021, .031)).rgb, b = texture2D(tN, wp.yx * .53 - wt * vec2(.05, .034)).rgb, c = texture2D(tN, wp * .037 - wt * vec2(.014, .004)).rgb;
  vec2 n = ((a.xy - .5) * .9 + (b.xy - .5) * .55 + (c.xy - .5) * (.7 + zee * 2.2)) * rust * (.17 + zee * .34); 
  #ifdef BEEK
  n += (texture2D(tN, wp * vec2(1.9, 1.3) - wt * .11).xy - .5) * .16 * exp(-L / 9.) + (texture2D(tN, wp * vec2(.62, .3)).xy - .5) * .12;
  #endif
  n *= 1. + uLuw.z * (luw > 0. ? -.95 * luw : -1.5 * luw); n *= .22 + .78 * exp(-L / 70.); if (uRg > .02) n += (kring(p * 2.3, uT * 1.4) + kring(p * 3.7 + 9., uT * 1.7)) * .35 * exp(-L / 22.);
  float wak = smoothstep(.40, .43, length((p - vec2(1500., -1800.)) / vec2(400., 300.)) + (texture2D(tN, p * .021).b - .5) * .08), hard = step(1.5, uIjs) * step(length((p - vec2(1500., -1800.)) / vec2(400., 300.)), 1.4); float ijs = min(1., uIjs) * (1. - zee) * mix(1., wak, hard) * max(hard, smoothstep(.62, .5, d * .55 + (texture2D(tN, p * .021).b - .5) * .7)); n *= 1. - ijs * .95;
  float top = 0.; vec4 vg = vec4(0.); if ((uVn > 0 || uKn > 0) && L < 90.) { vg = vogelgolf(p, uT, fwidth(p.x) + fwidth(p.y)); n *= 1. - .55 * vg.z; n += vg.xy; }
  #ifdef VELD1
  { vec3 gv = golven(p, uT, .4 + L * .012, d); n += gv.yz; top = smoothstep(.16, .42, gv.x + (a.b - .5) * .22) * smoothstep(.45, 1., uHoog); }
  #endif
  vec3 N = normalize(vec3(-n.x, 1., -n.y)); float f = .02 + .98 * pow(1. - max(dot(N, V), 0.), 5.); f = min(f, .9 - zee * .18); float raam = max(kijkgat(p, uOn[0], uOb[0]), kijkgat(p, uOn[1], uOb[1])); f *= 1. - raam * .4;
  vec3 R = reflect(-V, N); R.y = abs(R.y); vec3 lucht = mix(uHor, uTop, pow(R.y, .48)) * .92; vec2 wq = R.xz / (R.y + .13) * .06 + uT * .0002; lucht = mix(lucht, uHor * 1.05, smoothstep(.45, .75, texture2D(tN, wq).b) * .35 * smoothstep(.02, .2, R.y));
  float stil = uSp * (1. - zee) * (1. - ijs * .5) * (1. - uRg * .4) * smoothstep(.34, .06, abs(vW.y - uSpY)); if (stil > .01 && vSp.w > 0.) { vec2 q = vSp.xy / vSp.w * .5 + .5 + n * vec2(.32, .55) * clamp(6. / max(4., L * .35), .12, 1.) * (1. - .8 * vg.z); vec2 e = smoothstep(vec2(0.), vec2(.04), q) * smoothstep(vec2(1.), vec2(.96), q); vec4 sp = texture2D(tSp, clamp(q, .002, .998)); lucht = mix(lucht, sp.rgb, stil * e.x * e.y); }
  vec3 lijf = mix(uOndiep, uDiep, 1. - exp(-max(d, 0.) * 1.5)); lijf = mix(lijf, lijf * vec3(.62, .40, .20), bruin * .85); lijf = mix(lijf, dot(lijf, vec3(.3, .5, .2)) * vec3(.93, 1.0, 1.0), zee * .55); lijf = mix(lijf, dot(lijf, vec3(.3, .5, .2)) * vec3(1.28, 1.12, .82), slib * .8); { float rv = step(560., p.y) * step(p.y, 760.) * (1. - helder); lijf = mix(lijf, lijf * vec3(1.12, 1.04, .82), rv); }
  if (helder > .01) { vec2 kc = p * 6.5 + (texture2D(tN, p * .6).rg - .5) * 1.6, ki = floor(kc); vec2 kf = fract(kc) - .5 + (vec2(hw(ki), hw(ki + 5.)) - .5) * .4; float ks = smoothstep(.5, .32, length(kf * (.9 + hw(ki + 2.) * .6))); vec3 kk = mix(vec3(.16, .14, .10), mix(vec3(.42, .37, .29), vec3(.30, .30, .29), hw(ki + 9.)) * (.5 + .5 * hw(ki + 3.)), ks * .8) * dot(uOndiep, vec3(.9)) * 2.4; lijf = mix(lijf, kk, helder * .5 * smoothstep(.1, 1., d) * exp(-L / 45.)); }
  lijf *= .85 + .5 * zee * (c.b - .3); 
  // hoe ver je erin kijkt: helder in een ven, een duinplas en een beek, troebel in een kleisloot. De weg door het water is langer als je er schuin in kijkt
  #ifdef DIEP
    float kd = mix(mix(1.25, 2.5, zee), 3.6, slib); kd = mix(kd, 1.35, ven) + (bruin - ven) * 2.6; kd = mix(kd, 3., step(560., p.y) * step(p.y, 760.) * (1. - helder) * step(abs(p.x), 2600.)); kd = mix(kd, .85, helder); lijf = mix(lijf, lijf * vec3(.62, 1.12, 1.0), helder * .8); // kalkwater kleurt met de diepte zeegroen
    #ifdef BEEK
    kd = .62; lijf *= vec3(1.25, .95, .7);
    #endif
  #else
    float kd = mix(4.2, 1.2, helder); lijf = mix(lijf, dot(lijf, vec3(.35, .5, .15)) * vec3(.72, .68, .42), .85 * (1. - helder)); // kleiwater: olijfbruin, geen blauw
  #endif
  float dek = 1. - exp(-max(d, 0.) * kd / sqrt(1. - (1. - V.y * V.y) * .565)); dek *= smoothstep(0., .03, d);

  float g = max(dot(R, uZon), 0.); vec3 glans = uZonK * glim * (pow(g, 380.) * 2.2 + pow(g, 40.) * .06); { float wo = smoothstep(uWo.y - .02, uWo.y + .12, texture2D(tWo, (p + uZon.xz / max(uZon.y, .16) * ${HOOG}. + vec2(uWo.x, 0.)) / ${RONDE}.).b); glans *= 1. - .85 * wo; lijf *= 1. - .34 * wo; } // onder een wolk dooft de glinstering
  vec3 k = mix(lijf, lucht, f) * (1. - vg.w) + glans; float al = mix(dek * .96 * (1. - raam * .74), 1., f);
  float sch = zee * smoothstep(.62, .9, c.b * .6 + a.b * .55) * .35 * exp(-L / 260.) + smoothstep(.16, .0, d + (a.b - .5) * .16) * (.12 + .75 * zee) * smoothstep(.38, .62, b.b * .5 + a.b * .5); if (luw < -.05) { float kr = abs(md) - 20.5 + (a.b - .5) * 3., slag = fract(uT * .17 + c.b * 1.4 - kr * .055); sch = max(sch, -luw * uLuw.z * 1.5 * smoothstep(11., 1.5, kr) * smoothstep(-2., .5, kr) * smoothstep(.42, .66, b.b * .5 + a.b * .5 + slag * .16)); } sch = max(sch, top * (1. - .8 * max(luw, 0.)) * smoothstep(.42, .75, b.b * .6 + a.b * .5) * .9); k += lijf * vec3(.5, .9, .8) * max(0., vK) * zee * .9; k = mix(k, (uHor + uTop * .3 + uZonK * .12) * .8, clamp(sch, 0., .9)); al = max(al, sch);
  #ifdef DIEP
  if (zee > .05) { float nk = texture2D(tN, p * vec2(.006, .011) + 3.).b, gf = d * .62 + uT * .085 + (nk - .5) * 1.1, fr = fract(gf), kam = smoothstep(.80, .97, fr) * smoothstep(1., .985, fr), na = smoothstep(.42, .0, fr); float zone_ = smoothstep(2.6, 1.5, d) * smoothstep(.02, .22, d) * zee, vl = smoothstep(.3, .62, a.b * .5 + b.b * .55); float br = zone_ * (1. - .85 * max(luw, 0.)) * (kam * (.55 + .6 * vl) + na * .5 * smoothstep(.46, .7, a.b * .55 + b.b * .5)); k *= 1. - zone_ * smoothstep(.55, .85, fr) * (1. - kam) * .22; br *= mix(1., smoothstep(420., 600., L), uRol); k = mix(k, (uHor * 1.05 + uTop * .2 + uZonK * .16) * .95, clamp(br, 0., .95) * exp(-L / 420.)); al = max(al, br); if (uVonk > .01) { k = mix(k, k * vec3(.22, .36, .7), uVonk * clamp(max(sch, br) * 1.6, 0., 1.)); float gl = texture2D(tN, p * .8 + uT * .07).b, fl = smoothstep(.42, .72, texture2D(tN, p * .06 + uT * .02).b * .5 + a.b * .5); k += vec3(.03, .30, .95) * uVonk * zee * (br * (kam * kam * 1.3 * vl + smoothstep(.62, .8, gl) * na * .35) * (.4 + gl) + sch * .5 * smoothstep(.5, .7, gl) + smoothstep(.55, .85, gl) * smoothstep(.45, .75, texture2D(tN, p * 3.7 - uT * .11).b) * fl * .5 * exp(-L / 40.)); } }
  #endif
  if (ijs > .01) { float kr = smoothstep(mix(.09, .012, hard), .0, abs(texture2D(tN, p * mix(.07, .031, hard) + .3).b - .5)) * .25; if (hard > .5) { vec2 kq = p * .09; for (int i = 0; i < 3; i++) { float fi = float(i); vec2 cc = (floor(kq + fi * .37) + .5 - fi * .37) / .09 + (vec2(hw(floor(kq + fi * .37) + fi), hw(floor(kq + fi * .37) + 4.)) - .5) * 9., v = p - cc; float rr = 3. + 9. * hw(floor(kq) + fi * 3.); kr += smoothstep(.035, .0, abs(length(v) - rr)) * smoothstep(.1, .7, sin(atan(v.y, v.x) + fi * 2.)) * .22 * exp(-L / 30.); } } k = mix(k, mix((uHor + uTop) * .42 + uZonK * .1, lucht, f * .6) * mix(vec3(1.), mix(vec3(.36, .47, .54), vec3(.78, .84, .9), smoothstep(.45, .62, texture2D(tN, p * .013).b * .6 + texture2D(tN, p * .09).b * .4)), hard) * (1. + kr * (1. + hard * 1.6)), ijs * mix(.85, .96, hard)); al = max(al, ijs * .94); }
  gl_FragColor = vec4(k, al);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}` });
  return m;
}
