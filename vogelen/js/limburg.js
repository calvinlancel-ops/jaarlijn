// Limburgs beekdal: een beek die door de heuvels slingert, een steile mergelwand, vakwerkhuizen, een boomgaard en een wijngaard.
import * as THREE from '../vendor/three.module.min.js';
import { plaat, RELIEF, RELIEF_N, VUIL } from './groen.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const VIJVER = [1690, 1405, 30]; export const WAND = { x: 1915, z: 1725 };
const P0 = [[2385, 2130], [2250, 2015], [2120, 1962], [2015, 1885], [1962, 1775], [1882, 1682], [1792, 1603], [1732, 1502], [1690, 1410]];
export const BEEK = []; { const c = new THREE.CatmullRomCurve3(P0.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'), L = c.getLength(), n = Math.ceil(L / 5); c.getSpacedPoints(n).forEach(({ x, z }, i, A) => { const u = i / n, sl = Math.sin(i * .19) * 4 * Math.sin(u * 3.14), a = A[Math.max(0, i - 1)], b = A[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l; BEEK.push({ x: x + nx * sl, z: z + nz * sl, nx, nz, y: 14 * Math.pow(Math.max(0, 1 - u / .955), 1.15) }); }); }
const vak = new Map(), sl = (a, b) => a * 4096 + b; for (let i = 1; i < BEEK.length; i++) { const p = BEEK[i], X = Math.floor(p.x / 20), Z = Math.floor(p.z / 20); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const k = sl(X + a, Z + b); (vak.get(k) ?? vak.set(k, []).get(k)).push(i); } }
function bij(L, x, z) { let bd = 1e9, by = 0, bk = 1; for (const i of L) { const a = BEEK[i - 1], b = BEEK[i], dx = b.x - a.x, dz = b.z - a.z, u = cl(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)), ex = x - a.x - dx * u, ez = z - a.z - dz * u, d = Math.hypot(ex, ez); if (d < bd) { bd = d; by = mix(a.y, b.y, u); bk = ex * a.nx + ez * a.nz > 0 ? 1 : -1; } } return { d: bd, y: by, kant: bk }; }
const alles = BEEK.map((_, i) => i).slice(1);
export const beekBij = (x, z) => { const L = vak.get(sl(Math.floor(x / 20), Math.floor(z / 20))); return L ? bij(L, x, z) : null; };
export const beekPeil = (x, z) => { if (x < 1600 || z < 1350) return null; const b = beekBij(x, z); return b && b.d < 7.5 ? b.y : null; };
export const inDal = (x, z) => x > 1560 && z > 1240;
export function dalHoogte(x, z, h, fbm) { // h: hoogte zonder dal
  const W = ss(1500, 1640, x) * ss(1190, 1310, z); if (W <= 0) return h; const b = bij(alles, x, z), n = fbm(x / 60, z / 60) - .5, vd = Math.hypot(x - VIJVER[0], z - VIJVER[1]) + n * 14, d = Math.min(b.d, Math.max(0, vd - VIJVER[2] + 6)), vloer = b.y + .8 + n * .5, top = 27 + 20 * fbm(x / 300 + 7, z / 300);
  const steil = b.kant > 0 ? 0 : ss(105, 60, Math.hypot(x - WAND.x, z - WAND.z)), zacht = ss(20, 205, d + n * 50), recht = ss(22, 31, d) * .62 + ss(31, 150, d) * .38; let y = vloer + (top - vloer) * mix(zacht, recht, steil);
  y = mix(y, b.y - .8, ss(9.5, 4.6, b.d) * ss(24, 34, vd)); y = mix(y, -1.5, ss(VIJVER[2] + 4, VIJVER[2] - 8, vd)); return mix(h, y, W);
}
// Mergel zoals in een echte groeve: banken van wisselende dikte, vuursteen in rijen, scheuren die van boven naar beneden lopen, en groene aanslag waar water langs druipt
const mergel = () => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, map: plaat('rots') }); m.onBeforeCompile = s => {
  s.vertexShader = 'varying vec3 vP; varying vec3 vN2;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vP = position; vN2 = normal;');
  s.fragmentShader = 'varying vec3 vP, vN2;\n#define RELIEF_K 90.\n' + VUIL + RELIEF + s.fragmentShader.replace('#include <map_fragment>', '').replace('#include <normal_fragment_maps>', RELIEF_N).replace('#include <color_fragment>', `{
    float u = abs(vN2.x) > abs(vN2.z) ? vP.z : vP.x, w = vP.x * .8 + vP.z * .6, pl = smoothstep(.45, .7, abs(vN2.y)), op = smoothstep(.72, .93, abs(vN2.y)), sch = vP.y + (vn(vec2(w * .07, 3.)) - .5) * 2.2 + (vn(vec2(u * .5, vP.y * .7)) - .5) * .3;
    float dik = sch * .82 + sin(sch * .9) * .55, laag = floor(dik), f = fract(dik), lh = vh(vec2(laag, 7.)); vec3 k = mix(vec3(.62, .54, .36), vec3(.86, .80, .62), lh) * (.86 + .28 * vn(vec2(u * 1.3, vP.y * 5.)));
    float voeg = smoothstep(.0, .06, f) * smoothstep(1., .93, f), ks = mix(texture2D(map, vec2(u, vP.y) / 2.6).g, texture2D(map, vP.xz / 2.6).g, pl), kf = mix(texture2D(map, vec2(u, vP.y) / .7).g, texture2D(map, vP.xz / .7).g, pl); k *= .7 + ks * .9; k *= .82 + kf * .55; gH = ks * .10 + kf * .025 + voeg * .07 + lh * .05;
    k *= mix(.5, 1., voeg); float si = step(.62, vh(vec2(laag, 3.))) * smoothstep(.16, .02, abs(f - .45) + (vn(vec2(u * 2.6, laag * 5.)) - .5) * .5); k = mix(k, vec3(.075, .075, .085) * (.7 + kf), si * .9); gH += si * .05;
    float sr = abs(vn(vec2(u * .55 + sin(vP.y * .6) * .16, vP.y * .13)) - .5), sp = smoothstep(.022, .0, sr); float s2 = smoothstep(.03, .0, abs(vn(vec2(u * 1.7 + vP.y * .25, vP.y * .5 + 9.)) - .5)) * .5; k *= 1. - max(sp, s2) * .72; gH -= max(sp, s2) * .16;
    float dr = smoothstep(.52, .8, vn(vec2(u * .8, vP.y * .06 + 4.))) * smoothstep(.3, .7, vn(vec2(u * 4., vP.y * .5))); k = mix(k, k * vec3(.45, .56, .30), dr * .75); k = mix(k, k * vec3(1.05, .74, .42), smoothstep(.6, .85, vn(vec2(u * .35 + 20., vP.y * .4))) * .5);
    float kg = texture2D(map, vP.xz / 1.9).g; vec3 gr = vColor * (.45 + kg * .9) * (.8 + .4 * vn(vP.xz * .4)); diffuseColor.rgb = mix(k * vColor.b * 1.35, gr, max(op, step(vColor.b, .3))); gH *= 1. - op; }`); }; m.customProgramCacheKey = () => 'mergel2'; return m; };
// ───── steile wand: laag op laag mergel met vuursteenbanden, richels en een grot ─────
export function rotswand(W, lijn, grond, hash, noise) { // lijn: [x, z, nx, nz] langs de voet; n wijst de berg in
  lijn = lijn.flatMap((e, i) => i ? [.5, 1].map(t => { const v = lijn[i - 1].map((a, k) => a + (e[k] - a) * t), l = Math.hypot(v[2], v[3]) || 1; return [v[0], v[1], v[2] / l, v[3] / l]; }) : [e]);
  const p = [], c = [], ix = [], R = 34, bank = y => { const d = y * .5 + Math.sin(y * .55) * .5; return hash(Math.floor(d) + 40, 5) * 1.5 - ss(.8, 1, d % 1) * .5; }, uit = (i, j, y) => (noise(i * .17 + 9, y * .24) - .5) * 4.2 + (noise(i * .6, y * .9 + 5) - .5) * 1.3 + (noise(i * 1.3, y * 2.1) - .5) * .5 + bank(y + 30 + (noise(i * .09, 2) - .5) * 3); const K = new THREE.Color(); W.richels ??= [];
  const rand = lijn.map(([x, z, nx, nz]) => grond(x + nx * 18, z + nz * 18) + .4), glad = i => { let s = 0, n = 0; for (let k = -8; k <= 8; k++) if (rand[i + k] !== undefined) { s += rand[i + k]; n++; } return s / n; };
  lijn.forEach(([x, z, nx, nz], i) => { const y0 = grond(x, z) - 1.2, y1 = glad(i), eind = ss(0, 6, i) * ss(lijn.length - 1, lijn.length - 7, i), Y1 = mix(y0 + 1, Math.max(y0 + 1.5, y1), eind);
    for (let j = 0; j <= R + 2; j++) { const t = Math.min(1, j / R), y = mix(y0, Y1, t), in_ = j > R ? (j - R) * 8.5 : uit(i, j, y) + t * 1.6, X = x + nx * (2 + in_), Z = z + nz * (2 + in_), yy = j > R ? Math.max(Y1 - .15, grond(X, Z) + (j === R + 2 ? -.4 : .1)) : y; p.push(X, yy, Z); const v = (.86 + noise(i * .45, j * .35) * .24) * (.72 + .28 * ss(0, .16, t)); K.set(j > R ? '#7d8a4c' : '#f4efe2'); c.push(K.r * v, K.g * v, K.b * v); if (i && j) { const a = i * (R + 3) + j; ix.push(a - R - 4, a - R - 3, a - 1, a - R - 3, a, a - 1); }
      if (j > 3 && j < R && eind > .95 && Y1 - y0 > 8 && j % 3 === 0 && hash(i * 7, j * 3) < .12) W.richels.push(new THREE.Vector3(x + nx * (1.75 + in_), y + .02, z + nz * (1.75 + in_))); }
    if (eind > .4 && i % 5 === 2 && Y1 - y0 > 4) (W.rotsvoet ??= []).push([x, z, nx, nz, y0 + 1.2, Y1]);
    if (i % 4 === 0 && eind > .3) { const r = Math.atan2(nx, nz); W.rail(x + nx * 5.5, z + nz * 5.5, 2.8, 4.2, y0 - 3, Y1 + 2, r); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, W.mRots ??= mergel()); m.castShadow = m.receiveShadow = true; W.ver(m, 1800); W.g.add(m); return m;
}
export function vakwerk(W, L) {
  const B = 0x3a2a20; for (const [x, z, r, s] of L) { W.huis(x, z, r, 3, s); const f = W.fijn.at(-1), w = 7 * s, D = 9.5 * s, h = 3.2, k = (a, b, c, X, Y, Z, rz = 0, rx = 0) => { const m = W.doos(f, a, b, c, X, Y, Z, B); m.rotation.set(rx, 0, rz); m.castShadow = false; };
    for (const S of [-1, 1]) { for (const Y of [.32, h - .12]) { k(.05, .17, D, S * (w / 2 + .02), Y, 0); k(w, .17, .05, 0, Y, S * (D / 2 + .02)); } for (const a of [-.49, .49]) { k(.17, h, .05, a * w, h / 2, S * (D / 2 + .02)); k(.05, h, .17, S * (w / 2 + .02), h / 2, a * D); } for (const a of [-.16, .16]) k(.05, h, .13, S * (w / 2 + .02), h / 2, a * D); k(.12, h + w * .62, .05, 0, h + w * .3, S * (D / 2 + .02)); for (const q of [-1, 1]) { k(.12, w * .5, .05, q * w * .2, h + w * .19, S * (D / 2 + .03), q * .62); } k(w * .62, .13, .05, 0, h + w * .24, S * (D / 2 + .02)); } }
}
export function bouwDal(W, { grond, hash, noise, GROEVE, opWeg }) {
  // beek
  const nat = W.strook([{ pts: BEEK.filter(b => b.y > .02).map(b => [b.x, b.z]), w: 7.6, y: (x, z) => beekBij(x, z)?.y ?? 0 }], W.mSloot); W.stilWater.push(nat);
  // stenen en stroomversnellingen
  const st = []; for (let i = 6; i < BEEK.length - 14; i++) { const b = BEEK[i]; for (let q = 0; q < 3; q++) if (hash(i, q) < (i % 17 < 3 ? .9 : .28)) { const o = (hash(q, i) - .5) * 7.6; st.push([b.x + b.nx * o + hash(i, q + 7) * 3, b.z + b.nz * o, .16 + hash(i + 3, q) * .42]); } }
  const im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xb4ae9e, map: plaat('rots') }), st.length), d = new THREE.Object3D(); st.forEach(([x, z, s], i) => { d.position.set(x, grond(x, z) + s * .25, z); d.rotation.set(hash(i, 1) * 7, hash(i, 2) * 7, 0); d.scale.set(s * 1.25, s * .8, s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.computeBoundingSphere(); im.castShadow = im.receiveShadow = true; W.ver(im, 420); W.g.add(im); W.stenen = st;
  // wanden: in het dal en rond de groeve
  const w1 = []; BEEK.forEach(b => { const D = Math.hypot(b.x - b.nx * 20 - WAND.x, b.z - b.nz * 20 - WAND.z); if (D < 78) for (const u of [0, .5]) w1.push([b.x - b.nx * 15 + (u ? (BEEK[BEEK.indexOf(b) + 1]?.x ?? b.x) - b.x : 0) * u, b.z - b.nz * 15 + (u ? (BEEK[BEEK.indexOf(b) + 1]?.z ?? b.z) - b.z : 0) * u, -b.nx, -b.nz]); }); rotswand(W, w1, grond, hash, noise);
  const boog = []; let run = []; for (let a = 0; a <= 6.4; a += .028) { const nx = Math.cos(a), nz = Math.sin(a); let r = GROEVE[2] - 16; const y0 = grond(GROEVE[0] + nx * r, GROEVE[1] + nz * r); while (r < GROEVE[2] + 22 && grond(GROEVE[0] + nx * r, GROEVE[1] + nz * r) < y0 + 2.2) r++; const x = GROEVE[0] + nx * r, z = GROEVE[1] + nz * r, hoog = grond(x + nx * 13, z + nz * 13) - y0; if (hoog > 6 && ![0, 6, 12, 18].some(o => opWeg(x + nx * o, z + nz * o))) run.push([x, z, nx, nz, r]); else { if (run.length > 14) boog.push(run); run = []; } } if (run.length > 14) boog.push(run);
  for (const L of boog) { for (let k = 0; k < 4; k++) for (let i = 1; i < L.length - 1; i++) { const r = (L[i - 1][4] + L[i][4] + L[i + 1][4]) / 3; L[i][4] = r; L[i][0] = GROEVE[0] + L[i][2] * r; L[i][1] = GROEVE[1] + L[i][3] * r; } rotswand(W, L.map(e => e.slice(0, 4)), grond, hash, noise); }
  // vakwerk
  W.vakwerk = (W, L) => vakwerk(W, L); vakwerk(W, [[1868, 1478, 1.9, 1], [1842, 1512, 1.75, 1.05], [1905, 1492, -1.2, 1], [1880, 1446, 1.8, 1.1], [1918, 1452, -1.35, 1]]); const B = 0x3a2a20;
  // wegkruis en leuning op de duiker
  { const [x, z] = [1874, 1530], y = grond(x, z), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = 2; W.doos(g, .7, .5, .7, 0, .2, 0, 0x9a9488); W.doos(g, .16, 2.6, .16, 0, 1.6, 0, B); W.doos(g, 1.1, .14, .14, 0, 2.3, 0, B); W.g.add(g); W.obst.push([x, z, .45]); }
}
export const WIJN = { x: 1985, z: 1500, r: -.45, rijen: 9, lang: 46 };
export function wijngaard(A) { const c = Math.cos(WIJN.r), s = Math.sin(WIJN.r); for (let i = 0; i < WIJN.rijen; i++) for (let a = 0; a < WIJN.lang; a += 1.25) { const u = a - WIJN.lang / 2, v = (i - WIJN.rijen / 2) * 2.4, x = WIJN.x + u * c + v * s, z = WIJN.z - u * s + v * c; if (A.vrij(x, z, .3)) A.zet('haag', x, z, WIJN.r, .92); } }
