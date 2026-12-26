// Modder, mest en eigen tint op viervoeters, zodat geen twee dieren in een wei gelijk zijn: poten en buik vuil, vlekken op de dijen, een schaap met grauwe wol en een verfstip van de boer.
// Eén stukje shader voor de huid (dieren.js) en de haarlagen (vacht.js). Wie het is volgt uit de maat van het dier, dus het kost geen extra model of materiaal.
import * as THREE from '../vendor/three.module.min.js';
import { LIJF } from './vee.js';
import { nummerkaart, NRV, NRF } from './lam.js';
// hoe vies ze worden, en hoe hoog het dier is
const VIES = { koe: 1, schaap: .8, lam: .3, paard: .55, zwijn: 1, big: .7, hert: .5, hinde: .4, ree: .22, wolf: .3, hond: .22, collie: .3, das: .4, vos: .15, bever: .2 }, HOOG = { koe: 1.4, schaap: .7, lam: .42, paard: 1.35, zwijn: .8, big: .4, hert: 1.3, hinde: 1.2, ree: .7, wolf: .75, hond: .55, collie: .55, das: .4, vos: .42, bever: .4 };
const LEEG = new THREE.DataTexture(new Uint8Array(4), 1, 1); LEEG.needsUpdate = true;
export const vuilU = soort => ({ uVs: { value: new THREE.Vector4(LIJF[soort] ? VIES[soort] ?? 0 : 0, HOOG[soort] ?? .5, soort === 'schaap' ? 1 : soort === 'lam' ? .7 : 0, soort === 'koe' ? 1 : 0) }, uNrs: { value: soort === 'schaap' || soort === 'lam' ? nummerkaart() : LEEG } });
export const VUILV = 'varying float vSd; varying vec2 vNr; uniform vec4 uVs;\n', VUILW = '\n vSd = floor(fract(length(modelMatrix[0].xyz) * 831.7) * 31.) / 31.; vNr = vec2(0.);' + NRV;
export const VUILF = `varying float vSd; varying vec2 vNr; uniform vec4 uVs; uniform sampler2D uNrs; float zh(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float zn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(zh(i), zh(i + vec3(1, 0, 0)), f.x), mix(zh(i + vec3(0, 1, 0)), zh(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(zh(i + vec3(0, 0, 1)), zh(i + vec3(1, 0, 1)), f.x), mix(zh(i + vec3(0, 1, 1)), zh(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  vec3 dvuil(vec3 k, vec3 p, float fw) { if (uVs.x <= 0.) return k; float sd = floor(vSd * 31. + .5) / 31.; vec3 q = p / uVs.y; float s2 = fract(sd * 7.3 + .21), r1 = zn(q * vec3(8., 7., 8.) + sd * 23.), r2 = zn(q * 26. + sd * 11.), r3 = mix(.5, zn(q * 85.), clamp(1.6 - fw / uVs.y / .008, 0., 1.)), y = q.y;
    k *= mix(.9, 1.05, s2);
    if (uVs.z > .5) { float w = smoothstep(-.86, -.74, q.z) * smoothstep(.32, .44, y), d3 = clamp(1.7 - fw / .022, 0., 1.), kl = zn(p * vec3(40., 48., 40.)) * .5 + zn(p * vec3(95., 110., 95.) + 3.) * .5; k *= mix(vec3(1.), (uVs.z > .8 ? vec3(.93, .88, .78) : vec3(.98, .96, .92)) * mix(.86, 1.03, sd) * mix(1., mix(.8, 1.06, smoothstep(.22, .6, kl)), d3), w);
      ${NRF} else if (s2 > .38 && uVs.z > .8) { vec3 c = vec3(sign(sin(sd * 90.)) * .13, .96, s2 > .72 ? -.32 : .45); float r = length((q - c) * vec3(1., .8, 1.)); k = mix(k, (s2 < .55 ? vec3(.06, .12, .42) : s2 < .8 ? vec3(.5, .05, .035) : vec3(.05, .26, .07)) * (.6 + .5 * kl), .8 * smoothstep(.21, .12, r + (r2 - .5) * .09) * w); } } /* verfstip van de boer */
    float md = smoothstep(.42, .1, y + (r1 - .5) * .4 + (r2 - .5) * .2); md = max(md, smoothstep(.5, .66, r1 * .72 + r2 * .28 + .1 * sd) * smoothstep(1., .62, y) * smoothstep(.02, .3, q.z) * .85); md = max(md, smoothstep(.6, .46, y) * smoothstep(.4, .7, r1) * .4);
    md *= uVs.x * mix(.45, 1., sd) * (.55 + .8 * r3); return mix(k, mix(vec3(.15, .112, .072), vec3(.1, .085, .05), r2) * (.65 + .6 * r3), min(md, .86)); }\n`;
