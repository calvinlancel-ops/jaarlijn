// Groot wild: burlende edelherten in september, bevers bij hun burcht in de rivier, en karpers die vlak onder het water hangen.
import * as THREE from '../vendor/three.module.min.js';
import * as G from './game.js';
import { Dier } from './dieren.js';
import { stofje } from './gewoonte.js';
import { grond, peil, hash, rivierZ, EXTRA } from './world.js';
import { bouw, buis, doos, bol } from './modellen.js';
import { burl, tik } from './audio.js';
import * as wroeters from './wroeters.js';
import * as lammetjes from './lammetjes.js';
import { alle as honden } from './honden.js';
const P = G.P, TOUCH = matchMedia('(pointer: coarse)').matches, V = (x, y, z) => new THREE.Vector3(x, y, z), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), af = (a, b, c, d) => Math.hypot(a - c, b - d), rnd = (a, b) => a + Math.random() * (b - a), hoek = a => Math.atan2(Math.sin(a), Math.cos(a)), D = new THREE.Object3D();
export const BURCHT = [[470, rivierZ(470) - 34], [-420, rivierZ(-420) - 34], [1128, 3414, 1.05]]; /* de derde ligt in het Verdronken Bos, waar het water hoger staat */
const mt = new THREE.MeshLambertMaterial({ vertexColors: true }); let t = 0; const L = [], vis = []; export const bevers = () => [...L, ...wroeters.lijst()];

EXTRA.push(W => { // burcht: hoop takken en modder tegen de oever, met afgeknaagde stammen eromheen
  for (const [n, [X, Z, Y = 0]] of BURCHT.entries()) {
    const T = [], r = i => hash(i * 7 + n * 911, 33), HOUT = ['#a2937e', '#85745f', '#b8aa96', '#6e5c49', '#cbbb9f'], S = 2.9, H = 1.55, top = (x, z) => H * Math.max(0, 1 - (x * x + z * z) / (S * S)) ** .7;
    T.push([bol, '#4a3e30', [0, -.25, 0], , [S * .93, H + .1, S * .93]]);
    for (let i = 0; i < 260; i++) { const a = r(i) * 6.283, q = Math.sqrt(r(i + 300)) * S * .97, x = Math.cos(a) * q, z = Math.sin(a) * q, l = .5 + r(i + 600) * 1.3, h = a + 1.57 + (r(i + 900) - .5) * 2.2, y = top(x, z) + .02 + r(i + 1200) * .1, k = -(q / S) * .55 * Math.cos(h - a), dx = Math.cos(h) * l / 2, dz = Math.sin(h) * l / 2; T.push(buis([x - dx, y - k * l / 2, z - dz], [x + dx, y + k * l / 2 + (r(i + 5) - .4) * .22, z + dz], .014 + r(i + 40) ** 2 * .05, HOUT[r(i + 77) * 5 | 0])); }
    const m = new THREE.Mesh(bouw(T), mt); m.position.set(X, Y + .05, Z); m.castShadow = m.receiveShadow = true; W.g.add(m); m.updateWorldMatrix(true, false); W.ver(m, 420); W.obst.push([X, Z, S * .86]);
    // afgeknaagde bomen op de oever: potloodpunt, lichte spaanders, stam ernaast
    for (let i = 0, k = 0; i < 40 && k < 7; i++) { const x = X + (r(i + 50) - .5) * 34, z = Z - 9 - r(i + 80) * 15, y = grond(x, z); if (y < Y + .25) continue; const d = .07 + r(i + 20) * .11, h = .38 + r(i) * .2, A = r(i + 9) * 6.28, B = [], bast = ['#6b6152', '#8a8478', '#5c4c3a'][i % 3], ligt = k % 3 < 2, l = 3.2 + r(i + 4) * 3; k++;
      B.push([new THREE.CylinderGeometry(d * 1.02, d * 1.25, h * .62, 9), bast, [0, h * .31, 0]], [new THREE.CylinderGeometry(d * .16, d * 1.0, h * .55, 9, 4), '#dcc08a', [0, h * .87, 0]]);
      for (let j = 0; j < 26; j++) { const a = r(j + i * 40) * 6.28, q = d + r(j + i * 40 + 7) * .45; B.push([doos, j % 3 ? '#e2c896' : '#c8a870', [Math.cos(a) * q, .015, Math.sin(a) * q], [r(j) * .5, a, 0], [.05, .008, .022]]); }
      if (ligt) { const c = Math.cos(A), s = Math.sin(A), p = q => [c * (d + .15 + q), Math.max(.1, d * .9) + grond(x + c * (d + .15 + q), z + s * (d + .15 + q)) - y, s * (d + .15 + q)]; B.push(buis(p(.18), p(l), d * .92, bast), [new THREE.CylinderGeometry(d * .15, d * .92, .32, 9), '#dcc08a', p(.04), [0, -A, Math.PI / 2]]); for (let j = 0; j < 7; j++) { const q = p(l * (.45 + j * .08)), a = r(j + i) * 6.28, u = .5 + r(j + i + 60) * .7; B.push(buis(q, [q[0] + Math.cos(a) * u, q[1] + .25 + r(j) * .4, q[2] + Math.sin(a) * u], .018, bast)); } }
      const b = new THREE.Mesh(bouw(B), mt); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; W.g.add(b); b.updateWorldMatrix(true, false); W.ver(b, 160); W.obst.push([x, z, d + .05]); }
    for (let i = 0; i < 2; i++) L.push({ soort: 'bever', bx: X, bz: Z, i, x: X + 6 + i * 5, z: Z + 8, h: 0, f: hash(i, n) * 60, m: null, a: 999, duik: 0 });
  }
  // karpers: donkere ruggen onder het oppervlak
  for (const [x, z, n, r] of [[300, rivierZ(300) - 30.5, 12, 6], [470, rivierZ(470) - 29, 8, 6], [150, -300, 9, 10], [1500, -1525, 6, 9], [-160, rivierZ(-160) + 28, 6, 7], ...W.plas ?? []]) for (let i = 0; i < n; i++) vis.push({ cx: x, cz: z, r, x: x + rnd(-r, r), z: z + rnd(-r, r), h: rnd(0, 6), v: .1, f: rnd(0, 9), t: rnd(0, 9), s: rnd(.75, 1.25), d: rnd(.13, .3) });
});
let vm = null, vu = null;
function visMesh() { // karper: hoog lijf, grote schubben, staart die golft
  const NZ = 22, NR = 12, p = [], c = [], ix = [], k = new THREE.Color(), S = [[-.36, .008, .012], [-.33, .03, .034], [-.25, .055, .075], [-.12, .07, .108], [.05, .062, .098], [.2, .032, .055], [.29, .014, .032], [.31, .006, .07], [.4, .003, .1]], st = q => { const i = Math.min(S.length - 2, q | 0), f = q - i; return [0, 1, 2].map(a => S[i][a] + (S[i + 1][a] - S[i][a]) * f); };
  for (let i = 0; i <= NZ; i++) { const q = st(i / NZ * (S.length - 1)); for (let j = 0; j <= NR; j++) { const h = j / NR * 6.283, C = Math.cos(h), s = Math.sin(h); p.push(s * q[1], C * q[2] + (q[0] > .3 ? C * .02 * Math.abs(q[0] - .3) * 10 : 0), q[0]); k.set(C > .45 ? '#4a4026' : C > -.3 ? '#8a6e34' : '#c8b070'); if (q[0] > .28) k.set('#6a4a28'); const w = .85 + .3 * ((i + j) % 2); c.push(k.r * w, k.g * w, k.b * w); } }
  for (let i = 0; i < NZ; i++) for (let j = 0; j < NR; j++) { const q = i * (NR + 1) + j; ix.push(q, q + 1, q + NR + 1, q + 1, q + NR + 2, q + NR + 1); }
  { const o = p.length / 3; for (const [z, y] of [[-.1, .1], [-.05, .165], [.02, .15], [.17, .09], [.17, .05]]) { p.push(0, y, z); k.set('#5a4a2a'); c.push(k.r, k.g, k.b); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3, o, o + 3, o + 4); for (const s of [-1, 1]) { const q = p.length / 3; p.push(s * .05, -.05, -.2, s * .17, -.075, -.12, s * .09, -.07, -.09); for (let i = 0; i < 3; i++) c.push(k.r, k.g, k.b); ix.push(q, q + 1, q + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); g.setAttribute('aF', vu = new THREE.InstancedBufferAttribute(new Float32Array(vis.length * 2), 2));
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, defines: { GEENWIT: '' } }); m.onBeforeCompile = s => { s.vertexShader = 'attribute vec2 aF;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n { float q = smoothstep(-.2, .4, position.z); transformed.x += sin(aF.x - position.z * 7.) * .09 * q * q * aF.y; }'); }; m.customProgramCacheKey = () => 'karper';
  vm = new THREE.InstancedMesh(g, m, vis.length); vm.frustumCulled = false; G.scene.add(vm); }
let vT = 0; function vissen(dt) {
  if (!vis.length) return; if (!vm) visMesh(); let n = 0; const koud = [12, 1, 2].includes(G.maand()); for (const v of vis) { const d = af(v.cx, v.cz, P.x, P.z); if (d > 75 || koud) continue; const a = af(v.x, v.z, P.x, P.z), bang = a < 3.5 && (P.snel ?? 0) > .8;
    if ((v.t -= dt) < 0) { v.t = rnd(3, 12); v.doel = af(v.x, v.z, v.cx, v.cz) > v.r ? Math.atan2(v.x - v.cx, v.z - v.cz) : v.h + rnd(-1.4, 1.4); v.w = Math.random() < .3 ? .02 : rnd(.08, .35); if (Math.random() < .1 && a < 40) { v.op = 1.1; } } if (bang) { v.w = 1.6; v.t = 1.5; v.doel = Math.atan2(P.x - v.x, P.z - v.z); }
    v.v += ((v.w ?? .1) - v.v) * Math.min(1, dt * 2.5); v.h += hoek((v.doel ?? v.h) - v.h) * Math.min(1, dt * .9); const nx = v.x - Math.sin(v.h) * v.v * dt, nz = v.z - Math.cos(v.h) * v.v * dt, w = peil(nx, nz) ?? 0; if (w - grond(nx, nz) > .5) { v.x = nx; v.z = nz; } else v.doel = Math.atan2(v.x - v.cx, v.z - v.cz) + rnd(-.6, .6);
    v.f += dt * (2 + v.v * 9); let y = w - v.d - .1 * v.s; if (v.op > 0) { const was = v.op; v.op -= dt; y += .16 * Math.sin(cl(v.op / 1.1) * 3.14); if (was > .55 && v.op <= .55) G.plons(v.x, w, v.z); } D.position.set(v.x, y, v.z); D.rotation.set(v.op > 0 ? .3 * Math.sin(v.op * 5.7) : 0, v.h, 0); D.scale.setScalar(v.s); D.updateMatrix(); vm.setMatrixAt(n, D.matrix); vu.setXY(n++, v.f, .35 + v.v); }
  vm.count = n; vm.visible = n > 0; if (n) { vm.instanceMatrix.needsUpdate = true; vu.needsUpdate = true; }
}
function beverStap(dt) {
  const wakker = G.dag < .42 || G.S.uur > 19 || G.S.uur < 7.6 && G.dag < .7; for (const b of L) { const d = af(b.bx, b.bz, P.x, P.z); if (d > 150 || !wakker) { if (b.m && d > 60) { b.m.weg(); b.m = null; } b.a = 999; if (d > 150 || !b.m) continue; }
    if (!b.m) { b.m = new Dier('bever', 0, 1.12 - b.i * .2); G.scene.add(b.m); } const oud = b.f; b.f += dt * .05 * (b.i ? 1.15 : 1); const cyc = b.f % 6.283, wal = cyc > 4.4 && cyc < 5.6 && !b.schrik; b.a = af(b.x, b.z, P.x, P.z); b.schrik = Math.max(0, (b.schrik ?? 0) - dt);
    if (b.a < 13 && !b.schrik && !P.voertuig || b.a < 25 && P.voertuig && !b.schrik) { b.schrik = 26; b.klap = 1; tik.plons(); setTimeout(() => tik.plons(), 90); G.plons(b.x, peil(b.x, b.z) ?? 0, b.z); G.plons(b.x + .3, peil(b.x, b.z) ?? 0, b.z + .2); G.meld('toast', '<b>Klets!</b>De bever slaat met zijn staart op het water en duikt weg.', '', 4000); }
    const e = 9 + b.i * 4, u = cyc * 1, dx = b.bx + Math.cos(u) * e, dz = b.bz + 9 + Math.sin(u) * 5.5, wx = b.bx + 5.5 + b.i * 2, wz = b.bz - 3.6, [tx, tz] = wal ? [wx, wz] : [dx, dz], q = af(tx, tz, b.x, b.z), w = peil(b.x, b.z) ?? 0, g = grond(b.x, b.z), diep = w - g, droog = diep < .16, v = q < .3 ? 0 : droog ? .3 : .75;
    if (v) { b.h += hoek(Math.atan2(b.x - tx, b.z - tz) - b.h) * Math.min(1, dt * 1.4); b.x -= Math.sin(b.h) * v * dt; b.z -= Math.cos(b.h) * v * dt; } b.duik += ((b.schrik > 1 ? 1 : 0) - b.duik) * Math.min(1, dt * 1.6); if (b.klap > 0) b.klap -= dt * 1.6; const m = b.m; m.zwem = droog ? 0 : 1; m.klap = b.klap; m.position.set(b.x, droog ? g : w - .235 - b.duik * 1.4 + .012 * Math.sin(t * 2), b.z); m.rotation.set(droog ? 0 : .07 - b.duik * .5, b.h, 0); m.visible = b.duik < .93; m.loop(Math.min(.1, dt), droog ? v : .1, droog && !v ? 1 : 0, 0, 0);
    if (!droog && v && b.duik < .1 && (b.kt = (b.kt ?? 0) - dt) < 0 && b.a < 60) { b.kt = .5; G.W.kring?.(b.x, b.z); } }
}
export const bronst = () => { const m = G.maand(), u = G.S.uur; return (m === 9 || m === 10) && (u > 4.8 && u < 9.6 || u > 17.6 && u < 23) && G.weer.wind < .8; };
function hertStap(dt) {
  const aan = bronst(), mnd = G.maand(), kaal = mnd > 2 && mnd < 7 ? 1 : 0; for (const d of G.W.kudde.L) { if (d.soort !== 'hert') continue; if (d.zaad !== kaal) { if (d.m) { d.m.weg(); d.m = null; } d.zaad = kaal; } if (!d.m) { if (aan && d.a !== undefined && d.wat !== 'vlucht') { const a = af(d.x, d.z, P.x, P.z); if (a < 900 && (d.bt = (d.bt ?? rnd(4, 20)) - dt) < 0) { d.bt = rnd(16, 40); roep(d, a); } } continue; }
    if (d.burl > 0) { d.burl -= dt; d.v *= 1 - Math.min(1, dt * 3); d.m.burl = Math.min(1, (4 - d.burl) * 2.2, d.burl * 1.8); if (d.wat !== 'vlucht') { d.wat = 'sta'; d.t = Math.max(d.t, 2); } else d.burl = Math.min(d.burl, .3); const vocht = G.S.uur < 9.4 || G.S.uur > 21; if (vocht && d.a < 130 && d.burl > .5 && (d.st = (d.st ?? 0) - dt) < 0) { d.st = TOUCH ? .16 : .085; const s = d.maat ?? 1, k = 1.25 * s; stofje(d.x - Math.sin(d.h) * k + rnd(-.03, .03), d.y + 1.83 * s, d.z - Math.cos(d.h) * k + rnd(-.03, .03), 2.4 + (3 - d.burl) * .3, 0xffffff); } } else d.m.burl = 0;
    if (aan && d.wat !== 'vlucht' && !(d.burl > 0) && (d.bt = (d.bt ?? rnd(2, 9)) - dt) < 0) { d.bt = rnd(9, 26); d.burl = 4; roep(d, d.a); } }
}
function roep(d, a) { const h = hoek(Math.atan2(-(d.x - P.x), -(d.z - P.z)) - P.yaw); burl(cl(1.25 / (1 + a / 70)), cl(-Math.sin(h) * .85, -1, 1), cl(a / 420)); }
export function stap(dt) { if (!G.W?.kudde) return; t += dt; vissen(dt); beverStap(dt); hertStap(dt); wroeters.stap(dt); lammetjes.stap(dt, { K: G.W.kudde, P, maand: G.maand(), deel: ((G.S.dag - 1) % 2 + G.S.uur / 24) / 2, uur: G.S.uur, nacht: G.dag < .2, nat: G.weer.regen ?? 0, zon: G.dag, honden }); }
