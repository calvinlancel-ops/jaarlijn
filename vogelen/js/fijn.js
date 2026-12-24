// Fijne tekening tot op de millimeter: korrel in steen en zand, poriën en haarscheurtjes, vezels in hout en schors, kruim en nerven in blad en gras.
// Eén plaat met vier lagen, twee keer over elkaar op verschillende maat. Doet alleen mee waar een beeldpunt kleiner is dan een paar millimeter: vlak voor je neus of door de kijker.
import * as THREE from '../vendor/three.module.min.js';
import { LAPTOP } from './stand.js';
export const fijnU = { tFn: { value: null }, uFn: { value: LAPTOP ? 1 : 0 } };
const N = 512;
export function maakFijn() { // r: korrel, g: putjes en scheurtjes, b: vezels langs v, a: nerven en kruim
  let z = 48271; const R = () => (z = z * 48271 % 2147483647) / 2147483647, L = [0, 1, 2, 3].map(() => new Float32Array(N * N)), ix = (x, y) => ((y % N + N) % N) * N + (x % N + N) % N;
  const hs = (x, y, p, q) => { const s = Math.sin((x % p + p) % p * 127.1 + (y % q + q) % q * 311.7) * 43758.5453; return s - Math.floor(s); }, ruis = (x, y, p, q = p) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), t = (i, j) => hs(X + i, Y + j, p, q); return (t(0, 0) * (1 - a) + t(1, 0) * a) * (1 - b) + (t(0, 1) * (1 - a) + t(1, 1) * a) * b; };
  const bult = (K, x, y, r, h, plat = 0) => { for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) { const d = Math.hypot(i - x, j - y) / r; if (d < 1) { const k = ix(i, j), v = h * Math.min(1, (1 - d * d) * (1 + plat)); if (v > K[k]) K[k] = v; } } };
  for (let i = 0; i < 5200; i++) bult(L[0], R() * N, R() * N, 1.6 + 5.4 * R() ** 2.2, .45 + .55 * R(), .7);
  { const K = L[1]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) K[y * N + x] = .62 + .2 * ruis(x / 8, y / 8, N / 8) + .18 * ruis(x / 2, y / 2, N / 2); for (let i = 0; i < 1500; i++) { const x = R() * N, y = R() * N, r = 1.2 + 4.2 * R() ** 3, h = .25 + .5 * R(); for (let j = Math.floor(y - r); j <= y + r; j++) for (let q = Math.floor(x - r); q <= x + r; q++) { const d = Math.hypot(q - x, j - y) / r; if (d < 1) K[ix(q, j)] -= h * (1 - d * d) * .5; } }
    for (let i = 0; i < 26; i++) { let x = R() * N, y = R() * N, h = R() * 6.28; for (let s = 0; s < 150 + 200 * R(); s++) { h += (R() - .5) * .7; x += Math.cos(h); y += Math.sin(h); const k = ix(Math.round(x), Math.round(y)); K[k] = Math.min(K[k], .16); K[ix(Math.round(x + Math.sin(h)), Math.round(y - Math.cos(h)))] *= .72; } } }
  { const K = L[2]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const w = x + 5 * Math.sin(y / N * 6.283 * 2 + x * .02) + 7 * ruis(x / 32, y / 64, N / 32, N / 64); K[y * N + x] = .5 * ruis(w / 3, y / 64, Math.round(N / 3), N / 64) + .3 * ruis(w / 9 + 3, y / 128, Math.round(N / 9), N / 128) + .2 * ruis(x / 2, y / 8, N / 2, N / 8); } }
  { const K = L[3], G = 26, S = Array.from({ length: G * G }, () => [R(), R()]), c = N / G; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = Math.floor(x / c), Y = Math.floor(y / c); let a = 9, b = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const s = S[((Y + j + G) % G) * G + (X + i + G) % G], d = Math.hypot(X + i + s[0] - x / c, Y + j + s[1] - y / c); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const e = Math.min(1, (b - a) * 3.4); K[y * N + x] = .3 + .34 * Math.sqrt(e) + .36 * ruis(x / 2, y / 2, N / 2) * (.4 + .6 * e); } }
  const D = new Uint8Array(N * N * 4); L.forEach((K, k) => { let s = 0; for (const v of K) s += v; s /= N * N; for (let i = 0; i < N * N; i++) D[i * 4 + k] = Math.max(0, Math.min(255, (K[i] - s + .5) * 255)); });
  const t = new THREE.DataTexture(D, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return fijnU.tFn.value = t;
}
// fijnH: m = plek in meters, k = welke lagen, o = gewicht van grof (halve meter) en fijn (12 cm), D = diepte. Geeft helling (xy) en lichtheid (z).
export const FIJN = LAPTOP ? `
#define FIJN
uniform sampler2D tFn; uniform float uFn;
float fijnW(vec2 m) { return smoothstep(.0048, .0016, sqrt(length(dFdx(m)) * length(dFdy(m)))) * uFn; }
vec3 fijnH(vec2 m, vec4 k, vec2 o, float D) { vec2 a = dFdx(m), b = dFdy(m); float vt = sqrt(length(a) * length(b)), g = smoothstep(.0048, .0016, vt) * uFn; vec3 r = vec3(0.); if (g <= .003) return r;
  for (int i = 0; i < 2; i++) { float s = i == 0 ? 2. : 8., w = i == 0 ? g * o.x : smoothstep(.0015, .0005, vt) * o.y * uFn; if (w <= .003) continue; vec2 q = m * s + float(i) * .37, da = a * s, db = b * s; float e = max(.00196, max(length(da), length(db)) * .7), c = dot(textureGrad(tFn, q, da, db), k), x = dot(textureGrad(tFn, q + vec2(e, 0.), da, db), k), y = dot(textureGrad(tFn, q + vec2(0., e), da, db), k); r += vec3(vec2(x - c, y - c) * s / e * D * (i == 0 ? 1. : .3), c - .5) * w; }
  r.xy *= min(1., 1.3 / max(1e-6, length(r.xy))); return r; }
void vlakFn(vec3 vp, vec2 uv, out vec3 T, out vec3 B) { vec3 q0 = dFdx(vp), q1 = dFdy(vp); vec2 s0 = dFdx(uv), s1 = dFdy(uv); float d = s0.x * s1.y - s1.x * s0.y; d = abs(d) < 1e-12 ? 1e-12 : d; T = (q0 * s1.y - q1 * s0.y) / d; B = (q1 * s0.x - q0 * s1.x) / d; }
vec3 fijnN(vec3 f, vec2 m, vec3 vp, vec3 n) { if (f.x == 0. && f.y == 0.) return n; vec3 T, B; vlakFn(vp, m, T, B); return normalize(n - T * (f.x / max(1e-6, dot(T, T))) - B * (f.y / max(1e-6, dot(B, B)))); }
` : '';
