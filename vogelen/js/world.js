// Het landschap: Nederland in het klein, van de zee in het westen tot de heuvels in het zuidoosten.
// x: west → oost, z: noord → zuid, in meters. Waterpeil = 0.
import * as THREE from '../vendor/three.module.min.js';

export const HALF = 1500;
const N = 400, CEL = HALF * 2 / N; // hoogteraster
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export function hash(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); }
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 9, y * 2.1) * .3 + noise(x * 4.3, y * 4.3 + 7) * .15;

export const DORP = { x: -190, z: 70, r: 150 };
const PLAS = { x: 150, z: -480, a: 270, b: 200 };
const VENNEN = [[860, -760, 52], [1130, -560, 40]];
const GROEVE = [1060, 1120, 95];
export const rivierZ = x => 640 + 70 * Math.sin(x / 260) + 25 * Math.sin(x / 97);
const BRUGGEN = [-180, 760];
const plasD = (x, z) => { const h = Math.atan2(z - PLAS.z, x - PLAS.x); return Math.hypot((x - PLAS.x) / PLAS.a, (z - PLAS.z) / PLAS.b) * (1 + .1 * Math.sin(h * 3 + 1) + .07 * Math.sin(h * 7)); };
const warp = (x, z) => [(noise(x / 130, z / 130) - .5) * 90, (noise(x / 130 + 40, z / 130 + 11) - .5) * 90];

export const GEBIED = { zee: 'Noordzee', strand: 'Strand', duin: 'Duinen', wad: 'Wad', weiland: 'Weiland', plas: 'Open water', riet: 'Rietmoeras', bos: 'Loofbos', naald: 'Naaldbos', heide: 'Heide', dorp: 'Dorp', akker: 'Akkers', rivier: 'Uiterwaarden', heuvel: 'Heuvelland' };
export function zone(x, z) {
  const [wx, wz] = warp(x, z), X = x + wx * .8, Z = z + wz * .8, kx = x + wx * .25;
  if (kx < -1060) return 'zee'; if (kx < -985) return 'strand';
  if (z < -1010 && x > -800 && x < 640) return z < -1330 ? 'zee' : 'wad';
  if (X < -770) return 'duin';
  const p = plasD(x, z); if (p < 1) return 'plas'; if (p < 1.38) return 'riet';
  if (Math.hypot(x - DORP.x, z - DORP.z) < DORP.r) return 'dorp';
  const r = Math.abs(z - rivierZ(x)); if (r < 105) return 'rivier';
  if (z > rivierZ(x)) return X > 380 ? 'heuvel' : 'akker';
  if (X > 560) { if (Z < -270) return 'heide'; return X > 990 || Z < -120 ? 'naald' : 'bos'; }
  return 'weiland';
}
function hoogteFn(x, z) {
  const [wx, wz] = warp(x, z), kx = x + wx * .25, X = x + wx * .8, Z = z + wz * .8, n = fbm(x / 60, z / 60);
  let h = .75 + (n - .5) * .25;
  const oost = ss(480, 640, X) * ss(520, 380, z); h = mix(h, 2 + n * 5 + noise(x / 170, z / 170) * 4, oost);
  const heuvel = ss(330, 620, X) * ss(rivierZ(x) + 90, rivierZ(x) + 330, z); h += heuvel * (8 + 34 * fbm(x / 260 + 3, z / 260));
  const g = Math.hypot(x - GROEVE[0], z - GROEVE[1]) + (n - .5) * 30; h = mix(h, Math.min(h, 9 + n * 1.5), ss(GROEVE[2] + 9, GROEVE[2] - 9, g));
  const duin = ss(-1010, -940, kx) * ss(-690, -800, X); h = mix(h, 2.5 + 15 * Math.pow(fbm(x / 75 + 5, z / 75), 1.6) + 3 * ss(-900, -960, kx), duin);
  const st = ss(-960, -1000, kx); h = mix(h, mix(1.9, .25, cl((-995 - kx) / 62)) + n * .12, st);
  const zee = ss(-1052, -1130, kx); h = mix(h, -3.5, zee);
  const w = ss(-985, -1035, z) * ss(-860, -800, x) * ss(700, 630, x); h = mix(h, (fbm(x / 95, z / 38) - .485) * 1.9 - ss(-1290, -1400, z) * 4, w);
  const dijk = Math.max(0, 1 - Math.abs(z + 985) / 22) * ss(-800, -760, x) * ss(600, 540, x); if (dijk > 0) h = Math.max(h, 5.2 * ss(0, .75, dijk));
  const p = plasD(x, z); if (p < 1.5) { h = mix(h, .3 - ss(1.3, 1, p) * .55, ss(1.48, 1.32, p)); h = mix(h, -2.6, ss(1.02, .8, p)); }
  for (const [a, b, c] of VENNEN) { const d = Math.hypot(x - a, z - b) / c * (1 + (n - .5) * .3); h = mix(h, d < 1 ? -1.4 : .25, ss(1.9, .95, d)); }
  const r = Math.abs(z - rivierZ(x)); const inzee = ss(-1050, -960, kx);
  h = mix(h, .55 + (n - .5) * .5, ss(150, 105, r) * inzee); h = mix(h, -2.8, ss(40, 22, r) * inzee);
  const D = Math.hypot(x - DORP.x, z - DORP.z); h = mix(h, 1, ss(DORP.r + 40, DORP.r - 20, D) * ss(80, 120, r));
  for (const b of BRUGGEN) { const op = Math.max(0, 1 - Math.abs(x - b) / 9) * ss(75, 40, r) * (r > 34 ? 1 : 0); if (op > 0) h = Math.max(h, 2.3 * ss(0, .6, op)); }
  return h;
}
const H = new Float32Array((N + 1) ** 2);
for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[j * (N + 1) + i] = hoogteFn(i * CEL - HALF, j * CEL - HALF);
export function grond(x, z) { // hoogte van het getekende terrein
  const a = cl((x + HALF) / CEL, 0, N - .001), b = cl((z + HALF) / CEL, 0, N - .001), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = j * (N + 1) + i;
  const h00 = H[k], h10 = H[k + 1], h01 = H[k + N + 1], h11 = H[k + N + 2]; return u + v < 1 ? h00 + (h10 - h00) * u + (h01 - h00) * v : h11 + (h01 - h11) * (1 - u) + (h10 - h11) * (1 - v);
}
export function loopHoogte(x, z) { for (const b of BRUGGEN) if (Math.abs(x - b) < 3 && Math.abs(z - rivierZ(b)) < 46) return 2.45; return Math.max(grond(x, z), hutVloer(x, z)); }
const HUT = { x: 150, z: -262, r: 0 }; HUT.y = 1.2;
function hutVloer(x, z) { return Math.abs(x - HUT.x) < 3.2 && Math.abs(z - HUT.z) < 2.4 ? HUT.y : Math.abs(x - HUT.x) < 1.1 && z > HUT.z && z < HUT.z + 34 ? Math.min(HUT.y, 1.2) : -99; }

export const PLEKKEN = [
  { id: 'hut', naam: 'Kijkhut Rietveen', x: 150, z: -262.6, kijk: 0, zones: ['riet', 'plas'] },
  { id: 'strand', naam: 'Strand Zilt', x: -1022, z: 150, kijk: Math.PI / 2 - .35, zones: ['strand', 'zee'] },
  { id: 'duin', naam: 'De Blonde Duinen', x: -870, z: -250, kijk: -.6, zones: ['duin'] },
  { id: 'wad', naam: 'Wierdijk aan het wad', x: -250, z: -985, kijk: 0, zones: ['wad'] },
  { id: 'polder', naam: 'Gruttopolder', x: -482.3, z: -331.4, kijk: -1.2, zones: ['weiland'] },
  { id: 'dorp', naam: 'Elzerdorp', x: -165, z: 85, kijk: .5, zones: ['dorp'] },
  { id: 'bos', naam: 'Hollebos', x: 740, z: 160, kijk: 1.2, zones: ['bos'] },
  { id: 'naald', naam: 'Dennenhorst', x: 1120, z: 40, kijk: -.4, zones: ['naald'] },
  { id: 'heide', naam: 'Stuifheide', x: 900, z: -640, kijk: .3, zones: ['heide'] },
  { id: 'rivier', naam: 'Uiterwaard De Bocht', x: 300, z: 0, kijk: Math.PI, zones: ['rivier'] },
  { id: 'akker', naam: 'De Korenakkers', x: -420, z: 1000, kijk: 2, zones: ['akker'] },
  { id: 'groeve', naam: 'Groeve Mergelberg', x: 1000, z: 1080, kijk: -2.4, zones: ['heuvel'] },
];
PLEKKEN[9].z = rivierZ(300) - 62;
export const WEGEN = [
  [[-1010, 150], [-760, 130], [-420, 100], [-330, 80], [-60, 70], [250, 90], [540, 130], [740, 155], [960, 120], [1130, 40]],
  [[-180, -40], [-190, 70], [-180, 250], [-180, 420], [-180, 900], [-420, 1010], [-800, 1050]],
  [[-60, 70], [40, -80], [140, -190], [150, -228]], [[-190, 70], [-330, -120], [-470, -320], [-420, -620], [-260, -965], [100, -970], [450, -960]],
  [[-470, -320], [-700, -280], [-880, -250]], [[740, 155], [760, -100], [830, -420], [900, -650], [1120, -720], [1300, -650]],
  [[-180, 420], [60, 470], [310, rivierZ(300) - 80], [560, 480], [760, 420], [760, 155]], [[760, 420], [760, 960], [900, 1040], [1000, 1080]], [[-180, 900], [250, 960], [760, 960]],
].map(w => { const c = new THREE.CatmullRomCurve3(w.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'); return c.getSpacedPoints(Math.ceil(c.getLength() / 5)).map(p => [p.x, p.z]); });
// raster met 'dicht bij een weg'
const wegSet = new Set(); for (const w of WEGEN) for (const [x, z] of w) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) wegSet.add(Math.round(x / 4) + a + ',' + (Math.round(z / 4) + b));
export const opWeg = (x, z) => wegSet.has(Math.round(x / 4) + ',' + Math.round(z / 4));

// ───── kleuren per seizoen ─────
const C = h => new THREE.Color(h);
const KL = {
  L: { gras: '#708a48', gras2: '#8a9c56', bos: '#6b6a34', heide: '#7d7050', heide2: '#8a8a58', akker: '#8a7350', akker2: '#87a04a', riet: '#8f8c56', blad: '#8aa054', rietk: '#c4b890', heidek: '#8a7a5c', graan: '#8fae50' },
  Z: { gras: '#6c8446', gras2: '#8a9656', bos: '#5c6230', heide: '#8a5f7c', heide2: '#7d7a50', akker: '#cdaa58', akker2: '#c9b060', riet: '#7d8a48', blad: '#647f40', rietk: '#93a266', heidek: '#b06aa4', graan: '#dcb860' },
  H: { gras: '#7b8f42', gras2: '#8f9448', bos: '#86684a', heide: '#7a5648', heide2: '#8a7a4c', akker: '#7d6546', akker2: '#8a7a52', riet: '#a08e54', blad: '#c08c4c', rietk: '#c2ad7c', heidek: '#86604c', graan: '#a08c5c' },
  W: { gras: '#7f8d58', gras2: '#949a68', bos: '#6d583e', heide: '#6b5448', heide2: '#85805e', akker: '#6e5a44', akker2: '#7c7c4e', riet: '#a49668', blad: '#7b6a58', rietk: '#cabb94', heidek: '#6e5648', graan: '#8c7e5a' },
};
function tex(w, h, f, rep = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
let sd = 7; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };

const wind = { value: 0 }; export const windTijd = wind;
// bladeren/riet: buitenwaartse normalen, licht bewegend
function groen(map, sway, opt = {}) {
  const m = new THREE.MeshLambertMaterial({ map, alphaTest: .4, side: THREE.DoubleSide, ...opt });
  m.onBeforeCompile = s => {
    s.uniforms.uT = wind; s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
    s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      vec2 wp = vec2(instanceMatrix[3][0], instanceMatrix[3][2]); float ws = sin(uT*1.6 + wp.x*.13 + wp.y*.11 + position.x*.7) + .5*sin(uT*3.1 + wp.x*.5 + position.z);
      transformed.x += ws * ${sway.toFixed(4)} * max(0., position.y); transformed.z += ws * ${(sway * .6).toFixed(4)} * max(0., position.y);
      #endif`);
  }; m.customProgramCacheKey = () => 'g' + sway; return m;
}

export class World {
  constructor(scene, laag) {
    this.scene = scene; this.laag = laag; this.bomen = []; this.vak = new Map(); this.daken = []; this.palen = []; this.struiken = []; this.obst = []; this.muren = []; this.straal = new THREE.Raycaster();
    this.g = new THREE.Group(); scene.add(this.g);
    this.maakTexturen(); this.terrein(); this.water(); this.sloten(); this.begroeiing(); this.wegen(); this.gebouwen(); this.paaltjes(); this.dieren(); this.nabij();
  }
  maakTexturen() {
    const blad = (n, r, kleur, vorm) => tex(256, 256, (x) => { for (let i = 0; i < n; i++) { const a = R() * 7, d = Math.sqrt(R()) * 112, l = 150 + R() * 105 | 0; x.fillStyle = kleur(l); x.save(); x.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); x.rotate(R() * 7); x.beginPath(); vorm(x, r * (.7 + R() * .6)); x.fill(); x.restore(); } }, false);
    const grijs = l => `rgb(${l},${l},${l * .92 | 0})`;
    this.tBlad = blad(330, 13, grijs, (x, r) => x.ellipse(0, 0, r, r * .55, 0, 0, 7));
    const takken = tex(256, 256, x => { x.strokeStyle = '#cfc6ba'; const t = (a, b, h, l, w) => { if (w < .7) return; const c = a + Math.cos(h) * l, d = b + Math.sin(h) * l; x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); for (let i = 0; i < 3; i++) t(c, d, h + (R() - .5) * 1.7, l * (.6 + R() * .25), w * .68); }; for (let i = 0; i < 5; i++) t(128, 128, i * 1.26 + R(), 44, 5); }, false); this.tTak = takken;
    this.tNaald = tex(256, 256, x => { for (let i = 0; i < 70; i++) { const a = R() * 7, d = Math.sqrt(R()) * 100, cx = 128 + Math.cos(a) * d, cy = 128 + Math.sin(a) * d * .75; for (let k = 0; k < 22; k++) { const h = k / 22 * 6.3, l = 130 + R() * 115 | 0; x.strokeStyle = grijs(l); x.lineWidth = 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(h) * 22, cy + Math.sin(h) * 18); x.stroke(); } } }, false);
    const spriet = (n, w, pluim, kr = .25) => tex(256, 256, x => { for (let i = 0; i < n; i++) { const a = 10 + R() * 236, top = 6 + R() * 90, l = 140 + R() * 110 | 0, k = (R() - .5) * 256 * kr; x.strokeStyle = grijs(l); x.fillStyle = grijs(l); x.beginPath(); x.moveTo(a - w, 256); x.quadraticCurveTo(a, 140, a + k, top); x.quadraticCurveTo(a + w * .6, 140, a + w, 256); x.fill(); if (pluim) { x.strokeStyle = grijs(l * .85 | 0); x.lineWidth = 2; x.beginPath(); const y = 120 + R() * 60, q = (R() < .5 ? -1 : 1) * (16 + R() * 16); x.moveTo(a + k * .3, y); x.quadraticCurveTo(a + k * .3 + q * .5, y - 26, a + k * .3 + q, y - 20 + R() * 16); x.stroke(); if (R() < .6) { x.fillStyle = 'rgb(214,196,182)'; x.beginPath(); x.moveTo(a + k - 1, top + 26); x.quadraticCurveTo(a + k - 6, top + 8, a + k + 3, top - 4); x.quadraticCurveTo(a + k + 7, top + 10, a + k + 1, top + 26); x.fill(); } } } }, false);
    this.tRiet = spriet(48, 1.7, 1, .16); this.tGras = spriet(30, 5, 0, .5); this.tGraan = spriet(46, 1.8, 0, .15);
    this.tHeide = tex(128, 128, x => { for (let i = 0; i < 40; i++) { const a = 8 + R() * 112, t = 10 + R() * 50; x.strokeStyle = '#a89a88'; x.lineWidth = 2; x.beginPath(); x.moveTo(64 + (a - 64) * .4, 128); x.lineTo(a, t); x.stroke(); for (let k = 0; k < 9; k++) { x.fillStyle = grijs(170 + R() * 85 | 0); x.beginPath(); x.arc(a + (R() - .5) * 9, t + R() * 40, 2.6, 0, 7); x.fill(); } } }, false);
    this.tGrond = tex(512, 512, x => { x.fillStyle = '#d2d2d2'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 16000; i++) { const l = 165 + R() * 90 | 0; x.fillStyle = `rgba(${l},${l},${l},.55)`; x.fillRect(R() * 512, R() * 512, 1 + R() * 2, 2 + R() * 6); } }); this.tGrond.repeat.set(1, 1);
  }
  kleur(z, x, y, S, uit) {
    const k = this.pal, n = fbm(x / 34, y / 34), h = grond(x, y), n2 = noise(x / 9, y / 9);
    const m = (a, b, t) => uit.copy(a).lerp(b, cl(t));
    switch (z) {
      case 'zee': return m(k.zand, k.nat, .8);
      case 'strand': return m(k.zand, k.nat, ss(1, .35, h));
      case 'duin': return m(k.zand, k.duin, ss(.36, .56, n) * ss(2.2, 3.4, h));
      case 'wad': return m(k.slik, k.nat2, ss(.1, -.1, h) + n2 * .2);
      case 'plas': return uit.copy(k.modder);
      case 'riet': return m(k.riet, k.modder, .25 + n2 * .3);
      case 'bos': return m(k.bos, k.gras, ss(.5, .75, n) * .7);
      case 'naald': return m(k.naaldg, k.bos, n);
      case 'heide': return n > .64 && n2 > .4 ? m(k.zand, k.heide2, .3) : m(k.heide, k.heide2, ss(.4, .62, n));
      case 'dorp': return m(k.gras, k.gras2, n);
      case 'akker': { const v = hash(Math.floor((x + n * 6) / 115), Math.floor(y / 150)); return v < .4 ? m(k.akker, k.modder, .1 + n2 * .15) : v < .75 ? m(k.akker2, k.gras2, n * .4) : m(k.gras, k.gras2, n); }
      case 'heuvel': if (Math.hypot(x - GROEVE[0], y - GROEVE[1]) < GROEVE[2] + 14 && h < 30) return m(k.mergel, k.zand, n2 * .6); return m(k.gras, k.gras2, n + n2 * .2);
      default: { const v = hash(Math.floor((x + 700) / 90), Math.floor(y / 220)); m(k.gras, k.gras2, v * .8 + n * .4); return uit; }
    }
  }
  terrein() {
    this.chunks = []; const K = 8, S = N / K; this.mGrond = new THREE.MeshLambertMaterial({ vertexColors: true, map: this.tGrond });
    for (let cj = 0; cj < K; cj++) for (let ci = 0; ci < K; ci++) {
      const p = [], u = [], ix = [], nn = [];
      for (let j = 0; j <= S; j++) for (let i = 0; i <= S; i++) {
        const gi = ci * S + i, gj = cj * S + j, x = gi * CEL - HALF, z = gj * CEL - HALF; p.push(x, H[gj * (N + 1) + gi], z); u.push(x / 7, z / 7);
        const h = (a, b) => H[cl(b, 0, N) * (N + 1) + cl(a, 0, N)], dx = h(gi + 1, gj) - h(gi - 1, gj), dz = h(gi, gj + 1) - h(gi, gj - 1), l = Math.hypot(dx, 2 * CEL, dz); nn.push(-dx / l, 2 * CEL / l, -dz / l);
      }
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + 1, c = a + S + 1; ix.push(a, c, b, b, c, c + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.length), 3)); g.setIndex(ix);
      const m = new THREE.Mesh(g, this.mGrond); m.receiveShadow = true; m.matrixAutoUpdate = false; this.g.add(m); this.chunks.push(m);
    }
  }
  seizoen(S) {
    const k = this.pal = {}; for (const [a, b] of Object.entries({ ...KL[S], zand: '#dcc99c', nat: '#a8946c', slik: '#8a7c64', nat2: '#6c6452', duin: S === 'W' ? '#9c9660' : '#8f9a58', modder: '#5a4c38', naaldg: '#6e5a3c', mergel: '#e6d9b0' })) k[a] = C(b);
    const c = new THREE.Color(); for (const m of this.chunks) { const p = m.geometry.attributes.position, q = m.geometry.attributes.color; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); this.kleur(zone(x, z), x, z, S, c); const v = 1.06 + (noise(x / 5, z / 5) - .5) * .14; q.setXYZ(i, c.r * v, c.g * v, c.b * v); } q.needsUpdate = true; }
    const kaal = S === 'W', M = this.mat; M.loof.map = M.berk.map = kaal ? this.tTak : this.tBlad; M.loof.needsUpdate = M.berk.needsUpdate = true;
    M.loof.color.copy(k.blad); M.berk.color.copy(k.blad).lerp(C(S === 'H' ? '#e8c040' : '#a8c468'), kaal ? 0 : .5); M.wilg.color.copy(k.blad).lerp(C('#b0b890'), .45); M.wilg.map = kaal ? this.tTak : this.tBlad; M.struik.color.copy(k.blad).lerp(C('#7a8a50'), .5); M.struik.map = this.tBlad;
    M.riet.color.copy(k.rietk); M.heide.color.copy(k.heidek); M.gras.color.copy(k.gras).multiplyScalar(1.75); M.helm.color.set('#b4b878'); M.graan.color.copy(k.graan);
    this.S = S; this.nabijKey = null;
  }
  water() {
    const n = tex(256, 256, (x, w, h) => { const d = x.createImageData(w, h), f = (a, b) => { let s = 0; for (const [i, j, p, q] of [[3, 1, 0, 1], [1, 4, 2, .8], [5, -3, 1, .5], [-4, 7, 4, .35], [9, 5, 3, .25], [-11, 8, 5, .18], [13, -12, 1, .13]]) s += Math.sin((a * i + b * j) / w * 6.2832 + p) * q; return s; }; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const i = (b * w + a) * 4, dx = f(a + 1, b) - f(a - 1, b), dy = f(a, b + 1) - f(a, b - 1); d.data[i] = 128 + dx * 190; d.data[i + 1] = 128 + dy * 190; d.data[i + 2] = 255; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); });
    n.colorSpace = THREE.NoColorSpace; n.repeat.set(900, 900); this.tWater = n;
    this.mWater = new THREE.MeshPhongMaterial({ color: 0x55707a, normalMap: n, normalScale: new THREE.Vector2(.22, .22), shininess: 90, specular: 0x8899a0, transparent: true, opacity: .84 });
    this.uHor = { value: new THREE.Color('#c3d8e6') }; this.spiegel(this.mWater);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), this.mWater); m.rotation.x = -Math.PI / 2; m.position.y = 0; this.g.add(m); this.waterMesh = m;
    const s = this.schuim = []; const t = tex(256, 32, (x) => { for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(255,255,255,${R() * .7})`; x.beginPath(); x.arc(R() * 256, 16 + (R() - .5) * 22 * R(), 1 + R() * 3, 0, 7); x.fill(); } }); t.repeat.set(60, 1);
    for (let i = 0; i < 4; i++) { const p = [], u = [], ix = []; for (let k = 0; k <= 200; k++) { const z = -HALF + k * 15; let x = -1100; while (grond(x, z) < 0 && x < -900) x += 2; for (const o of [-2.2, 2.2]) { p.push(x + o, 0, z); u.push(k / 200, (o + 2.2) / 4.4); } if (k) { const a = k * 2; ix.push(a - 2, a, a - 1, a - 1, a, a + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); const q = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide })); q.position.y = .16; q.frustumCulled = false; this.g.add(q); s.push(q); }
  }
  spiegel(m) { // water kaatst de horizon terug bij een lage kijkhoek
    m.onBeforeCompile = s => { s.uniforms.uHor = this.uHor; s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * (.12 + .88 * exp(-length(vViewPosition) / 30.));')); s.fragmentShader = 'uniform vec3 uHor;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float fr = pow(1. - max(dot(normal, normalize(vViewPosition)), 0.), 3.); outgoingLight = mix(outgoingLight, uHor * .82, fr * .8); diffuseColor.a = mix(diffuseColor.a, 1., fr);\n#include <opaque_fragment>'); };
  }
  strook(delen, mat) { // delen: lijst van [x,z][] met breedte
    const p = [], u = [], ix = []; for (const { pts, w, y } of delen) { const o = p.length / 3; pts.forEach(([x, z], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (const s of [-1, 1]) { const X = x + nx * w * s, Z = z + nz * w * s; p.push(X, y(X, Z), Z); u.push(s * .5 + .5, i); } if (i) { const k = o + i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); this.g.add(m); return m;
  }
  sloten() {
    this.sloot = []; const wat = [], oev = [];
    for (let i = 0; i < 16; i++) { const x = -700 + i * 90; let s = []; for (let z = -960; z < 560; z += 7.5) { const ok = zone(x, z) === 'weiland' && zone(x, z + 25) === 'weiland' && zone(x, z - 25) === 'weiland' && !opWeg(x, z) && grond(x, z) < 1.3; if (ok) s.push([x, z]); else { if (s.length > 3) this.sloot.push(s); s = []; } } if (s.length > 3) this.sloot.push(s); }
    for (const s of this.sloot) { oev.push({ pts: s, w: 2.6, y: (x, z) => grond(x, z) + .03 }); wat.push({ pts: s, w: 1.7, y: (x, z) => grond(x, z) + .06 }); }
    const po = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
    this.strook(oev, new THREE.MeshLambertMaterial({ color: 0x5c6a34, ...po })); this.mSloot = new THREE.MeshPhongMaterial({ color: 0x4a6470, shininess: 80, specular: 0x778890, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); this.spiegel(this.mSloot); this.strook(wat, this.mSloot);
  }
  // ───── planten ─────
  kroon(n, rx, ry, cy, maat, plat = 0) { // kaartjes rond een ellipsoïde
    const p = [], nn = [], u = [], ix = []; for (let i = 0; i < n; i++) {
      const v = 1 - 2 * (i + .5) / n, h = i * 2.399, s = Math.sqrt(1 - v * v), d = .55 + .4 * R(), c = new THREE.Vector3(Math.cos(h) * s * rx * d, cy + v * ry * d, Math.sin(h) * s * rx * d), q = new THREE.Quaternion().setFromEuler(new THREE.Euler((R() - .5) * (plat ? .7 : 2) + (plat ? 1.2 : 0), R() * 7, (R() - .5) * 1.2)), m = maat * (.8 + R() * .5), o = p.length / 3;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const k = new THREE.Vector3(a * m, b * m, 0).applyQuaternion(q).add(c); p.push(k.x, k.y, k.z); const r = new THREE.Vector3(k.x / rx, (k.y - cy) / ry + .25, k.z / rx).normalize(); nn.push(r.x, r.y, r.z); u.push(a * .5 + .5, b * .5 + .5); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g;
  }
  kruis(w, h, n = 2) { const p = [], nn = [], u = [], ix = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI + .3, c = Math.cos(a) * w / 2, s = Math.sin(a) * w / 2, o = p.length / 3; p.push(-c, 0, -s, c, 0, s, c, h, s, -c, h, -s); for (let k = 0; k < 4; k++) nn.push(0, 1, 0); u.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(o, o + 1, o + 2, o, o + 2, o + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; }
  begroeiing() {
    const M = this.mat = { loof: groen(this.tBlad, .006), berk: groen(this.tBlad, .009), wilg: groen(this.tBlad, .01), den: groen(this.tNaald, .004, { color: 0x5a7048 }), struik: groen(this.tBlad, .012), riet: groen(this.tRiet, .05), heide: groen(this.tHeide, .03), gras: groen(this.tGras, .12), helm: groen(this.tGras, .1), graan: groen(this.tGraan, .07) };
    const st = (r1, r2, h) => { const g = new THREE.CylinderGeometry(r1, r2, h, 7, 1, true); g.translate(0, h / 2, 0); return g; };
    // soort: [stam, kroon, stamkleur, kroonmateriaal, kroonstraal, kroonmidden, kroonhoogte, stamstraal]
    this.T = { loof: [st(.17, .32, 6), this.kroon(30, 3.3, 3, 7, 1.6), 0x6a5a48, M.loof, 3.3, 7, 3, .27], berk: [st(.08, .15, 7), this.kroon(22, 1.9, 3.2, 6.4, 1.15), 0xdcd8cc, M.berk, 1.9, 6.4, 3.2, .12], den: [st(.13, .24, 8.6), this.kroon(24, 2.4, 2, 9.2, 1.5, 1), 0x8a5a3c, M.den, 2.4, 9.2, 2, .2], wilg: [st(.42, .38, 2.1), this.kroon(20, 1.7, 1.5, 3.3, .95), 0x5c5040, M.wilg, 1.7, 3.3, 1.5, .42], struik: [null, this.kroon(13, 1.15, .8, .75, .7), 0, M.struik, 1.15, .75, .8, 0] };
    const vak = 250, per = new Map(), zet = (t, x, z, s) => { const y = grond(x, z) - .08, b = { t, x, z, y, s, r: this.T[t][4] * s, cy: y + this.T[t][5] * s, ch: this.T[t][6] * s, sr: this.T[t][7] * s, h: R() * 7 }; const k = t + Math.floor(x / vak) + ',' + Math.floor(z / vak); (per.get(k) ?? per.set(k, []).get(k)).push(b); this.bomen.push(b); const q = Math.floor(x / 20) + ',' + Math.floor(z / 20); (this.vak.get(q) ?? this.vak.set(q, []).get(q)).push(b); };
    const vrij = PLEKKEN.map(p => [p.x, p.z]);
    for (let z = -HALF; z < HALF; z += 7) for (let x = -HALF; x < HALF; x += 7) {
      const a = hash(x, z), X = x + (hash(z, x) - .5) * 6, Z = z + (hash(x + 5, z) - .5) * 6; if (opWeg(X, Z) || grond(X, Z) < .12) continue; const g = zone(X, Z), n = noise(X / 45, Z / 45), s = .75 + hash(x, z + 9) * .55; if (vrij.some(p => Math.hypot(p[0] - X, p[1] - Z) < 11)) continue;
      if (g === 'bos') { if (a < .4 && n > .25) zet(a < .09 ? 'berk' : 'loof', X, Z, s * 1.2); else if (a > .87) zet('struik', X, Z, s * 1.3); }
      else if (g === 'naald') { if (a < .42 && n > .2) zet(a < .03 ? 'berk' : 'den', X, Z, s * 1.15); else if (a > .95) zet('struik', X, Z, s); }
      else if (g === 'heide') { if (a < .014) zet(a < .007 ? 'den' : 'berk', X, Z, s * .8); else if (a > .965) zet('struik', X, Z, s * .75); }
      else if (g === 'duin') { if (a < .1 && n > .52) zet(a < .015 ? 'berk' : 'struik', X, Z, s * (a < .015 ? .65 : 1.15)); }
      else if (g === 'dorp') { if (a < .06) zet(a < .035 ? 'loof' : 'struik', X, Z, s * (a < .035 ? .8 : 1)); }
      else if (g === 'riet') { if (a < .018) zet(a < .008 ? 'wilg' : 'struik', X, Z, s * 1.1); }
      else if (g === 'rivier') { if (a < .03 && n > .45) zet(a < .02 ? 'wilg' : 'struik', X, Z, s * 1.3); }
      else if (g === 'heuvel') { if ((n > .66 && a < .4) || a < .006) zet(a < .27 ? 'loof' : 'struik', X, Z, s * 1.05); else if (a > .985) zet('struik', X, Z, s); }
      else if (g === 'akker') { if (Math.abs(((Z % 150) + 150) % 150 - 3) < 4 && a < .5) zet(a < .1 ? 'loof' : 'struik', X, Z, s); }
    }
    this.sloot.forEach((s, i) => { if (i % 2) return; for (let k = 3; k < s.length - 2; k += 3) if (hash(i, k) < .55) zet('wilg', s[k][0] + 3.6, s[k][1], .85 + hash(k, i) * .3); });
    // bomenrijen langs de dorpsweg
    WEGEN[0].forEach(([x, z], i) => { if (i % 4 === 0 && x > -720 && x < 500 && Math.abs(x + 190) > 60) for (const s of [-6.5, 6.5]) if (!opWeg(x, z + s)) zet('loof', x, z + s, .85); });
    const d = new THREE.Object3D(), c = new THREE.Color(); this.im = [];
    for (const [k, L] of per) { const t = this.T[L[0].t]; for (const deel of [0, 1]) { if (!t[deel]) continue; const im = new THREE.InstancedMesh(t[deel], deel ? t[3] : (this['st' + L[0].t] ??= new THREE.MeshLambertMaterial({ color: t[2] })), L.length); L.forEach((b, i) => { d.position.set(b.x, b.y, b.z); d.rotation.set(0, b.h, 0); d.scale.setScalar(b.s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); if (deel) { const v = .8 + hash(b.x * 9, b.z * 9) * .4; im.setColorAt(i, c.setRGB(v * (.95 + hash(b.z, b.x) * .15), v, v * .9)); } }); im.castShadow = true; im.receiveShadow = !!deel; im.computeBoundingSphere(); this.g.add(im); this.im.push(im); } }
    // riet
    const rp = new Map(); const rg = this.kruis(2.2, 2.3), stap = this.laag ? 2.7 : 2.1; this.rietrand = [];
    const rz = (x0, x1, z0, z1, f) => { for (let z = z0; z < z1; z += stap) for (let x = x0; x < x1; x += stap) { const X = x + (hash(x * 7, z * 7) - .5) * 2, Z = z + (hash(z * 7, x * 7) - .5) * 2, h = grond(X, Z); if (h < -.75 || !f(X, Z, h)) continue; const k = Math.floor(X / 130) + ',' + Math.floor(Z / 130); (rp.get(k) ?? rp.set(k, []).get(k)).push([X, h, Z]); } };
    rz(-240, 530, -780, -200, (x, z, h) => { const p = plasD(x, z); if (Math.abs(x - HUT.x) < 26 - (z + 330) * .2 && z > -330 && Math.abs(x - HUT.x) < 34 || opWeg(x, z)) return z > -290 && Math.abs(x - HUT.x) > 7 && !opWeg(x, z) && z > -262; const o = p > .93 && p < 1.33 && noise(x / 22, z / 22) > (p < 1.02 ? .42 : .3); if (o && p < 1.06 && hash(x * 3, z * 3) < .25) this.rietrand.push([x, z]); return o; });
    for (const s of this.sloot) for (const [x, z] of s) if (hash(x, z * 3) < .22) { const X = x - 2.1, k = Math.floor(X / 130) + ',' + Math.floor(z / 130); (rp.get(k) ?? rp.set(k, []).get(k)).push([X, grond(X, z) - .7, z]); }
    for (let x = -700; x < 1450; x += 3) for (const s of [-1, 1]) if (noise(x / 40, s * 9) > .55 && !BRUGGEN.some(b => Math.abs(x - b) < 14)) { const z = rivierZ(x) + s * (32 + hash(x, s) * 3), k = Math.floor(x / 130) + ',' + Math.floor(z / 130), h = grond(x, z); if (h < .6) (rp.get(k) ?? rp.set(k, []).get(k)).push([x, h, z]); }
    for (const L of rp.values()) { const im = new THREE.InstancedMesh(rg, M.riet, L.length); L.forEach(([x, y, z], i) => { d.position.set(x, y - .1, z); d.rotation.set(0, hash(x * 5, z * 5) * 7, 0); d.scale.set(1, .75 + hash(z * 5, x) * .5, 1); d.updateMatrix(); im.setMatrixAt(i, d.matrix); const v = .78 + hash(x, z * 2) * .35; im.setColorAt(i, c.setRGB(v, v, v)); }); im.computeBoundingSphere(); this.g.add(im); this.im.push(im); }
  }
  bomenBij(x, z, r) { const o = []; for (let a = Math.floor((x - r) / 20); a <= Math.floor((x + r) / 20); a++) for (let b = Math.floor((z - r) / 20); b <= Math.floor((z + r) / 20); b++) for (const t of this.vak.get(a + ',' + b) ?? []) if ((t.x - x) ** 2 + (t.z - z) ** 2 < r * r) o.push(t); return o; }
  zicht(a, b, eigen) { // vrij zicht van a naar b? (kronen als ellipsoïde)
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dz); let blok = 0; const gezien = new Set();
    for (let s = 8; s < L - 1; s += 12) for (const t of this.bomenBij(a.x + dx * s / L, a.z + dz * s / L, 14)) { if (t === eigen || gezien.has(t)) continue; gezien.add(t); const u = cl(((t.x - a.x) * dx + (t.z - a.z) * dz) / (L * L)), px = a.x + dx * u - t.x, py = a.y + dy * u - t.cy, pz = a.z + dz * u - t.z, q = (px * px + pz * pz) / (t.r * t.r * .55) + py * py / (t.ch * t.ch * .55); if (q < 1) blok += this.S === 'W' && t.t !== 'den' ? .3 : 1; if (px * px + pz * pz < t.sr * t.sr && py < 0) blok += 1; }
    if (blok >= 1) return false; const T = Math.hypot(L, dy); this.straal.set(a, new THREE.Vector3(dx / T, dy / T, dz / T)); this.straal.far = T - .35; if (this.straal.intersectObjects(this.dichtbij(a, T), false).length) return false; for (let s = 10; s < L; s += 10) { const u = s / L; if (u > .97) break; if (grond(a.x + dx * u, a.z + dz * u) > a.y + dy * u + .1) return false; } return true;
  }
  dichtbij(a, T) { return this.muren.filter(m => { const e = m.matrixWorld.elements; return Math.hypot(e[12] - a.x, e[14] - a.z) < T + 14; }); }
  wegen() {
    const t = tex(128, 128, x => { x.fillStyle = '#a5695a'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${R() < .5 ? '70,40,34' : '214,170,152'},.16)`; x.fillRect(R() * 128, R() * 128, 1.5, 1.5); } x.fillStyle = '#e8e2d6'; x.fillRect(62, 20, 4, 44); x.fillStyle = 'rgba(90,96,60,.5)'; x.fillRect(0, 0, 4, 128); x.fillRect(124, 0, 4, 128); });
    this.strook(WEGEN.map(w => ({ pts: w.filter(([x, z]) => !BRUGGEN.some(b => Math.abs(x - b) < 4 && Math.abs(z - rivierZ(b)) < 40)), w: 1.5, y: (x, z) => grond(x, z) + .1 })), new THREE.MeshLambertMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, side: THREE.DoubleSide }));
  }
  doos(g, w, h, d, x, y, z, kl, ry = 0) { const m = new THREE.Mesh(this.unit ??= new THREE.BoxGeometry(1, 1, 1), (this.mm ??= {})[kl] ??= new THREE.MeshLambertMaterial({ color: kl })); m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); if (w * h * d > .3) this.muren.push(m); return m; }
  dak(g, w, h, d, y, kl) { // zadeldak, nok langs z
    const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [0, h]].map(p => new THREE.Vector2(...p))), m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), (this.mm)[kl] ??= new THREE.MeshLambertMaterial({ color: kl })); m.position.set(0, y, -d / 2); m.castShadow = true; g.add(m); this.muren.push(m);
  }
  huis(x, z, ry, k = 0, groot = 1) {
    const g = new THREE.Group(), w = 7 * groot, d = 9.5 * groot, h = (groot > 1.2 ? 2.6 : 3.2); g.position.set(x, grond(x, z), z); g.rotation.y = ry; const muur = [0x9a4e36, 0xa8563c, 0x7e4030, 0xe4ddcc][k % 4], dakk = [0xb0532f, 0x4a4c50, 0xa04a2c][k % 3];
    this.doos(g, w, h + .4, d, 0, h / 2 - .2, 0, muur); this.dak(g, w + .9, w * .72, d + .8, h, dakk); this.doos(g, .7, 1.8, .7, 0, h + w * .72, d * .28, muur);
    for (const s of [-1, 1]) { this.doos(g, 1.3, 1.4, .1, s * w * .25, 1.7, d / 2 + .02, 0xf2f0ea); this.doos(g, 1.05, 1.15, .1, s * w * .25, 1.7, d / 2 + .06, 0x3a4a54); for (const q of [-.25, .25]) { this.doos(g, .1, 1.4, 1.4, s * w / 2, 1.7, d * q, 0xf2f0ea); this.doos(g, .12, 1.15, 1.15, s * w / 2 + s * .02, 1.7, d * q, 0x3a4a54); } } this.doos(g, 1, 2.1, .12, 0, 1.05, d / 2 + .02, 0x1e4a38);
    this.g.add(g); this.obst.push([x, z, Math.max(w, d) * .55]); g.updateMatrixWorld(); for (const q of [-.4, -.15, .1, .45]) this.daken.push(new THREE.Vector3(0, h + w * .72 * ((w) / (w + .9)) + .32 * groot, d * q).applyMatrix4(g.matrixWorld));
  }
  gebouwen() {
    this.mm = {}; const { x: dx, z: dz } = DORP; let i = 0;
    for (const [a, b, r] of [[-60, 28, 0], [-34, 32, .1], [-60, -26, 3.1], [-32, -24, 3.2], [40, 30, -.1], [66, 28, .05], [44, -30, 3.1], [72, -28, 3.2], [92, 24, 0], [-26, 62, 1.6], [22, 66, -1.5], [-24, 96, 1.5], [24, 100, -1.6], [-92, 26, .2], [-26, -66, 1.5], [22, -70, -1.6]]) this.huis(dx + a, dz + b, r, i++);
    // kerk
    const k = new THREE.Group(), kx = dx + 34, kz = dz - 62; k.position.set(kx, grond(kx, kz), kz); this.doos(k, 9, 7, 18, 0, 3.5, 5, 0x9a5a40); this.dak(k, 10, 6, 18.6, 7, 0x50545a); k.children.at(-1).position.z = -4.3; this.doos(k, 6, 19, 6, 0, 9.5, -7, 0x94543c); const sp = new THREE.Mesh(new THREE.ConeGeometry(4.6, 13, 4), this.mm[0x50545a]); sp.position.set(0, 25.5, -7); sp.rotation.y = Math.PI / 4; sp.castShadow = true; k.add(sp); this.doos(k, 1.8, 1.8, 6.2, 0, 15.5, -7, 0xf0ead8); this.g.add(k); this.obst.push([kx, kz, 10], [kx, kz + 10, 7]); this.daken.push(new THREE.Vector3(kx + 2.9, grond(kx, kz) + 19.05, kz - 9.9), new THREE.Vector3(kx - 2.9, grond(kx, kz) + 19.05, kz - 4.1));
    // molen
    const mx = -560, mz = -150, m = new THREE.Group(); m.position.set(mx, grond(mx, mz), mz); const ro = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 4.4, 11, 8), new THREE.MeshLambertMaterial({ color: 0x6a5238 })); ro.position.y = 6.5; ro.castShadow = true; m.add(ro); const vo = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.7, 1.6, 8), new THREE.MeshLambertMaterial({ color: 0x8c4a34 })); vo.position.y = .8; m.add(vo); const ka = new THREE.Mesh(new THREE.SphereGeometry(2.6, 10, 6, 0, 7, 0, 1.6), new THREE.MeshLambertMaterial({ color: 0x4a3c2c })); ka.position.y = 12; m.add(ka);
    this.wieken = new THREE.Group(); this.wieken.position.set(0, 12.6, 3); for (let q = 0; q < 4; q++) { const w = new THREE.Group(); this.doos(w, .25, 10, .2, 0, 5, 0, 0x5a4430); this.doos(w, 1.6, 8, .06, .9, 5.6, 0, 0xe8e0cc); w.rotation.z = q * Math.PI / 2; this.wieken.add(w); } m.add(this.wieken); m.rotation.y = -.7; this.g.add(m); this.obst.push([mx, mz, 5.5]);
    // boerderijen
    for (const [x, z, r] of [[-620, 40, .3], [-330, -500, 1.2], [330, 300, .2], [-650, 960, 1.4], [150, 1080, .5], [600, 1250, .9]]) { this.huis(x, z, r, x & 3, 1.7); this.huis(x + 22, z + 7, r + 1.57, 1, 1.3); }
    // vuurtoren
    const vx = -905, vz = 330, v = new THREE.Group(), vy = grond(vx, vz); v.position.set(vx, vy - 1, vz); for (let q = 0; q < 6; q++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(2.9 - q * .28, 3.15 - q * .28, 4.2, 14), new THREE.MeshLambertMaterial({ color: q % 2 ? 0xf2efe6 : 0xc23a2a })); c.position.y = 2.1 + q * 4.2; c.castShadow = true; v.add(c); } this.lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.2, 10), new THREE.MeshBasicMaterial({ color: 0xfff2c0 })); this.lamp.position.y = 26.3; v.add(this.lamp); const kp = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.8, 12), new THREE.MeshLambertMaterial({ color: 0x333333 })); kp.position.y = 28.3; v.add(kp); this.g.add(v); this.obst.push([vx, vz, 3.6]);
    // vogelkijkhut op palen, met steiger
    const h = new THREE.Group(); h.position.set(HUT.x, 0, HUT.z); const hout = 0xa38a66, don = 0x7c6448; for (const k of [hout, don]) this.mm[k] = new THREE.MeshLambertMaterial({ color: k, emissive: k, emissiveIntensity: .16 }); this.mHut = [this.mm[hout], this.mm[don]]; this.doos(h, 6.4, .16, 4.8, 0, HUT.y - .08, 0, hout); for (const a of [-3, 3]) for (const b of [-2.2, 2.2]) this.doos(h, .2, 4.8, .2, a, 1.3, b, don);
    this.doos(h, 6.4, .95, .1, 0, HUT.y + .47, -2.35, hout); this.doos(h, 6.4, .5, .1, 0, HUT.y + 2.35, -2.35, hout); for (const a of [-3.15, 3.15]) this.doos(h, .1, 2.6, 4.8, a, HUT.y + 1.3, 0, hout); for (const a of [-2.1, 2.1]) this.doos(h, 2.2, 2.6, .1, a, HUT.y + 1.3, 2.35, hout); this.doos(h, 7.2, .14, 5.8, 0, HUT.y + 2.72, 0, 0xa8955a); this.doos(h, 5.8, .08, .4, 0, HUT.y + .98, -2.15, don);
    this.doos(h, 2.2, .12, 32, 0, HUT.y - .07, 18, hout); for (let q = 4; q < 34; q += 5) for (const a of [-1, 1]) { this.doos(h, .12, 2.4, .12, a, .9, q, don); } for (const a of [-1.05, 1.05]) this.doos(h, .07, .1, 31, a, HUT.y + .85, 18, don); this.g.add(h);
    // bruggen
    for (const b of BRUGGEN) { const q = new THREE.Group(), z = rivierZ(b); q.position.set(b, 0, z); this.doos(q, 6, .4, 94, 0, 2.24, 0, 0xa8a094); for (const a of [-2.9, 2.9]) this.doos(q, .12, .1, 94, a, 3.4, 0, 0xf0f0ea); for (let w = -45; w <= 45; w += 6) for (const a of [-2.9, 2.9]) this.doos(q, .12, 1.1, .12, a, 2.9, w, 0xf0f0ea); for (const w of [-14, 14]) this.doos(q, 5, 5, 1.2, 0, 0, w, 0x8a8478); this.g.add(q); }
    // wegwijzers bij de kijkplekken
    for (const p of PLEKKEN) { if (p.id === 'hut') continue; const x = p.x + Math.sin(p.kijk + 2.3) * 7, z = p.z + Math.cos(p.kijk + 2.3) * 7, g = new THREE.Group(); g.position.set(x, grond(x, z), z); g.rotation.y = Math.atan2(p.x - x, p.z - z); this.doos(g, .1, 1.7, .1, 0, .85, 0, 0xf4f2ec); const t = tex(512, 96, c => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, 512, 96); c.fillStyle = '#c4142c'; c.font = '700 46px Overpass, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.naam, 256, 52, 480); }, false); const b = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .4), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); b.position.set(0, 1.6, .07); g.add(b); this.g.add(g); }
  }
  paaltjes() {
    const P = []; const pr = (x, z) => { if (!opWeg(x, z) && ['weiland', 'akker', 'duin', 'heuvel', 'rivier'].includes(zone(x, z)) && grond(x, z) > .3) P.push([x, grond(x, z), z]); };
    for (const s of this.sloot) s.forEach(([x, z], i) => { if (i % 2 === 0) pr(x + 3.2, z); }); for (let x = -700; x < 350; x += 12) for (const z of [800, 955, 1105]) pr(x, z); for (let z = -600; z < 700; z += 11) pr(-790, z);
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.06, .07, 1.35, 5), new THREE.MeshLambertMaterial({ color: 0x7d6e58 }), P.length), d = new THREE.Matrix4(); P.forEach(([x, y, z], i) => { im.setMatrixAt(i, d.makeTranslation(x, y + .6, z)); this.palen.push(new THREE.Vector3(x, y + 1.27, z)); }); im.computeBoundingSphere(); im.castShadow = true; this.g.add(im);
  }
  dieren() { // koeien, schapen
    const mk = (schaap) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = schaap ? '#efe9da' : '#f6f4ee'; x.fillRect(0, 0, 64, 64); if (!schaap) { x.fillStyle = '#1c1a1a'; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(R() * 64, R() * 64, 8 + R() * 12, 7 + R() * 9, R() * 3, 0, 7); x.fill(); } } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshLambertMaterial({ map: t }); };
    const zw = new THREE.MeshLambertMaterial({ color: 0x24201e }), bol = new THREE.SphereGeometry(1, 14, 10), po = new THREE.CylinderGeometry(.07, .06, 1, 6); this.mWarm = [zw]; const mats = [mk(0), mk(0), mk(1)]; this.mWarm.push(...mats); this.koeien = [];
    const beest = (x, z, sc) => { const g = new THREE.Group(), m = sc ? mats[2] : mats[(x | 0) & 1], s = sc ? .55 : 1, a = (r, px, py, pz, sx, sy, sz, ma) => { const q = new THREE.Mesh(r, ma); q.position.set(px, py, pz); q.scale.set(sx, sy, sz); q.castShadow = true; g.add(q); return q; }; a(bol, 0, 1.05, 0, 1.05, sc ? .62 : .5, sc ? .6 : .44, m); a(bol, .75, 1.1, 0, .45, .42, .34, m); const kp = new THREE.Group(); kp.position.set(1.05, 1.15, 0); g.add(kp); const k1 = new THREE.Mesh(bol, sc ? zw : m); k1.scale.set(.36, .2, .19); k1.position.set(.25, .02, 0); k1.rotation.z = -.5; kp.add(k1); for (const q of [-1, 1]) { const o = new THREE.Mesh(bol, zw); o.scale.set(.05, .06, .15); o.position.set(.02, .16, q * .2); kp.add(o); } for (const px of [-.7, .7]) for (const pz of [-.24, .24]) a(po, px, .42, pz, 1, .84, 1, sc ? zw : m); g.scale.setScalar(s); g.position.set(x, grond(x, z), z); g.rotation.y = R() * 7; this.g.add(g); this.koeien.push({ g, kp, f: R() * 9 }); this.obst.push([x, z, 1]); };
    for (const [cx, cz, n] of [[-430, -260, 7], [-250, -330, 6], [60, 230, 7], [-520, 330, 6], [250, rivierZ(250) - 75, 5]]) for (let i = 0; i < n; i++) { const x = cx + (R() - .5) * 66, z = cz + (R() - .5) * 90; if (!opWeg(x, z) && ['weiland', 'rivier'].includes(zone(x, z)) && Math.abs(((x + 700) % 90 + 90) % 90 - 45) < 38) beest(x, z, 0); } for (let i = 0; i < 16; i++) beest(-420 + i * 44 + R() * 20, -978 + R() * 6, 1);
  }
  nabij() { // gras vlakbij waar je kijkt; schuift mee
    const n = this.nN = this.laag ? 1500 : 3600; this.nm = {}; for (const [k, w, h] of [['gras', .55, .3], ['heide', 1.25, .55], ['helm', .9, .8], ['graan', .8, .85]]) { const m = new THREE.InstancedMesh(this.kruis(w, h), this.mat[k], n); m.frustumCulled = false; m.count = 0; m.receiveShadow = true; this.g.add(m); this.nm[k] = m; }
  }
  nabijUpdate(x, z) {
    const st = 4, kx = Math.round(x / st), kz = Math.round(z / st), key = kx + ',' + kz; if (key === this.nabijKey) return; this.nabijKey = key; const cnt = { gras: 0, heide: 0, helm: 0, graan: 0 }, d = this._d ??= new THREE.Object3D(), c = this._c ??= new THREE.Color(), RR = this.laag ? 24 : 34, s = Math.sqrt(4 * RR * RR / this.nN) * .92, i0 = Math.floor((kx * st - RR) / s), i1 = i0 + Math.ceil(2 * RR / s), j0 = Math.floor((kz * st - RR) / s), j1 = j0 + Math.ceil(2 * RR / s);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const a = hash(i, j), X = (i + a) * s, Z = (j + hash(j, i)) * s, r = Math.hypot(X - kx * st, Z - kz * st); if (r > RR) continue; const g = zone(X, Z), y = grond(X, Z); if (y < .1 || opWeg(X, Z)) continue; let t, v = 1; const n = fbm(X / 34, Z / 34);
      if (g === 'heide') t = n > .64 ? null : a < .88 ? 'heide' : 'gras'; else if (g === 'duin') t = a < .42 ? 'helm' : null; else if (g === 'akker') { const q = hash(Math.floor((X + n * 6) / 115), Math.floor(Z / 150)); t = q < .4 ? null : q < .75 ? 'graan' : 'gras'; } else if (g === 'naald' || g === 'bos') t = a < .3 ? 'gras' : null; else if (['weiland', 'dorp', 'rivier', 'heuvel', 'riet'].includes(g)) { t = 'gras'; if (g === 'heuvel' && Math.hypot(X - GROEVE[0], Z - GROEVE[1]) < 100) t = null; if (Math.abs(((X + 700) % 90 + 90) % 90) < 2.7 && g === 'weiland') t = null; } if (!t || cnt[t] >= this.nN) continue;
      const m = this.nm[t], e = 1 - (r / RR) ** 4 * .85; d.position.set(X, y - .02, Z); d.rotation.set(0, a * 40, 0); d.scale.set(1, (.6 + hash(i + 3, j) * .7) * e, 1); d.updateMatrix(); m.setMatrixAt(cnt[t], d.matrix); v = .85 + hash(i, j + 7) * .3; m.setColorAt(cnt[t], g === 'weiland' && hash(i * 3, j) > .965 && this.S !== 'W' ? c.setRGB(2.4, 2.1, .5) : c.setRGB(v, v, v)); cnt[t]++;
    }
    for (const k in cnt) { const m = this.nm[k]; m.count = cnt[k]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  update(t, dt) {
    wind.value = t; this.tWater.offset.set(t * .035, t * .022); this.wieken.rotation.z = -t * .5; for (const k of this.koeien) { const a = Math.sin(t * .13 + k.f); k.kp.rotation.z = a > 0 ? -1.1 * ss(0, .3, a) + Math.sin(t * 3 + k.f) * .03 : 0; k.kp.position.y = a > 0 ? 1.15 - .1 * ss(0, .3, a) : 1.15; }
    this.schuim.forEach((s, i) => { const f = (t * .09 + i / 4) % 1; s.position.x = -26 + f * 30; s.material.opacity = Math.sin(f * Math.PI) * .85; s.position.y = .1 + Math.max(0, f - .8) * .6; });
  }
}
// kaart als canvas
export function kaart(px) {
  const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'), d = x.createImageData(px, px), K = { zee: '#9cc7d8', strand: '#f3e4b4', duin: '#e4d490', wad: '#c4bda0', weiland: '#c3dc8c', plas: '#9cc7d8', riet: '#cdbf78', bos: '#7fb068', naald: '#5f9468', heide: '#cfa0c0', dorp: '#e8b49c', akker: '#ecd892', rivier: '#b4d49a', heuvel: '#a8c878' }, rgb = Object.fromEntries(Object.entries(K).map(([k, v]) => [k, [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16))]));
  for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { const X = (i + .5) / px * 3000 - 1500, Z = (j + .5) / px * 3000 - 1500, h = grond(X, Z), g = zone(X, Z); let k = rgb[h < 0 && g !== 'wad' ? 'zee' : h < -.12 ? 'zee' : g]; const s = 1 + cl((grond(X - 9, Z - 9) - grond(X + 9, Z + 9)) * -.035, -.18, .14); const o = (j * px + i) * 4; for (let q = 0; q < 3; q++) d.data[o + q] = Math.min(255, k[q] * s); d.data[o + 3] = 255; }
  x.putImageData(d, 0, 0); const s = px / 3000, P = ([a, b]) => [(a + 1500) * s, (b + 1500) * s]; for (const [w, k] of [[5, '#fff'], [2, '#b0503c']]) { x.lineWidth = w * px / 1000; x.strokeStyle = k; x.lineJoin = 'round'; for (const g of WEGEN) { x.beginPath(); g.forEach((p, i) => i ? x.lineTo(...P(p)) : x.moveTo(...P(p))); x.stroke(); } } return c;
}
