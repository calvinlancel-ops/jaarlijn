// Vacht uit losse haren: de huid een paar keer boven zichzelf getekend, en van elke laag blijven alleen de haren over.
// Elke haar is dun aan de punt, heeft een eigen lengte en kleur, glanst dwars op zijn richting, waait mee en plakt in de regen aan elkaar. Alleen dichtbij en alleen op de laptop.
import * as THREE from '../vendor/three.module.min.js';
import { wind, licht } from './groen.js';
export const vachtU = { uT: wind, uNat: licht.uNat, uWi: { value: new THREE.Vector3(.3, 0, .1) }, uPels: { value: 1 } }; // wind: richting en kracht in de wereld; pels: winterjas (1,25) of zomerjas (0,8)
// fijn: haren per meter · klit: plukjes per meter · trek: hoe ver een pluk naar elkaar toe kruipt · plat: hoe plat het haar ligt · punt: kleur van de haarpunt (agouti)
const STIJL = { schaap: { fijn: 150, klit: 34, trek: .5, plat: .12, glans: .25 }, vos: { fijn: 620, klit: 70, trek: .3, plat: .95 }, bever: { fijn: 560, klit: 60, trek: .34, plat: 1.05, glans: 1.5 }, haas: { fijn: 760, klit: 110, trek: .22, plat: .9, punt: .5 }, konijn: { fijn: 760, klit: 110, trek: .22, plat: .9, punt: .5 }, hond: { fijn: 520, klit: 60, trek: .3, plat: .95, glans: 1.3 },
  koe: { fijn: 420, klit: 42, trek: .24, plat: 1.25, glans: 1.2 }, paard: { fijn: 520, klit: 36, trek: .16, plat: 1.5, glans: 1.6 }, ree: { fijn: 560, klit: 60, trek: .2, plat: 1.15 }, hert: { fijn: 400, klit: 34, trek: .3, plat: 1.05 }, hinde: { fijn: 420, klit: 40, trek: .22, plat: 1.15 },
  zwijn: { fijn: 300, klit: 32, trek: .4, plat: 1.15, punt: .7, glans: .9 }, big: { fijn: 520, klit: 60, trek: .25, plat: 1.1, punt: .2 }, das: { fijn: 420, klit: 44, trek: .3, plat: 1.15, punt: .35 }, marter: { fijn: 640, klit: 64, trek: .3, plat: 1, glans: 1.4 } }; STIJL.collie = { fijn: 400, klit: 40, trek: .3, plat: .95, glans: 1.2 }; STIJL.steenmarter = STIJL.marter;
const M = {}, f2 = x => x.toFixed(2);
export const vachtlaag = soort => M[soort] ??= (() => {
  const { fijn, klit, trek, plat, glans = 1, punt = 0 } = STIJL[soort] ?? { fijn: 480, klit: 60, trek: .3, plat: .95 }, m = new THREE.MeshLambertMaterial({ defines: { GEENWIT: '' }, vertexColors: true }); m.onBeforeCompile = s => { Object.assign(s.uniforms, vachtU);
    s.vertexShader = 'attribute vec4 aV; attribute float aL, aLen; uniform float uT, uNat, uPels; uniform vec3 uWi; varying vec4 vV; varying vec3 vLP, vHr, vZn; varying float vL;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vLP = position; vV = aV; vL = aLen > .0004 ? aL : 2.; vec3 kam = vec3(0., -.55, .85); kam -= normal * dot(kam, normal); mat3 mm = mat3(modelMatrix); vec3 wp = (modelMatrix * vec4(position, 1.)).xyz, wi = transpose(mm) * uWi; wi -= normal * dot(wi, normal);
        float vlaag = .5 + .5 * sin(dot(wp, uWi) * 5. - uT * 4.6) * sin(wp.x * 1.7 + wp.z * 2.3 - uT * 1.9), tril = sin(wp.x * 23. + wp.y * 17. + wp.z * 19. - uT * 13.) * .28; vec3 waai = wi * (vlaag + tril * length(uWi)) * (1. - uNat * .75), op = normal * (1. - .3 * aL) * (1. - .5 * uNat), lig = kam * aL * ${f2(plat)} + waai * aL * 1.5;
        transformed += (op + lig) * aLen * uPels * aL + normal * .0008; vec3 hr = kam * ${f2(plat)} + normal * .35 + waai * 1.5;
        #ifdef USE_SKINNING
          hr = mat3(skinMatrix) * hr;
        #endif
        vHr = normalMatrix * hr; vZn = uWi; }`);
    s.fragmentShader = `varying vec4 vV; varying vec3 vLP, vHr, vZn; varying float vL; uniform float uNat; float gH1 = .5;
      vec3 hV(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { if (vL > 1.5) discard; vec3 kq = vLP * ${f2(klit)}, ki = floor(kq), kc = (ki + .5 + (hV(ki) - .5) * .7) / ${f2(klit)}; float kt = clamp(${f2(trek)} + uNat * .42, 0., .8) * vL, F = ${f2(fijn)} / exp2(floor(clamp(log2(length(fwidth(vLP)) * ${f2(fijn)} * 1.15), 0., 3.))); vec3 wt = kc + (vLP - kc) / (1. - kt); if (uNat > .25 && any(greaterThan(abs(wt * ${f2(klit)} - ki - .5), vec3(.78)))) discard; // natte plukjes met gaten ertussen
        vec3 kr = vec3(0., -.54, .84), q = (wt - kr * dot(wt, kr) * .62) * F, c = floor(q), h = hV(c + 7.), f = q - c - .5 - (h - .5) * .5; float lang = .42 + .58 * h.x, k = 1. - vL / lang; if (k < 0. || length(f) > .16 + .46 * sqrt(k)) discard; gH1 = mix(h.y, .5 + .09 * sin(vLP.z * 31. + sin(vLP.y * 23.) * 2.) + .09 * sin(vLP.y * 41. - vLP.z * 13. + vLP.x * 17.), uNat * .85);
        float ww = max(fwidth(vV.a), .02); diffuseColor.rgb = mix(diffuseColor.rgb, vV.rgb, smoothstep(.5 - ww, .5 + ww, vV.a + (h.z - .5) * .06)); diffuseColor.rgb *= (.6 + .48 * vL) * (.82 + .36 * h.y) * (1. - .3 * uNat);
        ${punt ? `diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb * .45, vec3(.42, .34, .23), smoothstep(.5, .8, h.z)), ${f2(punt)} * smoothstep(.45, .8, vL / lang) * .55);` : ''} }`)
      .replace('#include <opaque_fragment>', `
      #if NUM_DIR_LIGHTS > 0
      { vec3 Vk = normalize(vViewPosition), Lz = directionalLights[0].direction, T = normalize(normalize(vHr) + normal * (gH1 - .5) * .45), H = normalize(Vk + Lz); float th = dot(T, H), s2 = max(1. - th * th, 0.), tl = max(dot(T, Lz), -1.); // glans dwars op het haar, twee banden: een witte en een gekleurde
        vec3 zon = reflectedLight.directDiffuse / max(diffuseColor.rgb, vec3(.012)); outgoingLight += zon * vL * ${f2(glans)} * (pow(s2, 90.) * (.10 + .16 * uNat) + pow(s2, 12.) * diffuseColor.rgb * .38);
        float tegen = pow(max(-dot(Vk, Lz), 0.), 3.) * pow(1. - abs(dot(normal, Vk)), 2.) * vL; outgoingLight += directionalLights[0].color * tegen * mix(diffuseColor.rgb, vec3(.5), .25) * .5 * (1. - .5 * uNat); } // tegenlicht door de haarpunten
      #endif
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'vacht2' + soort; return m; })();
