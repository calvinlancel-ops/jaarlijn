// Waar een zwemmende vogel het water raakt. Drie dingen horen bij elkaar en rekenen met dezelfde rimpel:
// 1 het water zelf: kringen, boeggolf en kielzog als echte helling in de waterspiegel, zodat lucht en spiegelbeeld erin meebewegen (vogelgolf, gebruikt in water.js)
// 2 het verenkleed: onderaan een smalle natte band met een glimlijntje, en een rafelige rand die met de rimpel op en neer gaat (WL_F, gebruikt in birdmodel.js). Na het duiken liggen er druppels op de rug
// 3 de vogel zelf: hij ligt op de golf in plaats van er recht doorheen (drijf)
// Dit bestand kent het spel niet: game.js geeft de vogels door en vertelt met koppel() waar het water staat.
import * as THREE from '../vendor/three.module.min.js';
import { LAPTOP } from './stand.js';
const N = 6, K = 5, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, vier = n => ({ value: Array.from({ length: n }, () => new THREE.Vector4()) });
// uVa: plek (x, z) en koers · uVb: halve lengte en breedte op de waterlijn, vaart, onrust · uVc: midden van de romp, reikwijdte, sterkte, eigen toeval · uVd: koers van het kielzog, dat komt trager om
export const WU = { uVa: vier(N), uVb: vier(N), uVc: vier(N), uVd: vier(N), uVn: { value: 0 }, uKr: vier(K), uKn: { value: 0 } };
export const VU = { uWl: { value: new THREE.Vector2() }, uWh: { value: new THREE.Color(.5, .6, .7) }, uWd: { value: new THREE.Color(.03, .05, .05) } }; // voor de veren: tijd en golfslag, kleur van de lucht boven het water, kleur van het water
export const waterkleur = (hor, diep) => { VU.uWh.value.copy(hor); VU.uWd.value.copy(diep); };
{ const C = THREE.ShaderChunk; C.skinning_vertex = C.skinning_vertex.replace('bindMatrix * vec4( transformed, 1.0 )', 'vec4( ( bindMatrix * vec4( transformed, 1.0 ) ).xyz, 1.0 )'); C.skinnormal_vertex = C.skinnormal_vertex.replace('skinMatrix * bindMatrix', 'skinMatrix * mat4( vec4( bindMatrix[ 0 ].xyz, 0. ), vec4( bindMatrix[ 1 ].xyz, 0. ), vec4( bindMatrix[ 2 ].xyz, 0. ), vec4( bindMatrix[ 3 ].xyz, 1. ) )'); } // de onderste rij van bindMatrix draagt gegevens en telt nergens mee, ook niet in de schaduw
const RIMPEL = `float wrim(vec2 p, float t){ return .45 * sin(p.x * 31. + p.y * 17. - t * 7.1) + .33 * sin(p.x * -23. + p.y * 47. - t * 9.3 + 1.7) + .22 * sin(p.x * 83. + p.y * -61. + t * 13.) ; }\n`;
// geeft de extra helling (xy), hoe dicht bij het lijf (z: daar ligt het spiegelbeeld strak tegen de vogel aan) en het donker in de hoek tussen lijf en water (w)
export const WATER_P = `uniform vec4 uVa[${N}], uVb[${N}], uVc[${N}], uVd[${N}], uKr[${K}]; uniform int uVn, uKn;\n` + RIMPEL + `
vec4 vogelgolf(vec2 p, float t, float px){ vec4 r = vec4(0.);
 for (int i = 0; i < ${N}; i++) { if (i >= uVn) break; vec2 d = p - uVa[i].xy; float R = uVc[i].y, dd = dot(d, d); if (dd > R * R) continue; float af = sqrt(dd) / R, uit = uVc[i].z * (1. - af * af) * (1. - af * af);
  vec2 h = uVa[i].zw, q = vec2(dot(d, h) - uVc[i].x, dot(d, vec2(-h.y, h.x))), ab = uVb[i].xy, e = q / ab; float l = max(length(e), .001), g = max(length(e / ab), .001), sd = l * (l - 1.) / g; /* afstand tot de romp */
  vec2 ne = e / ab / g, nw = h * ne.x + vec2(-h.y, h.x) * ne.y; float b = ab.y, k = 6.283 / (.05 + .34 * b), w = sqrt(9.8 * k + 7.3e-5 * k * k * k), s0 = max(sd, 0.), hk = atan(e.y, e.x), v = uVb[i].z, wi = .62 + .38 * sin(hk * 3. + uVc[i].w + t * .7) * sin(hk * 2. - t * .43 + uVc[i].w * 2.);
  float klein = smoothstep(2.2, .7, px * k); r.xy += nw * (uit * uVb[i].w * wi * exp(-s0 / (b * 2.4)) * sin(k * sd - w * t) * klein); /* kringetjes van het peddelen */
  float men = .0025 + .02 * b, mz = min(1., men * 2. / max(px, 1e-4)); r.xy += nw * (.5 * mz * uVc[i].z * exp(-s0 / men) * (.75 + .5 * wrim(p * 1.7, t))); /* het water kruipt tegen de veren op */
  r.z = max(r.z, uVc[i].z * smoothstep(b * 6.5, 0., sd)); r.w = max(r.w, uVc[i].z * (.3 * exp(-s0 / (b * .12)) + .2 * exp(-s0 / (b * .6))));
  if (v > .04) { vec2 z = uVd[i].xy, u = vec2(dot(d, z), dot(d, vec2(-z.y, z.x))); float xa = ab.x * .82 + uVc[i].x - u.x, zij = abs(u.y), ky = sign(u.y); if (xa > 0.) { float kv = min(9.8 / (v * v), 150.), arm = zij - b * .55 - xa * .34, br = b * .32 + xa * .075, dof = exp(-xa / (ab.x * (4. + 14. * min(1., v)))) * min(1., xa / (b * .8)), st = min(1., v * 1.7) * uit;
    float K = kv * 1.5, f1 = (-xa * .816 + zij * .577) * K + .6 * wrim(p * .4, t * .3); vec2 rg = z * .816 + vec2(-z.y, z.x) * .577 * ky; r.xy += rg * (.44 * st * dof * exp(-arm * arm / (br * br)) * cos(f1) * smoothstep(2.2, .7, px * K)); /* de armen van het kielzog */
    float bn = smoothstep(0., -br * 1.5, arm); r.xy += z * (.16 * st * dof * bn * sin(-xa * kv) * smoothstep(2.2, .7, px * kv)) + vec2(-z.y, z.x) * (.08 * st * dof * bn * wrim(p * 1.3 + z * t * .2, t)); } /* daartussen dwarse golfjes en gewoel van de poten */
   float bg = max(0., ne.x); r.xy += nw * (.42 * min(1., v * 1.4) * uVc[i].z * bg * bg * exp(-pow(sd / (b * .3) - .35, 2.) * 3.)); } } /* boeggolfje voor de borst */
 for (int i = 0; i < ${K}; i++) { if (i >= uKn) break; vec2 d = p - uKr[i].xy; float a = uKr[i].z, R = .3 + a * .62, dd = dot(d, d); if (dd > (R + .5) * (R + .5) * 1.7) continue; float l = sqrt(dd) + 1e-4, br = .07 + .16 * a, o = (l - R * .8) / br; r.xy += d / l * (uKr[i].w * exp(-o * o) * exp(-a * .75) / (1. + R * .8) * sin(l * 46. - a * 23.) * smoothstep(2.2, .7, px * 46.)); }
 return r; }\n`;
// ───── veren ─────
// Per vogel reizen drie getallen mee in de lege onderste rij van bindMatrix: hoogte van het water, maat van de natte band (0 = zwemt niet) en hoe nat de rug is. birdmodel.js houdt die rij buiten de botten
export const WL_V = 'vWl = vec3(bindMatrix[0][3], bindMatrix[1][3], bindMatrix[2][3]);', WL_P = 'uniform vec2 uWl; uniform vec3 uWh, uWd; varying vec3 vWl;\n' + RIMPEL;
export const WL_F = `if (vWl.y > 0.) { vec3 wp = cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz; float hy = (wp.y - vWl.x) / vWl.y; if (hy < 3.) { float px_ = fwidth(wp.y) / vWl.y, rm = wrim(wp.xz * (.022 / vWl.y), uWl.x) * (.16 + uWl.y), y = hy - .22 - rm, wk = smoothstep(.42, .74, min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)));
  float nat_ = 1. - smoothstep(.35, 1.5, y + (str - .45) * .9), lucht_ = max(0., inverseTransformDirection(normal, viewMatrix).y * .5 + .5); outgoingLight *= mix(1., mix(.46, .62, wk), nat_); outgoingLight = mix(outgoingLight, outgoingLight * (vec3(.72) + uWh * .3), nat_ * wk);
  float lb_ = max(.16, px_ * .6), gz_ = exp(-pow((y - .3) / lb_, 2.)) * min(1., .32 / max(px_, .05)); outgoingLight += uWh * (.05 + .16 * str) * gz_ * (.35 + .65 * lucht_) * (1. - .5 * wk);
  outgoingLight = mix(outgoingLight, outgoingLight * .3 + uWd * .5 + uWh * .04, 1. - smoothstep(-lb_ * .6, lb_ * .6, y)); } }\n`;
// ───── vogels volgen ─────
let H = null; export const koppel = o => { H = o; };
// waar de romp door het water steekt: elke rand van de huid die de waterlijn kruist
const lijn = k => k.wl ??= (() => { const g = k.dob, p = g?.attributes.position, ix = g?.index?.array, h = k.water; let x0 = 9, x1 = -9, z = 0; if (p?.array?.length && ix?.length) for (let i = 0; i < ix.length; i += 3) for (let e = 0; e < 3; e++) { const a = ix[i + e], b = ix[i + (e + 1) % 3], ya = p.getY(a) - h, yb = p.getY(b) - h; if (ya > 0 === yb > 0) continue; const f = ya / (ya - yb), x = p.getX(a) + (p.getX(b) - p.getX(a)) * f, q = Math.abs(p.getZ(a) + (p.getZ(b) - p.getZ(a)) * f); if (x < x0) x0 = x; if (x > x1) x1 = x; if (q > z) z = q; } if (x1 - x0 < .1 || z < .02) { x0 = -k.ar.L * .5; x1 = k.ar.L * .42; z = k.ar.D * k.ar.B * .45; } return { m: (x0 + x1) / 2, a: (x1 - x0) / 2, b: z }; })();
/** de vogel op de golf: hoogte en helling. vlak water met een eigen peil (sloot, beek, ven) golft niet */
export function drijf(v) { if (!H) return; const p = v.pos, m = v.m, w = H.peil(p.x, p.z); let g = 0; if (Math.abs(w - H.zeepeil(p.x, p.z)) < .02) { g = H.golfH(p.x, p.z); if (v.afst < 90) { const d = .12 + v.sp.cm * .004, c = Math.cos(v.kop), s = Math.sin(v.kop), l = (H.golfH(p.x + c * d, p.z - s * d) - H.golfH(p.x - c * d, p.z + s * d)) / (2 * d), q = (H.golfH(p.x + s * d, p.z + c * d) - H.golfH(p.x - s * d, p.z - c * d)) / (2 * d); m.rotation.z += cl(l, -.3, .3) * .8; m.rotation.x -= cl(q, -.3, .3) * .8; } } m.position.y += g; v.wy = w + g; }
const ZWEM = [], R_ = [];
/** een plons: kring die uitloopt. s: hoe hard */
export function plons(x, z, s = .3) { if (!LAPTOP) return; const o = R_.length < K ? {} : R_.reduce((a, b) => a.t / a.s > b.t / b.s ? a : b); if (!o.s) R_.push(o); o.x = x; o.z = z; o.t = 0; o.s = s; }
const merk = (m, y, h, nat) => { m.wlH = h; m.wlN = nat; m.lijf.traverse(o => { if (o.isSkinnedMesh) { const e = o.bindMatrix.elements; e[3] = y; e[7] = h; e[11] = nat; } }); };
export function stap(L, dt, t, golf, warmte) {
  VU.uWl.value.set(t % 600, .1 + golf * .35); ZWEM.length = 0; for (const o of R_) o.t += dt; for (let i = R_.length; i--;) if (R_[i].t > 5) R_.splice(i, 1);
  for (const v of L) { const m = v.m; if (v.klaar || !m) continue; const zwemt = v.st === 'zit' && m.h === 'water' && m.mDob?.visible && v.wy !== undefined, was = v.wd; v.wd = v.duik > .5 && v.duik < 5 || !!v.oz; if (was && !v.wd) { v.nat = 1; plons(v.pos.x, v.pos.z, .4); } else if (!was && v.wd) plons(v.pos.x, v.pos.z, .5); if (v.nat > 0) v.nat = Math.max(0, v.nat - dt * (v.schudT > 0 ? .5 : .055)); if (v.bad > 0) v.nat = Math.min(1, (v.nat ?? 0) + dt * .5);
    if (!zwemt || v.afst > 70) { if (m.wlH) merk(m, 0, 0, 0); else if (v.nat > 0 || m.wlN) merk(m, 0, 0, v.nat ?? 0); v.wx = undefined; continue; }
    const p = v.pos, l = lijn(m.kit), S = m.kit.schaal, dx = v.wx === undefined ? 0 : p.x - v.wx, dz = v.wx === undefined ? 0 : p.z - v.wz, d1 = Math.max(dt, .004), vr = Math.min(2.2, Math.hypot(dx, dz) / d1); if (v.wx === undefined) { v.wv = 0; v.wh = v.kop; v.wo = v.lz ? .5 : 1; } v.wx = p.x; v.wz = p.z; if (dt > 0) { v.wv += (vr - v.wv) * Math.min(1, dt * 2.5); v.wh += Math.atan2(Math.sin(v.kop - v.wh), Math.cos(v.kop - v.wh)) * Math.min(1, dt * 1.4); }
    const druk = v.poets > 0 || v.pikt > 0 || v.gr0 > 0 || v.open > .1 || v.schudT > 0 ? 1 : 0; v.wo += (.16 + .5 * Math.min(1, v.wv * 1.3) + .6 * druk + (v.bad > 0 ? 1.2 : 0) - v.wo) * Math.min(1, dt * 1.6); m.kit.wb = l.b * S; merk(m, v.wy, m.visible ? .007 + l.b * S * .13 : 0, v.nat ?? 0); if (LAPTOP && !v.wd && !warmte) ZWEM.push(v); if (m.kring && LAPTOP) m.kring.visible = false; }
  if (!LAPTOP) return; ZWEM.sort((a, b) => a.afst - b.afst); const n = Math.min(N, ZWEM.length); WU.uVn.value = warmte ? 0 : n;
  for (let i = 0; i < n; i++) { const v = ZWEM[i], k = v.m.kit, l = lijn(k), S = k.schaal, s = v.gr0 > 0 ? .8 : 1, a = l.a * S * s, b = l.b * S; v.wk = (v.wk ?? 0) + (1 - (v.wk ?? 0)) * Math.min(1, dt * 4); WU.uVa.value[i].set(v.pos.x, v.pos.z, Math.cos(v.kop), -Math.sin(v.kop)); WU.uVb.value[i].set(a, b, v.wv, .05 + .085 * v.wo); WU.uVc.value[i].set(l.m * S, .25 + a * (4 + 15 * Math.min(1, v.wv * 1.3)), v.wk * cl(1.35 - v.afst / 60), v.f ?? i); WU.uVd.value[i].set(Math.cos(v.wh), -Math.sin(v.wh), 0, 0); } for (let i = n; i < ZWEM.length; i++) if (ZWEM[i].m.kring) ZWEM[i].m.kring.visible = !warmte;
  WU.uKn.value = R_.length; R_.forEach((o, i) => WU.uKr.value[i].set(o.x, o.z, o.t, o.s));
}
