// Het gezicht van wie er tegen je praat, van dichtbij: poriën en fijne lijntjes in de huid, plooien en glans op de lippen, een iris met vezels, een natte oogrand, wimpers,
// en kleine trekjes om mond, wang en wenkbrauw. Alleen voor die ene persoon en alleen op een laptop, dus het kost verder niets.
import * as THREE from '../vendor/three.module.min.js';
import { LAPTOP } from './stand.js';
import { FIJN, fijnU } from './fijn.js';
import { LIPTEKST, uLip } from './lippen.js';
uLip.value = new THREE.Vector4();
export const U = { uPr: { value: new THREE.Vector4(1e6, 1e6, 6.5, 0) }, uMi: { value: new THREE.Vector4() }, uLip, tFn: fijnU.tFn, uFn: fijnU.uFn }, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// vPr: hoeveel detail iemand krijgt. Wie praat altijd, een ander zodra die binnen een paar meter staat (uPr.z: hoe ver, verder als je inzoomt)
export const MIMIEK = `uniform vec4 uPr, uMi;
  ${LIPTEKST}
  float dichtbij() { vec2 m = modelMatrix[3].xz; return max(uPr.w * step(distance(m, uPr.xy), .5), smoothstep(uPr.z, uPr.z * .7, distance(m, cameraPosition.xz))); }
  vec3 mimiek(vec3 p) { if (uPr.w < .01 || p.y < uGez.z - .03 || p.z < 0. || distance(modelMatrix[3].xz, uPr.xy) > .5) return vec3(0.); float zd = p.x > 0. ? uMi.x : uMi.y; vec2 h = vec2(abs(p.x) - .026, p.y - uGez.y), w = vec2(abs(p.x) - .042, p.y - uGez.x + .038), b = vec2(abs(p.x) - .03, p.y - uGez.x - .021);
    return uPr.w * (lipstand(p) + exp(-dot(h, h) / .00014) * zd * vec3(sign(p.x) * .0006, .0009, -.0004) + exp(-dot(w, w) / .0005) * max(0., zd) * vec3(0., .0013, .0014) + exp(-dot(b, b) / .00026) * (p.x > 0. ? uMi.z : uMi.w) * vec3(0., .0022, .0004)); }\n`;
export function gelaat(s) { // haakt in het materiaal van mens.js
  if (!LAPTOP) { s.fragmentShader = "const float vPr = 0.;\n" + s.fragmentShader; return; } Object.assign(s.uniforms, U); /* de telefoon heeft geen fijn gezicht, maar mens.js leest vPr wel: zonder deze regel is iemand daar van dichtbij onzichtbaar */
  s.vertexShader = 'varying float vPr;\n' + s.vertexShader.replace('void main() {', MIMIEK + 'void main() {').replace('#include <skinning_vertex>', `vPr = dichtbij(); if (aX.x < .5) transformed += mimiek(position);
    #include <skinning_vertex>`);
  s.fragmentShader = 'varying float vPr;\n' + FIJN + s.fragmentShader.replace('normal = relief(-vViewPosition, normal, gH);', `normal = relief(-vViewPosition, normal, gH);
    if (vPr > .01 && (huid || oogw) && vP.y > uGez.z - .02 && vP.z > -.01) { vec2 g = vec2(abs(vP.x), vP.y - uGez.x); float pm = length(fwidth(vP)) * .6;
      if (huid) { vec2 fq = vec2(atan(vP.x, vP.z + .07) * .165, vP.y), a = dFdx(fq), b = dFdy(fq); float neus = exp(-dot(g - vec2(.006, -.043), g - vec2(.006, -.043)) / .00035), wang = exp(-dot(g - vec2(.036, -.042), g - vec2(.036, -.042)) / .0008), voor = smoothstep(.026, .045, g.y), lip = exp(-pow(vP.x / .025, 4.) - pow((vP.y - uGez.y + .002) / .009, 4.)), oogl = exp(-dot((g - vec2(uGez.w, -.001)) * vec2(.8, 1.3), (g - vec2(uGez.w, -.001)) * vec2(.8, 1.3)) / .00022), por = (.4 + .9 * neus + .7 * wang + .3 * voor) * (1. - lip) * (1. - .75 * oogl), w1 = smoothstep(.0011, .00035, pm) * vPr * .8; vec3 f = vec3(0.);
        if (w1 > .01) { for (int i = 0; i < 2; i++) { float s = i == 0 ? 17. : 41., e = max(.00196, max(length(a), length(b)) * s * .7); vec4 k = i == 0 ? vec4(-.45, 0., 0., .75) : vec4(-.8, 0., 0., .5); vec2 q = fq * s + float(i) * .31; float c = dot(textureGrad(tFn, q, a * s, b * s), k), x = dot(textureGrad(tFn, q + vec2(e, 0.), a * s, b * s), k), y = dot(textureGrad(tFn, q + vec2(0., e), a * s, b * s), k); f += vec3(vec2(x - c, y - c) * s / e * (i == 0 ? .00016 : .00005), (c - (i == 0 ? .15 : -.15)) * (i == 0 ? .34 : .3)) * por * w1; }
          if (lip > .05) { vec2 q = vec2(fq.x * 26., fq.y * 5.), s = vec2(26., 5.); float e = .003, c = textureGrad(tFn, q, a * s, b * s).b, x = textureGrad(tFn, q + vec2(e, 0.), a * s, b * s).b; f += vec3((x - c) * 26. / e * .00022, 0., (c - .5) * .7) * lip * w1; } normal = fijnN(vec3(f.xy, 0.), fq, -vViewPosition, normal); }
        float vl = n3(vP * 62.) - .5, vf = n3(vP * 210.) - .5; diffuseColor.rgb *= 1. + f.z * vec3(.9, 1.15, 1.2); diffuseColor.rgb *= 1. + vPr * (vec3(-.03, -.13, -.14) * (vl * .8 + vf * .45) + vec3(.03, -.055, -.05) * (neus * .7 + wang * .5) + vec3(-.05, -.09, -.05) * oogl * .6); hG += vPr * (lip * .35 + neus * .22 + voor * .08 + wang * .06); }
      else { vec2 o = vec2(abs(vP.x) - uGez.w, vP.y - uGez.x) - uOg; float r = length(o) / .005, h = atan(o.y, o.x), v1 = n3(vec3(cos(h) * 9., sin(h) * 9., r * 1.6)), v2 = n3(vec3(cos(h) * 24., sin(h) * 24., r * 2.5)), ir = smoothstep(1.04 + pm * 80., .96 - pm * 80., r), pu = smoothstep(.42 + pm * 60., .36 - pm * 40., r); vec3 wit = vec3(.44, .4, .37) * (1. - .55 * smoothstep(.0055, .011, abs(o.x))); float ad = smoothstep(.62, .7, n3(vec3(o * 900., 2.) + n3(vec3(o * 300., 1.)) * 3.)) * smoothstep(1.3, 2.2, r); wit = mix(wit, vec3(.62, .3, .26), ad * .3);
        float gr = dot(diffuseColor.rgb, vec3(.3, .55, .15)), sch = mix(1., .4, smoothstep(.0008, .0044, o.y)); vec3 ik = mix(vec3(gr), diffuseColor.rgb, .78) * 1.05 + .004, iris = ik * (.55 + .85 * v1 * v1 + .4 * v2) * (1. + .22 * smoothstep(.75, .42, r)) * mix(1., .28, smoothstep(.8, 1.02, r)); diffuseColor.rgb = mix(diffuseColor.rgb, mix(mix(wit, iris, ir), vec3(.004), pu) * sch, vPr * smoothstep(.0026, .0014, pm)); } }`)
    .replace('#include <opaque_fragment>', `if (vPr > .01 && oogw) { vec3 rv = reflect(-normalize(vViewPosition), normal); float onder = smoothstep(-.0030, -.0040, vP.y - uGez.x - uOg.y); outgoingLight += vPr * (vec3(.95, .97, 1.) * .8 * smoothstep(.9925, .9965, dot(rv, normalize(vec3(-.34, .42, .84)))) + vec3(.9, .94, 1.) * .012 * smoothstep(.93, .99, dot(rv, normalize(vec3(.5, .12, .85)))) + vec3(.5, .48, .47) * onder * .1) * (.25 + .75 * min(1., dot(reflectedLight.indirectDiffuse + reflectedLight.directDiffuse, vec3(1.)) * 2.)); }
    #include <opaque_fragment>`);
}
const mi = [0, 0, 0, 0], doel = [0, 0, 0, 0]; let mT = 0, k0 = 0, wie = null;
export function stap(dt, mens) { // mens: wie er nu tegen je praat
  if (!LAPTOP) return; if (mens && !mens.vel) mens = null; if (mens !== wie) { if (mens) { wie = mens; k0 = 0; } else if ((k0 -= dt * 2.5) <= 0) { wie = null; k0 = 0; U.uPr.value.set(1e6, 1e6, U.uPr.value.z, 0); return; } } else if (mens) k0 = Math.min(1, k0 + dt * 2.5);
  if (!wie) return; const e = wie.matrixWorld.elements; U.uPr.value.set(e[12], e[14], U.uPr.value.z, cl(k0)); if ((mT -= dt) < 0) { mT = .25 + Math.random() * 1.5; const pr = wie.praat ? 1 : .55; doel[0] = (Math.random() * 1.7 - .5) * pr; doel[1] = Math.random() < .7 ? doel[0] * (.6 + Math.random() * .7) : (Math.random() * 1.6 - .5) * pr; doel[2] = Math.random() < .4 ? (Math.random() * 2 - .7) * pr : 0; doel[3] = Math.random() < .75 ? doel[2] : 0; }
  for (let i = 0; i < 4; i++) mi[i] += (doel[i] - mi[i]) * Math.min(1, dt * (i < 2 ? 7 : 9)); U.uMi.value.set(...mi); const l = wie.lipv; if (l) uLip.value.set(l[3], l[4], l[5], l[2]); else uLip.value.multiplyScalar(.8);
}
export const test = { U, nu(m) { m.updateMatrixWorld(true); stap(.01, m); k0 = 1; stap(.01, m); } };
