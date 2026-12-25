// Onverharde paden door bos, hei, duin en akker, en wat er per maand bloeit
import * as THREE from '../vendor/three.module.min.js';
import { FIJN, fijnU } from './fijn.js';
import { plaat, weg, licht, NATS, NATGLANS, RELIEF, RELIEF_N } from './groen.js';
const D = 1.4, LUS = [ // t: 0 bos, 1 zand, 2 akkerpad met twee sporen
  { t: 0, w: .95, p: [[744, 176], [722, 205], [699, 226], [664, 252], [622, 246], [604, 205], [630, 166], [676, 150], [716, 158]] },
  { t: 0, w: .9, p: [[1130, 52], [1168, 88], [1214, 82], [1236, 40], [1212, -8], [1160, -22], [1128, 10]] },
  { t: 1, w: 1.1, p: [[908, -652], [948, -694], [1010, -712], [1066, -684], [1074, -628], [1020, -590], [956, -600], [914, -628]] },
  { t: 1, w: .9, p: [[-880, -262], [-918, -296], [-936, -344], [-914, -392], [-872, -400], [-842, -356], [-852, -300], [-872, -266]] },
  { t: 2, w: 1.5, p: [[-428, 1012], [-470, 1060], [-520, 1096], [-560, 1160], [-556, 1230]] },
  { t: 0, w: .95, p: [[1950, 1684], [1912, 1650], [1866, 1648], [1836, 1690], [1856, 1738], [1910, 1744], [1946, 1712]] },
];
const cel = new Map(), sl = (x, z) => Math.floor(x / 6) * 8192 + Math.floor(z / 6);
export const PADEN = LUS.map(({ t, w, p }) => { const L = [], c = new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(x, 0, z))), n = Math.round(c.getLength() / D); for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n), s = Math.sin(i * .37 + p[0][0]) * .5 + Math.sin(i * .11) * .8; L.push([q.x + s * .5, q.z + s * .4]); } L.t = t; L.w = w; for (const [x, z] of L) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const k = sl(x + a * 6, z + b * 6); (cel.get(k) ?? cel.set(k, []).get(k)).push([x, z, w]); } return L; });
export function padBij(x, z) { let d = 99; for (const [a, b, w] of cel.get(sl(x, z)) ?? []) d = Math.min(d, Math.hypot(a - x, b - z) - w); return d; } // afstand tot de rand; onder nul is op het pad
export const blad = weg; // 0 geen, 1 dik pak herfstblad
export function padMat(t) {
  const m = new THREE.MeshLambertMaterial({ map: plaat('g_aarde'), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide, alphaTest: .5 });
  m.defines = { WITM: 'gWM' }; m.onBeforeCompile = s => { Object.assign(s.uniforms, licht, blad, fijnU); s.uniforms.tRuis = { value: plaat('g_aarde', { ruw: 1 }) }; s.uniforms.tBl = { value: plaat('g_blad', { ruw: 1 }) }; s.uniforms.tZa = { value: plaat('g_zand', { ruw: 1 }) };
    s.vertexShader = 'varying vec3 vP; varying vec2 vB, vPn;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vP = position; vB = uv; vPn = position.xz - floor(cameraPosition.xz / 53.) * 53.;');
    s.fragmentShader = 'uniform sampler2D tRuis, tBl, tZa; uniform float uBlad; varying vec3 vP; varying vec2 vB, vPn; float gWM = 1.; vec2 gFijn = vec2(0.);\n#define RELIEF_K 22.\n' + NATS + RELIEF + FIJN + s.fragmentShader.replace('#include <opaque_fragment>', NATGLANS).replace('#include <normal_fragment_maps>', RELIEF_N + (FIJN ? '\n normal = normalize(normal - (viewMatrix * vec4(gFijn.x, 0., gFijn.y, 0.)).xyz * (1. - gPlas));' : '')).replace('#include <map_fragment>', `{ vec2 p = vP.xz; float x = (vB.x - .5) * 2., l = vB.y * ${D.toFixed(1)}, r = texture2D(tRuis, p / 5.3).g + texture2D(tRuis, p.yx / 17.).g - 1., rand = 1. - abs(x); if (rand < .16 + r * .9) discard;
      vec3 a = texture2D(${t === 1 ? 'tZa' : 'tRuis'}, p / 1.9).rgb, b = texture2D(tBl, p / 1.6).rgb; vec3 k = pow(a * 2., vec3(1.3)) * ${t === 1 ? 'vec3(.62, .52, .36)' : t === 2 ? 'vec3(.30, .235, .16)' : 'vec3(.23, .17, .115)'}; gH = (a.g - .49) * .05; /* rond nul: geen richel om een plas */
      float sp = ${t === 2 ? 'smoothstep(.26, .1, abs(abs(x) - .5))' : 'smoothstep(.62, .1, abs(x + r * .5))'}; k *= 1. - .22 * sp; gH -= sp * .05; ${t === 2 ? 'float pr = step(.5, fract(l * 4.5 + abs(fract(x * 6.) - .5) * 1.4)) * sp; gH += pr * .02; k *= 1. - pr * .14; if (abs(x) < .2 + r * .4 && sp < .1) discard;' : ''}
      ${t === 0 ? 'float q = l * .42 + r * 1.6 + x * .35, n = floor(q), h = fract(sin(n * 91.7) * 43758.5), wo = smoothstep(.085, .02, abs(fract(q) - .5 - x * (h - .5) * .5)) * step(.45, h) * smoothstep(1., .5, abs(x - (h - .7) * 1.6)); k = mix(k, vec3(.27, .21, .15) * (.6 + a.g), wo * .85); gH += wo * .07;' : ''}
      float gr = smoothstep(.60, .68, texture2D(tRuis, p / .47).g + r * .12) * ${t === 0 ? '.35' : '.7'}; k = mix(k, vec3(.42, .40, .37) * (.5 + a.g), gr * .7); gH += gr * .02;
      float bl = ${t === 0 ? 'max(uBlad, .28)' : 'uBlad * .25'} * smoothstep(.45, .7, texture2D(tRuis, p / 3.7).g * .6 + abs(x) * .35 + uBlad * .3); k = mix(k, pow(b * 2., vec3(1.3)) * vec3(.42, .27, .13), bl); k = mix(k, vec3(.12, .10, .06), smoothstep(.5, .1, rand - r) * .35);
${FIJN ? `      { vec3 fj = fijnH(vPn, ${t === 1 ? 'vec4(1., 0., 0., 0.)' : 'vec4(.5, .2, 0., .3)'}, vec2(1.), .003); gFijn = fj.xy * (1. - .9 * WITSN); k *= max(.3, 1. + fj.z * 1.2); gH *= 1. - .4 * fijnW(vPn); }\n` : ''}      float pl = texture2D(tRuis, p / 7.1 + .2).g * .6 + texture2D(tRuis, p.yx / 23.).g * .5; float PL = max(uNat, uPl); gPlas = smoothstep(.55, .44, pl - sp * .05 + (1. - PL) * .06) * smoothstep(0., .25, PL); k *= 1. - .35 * gPlas * (1. - uNat); gWM = clamp(.8 - sp * .5 + r * .5, 0., 1.); gH *= (1. - gPlas) * (1. - .9 * WITSN); diffuseColor.rgb = k * mix(1., .55, uNat); }`); }; m.customProgramCacheKey = () => 'pad' + t; return m;
}
export function bouwPaden(W, grond, dicht) { const mats = []; for (const L of PADEN) { let d = [], S = []; for (const p of L) if (!dicht(p[0], p[1])) d.push(p); else { if (d.length > 2) S.push(d); d = []; } if (d.length > 2) S.push(d); if (!S.length) continue; const m = W.strook(S.map(pts => ({ pts, w: L.w, y: (x, z) => grond(x, z) + .055 })), mats[L.t] ??= padMat(L.t)); m.receiveShadow = true; m.geometry.computeBoundingSphere(); W.ver(m, 500 + m.geometry.boundingSphere.radius); } }
// ───── bloeikalender ─────
export const tulpT = (m, q) => m === 4 || m === 5 && q > .88, paars = m => m === 8 || m === 9;
