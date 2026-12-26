// Wilde planten van duin, hei, veen en nat grasland, blad voor blad getekend: duinroosje, kruipwilg, zandzegge, dophei, pitrus, veldzuring, pijpenstrootje en kraaihei.
// Eén plaat van vier bij twee vakken, elke plant een paar gekruiste kaarten. Bloemen en herfstkleur volgen de maand.
import { plantTex } from './krimp.js';
import { groen } from './groen.js';
import { R, kl, schorVorm } from './schorplant.js';
const S = 512, T2 = Math.PI * 2;
const ov = (x, X, Y, a, b, r, k) => { x.fillStyle = k; x.beginPath(); x.ellipse(X, Y, a, b, r, 0, 7); x.fill(); };
const lijn = (x, P, w, k) => { x.strokeStyle = k; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P[0]); for (let i = 1; i < P.length; i++) x.lineTo(...P[i]); x.stroke(); };
const buig = (X, Y, h, l, b) => q => [X + Math.sin(h) * l * q + b * q * q, Y - Math.cos(h) * l * q + Math.abs(b) * q * q * .35]; // een kromme stengel vanaf de grond
function duinroos(x) {
  for (let i = 0; i < 46; i++) { const u = (i * .618 % 1) * 2 - 1, L = .6 + i * .0095, P = buig(256 + u * 150, 510, u * .5 + R(-.35, .35), R(200, 400) * Math.sqrt(1 - u * u * .7), R(-30, 30)); lijn(x, [P(0), P(.35), P(.7), P(1)], 2.4, kl(108, 78, 58, L)); for (let k = 0; k < 14; k++) { const [X, Y] = P(k / 14); lijn(x, [[X, Y], [X + R(-5, 5), Y + R(-3, 3)]], 1, kl(140, 112, 86, L)); }
    for (let k = 0; k < 9; k++) { const [X, Y] = P(.2 + k * .09), z = k % 2 ? 1 : -1, a = z * R(.7, 1.3); for (let n = 1; n <= 4; n++) { const px = X + Math.sin(a) * n * 10, py = Y - Math.cos(a) * n * 10; for (const s of n === 4 ? [0] : [-1, 1]) { const qx = px + Math.cos(a) * s * 7, qy = py + Math.sin(a) * s * 7, w = L * R(.82, 1.18); ov(x, qx, qy, 6, 7.6, a + s, kl(74, 100, 48, w)); ov(x, qx - 1.4, qy - 1.4, 3.2, 5, a + s, kl(106, 134, 70, w)); } } } }
  for (let i = 0; i < 15; i++) { const X = R(70, 442), Y = R(120, 330) + Math.abs(X - 256) * .5, r = R(14, 19), pl = R(.5, .9); for (let k = 0; k < 5; k++) { const a = k / 5 * T2 + i; ov(x, X + Math.cos(a) * r * .55, Y + Math.sin(a) * r * .55 * pl, r * .52, r * .46, a, kl(236, 230, 212, k % 2 ? 1.04 : .96)); } for (let k = 0; k < 14; k++) { const a = k * 2.4, q = Math.sqrt(k / 14) * r * .34; ov(x, X + Math.cos(a) * q, Y + Math.sin(a) * q * pl, 1.7, 1.7, 0, kl(222, 172, 52, R(.8, 1.1))); } }
}
function kruipwilg(x) { // losse, opstaande twijgen met zilvergroen blad; onderkant kaal en houtig
  for (let i = 0; i < 40; i++) { const u = (i * .618 % 1) * 2 - 1, L = .62 + i * .0095, P = buig(256 + u * 120, 510, u * .62 + R(-.24, .24), R(270, 460) * Math.sqrt(1 - u * u * .6), R(-46, 46)); lijn(x, [P(0), P(.3), P(.65), P(1)], 3, kl(122, 96, 66, L)); for (let k = 0; k < 13; k++) { const q = .24 + k * .06, [X, Y] = P(q), z = k % 2 ? 1 : -1, a = u * .5 + z * R(.45, 1.15), w = L * R(.84, 1.14), n = R(15, 23) * (1.1 - q * .35); x.save(); x.translate(X, Y); x.rotate(a); ov(x, 0, -n, n * .4, n, 0, kl(112, 140, 82, w)); ov(x, n * .12, -n, n * .2, n * .82, 0, kl(146, 168, 118, w)); lijn(x, [[0, -1], [0, -n * 1.8]], 1.2, kl(182, 192, 150, w)); x.restore(); } }
}
function zegge(x) { // zandzegge en buntgras: stugge grijsgroene sprietjes, ijl
  for (let i = 0; i < 130; i++) { const u = R(-1, 1), P = buig(256 + u * 110, 511, u * .75 + R(-.3, .3), R(150, 420) * (1 - Math.abs(u) * .4), R(-50, 50)), L = .62 + i * .0032, dor = R() < .3; lijn(x, [P(0), P(.3), P(.6)], R(2, 3.4), dor ? kl(190, 172, 122, L) : kl(134, 152, 108, L)); lijn(x, [P(.6), P(.82), P(1)], 1.4, dor ? kl(206, 188, 138, L) : kl(152, 168, 122, L)); }
  for (let i = 0; i < 12; i++) { const P = buig(R(170, 340), 505, R(-.3, .3), R(260, 430), R(-24, 24)); lijn(x, [P(0), P(.5), P(1)], 1.8, kl(158, 148, 104, 1)); for (let k = 0; k < 16; k++) { const [X, Y] = P(.82 + k * .012); ov(x, X + R(-5, 5), Y + R(-3, 3), 2.4, 4.6, R(-.5, .5), kl(150, 116, 72, R(.8, 1.15))); } }
}
function dophei(x) {
  for (let i = 0; i < 70; i++) { const u = (i * .618 % 1) * 2 - 1, L = .6 + i * .0056, P = buig(256 + u * 160, 511, u * .4 + R(-.25, .25), R(210, 400) * Math.sqrt(1 - u * u * .6), R(-26, 26)); lijn(x, [P(0), P(.3), P(.65), P(1)], 2, kl(126, 104, 78, L)); for (let k = 0; k < 26; k++) { const [X, Y] = P(.1 + k * .031); for (const z of [-1, 1]) lijn(x, [[X, Y], [X + z * R(4, 7), Y - R(3, 6)]], 1.7, kl(112, 130, 96, L * R(.85, 1.15))); }
    if (i % 3) { const [X, Y] = P(1); for (let k = 0; k < 8; k++) { const a = k * 2.4, q = Math.sqrt(k) * 4.6, w = R(.86, 1.12); ov(x, X + Math.cos(a) * q, Y - 3 + Math.sin(a) * q * .7 + 3, 4.2, 6, Math.cos(a) * .4, kl(214, 140, 168, w)); ov(x, X + Math.cos(a) * q - 1, Y - 5 + Math.sin(a) * q * .7 + 3, 1.7, 3, 0, kl(240, 190, 208, w)); } } }
}
function pitrus(x) { // stijve donkergroene pol, elke stengel eindigt in een priem met het bloempluimpje er net onder
  for (let i = 0; i < 150; i++) { const u = R(-1, 1), h = u * .42 + R(-.1, .1), l = R(300, 490) * (1 - Math.abs(u) * .22), P = buig(256 + u * 62, 512, h, l, u * 24), L = .6 + i * .003, dor = R() < .1; lijn(x, [P(0), P(.35), P(.7)], 3.6, dor ? kl(176, 158, 104, L) : kl(76, 112, 54, L)); lijn(x, [P(.7), P(.88)], 2.7, dor ? kl(190, 170, 116, L) : kl(90, 126, 62, L)); lijn(x, [P(.88), P(1)], 1.5, kl(150, 146, 86, L)); const [X, Y] = P(.4); lijn(x, [P(.05), [X - .8, Y], P(.7)], 1, kl(116, 150, 82, L));
    if (i % 4 === 0) { const [a, b] = P(.8), z = u > 0 ? 1 : -1; for (let k = 0; k < 16; k++) ov(x, a + z * R(1, 15), b + R(-11, 9), 2, 2.8, R(0, 3), kl(142, 108, 66, L * R(.8, 1.2))); } }
}
function zuring(x) { // rode pluimen boven een paar pijlvormige bladen
  for (let i = 0; i < 16; i++) { const u = R(-1, 1); x.save(); x.translate(256 + u * 60, 508); x.rotate(u * 1.1); const l = R(80, 170), w = R(9, 15), L = R(.8, 1.1); x.fillStyle = kl(92, 128, 56, L); x.beginPath(); x.moveTo(0, 0); x.lineTo(-2, -l * .4); x.lineTo(-w, -l * .36); x.quadraticCurveTo(-w * .9, -l * .8, 0, -l); x.quadraticCurveTo(w * .9, -l * .8, w, -l * .36); x.lineTo(2, -l * .4); x.fill(); lijn(x, [[0, 0], [0, -l * .95]], 1.4, kl(150, 176, 104, L)); x.restore(); }
  for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5 + R(-.12, .12), P = buig(256 + u * 110, 508, u * .34, R(340, 490) - Math.abs(u) * 60, R(-20, 20)), L = R(.82, 1.12); lijn(x, [P(0), P(.4), P(.75), P(1)], 2.4, kl(140, 96, 64, L)); for (let k = 0; k < 14; k++) { const q = .52 + k * .034, [X, Y] = P(q), z = k % 2 ? 1 : -1, l = (1.06 - q) * 80 + 7; for (let n = 0; n < 6; n++) { const t = n / 6, w = L * R(.75, 1.15); ov(x, X + z * l * t * .3 + R(-3, 3), Y - l * t * .8 + R(-3, 3), 2.2, 2.9, R(0, 3), n % 3 ? kl(158, 88, 62, w) : kl(140, 122, 68, w)); } } }
}
function pijpen(x) { // pijpenstrootje: hoge pol, overhangend blad en kale bloeistengels met een dunne paarsbruine pluim
  for (let i = 0; i < 210; i++) { const u = R(-1, 1), h = u * .8 + R(-.22, .22), l = R(230, 400) * (1 - Math.abs(u) * .2), P = buig(256 + u * 58, 512, h, l, u * 70), L = .58 + i * .0024, dor = R() < .14; const k = dor ? kl(202, 178, 116, L) : kl(134, 156, 84, L); lijn(x, [P(0), P(.25), P(.5)], R(2.4, 3.6), k); lijn(x, [P(.5), P(.75)], 2, k); lijn(x, [P(.75), P(1)], 1.1, k); }
  for (let i = 0; i < 26; i++) { const u = R(-1, 1), P = buig(256 + u * 46, 505, u * .32, R(390, 500), u * 26), L = R(.85, 1.1); lijn(x, [P(0), P(.5), P(1)], 1.8, kl(190, 164, 104, L)); for (let k = 0; k < 20; k++) { const [X, Y] = P(.76 + k * .0125); ov(x, X + R(-3.4, 3.4), Y, 1.6, 4, R(-.3, .3), kl(122, 92, 96, L * R(.85, 1.2))); } }
}
function kraaihei(x) { // laag donkergroen matje met naaldblaadjes
  for (let i = 0; i < 120; i++) { const u = R(-1, 1), L = .56 + i * .0042, P = buig(256 + u * 190, 511, u * .9 + R(-.5, .5), R(130, 330) * Math.sqrt(1 - u * u * .6), R(-30, 30)); lijn(x, [P(0), P(.5), P(1)], 2, kl(116, 84, 60, L)); for (let k = 0; k < 24; k++) { const [X, Y] = P(.08 + k * .038); for (const z of [-1, 1]) lijn(x, [[X, Y], [X + z * R(5, 8), Y - R(2, 6)]], 2.3, kl(74, 98, 52, L * R(.85, 1.25))); } if (i % 6 === 0) { const [X, Y] = P(.7); ov(x, X, Y, 4.4, 4.4, 0, kl(34, 30, 40, 1)); ov(x, X - 1.3, Y - 1.4, 1.2, 1.2, 0, kl(150, 150, 170, 1)); } }
}
const L8 = [duinroos, kruipwilg, zegge, dophei, pitrus, zuring, pijpen, kraaihei];
export const teken = x => L8.forEach((f, i) => { x.save(); x.beginPath(); x.rect(i % 4 * S + 3, (i >> 2) * S + 2, S - 6, S - 2); x.clip(); x.translate(i % 4 * S + S * .07, (i >> 2) * S); x.scale(.86, 1); f(x); x.restore(); });
// [naam, vak, breedte, hoogte]
const V = [['vr', 0, .9, .36], ['vk', 1, .85, .5], ['vz', 2, .62, .32], ['vd', 3, .85, .32], ['vp', 4, .85, .82], ['vu', 5, .46, .6], ['vm', 6, 1.2, .92], ['va', 7, 1.3, .26]];
/** vormen voor de ring dichtbij en verder weg: [naam, dichtbij, ver] */
export const vormen = () => V.map(([n, v, b, h]) => [n, schorVorm(v % 4, b, h, 3, v >> 2, 2), schorVorm(v % 4, b, h, 2, v >> 2, 2)]);
const uDroog = { value: 0 }, uVb = { value: [0, 0, 0, 0] }, uVs = { value: [0, 0, 0] };
/** bloei: duinroosje, dophei, zuring, pijpenstrootje; kleur: pijpenstrootje goud, kruipwilg kaal, winters */
export function maand(m) { uVb.value = [m >= 5 && m <= 7 ? 1 : 0, m >= 6 && m <= 9 ? 1 : m === 10 ? .4 : 0, m >= 5 && m <= 7 ? 1 : 0, m >= 7 || m <= 3 ? 1 : 0]; uVs.value = [{ 8: .1, 9: .5, 10: 1, 11: 1, 12: 1, 1: 1, 2: 1, 3: 1, 4: .7, 5: .15 }[m] ?? 0, m >= 11 || m <= 3 ? 1 : 0, m === 12 || m <= 2 ? 1 : 0]; }
let t = null; export function mat(o) { t ??= plantTex(4 * S, 2 * S, teken, 4); const m = groen(t, .05, {}, { ...o, zacht: .3 }); m.color.setRGB(.82, .82, .78); const oud = m.onBeforeCompile, k = m.customProgramCacheKey();
  m.onBeforeCompile = s => { oud(s); Object.assign(s.uniforms, { uVb, uVs, uDroog }); /* taaie planten: ze verdorren niet mee met het gras */ s.fragmentShader = 'uniform float uVb[4], uVs[3];\n' + s.fragmentShader.replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
    { float vk = floor(vMapUv.x * 4.) + (vMapUv.y < .5 ? 4. : 0.), lu = dot(diffuseColor.rgb, vec3(.3, .6, .1)); vec3 sc = sampledDiffuseColor.rgb;
      if (vk < .5) { float w = smoothstep(.62, .8, sc.b / max(.004, sc.g)) * step(.3, sc.g); if (w > .5 && uVb[0] < .5) discard; }
      else if (vk < 1.5) { float w = smoothstep(1., .86, sc.r / max(.004, sc.g)); if (w > .4 && uVs[1] > .5) discard; }
      else if (vk > 2.5 && vk < 3.5) { float w = smoothstep(1.3, 1.6, sc.r / max(.004, sc.g)) * smoothstep(.9, 1.15, sc.b / max(.004, sc.g)); diffuseColor.rgb = mix(diffuseColor.rgb, lu * vec3(1.15, .94, .66), w * (1. - uVb[1])); }
      else if (vk > 4.5 && vk < 5.5) { float w = smoothstep(1.5, 2.2, sc.r / max(.004, sc.g)); if (w > .5 && uVb[2] < .5) discard; diffuseColor.rgb = mix(diffuseColor.rgb, lu * vec3(1.6, .88, .62), w * .6) * mix(1., 1.3, w); }
      else if (vk > 5.5 && vk < 6.5) { if (uVb[3] < .5 && vMapUv.y * 2. > .62 + .1 * fract(vMapUv.x * 97.)) discard; /* in het voorjaar is de oude pluim eraf en groeit het nieuwe blad */ diffuseColor.rgb = mix(diffuseColor.rgb, lu * vec3(1.62, 1.04, .5), uVs[0] * .9); } diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lu) * vec3(1.12, 1., .82), uVs[2] * .35); }`); };
  m.customProgramCacheKey = () => k + 'veld'; return m; }
export const mats = o => { const m = mat(o); return Object.fromEntries(V.map(v => [v[0], m])); };
