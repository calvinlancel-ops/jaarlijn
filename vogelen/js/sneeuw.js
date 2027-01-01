// Sneeuw als een echte laag: opgewaaide duinen en windribbels, een korrel die dichtbij fonkelt, blauwe schaduw, kale plekken waar de wind hem wegblaast, modder waar gelopen wordt,
// en een begin en een einde. De eerste vlokken blijven als poeder liggen; bij dooi blijven er vlekken over met een natte rand. Alles zit in het gedeelde licht van weer.js,
// dus elk materiaal krijgt het vanzelf. De hoeveelheid zit in de breuk van fogFar, en is het gehele deel oneven, dan dooit het.
import { LAPTOP, LICHT as ZUINIG } from './stand.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, h5 = n => { const s = Math.sin(n * 127.13 + 5 * 311.7) * 43758.5453; return s - Math.floor(s); };
const maandVan = d => ((((d - 1) >> 1) + 2) % 12 + 12) % 12 + 1, dagWit = d => { const m = maandVan(d); return m === 1 ? 1 : (m === 12 || m === 2) && h5(d) < .55 ? .8 : 0; };
// Al die sneeuwcode maakt elk tekenprogramma een derde zwaarder, ook in juli. Daarom zit ze er alleen in als het koud genoeg kan worden. Dat staat in de mist: FOG_EXP2 betekent hier 'winterkleed' (zie weer.js en lui.js)
/** kan er vandaag of morgen sneeuw of rijp liggen? */
export const koud = dag => [dag > 1 ? dag - 1 : dag, dag, dag + 1].some(d => { const m = maandVan(d); return m > 10 || m < 3; });
/** dezelfde mist, maar dan met het winterkleed aan: near, far en kleur blijven van de gewone */
export const winterMist = f => Object.defineProperties({ isFog: true, isFogExp2: true, name: 'winter', color: f.color }, { near: { get: () => f.near, set: v => { f.near = v; } }, far: { get: () => f.far, set: v => { f.far = v; } } });
/** hoeveel sneeuw er op dit uur ligt: wit 0…1, val: het valt nu omdat de winter invalt, dooi 0…1 */
export function pak(dag, uur) {
  const nu = dagWit(dag), was = dag > 1 ? dagWit(dag - 1) : nu;
  if (nu && !was) { const k = ss(4.5, 13.5, uur); return { wit: nu * k, val: ss(3.5, 5, uur) * (1 - ss(12.5, 14, uur)) * .75, dooi: 0 }; }
  if (!nu && was) { const k = 1 - ss(6.5, 19.5, uur); return { wit: was * k, val: 0, dooi: k > .003 ? ss(5.5, 7.5, uur) : 1 - ss(20, 23, uur) }; }
  return { wit: was + (nu - was) * ss(0, 7, uur), val: 0, dooi: 0 };
}
/** zet de sneeuw in de mist: de breuk van far is hoe dik, een oneven heel deel betekent dooi */
export const sneeuwTeken = (fog, w) => { if (w.wit < .005) return; const f = Math.floor(fog.far); fog.far = f - f % 2 + (w.dooi > .02 ? 1 : 0) + Math.min(.485, w.wit * .49); };
const RUW = LAPTOP ? 1 : 0;
// ── dikte: elk hoekpunt van een bovenkant gaat zo ver omhoog als er sneeuw ligt; de zijkant die meerekt wordt daar wit. Geen driehoek erbij
let T = new Int32Array(1 << 14);
/** per hoekpunt 0…255: hoeveel er op dit vlak kan blijven liggen. Een smalle regel draagt minder dan een dak; staat er iets op, dan niets */
export const dekvlak = LAPTOP ? (P, n, ix) => { const g = dekDeel(P, n, ix); let r; do r = g.next(); while (!r.done); return r.value; } : null;
/** hetzelfde in hapjes: een haven vol kranen is zo een paar honderdduizend punten */
let tabelVrij = true; export function* dekDeel(P, n, ix) {
  const N = P.length / 3, uit = new Uint8Array(N), M = ix ? ix.length : N, w = new Float32Array(N), zk = new Float32Array(N), U = new Int32Array(P.buffer, P.byteOffset, N * 3); let iets = false;
  for (let t = 0; t + 2 < M; t += 3) { if (t % 18000 === 17997) yield; const a = ix ? ix[t] : t, b = ix ? ix[t + 1] : t + 1, c = ix ? ix[t + 2] : t + 2, ny = (n[a * 3 + 1] + n[b * 3 + 1] + n[c * 3 + 1]) / 3; const A = a * 3, B = b * 3, C = c * 3; if (ny < .42) { if (ny > -.42) { const h = Math.max(P[A + 1], P[B + 1], P[C + 1]) - Math.min(P[A + 1], P[B + 1], P[C + 1]); for (const i of [a, b, c]) zk[i] = Math.max(zk[i], h); } continue; } const ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], vx = P[C] - P[A], vy = P[C + 1] - P[A + 1], vz = P[C + 2] - P[A + 2], e = Math.sqrt((uy * vz - uz * vy) ** 2 + (uz * vx - ux * vz) ** 2 + (ux * vy - uy * vx) ** 2), l = Math.sqrt(Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, (vx - ux) ** 2 + (vy - uy) ** 2 + (vz - uz) ** 2)), q = cl(e / (l || 1) / .2, .1, 1); iets = true; for (const i of [a, b, c]) if (n[i * 3 + 1] > .4) w[i] = Math.max(w[i], q * cl((n[i * 3 + 1] - .4) * 3.4)); }
  if (!iets) return uit; let laag = 1e9; for (let i = 1; i < P.length; i += 3) if (P[i] < laag) laag = P[i]; laag += .13; let S = 1 << 9; while (S < N * 1.6) S <<= 1; yield; const eigen = tabelVrij; if (eigen && T.length < S) T = new Int32Array(S); const Q = eigen ? T : new Int32Array(S); tabelVrij = false; Q.fill(0, 0, S); const m = S - 1, eerst = new Int32Array(N);
  for (let i = 0; i < N; i++) { if (i % 8000 === 7999) yield; const a = i * 3; let h = Math.imul(U[a], 73856093) ^ Math.imul(U[a + 1], 19349663) ^ Math.imul(U[a + 2], 83492791); h = (h ^ h >>> 15) & m; for (;;) { const e = Q[h] - 1; if (e < 0) { Q[h] = i + 1; eerst[i] = i; break; } const b = e * 3; if (U[a] === U[b] && U[a + 1] === U[b + 1] && U[a + 2] === U[b + 2]) { eerst[i] = e; zk[e] = Math.max(zk[e], zk[i]); if (w[e] >= 0) w[e] = Math.max(w[e], w[i]); break; } h = h + 1 & m; } if (n[a + 1] < -.6) w[eerst[i]] = -1; }
  for (let i = 0; i < N; i++) uit[i] = P[i * 3 + 1] < laag ? 0 : Math.max(0, w[eerst[i]]) * cl((zk[eerst[i]] - .014) * 60) * 255; if (eigen) { tabelVrij = true; if (T.length > 1 << 17) T = new Int32Array(1 << 14); } /* een streep verf heeft geen zijkant en komt dus niet omhoog, een tegel gelijk met de grond ook niet */ return uit;
}
const DIK = new WeakSet();
/** dit materiaal doet mee met de dikte */
export const dikker = m => { if (!LAPTOP) return; for (const a of Array.isArray(m) ? m : [m]) if (!DIK.has(a)) { DIK.add(a); const d = a.defines; if (a.transparent) { if (d?.GEENWIT === undefined && d?.WITM === undefined && (a.polygonOffset || a.map) && a.isMeshLambertMaterial) { a.defines = { ...d, SNWEG: '' }; a.needsUpdate = true; } continue; } /* een vlek op de grond verdwijnt onder de sneeuw */ if (d?.GEENWIT !== undefined || d?.SNGROND !== undefined || d?.WITM !== undefined || !(a.isMeshLambertMaterial || a.isMeshPhongMaterial && d?.WITG)) continue; a.defines = { ...d, SNDIK: '' }; a.needsUpdate = true; } };
export const PARSV = `
#if defined(USE_FOG) && defined(SNDIK) && defined(FOG_EXP2)
 uniform float fogFar; attribute float aSn; varying vec2 vSn;
#endif`;
export const VLAKV = `#if defined(USE_FOG) && defined(SNDIK) && defined(FOG_EXP2)
 { float wi = fract(fogFar); wi = wi < .5 ? wi * 2.04 : 0.; float sdk = 1.;
 #ifdef USE_INSTANCING
 sdk = smoothstep(.015, .04, length(instanceMatrix[1].xyz));
 #endif
 vec3 wq = (modelMatrix * mvPosition).xyz; float d = aSn * .125 * wi * sdk * (.8 + .3 * sin(wq.x * 1.9 + wq.z * .7) * sin(wq.z * 2.3 - wq.x * .4)); mvPosition.xyz += (vec4(0., 1., 0., 0.) * modelMatrix).xyz * d; vSn = vec2(d, step(.01, aSn)); }
#endif`;
// ── gereedschap, komt bij de mist in elk materiaal
export const PARS = `
#if !defined(GEENWIT) && defined(FOG_EXP2)
#define DOOIT (mod(floor(fogFar), 2.) > .5)
float snh(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float snn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(snh(i), snh(i + vec2(1., 0.)), f.x), mix(snh(i + vec2(0., 1.)), snh(i + 1.), f.x), f.y); }
/* waarde en helling van dezelfde ruis: zo is het reliëf glad en niet in blokjes van twee bij twee */
vec3 snd(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f), d = 6. * f * (1. - f); float a = snh(i), b = snh(i + vec2(1., 0.)), c = snh(i + vec2(0., 1.)), e = snh(i + 1.); return vec3(mix(mix(a, b, u.x), mix(c, e, u.x), u.y), d * (vec2(b - a, c - a) + (a - b - c + e) * u.yx)); }
/* hoogte (x) en helling (yz) van het sneeuwvlak: duintjes dwars op de wind, daarop ribbels die in banen lopen */
#ifdef SNDIK
varying vec2 vSn;
#endif
vec3 snVlak(vec2 p, float ver) {
  const mat2 W = mat2(.87, -.5, .5, .87); vec2 q = W * p; vec3 a = snd(q / vec2(7.4, 3.1)), b = snd(q / vec2(2.3, 1.1) + 17.); float h = a.x * .22 + b.x * .05; vec2 g = a.yz / vec2(7.4, 3.1) * .22 + b.yz / vec2(2.3, 1.1) * .05;
  float k = smoothstep(26., 9., ver); if (k > .01) { vec3 m = snd(q / vec2(3.4, 1.7) + 41.); if (m.x > .5) { /* windribbels: nergens even breed of even lang, ze lopen dood en splitsen. Gerekte ruis, geen golf */ vec2 u = q + vec2(m.y, m.z) * .05; vec3 r1 = snd(vec2(u.x * 9.3, u.y * 1.9) + 3.), r2 = snd(vec2(u.x * 15.7 + u.y * 1.3, u.y * 3.1) + 71.); float am = .011 * k * smoothstep(.5, .86, m.x); g += (r1.yz * vec2(9.3, 1.9) * (.35 + 1.1 * r1.x) + r2.yz * vec2(15.7, 3.1) * .45) * am; h += (r1.x + r2.x * .45 - .7) * am; }
    vec3 c = snd(p * 23.); g += c.yz * 23. * .0026 * smoothstep(9., 3., ver) * W; }
  return vec3(h, g * W); }
#endif`;
// ── vlak voor het licht: waar ligt sneeuw, hoe loopt het vlak, welke kleur heeft hij. WITM: wat een materiaal zelf tegenhoudt. SNGROND: grond en wegen (duinen, kale plekken); snPad: hoe erg er gelopen of gereden is
export const LAAG = `#if defined(USE_FOG) && defined(FOG_EXP2) && !defined(GEENWIT)
 #define SNEEUW_AAN
 float snK = 0., snNat = 0.; vec3 snP = vec3(0.);
 #ifdef SNGROND
 float snPad = SNGROND;
 #endif
 float snB = 1.;
 #ifdef SNBUITEN
 snP = cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz; snB = SNBUITEN;
 #endif
 { float wi = WITSN * snB; if (wi > .004) {
  vec3 up3 = inverseTransformDirection(normalize(mix(nonPerturbedNormal, normal, .6 - .25 * wi)), viewMatrix); float up = up3.y, ver = length(vViewPosition); snP = cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz;
  float k = smoothstep(.3 - .2 * wi * wi, .75 - .25 * wi * wi, up); /* een dik pak dekt ook een schuin dak */
  #ifdef WITM
  k *= WITM;
  #endif
  #ifdef SNDIK
  if (vSn.y > .002 && wi > .02 && up < .8) { vec2 gw = vec2(dFdx(vSn.y), dFdy(vSn.y)), gy = vec2(dFdx(snP.y), dFdy(snP.y)); float r = dot(gw, gy) / max(1e-10, dot(gy, gy)); if (r > .01) { float s = (1. - vSn.y) / r, L = vSn.x / vSn.y * (.82 + .36 * snn(snP.xz * 6. + snP.y)), z = smoothstep(L + .006, L - .004, s); k = max(k, z); normal = normalize(mix(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz, z * .7 * smoothstep(L, 0., s))); } }
  #endif
  if (k > .004) { vec2 p = snP.xz; float fijn = ${ZUINIG ? 'snn(p * 9.7 + snP.y * 6.) * .7 + .15, groot = snn(p / 2.9) * .7 + .15' : 'snn(p * 31.) * .3 + snn(p * 9.7 + snP.y * 6.) * .4 + snn(p * 2.1 + snP.y) * .3, groot = snn(p / 4.7) * .5 + snn(p / 1.7 + 9.) * .3 + snn(p / .55) * .2'}, rand = 1.;
   if (DOOIT) { float d = wi * 1.25 - groot + (fijn - .5) * .2; rand = smoothstep(-.02, .035, d); snNat = smoothstep(-.2, -.02, d) * smoothstep(.2, .7, up); k *= rand; }
   else k *= smoothstep(fijn * .8 - .26, fijn * .8 + .32, wi * 1.2); /* eerst alleen poeder, dan loopt het dicht */
   vec3 wit = mix(vec3(.75, .79, .85), vec3(.83, .86, .90), .5 + .5 * smoothstep(.3, .7, groot));
   #ifdef SNGROND
   snPad = smoothstep(.12, .8, snPad * (.5 + ${ZUINIG ? '.9 * groot' : '.55 * snn(p / 1.9 + 21.) + .35 * snn(p * 2.7 + 5.)'})); float kaal = smoothstep(.66, .9, snn(p / 11. + 3.) * .6 + ${ZUINIG ? 'groot' : 'snn(p / 3.1 + 5.)'} * .3 + fijn * .22) * (1. - smoothstep(.9, .995, up3.y) * .55); /* de wind veegt bulten en hellingen schoon */ k *= 1. - .82 * kaal * (1. - snPad);
   if (snPad > .01) { float vt = ${ZUINIG ? 'fijn' : 'snn(p * 3.1) * .5 + snn(p * 8.7 + 4.) * .5'}; wit = mix(wit, mix(vec3(.42, .42, .43), vec3(.68, .71, .75), smoothstep(.25, .7, vt)), snPad * .85); k *= mix(1., smoothstep(.19, .47, vt + (fijn - .5) * .3 + .3 * (1. - snPad)), snPad * .85); snNat = max(snNat, snPad * .6 * (1. - k)); }
   #endif
   if (DOOIT) wit = mix(wit * vec3(.8, .84, .88), wit * .95, smoothstep(.04, .4, wi * 1.25 - groot));
   ${RUW ? `if (up3.y > .5 && ver < 190. && k > .3) { vec3 v = snVlak(p, ver); float s = smoothstep(190., 60., ver) * smoothstep(.5, .85, up3.y) * smoothstep(.3, .8, k);
   #ifdef SNGROND
   s *= 1. - .6 * snPad; v.yz += snPad * smoothstep(20., 6., ver) * (snd(p * 3.1).yz * .055 + snd(p * 8.7 + 4.).yz * .1);
   #else
   s *= .6;
   #endif
   vec3 g = (viewMatrix * vec4(v.y, 0., v.z, 0.)).xyz * s * wi; normal = normalize(mix(normal, nonPerturbedNormal, .75 * k) - g); wit *= 1. + (v.x - .1) * .5 * s; }` : ''}
   diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .42 * snNat), wit, k); snK = k;
   #ifdef SNWEG
   diffuseColor.a *= 1. - k;
   #endif
  }
  } wi = WITRP * snB; if (wi > .004) { float up = inverseTransformDirection(normal, viewMatrix).y;
 #ifdef RIJPM
 float rk = 1.;
 #else
 float rk = mix(.12, .8, smoothstep(.1, .8, up));
 #endif
 float lr = dot(diffuseColor.rgb, vec3(.3, .6, .1)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .86, .93) * (.72 + min(.6, lr * 1.6)), wi * rk * .82); } }
#endif
`;
// ── na het licht: de schaduw is blauw, de zon warmer, en dichtbij fonkelen losse korrels. Een korrel is altijd een paar beeldpunten groot en ligt vast in de wereld, dus hij flikkert niet
export const LICHT = `
#ifdef SNEEUW_AAN
 if (snK > .01) { float af = length(vViewPosition), zl = clamp(dot(reflectedLight.directDiffuse, vec3(.33)) / max(.02, dot(diffuseColor.rgb, vec3(.33))), 0., 1.6);
  float zs = 0.;
  #if NUM_DIR_LIGHTS > 0
  zs = smoothstep(.25, 1.4, dot(directionalLights[0].color, vec3(.33)) / max(.01, dot(reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(.02)), vec3(.33)))); /* bij grijs weer is er geen blauwe schaduw */
  #endif
  reflectedLight.indirectDiffuse *= mix(vec3(1.), mix(mix(vec3(1.03, 1., .95), vec3(.74, .88, 1.08), zs), vec3(.97, .98, 1.), clamp(zl * 1.4, 0., 1.)), snK); reflectedLight.directDiffuse *= mix(vec3(1.), vec3(1.03, 1.03, .96), snK * zs);
  ${RUW ? `#if NUM_DIR_LIGHTS > 0
  if (af < 16. && zl > .02 && snK > .4) { float vt = max(length(dFdx(vViewPosition)), length(dFdy(vViewPosition))), ce = exp2(ceil(log2(max(.0022, vt * 2.6)))); vec2 q = snP.xz + snP.y * vec2(.71, .37), c = floor(q / ce), f = fract(q / ce) - .5; float r = snh(mod(c, 977.)), r2 = fract(r * 57.31), r3 = fract(r * 913.7); /* gemeten in beeldpunten: overal even klein */
   vec3 H = (vec4(normalize(directionalLights[0].direction + normalize(vViewPosition)), 0.) * viewMatrix).xyz; float gl = smoothstep(.985, .999, cos((dot(H.xz, vec2(cos(r2 * 6.283), sin(r2 * 6.283))) * 5. + r) * 6.283)) * step(.6, r3) * smoothstep(1.25, .45, length(inverse(mat2(dFdx(q), dFdy(q))) * ((f - (vec2(r2, r3) - .5) * .5) * ce))); reflectedLight.directDiffuse += directionalLights[0].color * gl * min(zl, 1.) * .8 * snK * smoothstep(16., 5., af); }
  #endif` : ''}
 }
#endif`;
