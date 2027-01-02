// Licht dat weerkaatst: een muur in de zon geeft zijn kleur door aan de stoep en aan alles wat ervoor staat, en onder een boom is het licht zacht groen (in oktober goud).
// Een kaart van 132 bij 132 meter rond de speler houdt bij hoeveel gekleurd licht er per plek binnenkomt en uit welke hoek. Elk Lambert-materiaal leest die kaart bij het hemellicht.
// De kaart wordt in stukjes bijgerekend en schuift langzaam naar zijn nieuwe waarde, dus er springt of knippert niets.
import * as THREE from '../vendor/three.module.min.js';
import * as G from './game.js';
import { LAPTOP } from './stand.js';
const { P } = G, N = 88, C = 1.5, M = N * C, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), half = THREE.DataUtils.toHalfFloat, ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const uKo = { x: 1e6, y: 1e6, z: 1 / M, w: 0 }, uKb = { x: 1, y: 1, z: 1 }, D = new Uint16Array(LAPTOP ? N * 2 * N * 4 : 8), T = new THREE.DataTexture(D, LAPTOP ? N * 2 : 2, LAPTOP ? N : 1, THREE.RGBAFormat, THREE.HalfFloatType); T.minFilter = T.magFilter = THREE.LinearFilter; T.isTexture = false; // zo delen alle materialen dezelfde kaart in plaats van een kopie
// de zaklamp schijnt vooruit: je eigen hand eromheen blijft donker, en wat vlakbij staat wordt niet wit uitgebeten
THREE.ShaderChunk.lights_pars_begin = THREE.ShaderChunk.lights_pars_begin.replace('light.color = spotLight.color * spotAttenuation;', 'light.color = spotLight.color * spotAttenuation * smoothstep(.7, 14., lightDistance);');
if (LAPTOP) {
  Object.assign(THREE.ShaderLib.lambert.uniforms, { tKa: { value: T }, uKo: { value: uKo }, uKb: { value: uKb } }); T.needsUpdate = true; const K = THREE.ShaderChunk;
  K.lights_pars_begin = '#ifdef LAMBERT\n uniform sampler2D tKa; uniform vec4 uKo; uniform vec3 uKb;\n#endif\n' + K.lights_pars_begin;
  K.lights_fragment_end = `#if defined(LAMBERT) && defined(RE_IndirectDiffuse)
  if (uKo.w > 0.) { vec3 kp = cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz; vec2 ku = (kp.xz - uKo.xy) * uKo.z; if (ku.x > .01 && ku.x < .99 && ku.y > .01 && ku.y < .99) { vec4 k1 = texture2D(tKa, vec2(ku.x * .5, ku.y)), k2 = texture2D(tKa, vec2(ku.x * .5 + .5, ku.y)); vec3 kn = inverseTransformDirection(normal, viewMatrix);
    float kb = k1.a * smoothstep(k2.z + 1., k2.z - 2., kp.y) * uKo.w; irradiance *= mix(vec3(1.), uKb, kb); irradiance += k1.rgb * uKo.w * max(0., 1. + dot(kn.xz, k2.xy) - max(0., -kn.y) * .3) * smoothstep(k2.w + 2.5, k2.w - 1., kp.y); } }
#endif
` + K.lights_fragment_end;
}
const S = LAPTOP ? new Float32Array(N * N * 8) : null, W2 = LAPTOP ? new Float32Array(N * N * 8) : null; let ox = 1e6, oz = 1e6, taak = null, rust = 0, rij = -1, kleurVan = null, vlak = null, maand = 0, ms = 0;
const LOOF = { 4: .5, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1, 10: .8, 11: .3 }, V = new THREE.Vector3();
function vlakken() { // elke gevel in het land als een lijnstuk met kleur en hoogte
  const W = G.W, L = [], k0 = new THREE.Color(); kleurVan = new Map(Object.entries(W.mm ?? {}).map(([k, m]) => [m, new THREE.Color(+k)])); const zet = (x, z, nx, nz, l, y0, y1, k) => { const p = Math.max(k.r, k.g, k.b), g = (k.r + k.g + k.b) / 3; L.push({ x, z, nx, nz, l: l / 2, y0, y1, k: [k.r, k.g, k.b].map(q => Math.min(.85, Math.max(.01, g + (q - g) * 1.9))), p, zon: 0 }); };
  for (const m of W.muren) { if (m.geometry !== W.unit || !m.visible) continue; const e = m.matrixWorld.elements, sx = Math.hypot(e[0], e[1], e[2]), sy = Math.hypot(e[4], e[5], e[6]), sz = Math.hypot(e[8], e[9], e[10]); if (sy < 1.3 || Math.abs(e[5]) / sy < .97) continue; const mt = m.material, k = kleurVan.get(mt) ?? (mt.map ? k0.copy(mt.color).multiplyScalar(.25) : mt.color); if (!k) continue; const y0 = e[13] - sy / 2, y1 = e[13] + sy / 2; for (const s of [1, -1]) { if (sx > 1.4) zet(e[12] + e[8] / 2 * s, e[14] + e[10] / 2 * s, e[8] / sz * s, e[10] / sz * s, sx, y0, y1, k); if (sz > 1.4) zet(e[12] + e[0] / 2 * s, e[14] + e[2] / 2 * s, e[0] / sx * s, e[2] / sx * s, sz, y0, y1, k); } }
  for (const [xa, za, xb, zb, y0, y1, k, s] of W.kaatsL ?? []) { const l = Math.hypot(xb - xa, zb - za), nx = -(zb - za) / l * s, nz = (xb - xa) / l * s; zet((xa + xb) / 2, (za + zb) / 2, nx, nz, l, y0, y1, k0.set(k).multiplyScalar(.75)); } return L;
}
function* reken() {
  const L = G.licht0(), z = L.richting, zk = L.zon.color, zi = L.zon.intensity * (1 - .75 * G.weer.bew) * ss(.02, .12, z.y), hem = .16 * G.dag; W2.fill(0); let t0 = performance.now(); const adem = () => performance.now() - t0 > .7; let n = 0;
  for (const v of vlak) { if (Math.abs(v.x - ox - M / 2) > M / 2 + 6 || Math.abs(v.z - oz - M / 2) > M / 2 + 6) continue; const nl = v.nx * z.x + v.nz * z.z; let vrij = 0; if (nl > .03 && zi > .02) for (const [u, q] of [[-.6, .3], [0, .55], [.6, .3], [.2, .75]]) { let x = v.x - v.nz * v.l * u + v.nx * .3, zz = v.z + v.nx * v.l * u + v.nz * .3, y = v.y0 + (v.y1 - v.y0) * q, vr = 1; for (let i = 0; i < 16 && vr; i++) { const s = .5 + i * .14; x += z.x * s; zz += z.z * s; y += z.y * s; if (G.W.botst(x, zz, .04, y - 1)) vr = 0; } vrij += vr / 4; }
    v.zon = vrij * nl * zi; const E = [v.k[0] * (v.zon * zk.r + hem), v.k[1] * (v.zon * zk.g + hem), v.k[2] * (v.zon * zk.b + hem)], H = Math.min(9, v.y1 - v.y0), R = Math.min(9, H * 1.5 + 1), ex = Math.abs(v.nz) * v.l + R * Math.abs(v.nx) + 1, ez = Math.abs(v.nx) * v.l + R * Math.abs(v.nz) + 1; if (Math.max(...E) < .012) continue;
    const i0 = Math.max(0, Math.floor((v.x - ex - R * .6 - ox) / C)), i1 = Math.min(N - 1, Math.ceil((v.x + ex + R * .6 - ox) / C)), j0 = Math.max(0, Math.floor((v.z - ez - R * .6 - oz) / C)), j1 = Math.min(N - 1, Math.ceil((v.z + ez + R * .6 - oz) / C));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = ox + (i + .5) * C - v.x, y = oz + (j + .5) * C - v.z, d = x * v.nx + y * v.nz; if (d < -.8 || d > R) continue; const l = Math.abs(-x * v.nz + y * v.nx) - v.l, dd = Math.max(d, .15), F = .5 * (1 - dd / Math.hypot(dd, H)) * ss(R, R * .55, d) * ss(1.2 + dd * .7, -.4 - dd * .5, l) * (d < 0 ? cl(1 + d / .8) : 1) * 2.4; if (F < .004) continue; const q = (j * N + i) * 8, g = F * (E[0] + E[1] + E[2]); W2[q] += E[0] * F; W2[q + 1] += E[1] * F; W2[q + 2] += E[2] * F; W2[q + 4] -= v.nx * g; W2[q + 5] -= v.nz * g; W2[q + 7] += v.y1 * g; }
    if (++n % 3 === 0 && adem()) { yield; t0 = performance.now(); } }
  for (let q = 0; q < N * N * 8; q += 8) { const g = W2[q] + W2[q + 1] + W2[q + 2]; if (g > 1e-4) { W2[q + 4] /= g; W2[q + 5] /= g; W2[q + 7] /= g; } W2[q + 6] = 0; } yield; t0 = performance.now(); const lf = LOOF[G.maand()] ?? 0;
  for (const b of G.W.bomenBij(ox + M / 2, oz + M / 2, M * .7)) { if (b.t === 'struik' || !b.r) continue; const naald = b.t === 'naald' || b.t === 'den' || b.t === 'spar', kr = naald ? .8 : lf; if (kr < .05) continue; const R = b.r * 1.12, i0 = Math.max(0, Math.floor((b.x - R - ox) / C)), i1 = Math.min(N - 1, Math.ceil((b.x + R - ox) / C)), j0 = Math.max(0, Math.floor((b.z - R - oz) / C)), j1 = Math.min(N - 1, Math.ceil((b.z + R - oz) / C)), yo = (b.cy ?? b.y + b.h * .7) - (b.ch ?? 2) * .4;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(ox + (i + .5) * C - b.x, oz + (j + .5) * C - b.z), c = kr * .9 * (1 - ss(R * .5, R, d)); if (c < .01) continue; const q = (j * N + i) * 8, a = W2[q + 3]; W2[q + 6] = (W2[q + 6] * a + yo * c) / (a + c); W2[q + 3] = 1 - (1 - a) * (1 - c); } if (++n % 12 === 0 && adem()) { yield; t0 = performance.now(); } }
  const k = zi * .2, h = lf && lf < .9 && G.maand() > 8, gr = h ? [.75, .52, .12] : [.42, .66, .13]; for (let q = 0; q < N * N * 8; q += 8) { const a = W2[q + 3]; if (a > .01) { W2[q] += a * k * gr[0]; W2[q + 1] += a * k * gr[1]; W2[q + 2] += a * k * gr[2]; if (!W2[q + 7]) W2[q + 7] = W2[q + 6] + 1; } } klaar = true;
}
let klaar = false, eerst = true;
function schuif(nx, nz) { const di = Math.round((nx - ox) / C), dj = Math.round((nz - oz) / C); ox = nx; oz = nz; if (Math.abs(di) >= N || Math.abs(dj) >= N) { S.fill(0); eerst = true; return; } const o = S.slice(); S.fill(0); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= N || b >= N) continue; const q = (j * N + i) * 8, r = (b * N + a) * 8; for (let k = 0; k < 8; k++) S[q + k] = o[r + k]; } }
function naarKaart(j0, j1, f) { for (let j = j0; j < j1; j++) for (let i = 0; i < N; i++) { const q = (j * N + i) * 8, a = (j * N * 2 + i) * 4, b = a + N * 4; for (let k = 0; k < 8; k++) { const hoek = k > 3, w = W2[q + k]; S[q + k] += (w - S[q + k]) * (hoek && S[q] + S[q + 3] < .002 ? 1 : f); D[(k < 4 ? a + k : b + k - 4)] = half(S[q + k]); } } }
export function stap(dt) {
  if (!LAPTOP) return; const aan = G.beeldStand().trap < 4 && G.uit.g !== 'warmte' && !G.W.binnen?.dicht ? 1 : 0; uKo.w += (aan - uKo.w) * Math.min(1, dt * 3); if (!aan && uKo.w < .01) { uKo.w = 0; return; } if (!vlak) { if (!G.W.unit) return; vlak = vlakken(); }
  const nx = Math.round((P.x - M / 2) / C) * C, nz = Math.round((P.z - M / 2) / C) * C; if (Math.max(Math.abs(nx - ox), Math.abs(nz - oz)) > 15) { schuif(nx, nz); naarKaart(0, N, 0); T.needsUpdate = true; uKo.x = ox; uKo.y = oz; taak = null; klaar = false; rust = 0; rij = -1; }
  const m = G.maand(), h = LOOF[m] && m > 8 ? cl((m - 8.5) / 2) : 0; uKb.x = .65 + .31 * h; uKb.y = .95 - .09 * h; uKb.z = .54 - .02 * h;
  if (klaar) { rij = rij < 0 ? 0 : rij; const j1 = Math.min(N, rij + (eerst ? N : 22)); naarKaart(rij, j1, eerst ? 1 : .3); rij = j1; if (rij >= N) { rij = -1; T.needsUpdate = true; if (eerst || ++rust > 9) { klaar = eerst = false; rust = 0; taak = null; wT = 2.5; } } return; }
  if (!taak) { if ((wT -= dt) > 0) return; taak = reken(); } if (taak.next().done) taak = null;
}
let wT = 0;
export const test = { S, get vlak() { return vlak; }, uKo, uKb, nu() { ox = 1e6; stap(.5); for (let i = 0; i < 4000 && eerst; i++) stap(.5); uKo.w = 1; }, zet(k) { uKo.w = k; } };
