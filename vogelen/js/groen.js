// Bomen, struiken, gras en grond: echte blad- en grondtexturen, dichtbij als 3D-boom, verderop als plaatje dat naar je toe draait.
import * as THREE from '../vendor/three.module.min.js';
import { GLSL as ZEE, uGetij } from './getij.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const BASIS = new URL('../media/w/', import.meta.url).href, lader = new THREE.TextureLoader(), bak = {};
export const wind = { value: 0 }, licht = { uZon: { value: new THREE.Vector3(0, 1, 0) }, uZonK: { value: new THREE.Color() }, uLh: { value: new THREE.Color(.7, .8, .9) }, uLt: { value: new THREE.Color(.25, .45, .75) }, uNat: { value: 0 }, uWk: { value: new THREE.Vector2(1, 0) } }; // uNat: natheid na regen, uWk: kracht van het wiegen en van de windvlagen
const NATS = 'uniform float uNat; uniform vec3 uLh, uLt, uZon, uZonK; float gPlas = 0., wNat = 0.;\n', NATGLANS = `#ifndef GEENWIT\nfloat natK = max(uNat, wNat); if (natK > .01) { vec3 V = normalize(vViewPosition), nv = normalize(mix(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz, clamp(gPlas, 0., 1.))), R = (vec4(reflect(-V, nv), 0.) * viewMatrix).xyz; float f = (.03 + .8 * pow(1. - max(0., dot(V, nv)), 4.)) * natK * mix(.45, 1., gPlas); vec3 l = mix(uLh, uLt, smoothstep(0., .8, max(0., R.y))); outgoingLight = mix(outgoingLight, l, f) + uZonK * pow(max(0., dot(R, uZon)), 220.) * natK * (.1 + gPlas * .7); }\n#endif\n#include <opaque_fragment>`;
const lod = { uMid: { value: new THREE.Vector2(1e6, 0) }, uLod: { value: 80 } };
// kijkgat: blad en halmen tussen jou en de vogel die je volgt wijken, alsof je erlangs scherpstelt. xy = midden in pixels, z = afstand, w = straal in pixels
export const kijkgat = { uGat: { value: new THREE.Vector4(0, 0, 0, 0) }, uLaag: { value: new THREE.Vector4(0, 0, 0, 0) }, uNaar: { value: new THREE.Vector3(0, 0, 0) } }; // uLaag: plek van de vogel (x, z), halve breedte en sterkte. uNaar: richting en lengte van de strook naar jou toe, waar gras en bloemen laag buigen
export function plaat(naam, o = {}) { // één keer laden, daarna delen
  if (bak[naam]) return bak[naam]; const t = lader.load(BASIS + naam + '.webp', () => { t.klaar = true; ja(); }, undefined, () => { t.fout = true; ja(); }); let ja; t.belofte = new Promise(r => ja = r);
  t.colorSpace = o.ruw ? THREE.NoColorSpace : THREE.SRGBColorSpace; if (!o.los) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = o.los ? 4 : 8; return bak[naam] = t;
}
const GROND = ['g_gras', 'g_blad', 'g_zand', 'g_aarde'], REST = ['schors_oak', 'schors_birch', 'schors_pine', 'schors_willow', 'planken', 'rots', 'baksteen', 'pannen', 'gevel', 'asfalt', 'klinkers'];
export function laadGroen(S) { GROND.forEach(n => plaat(n, { ruw: 1 })); REST.forEach(n => plaat(n)); plaat('halmen', { los: 1 }); plaat('loof' + S, { los: 1 }); return Promise.all(Object.values(bak).map(t => t.belofte)); }
function gemiddeld(t, cx, cy, nx, ny) { // gemiddelde (lineaire) kleur van een vak, gewogen naar dekking
  const n = 32, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }), b = t.image; if (!b) return new THREE.Color(.2, .25, .12); x.drawImage(b, cx * b.width / nx, cy * b.height / ny, b.width / nx, b.height / ny, 0, 0, n, n); const d = x.getImageData(0, 0, n, n).data; let r = 0, g = 0, l = 0, w = 0; for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; r += d[i] * a; g += d[i + 1] * a; l += d[i + 2] * a; w += a; } return new THREE.Color().setRGB(r / w / 255, g / w / 255, l / w / 255, THREE.SRGBColorSpace);
}
// ───── shaders ─────
const RUIS = '#ifndef KORREL\n#define KORREL .3\n#endif\nuniform vec4 uGat;\nfloat ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }\n';
// reliëf: hoogte in meters per beeldpunt wordt een kanteling van het vlak, zodat licht en schaduw in voegen, schors en zand vallen
export const RELIEF = `
#ifndef RELIEF_K
#define RELIEF_K 40.
#endif
float gH = 0.; vec3 relief(vec3 p, vec3 n, float h) { vec3 sx = dFdx(p), sy = dFdy(p), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1); vec2 dh = vec2(dFdx(h), dFdy(h)) * smoothstep(RELIEF_K, RELIEF_K * .15, length(p)); vec3 g = sign(det) * (dh.x * r1 + dh.y * r2); float ad = abs(det); g *= min(1., ad * 1.3 / max(1e-12, length(g))); return normalize(ad * n - g); }
`, RELIEF_N = '#include <normal_fragment_maps>\n normal = relief(-vViewPosition, normal, gH);';
const GAT = 'if (uGat.w > 0. && vViewPosition.z < uGat.z && smoothstep(uGat.w * 1.5, uGat.w * .6, distance(gl_FragCoord.xy, uGat.xy)) > ign(gl_FragCoord.xy + 3.)) discard;\n';
const DEKKING = `#ifdef USE_MAP
  vec4 sampledDiffuseColor = texture2D(map, vMapUv); { vec2 q = vMapUv * vec2(textureSize(map, 0)); float l = max(0., .5 * log2(max(dot(dFdx(q), dFdx(q)), dot(dFdy(q), dFdy(q))))); sampledDiffuseColor.a = min(1., sampledDiffuseColor.a * (1. + l * KORREL)); } diffuseColor *= sampledDiffuseColor;
#endif`;
const DOORSCHIJN = `#include <lights_fragment_end>
  { vec3 zv = normalize((viewMatrix * vec4(uZon, 0.)).xyz); reflectedLight.directDiffuse += diffuseColor.rgb * uZonK * (pow(max(dot(-normalize(vViewPosition), zv), 0.), 4.) * .3 + max(0., .55 - .45 * dot(normal, zv)) * .075); }`;
const ENKEL = THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0');
// wiegen: hele plant buigt mee, blad trilt extra
export function groen(map, sway, opt = {}, o = {}) {
  const m = new THREE.MeshLambertMaterial({ map, alphaTest: .4, side: THREE.DoubleSide, ...opt }), blad = !o.hout;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, licht, lod, kijkgat, { uT: wind });
    s.vertexShader = 'uniform float uT; uniform vec2 uMid; uniform float uLod; uniform vec4 uLaag; uniform vec3 uNaar; uniform vec2 uWk; varying float vD, vVl;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      vec2 wp = vec2(instanceMatrix[3][0], instanceMatrix[3][2]); float ws = (sin(uT*1.3 + wp.x*.13 + wp.y*.11) + .5*sin(uT*2.7 + wp.x*.5)) * uWk.x, hy = max(0., position.y); vVl = uWk.y * smoothstep(.35, .97, .5 + .5 * sin(dot(wp, vec2(.8, .6)) * .075 - uT * .95 + sin(dot(wp, vec2(-.6, .8)) * .05) * 2.2));
      ${o.rand ? `float rd = smoothstep(${o.rand.toFixed(1)}, ${(o.rand * .72).toFixed(1)}, distance(wp, uMid))${o.binnen ? ` * smoothstep(${(o.binnen * .6).toFixed(1)}, ${o.binnen.toFixed(1)}, distance(wp, uMid))` : ''}; transformed.y *= rd; if (rd < .01) transformed *= 0.;` : ''}
      ${o.rand ? 'if (uLaag.w > 0.) { vec2 lv = wp - uLaag.xy; float la = dot(lv, uNaar.xy), lz = abs(dot(lv, vec2(-uNaar.y, uNaar.x))), lb = uLaag.z * (1. + max(0., la) * .02); transformed.y *= 1. - uLaag.w * smoothstep(lb * 2.4, lb, lz) * smoothstep(-uLaag.z * 1.6, -uLaag.z * .4, la) * smoothstep(uNaar.z * 1.3, uNaar.z * .8, la); }' : ''}
      transformed.x += ws * ${sway.toFixed(5)} * hy${o.kw ? ' * hy' : ''}; transformed.z += ws * ${(sway * .6).toFixed(5)} * hy${o.kw ? ' * hy' : ''};
      ${o.tril ? 'transformed += vec3(sin(uT*4.1 + position.x*3. + position.y*2. + wp.x), sin(uT*3.3 + position.z*3. + wp.y), cos(uT*3.7 + position.y*3.)) * .022 * uv2w;' : ''}
      { vec3 vr = vec3(.8, 0., .6); vec3 i0 = instanceMatrix[0].xyz, i2 = instanceMatrix[2].xyz; vec2 vl = vec2(dot(i0, vr), dot(i2, vr)) / dot(i0, i0) * vVl * hy * length(i0)${o.rand ? ' * .42' : ` * ${(sway * 5).toFixed(5)}${o.kw ? ' * hy' : ''}`}; transformed.xz += vl; ${o.rand ? 'transformed.y *= 1. - vVl * .12;' : ''} }
      vD = distance(wp, uMid) - uLod;
      #endif`).replace('void main() {', (o.tril ? 'attribute float uv2w;\n' : '') + 'void main() { vD = -99.; vVl = 0.;');
    s.fragmentShader = RUIS + 'uniform vec3 uZon, uZonK; varying float vD, vVl;\n' + s.fragmentShader.replace('#include <map_fragment>', (o.laag ? '' : GAT) + (o.zacht ? '{ float vt = fract(vMapUv.y * 2.); if (vt < .3 && ign(gl_FragCoord.xy + 5.) > vt / .3 + .12) discard; }\n' : '') + (o.lod ? 'if (smoothstep(1.5, -1.5, vD) < ign(gl_FragCoord.xy)) discard;\n' : '') + (blad ? DEKKING + (o.tril ? '\n { vec3 fn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); if (abs(dot(fn, normalize(vViewPosition))) < .14 + .26 * ign(gl_FragCoord.xy + 7.)) discard; }' : '') : '#include <map_fragment>')); if (o.tril) s.fragmentShader = '#define KORREL .12\n' + s.fragmentShader;
    if (blad) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', ENKEL).replace('#include <lights_fragment_end>', (o.zacht ? DOORSCHIJN.replace(/uZonK/, 'uZonK * .4') : DOORSCHIJN));
    if (o.hout) s.fragmentShader = RELIEF + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n gH = dot(texture2D(map, vMapUv).rgb, vec3(.33)) * .05;').replace('#include <normal_fragment_maps>', RELIEF_N);
    if (o.bloesem) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '\n if (vColor.b > 3.) diffuseColor.rgb = vec3(1., .86, .89) * (.3 + dot(diffuseColor.rgb, vec3(.5, .9, .5)) * 1.5) * vColor.r;\n else diffuseColor.rgb *= vColor.rgb;\n');
    if (o.rand) s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n diffuseColor.rgb *= 1. + .32 * vVl;'); if (o.bloei) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '\n#ifdef USE_COLOR\n diffuseColor.rgb *= mix(vec3(.9), vColor, smoothstep(.3, .5, min(diffuseColor.r, diffuseColor.b)));\n#endif\n#ifdef USE_INSTANCING_COLOR\n#ifndef USE_COLOR\n diffuseColor.rgb *= mix(vec3(.9), vColor, smoothstep(.3, .5, min(diffuseColor.r, diffuseColor.b)));\n#endif\n#endif\n'); // alleen de bloem krijgt de kleur
  }; m.customProgramCacheKey = () => 'g' + sway + JSON.stringify(o); return m;
}
const kaal = { uKaal: { value: 0 } }; // winter: kale kronen in de verte blijven doorzichtig
function plaatjes(rt) { // verre bomen
  const m = new THREE.MeshLambertMaterial({ map: rt.texture, alphaTest: .42 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, licht, lod, kijkgat, kaal);
    s.vertexShader = 'attribute vec4 aP, aC; attribute vec3 aK; uniform vec2 uMid; uniform float uLod; varying float vD; varying vec3 vR, vK; varying vec2 vQ;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vQ = uv * 2. - 1.; vMapUv = (aC.xy + vec2(aC.w < 0. ? 1. - uv.x : uv.x, uv.y) * vec2(.992) + .004) / vec2(4., 5.); vK = aK;')
      .replace('#include <begin_vertex>', 'vec2 rv = normalize(cameraPosition.xz - aP.xz + 1e-4); vec3 rr = vec3(rv.y, 0., -rv.x); float e = aC.z * aP.w; vec3 transformed = aP.xyz + rr * (uv.x * 2. - 1.) * e + vec3(0., uv.y * 2. * e - .03 * e, 0.); vR = normalize((viewMatrix * vec4(rr, 0.)).xyz); vD = distance(aP.xz, uMid) - uLod;');
    s.fragmentShader = RUIS + 'uniform float uKaal; uniform vec3 uZon, uZonK; varying float vD; varying vec3 vR, vK; varying vec2 vQ;\n' + s.fragmentShader.replace('#include <map_fragment>', GAT + 'if (smoothstep(-1.5, 1.5, vD) <= ign(gl_FragCoord.xy)) discard;\n' + DEKKING.replace('* (1. + l * KORREL)', '* (1. + l * KORREL * (1. - uKaal))') + '\n if (uKaal > .5) { if (sampledDiffuseColor.a * 1.3 < .14 + .5 * ign(gl_FragCoord.xy + 11.)) discard; diffuseColor.a = 1.; }' + '\n diffuseColor.rgb *= vK.b > 4. ? vec3(1., .86, .89) * (.3 + dot(sampledDiffuseColor.rgb, vec3(.5, .9, .5)) * 1.5) : sampledDiffuseColor.rgb * vK * 1.15;')
      .replace('#include <normal_fragment_begin>', 'vec3 bu = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz), bf = cross(vR, bu); vec3 normal = normalize(vR * vQ.x * .9 + bu * (vQ.y * .8 + .2) + bf * sqrt(max(.05, 1. - dot(vQ, vQ) * .6))); vec3 nonPerturbedNormal = normal;').replace('#include <lights_fragment_end>', DOORSCHIJN);
  }; return m;
}
// ───── bomen maken ─────
class Vlecht { // verzamelt vierhoeken en buizen
  constructor() { this.kh = 1; this.p = []; this.n = []; this.u = []; this.c = []; this.w = []; this.i = []; }
  buis(P, r, k, v0 = 0, vs = .5) { // P: punten, r: stralen
    let o = this.p.length / 3, v = v0; const T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(); P.forEach((q, j) => { T.copy(P[Math.min(P.length - 1, j + 1)]).sub(P[Math.max(0, j - 1)]).normalize(); A.set(1, 0, .01).cross(T); if (A.lengthSq() < .05) A.set(0, 0, 1).cross(T); A.normalize(); B.copy(T).cross(A); if (j) v += q.distanceTo(P[j - 1]) * vs;
      for (let a = 0; a <= k; a++) { const h = a / k * 6.2832, c = Math.cos(h), s = Math.sin(h), nx = A.x * c + B.x * s, ny = A.y * c + B.y * s, nz = A.z * c + B.z * s; this.p.push(q.x + nx * r[j], q.y + ny * r[j], q.z + nz * r[j]); this.n.push(nx, ny, nz); this.u.push(a / k * Math.max(1, Math.round(r[0] * 5)), v); const l = cl(.75 + q.y * .05, .6, 1) * this.kh; this.c.push(l, l, l); this.w.push(0); if (j && a) { const e = o + j * (k + 1) + a; this.i.push(e - k - 2, e - 1, e - k - 1, e - k - 1, e - 1, e); } } });
  }
  kaart(q, op, zij, m, cel, K, ao, tint = [1, 1, 1]) { // takkaart: steel op q, groeit langs op
    const o = this.p.length / 3, [cx, cy] = cel, e = .004; for (const [a, b] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]]) { const x = q.x + zij.x * a * m + op.x * b * m, y = q.y + zij.y * a * m + op.y * b * m, z = q.z + zij.z * a * m + op.z * b * m; this.p.push(x, y, z); let nx = x / K.r, ny = (y - K.cy) / K.ch + .3, nz = z / K.r, l = Math.hypot(nx, ny, nz) || 1; this.n.push(nx / l, ny / l, nz / l); this.u.push((cx + e + (tint[3] ? .5 - a : a + .5) * (1 - 2 * e)) / 3, 1 - (cy + 1 - e - b * (1 - 2 * e)) / 2); const d = cl(Math.hypot(x / K.r, (y - K.cy) / K.ch, z / K.r)), g = ao * mix(.42, 1.1, d * d) * mix(.78, 1.08, cl((y - K.cy) / K.ch * .5 + .5)); this.c.push(g * tint[0], g * tint[1], g * tint[2]); this.w.push(b); } this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  klaar() { const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.u, 2); f('color', this.c, 3); f('uv2w', this.w, 1); g.setIndex(this.i); return g; }
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function haag(l = 1.25, h = 1.15, b = .6, zaad = 1) { // stuk geschoren heg: korte takjes die naar buiten steken
  let s = zaad * 7919 + 17; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, L = new Vlecht(), K = { r: .75, cy: h * .45, ch: h * .75 };
  for (let i = 0; i < 64; i++) { const v = i % 8, zij = v < 3 ? -1 : v < 6 ? 1 : 0, x = (R() - .5) * l, y = zij ? R() * h * .92 : h * .86, z = zij ? zij * b * .3 : (R() - .5) * b * .8, op = V((R() - .5) * .9, zij ? .55 + R() * .5 : 1, zij * (.5 + R() * .3)).normalize(), o = L.p.length / 3; const zijw = V(R() - .5, (R() - .5) * .3, R() - .5).cross(op).normalize(); L.kaart(V(x, y, z).addScaledVector(op, -.14), op, zijw, .42 + R() * .12, [0, 0], K, 1, [1 + (R() - .5) * .15, 1, 1, R() < .5]); for (let q = 0; q < 4; q++) { const lz = zij * .9, ly = zij ? .5 : 1, n = Math.hypot(lz, ly); L.n[(o + q) * 3] = (R() - .5) * .3; L.n[(o + q) * 3 + 1] = ly / n; L.n[(o + q) * 3 + 2] = lz / n; const g = mix(.5, 1.05, cl(L.p[(o + q) * 3 + 1] / h)); for (let c = 0; c < 3; c++) L.c[(o + q) * 3 + c] = g; } }
  return L.klaar();
}
export const KROON = { // straal, midden, halve hoogte, stamstraal; cel in de bladplaat
  loof: { r: 3.3, cy: 7, ch: 3, sr: .27, cel: [0, 0], n: 84, k: 3, m: 1.6, schors: 'oak', van: 3.6, op: .35 }, berk: { r: 1.9, cy: 6.4, ch: 3.2, sr: .12, cel: [1, 0], n: 54, k: 3, m: 1.12, schors: 'birch', van: 3.1, op: -.25 },
  den: { r: 2.4, cy: 9.2, ch: 2, sr: .2, cel: [1, 1], n: 38, k: 3, m: 1.25, schors: 'pine', van: 6.6, op: .5 }, wilg: { r: 1.7, cy: 3.3, ch: 1.5, sr: .3, cel: [2, 0], n: 34, k: 2, m: 1.25, schors: 'willow', van: 2, op: .7 },
  struik: { r: 1.15, cy: .75, ch: .8, sr: 0, cel: [0, 1], n: 24, k: 3, m: 1.05, schors: 'oak', van: .05, op: .8 },
  beuk: { r: 4.1, cy: 9.2, ch: 4.6, sr: .33, cel: [0, 0], n: 104, k: 3, m: 1.8, schors: 'birch', van: 3.4, op: .15, kl: [.94, 1.02, .82] }, populier: { r: 1.45, cy: 9.6, ch: 6.6, sr: .21, cel: [1, 0], n: 84, k: 3, m: 1.12, schors: 'oak', van: 3, op: 1.1, kl: [.98, 1, .92] },
  spar: { r: 2.35, cy: 6.4, ch: 5.9, sr: .19, cel: [1, 1], n: 84, k: 3, m: 1.15, schors: 'pine', van: 1.2, op: -.12, kl: [.74, .86, .84] }, appel: { r: 2, cy: 3.5, ch: 1.45, sr: .16, cel: [0, 0], n: 40, k: 3, m: 1, schors: 'oak', van: 1.7, op: .3, kl: [1.02, 1.02, .9] },
  duin: { r: 1.15, cy: .75, ch: .8, sr: 0, cel: [2, 1], n: 16, k: 2, m: 1.0, schors: 'oak', van: .05, op: .9 } };
function maakBoom(t, zaad) {
  let s = zaad * 7919 + 17; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, K = KROON[t], H = new Vlecht(), L = new Vlecht(), zit = [], laag = !K.sr, top = K.cy + K.ch * .55; if (t === 'beuk') H.kh = .5;
  const kr = (y) => V(Math.sin(y * .7 + zaad) * .16 * cl((y - 5) / 3) * K.r / 3, y, Math.cos(y * .9 + zaad * 2) * .16 * cl((y - 5) / 3) * K.r / 3); // stam: onder recht, boven licht slingerend
  if (!laag) { const P = [], r = [], n = t === 'wilg' ? 3 : 7, e = t === 'wilg' ? 2.25 : top; for (let i = 0; i <= n; i++) { const y = e * i / n; P.push(kr(y).add(V(0, i ? 0 : -.35, 0))); r.push(t === 'wilg' ? K.sr * [1.12, .95, .98, 1.12][i] : K.sr * (i ? mix(1.02, .22, (i / n) ** 1.4) : 1.5)); } H.buis(P, r, t === 'loof' || t === 'wilg' ? 9 : 7); if (t === 'wilg') { const kn = V(0, 2.2, 0); H.buis([kn, V(0, 2.5, 0), V(0, 2.62, 0)], [K.sr * 1.15, K.sr * .85, .02], 8); } }
  const tak = (a, b, r0, r1, k = 4, hang = .3) => { const m = a.clone().lerp(b, .5).add(V((R() - .5) * .3, hang * a.distanceTo(b) * .25, (R() - .5) * .3)); H.buis([a, m, b], [r0, (r0 + r1) / 2, r1], k); };
  const G = 5 + (zaad % 2), hoofd = []; if (!laag && t !== 'wilg' && t !== 'spar') for (let g = 0; g < G + 2; g++) { const h = g * 2.4 + zaad, f = g / (G + 1), y0 = mix(K.van, top - .8, f), rr = K.r * mix(.5, .28, f), e = V(Math.cos(h) * rr, y0 + mix(1.5, 1.1, f) * K.ch / 3, Math.sin(h) * rr); tak(kr(y0), e, K.sr * mix(.55, .3, f), K.sr * .2, 5); hoofd.push(e); }
  for (let i = 0; i < K.n; i++) {
    const v = 1 - 2 * (i + .5) / K.n, h = i * 2.399 + zaad, q = Math.sqrt(1 - v * v), d = mix(.5, .98, Math.sqrt(R())) * (t === 'loof' || t === 'berk' || t === 'struik' ? 1 + .17 * Math.sin(h * 3 + zaad * 1.7 + v * 2.2) + .11 * Math.sin(v * 7 + zaad) : 1); if (laag && v < -.35) continue; const uit = V(Math.cos(h) * q, v, Math.sin(h) * q), e = V(uit.x * K.r * d, K.cy + v * K.ch * d, uit.z * K.r * d); if (t === 'den') e.y = K.cy + Math.round(v * 2.4) / 2.4 * K.ch * d; if (t === 'spar') { const vv = 1 - 2 * Math.sqrt(1 - (i + .5) / K.n), rr = K.r * (.5 - vv * .5) ** .85 * mix(.55, 1, Math.sqrt(R())) + .08; e.set(Math.cos(h) * rr, K.cy + vv * K.ch, Math.sin(h) * rr); uit.y = -.05; }
    if (!laag) { const b = hoofd.length ? hoofd.reduce((a, c) => c.distanceTo(e) + (c.y > e.y + .4 ? 1.5 : 0) < a.distanceTo(e) + (a.y > e.y + .4 ? 1.5 : 0) ? c : a) : t === 'spar' ? V(0, Math.min(top, e.y + .35), 0) : V(uit.x * .25, 2.4, uit.z * .25); tak(b, e, K.sr * (t === 'wilg' ? .1 : .18), .015, 3); }
    for (let k = 0; k < K.k; k++) { const op = uit.clone().add(V((R() - .5) * 1.1, K.op + (R() - .5) * .5, (R() - .5) * 1.1)).normalize(); if (t === 'den') { op.y *= .45; op.normalize(); } const x = V(R() - .5, R() - .5, R() - .5).cross(op).normalize(), m = K.m * mix(.8, 1.2, R()); L.kaart(e.clone().addScaledVector(op, -m * .38), op, x, m, K.cel, K, mix(.86, 1.12, R()), [(K.kl?.[0] ?? 1) + (R() - .5) * .22, (K.kl?.[1] ?? 1) + (R() - .5) * .08, (K.kl?.[2] ?? 1) + (R() - .5) * .2, R() < .5]); }
  }
  // kale uitstekende takjes: hier zitten de vogels
  for (let i = 0; i < 10; i++) { const h = i * 2.399 + 1 + zaad * .7, v = laag ? mix(.72, 1, R()) : mix(-.15, .82, i / 9), q = Math.sqrt(Math.max(.02, 1 - v * v)), f = laag ? 1.12 : 1.1, e = V(Math.cos(h) * q * K.r * f, K.cy + v * K.ch * f + (laag ? .12 : 0), Math.sin(h) * q * K.r * f), a = e.clone().sub(V(0, K.cy, 0)).multiplyScalar(.45).add(V(0, K.cy - (laag ? .3 : 0), 0)); H.buis([a, a.clone().lerp(e, .6).add(V(0, .08, 0)), e, e.clone().add(V(Math.cos(h) * .16, .1, Math.sin(h) * .16))], [.035, .022, .014, .005], 4); zit.push(e.clone().lerp(a, .06).add(V(0, .015, 0))); }
  return { hout: H.klaar(), loof: L.klaar(), zit };
}
const MODEL = [['loof', 1], ['loof', 2], ['loof', 3], ['berk', 1], ['berk', 2], ['den', 1], ['den', 2], ['wilg', 1], ['wilg', 2], ['struik', 1], ['struik', 2], ['duin', 1], ['beuk', 1], ['beuk', 2], ['populier', 1], ['populier', 2], ['spar', 1], ['spar', 2], ['appel', 1], ['appel', 2]], RIJ = 5, CEL = MODEL.map((_, i) => [i % 4, i / 4 | 0]);
export class Bomen {
  constructor(ren, groep, laag) { // laag: telefoon
    this.ren = ren; this.g = groep; this.laag = laag; lod.uLod.value = laag ? 52 : 85; this.straal = lod.uLod.value + 18; this.sleutel = null; this.mLoof = groen(plaat('loofZ', { los: 1 }), .0011, { vertexColors: true }, { lod: 1, kw: 1, tril: 1, bloesem: 1 }); const st = {};
    this.modellen = MODEL.map(([t, z], i) => { const b = maakBoom(t, z), K = KROON[t], e = Math.max(K.r * 1.42, (K.cy + K.ch * 1.35) / 2), mh = st[K.schors] ??= groen(plaat('schors_' + K.schors), .0011, { vertexColors: true, alphaTest: 0, side: THREE.FrontSide }, { lod: 1, kw: 1, hout: 1 }), cap = 420, mk = (g, m) => { const q = new THREE.InstancedMesh(g, m, cap); q.frustumCulled = false; q.count = 0; q.castShadow = q.receiveShadow = true; q.setColorAt(0, new THREE.Color(1, 1, 1)); groep.add(q); return q; }; return { ...b, t, e, mh, a: mk(b.hout, mh), b: mk(b.loof, this.mLoof), cel: CEL[i] }; });
    const c = laag ? 432 : 640; this.rt = new THREE.WebGLRenderTarget(c * 4, c * RIJ, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 2 }); this.mVer = plaatjes(this.rt);
  }
  kies(t, h) { const L = t === 'loof' ? [0, 1, 2] : t === 'berk' ? [3, 4] : t === 'den' ? [5, 6] : t === 'wilg' ? [7, 8] : t === 'duin' ? [11] : t === 'struik' ? [9, 10] : t === 'beuk' ? [12, 13] : t === 'populier' ? [14, 15] : t === 'spar' ? [16, 17] : [18, 19]; return L[h * L.length | 0]; }
  ver(lijst, h, meld) { // verre plaatjes per vak van 400 m
    const per = new Map(); for (const b of lijst) { const k = Math.floor(b.x / 400) + ',' + Math.floor(b.z / 400); (per.get(k) ?? per.set(k, []).get(k)).push(b); }
    const v = new THREE.PlaneGeometry(1, 1); for (const L of per.values()) { const g = new THREE.InstancedBufferGeometry(), P = new Float32Array(L.length * 4), Q = new Float32Array(L.length * 4), T = new Float32Array(L.length * 3), bx = new THREE.Box3(); g.index = v.index; for (const a of ['position', 'normal', 'uv']) g.setAttribute(a, v.attributes[a]); L.forEach((b, i) => { const m = this.modellen[b.m]; P.set([b.x, b.y, b.z, b.s], i * 4); Q.set([m.cel[0], RIJ - 1 - m.cel[1], m.e, h(b.x, b.z) < .5 ? -1 : 1], i * 4); T.set(this.tint(b), i * 3); bx.expandByPoint(V(b.x, b.y, b.z)); bx.expandByPoint(V(b.x, b.y + m.e * 2 * b.s, b.z)); }); g.setAttribute('aP', new THREE.InstancedBufferAttribute(P, 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(Q, 4)); g.setAttribute('aK', new THREE.InstancedBufferAttribute(T, 3)); g.instanceCount = L.length; g.boundingSphere = bx.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 6; const q = new THREE.Mesh(g, this.mVer); q.userData.L = L; (this.verL ??= []).push(q); this.g.add(q); meld(q); }
  }
  tint(b) { // bloesem in de boomgaard, en in de herfst kleurt elke boom op zijn eigen moment
    const k = b.k, v = (Math.abs(Math.sin(b.x * 12.99 + b.z * 78.2)) * 43758.5) % 1; if (this.S === 'L' && b.t === 'appel') return [1, 1, 12]; if (this.S === 'H' && b.t === 'struik') return [k[0] * .62, k[1] * 1.5, k[2] * .9]; if (this.S !== 'H' || ['den', 'spar', 'duin'].includes(b.t)) return k; const T = b.t === 'beuk' ? [[1.12, .78, .5], [1.05, .62, .4], [.95, 1, .7]] : b.t === 'populier' || b.t === 'berk' ? [[1.2, 1.12, .5], [1.05, 1, .6]] : [[1, 1, 1], [1.15, .82, .6], [.86, 1.06, .8], [1.12, 1, .62]], q = T[v * T.length | 0]; return [k[0] * q[0], k[1] * q[1], k[2] * q[2]];
  }
  async seizoen(S) { const t = plaat('loof' + S, { los: 1 }); this.S = S; if (!t.klaar) await t.belofte; if (this.S !== S) return; kaal.uKaal.value = S === 'W' ? 1 : 0; this.mLoof.map = t; this.bak(t); for (const q of this.verL ?? []) { const a = q.geometry.attributes.aK; q.userData.L.forEach((b, i) => a.set(this.tint(b), i * 3)); a.needsUpdate = true; } this.sleutel = null; }
  bak(t) { // foto's van de boommodellen voor in de verte
    const r = this.ren, sc = new THREE.Scene(), oud = { rt: r.getRenderTarget(), k: r.getClearColor(new THREE.Color()), a: r.getClearAlpha(), auto: r.autoClear, s: r.shadowMap.enabled }, wissel = map => { const m = new THREE.MeshBasicMaterial({ map, vertexColors: true, side: THREE.DoubleSide, alphaTest: .4, toneMapped: false }); m.onBeforeCompile = s => { s.fragmentShader = '#define KORREL .12\n' + s.fragmentShader.replace('#include <map_fragment>', DEKKING).replace('#include <colorspace_fragment>', 'gl_FragColor = vec4(sqrt(gl_FragColor.rgb), 1.);'); }; return m; }, mb = wissel(t), mh = {}; const cm = new THREE.OrthographicCamera(-1, 1, 1, -1, -20, 20); const kl = gemiddeld(t, 0, 0, 3, 2);
    r.shadowMap.enabled = false; this.rt.texture.generateMipmaps = false; this.rt.viewport.set(0, 0, this.rt.width, this.rt.height); this.rt.scissorTest = false; r.setRenderTarget(this.rt); r.setClearColor(new THREE.Color(Math.sqrt(kl.r), Math.sqrt(kl.g), Math.sqrt(kl.b)), 0); r.autoClear = false; r.state.buffers.color.setClear(Math.sqrt(kl.r) * .8, Math.sqrt(kl.g) * .8, Math.sqrt(kl.b) * .8, 0, false); r.clear(); // niet via setClearColor: die maakt de achtergrond bij alfa 0 zwart
    this.modellen.forEach((m, i) => { const c = this.rt.width / 4, a = new THREE.Mesh(m.hout, mh[m.mh.map.uuid] ??= wissel(m.mh.map)), b = new THREE.Mesh(m.loof, mb); sc.clear(); sc.add(a, b); cm.left = -m.e; cm.right = m.e; cm.bottom = -.03 * m.e; cm.top = 1.97 * m.e; cm.updateProjectionMatrix(); this.rt.viewport.set(m.cel[0] * c, (RIJ - 1 - m.cel[1]) * c, c, c); this.rt.scissor.copy(this.rt.viewport); this.rt.scissorTest = true; if (i === this.modellen.length - 1) this.rt.texture.generateMipmaps = true; r.setRenderTarget(this.rt); r.render(sc, cm); });
    r.setRenderTarget(oud.rt); r.setClearColor(oud.k, oud.a); r.autoClear = oud.auto; r.shadowMap.enabled = oud.s; mb.dispose(); Object.values(mh).forEach(m => m.dispose());
  }
  bij(x, z, zoek) { // zet de 3D-bomen rond het punt waar je kijkt
    lod.uMid.value.set(x, z); const k = Math.round(x / 6) + ',' + Math.round(z / 6); if (k === this.sleutel) return; this.sleutel = k; const n = this.modellen.map(() => 0), d = this.d ??= new THREE.Object3D(), c = this.c ??= new THREE.Color();
    for (const b of zoek(x, z, this.straal)) { const m = this.modellen[b.m], i = n[b.m]; if (i >= 420) continue; n[b.m]++; d.position.set(b.x, b.y, b.z); d.rotation.set(0, b.h, 0); d.scale.setScalar(b.s); d.updateMatrix(); m.a.setMatrixAt(i, d.matrix); m.b.setMatrixAt(i, d.matrix); c.setRGB(...this.tint(b)); m.b.setColorAt(i, c); }
    this.modellen.forEach((m, i) => { for (const q of [m.a, m.b]) { q.count = n[i]; q.visible = n[i] > 0; q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; } });
  }
  zitplek(b, kant, rnd) { const L = this.modellen[b.m].zit, c = Math.cos(b.h), s = Math.sin(b.h); let best = null, bd = 1e9; for (const p of L) { const x = p.x * c + p.z * s, z = -p.x * s + p.z * c; let d = Math.atan2(z, x) - kant; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) + rnd() * 1.2; if (d < bd) { bd = d; best = V(b.x + x * b.s, b.y + p.y * b.s, b.z + z * b.s); } } return best; }
}
// ───── halmen: gras, riet, helm, graan ─────
const HALM = { gras: [0, 0], riet: [1, 0], helm: [0, 1], graan: [1, 1] };
export function halm(k, w, h, n, buig = 0) { // gekruiste kaarten uit de halmenplaat
  const p = [], nn = [], u = [], ix = [], [cx, cy] = HALM[k], e = .004; for (let i = 0; i < n; i++) { const a = i / n * Math.PI + .3, c = Math.cos(a), s = Math.sin(a), o = p.length / 3, b = buig * (i % 2 ? 1 : -1); for (const [q, t] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]]) { p.push(c * w * q - s * b * t, h * t, s * w * q + c * b * t); nn.push(0, 1, 0); u.push((cx + e + (q + .5) * (1 - 2 * e)) / 2, 1 - (cy + 1 - e - t * (1 - 2 * e)) / 2); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g;
}
export function halmKleur(m, k, doel, f = 1, macht = .8) { const g = gemiddeld(plaat('halmen'), ...HALM[k], 2, 2); const v = (a, b) => Math.min((k === 'gras' && macht <= 1) || k === 'helm' ? 2.1 : 3, (a / b) ** macht) * f; m.color.setRGB(v(doel.r, g.r), v(doel.g, g.g), v(doel.b, g.b)); }
// ───── grond ─────
export function grondMat() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.defines = { WITM: 'gWM' }; m.onBeforeCompile = s => { Object.assign(s.uniforms, licht, { uGetij }); GROND.forEach((n, i) => s.uniforms['tG' + i] = { value: plaat(n, { ruw: 1 }) }); s.uniforms.tG4 = { value: plaat('klinkers') };
    s.vertexShader = 'attribute vec4 aG; varying vec4 vG; varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vG = aG; vP = position;');
    s.fragmentShader = 'uniform sampler2D tG0, tG1, tG2, tG3, tG4; varying vec4 vG; varying vec3 vP; float gWM = 1.;\n' + ZEE + NATS + RELIEF + s.fragmentShader.replace('#include <opaque_fragment>', NATGLANS).replace('#include <normal_fragment_maps>', RELIEF_N).replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 p = vP.xz; vec3 gr = texture2D(tG0, p / 2.3).rgb, bl = texture2D(tG1, p / 2.1).rgb, za = texture2D(tG2, p / 3.1).rgb, aa = texture2D(tG3, p / 2.7).rgb;
      gr = mix(gr, texture2D(tG0, p.yx / 7.9 + .37).rgb, .4); aa = mix(aa, texture2D(tG3, p.yx / 9.7).rgb, .4); za = mix(za, texture2D(tG2, p.yx / 11.3).rgb, .35);
      float pv = clamp(vG.w - 1., 0., 1.); vec4 w = clamp(vG, 0., 1.); vec4 hh = vec4(gr.g, bl.g, za.g, aa.g) * .55 + w; float mh = max(max(hh.x, hh.y), max(hh.z, hh.w)) - .22; w = max(hh - mh, 0.) * step(.01, w); w /= max(1e-3, w.x + w.y + w.z + w.w);
      vec3 d = gr * w.x + bl * w.y + za * w.z + aa * w.w; vec3 kl = texture2D(tG4, p.yx / 1.7).rgb; gH = mix(gr.g * w.x * .022 + bl.g * w.y * .035 + za.g * w.z * .05 + aa.g * w.w * .045, kl.g * .03, pv); float gv = texture2D(tG3, p / 83.).g + texture2D(tG0, p.yx / 47.).g; 
      diffuseColor.rgb *= mix(pow(d * 2., vec3(1.35)), kl * 2.4, pv) * (.62 + .38 * gv); gWM = clamp(.72 + gv * .4, 0., 1.); gPlas = max(pv, (1. - w.x) * .5) * smoothstep(1.06, .86, gv) * uNat; diffuseColor.rgb *= mix(1., .66 - .16 * gPlas, uNat); { float zd = zeeDeel(p), wd = zd * (1. - w.x) * smoothstep(.62, .3, vP.y), nz = wd * mix(1., smoothstep(.75, .02, vP.y - uGetij), .45), pl = wd * smoothstep(1.02, .84, texture2D(tG3, p / 17.).g + texture2D(tG0, p.yx / 23.).g); diffuseColor.rgb *= 1. - .34 * nz; wNat = max(nz * .55, pl); gPlas = max(gPlas, pl); gH *= 1. - pl; } gH *= (1. - gPlas) * (1. - .9 * fract(fogFar)); }`);
  }; return m;
}
// ───── bouwmateriaal: patroon op ware grootte, los van hoe een blok is uitgerekt ─────
const DIEP = { baksteen: '.035', pannen: '.09', planken: '.02', asfalt: '.02', rots: '.08' };
export function steenMat(naam, maat, opt = {}) {
  const m = new THREE.MeshLambertMaterial({ map: plaat(naam), ...opt });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      { mat4 mw = modelMatrix;
#ifdef USE_INSTANCING
 mw = mw * instanceMatrix;
#endif
 vec3 sc = vec3(length(mw[0].xyz), length(mw[1].xyz), length(mw[2].xyz)), q = position * sc + mw[3].xyz * .37, a = abs(normal); vMapUv = (a.x > .5 ? q.zy : a.y > .72 ? (sc.x > sc.z ? q.xz : q.zx) : a.y > .1 ? vec2(q.z, length(q.xy)) : q.xy) / ${maat.toFixed(3)}; }`); Object.assign(s.uniforms, licht); s.fragmentShader = NATS + RELIEF + s.fragmentShader.replace('#include <opaque_fragment>', NATGLANS).replace('#include <map_fragment>', `#include <map_fragment>\n \n#ifndef GEENWIT\n diffuseColor.rgb *= 1. - .3 * uNat;\n#endif\n gH = dot(texture2D(map, vMapUv).rgb, vec3(.33)) * ${DIEP[naam] ?? '.02'};`).replace('#include <normal_fragment_maps>', RELIEF_N); };
  m.customProgramCacheKey = () => 'st' + maat + naam; return m;
}
// Stadsgevel: echte bakstenen, ramen en deuren die een stukje terugliggen, en glas waar de lucht in spiegelt. masker: r = opening, g = glas, b = brandt er 's avonds licht
export function gevelStad(kleur, masker) {
  const m = new THREE.MeshLambertMaterial({ map: kleur, vertexColors: true, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, licht, { tM: { value: masker }, tB: { value: plaat('baksteen') } }); s.vertexShader = 'varying vec2 vG; varying vec3 vWn;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vG = uv; vWn = normal;');
    s.fragmentShader = 'uniform sampler2D tM, tB; uniform vec3 uZon, uZonK, uLh, uLt; varying vec2 vG; varying vec3 vWn; float gGlas = 0., gLicht = 0.;\n' + RELIEF + s.fragmentShader.replace('#include <map_fragment>', `{
      const vec2 S = vec2(11.6, 6.); vec2 q = vG * vec2(.25, 1.), dx = dFdx(q), dy = dFdy(q); vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), nv = normalize(cross(px, py)), V = normalize(vViewPosition); if (dot(nv, V) < 0.) nv = -nv;
      vec2 mx = dx * S, my = dy * S; float det = mx.x * my.y - mx.y * my.x; vec3 tu = (px * my.y - py * mx.y) / det, tv = (py * mx.x - px * my.x) / det; float vn = max(.18, dot(V, nv)); vec2 weg = -vec2(dot(V, tu), dot(V, tv)) / vn;
      vec4 M0 = textureGrad(tM, q, dx, dy); vec3 steen = texture2D(tB, vG * vec2(2.9, 6.) / 1.7).rgb; vec3 muur = steen * vColor * 1.5; float vuil = .86 + .14 * smoothstep(0., .22, vG.y); muur *= vuil;
      vec4 K4 = textureGrad(map, q, dx, dy); vec3 K = K4.rgb / max(K4.a, .02), zv = normalize((viewMatrix * vec4(uZon, 0.)).xyz); float ver = smoothstep(60., 30., vViewPosition.z);
      if (M0.r > .5) { vec2 q2 = q + weg * .13 * ver / S; vec4 M1 = textureGrad(tM, q2, dx, dy); if (M1.r < .5) { diffuseColor.rgb = muur * .62; } else { K = textureGrad(map, q2, dx, dy).rgb; float zn = dot(zv, nv); float sch = zn > .05 ? textureGrad(tM, q2 + vec2(dot(zv, tu), dot(zv, tv)) / max(zn, .2) * .13 * ver / S, dx, dy).r : 1.; gGlas = M1.g; gLicht = M1.b; diffuseColor.rgb = K * mix(.5, 1., smoothstep(.3, .7, sch)); } }
      else { float w = 1. - K4.a; diffuseColor.rgb = mix(K * vec3(.92), muur, w); gH = w * dot(steen, vec3(.33)) * .03; } }`).replace('#include <color_fragment>', '')
      .replace('#include <normal_fragment_maps>', RELIEF_N).replace('#include <emissivemap_fragment>', '{ float h = fract(sin(dot(floor(vec2(vG.x, vG.y * 2.)), vec2(12.99, 78.2)) + floor(vColor.r * 20. + .5) * 9.1) * 43758.5); float wk = floor(mod(vG.x, 4.) + .01), win = step(vG.y, .5) * step(1.5, wk) * step(wk, 2.5); totalEmissiveRadiance *= gLicht * mix(step(.38, h) * vec3(.62, .56, .46) * (.55 + diffuseColor.rgb), vec3(.16) + diffuseColor.rgb * 2.6, win) * mix(vec3(1., .72, .36), vec3(1., .86, .62), h) * .95; }')
      .replace('#include <opaque_fragment>', `if (gGlas > .4) { vec3 V = normalize(vViewPosition), R = (vec4(reflect(-V, normalize(normal)), 0.) * viewMatrix).xyz; float f = .16 + .74 * pow(1. - max(0., dot(V, normalize(normal))), 3.); vec3 l = mix(uLh, uLt, smoothstep(.0, .75, R.y)); l = R.y < .08 ? mix(l * .38, l, smoothstep(-.02, .08, R.y)) : l; float z = pow(max(0., dot(R, uZon)), 900.); outgoingLight = mix(outgoingLight, l, f) + uZonK * z * 1.4; }
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'gevelstad'; return m;
}
export function wegMat(w) { // 1.5 fietspad, 2.9 landweg met rode stroken, 3.4 klinkerstraat
  const m = new THREE.MeshLambertMaterial({ map: plaat(w > 3 ? 'klinkers' : 'asfalt'), polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, side: THREE.DoubleSide, alphaTest: .5 }), fz = w < 2, st = w > 3;
  m.defines = { WITM: 'gWM' }; m.onBeforeCompile = s => { Object.assign(s.uniforms, licht); s.uniforms.tRuis = { value: plaat('g_aarde', { ruw: 1 }) };
    s.vertexShader = 'varying vec3 vP; varying vec2 vB;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vP = position; vB = uv;');
    s.fragmentShader = 'uniform sampler2D tRuis; varying vec3 vP; varying vec2 vB; float gWM = 1.;\n#define RELIEF_K 22.\n' + NATS + RELIEF + s.fragmentShader.replace('#include <opaque_fragment>', NATGLANS).replace('#include <normal_fragment_maps>', RELIEF_N).replace('#include <map_fragment>', `{ float x = (vB.x - .5) * ${(2 * w).toFixed(2)}, r = texture2D(tRuis, vP.xz / 5.3).g + texture2D(tRuis, vP.zx / 17.).g - 1., rand = ${w.toFixed(2)} - abs(x); if (rand < .1 + r * .55) discard;
      vec3 a = texture2D(map, ${st ? 'vP.xz / 1.7' : 'vP.xz / 1.1'}).rgb; gH = a.g * ${st ? '.03' : '.014'}; vec3 as = vec3(.30, .305, .31), rood = vec3(.40, .215, .17); float slijt = clamp(.75 + r * 2.4, 0., 1.), stip = step(fract(vB.y * .5), .3);
      ${st ? 'vec3 k = a * vec3(.85, .72, .66); float g = step(rand, .42); k = mix(k, vec3(.44, .43, .41) * (.8 + a.g * .6) * (1. - .5 * step(rand, .46) * step(.40, rand)), g);' : `vec3 k = ${fz ? 'rood' : 'mix(rood, as, step(.95, rand))'} * a * 3.1; ${fz ? 'float l = step(abs(x), .05) * stip;' : 'float l = step(abs(rand - 1.0), .06) * step(fract(vB.y * .5), .5);'} k = mix(k, vec3(.78, .77, .73), l * slijt * .9);`}
      k *= .95 + (texture2D(tRuis, vP.zx / 23.7 + .3).g - .5) * .25 + (texture2D(tRuis, vP.xz / 3.1).g - .5) * .2; k = mix(k, vec3(.17, .15, .09), smoothstep(.34, .05, rand - r * .5) * .55); float pl = texture2D(tRuis, vP.xz / 9.1 + .2).g * .6 + texture2D(tRuis, vP.zx / 31.).g * .5; gPlas = smoothstep(.53, .42, pl + .0) * uNat; gPlas = max(gPlas, .25 * uNat); gWM = clamp(mix(.95, .12, smoothstep(.42, .12, abs(abs(x) - ${(w * .42).toFixed(2)}))) + r * .5, 0., 1.); gWM = min(1., gWM + .12); gH *= (1. - gPlas) * (1. - .9 * fract(fogFar)); diffuseColor.rgb = k * mix(1., .55, uNat); }`);
  }; m.customProgramCacheKey = () => 'weg' + w; return m;
}
