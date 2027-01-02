// Stapelwolken met diepte, hun schaduw die over het land trekt, en zachtere zonneschaduwen.
// Eén wolkenveld voor lucht en land: vakken van 420 m die na 61 vakken rondlopen, met hele getallen zodat elk toestel er hetzelfde uit rekent.
import * as THREE from '../vendor/three.module.min.js';
import { LAPTOP, VOL, LICHT, uFr } from './stand.js';
const M = 61, VAK = 430, C = THREE.ShaderChunk; export const RONDE = M * VAK, HOOG = 760;
export const VELD = `float wlk(vec2 c){ c = mod(c, 61.); return mod(mod(c.x * c.x, 61.) * 11. + mod(c.x * c.y, 61.) * 17. + mod(c.y * c.y, 61.) * 7. + c.x * 23. + c.y * 41., 61.) / 60.; }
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
  C.shadowmap_pars_fragment = 'float gWolk = 1.; /* hoeveel zon er door de wolken komt; ook voor licht dat door blad en gras heen valt */\n' + C.shadowmap_pars_fragment.replace('float getShadow(', VELD + `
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
		{ float dk = fract(directionalLightShadow.shadowRadius); if (dk > .01) { vec3 wp = cameraPosition - geometryViewDir * length(geometryPosition) * mat3(viewMatrix), zr = directLight.direction * mat3(viewMatrix); vec2 wq = wp.xz + zr.xz / max(zr.y, .16) * ${HOOG}. + vec2(floor(directionalLightShadow.shadowRadius), 0.); gWolk = 1. - .8 * smoothstep(dk - .02, dk + .12, wolkveld(wq)); directLight.color *= gWolk; } }`); }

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
// ── ruimtelijke ruis: bloemkoolbollen in drie maten, naadloos in alle richtingen. Zo heeft een wolk echt een voorkant, een zijkant en een onderkant
let ruimte; function ruimtePlaat() {
  if (ruimte) return ruimte; const n = VOL ? 48 : 32, d = new Uint8Array(n * n * n * 2); let s = 4711; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const laag = N => { const P = new Float32Array(N * N * N * 3).map(r), uit = new Float32Array(n * n * n), st = N / n; for (let z = 0, q = 0; z < n; z++) { const w = (z + .5) * st, k = Math.floor(w); for (let y = 0; y < n; y++) { const v = (y + .5) * st, j = Math.floor(v); for (let x = 0; x < n; x++, q++) { const u = (x + .5) * st, i = Math.floor(u); let m = 9; for (let c = k - 1; c < k + 2; c++) { const C = (c + N) % N * N; for (let b = j - 1; b < j + 2; b++) { const B = (C + (b + N) % N) * N; for (let a = i - 1; a < i + 2; a++) { const o = (B + (a + N) % N) * 3, X = a + P[o] - u, Y = b + P[o + 1] - v, Z = c + P[o + 2] - w, e = X * X + Y * Y + Z * Z; if (e < m) m = e; } } } uit[q] = 1 - Math.min(1, Math.sqrt(m)); } } } return uit; };
  const A = laag(4), B = laag(8), D = laag(15); for (let i = 0; i < A.length; i++) { d[i * 2] = 255 * (A[i] * .6 + B[i] * .28 + D[i] * .12); d[i * 2 + 1] = 255 * (B[i] * .62 + D[i] * .38); }
  ruimte = new THREE.Data3DTexture(d, n, n, n); ruimte.format = THREE.RGFormat; ruimte.wrapS = ruimte.wrapT = ruimte.wrapR = THREE.RepeatWrapping; ruimte.magFilter = THREE.LinearFilter; ruimte.minFilter = THREE.LinearFilter; ruimte.unpackAlignment = 1; ruimte.needsUpdate = true; return ruimte;
}
export const wolkU = { get tW() { return { value: veldPlaat() }; }, get tR() { return { value: ruimtePlaat() }; }, uSch: { value: 0 }, uDik: { value: 1 }, uBos: { value: 1 }, uFr, uBui: { value: 0 } };
// Eerst met grote passen tot de rand van een wolk, dan een stap terug en met kleine passen naar binnen. Licht komt van de zon door de wolk heen, de onderkant is vlak en grijs
/** staat er in deze richting een wolk voor? Ook voor de sterren (hemel.js): die rekenen het per ster uit */ export const wolkKern = `float veld(vec2 p) { return textureLod(tW, p / ${RONDE}., 0.).b; }
float romp(vec3 p, float h, float dek) { return veld(p.xz) - dek - .02 - .36 * h * h - .05 * h - .16 * smoothstep(.1, 0., h); }
float dicht(vec3 p, float h, float dek) { float q = romp(p, h, dek); if (q < -.3) return q; vec3 n = p * vec3(1., 1.15, 1.); return q + (textureLod(tR, n / 1050., 0.).r - .52) * .62 + (textureLod(tR, n / 330. + .37, 0.).g - .5) * (.16 + .1 * h); }
float dekte(vec3 r, float dek, vec2 cp) { float dikte = mix(620., 170., smoothstep(.32, .1, dek)), t0 = ${HOOG}. / (r.y + .055), lang = dikte / (r.y + .1), q = -1.; vec3 o = vec3(cp.x + uSch, 0., cp.y) + vec3(r.x, 0., r.z) * t0; for (int i = 0; i < 6; i++) { float h = .06 + float(i) * .15; q = max(q, dicht(o + vec3(r.x * h * lang, h * dikte, r.z * h * lang), h, dek)); } return smoothstep(-.02, .05, q); }`;
export const wolkGlsl = `
uniform sampler2D tW; uniform highp sampler3D tR; uniform float uFr, uBui; uniform float uSch, uDik, uBos;
${wolkKern}
vec4 stapel(vec3 r, vec3 zr, float dek, vec3 licht, vec3 schaduw, vec2 cp, float ru) {
  if (uFr < .5) ru = mix(.5, ru, .1); /* geen beelden over elkaar: dan liever een gladde rand dan korrel */
  float dikte = mix(620., 170., smoothstep(.32, .1, dek)), ry = r.y + .055, t0 = ${HOOG}. / ry, lang = dikte / (r.y + .1), ds = lang / ${LICHT ? '26.' /* de lucht staat daar op een plaat en ververst in stroken: dan kan het twee keer zo fijn, en worden kleine wolkjes laag aan de lucht geen streepjes */ : VOL ? '12.' : '8.'}, fijn = max(ds * ${LICHT ? '.45' : '.28'}, 16.), t = ru * ds, al = 0., diep = 0.; vec3 kl = vec3(0.), o = vec3(cp.x + uSch, 0., cp.y) + vec3(r.x, 0., r.z) * t0; vec2 rv = r.xz; bool in_ = false; float gw = 1.; // gw: een rand die de grove stap maar net raakt, komt zacht op in plaats van in stippen
  float mu = max(0., dot(r, zr)), rand = pow(mu, 9.) * smoothstep(.1, .35, dek), vol = smoothstep(.12, .42, dek);
  for (int i = 0; i < ${LICHT ? 48 : VOL ? 26 : 16}; i++) { float h = t / lang; if (h > 1.) break; vec3 p = o + vec3(rv.x * t, h * dikte, rv.y * t);
    if (!in_) { float q0 = dicht(p, h, dek); if (q0 > 0.) { in_ = true; gw = max(al, smoothstep(0., .07, q0)); t = max(0., t - ds + fijn * (.3 + ru * .7)); } else t += ds; continue; }
    float d = dicht(p, h, dek); if (d < 0.) { diep += 1.; if (diep > 3.) { in_ = false; diep = 0.; t += ds * .6; } else t += fijn; continue; } diep = 0.;
    float dn = smoothstep(0., ${LICHT ? '.19' : '.11'}, d), a; if (gw < 1.) gw = max(gw, smoothstep(.02, .15, d)); a = gw * (1. - exp(-dn * fijn * ${VOL ? '.036' : '.044'})); vec3 q1 = p + zr * vec3(70.), q2 = p + zr * vec3(190.); float h1 = clamp(h + zr.y * 70. / dikte, 0., 1.), dk = max(0., romp(q1, h1, dek) + (textureLod(tR, q1 / 1050., 0.).r - .52) * .62) * 4.6 + max(0., romp(q2, clamp(h + zr.y * 190. / dikte, 0., 1.), dek)) * 3.;
    float zon = exp(-dk * 2.3) * (.5 + .5 * smoothstep(0., .2, d)) * (.55 + .45 * smoothstep(.02, .3, h)) + smoothstep(.1, .8, h) * .14; zon = mix(clamp(.42 + (veld(p.xz) - .5) * 1.1 + d * .3, 0., 1.), clamp(zon, 0., 1.), vol);
    vec3 k = mix(schaduw * mix(mix(.92, .7, vol), 1.12, smoothstep(0., .5, h)), licht, zon) + licht * rand * (1. - dn * .75) * (1. - al) * .9; kl += (1. - al) * a * k; al += (1. - al) * a; if (al > .97) break; t += fijn * (1. + al * .6); }
  return vec4(al > 0. ? kl / al : kl, min(1., al * 1.03) * smoothstep(.0, .05, r.y));
}
// buien in de verte: grijze sluiers die onder de donkerste wolken hangen
float buien(vec3 r, vec2 cp, float dek) { if (uBui < .01 || r.y > .32) return 0.; float a = atan(r.z, r.x) + r.y * .5 /* de wind zet de sluier scheef */; vec2 w = vec2(cos(a), sin(a)), q = cp * .25 + w * 1500. + vec2(uSch * .25, 0.); float s = smoothstep(.33, .8, veld(q) * .6 + veld(q + vec2(-w.y, w.x) * 270. + 900.) * .4), st = textureLod(tW, vec2(a * 2.228, r.y * .05 + .2), 1.).r * .6 + textureLod(tW, vec2(a * 9.072, r.y * .08 + .6), 2.).r * .4; return s * uBui * smoothstep(.27, .02, r.y + (veld(q * 3.) - .5) * .1) * (.7 + .5 * st) * .56; }
// de bosrand aan de einder: dorpen en singels in blauw, zonder ooit een boom te tekenen
float einder(vec3 r, vec2 cp) { vec2 w = normalize(r.xz + 1e-5), q = cp + w * 3400.; float a = atan(w.y, w.x) + dot(cp, vec2(-w.y, w.x)) / 3400., land = smoothstep(-900., -300., q.x) * max(smoothstep(-2100., -1500., q.y), step(900., q.x)); float h = texture2D(tW, vec2(a * .5, .13)).b * .011 * smoothstep(.35, .6, texture2D(tW, vec2(a * .16, .4)).b) + texture2D(tW, vec2(a * 9., .7)).g * .0035 + .001; return land * uBos * smoothstep(h + .0012, h - .0006, r.y) * step(-.03, r.y); }
`;
export const schuif = t => (t * 5.5) % RONDE; // meter per seconde
