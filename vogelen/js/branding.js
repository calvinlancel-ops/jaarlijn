// Branding: golven die boven de ondiepte opstuwen, omkrullen, stukslaan en als dun water het strand op lopen. Het zand blijft nat achter en spiegelt de lucht.
// Alles hangt aan één klok: dezelfde sommen staan hier in gewone code (voor geluid en strandlopers) en in de shader (voor het beeld).
import * as THREE from '../vendor/three.module.min.js';
import { waterU } from './water.js';
import { getij } from './getij.js';
import * as V from './nieuwegrond.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, HELL = .062, REST = .2, KW = .1066, NG = 5, TD = 7.2;
export const golf = { t: 0, T: 6.4, h: .6, aan: 0 }; // t telt golven, T is de tijd ertussen, h de hoogte buiten de branding
// ───── de sommen: vertraging, hoogte en oploop van golf k op plek a langs de kust ─────
const traag = (a, k) => .85 * Math.sin(a * .023 + k * 2.4) + .5 * Math.sin(a * .061 + k * 4.1), sterk = (a, k) => .82 + .2 * Math.sin(k * 1.9) + .2 * Math.sin(a * .037 + k * 3.3) + .1 * Math.sin(a * .11 + k * 5.7), oploop = (a, k) => (3.2 + golf.h * 7.5) * sterk(a, k) * (1 + .13 * Math.sin(a * .24 + k * 1.7) + .08 * Math.sin(a * .61 + k * 3.1) + .04 * Math.sin(a * 1.5 + k * 2.2)), slag = u => u <= 0 || u >= 1 ? 0 : u < .32 ? Math.sin(u / .32 * 1.5708) : Math.cos((u - .32) / .68 * 1.5708), diepte = t => (Math.sqrt(REST) + KW * Math.max(t, 0)) ** 2 - REST, WR = 60; // k telt rond per 60 golven: alle sinussen van k krijgen k mod WR
export const vloei = a => { let m = 0, v = 0; const n = Math.floor(golf.t); for (let j = -2; j <= 1; j++) { const k = ((n + j) % WR + WR) % WR, ts = -((n + j + 1 - golf.t) * golf.T + traag(a, k)), u = ts / TD, e = oploop(a, k) * slag(u); if (e > m) { m = e; v = u < .32 ? 1 : -1; } } return [m, v]; }; // hoe ver staat het water nu op het strand (meter boven de stille waterlijn), en loopt het op of af
const GL = `
const float WR = ${WR}.;
float km(float k){ return mod(k, WR); }
float traag(float a, float k){ return .85 * sin(a * .023 + k * 2.4) + .5 * sin(a * .061 + k * 4.1); }
float sterk(float a, float k){ return .82 + .2 * sin(k * 1.9) + .2 * sin(a * .037 + k * 3.3) + .1 * sin(a * .11 + k * 5.7); }
float oploop(float a, float k){ return (3.2 + uH * 7.5) * sterk(a, k) * (1. + .13 * sin(a * .24 + k * 1.7) + .08 * sin(a * .61 + k * 3.1) + .04 * sin(a * 1.5 + k * 2.2)); }
float slag(float u){ return u <= 0. || u >= 1. ? 0. : u < .32 ? sin(u / .32 * 1.5708) : cos((u - .32) / .68 * 1.5708); }
`;
// ───── schuim: een tegelbaar net van kant, met belletjes ─────
let tS = null; function schuimT() { if (tS) return tS; const n = 256, d = new Uint8Array(n * n * 4), web = (N, zaad) => { const P = []; let s = zaad; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < N * N; i++) P.push(r(), r()); return (u, v) => { const x = u * N, y = v * N, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const I = ((i + p) % N + N) % N, J = ((j + q) % N + N) % N, o = (J * N + I) * 2, e = Math.hypot(i + p + P[o] - x, j + q + P[o + 1] - y); if (e < a) { b = a; a = e; } else if (e < b) b = e; } return [b - a, a]; }; }, A = web(7, 11), B = web(17, 23), C = web(41, 5), D = web(3, 71);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, wu = u + .018 * Math.sin(v * 25.13) + .01 * Math.sin(v * 62.8 + 1), wv = v + .018 * Math.sin(u * 25.13 + 2), a = A(wu + 1, wv + 1), b = B(wu + 1, wv + 1), c = C(u, v), e = D(wu + 1, wv + 1), i = (y * n + x) * 4, draad = Math.max(1 - a[0] * 2.6, .72 - b[0] * 1.5, 0); d[i] = 255 * cl(draad); d[i + 1] = 255 * cl(1 - c[1] * 1.25); d[i + 2] = 255 * cl(1 - e[1] * 1.1); d[i + 3] = 255; }
  tS = new THREE.DataTexture(d, n, n); tS.wrapS = tS.wrapT = THREE.RepeatWrapping; tS.magFilter = THREE.LinearFilter; tS.minFilter = THREE.LinearMipmapLinearFilter; tS.generateMipmaps = true; tS.anisotropy = 8; tS.needsUpdate = true; return tS; }
// ───── de kustlijn als kaartje: waar ligt de bodem op hoogte h, om de drie meter ─────
const H0 = -3.3, HS = .1, HN = 52;
function kustkaart(grond, a0, a1, c0, c1, as, mag) { const st = 3, n = Math.round((a1 - a0) / st) + 1, X = new Float32Array(n * HN), M = new Float32Array(n), f = as ? (c, a) => grond(a, c) : (c, a) => grond(c, a); for (let i = 0; i < n; i++) { const a = a0 + i * st; let h = 0, c = c0, v = f(c0, a); M[i] = mag(a) ? 1 : 0; for (; c < c1 && h < HN; c += 1.5) { const w = f(c + 1.5, a); while (h < HN && w >= H0 + h * HS) { X[i * HN + h] = v >= H0 + h * HS ? c : c + 1.5 * (H0 + h * HS - v) / Math.max(1e-4, w - v); h++; } v = Math.max(v, w); } if (h < 38) M[i] = 0; const e = h ? X[i * HN + h - 1] : c1; for (; h < HN; h++) X[i * HN + h] = e + .01; }
  const d = new Float32Array(n * HN * 2), W = 7; for (let i = 0; i < n; i++) { let m = 0, k = 1; for (let q = -W; q <= W; q++) { const e = M[cl(i + q, 0, n - 1)]; m += e; if (!e && Math.abs(q) < 2) k = 0; } for (let h = 0; h < HN; h++) { let x = 0, y = 0; for (let q = -1; q <= 1; q++) { const I = cl(i + q, 0, n - 1); if (M[I]) { x += X[I * HN + h]; y++; } } const o = (i * HN + h) * 2; d[o] = y ? x / y : X[i * HN + h]; d[o + 1] = k * m / (W * 2 + 1); } }
  const t = new THREE.DataTexture(d, HN, n, THREE.RGFormat, THREE.FloatType); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; return { t, d, n, a0, a1, st, goed: M.some(v => v) }; }
const KGL = `uniform sampler2D tK; uniform vec3 uK; uniform float uAs, uStand;
vec2 kust(float a, float h){ float x = clamp((h - (${H0.toFixed(2)})) / ${HS.toFixed(2)}, 0., ${(HN - 1.001).toFixed(3)}), y = clamp((a - uK.x) / uK.y, 0., uK.z - 1.001); vec2 i = floor(vec2(x, y)), f = vec2(x, y) - i; ivec2 p = ivec2(i); return mix(mix(texelFetch(tK, p, 0).rg, texelFetch(tK, p + ivec2(1, 0), 0).rg, f.x), mix(texelFetch(tK, p + ivec2(0, 1), 0).rg, texelFetch(tK, p + ivec2(1, 1), 0).rg, f.x), f.y); }
vec3 plek(float a, float y, float c){ return uAs > .5 ? vec3(a, y, c) : vec3(c, y, a); }
`;
// ───── vier doorsneden van een golf, in golfhoogten: deining, steil, krul en stukgeslagen ─────
const SX = [[-9, -7, -5.2, -3.8, -2.7, -1.8, -1.1, -.5, 0, .5, 1, 1.6, 2.3, 3.1, 4, 5.2, 6.6], [-9, -6.5, -4.6, -3.2, -2.1, -1.3, -.7, -.25, .05, .22, .38, .55, .75, 1, 1.4, 2.1, 3.2], [-9, -6.3, -4.3, -2.9, -1.8, -1, -.42, .04, .44, .8, 1.04, 1.13, .95, .6, .3, .5, 1.6], [-10, -7, -5, -3.6, -2.5, -1.6, -.9, -.35, .1, .45, .72, .92, 1.06, 1.16, 1.24, 1.36, 1.7]];
const SY = [SX[0].map(x => 1 / Math.cosh(x / (x < 0 ? 2.5 : 1.9)) ** 2), [0, .06, .16, .31, .5, .7, .87, .97, 1, .95, .84, .68, .5, .33, .17, .05, 0], [0, .07, .18, .34, .53, .72, .87, .97, .99, .9, .66, .38, .56, .68, .36, .06, 0], [0, .1, .2, .31, .42, .52, .6, .64, .64, .58, .48, .36, .25, .15, .07, .02, 0]]; SY[0][0] = SY[0][16] = 0;
const nx = (i, j) => { const a = Math.max(0, j - 1), b = Math.min(16, j + 1), x = SX[i][b] - SX[i][a], y = SY[i][b] - SY[i][a], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; };
const stations = (s0, gr, R) => { const o = [0]; let r = 0, s = s0; while (r < R) { r += s; s = s0 + r * gr; o.push(r); } return [...o.slice(1).reverse().map(x => -x), ...o]; };
function rollerG() { const S = stations(.55, .036, 620), m = 17, p = [], a = [], b = [], n1 = [], n2 = [], ix = []; S.forEach((s, i) => { for (let j = 0; j < m; j++) { p.push(s, j / 16, 0); a.push(SX[0][j], SY[0][j], SX[1][j], SY[1][j]); b.push(SX[2][j], SY[2][j], SX[3][j], SY[3][j]); n1.push(...nx(0, j), ...nx(1, j)); n2.push(...nx(2, j), ...nx(3, j)); if (i && j) { const q = i * m + j; ix.push(q - m - 1, q - 1, q - m, q - m, q - 1, q); } } }); const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); for (const [n, L] of [['aA', a], ['aB', b], ['aN', n1], ['aM', n2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(L, 4)); g.setIndex(ix); g.setAttribute('iJ', new THREE.InstancedBufferAttribute(Float32Array.from({ length: NG }, (_, i) => NG - 2 - i), 1)); g.instanceCount = NG; return g; }
const KLEUR = `uniform vec3 uTop, uHor, uZon, uZonK, uDiep, uOndiep; uniform sampler2D tS, tN; uniform float uT, uVonk; /* uVonk: zeevonk, zie zeevonk.js */
vec3 luchtje(vec3 R){ R.y = abs(R.y); return mix(uHor, uTop, pow(R.y, .48)) * .92; }
vec3 wit(float n){ return (uHor + uTop * .3 + uZonK * .12) * (.62 + .3 * n); }
float kant(vec2 p, vec2 gx, vec2 gy, float w){ vec2 a = textureGrad(tS, p * .19, gx * .19, gy * .19).rg, b = textureGrad(tS, p.yx * .43 + .37, gx.yx * .43, gy.yx * .43).rg; float s = max(a.r, b.r * .85) * .8 + a.g * b.g * .5; return smoothstep(1. - w, 1.18 - w * .72, s); }
`;
const NAAR = `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
`;
const klokU = { uTau: { value: 0 }, uTp: { value: 6.4 }, uH: { value: .6 }, uStand: { value: 0 } };
const uni = (K, as) => ({ ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU, ...klokU, tS: { value: schuimT() }, tK: { value: K.t }, uK: { value: new THREE.Vector3(K.a0, K.st, K.n) }, uAs: { value: as }, uA: { value: 0 } });
function rollerM(K, as) { return new THREE.ShaderMaterial({ transparent: true, fog: true, side: THREE.DoubleSide, uniforms: uni(K, as), vertexShader: `uniform float uTau, uTp, uH, uA, uT; attribute vec4 aA, aB, aN, aM; attribute float iJ; varying vec3 vW, vN; varying vec4 vS; varying vec3 vQ;
#include <fog_pars_vertex>
${KGL}${GL}
void main(){ float a = uA + position.x, q = position.y, n = floor(uTau) + iJ, k = km(n), ta = (n + 1. - uTau) * uTp + traag(a, k); float wd = ${Math.sqrt(REST).toFixed(4)} + ${KW} * max(ta, 0.), d = wd * wd - ${REST};
  float Hs = uH * sterk(a, k) * smoothstep(5.6, 2.6, d), r = Hs / (.78 * d + .02); r += .1 * sin(a * .9 + k) * smoothstep(.8, 1.2, r);
  float s1 = smoothstep(.45, .95, r), s2 = smoothstep(.98, 1.2, r), s3 = smoothstep(1.24, 1.5, r), H = mix(Hs, min(Hs, .62 * d + .05), smoothstep(1.1, 1.7, r));
  vec2 p = mix(mix(mix(aA.xy, aA.zw, s1), aB.xy, s2), aB.zw, s3), nn = normalize(mix(mix(mix(aN.xy, aN.zw, s1), aM.xy, s2), aM.zw, s3));
  float ruw = s3 * step(.1, q) * step(q, .9); p.y *= 1. + ruw * (.22 * sin(a * 3.1 + uT * 5. + q * 9.) * sin(a * 1.3 - uT * 3.) + .16 * sin(a * 7.3 + q * 23. - uT * 7.)); p.x += ruw * .2 * sin(a * 4.7 + q * 7. + uT * 4.) + s3 * smoothstep(.2, .6, q) * (1.1 * sin(a * .83 + k) * sin(a * .31 - k) + .55 * sin(a * 2.3 + k * 2. + uT * .7) + .35 * sin(a * 5.1 - k - uT * 1.3)) * smoothstep(1.02, .8, q);
  vec2 kt = kust(a, uStand - min(d, 3.)); float c = kt.x - max(0., d - 3.) / ${HELL} + p.x * max(H, .16) * mix(1.35, 1., s1); float y = uStand + .025 + p.y * H;
  vec4 w = vec4(plek(a, y, c), 1.); vW = w.xyz; float dw = traag(a + .5, k) - traag(a - .5, k); vec3 N = normalize(vec3(nn.x, nn.y, dw * 2. * nn.x + ruw * .3 * cos(a * 3.1 + uT * 5.))); vN = uAs > .5 ? vec3(N.z, N.y, N.x) : N;
  vS = vec4(r, s3, kt.y * smoothstep(620., 470., abs(position.x)) * smoothstep(-.25, .15, ta) * smoothstep(.0, .12, q) * smoothstep(1., .97, q) * smoothstep(.02, .1, Hs), d); vQ = vec3(q, a, p.x * H);
  vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`, fragmentShader: `precision highp float; varying vec3 vW, vN; varying vec4 vS; varying vec3 vQ;
#include <fog_pars_fragment>
${KLEUR}
void main(){ if (vS.z < .015) discard; vec3 V = cameraPosition - vW; float L = length(V); V /= L; vec3 N = normalize(vN); if (dot(N, V) < 0.) N = -N; float q = vQ.x, r = vS.x, d = vS.w;
  vec2 rp = vec2(vQ.y, vW.y * 1.6 + vQ.z * .7); vec3 b = texture2D(tN, vec2(vQ.y * .33, vQ.z * .4) + uT * vec2(.03, .05)).rgb; N = normalize(N + vec3(b.x - .5, 0., b.y - .5) * .5 * exp(-L / 60.));
  vec3 lijf = mix(uOndiep, uDiep, 1. - exp(-max(d, 0.) * 1.5)); lijf = mix(lijf, dot(lijf, vec3(.3, .5, .2)) * vec3(.93, 1., 1.), .55);
  float dun = smoothstep(.28, .52, q) * smoothstep(.86, .7, q) * smoothstep(.5, 1.1, r); lijf *= 1. + vec3(.35, .75, .62) * dun * (1. + 1.4 * pow(max(dot(-V, uZon), 0.), 3.)); lijf *= 1. - .3 * smoothstep(.72, .84, q) * smoothstep(1., 1.15, r) * (1. - vS.y);
  float f = .02 + .98 * pow(1. - max(dot(N, V), 0.), 5.); f = min(f, .75); vec3 R = reflect(-V, N); vec3 k = mix(lijf, luchtje(R), f) + uZonK * (pow(max(dot(R, uZon), 0.), 240.) * 1.6);
  float ver = exp(-L / 150.); vec2 fp = vec2(vQ.y, vQ.z - uT * .25); float kr = smoothstep(.95, 1.16, r), achter = smoothstep(.02, .5, q), voor = smoothstep(.44, .56, q);
  float s = kr * (1. - vS.y) * (smoothstep(.5, .66, q) * smoothstep(.86, .72, q) * .62 + .3 * voor); // de kop die wit wordt
  float brok = texture2D(tS, vec2(vQ.y * .23 + vS.x * .02, vQ.z * .5)).b; s = max(s, vS.y * mix((.2 + .3 * brok) * achter, .62 + .36 * brok, voor) * smoothstep(1., .8, q)); s = max(s, .2 * smoothstep(.6, 1., r) * voor); float ruis = texture2D(tS, vec2(vQ.y * .9, vQ.z * 1.7 + vW.y * 2.) ).g; vec2 fq = fp * vec2(1., .55 + .6 * (1. - voor)); float net = kant(fq, dFdx(fq), dFdy(fq), s); net = max(net, smoothstep(.7, 1.12, s + ruis * .34)); net = mix(mix(s * s, net, .35), net, ver);
  float n1 = clamp(dot(N, normalize(uZon + vec3(0., .7, 0.))), 0., 1.) * (.45 + .5 * ruis + .3 * brok) - .25 * vS.y * smoothstep(.75, .95, q); k = mix(k, wit(n1), clamp(net, 0., .96)); k += uVonk * (vec3(.03, .34, 1.05) * net * (.5 + 1.5 * ruis) * (.6 + brok) * 1.7 + vec3(.02, .16, .42) * dun);
  float al = vS.z * clamp(max(net, smoothstep(.0, .3, r) * .9), 0., 1.); if (al < .02) discard; gl_FragColor = vec4(k, al);${NAAR}}` }); }
// ───── opspattend water waar de kop neerkomt ─────
function spatG() { const n = 1500, p = [], e = [], w = [.17, .61, .38, .83]; let q = 7; const r = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const a = r() * 2 - 1; p.push(Math.sign(a) * (4 + 86 * Math.abs(a)) * Math.abs(a) ** .6, r(), r()); e.push(r(), r(), r(), i % 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(e, 4)); return g; }
function spatM(K, as) { return new THREE.ShaderMaterial({ transparent: true, fog: true, depthWrite: false, uniforms: { ...uni(K, as), uPx: spatPx }, vertexShader: `uniform float uTau, uTp, uH, uA, uT, uPx; attribute vec4 aE; varying float vA;
#include <fog_pars_vertex>
${KGL}${GL}
void main(){ float a = uA + position.x, n = floor(uTau) + aE.w, k = km(n), ta = (n + 1. - uTau) * uTp + traag(a, k), wd = ${Math.sqrt(REST).toFixed(4)} + ${KW} * max(ta, 0.), d = wd * wd - ${REST}, Hs = uH * sterk(a, k), r = Hs / (.78 * d + .02), t0 = 1.12 + .5 * position.y; vec2 kt = kust(a, uStand - min(d, 3.));
  float u = (r - t0) / (.22 + .3 * position.z), t = u * (.35 + .5 * aE.x), H = min(Hs, .7 * d + .05); float x = kt.x + H * (.9 - .5 * position.y) + t * (1.2 + 2.2 * aE.y) * sqrt(Hs), y = uStand + H * .6 + t * (1.2 + 2.6 * aE.z) * sqrt(Hs) - 4.9 * t * t; vec4 w = vec4(plek(a + (aE.y - .5) * t, y, x), 1.); vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
  float gr = mix(.035, .3, aE.x * aE.x * aE.x) * (.6 + u) * (.5 + Hs); vA = step(0., u) * step(u, 1.) * step(uStand - .05, y) * sin(3.1416 * clamp(u, 0., 1.)) * kt.y * smoothstep(90., 60., abs(position.x)) * mix(.95, .28, aE.x) * smoothstep(.3, .6, Hs); gl_PointSize = clamp(uPx * gr / max(.2, -mvPosition.z), 1., 60.) * step(.001, vA); if (vA < .001) gl_Position = vec4(2., 2., 2., 1.);
#include <fog_vertex>
}`, fragmentShader: `precision highp float; varying float vA;
#include <fog_pars_fragment>
${KLEUR}
void main(){ vec2 q = gl_PointCoord - .5; float e = smoothstep(.5, .1, length(q)); if (e * vA < .01) discard; gl_FragColor = vec4(wit(1.) + uVonk * vec3(.12, .75, 1.9), e * vA * .85);${NAAR}}` }); }
const spatPx = { value: 800 };
// ───── het dunne water op het strand, met schuimrand, nat zand en vergeten schuimlijnen ─────
const NIV = [-.42, -.3, -.2, -.13, -.07, -.03, 0, .025, .05, .075, .1, .13, .16, .2, .24, .29, .35, .42, .5, .6, .72];
function vloeiG() { const S = stations(.9, .05, 620), m = NIV.length, p = [], ix = []; S.forEach((s, i) => NIV.forEach((h, j) => { p.push(s, h, 0); if (i && j) { const q = i * m + j; ix.push(q - m - 1, q - 1, q - m, q - m, q - 1, q); } })); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; }
function vloeiM(K, as) { return new THREE.ShaderMaterial({ transparent: true, fog: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: uni(K, as), vertexShader: `uniform float uTau, uTp, uH, uA; varying vec3 vW; varying vec3 vQ;
#include <fog_pars_vertex>
${KGL}
void main(){ float a = uA + position.x, h = uStand + position.y; vec2 k0 = kust(a, uStand), k = kust(a, h); vec4 w = vec4(plek(a, max(h, uStand) + .022, k.x), 1.); vW = w.xyz; vQ = vec3(k.x - k0.x, a, k.y * smoothstep(620., 480., abs(position.x))); vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`, fragmentShader: `precision highp float; varying vec3 vW; varying vec3 vQ; uniform float uTau, uTp, uH, uRg;
#include <fog_pars_fragment>
${GL}${KLEUR}
void main(){ if (vQ.z < .01) discard; float x = vQ.x, a = vQ.y, nat = 0., glim = 0., s = 0., dik = 0., lijn = 0., mee = 0., n0 = floor(uTau); vec3 V = cameraPosition - vW; float L = length(V); V /= L; float px = clamp(L * .004 / max(V.y, .02), .02, 3.);
  for (int j = -3; j <= 1; j++) { float n = n0 + float(j), k = km(n), ts = -((n + 1. - uTau) * uTp + traag(a, k)); if (ts <= 0.) continue; float R = oploop(a, k), u = ts / ${TD}, e = R * slag(u), in_ = e - x, r = x / R;
    if (u < 1. && in_ > 0.) { float op = u < .32 ? 1. : 0., d1 = smoothstep(0., .8 + px, in_); dik = max(dik, d1); mee = max(mee, e); float rand = exp(-in_ / (.22 + px)) * mix(.55 * smoothstep(1., .5, u), 1., op); float achter = mix(.62 * exp(-in_ / (2.4 + 3. * u)), .52 * exp(-in_ / 6.) * smoothstep(1., .35, u), 1. - op) + .1; s = max(s, max(rand, achter) * smoothstep(0., 1.4, e)); }
    if (r > 0. && r < 1. && u > .32) { float ud = .32 + .68 * acos(r) / 1.5708, tu = (u - ud) * ${TD}; if (tu > 0.) { glim = max(glim, exp(-tu / 3.4)); nat = max(nat, exp(-tu / 22.)); } }
    if (u > .3) { float af_ = x - R * .985; af_ += (texture2D(tN, vec2(a * .21 + k * .13, .5)).b - .5) * .5; lijn = max(lijn, exp(-af_ * af_ / (.0022 + px * px * .22)) * exp(-(u - .3) * 1.3) * .75); }
    if (r <= 0.) { nat = 1.; glim = 1.; } }
  float R0 = (3.2 + uH * 7.5); nat = max(nat, .85 * smoothstep(R0 * 1.25, R0 * .7, x)); glim = max(glim, .3 * smoothstep(R0, R0 * .3, x)); 
  vec3 b = texture2D(tN, vec2(a, x) * .31 + uT * .02 * dik).rgb, g2 = texture2D(tN, vec2(a, x) * .09).rgb; float plas = smoothstep(.35, .7, g2.b); glim *= mix(.55, 1., plas);
  vec3 N = normalize(vec3((b.x - .5) * mix(.05, .22, dik), 1., (b.y - .5) * mix(.05, .22, dik))); float ct = max(dot(N, V), 0.), f = .02 + .98 * pow(1. - ct, 5.); vec3 R = reflect(-V, N); vec3 sp = luchtje(R) + uZonK * (pow(max(dot(R, uZon), 0.), mix(90., 260., max(dik, glim))) * 1.1);
  float ff = f * max(dik * .95, glim * .82), dk = max(dik * .34, nat * .4) * (1. - .4 * uRg);
  vec2 fx = vec2(a, x * 1.15); float sn = kant(vec2(a, (x - mee * .85) * 1.15), dFdx(fx), dFdy(fx), clamp(s * .95, 0., .97)); sn = max(sn, smoothstep(.72, .98, s) ); sn = mix(mix(s * s * .8, sn, .4), sn, exp(-L / 130.)); lijn *= smoothstep(.34, .8, texture2D(tS, vec2(a, x) * vec2(.7, .5)).r * .7 + texture2D(tS, vec2(a, x) * 2.3).g * .7) * exp(-px * .8); sn = clamp(max(sn, lijn), 0., .95); float zee_ = smoothstep(-6., -1.5, x); sn *= zee_; ff *= smoothstep(-.6, .2, x); dk *= smoothstep(-.6, .2, x);
  vec3 bodem = mix(uOndiep, vec3(dot(uOndiep, vec3(.33))) * vec3(1., .88, .7), .75) * .5; float door = (1. - ff) * (1. - dk) * (1. - sn), al = 1. - door; vec3 k = (sp * ff * (1. - sn) + bodem * dk * (1. - ff) * (1. - sn) * .55 + (wit(.8) + uVonk * vec3(.04, .38, 1.1) * (.35 + 1.5 * smoothstep(.5, .95, s))) * sn) / max(al, .001); al *= vQ.z; if (al < .01) discard; gl_FragColor = vec4(k, al);${NAAR}}` }); }
// ───── opzetten en lopen ─────
const kusten = []; export const maak = (W, grond) => { if (W.laag) return null; const L = [];
  const west = kustkaart(grond, -1000, 4780, -1190, -930, 0, z => !(z > 372 && z < 640) && !V.stil(-1060, z) && !V.stil(-1040, z)); const nieuw = (K, as, vak) => { const r = new THREE.Mesh(rollerG(), rollerM(K, as)), v = new THREE.Mesh(vloeiG(), vloeiM(K, as)); r.renderOrder = 1; v.renderOrder = 2; const sp = new THREE.Points(spatG(), spatM(K, as)); sp.renderOrder = 3; for (const m of [r, v, sp]) { m.frustumCulled = false; m.name = 'branding'; W.g.add(m); L.push(m); } kusten.push({ K, as, r, v, sp, vak }); }; nieuw(west, 0, (x, z) => [z, Math.abs(x + 1050) + Math.max(0, -1000 - z)]); const eil = kustkaart(grond, -720, 420, -2130, -1900, 1, x => grond(x, -1985) > .4 && !V.stil(x, -2050)); if (eil.goed) nieuw(eil, 1, (x, z) => [x, Math.max(0, z + 2010, -2010 - z) + Math.max(0, -720 - x, x - 420)]); golf.aan = waterU.uRol.value = 1; return L; };
let wind = -1, wx = 0, wz = 0; export function stap(dt, w, x, z, px) { if (px) spatPx.value = px; if (wind < 0 || Math.abs(x - wx) + Math.abs(z - wz) > 90) wind = w; wx = x; wz = z; wind += (w - wind) * Math.min(1, dt * .05); golf.h = .42 + 1.05 * cl(wind * 1.05) ** 1.4; golf.T = 6 + 1.6 * cl(wind); golf.t += dt / golf.T; if (golf.t > WR * 1e3) golf.t -= WR * 1e3; klokU.uTau.value = golf.t % (WR * 4) + WR; klokU.uTp.value = golf.T; klokU.uH.value = golf.h; klokU.uStand.value = getij.stand;
  for (const k of kusten) { const [a, d] = k.vak(x, z), aan = d < 900; k.r.visible = k.v.visible = aan; k.sp.visible = d < 260; if (aan) k.r.material.uniforms.uA.value = k.v.material.uniforms.uA.value = k.sp.material.uniforms.uA.value = cl(Math.round(a * 2) / 2, k.K.a0, k.K.a1); } }
export const waterlijn = z => { const K = kusten[0]?.K; if (!K || z < K.a0 || z > K.a1) return null; const h = cl((getij.stand - H0) / HS, 0, HN - 1.001), y = cl((z - K.a0) / K.st, 0, K.n - 1.001), i = Math.floor(h), j = Math.floor(y), g = (a, b) => K.d[(a * HN + b) * 2]; if (K.d[(j * HN + i) * 2 + 1] < .5) return null; const f = h - i, e = y - j; return (g(j, i) * (1 - f) + g(j, i + 1) * f) * (1 - e) + (g(j + 1, i) * (1 - f) + g(j + 1, i + 1) * f) * e; }; // waar ligt de stille waterlijn op het strand (x)
// wanneer slaat de volgende golf hier om: seconden, hoogte, en hoe ver uit de kant
export const klap = (a, j = 0) => { const n = Math.floor(golf.t) + j, k = (n % WR + WR) % WR, h = golf.h * sterk(a, k), d = h / .78 / 1.12, t = (Math.sqrt(d + REST) - Math.sqrt(REST)) / KW; return { n, t: (n + 1 - golf.t) * golf.T + traag(a, k) - t, op: (n + 1 - golf.t) * golf.T + traag(a, k), h, ver: d / HELL }; };
// drieteentjes: het water komt, dus rennen; het water trekt weg, dus erachteraan en snel pikken
export function renner(v, dt) { v.rent = undefined; const w = golf.aan ? waterlijn(v.pos.z) : null; if (w === null || Math.abs(v.pos.x - w) > 30) return; v.rl ??= .25 + Math.random() * 1.1; const [e, s] = vloei(v.pos.z), doel = w + e + v.rl, d = doel - v.pos.x; if (d > .12 || d < -.9 - v.rl) { v.naar = [v.pos.x + d + (d > 0 ? .4 : .5), v.pos.z + (v.rz ??= (Math.random() - .5) * .8) * Math.min(1, Math.abs(d))]; v.rent = Math.min(3.1, .9 + Math.abs(d) * 1.9); v.wacht = .15 + Math.random() * .3; v.pikt = 0; if (Math.random() < dt * .4) v.rz = (Math.random() - .5) * .9; } else if (v.wacht > .6) v.wacht = .3; v.basis.x = v.pos.x; if (Math.abs(v.pos.z - v.basis.z) > 25) v.rz = Math.sign(v.basis.z - v.pos.z) * .5; if (s > 0 && d > .12) v.pikt = 0; }
export const test = { kusten, klokU, diepte, ss };
