// De lichte versie, voor een laptop met een kleine ingebouwde videochip. Zo'n chip rekent vooral lang aan elk beeldpunt: aan de schaduwrand, de wolken, de grond en de laatste bewerking.
// Hier staan goedkope uitvoeringen van wat elk materiaal deelt, en een lucht die in stukjes op een plaat wordt getekend in plaats van elk beeld opnieuw. Vogels en mensen houden hun eigen, volle tekening.
import * as THREE from '../vendor/three.module.min.js';
import { LICHT } from './stand.js'; import { wandel } from './wandel.js';
import './weer.js'; import './modellen.js'; import './waterlijn.js';
import { HOOG, VELD } from './wolken.js';
import { hemelGlsl } from './hemel.js';
const C = THREE.ShaderChunk;
// Laag zonlicht dat bijna langs een muur scheert gaf strepen: één beeldpunt van de schaduwkaart beslaat daar een heel stuk diepte, en dan ligt de muur half in zijn eigen schaduw. Rechtopstaande vlakken krijgen daarom meer speling naarmate de zon er schuiner op valt. De grond niet, anders raken voeten los van hun schaduw
C.shadowmap_vertex = C.shadowmap_vertex.replace('directionalLightShadows[ i ].shadowNormalBias', 'directionalLightShadows[ i ].shadowNormalBias * (1. + (1. - abs(shadowWorldNormal.y)) * (1. - abs(dot(shadowWorldNormal, normalize(vec3(directionalShadowMatrix[ i ][0][2], directionalShadowMatrix[ i ][1][2], directionalShadowMatrix[ i ][2][2]))))))');
if (LICHT) {
  // ── zonneschaduw: vier meetpunten die in elkaar overlopen, door de videochip zelf vergeleken en gemengd (zie schaduwKaart). Geen korrel, dus ook geen beelden over elkaar nodig om die weer weg te poetsen
  { const a = C.shadowmap_pars_fragment, i = a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), j = a.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )'); if (i > 0 && j > i) C.shadowmap_pars_fragment = a.slice(0, i) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			shadow = texture(shadowMap, shadowCoord.xyz); vec2 rnd2 = abs(shadowCoord.xy - .5); shadow = mix(shadow, 1., smoothstep(.40, .498, max(rnd2.x, rnd2.y)));
		` + a.slice(j); }
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('uniform sampler2D directionalShadowMap[', 'uniform highp sampler2DShadow directionalShadowMap[').replace('float getShadow( sampler2D shadowMap', 'float getShadow( highp sampler2DShadow shadowMap');
  // ── schaduw van de wolken: een wolk is honderden meters breed, dus per hoekpunt rekenen is genoeg
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace(VELD, '').replace('float getShadow(', '\n#ifdef USE_SHADOWMAP\nvarying float vWolk;\n#endif\n\tfloat getShadow(');
  C.shadowmap_pars_vertex = '#ifdef USE_SHADOWMAP\nvarying float vWolk;\n' + VELD + '\n#endif\n' + C.shadowmap_pars_vertex;
  C.shadowmap_vertex += `\n#ifdef USE_SHADOWMAP\n vWolk = 1.;\n #if NUM_DIR_LIGHT_SHADOWS > 0\n { float dk = fract(directionalLightShadows[ 0 ].shadowRadius); if (dk > .01) { mat4 zm = directionalShadowMatrix[ 0 ]; vec3 zr = -normalize(vec3(zm[0][2], zm[1][2], zm[2][2])); vWolk = 1. - .8 * smoothstep(dk - .02, dk + .12, wolkveld(worldPosition.xz + zr.xz / max(zr.y, .16) * ${HOOG}. + vec2(floor(directionalLightShadows[ 0 ].shadowRadius), 0.))); } }\n #endif\n#endif`;
  // ── lampen: wat uit staat of te ver weg is telt niet mee, en het is één lus in plaats van zes keer dezelfde tekst
  { let f = C.lights_fragment_begin; const i = f.indexOf('#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )'), j = f.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), RE = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );'; if (i > 0 && j > i) f = f.slice(0, i) + ['Point', 'Spot'].map(n => `#if ( NUM_${n.toUpperCase()}_LIGHTS > 0 ) && defined( RE_Direct )
	#if NUM_SPOT_LIGHTS > 0
	if ( spotLights[ 0 ].distance > - .5 )
	#endif
	for ( int i = 0; i < NUM_${n.toUpperCase()}_LIGHTS; i ++ ) { ${n}Light ll = ${n.toLowerCase()}Lights[ i ]; if ( ll.color.r + ll.color.g + ll.color.b < .0001 ) continue; vec3 la = ll.position - geometryPosition; if ( ll.distance > 0. && dot( la, la ) > ll.distance * ll.distance ) continue; get${n}LightInfo( ll, geometryPosition, directLight ); ${RE} }
#endif
`).join('') + f.slice(j);
    C.lights_fragment_begin = f.replace(/\{ float dk = fract\(directionalLightShadow\.shadowRadius\);.*\n?/, 'gWolk = vWolk; directLight.color *= vWolk;\n'); }
}
/** de schaduwkaart als echte dieptekaart: dan mengt de videochip vier meetpunten in één keer, in plaats van vier keer uitpakken en vergelijken in elk materiaal */
export function schaduwKaart(ren, zon) {
  if (!LICHT) return; const s = zon.shadow, n = s.mapSize.x, d = new THREE.DepthTexture(n, n, THREE.UnsignedShortType); /* zestien bits: vier millimeter nauwkeurig, en half zoveel te lezen en te kopiëren */ d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter;
  const k = s.map = new THREE.WebGLRenderTarget(n, n, { depthTexture: d, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), T = k.textures; Object.defineProperty(k, 'texture', { get: () => ren.getRenderTarget() === k ? T[0] : d, set: v => { T[0] = v; } }); s.camera.updateProjectionMatrix();
}
/** brandt er ergens een lamp? Zo niet, dan slaat elk materiaal de hele lampenlus in één keer over (afstand -1 van de zaklamp is het sein) */
let LMP = null, lampN = 0, zoek = null, NW = []; export function lampSein(scene, zak) { if (!LICHT) return; const lamp = o => { if ((o.isPointLight || o.isSpotLight) && o !== zak) NW.push(o); }; if (!LMP) { NW = []; scene.traverse(lamp); LMP = NW; } else if (zoek) { if (zoek()) { LMP = NW; zoek = null; } } else if (++lampN % 90 === 0) { NW = []; zoek = wandel(scene, lamp, 700); } let aan = zak.intensity > 0; for (const l of LMP) if (l.intensity > 0 && l.visible) { aan = true; break; } zak.distance = aan ? 90 : -1; }
/** platen scherp van opzij kosten op zo'n chip het meest van alles: twee stappen is genoeg */
export const lichtRen = ren => { if (LICHT) ren.capabilities.getMaxAnisotropy = () => 2; };

// ── de lucht op een plaat: rondom in de breedte, naar de einder toe steeds fijner. Elk beeld komt er een strook bij van een nieuwe lucht (met stilgezette wolken en plek, anders zie je naden);
// is die rond, dan vloeit de vorige erin over. Zon, maan, vallende ster en bliksem komen er elk beeld scherp overheen.
// Elke ronde kijkt een fractie anders (een halve stap dieper, een puntje hoger of lager) en telt mee met de vorige rondes, die met de wind en met jou zijn meegeschoven.
// Zo worden de randen van de wolken zacht in plaats van korrelig of gestreept, voor één leesbeurt per punt van de strook.
const B = 2048, H = 512, ST = 32; let R = null, sc = null, vast = null, bronU = null, uLu = null, strook = 0, vol = 1; const nu0 = { x: 0, z: 0, u: 0, w: '' }; let ronde = 0, wx = 0, wz = 0; const DIEP = [.125, .625, .375, .875], OPZIJ = [[-.3, -.95], [.3, .35], [.12, -.35], [-.12, .95]] /* een punt van de plaat is daar veel breder dan hoog */;
const cam0 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); cam0.matrixWorldAutoUpdate = false;
export function luchtPlaat(hemel) {
  if (!LICHT) return; const m = hemel.material, u = bronU = m.uniforms, bron = m.fragmentShader; R = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(B, H, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping }));
  const op = bron.replace('varying vec3 d;', 'varying vec2 d; uniform sampler2D tVo; uniform vec4 uVo; uniform vec2 uOp; vec3 rich(vec2 q) { float a = q.x * 6.2831853, y = q.y * q.y, l = sqrt(max(0., 1. - y * y)); return vec3(cos(a) * l, y, sin(a) * l); }').replace('vec3 r=normalize(d);', 'vec3 r=rich(d+uOp); float wa=0.;').replace('if (uFr < .5) ru = mix(.5, ru, .1);', '').replace('cameraPosition.xz,ru);', 'cameraPosition.xz,uVo.w);').replace('+smoothstep(.99955,.9998,s)*6.', '').replace('c=vonk(r,maanlicht(r,c,nacht));', 'c=maanlicht(r,c,nacht);').replace('c=maanschijf(r,c,nacht);', '').replace('c=mix(c,w,w4.a*.97);', 'c=mix(c,w,w4.a*.97); wa=w4.a;').replace(/c\+=flits\*vec3\([^;]*;/, '').replace(/gl_FragColor=vec4\(c,1\.\);[\s\S]*$/, `vec4 uit=vec4(max(c,0.),wa); if(uVo.z<1.){ vec3 o=rich(d); o=normalize(vec3(o.x+uVo.x*(o.y+.055),o.y,o.z+uVo.y*(o.y+.055))); uit=mix(textureLod(tVo,vec2(atan(o.z,o.x)*.15915494,sqrt(max(o.y,0.))),0.),uit,uVo.z); }
   gl_FragColor=uit;
  }`);
  vast = {}; for (const k in u) { const v = u[k].value; vast[k] = { value: v?.isTexture ? v : v?.clone?.() ?? v }; } vast.tVo = { value: null }; vast.uVo = { value: new THREE.Vector4(0, 0, 1, .5) }; vast.uOp = { value: new THREE.Vector2() };
  const vl = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, fog: false, uniforms: vast, vertexShader: 'varying vec2 d; void main(){ d=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: op })); vl.frustumCulled = false; sc = new THREE.Scene(); sc.add(vl);
  uLu = { tL0: { value: R[1].texture }, tL1: { value: R[2].texture }, uLm: { value: 1 } }; const ruis = bron.match(/float h\(vec2 p\)\{[^\n]*/)[0];
  hemel.material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...u, ...uLu }, vertexShader: m.vertexShader, fragmentShader: `precision highp float; varying vec3 d; uniform sampler2D tL0,tL1; uniform float uLm; uniform vec3 zonr,zonk; uniform float nacht,flits;
  ${ruis}
  ${hemelGlsl}
  void main(){ vec3 r=normalize(d); float y=max(r.y,0.); vec2 q=vec2(atan(r.z,r.x)*.15915494,sqrt(y)*.998+.001); vec4 l=mix(textureLod(tL0,q,0.),textureLod(tL1,q,0.),uLm); vec3 c=l.rgb; float open=1.-l.a; c+=zonk*(smoothstep(.99955,.9998,dot(r,zonr))*6.*open);
   if(nacht>.02&&vsT>=0.) c=mix(c,vonk(r,c),open); if(dot(r,maan)>.9996) c=mix(c,maanschijf(r,c,nacht),open); if(flits>.002) c+=flits*vec3(.7,.76,1.)*(.5+.8*n(r.xz*3.+2.));
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }` });
}
/** de twee luchtplaten waar het beeld tussen overvloeit; in hun vierde kanaal staat hoeveel wolk er hangt. Leeg als de lucht niet op een plaat staat */ export const platen = () => uLu;
// is de kleur aan de einder of bovenin merkbaar anders dan op de plaat (net gereisd, of het uur versprong)?
let sinds = 0; const KL = ['hor', 'top'], anders = () => KL.some(k => { const a = bronU[k]?.value, b = vast[k]?.value; return a && b && Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) > .05; });
/** elk beeld een strook lucht. Is de plek, het uur of het weer in één keer veranderd, dan de hele lucht opnieuw */
export function luchtBij(ren, cam, uur, weer = '') {
  if (!R) return; const p = cam.position, du = Math.abs(uur - nu0.u); if (Math.abs(p.x - nu0.x) + Math.abs(p.z - nu0.z) > 200 || du > .12 || weer !== nu0.w || ++sinds > 12 && anders()) vol = 1; nu0.x = p.x; nu0.z = p.z; nu0.u = uur; nu0.w = weer; const w = B / ST; let n = vol ? ST : Math.min(ST - strook, Math.max(1, Math.ceil(du * 900)));
  if (vol) strook = sinds = 0; if (!strook) { cam0.matrixWorld.makeTranslation(p.x, p.y, p.z); for (const k in vast) { const v = bronU[k]?.value; if (v === undefined) continue; if (v?.isTexture) vast[k].value = v; else if (v?.copy) vast[k].value.copy(v); else vast[k].value = v; } vast.uFr.value = 0; const x = p.x + bronU.uSch.value, dx = x - wx, dz = p.z - wz, i = ronde++ % 4; wx = x; wz = p.z; vast.tVo.value = R[2].texture; vast.uVo.value.set(dx / HOOG, dz / HOOG, vol || Math.abs(dx) + Math.abs(dz) > 250 ? 1 : .3, DIEP[i]); vast.uOp.value.set(OPZIJ[i][0] / B, OPZIJ[i][1] / H); }
  const a = ren.autoClear, s = ren.shadowMap.autoUpdate, nu = ren.shadowMap.needsUpdate; ren.autoClear = false; ren.shadowMap.autoUpdate = ren.shadowMap.needsUpdate = false; const r = R[0]; r.scissorTest = true; r.scissor.set(strook * w, 0, n * w, H); ren.setRenderTarget(r); ren.render(sc, cam0); ren.setRenderTarget(null); ren.autoClear = a; ren.shadowMap.autoUpdate = s; ren.shadowMap.needsUpdate = nu;
  strook += n; if (strook >= ST) { strook = 0; R = [R[1], R[2], R[0]]; if (vol) { vol = 0; uLu.tL0.value = uLu.tL1.value = R[2].texture; } else { uLu.tL0.value = R[1].texture; uLu.tL1.value = R[2].texture; } } uLu.uLm.value = strook / ST;
}
