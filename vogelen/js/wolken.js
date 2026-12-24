// Stapelwolken met diepte, hun schaduw die over het land trekt, en zachtere zonneschaduwen.
// Eén wolkenveld voor lucht en land: vakken van 420 m die na 61 vakken rondlopen, met hele getallen zodat elk toestel er hetzelfde uit rekent.
import * as THREE from '../vendor/three.module.min.js';
import { LAPTOP, uFr } from './stand.js';
const M = 61, VAK = 430, C = THREE.ShaderChunk; export const RONDE = M * VAK, HOOG = 760;
const VELD = `float wlk(vec2 c){ c = mod(c, 61.); return mod(mod(c.x * c.x, 61.) * 11. + mod(c.x * c.y, 61.) * 17. + mod(c.y * c.y, 61.) * 7. + c.x * 23. + c.y * 41., 61.) / 60.; }
float wln(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(wlk(i), wlk(i + vec2(1., 0.)), f.x), mix(wlk(i + vec2(0., 1.)), wlk(i + vec2(1., 1.)), f.x), f.y); }
float wolkveld(vec2 p){ p /= ${VAK}.; return wln(p) * .7 + wln(p * 3. + 7.) * .3; }`;

// ── schaduw: hoe verder de tak of het dak van de grond, hoe zachter de rand; aan de rand van het schaduwveld vloeit hij weg.
// In shadowRadius reist de wolkenstand mee: het hele deel is de verschuiving, de breuk is hoe dicht de lucht zit
{ const a = C.shadowmap_pars_fragment, i = a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), j = a.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )'); if (i > 0 && j > i) C.shadowmap_pars_fragment = a.slice(0, i) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 tx = 1. / shadowMapSize; float ru = fract(52.9829189 * fract(dot(gl_FragCoord.xy + KORRELSPRONG, vec2(.06711056, .00583715)))) * 6.2832, som = 0., nb = 0.;
			for (int q = 0; q < 4; q ++) { float h = ru + float(q) * 1.5708, z = unpackRGBAToDepth(texture2D(shadowMap, shadowCoord.xy + vec2(cos(h), sin(h)) * tx * (1.5 + float(q) * 1.6))); if (z < shadowCoord.z) { som += z; nb += 1.; } }
			float zacht = nb > 0. ? clamp((shadowCoord.z - som / nb) * 95., .75, 6.) : .75; shadow = nb < .5 ? 1. : 0.;
			if (nb > .5 && nb < 3.5) { for (int q = 0; q < 9; q ++) { float h = ru + float(q) * 2.39996, r = sqrt((float(q) + .5) / 9.) * zacht; shadow += texture2DCompare(shadowMap, shadowCoord.xy + vec2(cos(h), sin(h)) * r * tx, shadowCoord.z); }
			shadow /= 9.; } vec2 rnd2 = abs(shadowCoord.xy - .5); shadow = mix(shadow, 1., smoothstep(.40, .498, max(rnd2.x, rnd2.y)));
		` + a.slice(j);
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('float getShadow(', VELD + `
#if NUM_DIR_LIGHT_SHADOWS > 1
#define KORRELSPRONG directionalLightShadows[ 1 ].shadowRadius * 5.588
// de verre schaduw: één grof veld van ruim achthonderd meter, dat het overneemt waar het fijne ophoudt
float verSchaduw(vec4 c) { vec3 q = c.xyz / c.w; vec2 r = abs(q.xy - .5); float m = max(r.x, r.y); if (m > .499 || q.z > 1.) return 1.; q.z += directionalLightShadows[ 1 ].shadowBias; vec2 tx = 1. / directionalLightShadows[ 1 ].shadowMapSize; float ru = fract(52.9829189 * fract(dot(gl_FragCoord.xy + KORRELSPRONG, vec2(.06711056, .00583715)))) * 6.2832, s = 0.; for (int i = 0; i < 4; i ++) { float h = ru + float(i) * 1.5708; s += step(q.z, unpackRGBAToDepth(texture2D(directionalShadowMap[ 1 ], q.xy + vec2(cos(h), sin(h)) * tx * (.4 + float(i) * .28)))); } return mix(s * .25, 1., smoothstep(.43, .497, m)); }
#else
#define KORRELSPRONG 0.
#endif
	float getShadow(`);
  if (LAPTOP) { const f = C.lights_fragment_begin, k = f.indexOf('DirectionalLight directionalLight;'), kop = f.slice(0, k); let st = f.slice(k); st = st.replace('#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )', '#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS ) && ( UNROLLED_LOOP_INDEX == 0 )').replace('RE_Direct( directLight, geometryPosition', `#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX == 0 ) && NUM_DIR_LIGHT_SHADOWS > 1
		if (receiveShadow) { vec2 vr = abs(vDirectionalShadowCoord[ 0 ].xy / vDirectionalShadowCoord[ 0 ].w - .5); float vm = smoothstep(.36, .46, max(vr.x, vr.y)); if (vm > 0.) directLight.color *= mix(1., verSchaduw(vDirectionalShadowCoord[ 1 ]), vm); }
		#endif
		#if !defined( USE_SHADOWMAP ) || ( UNROLLED_LOOP_INDEX != 1 ) || NUM_DIR_LIGHT_SHADOWS < 2
		RE_Direct( directLight, geometryPosition`).replace(/(RE_Direct\( directLight, geometryPosition[^;]*;)/, '$1\n\t\t#endif'); C.lights_fragment_begin = kop + st; }
  C.lights_fragment_begin = C.lights_fragment_begin.replace(/(directionalLightShadow\.shadowRadius, vDirectionalShadowCoord\[ i \] \) : 1\.0;)/, `$1
		{ float dk = fract(directionalLightShadow.shadowRadius); if (dk > .01) { vec3 wp = cameraPosition - geometryViewDir * length(geometryPosition) * mat3(viewMatrix), zr = directLight.direction * mat3(viewMatrix); vec2 wq = wp.xz + zr.xz / max(zr.y, .16) * ${HOOG}. + vec2(floor(directionalLightShadow.shadowRadius), 0.); directLight.color *= 1. - .62 * smoothstep(dk - .02, dk + .13, wolkveld(wq)); } }`); }

// ── verte: blauwig en koel voordat de mist het overneemt
C.fog_fragment = C.fog_fragment.replace('gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);', '{ float bl = (1. - exp(-max(0., vFogDepth - 60.) / floor(fogFar) * 1.7)) * smoothstep(.05, .3, fogColor.b); float gl = dot(gl_FragColor.rgb, vec3(.3, .59, .11)); gl_FragColor.rgb = mix(mix(gl_FragColor.rgb, vec3(gl), bl * .25), fogColor * vec3(.62, .76, .98), bl * .42); }\n gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);');

// ── plaat voor de lucht: r = het wolkenveld, g = bloemkool, b = fijne rafels
let plaat; function veldPlaat() {
  if (plaat) return plaat; const n = 512, d = new Uint8Array(n * n * 4), k = (x, y) => { x = ((x % M) + M) % M; y = ((y % M) + M) % M; return (((x * x) % M) * 11 + ((x * y) % M) * 17 + ((y * y) % M) * 7 + x * 23 + y * 41) % M / 60; }, vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (k(i, j) * (1 - f) + k(i + 1, j) * f) * (1 - g) + (k(i, j + 1) * (1 - f) + k(i + 1, j + 1) * f) * g; };
  // bloemkool: omgekeerde celafstand in drie maten, naadloos over de plaat
  const cel = (N, z) => { const P = []; let s = z * 7919 + 13; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < N * N; i++) P.push([r(), r()]); return (u, v) => { u *= N; v *= N; const i = Math.floor(u), j = Math.floor(v); let m = 9; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = P[((j + b + N) % N) * N + (i + a + N) % N], x = i + a + p[0] - u, y = j + b + p[1] - v, q = x * x + y * y; if (q < m) m = q; } return 1 - Math.min(1, Math.sqrt(m)); }; }, A = cel(9, 1), B = cel(21, 2), D = cel(47, 3);
  // het grove veld loopt over 61 vakken; de plaat dekt ze allemaal
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, i = (y * n + x) * 4, a = A(u, v), b = B(u, v), c = D(u, v); d[i] = 255 * (a * .55 + b * .3 + c * .15); d[i + 1] = 255 * (b * .6 + c * .4); d[i + 2] = 255 * (vn(u * M, v * M) * .7 + vn(u * M * 3 + 7, v * M * 3 + 7) * .3); d[i + 3] = 255; }
  plaat = new THREE.DataTexture(d, n, n); plaat.wrapS = plaat.wrapT = THREE.RepeatWrapping; plaat.magFilter = THREE.LinearFilter; plaat.minFilter = THREE.LinearMipmapLinearFilter; plaat.generateMipmaps = true; plaat.needsUpdate = true; return plaat;
}
export const wolkU = { get tW() { return { value: veldPlaat() }; }, uSch: { value: 0 }, uDik: { value: 1 }, uBos: { value: 1 }, uFr, uBui: { value: 0 } };
// door de wolk heen lopen, van de platte onderkant naar de bollende toppen. Kop en staart in de verte worden dunner
export const wolkGlsl = `
uniform sampler2D tW; uniform float uFr, uBui; uniform float uSch, uDik, uBos;
float veld(vec2 p) { return texture2D(tW, p / ${RONDE}.).b; }
vec4 stapel(vec3 r, vec3 zr, float dek, vec3 licht, vec3 schaduw, vec2 cp, float ru) {
  float afst = ${HOOG}. / (r.y + .055), dikte = mix(430., 150., smoothstep(.3, .1, dek)); vec2 ri = r.xz, p0 = cp + ri * afst + vec2(uSch, 0.), st = ri * dikte / (r.y + .1); float al = 0.; vec3 kl = vec3(0.); if (max(veld(p0), veld(p0 + st * .5)) < dek - .3) return vec4(0.);
  float rl = pow(max(0., dot(r, zr)), 9.) * .9 * smoothstep(.1, .35, dek);
  for (int i = 0; i < ${LAPTOP ? 13 : 8}; i++) { float h = (float(i) + .2 + ru * .6) / ${LAPTOP ? 13 : 8}., H = h * dikte; vec2 p = p0 + st * h; float v = veld(p), b = texture2D(tW, p / 1500. + H * vec2(.00021, .00013)).r, f = texture2D(tW, vec2(p.x + p.y * .7, H * 1.3) / 700.).r * .5 + texture2D(tW, vec2(p.y - p.x * .6, H * 1.3) / 430.).g * .5;
    float vorm = v + (b - .55) * .5 + (f - .5) * .34 - dek - (.3 * h * h * h + .1 * h) - .02, dn = smoothstep(.0, .17, vorm); if (dn < .01) continue;
    float zon = clamp((v - veld(p + zr.xz * 110.)) * 2.2 + (b - texture2D(tW, (p + zr.xz * 60.) / 1500. + H * vec2(.00021, .00013)).r) * 1.6 + (f - .5) * 1. + .0 + smoothstep(.0, .55, h) * 1.05, 0., 1.); zon = mix(clamp(.42 + (v - .5) * 1.1 + (b - .5) * .35, 0., 1.), zon, smoothstep(.12, .42, dek)); vec3 k = mix(schaduw, licht, zon); k += licht * rl * (1. - dn * .75) * (1. - al); float a = dn * ${LAPTOP ? '.5' : '.68'}; kl += (1. - al) * a * k; al += (1. - al) * a; if (al > .97) break; }
  return vec4(al > 0. ? kl / al : kl, al * smoothstep(.0, .05, r.y));
}
// buien in de verte: grijze sluiers die onder de donkerste wolken hangen
float buien(vec3 r, vec2 cp, float dek) { if (uBui < .01 || r.y > .2) return 0.; vec2 w = normalize(r.xz + 1e-5), q = cp + w * 5200. + vec2(uSch, 0.); float a = atan(w.y, w.x), s = smoothstep(.5, .72, veld(q)), st = texture2D(tW, vec2(a * 3. + r.y * .5, r.y * .25)).g; return s * uBui * smoothstep(.17, .02, r.y - (st - .5) * .05) * (.55 + .45 * st) * .8; }
// de bosrand aan de einder: dorpen en singels in blauw, zonder ooit een boom te tekenen
float einder(vec3 r, vec2 cp) { vec2 w = normalize(r.xz + 1e-5), q = cp + w * 3400.; float a = atan(w.y, w.x) + dot(cp, vec2(-w.y, w.x)) / 3400., land = smoothstep(-900., -300., q.x) * max(smoothstep(-2100., -1500., q.y), step(900., q.x)); float h = texture2D(tW, vec2(a * .5, .13)).b * .011 * smoothstep(.35, .6, texture2D(tW, vec2(a * .16, .4)).b) + texture2D(tW, vec2(a * 9., .7)).g * .0035 + .001; return land * uBos * smoothstep(h + .0012, h - .0006, r.y) * step(-.03, r.y); }
`;
export const schuif = t => (t * 5.5) % RONDE; // meter per seconde
