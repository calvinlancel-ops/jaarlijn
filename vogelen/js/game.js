// Spelkern: wereld, licht, speler, vogels, uitrusting. De schermen staan in ui.js.
import * as THREE from '../vendor/three.module.min.js';
import { SPECIES, BY_ID, OUD, PUNTEN, gewicht, inMaand } from './species.js';
import { BirdMesh, maat, rand, warm } from './birdmodel.js';
import { World, zone, grond, loopHoogte, vloer, peil, nat, PLEKKEN, HALF, HAVEN, STADRIJ, route, dichtstbij, opWeg, sloten, slootDip } from './world.js';
import * as geluid from './audio.js';
import { koor, roep } from './koor.js';
import { stijl, vleugelstand, deining, V_VORM } from './vlucht.js';
import { laadGroen, kijkgat, licht as zonLicht } from './groen.js';
import { weer, weerStap, zetGroen, Neerslag, naam as weerNaam } from './weer.js';
import { waterLicht, waterWeer } from './water.js';
import { maakNabewerk, TRAP, kan as kanNa } from './nabewerk.js';
import { laadMensen, oog } from './mens.js';
import * as O from './opslag.js';

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), kies = l => l[Math.random() * l.length | 0];
export const TOUCH = matchMedia('(pointer: coarse)').matches;
const BEWAAR = 'soortenjager-1';
export const SEIZOEN = { L: { naam: 'Lente', op: 6.4, neer: 20.6, max: 50 }, Z: { naam: 'Zomer', op: 5.4, neer: 21.9, max: 61 }, H: { naam: 'Herfst', op: 7.6, neer: 18.7, max: 32 }, W: { naam: 'Winter', op: 8.7, neer: 16.7, max: 17 } };
// Zonsopkomst, zonsondergang (klokkentijd in Nederland) en hoogste zonnestand, halverwege elke maand
const ZON = [[8.65, 17], [7.85, 17.95], [6.85, 18.75], [6.7, 20.65], [5.75, 21.45], [5.3, 22.05], [5.6, 21.9], [6.4, 21.1], [7.25, 19.9], [8.1, 18.75], [8, 16.9], [8.7, 16.5]], HOOG = [17, 26, 36, 48, 57, 61, 59, 51, 41, 29, 19, 15];
const zonTijd = () => { const m = maand() - 1; Object.assign(SEIZOEN[seizoen()], { op: ZON[m][0], neer: ZON[m][1], max: HOOG[m] }); }, vroeg = () => maand() === 3; // in maart zijn de bomen nog kaal
const DAGEN = 2; // speldagen per maand; dag 1 is 1 maart
export const MAAND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
// Stad en haven delen soorten met het dorp en de zee
for (const s of SPECIES) { const heeft = (a, b) => s.plekken.some(p => p[0] === a && p[1] === b), bij = (a, b) => { if (!heeft(a, b)) s.plekken.push([a, b]); }; for (const p of ['dak', 'lucht', 'boom']) if (heeft('dorp', p)) bij('stad', p); if (heeft('dorp', 'grond') && ['duif', 'kraai', 'mus', 'lijster'].includes(s.fam)) bij('stad', 'grond'); if (heeft('zee', 'water')) bij('haven', 'water'); if (s.fam === 'meeuw' && heeft('strand', 'lucht')) { bij('haven', 'lucht'); bij('haven', 'rots'); }
  if (['wilde-eend', 'meerkoet', 'waterhoen', 'krakeend', 'slobeend', 'kuifeend', 'knobbelzwaan', 'smient'].includes(s.id)) bij('weiland', 'water'); if (['blauwe-reiger', 'grote-zilverreiger', 'waterhoen'].includes(s.id)) bij('weiland', 'oever'); if (s.id === 'aalscholver') bij('haven', 'rots'); }
export const haak = { vogelbeeld: sp => { const m = new BirdMesh(sp); m.houding('grond'); return m; } }; // leven.js hangt hier voertuigen, mensen en klussen aan
export const GEREEDSCHAP = {
  oog: { naam: 'Blote oog', x: [1, 1] }, kijker: { naam: 'Verrekijker', x: [8, 18] }, scope: { naam: 'Telescoop 20–60×', x: [20, 60] },
  camera: { naam: 'Camera 100–600 mm', x: [4, 24] }, warmte: { naam: 'Warmtekijker', x: [2.4, 7] },
};

// ───── opslag ─────
const leeg = () => ({ soorten: {}, punten: 0, dag: 1, uur: 7.2, x: 150, z: -262.6, yaw: 0, uitleg: 0, opties: { hulp: true, geluid: true, schaduw: true, gevoel: 1, buiten: false, draai: true, rijhulp: true, beeld: 'auto', weer: true }, geld: 50, spul: {}, meld: [], klus: null, ontdekt: {}, klussen: 0, reeks: 0, dl: { dag: 1, l: [] }, rec: 0, meldU: 0 });
export let S = leeg();
const lokaal = () => { try { return JSON.parse(localStorage.getItem(BEWAAR)); } catch { return null; } };
try { const d = O.opslag.over ?? O.kies(lokaal(), O.opslag.wolk); if (d) S = { ...leeg(), ...d, opties: { ...leeg().opties, ...d.opties } }; for (const k of Object.keys(S.soorten)) if (!BY_ID[k]) { if (OUD[k]) S.soorten[OUD[k]] ??= S.soorten[k]; delete S.soorten[k]; } } catch { }
S.spel ??= Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export let had = O.heeftSpel(S);
export function bewaar() { if (spel.titel || spel.gestopt) return; S.t = Date.now(); S.x = P.x; S.z = P.z; S.yaw = P.yaw; S.meld = meldingen.map(m => ({ id: m.sp.id, pl: m.pl.id, p: [m.x, m.plek.pos.y, m.z].map(v => +v.toFixed(2)), so: m.plek.soort, ge: m.plek.gebied, kop: m.plek.kop, min: m.plek.min, max: m.plek.max, tot: m.tot, van: m.van, n: m.n, b: m.bekend ? 1 : 0, w: m.wie })); try { localStorage.setItem(BEWAAR, JSON.stringify(S)); } catch { for (const s of Object.values(S.soorten)) if ((s.ster ?? 0) < 3) delete s.foto; try { localStorage.setItem(BEWAAR, JSON.stringify(S)); } catch { } } O.schrijf(S); }
export async function wis() { spel.gestopt = spel.pauze = true; const o = S.opties, g = [...(S.gewist ?? []), S.spel].slice(-20); S = leeg(); S.opties = o; S.gewist = g; S.t = Date.now(); S.spel = S.t.toString(36) + Math.random().toString(36).slice(2, 8); try { localStorage.setItem(BEWAAR, JSON.stringify(S)); } catch { } await O.wis(S); location.reload(); }
export const maand = () => (2 + Math.floor((S.dag - 1) / DAGEN)) % 12 + 1; // 1…12
export const seizoen = () => 'WWLLLZZZHHHW'[maand() - 1];
export const datum = () => `${(S.dag - 1) % DAGEN * 15 + 1} ${MAAND[maand() - 1]}`;
export const gezien = id => !!S.soorten[id]?.gezien, bekend = id => !!S.soorten[id];
export const aantal = () => Object.keys(S.soorten).length;
export const RANG = [[0, 'Groentje'], [5, 'Tuinvogelaar'], [15, 'Weekendvogelaar'], [30, 'Vogelaar'], [50, 'Kenner'], [75, 'Soortenjager'], [100, 'Topvogelaar'], [150, 'Meester'], [200, 'Twitcher'], [250, 'Topjager'], [300, 'Legende']];
export const rang = () => RANG.filter(r => r[0] <= aantal()).at(-1)[1];

// ───── gebeurtenissen naar de schermen ─────
const luis = {}; export const op = (n, f) => (luis[n] ??= []).push(f); export const meld = (n, ...a) => (luis[n] ?? []).forEach(f => f(...a));

// ───── opzet ─────
export const canvas = document.getElementById('beeld');
export const ren = new THREE.WebGLRenderer({ canvas, antialias: !kanNa, powerPreference: 'high-performance' });
ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); ren.toneMapping = THREE.ACESFilmicToneMapping; ren.shadowMap.enabled = S.opties.schaduw; ren.shadowMap.type = THREE.PCFSoftShadowMap;
const na = kanNa ? maakNabewerk(ren) : null; ren.shadowMap.autoUpdate = false;
export const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(64, 1, .12, 2600); cam.rotation.order = 'YXZ'; scene.add(cam);
scene.fog = new THREE.Fog(0xc8d4dc, 250, 1400);
const zon = new THREE.DirectionalLight(0xffffff, 3), lucht = new THREE.HemisphereLight(0xffffff, 0x887755, 1.2); scene.add(zon, zon.target, lucht);
zon.castShadow = true; zon.shadow.mapSize.set(2048, 2048); zon.shadow.bias = -.0006; zon.shadow.normalBias = .05; const sc = zon.shadow.camera; sc.near = 1; sc.far = 260; sc.left = sc.bottom = -55; sc.right = sc.top = 55;
const lamp = new THREE.SpotLight(0xfff0d0, 0, 90, .24, .55, 1.1); cam.add(lamp, lamp.target); lamp.position.set(.25, -.2, 0); lamp.target.position.set(0, 0, -10);
const hemelMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, zonr: { value: new THREE.Vector3() }, zonk: { value: new THREE.Color() }, wolk: { value: new THREE.Color() }, wsch: { value: new THREE.Color() }, nacht: { value: 0 }, dek: { value: .5 }, t: { value: 0 }, avond: { value: 0 }, flits: { value: 0 }, mist: { value: new THREE.Vector4() } },
  vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
  fragmentShader: `precision highp float; varying vec3 d; uniform vec3 top,hor,zonr,zonk,wolk,wsch; uniform float nacht,dek,t,avond,flits; uniform vec4 mist;
  float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y);} float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.07+3.1; a*=.5;} return s; }
  void main(){ vec3 r=normalize(d); float y=max(r.y,0.); vec3 c=mix(hor,top,pow(y,.48)); float s=max(dot(r,zonr),0.); c+=zonk*(pow(s,6.)*.22+pow(s,60.)*.35+smoothstep(.99955,.9998,s)*6.);
   float az=dot(normalize(r.xz+1e-4),normalize(zonr.xz+1e-4))*.5+.5; vec3 gloed=mix(vec3(.62,.34,.46),vec3(1.5,.55,.16),az*az); c=mix(c,gloed,avond*exp(-y*mix(9.,3.6,az*az))*(.3+.62*az*az)); c=mix(c,vec3(.95,.5,.5),avond*.28*exp(-pow((y-.3)*4.,2.))*az);
   if(nacht>.05){ vec3 q=r*85., qc=floor(q); float sr=h(qc.xy+qc.z*vec2(7.31,3.17)), st=step(.982,sr)*(1.-smoothstep(.1,.4,length(q-qc-.5)))*(.35+.65*h(qc.yz+3.)); c+=st*nacht*smoothstep(.02,.3,r.y)*vec3(.8,.85,1.); vec3 m=normalize(vec3(.45,.55,.4)); float mm=dot(r,m); c+=nacht*(smoothstep(.99935,.9995,mm)*vec3(.9,.9,.8)+pow(max(mm,0.),80.)*.08); }
   if(r.y>.0){ vec2 p=r.xz/(r.y+.13)*1.25+t*.004; float f=fb(p),e=smoothstep(dek,dek+.24,f),g=fb(p+zonr.xz*.12); vec3 w=mix(wolk,wsch,smoothstep(.35,.95,g*.6+f*.55)); w=mix(w,mix(vec3(1.7,.62,.22),vec3(.62,.24,.3),smoothstep(.4,.8,g*.7+f*.4)),avond*(.18+.72*pow(az,3.))*exp(-y*1.6)); c=mix(c,w,e*smoothstep(.0,.16,r.y)*.93); }
   c+=flits*vec3(.7,.76,1.)*(.5+.8*n(r.xz*3.+2.)); if(mist.w>.004) c=mix(c,mist.rgb,1.-exp(-mist.w*mist.w*.034*7.*exp(-cameraPosition.y/7.)/max(r.y,.012)));
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }` });
const hemel = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 20), hemelMat); hemel.frustumCulled = false; hemel.renderOrder = -1; scene.add(hemel);
export let W; export let dag = 1; // 0 nacht … 1 dag
let lichtB = 1, flits = 0, flitsT = 9; const mixN = (a, b, t) => a + (b - a) * t;
const K = (a, b, c, t1, t2) => (t2 > 0 ? new THREE.Color(b).lerp(new THREE.Color(c), t2) : new THREE.Color(a).lerp(new THREE.Color(b), t1));
function licht() {
  const s = SEIZOEN[seizoen()], f = (S.uur - s.op) / (s.neer - s.op), nl = 24 - s.neer + s.op, el = f >= 0 && f <= 1 ? Math.sin(f * Math.PI) * s.max : -Math.sin((((S.uur - s.neer + 24) % 24) / nl) * Math.PI) * 32, e = el * Math.PI / 180, az = f * Math.PI, th = uit.g === 'warmte';
  const r = new THREE.Vector3(Math.cos(az) * Math.cos(e), Math.sin(e), Math.sin(az) * Math.cos(e) + .25).normalize(); dag = ss(-7, 7, el); const g = ss(-9, -1, el), h = ss(0, 18, el), u = hemelMat.uniforms;
  u.top.value = K('#070b18', '#4a6590', '#2f70bd', g, h); u.hor.value = K('#141b2c', '#e0a078', '#c3d8e6', g, h); u.zonr.value.copy(r); u.zonk.value.set('#ffd9a0').multiplyScalar(ss(-6, 3, el)); u.wolk.value = K('#1a2030', '#e8b89c', '#ffffff', g, h); u.wsch.value = K('#0e1320', '#8a7284', '#a3b0bd', g, h); u.nacht.value = 1 - g; const w = weer; weer.aan = S.opties.weer !== false; weerStap(S.dag, S.uur, maand(), s.op); const bw = w.bew, grijs = K('#10151f', '#6d6a74', '#a4b0ba', g, h), nm = (c, f) => grijs.clone().multiplyScalar(f); u.dek.value = mixN(.52 + .06 * Math.sin(S.dag * 2.3), .06, ss(.05, .95, bw));
  u.top.value.lerp(nm(0, .62), ss(.3, 1, bw) * .9); u.hor.value.lerp(nm(0, .95), bw * .75); u.wolk.value.lerp(nm(0, 1.02), bw * .85); u.wsch.value.lerp(nm(0, .55), bw * .8); u.zonk.value.multiplyScalar(1 - ss(.3, .9, bw)); u.nacht.value *= 1 - bw; u.avond.value = Math.exp(-(((el - 1.5) / 5.5) ** 2)) * (1 - ss(.45, .95, bw));
  const vol = K('#141b2c', '#c49a84', '#c3d3de', g, h); scene.fog.color.copy(vol).lerp(nm(0, 1), bw * .7).lerp(K('#1a2130', '#d9b9a6', '#d3dbe0', g, h), w.mist * .8); const val = Math.max(w.regen, w.sneeuw); if (u.avond.value > .01) scene.fog.color.lerp(new THREE.Color(.82, .5, .36), u.avond.value * .35); scene.fog.near = Math.floor(mixN(200 + 100 * dag, 30, val)) + (th ? 0 : Math.min(.98, w.mist)); scene.fog.far = Math.floor(mixN(1100 + 500 * dag, w.sneeuw > .1 ? 420 : 720, val)) + (th ? 0 : Math.min(.98, w.wit)); u.mist.value.set(scene.fog.color.r, scene.fog.color.g, scene.fog.color.b, th ? 0 : w.mist); zetGroen(); waterWeer(th ? 0 : w.regen, th ? 0 : w.wit);
  const nacht = el < -3; zon.color.set(nacht ? '#8fa8e0' : '#ff9a50').lerp(new THREE.Color('#fff1da'), nacht ? 0 : ss(-1, 22, el)); zon.intensity = (nacht ? .75 : 3.9 * ss(-3, 9, el)) * (1 - .9 * ss(.35, .95, bw)) * (1 - .35 * w.mist); zonr.copy(nacht ? new THREE.Vector3(.45, .55, .4).normalize() : r); if (zonr.y < .09) zonr.y = .09;
  lucht.color.copy(K('#5a6e9c', '#c8b4b8', '#d4e4f2', g, h)); lucht.groundColor.copy(K('#1c2230', '#6e6050', '#8d8464', g, h)); lucht.color.lerp(nm(0, 1.35), bw * .5); lucht.intensity = (1.0 + .5 * dag) * (1 + .28 * bw); if (w.wit) lucht.groundColor.lerp(new THREE.Color('#aab4c2'), .7 * dag * w.wit); lichtB = th ? .32 : lucht.intensity; ren.toneMappingExposure = 1.02 + .25 * (1 - dag);
  waterLicht({ top: u.top.value, hor: u.hor.value, zon: zonr, zonk: zon.color.clone().multiplyScalar(zon.intensity), diep: K('#0b1018', '#3a3f44', '#2f4a4c', g, h), ondiep: K('#141a20', '#6a6256', '#6f7a5e', g, h) }); zonLicht.uZon.value.copy(zonr); zonLicht.uZonK.value.copy(zon.color).multiplyScalar(zon.intensity * (nacht ? .1 : 1)); zonLicht.uLh.value.copy(u.hor.value).multiplyScalar(.9); zonLicht.uLt.value.copy(u.top.value).multiplyScalar(.9); W.mHut.forEach(m => m.emissiveIntensity = .16 * dag);
  if (th) { waterLicht(null); zon.intensity = 0; zonLicht.uZonK.value.set(0); lucht.color.set('#ffffff'); lucht.groundColor.set('#999'); lucht.intensity = .32; scene.fog.color.set('#1a1a1a'); u.top.value.set('#050505'); u.hor.value.set('#1a1a1a'); u.wolk.value.set('#121212'); u.wsch.value.set('#0a0a0a'); u.zonk.value.set('#000'); u.nacht.value = 0; }
  lamp.intensity = uit.lamp && !th ? lamp.intensity || lampKracht() : 0; W.lamp.material.color.set(dag < .4 ? '#fff6c8' : '#8a8a80'); W.lampjes(P.x, P.z, th ? 0 : cl((.45 - dag) * 3)); W.mLicht.color.set(dag < .35 ? '#ffe2a0' : '#d8dcd8'); if (P.voertuig && !th && dag < .4) lamp.intensity = 900;
}
const zonr = new THREE.Vector3(0, 1, 0);

// ───── speler ─────
export const P = { x: S.x, z: S.z, y: 2, yaw: S.yaw, pitch: 0, laag: false, vx: 0, vz: 0, snel: 0, fiets: false, bob: 0 };
// Vergroting ten opzichte van het blote oog, en het beeldveld dat daarbij hoort
const basisF = () => cam.aspect < 1 ? 73.6 : 64, veld = x => 2 * Math.atan(Math.tan(basisF() * Math.PI / 360) / x) * 360 / Math.PI / 2; export const vergroting = () => { const [a, b] = GEREEDSCHAP[uit.g].x; return a * Math.pow(b / a, uit.zoom); };
// Hoeveel van het beeld een vogel vult: een gans blijft groter dan een mees
export const vulling = (v, x = v.sp.cm) => Math.min(.56, .15 + .0052 * x) * (v.st === 'zit' ? 1 : .72) * (uit.g === 'kijker' ? 1 : 1.35);
export const uit = { g: 'oog', zoom: .35, lamp: false }; export const invoer = { x: 0, y: 0, ren: false, draai: 0, stick: false };
export let fov = 64; let kijkhoogte = 1.65;
export function pak(g) { if (g === uit.g && g !== 'oog') g = 'oog'; const was = uit.g; uit.g = g; uit.zoom = g === 'camera' ? .3 : g === 'warmte' ? .2 : g === 'kijker' ? .25 : .1; if (g === 'scope') { P.naar = null; P.vx = P.vz = 0; } uit.auto = true; if (g !== 'oog') P.fiets = false; if ((g === 'warmte') !== (was === 'warmte')) { for (const b of vogels) b.m.heet(g === 'warmte'); W.mWarm.forEach(m => m.emissive.set(g === 'warmte' ? '#cfcfcf' : '#000')); } canvas.classList.toggle('warmte', g === 'warmte'); geluid.tik.klik(); licht(); meld('gereedschap', g); }
export function zoom(d) { if (uit.g !== 'oog' && !(uit.g === 'kijker' && d < 0 && uit.zoom <= .01)) { if (d > 0 && uit.g === 'kijker' && uit.zoom > .995 && P.volg && !P.voertuig) { richtMet(P.volg, 'scope'); return; } uit.auto = false; uit.zoom = cl(uit.zoom + d); meld('zoom'); } else if (d > 0 && uit.g === 'oog') pak('kijker'); else if (d < 0 && uit.g === 'kijker') pak('oog'); }
/* de lamp dimt naar de vogel in beeld, anders bleekt hij uit */
const lampKracht = () => { const v = P.volg ?? doelwit, d = v?.m.parent ? v.pos.distanceTo(cam.position) : 60; return fov < 30 ? cl(d * 2.4, 14, 420) : 420; };
export function schijn() { uit.lamp = !uit.lamp; geluid.tik.klik(); licht(); meld('gereedschap', uit.g); }
export function sluip() { P.laag = !P.laag; if (P.laag) P.fiets = false; meld('gereedschap', uit.g); }
export function fiets() { P.fiets = !P.fiets; if (P.fiets) { P.laag = false; if (uit.g !== 'oog') pak('oog'); } meld('gereedschap', uit.g); }
// Kijken: de vinger of muis zet een doel, het beeld volgt soepel. zwaai geeft een korte uitloop na een snelle veeg
let kx = 0, ky = 0, zx = 0, stilKijk = 9; const gevoel = () => .0023 * S.opties.gevoel * Math.max(.02, fov / 64) * (fov < 20 ? 1.2 : 1);
// Richthulp: de kijker blijft op de vogel rusten tot je zelf wegdraait
let los = 0, vrij = null, rustT = 0; export function richt(v, g = 'kijker') { vrij = null; if (uit.g === 'oog') pak(g); P.volg = v; los = 0; P.naar = null; stilKijk = 9; zx = 0; uit.auto = true; }
export function richtMet(v, g) { if (uit.g !== g) pak(g); richt(v, g); }
export function beste() { let b = null, bw = 1e9; for (const v of vogels) { if (!v.m.visible) continue; const s = schermpos(v); if (!s.voor || s.d > 130 || Math.abs(s.x) > .96 || Math.abs(s.y) > .92 || verborgen(v)) continue; const w = Math.hypot(s.x * cam.aspect, s.y) * 40 + s.d * .5 + (gezien(v.sp.id) ? 25 : 0) + (v.st === 'zit' ? 0 : 20); if (w < bw && W.zicht(cam.position, v.pos, v.plek?.boom)) { bw = w; b = v; } } return b; }
export const bijPunt = (nx, ny, straal) => { let b = null, bw = straal; for (const v of vogels) { if (!v.m.visible) continue; const s = schermpos(v); if (!s.voor || s.d > 160 || verborgen(v)) continue; const w = Math.hypot((s.x - nx) * innerWidth / 2, (s.y - ny) * innerHeight / 2); if (w < bw + s.deel * 90 && W.zicht(cam.position, v.pos, v.plek?.boom)) { b = v; bw = w; } } return b; };
function volgStap(dt) {
  if (uit.g === 'oog') { P.volg = null; return; } // zelf weggekeken? dan laat de kijker die vogel met rust tot hij uit beeld is geweest. Een andere vogel pakt hij pas als je hem in het midden houdt
  if (vrij && (vrij.klaar || !vrij.m.parent || !vrij.scherm?.voor || Math.max(Math.abs(vrij.scherm.x), Math.abs(vrij.scherm.y)) > 1.15)) vrij = null;
  if (!P.volg && S.opties.hulp && doelwit && doelwit !== vrij && doelwit.scherm && stilKijk > .5 && Math.hypot(doelwit.scherm.x * Math.min(1, cam.aspect), doelwit.scherm.y) < .2) { if ((rustT += dt) > .35) { P.volg = doelwit; los = 0; rustT = 0; } } else rustT = 0;
  const v = P.volg; if (!v) return; if (v.klaar || !v.m.parent || v.pos.distanceTo(cam.position) > 260) { P.volg = null; return; } if (stilKijk < .25) return;
  const dx = v.pos.x - cam.position.x, dy = v.pos.y + (v.st === 'zit' && v.plek.soort !== 'stam' ? v.r * .5 : 0) - cam.position.y, dz = v.pos.z - cam.position.z, y = Math.atan2(-dx, -dz), p = Math.atan2(dy, Math.hypot(dx, dz)), sch = schermpos(v), mis = Math.hypot(sch.x, sch.y), k = 1 - Math.exp(-dt * (fov > 30 ? 9 : v.st === 'zit' ? 6 : 7 + Math.min(1, mis) * 14)), e = Math.atan2(Math.sin(y - P.yaw), Math.cos(y - P.yaw)); P.yaw += e * k; P.pitch += (p - P.pitch) * k; 
  if (uit.auto && uit.g !== 'warmte') { // vanzelf scherp en op een passende vergroting, binnen wat het instrument kan
    const [a, b] = GEREEDSCHAP[uit.g].x, f = 2 * Math.atan(v.r * 2 / (sch.d * 2 * vulling(v) * Math.min(1, cam.aspect))), x = Math.tan(basisF() * Math.PI / 360) / Math.tan(f / 2), z = cl(Math.log(x / a) / Math.log(b / a)); uit.zoom += (z - uit.zoom) * (1 - Math.exp(-dt * 2.6)); if (Math.abs(z - uit.zoom) > .004 && (zmT -= dt) < 0) { zmT = .15; meld('zoom'); } }
}
let zmT = 0;
// Tik op de grond en je loopt erheen
export function loopNaar(nx, ny) { const d = V(nx, ny, .5).unproject(cam).sub(cam.position).normalize(); if (d.y > -.015) return null; for (let r = 1; r < 90; r += .25 + r * .01) { const x = cam.position.x + d.x * r, z = cam.position.z + d.z * r; if (cam.position.y + d.y * r <= loopHoogte(x, z)) { if (nat(x, z) || Math.abs(x) > HALF - 14 || Math.abs(z) > HALF - 14) return null; P.naar = { x, z, t: 0, y: loopHoogte(x, z) }; return P.naar; } } return null; }
export function kijk(dx, dy) { const s = gevoel(); if (P.volg && (los += Math.hypot(dx, dy) * s) > fov * .0026) { vrij = P.volg; P.volg = null; uit.auto = false; } P.kijkt = 1; kx -= dx * s; ky -= dy * s; zx = 0; stilKijk = 0; }
export function zwaai(v) { zx = cl(v * gevoel(), -4, 4); }
export function omkeren() { if (!P.voertuig) { kx += Math.PI; zx = 0; stilKijk = 0; } }
function kijkStap(dt) { const k = 1 - Math.exp(-dt * 28), a = kx * k, b = ky * k; kx -= a; ky -= b; if (zx) { P.yaw -= zx * dt; zx *= Math.exp(-dt * 5.5); if (Math.abs(zx) < .02) zx = 0; } P.yaw += a; P.pitch = cl(P.pitch + b, -1.45, 1.45); stilKijk += dt; volgStap(dt); }
export const staan = () => { const [x, z] = W.vrijePlek(P.x, P.z); if (x !== P.x || z !== P.z) { P.x = x; P.z = z; P.gy = undefined; P.vx = P.vz = 0; } };
let inklap = 0, vastT = 0, pas = 0, landt = 0; const p2 = { x: 0, z: 0 };
function zet1(dx, dz) { // één klein stapje: uit muren geduwd, nooit het water in of van een rand af
  p2.x = P.x + dx; p2.z = P.z + dz; const raak = W.duw(p2, .34, P.gy ?? 0); if (Math.abs(p2.x) > HALF - 12 || Math.abs(p2.z) > HALF - 12 || nat(p2.x, p2.z)) return false; const h = loopHoogte(p2.x, p2.z), nu = loopHoogte(P.x, P.z); if (h - nu > .5 || nu - h > .75 || raak && W.botst(p2.x, p2.z, .3, h)) return false; P.x = p2.x; P.z = p2.z; return true;
}
function loop(dt) {
  if (P.voertuig) { haak.rijd(dt); P.y = P.gy + P.voertuig.oog; P.snel = Math.abs(P.voertuig.v); return; }
  // Op het scherm: opzij duwen draait je om (met kijker in de hand stap je opzij). Pijltjes draaien ook
  let ix = invoer.x, iy = invoer.y, dr = invoer.draai; if (invoer.stick && S.opties.draai && uit.g === 'oog') { dr += Math.sign(ix) * Math.max(0, Math.abs(ix) - .12) ** 1.35 * 1.2; ix *= .22; } if (dr) P.yaw -= dr * dt * (P.fiets ? 1.7 : 2.3);
  if (ix || iy || dr) P.naar = null; if (P.naar) { const n = P.naar, dx = n.x - P.x, dz = n.z - P.z, d = Math.hypot(dx, dz), c = Math.cos(P.yaw), s = Math.sin(P.yaw); n.t += dt; n.stil = (P.snel < .4 && n.t > .5 ? (n.stil ?? 0) + dt : 0); if (d < .5 || n.stil > .6 || n.t > 40) P.naar = null; else { const q = Math.min(1, d / 1.6); ix = (dx * c - dz * s) / d * q; iy = (-dx * s - dz * c) / d * q; if (stilKijk > .8 && uit.g === 'oog') { const e = Math.atan2(-dx, -dz) - P.yaw; P.yaw += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, dt * 2); } } }
  if (uit.g === 'scope') { if (Math.hypot(ix, iy) > .35) { if ((inklap += dt) > .35) { inklap = 0; pak('oog'); } } else inklap = 0; ix = iy = 0; }
  if (P.fiets && iy > .3 && Math.abs(dr) < .15 && Math.abs(ix) < .3 && S.opties.rijhulp !== false && haak.volgWeg) { const w = haak.volgWeg(P.x, P.z, P.yaw, 5 + P.snel * .5, 1, 0, w => w < 2 ? .5 : w * .6); if (w && w.d < 6) { const e = Math.atan2(-(w.x - P.x), -(w.z - P.z)) - P.yaw, q = Math.atan2(Math.sin(e), Math.cos(e)); if (Math.abs(q) < .8) P.yaw += q * Math.min(1, dt * 1.9); } }
  const l = Math.hypot(ix, iy), z = uit.g === 'oog' ? 1 : .5, v = (P.fiets ? S.spul.ebike ? 18 : 13 : P.laag ? 1.5 : invoer.ren ? 7.5 : 3.6) * z, s = Math.sin(P.yaw), c = Math.cos(P.yaw), q = l > 1 ? 1 / l : 1;
  const tx = (ix * c - iy * s) * v * q, tz = (-ix * s - iy * c) * v * q, a = 1 - Math.exp(-dt * (P.fiets ? 2.2 : l ? 8 : 12)); P.vx += (tx - P.vx) * a; P.vz += (tz - P.vz) * a; const ox = P.x, oz = P.z;
  if ((vastT -= dt) < 0) { vastT = 1.5; staan(); }
  const ax = P.vx * dt, az = P.vz * dt, n = Math.min(12, Math.ceil(Math.hypot(ax, az) / .15)); for (let i = 0; i < n; i++) if (!zet1(ax / n, az / n) && !zet1(ax / n, 0) && !zet1(0, az / n)) { P.vx *= .3; P.vz *= .3; break; }
  const echt = Math.hypot(P.x - ox, P.z - oz) / dt; P.snel += (Math.min(echt, Math.hypot(P.vx, P.vz)) - P.snel) * Math.min(1, dt * 14); if (P.snel < .02) P.snel = 0; if (echt < Math.hypot(P.vx, P.vz) * .4) { P.vx *= 1 - Math.min(1, dt * 6); P.vz *= 1 - Math.min(1, dt * 6); }
  const gy = loopHoogte(P.x, P.z); P.gy = P.gy === undefined ? gy : P.gy + (gy - P.gy) * (1 - Math.exp(-dt * 13)); const kh = P.laag ? .95 : P.fiets ? 1.72 : 1.68; kijkhoogte += (kh - kijkhoogte) * (1 - Math.exp(-dt * 8));
  // stappen: het hoofd veert mee met elke pas en je hoort waar je op loopt
  if (P.fiets) P.bob = 0; else { const was = pas; pas += P.snel * dt / (P.snel > 5 ? 1.25 : .74); if (Math.floor(pas) !== Math.floor(was) && P.snel > .5) geluid.stap(ondergrond(), P.laag ? .3 : P.snel > 5 ? 1 : .6); P.bob = Math.min(1, P.snel / 3.5); }
  P.y = P.gy + kijkhoogte - Math.abs(Math.sin(pas * Math.PI)) * 0 + (fov > 40 ? (Math.cos(pas * Math.PI * 2) * -.026) * P.bob * (P.snel > 5 ? 1.7 : 1) : 0);
  if (TOUCH && P.snel > 1.5 && stilKijk > 1.6 && uit.g === 'oog') P.pitch += (-.03 - P.pitch) * Math.min(1, dt * .9); // al lopend komt je blik vanzelf recht
}
const ondergrond = () => { const h = loopHoogte(P.x, P.z), g = grond(P.x, P.z), q = zone(P.x, P.z); return h > g + .08 ? 'hout' : g < .02 ? 'water' : opWeg(P.x, P.z) || q === 'stad' || q === 'haven' ? 'steen' : q === 'strand' || q === 'duin' ? 'zand' : q === 'bos' || q === 'naald' ? 'blad' : 'gras'; };
let tijd = 0;
function camera(dt) {
  const doel = veld(vergroting() * (spel.praat ? 1.4 : 1)); let f = fov + (doel - fov) * (1 - Math.exp(-dt * 11)); if (Math.abs(f - doel) < .01) f = doel; fov = f;
  const tr = uit.g === 'oog' ? 0 : (uit.g === 'scope' ? .00001 : uit.g === 'kijker' ? .00075 : .0005) * Math.min(1, fov / 6) * (P.laag ? .5 : 1) * (1 + P.snel * 1.6);
  const vt = P.voertuig, der = vt && S.opties.buiten && uit.g === 'oog', slinger = !vt && uit.g === 'oog' ? Math.sin(pas * Math.PI) * .006 * (P.bob ?? 0) : 0; P.cam = der ? (P.cam ?? 0) + (vt.cam * (cam.aspect < 1 ? 1.25 : 1) - (P.cam ?? 0)) * Math.min(1, dt * 7) : 0;
  const px = P.pitch + (Math.sin(tijd * 1.3) + Math.sin(tijd * 2.9 + 1) * .5) * tr, py = P.yaw + (Math.sin(tijd * 1.1 + 2) + Math.sin(tijd * 3.3) * .4) * tr; cam.rotation.set(px + (vt && !der ? vt.kx * .8 : 0), py, slinger + (vt && !der ? vt.m.rotation.z * .7 : 0));
  if (P.cam > .05) { const k = P.cam, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw), cp = Math.cos(P.pitch), ay = P.gy + 1.55; a0.set(P.x + sy * cp * k, ay - Math.sin(P.pitch) * k + k * .16, P.z + cy * cp * k); const f = W.vrij(pv.set(P.x, ay, P.z), a0); a0.sub(pv).multiplyScalar(f).add(pv); a0.y = Math.max(a0.y, grond(a0.x, a0.z) + .45, .4); cam.position.copy(a0); }
  else if (vt) { const s = Math.sin(vt.h), c = Math.cos(vt.h), [ox, , oz] = vt.zit; cam.position.set(P.x + c * ox + s * oz, P.y, P.z - s * ox + c * oz); }
  else { const c = Math.cos(P.yaw), s = Math.sin(P.yaw), o = uit.g === 'oog' ? Math.sin(pas * Math.PI) * .02 * (P.bob ?? 0) : 0; cam.position.set(P.x + c * o, P.y, P.z - s * o); }
  cam.fov = fov; cam.near = fov < 15 ? .8 : .12; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}

// ───── vogels ─────
export const vogels = []; const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ZWEEF = new Set(['kiek', 'ooievaar', 'kraan', 'ibis', 'meeuw', 'kleinm', 'gent', 'jager', 'storm', 'stormv', 'roof', 'sperwer', 'valk', 'wouw', 'arend', 'gier', 'gierzw', 'bijeneter']);
// verenkleed van dit moment: winter, zomer, jong of vrouw
function kleedVan(sp) { const L = sp.look, m = maand(), k = []; if (L.j && (m >= 7 || m <= 2) && Math.random() < .3) return 'j'; if (L.v && Math.random() < .45) return 'v'; if (L.wi && (m >= 9 || m <= 3)) return 'wi'; if (L.zo && m >= 4 && m <= 8) return 'zo'; return ''; }
export const kleedNu = sp => { const m = maand(), L = sp.look; return L.wi && (m >= 9 || m <= 3) ? 'wi' : L.zo && m >= 4 && m <= 8 ? 'zo' : ''; }; // zoals een volwassen vogel er nu uitziet
const KNIK = new Set(['duif', 'ral', 'kraai', 'hoen', 'reiger', 'strandl', 'weide', 'spreeuw']), GRONDEL = new Set(['eend', 'zwaan', 'gans']), GOLF = new Set(['vink', 'mees', 'specht', 'kwik', 'pieper', 'zanger', 'gors', 'lijster', 'klein', 'leeuwerik']);
const a1 = V(0, 0, 0), AANLOOP = new Set(['duikeend', 'zeeeend', 'eider', 'fuut', 'dodaars', 'kuifduik', 'duiker', 'koet', 'zwaan', 'aalscholver', 'alk', 'zaagbek']), KNIKZWEM = new Set(['koet', 'rail']), UITVAL = new Set(['tapuit', 'bijeneter', 'klauw', 'roodb', 'scharrelaar']), THERMIEK = new Set(['roof', 'arend', 'gier', 'wouw', 'ooievaar', 'kraan', 'sperwer', 'valk']);
const ALARM = { weide: .9, steltl: .85, strandl: .7, lijster: .7, gans: .8, eend: .4, ral: .6, kraai: .6, hoen: .7, mees: .4, meeuw: .5, specht: .6, kwik: .8, pieper: .6, roof: .05, uil: 0, duif: 0, reiger: .5 }, DROOG = { ...stijl(BY_ID.aalscholver), arm: .12, hand: -.5, pijl: .35 };
// [kans op lopen, afstand, snelheid, duur eten, pikritme, pauze, bijzonder]
const ETEN = { plevier: [.8, 4, 2.6, .5, 9, 2.2], strand: [.6, 2.5, 1.1, 3, 17, .7, 'naai'], stelt: [.6, 2.4, .7, 2.2, 6, 1.4], ruiter: [.72, 3, 1, 1.2, 9, 1], wulp: [.65, 3, .65, 2.4, 5, 1.6], snip: [.35, 1.2, .35, 3.5, 11, 1.2], kluut: [.85, 4, .75, 2.4, 6, .8, 'zeef'], ibis: [.85, 4, .55, 3, 5, 1, 'zeef'], reiger: [.35, 2.5, .3, 5, 1, 5, 'loert'], roerdomp: [.25, 1.5, .18, 6, 1, 6, 'loert'], kwak: [.3, 1.5, .22, 5, 1, 5, 'loert'], ooievaar: [.75, 5, .7, 1.2, 4, 2], kraan: [.7, 5, .75, 2, 4, 2], gans: [.4, 1.6, .35, 5, 7.5, 1.2], zwaan: [.35, 1.4, .3, 5, 6, 1.4], kievit: [.75, 3.2, 1.5, .5, 9, 2.4], duif: [.6, 1.8, .5, 2, 8, .7], hoen: [.6, 2.4, .55, 2.2, 8, 1], kraai: [.62, 2.6, .55, 1.2, 6, 1.5], spreeuw: [.7, 2, .8, 1.6, 9, .5], lijster: [.68, 2.6, 1.5, .9, 7, 1.7], kwik: [.8, 2.5, 1.2, .5, 11, .7], pieper: [.75, 2, .7, .8, 9, .9], leeuw: [.7, 2, .6, 1, 9, 1], tapuit: [.7, 3.5, 2.2, .4, 9, 2.4], hup: [.6, 1.3, .9, 1.4, 11, .8], loop: [.6, 2.4, .6, 1.5, 6, 1.6], meeuw: [.55, 3, .6, 1, 6, 2.4], ral: [.65, 1.8, .5, 1.4, 8, 1] };
class Vogel {
  constructor(sp, plek, opt = {}) { this.sp = sp; this.kleed = opt.kleed ?? kleedVan(sp); this.m = new BirdMesh(sp, this.kleed); this.S = stijl(sp); this.kijkT = rnd(3); if (uit.g === 'warmte') this.m.heet(true); scene.add(this.m); this.pos = plek.pos.clone(); this.plek = plek; this.vel = V(0, 0, 0); this.kop = rnd(6.28); this.t = rnd(9); this.f = rnd(6.28); this.vt = rnd(9); this.leider = opt.leider; this.off = opt.off; this.vast = opt.vast; this.st = plek.soort === 'lucht' ? 'lucht' : 'zit'; this.doel = null; this.wacht = rnd(1, 5); this.basis = plek.pos.clone(); this.r = maat(sp.cm) * .45; this.rol = this.pitch = this.dein = 0; this.zweef = ZWEEF.has(sp.arch); if (this.st === 'zit') this.zet(); else { this.m.houding('vlucht'); this.hoog = plek.pos.y; this.vel.set(Math.cos(this.kop), 0, -Math.sin(this.kop)).multiplyScalar(this.S.v * .7); } this.duw(); }
  zet() { const p = this.plek; this.st = 'zit'; this.m.om = p.soort === 'stam' && this.sp.arch === 'klever' && Math.random() < .55; this.m.houding({ water: 'water', boom: 'tak', struik: 'tak', riet: 'stengel', stam: 'stam' }[p.soort] ?? 'grond'); if (p.soort === 'water') { this.m.dobber(); this.m.kring.visible = uit.g !== 'warmte'; } this.basis.copy(p.pos); if (p.soort === 'stam') this.kop = p.kop + (this.m.om ? Math.PI : 0); else if (this.sp.fam === 'uil') this.kop = Math.atan2(-(P.z - p.pos.z), P.x - p.pos.x) + rnd(-.7, .7); this.pos.copy(p.pos); this.pitch = this.rol = this.dein = 0; this.balts = null; this.zangvlucht = false; this.open = 0; this.openT = 0; this.m.lijf.rotation.z = 0; }
  duw() { this.m.position.copy(this.pos); this.m.position.y += this.dein; this.m.rotation.set(this.rol, this.kop, this.pitch, 'YZX'); }
  vlucht(doel, dan) {
    const water = this.st === 'zit' && this.plek0 === 'water'; this.st = 'vlieg'; this.doel = doel; this.dan = dan; this.m.houding('vlucht'); this.opT = 0; this.vt = 0; this.f = 2.6; this.pikt = this.poets = this.gr0 = this.duik = 0; this.m.visible = true; this.naar = null; this.balts = null; this.zangvlucht = false; this.dein = 0; this.ren = water && AANLOOP.has(this.sp.arch) ? this.sp.cm > 100 ? 2.6 : 1.4 : 0;
    if (this.vel.length() < 2 || this.ren) { const h = Math.atan2(-(doel.z - this.pos.z), doel.x - this.pos.x), v = this.ren ? 1.5 : 2.2; this.kop = this.kop + Math.atan2(Math.sin(h - this.kop), Math.cos(h - this.kop)) * .75; this.vel.set(Math.cos(this.kop) * v, this.ren ? 0 : this.steil() ? 4.2 : 2.4, -Math.sin(this.kop) * v); } if (water && !this.ren) spat(this.pos, 12, .8);
  }
  steil() { return ['eend', 'hoen', 'snip'].includes(this.sp.arch); }
  opvliegen(ver = false) { // weg van de speler
    if (this.st === 'vlieg') return; if (schuilt({ sp: this.sp, gevonden: this.gevonden, st: 'zit', plek: this.plek, afst: 99 }) && this.afst < 16) meld('gemist', this); this.gevonden = true; this.plek0 = this.plek.soort; const h = Math.atan2(this.pos.z - P.z, this.pos.x - P.x) + rnd(-.8, .8), d = ver ? 260 : rnd(50, 110), nieuw = !ver && this.vast !== 2 && zoekPlek(this.sp, this.pos.x + Math.cos(h) * d, this.pos.z + Math.sin(h) * d, 45, this.plek.gebied); if (nieuw && nieuw.soort !== 'lucht' && nieuw.pos.distanceTo(P) > 30) { this.plek = nieuw; this.vlucht(nieuw.pos, 'zit'); } else this.vlucht(V(this.pos.x + Math.cos(h) * 340, this.pos.y + 45, this.pos.z + Math.sin(h) * 340), 'weg');
    if (Math.random() < (ALARM[this.sp.fam] ?? .3)) roep(this, omgeef(), hoor); if (['duif', 'hoen'].includes(this.sp.arch) && this.afst < 45) geluid.klapper({ vol: .5 / (1 + this.afst / 12), pan: 0, ver: this.afst / 60 }, this.sp.arch === 'duif' ? 6 : 12);
  }
  update(dt) {
    const d = Math.hypot(this.pos.x - P.x, this.pos.z - P.z); this.afst = d; this.t += dt;
    const s = this.sp, m = this.m, stoort = s.flush * (this.mak ?? 1) * (P.laag ? .5 : 1) * (uit.g !== 'oog' && P.snel < .3 ? .6 : 1) * (P.voertuig ? P.snel > 8 ? 1.7 : P.snel > .5 ? 1.1 : .6 : P.fiets ? 1.25 : P.snel > 6 ? 1.5 : P.snel < .3 ? .75 : 1) * (S.spul.jas ? .7 : 1) * (uit.lamp && dag < .3 && d < 40 ? 1.2 : 1) * (inHut() ? .25 : 1); this.onrust = d < stoort * 1.5;
    if (this.st === 'zit') {
      if (d < stoort) { if (this.vast && d < stoort * .9) meld('verstoord', this); this.opvliegen(); for (const b of vogels) if (b !== this && b.sp === s && b.st === 'zit' && b.pos.distanceTo(this.pos) < 16) b.wachtop = rnd(.05, .9); return; }
      if (this.wachtop) { this.wachtop -= dt; if (this.wachtop <= 0) { this.wachtop = 0; this.opvliegen(); return; } }
      if (d < 160) { if ((this.kijkT -= dt) < 0) { this.kijkT = rnd(.5, s.cm < 25 ? 1.9 : 3.6); m.draaiDoel = this.onrust || d < stoort * (s.fam === 'uil' ? 5 : 1.7) ? Math.sign(Math.sin(Math.atan2(-(P.z - this.pos.z), P.x - this.pos.x) - this.kop)) * (s.fam === 'uil' ? .9 : .5) : Math.random() < .35 ? 0 : rnd(-.9, .9); } }
      m.lijf.rotation.z = 0; this.zitten(dt); if (s.id === 'roerdomp' && this.st === 'zit') { const w = d < 30 ? 1 : 0; this.paal = (this.paal ?? 0) + (w - (this.paal ?? 0)) * Math.min(1, dt * 1.2); if (w) { this.naar = null; this.wacht = Math.max(this.wacht, 1.5); m.draaiDoel = 0; m.pik(0); } m.lijf.rotation.z = this.paal * .85 + Math.sin(this.t * 1.1) * .03 * this.paal; } /* paalhouding: snavel omhoog, meewiegend met het riet */ if (this.st !== 'zit') { this.duw(); return; } if (d < 160) { this.gedrag(dt); m.leef(dt); }
    } else if (this.st === 'vlieg') this.reizen(dt); else this.zweven(dt, d);
    this.duw();
  }
  zitten(dt) {
    const s = this.sp, m = this.m, p = this.plek.soort, a = s.arch, nat = weer.regen; this.wacht -= dt * (1 - .6 * nat);
    if (nat > .3 && this.afst < 120) { // regen: zangvogels de boom in, de rest blijft stil en schudt zich af
      if (s.cm < 27 && p === 'grond' && !this.vast && !this.droogT && Math.random() < dt * .12) { this.droogT = 1; const t = W.bomenBij(this.pos.x, this.pos.z, 40).filter(t => t.t !== 'riet')[0], n = t && W.bomenG.zitplek(t, rnd(6.28), Math.random); if (n) { this.plek0 = p; this.plek = { ...this.plek, soort: 'boom', boom: t, pos: n }; this.vlucht(n, 'zit'); return; } }
      if (!(this.schudT > 0) && p !== 'stam' && Math.random() < dt * .07) this.schudT = .55; } else this.droogT = 0;
    if (this.schudT > 0) { this.schudT -= dt; m.lijf.rotation.x = Math.sin(this.t * 62) * .16 * Math.min(1, this.schudT * 5); if (this.schudT <= 0) m.lijf.rotation.x = 0; }
    if (p === 'water') {
      if (this.duik) { this.duik -= dt; const k = this.duik; if (k > 5 && !this.sprong) { this.sprong = 1; } if (m.visible && k < 5 && k > .5) spat(this.pos, 8, .5); m.visible = !(k > .5 && k < 5); this.dein = k > 5 ? Math.sin((5.6 - k) / .6 * 3.14) * m.kit.schaal * .22 : 0; this.pitch = k > 5 ? -(5.6 - k) * 1.9 : 0; if (this.duik <= 0) { this.duik = this.sprong = 0; m.visible = true; this.pitch = this.dein = 0; this.wacht = rnd(5, 14); } }
      else if (this.wacht < 0) { if (s.duik && Math.random() < .4) this.duik = 5.6; else { const h = this.kop + rnd(-1.6, 1.6), x = this.basis.x + Math.cos(h) * rnd(12), z = this.basis.z - Math.sin(h) * rnd(12); if (grond(x, z) < peil(x, z) - .14) this.naar = [x, z]; } this.wacht = rnd(4, 12); }
      const vaart = this.stap(dt, .35 + s.cm / 170); this.pos.y = peil(this.pos.x, this.pos.z) + .012 + Math.sin(tijd * 1.4 + this.f) * .008; m.lijf.rotation.z = Math.sin(tijd * 1.1 + this.f) * .02; if (m.kring) { m.kring.visible = !this.duik && !(this.gr0 > 0) && uit.g !== 'warmte'; m.kring.position.y = .012 - (this.pos.y - peil(this.pos.x, this.pos.z)); } if (KNIKZWEM.has(a) && vaart) m.steek = .5 + .5 * Math.sin(this.t * 6.5);
    } else if (['grond', 'slik', 'vloedlijn', 'oever'].includes(p)) this.scharrelen(dt, p);
    else if (p === 'stam') { // schokkerig omhoog, met de staart als steun; de boomklever ook omlaag
      if (this.wacht < 0) { this.klim = this.m.om ? -rnd(.3, 1.1) : a === 'kruiper' ? rnd(.4, 1.5) : rnd(-.15, .9); this.wacht = a === 'kruiper' ? rnd(1.2, 3) : rnd(2, 6); if (s.fam === 'specht' && Math.random() < .5) this.hak = rnd(.6, 2.4); }
      if (Math.abs(this.klim ?? 0) > .03) { const T = .28, u = (this.t % T) / T, v = u < .45 ? 1 : 0, q = Math.sign(this.klim) * dt * v * (.16 + s.cm * .012); this.klim -= q; this.pos.y = cl(this.pos.y + q, this.plek.min, this.plek.max); m.lijf.rotation.z = v ? Math.sin(u / .45 * 3.14) * .07 : 0; if (this.pos.y >= this.plek.max - .05 && this.klim > 0 && !this.vast) this.klim = 0; }
      else if (this.hak > 0) { this.hak -= dt; const k = Math.max(0, Math.sin(this.t * 24)); m.lijf.rotation.z = -k * .1; m.steek = k * .9; } else m.steek = 0;
    } else {
      if (s.cm > 45 && p !== 'paal') m.lijf.rotation.z = Math.sin(this.t * .9) * .015;
      if (this.wacht < 0) { this.wacht = s.cm < 20 ? rnd(.9, 4) : rnd(3, 11); const q = Math.random(); if (s.cm < 24 && this.plek.boom && q < .38 && !this.zb && this.afst < 90) { const n = W.bomenG.zitplek(this.plek.boom, rnd(6.28), Math.random); if (n && n.distanceTo(this.pos) > .25 && n.distanceTo(this.pos) < 4.5) { this.plek = { ...this.plek, pos: n }; this.vlucht(n, 'zit'); this.hup = 1; return; } } this.kopDoel = this.kop + (Math.random() < .5 ? rnd(-.7, .7) : 3.1 + rnd(-.4, .4)); this.wip = .22; if (q > .95 && s.z < 4 && !this.vast) { const n = zoekPlek(s, this.pos.x, this.pos.z, 28, this.plek.gebied); if (n && n.soort !== 'lucht' && n.pos.distanceTo(P) > s.flush * 1.2) { this.plek = n; this.vlucht(n.pos, 'zit'); return; } } if (UITVAL.has(a) && q > .5 && q < .8 && this.afst < 110) { const h = rnd(6.28), r = rnd(3, 9); this.vlucht(V(this.pos.x + Math.cos(h) * r, this.pos.y + rnd(-.6, 2.6), this.pos.z + Math.sin(h) * r), 'hap'); return; } }
      if (this.kopDoel !== undefined) { const e = Math.atan2(Math.sin(this.kopDoel - this.kop), Math.cos(this.kopDoel - this.kop)), snel = s.cm < 25 ? 22 : 6; if (Math.abs(e) < .04) this.kopDoel = undefined; else this.kop += e * Math.min(1, dt * snel); } if (this.wip > 0) { this.wip -= dt; if (s.cm < 25) this.dein = Math.max(0, Math.sin(this.wip / .22 * 3.14)) * m.kit.schaal * .13; else this.wip = 0; } else this.dein = 0;
      if (a === 'aalscholver' && ['paal', 'rots', 'dak'].includes(p) || a === 'aalscholver' && this.vast) { if (this.droog === undefined) this.droog = Math.random() < .55 ? rnd(12, 60) : -rnd(10, 40); this.droog -= Math.sign(this.droog) * dt; if (Math.abs(this.droog) < .1) this.droog = this.droog > 0 ? -rnd(15, 50) : rnd(15, 60); this.openDoel = this.droog > 0 ? 1 : 0; }
    }
  }
  bodem(x = this.pos.x, z = this.pos.z) { return Math.max(vloer(x, z), peil(x, z) - Math.min(.1, this.m.kit.been * this.m.kit.schaal * .55)); } // waden tot halverwege de poten, nooit dieper
  scharrelen(dt, p) { // ieder zoekt zijn eten op zijn eigen manier
    const s = this.sp, m = this.m, g = ETEN[s.arch] ?? ETEN[s.fam] ?? (s.cm < 24 ? ETEN.hup : ETEN.loop), hip = s.cm < 24 && !s.rent && !['kwik', 'pieper', 'strandl', 'steltl'].includes(s.fam) && !['plevier', 'strand', 'ruiter'].includes(s.arch);
    if (this.wacht < 0) { if (Math.random() < g[0]) { const h = this.kop + (Math.random() < .75 ? rnd(-.9, .9) : rnd(-3, 3)), l = rnd(g[1] * .5, g[1]), x = this.pos.x + Math.cos(h) * l, z = this.pos.z - Math.sin(h) * l, y = grond(x, z), ver = Math.hypot(x - this.basis.x, z - this.basis.z) > (SCHUIL.has(s.id) ? 3 : 9); if (ver) this.naar = [this.basis.x + rnd(-3, 3), this.basis.z + rnd(-3, 3)]; else if (y > (p === 'grond' ? .15 : -.12) && !W.botst(x, z, .3, y)) this.naar = [x, z]; this.wacht = rnd(g[5] * .6, g[5] * 1.5); } else { this.pikt = this.piktT = rnd(g[3] * .5, g[3] * 1.4); this.wacht = this.pikt + rnd(g[5] * .4, g[5]); } if (dag > .5 && SCHUIL.has(s.id)) this.wacht *= 3; }
    const ox = this.pos.x, oz = this.pos.z, loopt = this.stap(dt, g[2]), op = m.stap(loopt ? Math.hypot(this.pos.x - ox, this.pos.z - oz) : 0, hip, KNIK.has(s.fam)); this.pos.y = this.bodem(); this.dein = op; if (loopt && weer.wit > .4 && this.afst < 45 && Math.hypot(this.pos.x - (this.sx ?? 0), this.pos.z - (this.sz ?? 0)) > s.cm * .0035 + .03) { this.sx = this.pos.x; this.sz = this.pos.z; spoor(this.pos.x, this.pos.z, this.kop, s.cm * .0011 + .008, this.sk = -(this.sk ?? 1), 1); } if (s.id === 'bokje') { this.dein += (.5 + .5 * Math.sin(this.t * 7.5)) * m.kit.schaal * .07; } // het bokje veert onder het lopen en eten steeds op en neer
    if (g[6] === 'zeef' && (loopt || this.pikt > 0)) { m.pik(.9); m.draaiDoel = Math.sin(this.t * 4.2) * .75; this.pikt -= dt; } // kluut en lepelaar maaien met de snavel
    else if (g[6] === 'loert') { if (this.pikt > 0) { this.pikt -= dt; const u = 1 - this.pikt / this.piktT; m.pik(u < .75 ? ss(0, .4, u) * .35 : u < .82 ? 1 : ss(1, .84, u)); m.steek = u > .74 && u < .9 ? 1 : 0; } else m.pik(0); } // reiger: loeren en toeslaan
    else if (this.pikt > 0 && (!loopt || g[6] === 'naai')) { this.pikt -= dt; m.pik(ss(-.35, .6, Math.sin(this.t * g[4]))); } else m.pik(0);
    if (['kwik'].includes(s.fam) || s.id === 'oeverloper') m.lijf.rotation.z = Math.sin(this.t * 13) * .06 * (loopt ? .5 : 1);
  }
  gedrag(dt) { // poetsen, zingen, grondelen, strekken, wippen
    const m = this.m, s = this.sp, rustig = !this.naar && !(this.pikt > 0) && !this.duik && !(this.gr0 > 0) && !(this.openT > 0) && !this.onrust;
    if (this.poets > 0) { this.poets -= dt; const k = Math.min(1, this.poets * 2, (this.poetsT - this.poets) * 2); m.draaiDoel = this.poetsK * 1.25 * k; m.pik(k * (.32 + .1 * Math.sin(this.t * 14))); if (this.poets <= 0) { m.pik(0); m.draaiDoel = 0; } } else if (rustig && this.afst < 90 && Math.random() < dt * .035) { this.poets = this.poetsT = rnd(3, 7); this.poetsK = Math.random() < .5 ? 1 : -1; }
    if (tijd < (this.zingtTot ?? -1) && !(this.poets > 0)) { m.steek = .4 + .35 * Math.sin(this.t * 38); m.lijf.rotation.z += this.zingtZang ? .1 : .03; m.draaiDoel = 0; }
    if (this.gr0 > 0) { this.gr0 -= dt; const k = Math.min(1, this.gr0 * 1.6, (this.grT - this.gr0) * 1.6); if (s.arch === 'eend' && s.cm < 65) { this.pitch = -1.3 * k + Math.sin(this.t * 7) * .05 * k; m.lijf.position.y = -.05 * k * m.kit.schaal; } else m.pik(k); if (this.gr0 <= 0) { this.pitch = 0; m.lijf.position.y = 0; m.pik(0); } } else if (GRONDEL.has(s.arch) && !s.duik && this.plek.soort === 'water' && Math.random() < dt * .05) { this.gr0 = this.grT = rnd(3, 6); this.naar = null; this.poets = 0; }
    if (['tapuit', 'roodb', 'winterk'].includes(s.arch) && this.t % 3.1 < .35) m.lijf.rotation.z += Math.sin(this.t * 26) * .06; if (s.fam === 'ral' && this.t % 1.7 < .25) m.lijf.rotation.z += Math.sin(this.t * 24) * .035;
    // vleugels strekken, klapperen of drogen
    if (this.openT > 0) { this.openT -= dt; this.openDoel = this.openT > 0 ? 1 : 0; } else if (rustig && s.cm > 28 && this.afst < 80 && this.plek.soort !== 'stam' && Math.random() < dt * .008) this.openT = rnd(1.4, 2.6); if (this.openDoel === undefined && !this.open) return; this.open = (this.open ?? 0) + ((this.openDoel ?? 0) - (this.open ?? 0)) * Math.min(1, dt * 6); if (this.open < .03 && !this.openDoel) { this.open = 0; this.openDoel = undefined; m.open(0); return; }
    m.open(this.open); const droog = this.droog > 0; vleugelstand(m, droog ? DROOG : this.S, droog ? 1.5 : this.t * this.S.hz * 3.4, droog ? 0 : this.plek.soort === 'water' ? .85 : .55, 1 - this.open); if (!droog) m.lijf.rotation.z += .28 * this.open;
  }
  stap(dt, v) { if (!this.naar) return false; const dx = this.naar[0] - this.pos.x, dz = this.naar[1] - this.pos.z, l = Math.hypot(dx, dz); if (l < .15) { this.naar = null; return false; } const h = Math.atan2(-dz, dx); this.kop += Math.atan2(Math.sin(h - this.kop), Math.cos(h - this.kop)) * Math.min(1, dt * 5); this.pos.x += dx / l * v * dt; this.pos.z += dz / l * v * dt; return true; }
  // ───── vliegen ─────
  // stuur naar snelheid 'wil', met een echte bocht: hoe scherper en sneller, hoe schuiner
  koers(dt, wil, bocht) {
    const v0 = Math.max(.5, Math.hypot(this.vel.x, this.vel.z)); this.vel.lerp(wil, 1 - Math.exp(-dt * (bocht ?? this.S.bocht))); this.pos.addScaledVector(this.vel, dt); const h = Math.atan2(-this.vel.z, this.vel.x), dh = Math.atan2(Math.sin(h - this.kop), Math.cos(h - this.kop)), draai = dh * Math.min(1, dt * 8); this.kop += draai;
    this.om = (this.om ?? 0) + (draai / Math.max(dt, .004) - (this.om ?? 0)) * Math.min(1, dt * 5); const rol = -cl(Math.atan(this.om * v0 / 9.8), -1.05, 1.05); this.rol += (rol - this.rol) * (1 - Math.exp(-dt * 6)); const p = Math.atan2(this.vel.y, v0) * .75; this.pitch += (cl(p, -.9, .7) - this.pitch) * (1 - Math.exp(-dt * 7));
  }
  // slaan, zweven of vleugels dicht. kr: gewenste kracht (0 = alleen zweven) · rem: landen (0…1)
  slag(dt, kr = 1, rem = 0, pijl = 0, spreid) {
    const S = this.S, op = this.opT < 1.3 && this.st === 'vlieg' ? 1 - this.opT / 1.3 : 0; let k = kr, dicht = 0, g = 0; this.vt += dt;
    if (kr > .3 && !rem && !op && !this.hup) { const u = (this.vt % S.T) / S.T; if (S.pat === 'golf') { dicht = ss(S.f, S.f + .1, u) * ss(1, .9, u); k = kr * (1 - dicht); g = S.golf * (u < S.f ? -Math.cos(u / S.f * 3.1416) : Math.cos((u - S.f) / (1 - S.f) * 3.1416)); this.pitch += (u < S.f ? 1 : -1) * S.golf * dt * 1.6; } else if (S.pat === 'glij') k = kr * (ss(0, .1, u) - ss(S.f, S.f + .14, u)); }
    this.kr = (this.kr ?? k) + (k - (this.kr ?? k)) * Math.min(1, dt * 9); const kk = S.pat === 'golf' ? k : this.kr, w = S.hz * 6.2832 * (1 + op * .28 + rem * .15); this.f += dt * w * (kk > .08 ? 1 : .35); this.dein += ((g + deining(S, this.f, kk)) - this.dein) * Math.min(1, dt * 18);
    if (rem) this.pitch += (.7 * rem - this.pitch) * Math.min(1, dt * 9 * rem); if (op && !this.ren) this.pitch += op * dt * 2.2; const L = Math.min(1.25, kk * (1 + op * .22 + rem * .2)); this.m.slaat(this.f, L, dicht, pijl, rem); this.m.landing(rem); this.m.stuur(Math.max(spreid ?? S.sp * (1 - kk) + .12, rem, op * .7), -this.rol * .35 + (S.sp && this.sp.arch === 'wouw' ? Math.sin(this.t * 1.3) * .4 : 0), -rem * .45 - op * .12); this.kijkVlucht(dt);
  }
  kijkVlucht(dt) { const m = this.m; if (this.afst > 130) return; m.draaiDoel = this.st === 'lucht' ? cl((this.om ?? 0) * -.8, -.6, .6) : 0; m.buk = this.zoekt ? .75 : 0; m.steek = tijd < (this.zingtTot ?? -1) ? .5 : 0; m.leef(dt); }
  reizen(dt) { // van A naar B: opstijgen, kruisen, afremmen en landen
    this.opT += dt; const S = this.S, to = a1.copy(this.doel).sub(this.pos), l = to.length();
    if (this.ren > 0) { this.ren -= dt; const v = Math.min(S.v * .8, 1.5 + (this.opT) * S.v * .42); to.y = 0; to.normalize().multiplyScalar(v); this.koers(dt, to, 2); this.pos.y = Math.max(.1 + this.opT * .06, .05); this.pitch = .16; this.rol = 0; this.slag(dt, 1); this.m.landing(.55); const f = this.m.vPoot.morphTargetInfluences; if (f) { f[0] = Math.max(0, Math.sin(this.opT * 26)); f[1] = Math.max(0, -Math.sin(this.opT * 26)); } if ((this.spT = (this.spT ?? 0) - dt) < 0 && grond(this.pos.x, this.pos.z) < 0) { this.spT = .11; spat(this.pos, 5, .7); } if (grond(this.pos.x, this.pos.z) > -.05) this.ren = 0; if (this.ren <= 0) this.vel.y = 2.2; return; }
    if (this.dan === 'hap') { to.normalize().multiplyScalar(Math.min(S.v * .8, 2.5 + l * 1.4)); this.koers(dt, to, 6); this.slag(dt, 1); if (l < .7 || this.opT > 3) this.vlucht(this.plek.pos, 'zit'); return; }
    const zit = this.dan === 'zit', snel = S.v * (zit ? .82 : 1) * Math.min(1, .3 + this.opT / 1.9), sn = zit ? Math.min(snel, Math.max(this.hup ? 1.6 : .9, l * (this.r > .25 ? .75 : 1.05))) : snel; if (zit && l > 16) to.y += Math.min(6, l * .16); else if (zit && this.plek.soort === 'paal' && l > 3) to.y -= .8; if (this.steil() && this.opT < .8) to.y = Math.max(to.y, l * .8);
    to.normalize().multiplyScalar(sn); this.koers(dt, to, this.hup ? 7 : l < 9 && zit ? 4.5 : S.bocht); this.pos.y = Math.max(this.pos.y, grond(this.pos.x, this.pos.z) + .3 * Math.min(1, l)); const w = this.plek.soort === 'water' && zit, rem = zit ? cl(1 - l / (this.hup ? .7 : 1.6 + this.r * 5)) : 0; if (rem) this.rol *= 1 - Math.min(1, dt * 6); this.slag(dt, l < 26 && l > 6 && zit && S.pat !== 'golf' && this.r > .12 ? .12 : 1, rem);
    if (zit && l < .2 + this.r * .4) { const d = this.r > .12 && !w; this.pos.copy(this.doel); this.hup = 0; this.m.landing(0); if (w) spat(this.pos, 14, 1); this.zet(); if (d && this.sp.cm > 24) { this.openT = .5; this.open = 1; } } else if (!zit && l < 20) this.klaar = true;
  }
  zweven(dt, d) { // lucht: trekken, cirkelen, bidden, laag jagen, zangvlucht
    const s = this.sp, S = this.S;
    if (this.leider) return this.volgen(dt); if (this.trek) { a1.copy(this.trek).setLength(S.v * .85); a1.y = this.trek.y + Math.sin(this.t * .3) * .3; this.koers(dt, a1, .6); this.slag(dt, S.pat === 'glij' ? .9 : 1); if (d > 420) this.klaar = true; return; }
    const gy = Math.max(0, grond(this.pos.x, this.pos.z)), a = s.arch; this.zoekt = false;
    if (a === 'leeuw' || a === 'pieper') return this.zangvluchtje(dt, gy);
    if (s.bid || a === 'stern' || a === 'ijsvogel') { if (this.bidden(dt, gy)) return; }
    if (THERMIEK.has(a) && s.id !== 'aalscholver') return this.thermiek(dt, gy); if (a === 'storm' || a === 'stormv') return this.scheren(dt);
    const zw = s.fam === 'zwaluw', laag = zw || s.fam === 'nacht' || s.fam === 'uil' || a === 'kiek', sn = S.v * (laag && !zw ? .8 : .88);
    if (!this.doel || Math.hypot(this.doel.x - this.pos.x, this.doel.z - this.pos.z) < 7 + sn * .3 || (this.dT -= dt) < 0) { this.dT = 9; this.hk = (this.hk ?? rnd(6)) + (zw ? rnd(.5, 2.8) : laag ? rnd(.35, .9) : rnd(.5, 1)) * (this.kant ??= Math.random() < .5 ? 1 : -1); if (Math.random() < .12) this.kant *= -1; const r = zw ? rnd(10, 46) : laag ? rnd(26, 60) : rnd(24, 48); this.doel = V(this.basis.x + Math.cos(this.hk) * r, 0, this.basis.z + Math.sin(this.hk) * r); if (zw) this.hoog = rnd(1.2, a === 'gierzw' ? 34 : 9); this.zwl = laag ? rnd(2.2, 5) : 0; }
    this.doel.y = zw ? gy + this.hoog : laag ? gy + this.zwl : Math.max(this.hoog, gy + 9) + Math.sin(this.t * .23) * 3; this.zoekt = laag && !zw; a1.copy(this.doel).sub(this.pos).setLength(sn); this.koers(dt, a1); if (this.pos.y < gy + 1) this.pos.y += (gy + 1 - this.pos.y) * Math.min(1, dt * 4); this.slag(dt, this.vel.y < -1.6 && S.pat === 'glij' ? .1 : 1);
  }
  volgen(dt) { // in een groep: V-vorm voor ganzen, zwanen en kraanvogels, een losse wolk voor de rest
    const L = this.leider; if (L.klaar) { this.klaar = true; return; } const c = Math.cos(L.kop), s = Math.sin(L.kop), o = this.off, w = o[3] ?? .3, t = tijd * .5 + this.t; const x = o[0] + Math.sin(t * .9) * w, y = o[1] + Math.sin(t * .7 + 1) * w * .5, z = o[2] + Math.sin(t * .6 + 2) * w; a1.set(L.pos.x + x * c + z * s, L.pos.y + y, L.pos.z - x * s + z * c).sub(this.pos); const l = a1.length(); if (l > 30) { this.pos.add(a1); a1.set(0, 0, 0); } a1.multiplyScalar(1.4).add(L.vel); this.koers(dt, a1.clampLength(0, this.S.v * 1.7), 3.2); this.slag(dt, 1);
  }
  thermiek(dt, gy) { // rondjes op warme lucht, met stijve vleugels steeds hoger, daarna een lange glijvlucht
    const S = this.S, v = S.v * .85; if (this.th === undefined) { this.th = Math.random() * 20; this.kant = Math.random() < .5 ? 1 : -1; this.R = rnd(13, 26) * (S.hz < 3 ? 1.35 : 1); this.top = this.hoog + rnd(12, 40); this.mid = [this.basis.x, this.basis.z]; }
    if (this.glijd > 0) { this.glijd -= dt; a1.set(this.mid[0] - this.pos.x, 0, this.mid[1] - this.pos.z); const l = a1.length(); a1.setLength(v * 1.15); a1.y = this.pos.y > Math.max(gy + 14, this.hoog * .8) ? -1.1 : .3; this.koers(dt, a1); this.slag(dt, this.pos.y < gy + 14 ? 1 : .02, 0, .3, .15); if (l < this.R * 1.2) this.glijd = 0; return; }
    const dx = this.pos.x - this.mid[0], dz = this.pos.z - this.mid[1], l = Math.hypot(dx, dz) || 1, e = cl((l - this.R) / this.R, -1, 1), k = this.kant; a1.set(-dz / l * k - dx / l * e, 0, dx / l * k - dz / l * e).setLength(v); this.th -= dt; const slaat = this.th < 0 && this.th > -1.6; if (this.th < -1.6) this.th = rnd(9, 24); a1.y = this.pos.y < gy + 10 ? 1.6 : this.pos.y < this.top ? .75 : 0; this.koers(dt, a1, 3); this.slag(dt, slaat || this.pos.y < gy + 10 ? 1 : .02, 0, 0, S.sp + .25); this.zoekt = true;
    if (this.pos.y >= this.top - .5) { const h = rnd(6.28), r = rnd(30, 80); this.mid = [this.basis.x + Math.cos(h) * r, this.basis.z + Math.sin(h) * r]; this.glijd = 14; this.top = this.hoog + rnd(10, 40); }
  }
  bidden(dt, gy) { // stil in de wind hangen, dan duiken
    const s = this.sp, water = s.arch === 'stern' || ['visarend', 'jan-van-gent', 'ijsvogel'].includes(s.id); this.bt = (this.bt ?? rnd(3, 8)) - dt;
    if (this.st2 === 'bid') { this.zoekt = true; const h = Math.atan2(Math.sin(1.1 - this.kop), Math.cos(1.1 - this.kop)); this.vel.multiplyScalar(1 - Math.min(1, dt * 3)); this.pos.addScaledVector(this.vel, dt); this.kop += h * Math.min(1, dt * 1.6); this.rol *= 1 - Math.min(1, dt * 5); this.pitch += (.42 - this.pitch) * Math.min(1, dt * 4); this.f += dt * this.S.hz * 7.4; this.m.slaat(this.f, .62, 0, 0, .25); this.m.stuur(1, Math.sin(this.t * 3.1) * .12, -.4); this.dein = 0; this.kijkVlucht(dt); if (this.bt < 0) { const g = grond(this.pos.x, this.pos.z); this.st2 = (water ? g < -.25 : g > .1) && Math.random() < .55 ? 'duik' : ''; this.bt = rnd(5, 11); } return true; }
    if (this.st2 === 'duik') { this.vel.x *= 1 - dt * 1.5; this.vel.z *= 1 - dt * 1.5; this.vel.y = Math.max(this.vel.y - 13 * dt, -15); this.pos.addScaledVector(this.vel, dt); this.pitch += (-1.25 - this.pitch) * Math.min(1, dt * 6); this.rol *= 1 - Math.min(1, dt * 6); this.dein = 0; this.m.slaat(this.f, 0, .55, .7); this.m.stuur(.1); const b = water ? .05 : gy + .5; if (this.pos.y < b) { this.pos.y = b; if (water) { spat(this.pos, 26, 1.5); this.m.visible = false; this.onder = .45; this.st2 = 'onder'; } else { this.st2 = ''; this.vel.set(Math.cos(this.kop) * 4, 5, -Math.sin(this.kop) * 4); } } return true; }
    if (this.st2 === 'onder') { if ((this.onder -= dt) < 0) { this.m.visible = true; this.st2 = ''; this.vel.set(Math.cos(this.kop) * 3, 5.5, -Math.sin(this.kop) * 3); this.pitch = .6; spat(this.pos, 14, 1); } return true; }
    if (this.bt < 0 && this.pos.y > gy + 4) { this.st2 = 'bid'; this.bt = rnd(3, 8); } return false;
  }
  scheren(dt) { // pijlstormvogels: schuin over de golven, zonder te slaan
    const S = this.S; this.hk ??= rnd(6.28); const w = Math.sin(this.t * .62), x = this.basis.x - this.pos.x, z = this.basis.z - this.pos.z; if (Math.hypot(x, z) > 60) { const h = Math.atan2(z, x); this.hk += Math.atan2(Math.sin(h - this.hk), Math.cos(h - this.hk)) * dt * .8; } const h = this.hk + w * .7; a1.set(Math.cos(h), 0, Math.sin(h)).multiplyScalar(S.v); a1.y = (1.2 + 3.2 * (.5 + .5 * Math.sin(this.t * 1.24)) - this.pos.y) * 1.4; this.koers(dt, a1, 2.4); this.rol += -Math.cos(this.t * .62) * dt * 3.2; this.slag(dt, 1);
  }
  zangvluchtje(dt, gy) { // leeuwerik en pieper: klimmend zingen, hangen, en als een parachute omlaag
    const veld = this.sp.arch === 'leeuw', T = veld ? 46 : 11, top = veld ? 34 : 13, u = ((this.zv = (this.zv ?? rnd(T)) + dt) % T) / T, h = u < .3 ? ss(0, .3, u) : u < .72 && veld ? 1 : 1 - ss(veld ? .72 : .34, .98, u), y = gy + 1.2 + h * top, r = veld ? 7 : 5, w = this.zv * (veld ? .5 : .9), daalt = u > (veld ? .72 : .36); this.zangvlucht = true; a1.set(this.basis.x + Math.cos(w) * r - this.pos.x, y - this.pos.y, this.basis.z + Math.sin(w) * r - this.pos.z).multiplyScalar(1.3).clampLength(0, 6); this.koers(dt, a1, 3); this.rol *= .8;
    if (daalt && !veld) { this.pitch = .12; this.dein = 0; this.m.slaat(0, 0, 0, 0, .9); this.m.stuur(1, 0, .5); this.kijkVlucht(dt); } else { this.pitch = .18; this.dein = 0; this.f += dt * this.S.hz * 6.9; this.m.slaat(this.f, .8); this.m.stuur(.8); this.kijkVlucht(dt); }
  }
  weg() { this.m.weg(); }
}
// ───── opspattend water ─────
const SN = 160, sp3 = new Float32Array(SN * 3).fill(-99), sv = [], spG = new THREE.BufferGeometry(); spG.setAttribute('position', new THREE.BufferAttribute(sp3, 3)); const spatten = new THREE.Points(spG, new THREE.PointsMaterial({ color: 0xf2f8fa, size: .07, transparent: true, opacity: .85, depthWrite: false })); spatten.frustumCulled = false; scene.add(spatten); let spI = 0;
function spat(p, n, k) { if (Math.hypot(p.x - P.x, p.z - P.z) > 140) return; for (let i = 0; i < n; i++) { const j = spI = (spI + 1) % SN, h = rnd(6.28), v = rnd(.3, 1.3) * k; sp3[j * 3] = p.x + Math.cos(h) * .1; sp3[j * 3 + 1] = .06; sp3[j * 3 + 2] = p.z + Math.sin(h) * .1; sv[j] = [Math.cos(h) * v, rnd(.8, 2.6) * k, Math.sin(h) * v]; } }
function spatStap(dt) { let aan = false; for (let j = 0; j < SN; j++) { const v = sv[j]; if (!v) continue; aan = true; v[1] -= 9.8 * dt; for (let q = 0; q < 3; q++) sp3[j * 3 + q] += v[q] * dt; if (sp3[j * 3 + 1] < 0) { sv[j] = null; sp3[j * 3 + 1] = -99; } } if (aan) spG.attributes.position.needsUpdate = true; }
const omgeef = () => { const s = SEIZOEN[seizoen()], g = zone(P.x, P.z); return { x: P.x, y: P.y, z: P.z, yaw: P.yaw, maand: maand(), uur: S.uur, op: s.op, neer: s.neer, bos: g === 'bos' || g === 'naald', doof: spel.pauze || spel.titel || P.voertuig && Math.abs(P.voertuig.v) > 7, t: tijd, regen: weer.regen }; }, hoor = (v, d, h) => meld('hoor', v, d, h);
export const inHut = () => Math.abs(P.x - 150) < 3.2 && Math.abs(P.z + 262) < 2.4 && !P.voertuig;
// Zoek een geschikte plek voor een soort rond (x,z). Geeft {pos, soort, gebied}
function zoekPlek(sp, x, z, r, alleen) {
  const opt = sp.plekken.filter(p => !alleen || p[0] === alleen); if (!opt.length) return null;
  for (let i = 0; i < 26; i++) {
    const [g, s] = kies(opt), a = rnd(6.28), d = Math.sqrt(Math.random()) * r, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (Math.abs(X) > HALF - 8 || Math.abs(Z) > HALF - 8) continue; const uitz = (p, e = {}) => ({ pos: p, soort: s, gebied: g, ...e }), h = grond(X, Z), q = zone(X, Z);
    if (s === 'boom' || s === 'struik') { const t = kies(W.bomenBij(X, Z, 16).filter(t => (s === 'struik') === (t.t === 'struik') && zone(t.x, t.z) === g)); if (!t) continue; const naar = Math.atan2(P.z - t.z, P.x - t.x) + rnd(-1.1, 1.1);  return uitz(W.bomenG.zitplek(t, naar, Math.random), { boom: t }); }
    if (s === 'stam') { const t = kies(W.bomenBij(X, Z, 18).filter(t => t.t !== 'struik' && (t.t !== 'wilg' || g === 'rivier') && zone(t.x, t.z) === g)); if (!t) continue; const naar = Math.atan2(P.z - t.z, P.x - t.x) + rnd(-1, 1), y = t.y + rnd(1.8, 4.6) * t.s, rr = t.sr * .82 + .1 * maat(sp.cm); return uitz(V(t.x + Math.cos(naar) * rr, y, t.z + Math.sin(naar) * rr), { boom: t, kop: Math.PI - naar, min: t.y + 1.2, max: t.y + 5.5 * t.s }); }
    if (s === 'dak') { const p = W.daken.filter(p => Math.hypot(p.x - x, p.z - z) < Math.max(r, 60) && (g === 'stad') === (zone(p.x, p.z) === 'stad')); if (!p.length) continue; return uitz(kies(p).clone()); }
    if (s === 'paal') { const p = W.palen.filter(p => Math.hypot(p.x - X, p.z - Z) < 30 && zone(p.x, p.z) === g); if (!p.length) continue; return uitz(kies(p).clone()); }
    if (g === 'weiland' && (s === 'water' || s === 'oever')) { const l = kies(sloten.filter(q => Math.abs(q.x - X) < 50 && Z > q.z0 + 8 && Z < q.z1 - 8)); if (!l || slootDip(l.x, Z) < .8) continue; const kant = Math.random() < .5 ? -1 : 1; if (s === 'water') return uitz(V(l.x + rnd(-.4, .4), peil(l.x, Z) + .012, Z)); const X2 = l.x + kant * 1.7; return uitz(V(X2, Math.max(grond(X2, Z), peil(X2, Z) - .05), Z)); }
    if (q !== g && !(s === 'oever' && (q === 'plas' || q === 'riet'))) continue;
    if (s === 'lucht') return uitz(V(X, Math.max(h, 0) + (sp.fam === 'zwaluw' ? rnd(3, 12) : sp.fam === 'roof' ? rnd(16, 42) : rnd(9, 22)), Z));
    if (s === 'riet') { const p = W.rietrand.filter(p => Math.hypot(p[0] - X, p[1] - Z) < 26); if (p.length) { const [a, b] = kies(p); return uitz(V(a, Math.max(grond(a, b), -.5) + rnd(1.75, 2.25), b)); } continue; }
    if (s === 'water') { if (h < (g === 'riet' || g === 'wad' ? -.14 : -.5)) return uitz(V(X, .03, Z)); continue; }
    if (s === 'slik') { if (h > -.1 && h < .5) return uitz(V(X, h, Z)); continue; }
    if (s === 'vloedlijn') { if (h > -.05 && h < .65) return uitz(V(X, h, Z)); continue; }
    if (s === 'oever' && g === 'riet' && SCHUIL.has(sp.id)) { const p = W.rietrand.filter(p => Math.hypot(p[0] - X, p[1] - Z) < 26); if (p.length) { let [a, b] = kies(p), y = grond(a, b); for (let k = 0; k < 34 && y < .02; k++) { const gx = grond(a + 1, b) - grond(a - 1, b), gz = grond(a, b + 1) - grond(a, b - 1), l = Math.hypot(gx, gz) || 1; a += gx / l * .6; b += gz / l * .6; y = grond(a, b); } if (y > -.03 && y < .4 && !W.botst(a, b, .4, y)) return uitz(V(a, y, b)); } continue; } // schuilers staan tussen het riet, niet op open water
    if (s === 'oever') { if (h > -.32 && h < .32) return uitz(V(X, Math.max(h, -.1), Z)); continue; }
    if (s === 'rots') { if (g === 'haven') { if (h > .1 && h < 1.75 && HAVEN.pieren.some(p => Math.abs(Z - p[0]) < 12) && X < -965) return uitz(V(X, h + .35, Z)); continue; } if (Math.hypot(X - 1060, Z - 1120) < 125 && h > 12) return uitz(V(X, h, Z)); continue; }
    if (s === 'grond' && h > .2 && !(g === 'stad' && STADRIJ.some(b => X > b.x0 - 1 && X < b.x1 + 1 && Z > b.z0 - 1 && Z < b.z1 + 1)) && (g !== 'naald' && g !== 'bos' || W.bomenBij(X, Z, 2).length === 0) && !W.botst(X, Z, .4, h)) return uitz(V(X, vloer(X, Z), Z));
  } return null;
}
const tijdvak = () => dag < .22 && !(S.uur > SEIZOEN[seizoen()].op - 1 && S.uur < 12) ? 'n' : dag < .75 ? 's' : 'd';
const actief = sp => inMaand(sp, maand()) && (sp.ti.includes(tijdvak()) || (tijdvak() === 'n' && sp.ti === 'ds' && ['eend', 'gans', 'zwaan', 'ral', 'weide'].includes(sp.fam)));
function plaats(sp, plek, vast, aantal) {
  const L = new Vogel(sp, plek, { vast }); vogels.push(L); const n = aantal ?? (sp.fl > 1 ? Math.max(vast ? Math.min(2, sp.fl) : 1, Math.round(rnd(.5, 1.25) * sp.fl)) : 1); if (plek.soort === 'lucht' && sp.fl > 1 && sp.fam !== 'zwaluw') { const g = maat(sp.cm), vv = V_VORM.has(sp.arch), a = 1.1 + g * 1.7; for (let i = 1; i < n; i++) { const k = Math.ceil(i / 2), v = new Vogel(sp, { ...plek, pos: plek.pos.clone() }, { leider: L, off: vv ? [-k * a, rnd(-.15, .15), (i % 2 ? 1 : -1) * k * a, .22] : [-rnd(.6, 1.5) * Math.sqrt(i) * a, rnd(-.5, .5) * Math.sqrt(i) * a * .6, rnd(-1, 1) * Math.sqrt(i) * a, .6], vast }); v.pos.x += v.off[0]; v.pos.z += v.off[2]; vogels.push(v); } return L; }
  for (let i = 1; i < n; i++) { const p = zoekPlek(sp, plek.pos.x, plek.pos.z, plek.soort === 'water' ? 18 : 13, plek.gebied); if (p && p.soort === plek.soort) vogels.push(new Vogel(sp, p, { vast })); } return L;
}
// Welke soort zit hier nu? Gewogen met dezelfde kansen per maand en zeldzaamheid als in de telling en de quiz
const lijsten = new Map(); function kansen(g) { const t = tijdvak(), m = maand(), k = g + m + t; let L = lijsten.get(k); if (!L) { if (lijsten.size > 60) lijsten.clear(); let som = 0; L = { s: [], w: [] }; for (const s of SPECIES) if (actief(s) && s.plekken.some(p => p[0] === g) && (s.id !== 'sneeuwuil' || haak.uilvrij?.() !== false)) { som += gewicht(s, m) * (t === 'n' && !s.ti.includes('n') ? .25 : 1); L.s.push(s); L.w.push(som); } lijsten.set(k, L); } return L; }
export function kiesSoort(x, z) { const g = zone(x, z), L = kansen(g); if (!L.s.length) return [null, g]; for (let p = 0; p < 3; p++) { const t = rnd(L.w.at(-1)), i = L.w.findIndex(w => w > t), s = L.s[i]; if (p === 2 || !vogels.some(v => v.sp === s) || Math.random() < .25) return [s, g]; } }
export const kansHier = (sp, g) => { const L = kansen(g), i = L.s.indexOf(sp); return i < 0 ? 0 : (L.w[i] - (L.w[i - 1] ?? 0)) / L.w.at(-1); };
let spT = 0, trekT = .5;
function bevolk(direct) { const h = rnd(6.28), r = direct ? rnd(14, 110) : rnd(38, 130), x = P.x + Math.cos(h) * r, z = P.z + Math.sin(h) * r, [sp, g] = kiesSoort(x, z); if (!sp) return; if (vogels.filter(v => v.sp === sp).length > (sp.z > 2 ? 0 : sp.fl > 4 ? 14 : 4)) return; const p = zoekPlek(sp, x, z, 26, g); if (!p) return; const d = p.pos.distanceTo(V(P.x, P.y, P.z)); if (d < sp.flush * 1.15 || (inZicht(p.pos) && !direct && d < 60 && !['boom', 'struik', 'riet', 'lucht'].includes(p.soort))) return; const L = plaats(sp, p); if (!direct && p.soort !== 'lucht' && inZicht(p.pos)) for (const v of vogels) if (v === L || (v.sp === sp && v.afst === undefined)) { if (p.soort === 'water' && sp.duik) continue; const d = v.plek.pos.clone(); v.pos.add(V(Math.cos(h) * 70, 22, Math.sin(h) * 70)); v.vlucht(d, 'zit'); } }
function trek() { const m = maand(), k = SPECIES.filter(s => inMaand(s, m) && s.z < 4 && (s.fam === 'gans' || s.fam === 'zwaan' || ['aalscholver', 'kokmeeuw', 'kauw', 'spreeuw', 'houtduif', 'kievit', 'lepelaar', 'ooievaar', 'kraanvogel', 'koperwiek', 'kramsvogel', 'goudplevier', 'wulp'].includes(s.id))), w = k.map(s => gewicht(s, m)); let q0 = rnd(w.reduce((a, b) => a + b, 0)); const sp = k[Math.max(0, w.findIndex(v => (q0 -= v) < 0))]; if (!sp || dag < .15) return; const h = rnd(6.28), r = 300, z = rnd(-60, 60), x = P.x + Math.cos(h) * r - Math.sin(h) * z, q = P.z + Math.sin(h) * r + Math.cos(h) * z, L = plaats(sp, { pos: V(x, Math.max(0, grond(P.x, P.z)) + rnd(22, 48), q), soort: 'lucht', gebied: 'lucht' }); const sn = 13; L.trek = V(-Math.cos(h) * sn, 0, -Math.sin(h) * sn); L.kop = Math.atan2(Math.sin(h), -Math.cos(h)); zetGroep(L); }
function titelTrek() { const sp = BY_ID[kies({ L: ['grauwe-gans', 'lepelaar', 'brandgans'], Z: ['grauwe-gans', 'lepelaar'], H: ['kolgans', 'brandgans'], W: ['kolgans', 'wilde-zwaan'] }[seizoen()])], L = plaats(sp, { pos: V(P.x + 45, 17, P.z - 48 - rnd(12)), soort: 'lucht', gebied: 'lucht' }); L.trek = V(-9, .15, -2); L.kop = Math.PI - .2; zetGroep(L); }
function zetGroep(L) { L.vel.copy(L.trek); const c = Math.cos(L.kop), s = Math.sin(L.kop); for (const v of vogels) if (v.leider === L) { const o = v.off; v.pos.set(L.pos.x + o[0] * c + o[2] * s, L.pos.y + o[1], L.pos.z - o[0] * s + o[2] * c); v.kop = L.kop; v.vel.copy(L.vel); } }
const pv = V(0, 0, 0); function inZicht(p) { pv.copy(p).project(cam); return pv.z < 1 && Math.abs(pv.x) < 1.1 && Math.abs(pv.y) < 1.1; }
function ruim(alles) { for (let i = vogels.length; i--;) { const v = vogels[i], d = Math.hypot(v.pos.x - P.x, v.pos.z - P.z); if (alles || v.klaar || d > (v.trek || v.leider ? 440 : v.vast ? 420 : 230) || (!v.vast && !v.trek && !v.leider && v.afst > 70 && !actief(v.sp) && !inZicht(v.pos))) { v.klaar = true; v.weg(); vogels.splice(i, 1); } } }

// ───── meldingen ─────
export const meldingen = []; let meldT = 12;
const PLEKZIN = { boom: 'hoog in een boom', struik: 'bovenop een struik', grond: 'foeragerend op de grond', water: 'zwemmend', oever: 'langs de oever', riet: 'in het riet', slik: 'op het slik', vloedlijn: 'langs de vloedlijn', lucht: 'rondvliegend', dak: 'op een dak', paal: 'op een paal', stam: 'op een boomstam', rots: 'op de rotsen' };
// Alleen echt zeldzame soorten: ongeveer eens per halve speldag, en daarvan is een op de vijf een dwaalgast. Binnen de groep wegen maand en aantal gevallen mee
function nieuweMelding(klasse) {
  const m0 = maand(), q = Math.random(), z = klasse ?? (q < .2 ? 5 : 4), nu = SPECIES.filter(s => s.z === z && inMaand(s, m0) && (s.id !== 'sneeuwuil' || haak.uilvrij?.() !== false) && !meldingen.some(m => m.sp === s)), w = nu.map(s => gewicht(s, m0) * (z === 5 ? Math.sqrt(parseInt(s.d.gev) || 2) : 1) * (gezien(s.id) ? .5 : 1)); let t = rnd(w.reduce((a, b) => a + b, 0)); const sp = nu[w.findIndex(v => (t -= v) < 0)]; if (!sp) return;
  const zs = sp.plekken.map(p => p[0]), pl = kies(PLEKKEN.filter(p => p.zones.some(z => zs.includes(z)) && haak.open?.(p.id) !== false)); if (pl) return maakMelding(sp, pl);
}
// Zet een soort echt ergens neer. Jij weet er pas van als een vogelaar het je vertelt (bekend)
export function maakMelding(sp, pl) {
  const zs = sp.plekken.map(p => p[0]), z = sp.z; let plek; for (let i = 0; i < 14 && !plek; i++) plek = zoekPlek(sp, pl.x + rnd(-90, 90), pl.z + rnd(-90, 90), 120, kies(pl.zones.filter(z => zs.includes(z)))); if (!plek) return null;
  const u = S.dag * 24 + S.uur, m = { sp, pl, plek, x: plek.pos.x, z: plek.pos.z, tot: u + (z === 5 ? rnd(16, 60) : z === 4 ? rnd(12, 34) : rnd(9, 18)) + (sp.ti === 'n' ? 9 : 0), van: u, n: z > 3 || sp.fl < 2 ? 1 : Math.max(2, Math.round(sp.fl * rnd(.7, 1.2))), zin: zinVan(plek), nacht: !sp.ti.includes('d') }; meldingen.unshift(m); if (meldingen.length > 8) { let i = meldingen.findLastIndex(m => m.sp.z < 4); if (i < 1) i = meldingen.findLastIndex(m => m.sp.z < 5); meldingen.splice(i < 1 ? 7 : i, 1); } return m;
}
const zinVan = p => p.gebied === 'haven' && p.soort === 'rots' ? 'op de pier' : PLEKZIN[p.soort];
function laadMeldingen() { const u = S.dag * 24 + S.uur; for (const q of S.meld ?? []) { const sp = BY_ID[q.id], pl = PLEKKEN.find(p => p.id === q.pl); if (!sp || !pl || q.tot < u) continue; const pos = V(...q.p), boom = ['boom', 'struik', 'stam'].includes(q.so) ? W.bomenBij(pos.x, pos.z, 9).sort((a, b) => Math.hypot(a.x - pos.x, a.z - pos.z) - Math.hypot(b.x - pos.x, b.z - pos.z))[0] : undefined, plek = { pos, soort: q.so, gebied: q.ge, kop: q.kop, min: q.min, max: q.max, boom }; meldingen.push({ sp, pl, plek, x: pos.x, z: pos.z, tot: q.tot, van: q.van, n: q.n, bekend: q.b ?? 1, wie: q.w, zin: zinVan(plek), nacht: !sp.ti.includes('d') }); } }
function meldStap() { const nu = S.dag * 24 + S.uur; for (let i = meldingen.length; i--;) { const m = meldingen[i]; if (m.tot < nu) { meldingen.splice(i, 1); meld('meldingen'); continue; } if (!m.v || m.v.klaar) { const d = Math.hypot(m.x - P.x, m.z - P.z); if (d < 230 && d > 14 && (!m.nacht || dag < .6)) { m.v = plaats(m.sp, { ...m.plek, pos: m.plek.pos.clone() }, 1, m.n); } } } }

// ───── zien en herkennen ─────
export let doelwit = null; const a0 = V(0, 0, 0);
export function schermpos(v) { a0.copy(v.pos); a0.y += v.st === 'zit' && v.plek.soort !== 'stam' ? v.r * .55 : 0; const d = a0.distanceTo(cam.position); a0.project(cam); return { x: a0.x, y: a0.y, voor: a0.z < 1, d, deel: v.r * 2 / (d * 2 * Math.tan(cam.fov * Math.PI / 360)) / Math.min(1, cam.aspect) }; }
// donsvacht voor de paar vogels die je echt groot ziet
function dons() { const l = vogels.filter(v => v.m.visible && v.scherm?.voor && Math.abs(v.scherm.x) < 1.4 && v.scherm.deel > .085).sort((a, b) => b.scherm.deel - a.scherm.deel).slice(0, TOUCH ? 4 : 8); for (const v of vogels) v.m.donzig(l.includes(v)); }
let ziT = 0; /* Schuilers: soorten die op hun schutkleur vertrouwen. Met het blote oog loop je er zo voorbij. De warmtekijker verraadt ze, of je speurt lang genoeg met de kijker */
export const SCHUIL = new Set(['bokje', 'watersnip', 'poelsnip', 'houtsnip', 'kwartel', 'kwartelkoning', 'patrijs', 'porseleinhoen', 'waterral', 'klein-waterhoen', 'kleinst-waterhoen', 'roerdomp', 'woudaap', 'nachtzwaluw', 'draaihals', 'ransuil', 'bosuil', 'velduil', 'ruigpootuil', 'dwerguil']);
export const schuilt = v => SCHUIL.has(v.sp.id) && !v.gevonden && v.st === 'zit' && ['grond', 'oever', 'slik', 'riet', 'boom', 'struik', 'stam'].includes(v.plek.soort) && v.afst > (v.plek.soort === 'boom' ? 9 : 5);
const verborgen = v => uit.g !== 'warmte' && schuilt(v);
function speur(v, s, r) { // rustig over de goede plek kijken loont
  const dt = Math.min(.5, tijd - (v.speurT ?? -9)); v.speurT = tijd; if (dt > .45) return; const warm = uit.g === 'warmte'; if (r > (warm ? .5 : .4) || s.deel < (warm ? .008 : .05)) return;
  v.speur = (v.speur ?? 0) + dt; if (v.speur > (warm ? .5 : 5)) { v.gevonden = true; meld('gevonden', v, warm); } }
function zoekDoel() {
  let b = null, bw = 0; const kleinst = Math.min(1, cam.aspect); for (const v of vogels) { if (!v.m.visible) continue; const s = schermpos(v); v.scherm = s; if (!s.voor) continue; const r = Math.hypot(s.x * cam.aspect, s.y); if (r > (uit.g === 'oog' ? .5 : .85) * Math.max(.6, kleinst) || s.deel < (uit.g === 'warmte' ? .012 : .035)) { if (s.deel >= .008 && r < .5 && uit.g !== 'oog' && schuilt(v) && W.zicht(cam.position, v.pos, v.plek?.boom)) speur(v, s, r); continue; } if (schuilt(v)) { if (uit.g !== 'oog' && W.zicht(cam.position, v.pos, v.plek?.boom)) speur(v, s, r); if (verborgen(v)) continue; } const w = Math.min(s.deel, .4) / (.12 + r * r * 2.5) * (uit.g === 'warmte' && SCHUIL.has(v.sp.id) && !gezien(v.sp.id) ? 6 : 1); if (w > bw && W.zicht(cam.position, v.pos, v.plek?.boom)) { b = v; bw = w; } }
  dons(); if (b) { const lichtOp = cl(dag * 1.5 + (uit.lamp && b.scherm.d < 75 && fov < 70 ? 1 : 0)); b.licht = uit.g === 'warmte' ? 0 : lichtOp; } if (b !== doelwit) { doelwit = b; meld('doel', b); } else if (b) meld('doel', b);
}
// Daglijst: elke soort die je vandaag door de kijker herkent telt mee
const dl = () => { if (S.dl.dag !== S.dag) S.dl = { dag: S.dag, l: [] }; return S.dl; };
export const dagLijst = () => ({ n: dl().l.length, record: S.rec });
export function dagZie(sp) { const d = dl(); if (d.l.includes(sp.id)) return; d.l.push(sp.id); if (d.l.length > S.rec) S.rec = d.l.length; }
export const nuTijd = () => tijd;
export function erkend(sp, hoe, half) { const e = S.soorten[sp.id] ?? {}, nieuw = !S.soorten[sp.id]; let p = 0; if (hoe === 'gehoord') { if (nieuw) { p = PUNTEN[sp.z] / 2; e.gehoord = 1; } } else if (!e.gezien) { p = PUNTEN[sp.z] * (e.gehoord ? .5 : 1); e.gezien = 1; } if (half) p *= half === true ? .5 : half; dagZie(sp); p = Math.round(p); if (nieuw) { e.dag = S.dag; e.sz = seizoen(); e.waar = zone(P.x, P.z); } S.soorten[sp.id] = e; S.punten += p; if (nieuw || hoe !== 'gehoord') meld('soort', sp, p, hoe); bewaar(); geluid.tik.goed(); meld('lijst'); return p; }
export function mis(v) { if (v) v.fout = (v.fout ?? 0) + 1; geluid.tik.fout(); bewaar(); meld('lijst'); }
const NAAM = Object.fromEntries(SPECIES.map(s => [s.naam.toLowerCase(), s])); export const opNaam = n => NAAM[n.toLowerCase()];
export function opties(sp, n = 6) { // eerst de soorten waarmee je hem echt verwart
  const mix = l => l.sort(() => Math.random() - .5), op = [sp], bij = (l, k) => { for (const s of l) if (s && op.length < n && k-- > 0 && !op.includes(s)) op.push(s); }, m = maand(), nu = SPECIES.filter(s => inMaand(s, m) && s.z < 5); bij(mix(sp.d.lijkt.map(l => opNaam(l[0]))), 3); bij(mix(nu.filter(s => s.fam === sp.fam && s.cm / sp.cm < 1.9 && s.cm / sp.cm > .5)), 3); bij(mix(nu.filter(s => s.cm / sp.cm < 1.6 && s.cm / sp.cm > .6 && s.plekken.some(p => sp.plekken.some(q => q[0] === p[0] && q[1] === p[1])))), 6); bij(mix(nu.filter(s => s.plekken.some(p => sp.plekken.some(q => q[1] === p[1])))), 6); bij(mix(nu), 6); return mix(op); }
// De zes soorten die het best passen bij wat je ziet: grootte, bouw, kleur, plek en kans. De juiste zit er altijd bij
export function zes(v, n = 6) {
  if (v.zes) return v.zes; const sp = v.sp, z = zone(v.pos.x, v.pos.z), lijkt = new Map(sp.d.lijkt.map((l, i) => [l[0].toLowerCase(), 1 - i * .12])), kl = s => [s.look.b, s.look.u].map(h => { h = /^[0-9a-f]{3}$/.test(h ?? '') ? [...h].map(c => c + c).join('') : h ?? '888888'; return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }), A = kl(sp);
  const l = SPECIES.filter(s => s !== sp).map(s => { const B2 = kl(s), k = kansHier(s, z), dk = A.reduce((t, a, i) => t + Math.hypot(a[0] - B2[i][0], a[1] - B2[i][1], a[2] - B2[i][2]), 0) / 300, gr = Math.abs(Math.log(s.cm / sp.cm)); return [(lijkt.get(s.naam.toLowerCase()) ?? 0) * (k > 0 ? 3 : 1) + (s.arch === sp.arch ? 1.4 : 0) + (s.fam === sp.fam ? 2.6 : 0) - dk * .9 - gr * 2.6 + (k > 0 ? .8 + Math.min(1.2, Math.max(0, Math.log10(k * 1e4) * .3)) : -.7) - (s.z > 3 ? 1.6 : 0), s]; }).sort((a, b) => b[0] - a[0]).slice(0, n - 1).map(e => e[1]);
  return v.zes = [sp, ...l].sort((a, b) => a.cm - b.cm || (a.id < b.id ? -1 : 1));
}
// Beeld tekenen: schaduwen om de paar beelden, daarna de nabewerking. De warmtekijker blijft kaal grijs
let beeldNr = 0; export function teken(vers = true) { const w = uit.g === 'warmte'; if (vers || beeldNr++ % (na?.trap.sch ?? 2) === 0) ren.shadowMap.needsUpdate = true; if (!na) { ren.render(scene, cam); return; } na.stijl = w ? 0 : 1; na.warm = 1 - Math.min(1, Math.abs(dag - .5) * 2); na.teken(scene, cam); }
export function kiekje(b = 480, kw = .72, uitsnede = 1, mx = 0, my = 0) { teken(); const w = canvas.width, h = canvas.height, r = 4 / 3, sw = Math.min(w, h * r) * uitsnede, sh = sw / r, c = document.createElement('canvas'); c.width = b; c.height = b / r; const x = c.getContext('2d'); if (uit.g === 'warmte') x.filter = 'grayscale(1)'; x.drawImage(canvas, cl((w * (1 + mx) - sw) / 2, 0, w - sw), cl((h * (1 - my) - sh) / 2, 0, h - sh), sw, sh, 0, 0, b, b / r); return c.toDataURL('image/jpeg', kw); }
export function foto() { // sterren: grootte, uitsnede, licht, rust
  zoekDoel(); geluid.tik.sluiter(); const v = doelwit, url = kiekje(400, .7); if (!v) return { url }; const s = schermpos(v), gr = ss(.12, .8, s.deel / vulling(v)), mid = 1 - ss(.15, .75, Math.hypot(s.x * cam.aspect, s.y)), li = .25 + .75 * v.licht, rust = 1 - ss(.3, 4, P.snel) * .5, q = (.62 * gr + .23 * mid + .15) * li * rust, ster = Math.max(1, Math.min(5, Math.ceil(q * 5.4))); const r = { url, v, sp: v.sp, ster, tip: li < .6 ? 'Te donker: gebruik de zaklamp of wacht op licht.' : gr < .5 ? 'Kom dichterbij of zoom verder in.' : mid < .6 ? 'Zet de vogel in het midden.' : rust < .8 ? 'Sta stil bij het afdrukken.' : 'Haarscherp en beeldvullend!' }; if (gezien(v.sp.id)) { r.beter = bewaarFoto(r); meld('foto', r); } return r;
}
export function bewaarFoto(r) { const e = S.soorten[r.sp.id]; if (!e || (e.ster ?? 0) >= r.ster) return false; S.punten += (r.ster - (e.ster ?? 0)) * r.sp.z * 2; e.ster = r.ster; e.foto = r.url; bewaar(); meld('lijst'); return true; }

// ───── reizen en tijd ─────
export function reis(p, uren = .3) { haak.uitstap?.(); P.x = p.x; P.z = p.z; if (p.kijk !== undefined) P.yaw = p.kijk; P.pitch = 0; P.gy = undefined; P.vx = P.vz = 0; P.fiets = false; P.naar = P.volg = null; kx = ky = zx = 0; staan(); if (uit.g !== 'oog') pak('oog'); verstrijk(uren); ruim(true); for (const m of meldingen) m.v = null; W.nabijKey = null; loop(.01); camera(1); for (let i = 0; i < 80 && vogels.length < 30; i++) bevolk(true); bewaar(); }
export function naarMelding(m) { let b = null, bd = 1e9; for (let i = 0; i < 40; i++) { const h = i / 40 * 6.283, r = 55 + (i % 4) * 14, x = m.x + Math.cos(h) * r, z = m.z + Math.sin(h) * r, y = loopHoogte(x, z); if (y < 0 || Math.abs(x) > HALF - 20 || Math.abs(z) > HALF - 20 || W.bomenBij(x, z, 3).length || W.botst(x, z, 1.5, y) || nat(x, z)) continue; const s = Math.abs(r - 60) + (W.zicht(V(x, y + 1.6, z), m.plek.pos, m.plek.boom) ? 0 : 60) + Math.random() * 5; if (s < bd) { bd = s; b = { x, z }; } } b ??= m.pl; reis({ x: b.x, z: b.z, kijk: Math.atan2(-(m.x - b.x), -(m.z - b.z)) + rnd(-.5, .5) }, 1); meldStap(); }
let szNu = null; export function verstrijk(u) { const a = szNu ?? seizoen(); S.uur += u; while (S.uur >= 24) { S.uur -= 24; S.dag++; meld('dag'); } szNu = seizoen(); zonTijd(); if (szNu !== a || W.vroeg !== vroeg()) W.seizoen(szNu, vroeg()); if (szNu !== a) meld('seizoen'); licht(); }
export function wachtTot(wat) { const s = SEIZOEN[seizoen()], doel = { ochtend: s.op + .3, middag: 13, schemer: s.neer - .25, nacht: s.neer + 1.8 }[wat] % 24; let u = (doel - S.uur + 24) % 24; if (u < .2) u += 24; reis({ x: P.x, z: P.z, kijk: P.yaw }, u); }
export function naarMaand(m0) { const k = (m0 - maand() + 12) % 12 || 12; S.dag = (Math.floor((S.dag - 1) / DAGEN) + k) * DAGEN; S.uur = 23.99; reis({ x: P.x, z: P.z, kijk: P.yaw }, .02 + ZON[m0 - 1][0] + .5); }
export const klok = () => { const m = Math.floor(S.uur * 60); return String(m / 60 | 0).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); };

// ───── lus ─────
export const spel = { pauze: true, titel: true }; let vorig = 0, lt = 0, omT = 0, bewT = 0;
export function maat_() { const w = innerWidth, h = innerHeight; ren.setSize(w, h, false); na?.maat(); cam.aspect = w / h; cam.updateProjectionMatrix(); }
export function stap(dt) {
  tijd += dt; hemelMat.uniforms.t.value = tijd + S.uur * 200;
  if (spel.titel) { P.x = 150.4; P.z = -234; P.yaw = (cam.aspect > 1 ? .42 : .1) + Math.sin(tijd * .07) * .08; P.pitch = cam.aspect > 1 ? .06 : -.12; loop(.01); if ((trekT -= dt) < 0) { trekT = 9; titelTrek(); } }
  else if (!spel.pauze) { if (spel.praat) { invoer.x = invoer.y = invoer.draai = 0; kx = ky = zx = 0; } kijkStap(dt); loop(dt); S.uur += dt / (dag < .12 ? 45 : 95); if (S.uur >= 24) verstrijk(0); haak.stap?.(dt); if ((spT -= dt) < 0) { spT = .35; if (vogels.length < (TOUCH ? 34 : 44)) bevolk(); ruim(); meldStap(); } if ((trekT -= dt) < 0) { trekT = rnd(35, 80); if (vogels.length < 60 && weer.regen < .4 && weer.mist < .4) trek(); } if ((meldT -= dt) < 0) { meldT = 5; const u = S.dag * 24 + S.uur; if (!S.meldU || S.meldU > u + 40) S.meldU = u + rnd(1.5, 4); if (u >= S.meldU) { S.meldU = u + rnd(6, 14) / ([4, 5, 9, 10].includes(maand()) ? 1.4 : 1); if (meldingen.filter(m => m.sp.z > 3).length < 3) nieuweMelding(); } } if ((bewT += dt) > 20) { bewT = 0; bewaar(); } }
  if (!spel.pauze || spel.titel) for (let i = vogels.length; i--;) vogels[i].update(dt); camera(dt); oog.copy(cam.position); oog.v = uit.g === 'oog' ? 1 : 25; spatStap(dt); koor(dt, vogels, omgeef(), hoor); W.update(tijd, dt);
  // gras en schaduw volgen het punt waar je naar kijkt
  let fx = P.x, fz = P.z; if (fov < 30) { const d = cam.getWorldDirection(a0).clone(); let r = 6; const t = doelwit; if (t) { fx = t.pos.x; fz = t.pos.z; } else { for (; r < 220; r += 4) if (P.y + d.y * r < grond(P.x + d.x * r, P.z + d.z * r)) break; fx += d.x * r; fz += d.z * r; } } W.nabijUpdate(fx, fz); if ((zbT -= dt) < 0) { zbT = .3; W.zichtbaar(fx, fz); }
  zon.target.position.set(Math.round(fx / 2) * 2, grond(fx, fz), Math.round(fz / 2) * 2); zon.position.copy(zon.target.position).addScaledVector(zonr, 130); zon.target.updateMatrixWorld(); zon.castShadow = S.opties.schaduw && uit.g !== 'warmte';
  rand.value = fov < 30 ? 1.15 : .6; { const v = (fov < 30 ? P.volg : null) ?? doelwit, g = kijkgat.uGat.value; if (v?.m.parent) { const s = schermpos(v), w = na?.w ?? canvas.width, h = na?.h ?? canvas.height; a0.copy(v.pos).applyMatrix4(cam.matrixWorldInverse); if (s.voor) g.set((s.x * .5 + .5) * w, (s.y * .5 + .5) * h, -a0.z + v.r * (v.st !== 'zit' ? -.7 : v.plek?.boom ? 1.3 : SCHUIL.has(v.sp.id) ? 1 : -.7), (s.deel * .56 + (fov < 30 ? .04 : .006)) * Math.min(w, h)); else g.w = 0; } else g.w = 0; const L = kijkgat.uLaag.value; if (g.w && !v.plek?.boom && v.st === 'zit') { const dx = P.x - v.pos.x, dz = P.z - v.pos.z, l = Math.hypot(dx, dz) || 1; L.set(v.pos.x, v.pos.z, v.r * 1.15 + .12, .7); kijkgat.uNaar.value.set(dx / l, dz / l, Math.min(l * .5, 14)); } else L.w = 0; }
  if ((lt -= dt) < 0) { lt = .5; licht(); } weerBeeld(dt); if (uit.lamp && uit.g !== 'warmte' && !P.voertuig) lamp.intensity += (lampKracht() - lamp.intensity) * Math.min(1, dt * 5); if (!spel.titel && !spel.pauze && (ziT -= dt) < 0) { ziT = .1; zoekDoel(); }
  if ((omT -= dt) < 0) { omT = 1; const g = zone(P.x, P.z), stil = spel.pauze && !spel.titel; geluid.omgeving({ regen: stil ? 0 : weer.regen * (droogHut() ? .02 : .075), dak: stil ? 0 : weer.regen * (droogHut() ? .2 : P.voertuig ? .12 : 0), wind: stil ? 0 : (g === 'bos' || g === 'naald' ? .015 : .04) * (.4 + weer.wind * 1.9), zee: stil ? 0 : .22 * cl(1 - (P.x + 1050) / 330) + (P.z < -900 && P.x < 700 ? .06 : 0), blad: g === 'bos' || g === 'naald' ? .012 : g === 'riet' ? .02 : .004, krekel: dag < .4 && 'Z' === seizoen() ? .03 : 0 }); }
}
let zbT = 0;
// sporen in de sneeuw: van je schoenen en van vogelpoten
const SPN = 700; let spoorM = null, spoorI = 0, vsx = 0, vsz = 0, vsk = 1; const sq = new THREE.Object3D();
function spoorPlaat() { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.fillStyle = x.strokeStyle = '#4c6180'; x.beginPath(); x.ellipse(38, 32, 21, 12, 0, 0, 7); x.ellipse(11, 32, 9, 9, 0, 0, 7); x.fill(); x.lineWidth = 5; x.lineCap = 'round'; for (const a of [-.55, 0, .55, 3.14]) { x.beginPath(); x.moveTo(90, 32); x.lineTo(90 + Math.cos(a) * (a > 3 ? 14 : 30), 32 + Math.sin(a) * 30); x.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function spoor(x, z, kop, g, kant, vogel) {
  if (!spoorM) { const q = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), v = new Float32Array(SPN); q.setAttribute('aV', new THREE.InstancedBufferAttribute(v, 1)); const m = new THREE.MeshBasicMaterial({ map: spoorPlaat(), transparent: true, opacity: .7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); m.onBeforeCompile = s => { s.vertexShader = 'attribute float aV;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv.x = (vMapUv.x + aV) * .5;'); }; spoorM = new THREE.InstancedMesh(q, m, SPN); spoorM.count = 0; spoorM.frustumCulled = false; scene.add(spoorM); }
  if (loopHoogte(x, z) > grond(x, z) + .02 || grond(x, z) < peil(x, z) + .03) return; const e = .25, i = spoorI++ % SPN; sq.position.set(x + Math.sin(kop) * kant * g * .8, vloer(x, z) + .012, z + Math.cos(kop) * kant * g * .8); sq.rotation.set(Math.atan2(grond(x, z - e) - grond(x, z + e), 2 * e) * -1, 0, Math.atan2(grond(x + e, z) - grond(x - e, z), 2 * e)); sq.rotateY(kop); sq.scale.set(g, 1, vogel ? g * .9 : g * .5); sq.updateMatrix(); spoorM.setMatrixAt(i, sq.matrix); spoorM.geometry.attributes.aV.setX(i, vogel ? 1 : 0); spoorM.count = Math.min(SPN, spoorI); spoorM.instanceMatrix.needsUpdate = spoorM.geometry.attributes.aV.needsUpdate = true;
}
function spoorStap() { if (spoorM) { spoorM.visible = weer.wit > .3 && uit.g !== 'warmte'; if (weer.wit < .1) spoorI = spoorM.count = 0; } if (weer.wit < .4 || P.voertuig || P.fiets || inHut()) return; const l = Math.hypot(P.x - vsx, P.z - vsz); if (l > .68) { if (l < 3) spoor(P.x, P.z, Math.atan2(-(P.z - vsz), P.x - vsx), .17, vsk = -vsk, 0); vsx = P.x; vsz = P.z; } }
// neerslag, bliksem en scherptediepte
const droogHut = () => Math.abs(P.x - 150) < 3.2 && Math.abs(P.z + 262) < 2.4; let bui = null, scherpF = 30; export { weer, weerNaam };
function weerBeeld(dt) {
  spoorStap(); bui ??= new Neerslag(scene, TOUCH ? 2200 : 3400); bui.stap(tijd, cam.position, hemelMat.uniforms.hor.value, [150, -262, 3.4, 2.7], P.voertuig && P.voertuig.type !== 'boot' && !(P.cam > .05), uit.g === 'warmte');
  if (weer.onweer > .3 && !spel.pauze && (flitsT -= dt) < 0) { flitsT = rnd(9, 26); flits = rnd(.5, 1); const ver = Math.random(); setTimeout(() => geluid.donder(ver), 400 + ver * 3600); }
  if (flits > .002) { flits *= Math.exp(-dt * 6); const f = uit.g === 'warmte' ? 0 : flits; hemelMat.uniforms.flits.value = f; lucht.intensity = lichtB + f * 1.8; }
  // scherpstellen: op de vogel die je volgt, anders op de grond in het midden van beeld
  if (na) { const op = fov < 30 && uit.g !== 'warmte', v = P.volg ?? doelwit; let F = 60; if (op) { if (v?.m.parent && v.scherm?.voor !== false) F = v.pos.distanceTo(cam.position); else { const d = cam.getWorldDirection(a0); for (F = 5; F < 260; F *= 1.06) if (cam.position.y + d.y * F < grond(cam.position.x + d.x * F, cam.position.z + d.z * F)) break; } } scherpF += (F - scherpF) * Math.min(1, dt * 7); na.scherp = scherpF; na.dz = .5 + (v?.r ?? .2) * 1.6; na.vaag = op ? cl((30 - fov) / 22) * (uit.g === 'kijker' ? .55 : 1) : 0;
    const u = hemelMat.uniforms, zr = u.zonr.value; a0.copy(zr).applyQuaternion(qz.copy(cam.quaternion).invert()); na.stralen = 0; if (a0.z < -.15 && zr.y > -.04 && uit.g !== 'warmte') { const e = cam.projectionMatrix.elements; na.zx = -a0.x / a0.z * e[0] * .5 + .5; na.zy = -a0.y / a0.z * e[5] * .5 + .5; const bui_ = Math.max(Math.abs(na.zx - .5), Math.abs(na.zy - .5)); na.stralen = ss(1.15, .55, bui_) * (1 - ss(.3, .85, weer.bew)) * (.35 + .65 * Math.max(u.avond.value, weer.mist)) * cl((fov - 6) / 20); } }
}
const qz = new THREE.Quaternion();
export function naarDroog() { let u = .5; const s = SEIZOEN[seizoen()]; for (; u < 30; u += .5) { const t = S.uur + u, d = S.dag + Math.floor(t / 24), w = { ...weerStap(d, t % 24, maand(), s.op) }; if (w.regen + w.sneeuw < .05 && w.mist < .2 && t % 24 > s.op && t % 24 < s.neer - 1.5) break; } reis({ x: P.x, z: P.z, kijk: P.yaw }, u); }
// Scherpte past zich aan: te traag? een trap lichter. Loopt het weer vlot, dan een trap mooier. Helpt lichter tekenen niet, dan ligt het niet aan het beeld en gaat het terug
const TR = TRAP.length - 1; let trap = 0, gem = .016, prT = 3, vlotT = 0, wacht = 6, gemVoor = 0, opT = -99; export const beeldStand = () => na ? { trap, gem, w: na.w, h: na.h } : { trap: 0, gem, w: canvas.width, h: canvas.height };
export function beeldKeus(k) { S.opties.beeld = k; if (!na) return; trap = k === 'scherp' ? 0 : k === 'soepel' ? 3 : 0; na.zet(trap); gem = .02; prT = 3; vlotT = 0; wacht = 6; }
function meet(dt) {
  if (dt > .15 || dt <= 0) return; gem += (dt - gem) * .035; prT -= dt; if (!na || (S.opties.beeld ?? 'auto') !== 'auto' || spel.pauze) return;
  if (gem > .029 && prT < 0 && trap < TR) { if (gemVoor && gem > gemVoor * .93 && trap > 1) { trap = Math.max(0, trap - 2); prT = 90; gemVoor = 0; } else { if (tijd - opT < 12) wacht = Math.min(240, wacht * 2.5); gemVoor = gem; trap++; prT = 2.5; } na.zet(trap); vlotT = 0; }
  else if (gem < .0205 && trap > 0) { if ((vlotT += dt) > wacht) { trap--; na.zet(trap); opT = tijd; vlotT = 0; prT = 2.5; gemVoor = 0; } } else vlotT = 0;
}
function lus(n) { requestAnimationFrame(lus); const e = (n - vorig) / 1000, dt = Math.min(.06, e || .016); vorig = n; if (n > 6000) meet(e); stap(dt); teken(false); meld('beeld', dt); }
export const laad = async () => { await Promise.all([laadGroen(vroeg() ? 'W' : seizoen()), laadMensen()]); await new Promise(r => setTimeout(r)); warm(); };
export function begin() { maat_(); addEventListener('resize', maat_); W = new World(scene, TOUCH, ren); laadMeldingen(); haak.begin?.(); zonTijd(); W.seizoen(szNu = seizoen(), vroeg()); licht(); loop(.01); camera(1); for (let i = 0; i < 90 && vogels.length < 30; i++) bevolk(true); W.nabijUpdate(P.x, P.z); for (const v of vogels.slice(0, 2)) v.m.donzig(true); if (S.opties.beeld === 'soepel') beeldKeus('soepel'); if (na) ren.setRenderTarget(na.hoofd); ren.compile(scene, cam); ren.setRenderTarget(null); for (const v of vogels) v.m.donzig(false); requestAnimationFrame(lus); }
export function speel() { spel.titel = false; spel.pauze = false; P.yaw = S.yaw; P.x = S.x; P.z = S.z; P.gy = undefined; P.pitch = 0; kx = ky = zx = 0; staan(); W.nabijKey = null; trekT = 12; ruim(true); for (let i = 0; i < 90 && vogels.length < 30; i++) bevolk(true); geluid.start(); geluid.zet(S.opties.geluid); }
export function schaduw(v) { S.opties.schaduw = v; ren.shadowMap.enabled = v; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); }
export { SPECIES, BY_ID, PLEKKEN, geluid, zone, grond, tijdvak, plaats, zoekPlek, nieuweMelding, licht, route, dichtstbij, THREE };
addEventListener('visibilitychange', () => { if (document.hidden && !spel.titel) { bewaar(); O.nu(); } });
addEventListener('pagehide', () => { if (!spel.titel) { bewaar(); O.nu(); } });
export const opslag = O;
