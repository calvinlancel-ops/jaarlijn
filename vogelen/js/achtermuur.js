// Niets tekenen van wat helemaal achter een huis staat. Rondom je kijken we in elke richting (halve graden) hoe hoog en hoe dichtbij de huizen staan; wat daar in zijn geheel achter en onder valt, zie je toch niet.
// Voorzichtig aan: een richting telt pas mee als het huis hem helemaal vult, en van het huis tellen alleen de muren en het hart van het dak.
import * as THREE from '../vendor/three.module.min.js';
const N = 720, STAP = Math.PI * 2 / N, K = 22, R = Float64Array.from({ length: K }, (_, i) => 5 * 1.21 ** i), H = new Float32Array(N * K), CS = new Float64Array(N + 1), SN = new Float64Array(N + 1); for (let i = 0; i <= N; i++) { CS[i] = Math.cos(i * STAP); SN[i] = Math.sin(i * STAP); }
let A = null, n = 0, ex = 0, ey = 0, ez = 0, vx = 1e9, vy = 0, vz = 0, aan = false, vol = 0, bx = 1e9, bz = 0, bij = []; const VER = 170; export const telling = { huizen: 0, ms: 0 };
/** L: blokken [x, z, draai, halve breedte, halve diepte, bovenkant] */
export function blokken(L) { n = L.length; A = new Float64Array(n * 7); L.forEach(([x, z, r, w, d, t], i) => { A.set([x, z, Math.cos(r), Math.sin(r), w, d, t], i * 7); }); vx = bx = 1e9; }
/** alle dichte huizen van de wereld bij elkaar zoeken: blokken die op de grond staan, het hart van elk zadeldak, en de gevelrijen van de stad */
export function verzamel(W, grond) { const L = [], v = new THREE.Vector3(); W.g.updateMatrixWorld();
  for (const m of W.muren) { if (m.geometry !== W.unit || !m.visible || m.material.transparent) continue; const e = m.matrixWorld.elements, w = Math.hypot(e[0], e[2]), h = e[5], d = Math.hypot(e[8], e[10]); if (w < 3 || d < 3 || h < 2.2 || Math.abs(e[4]) + Math.abs(e[6]) + Math.abs(e[1]) + Math.abs(e[9]) > .01 || e[13] - h / 2 > grond(e[12], e[14]) + .5) continue; L.push([e[12], e[14], Math.atan2(-e[2], e[0]), w / 2 - .02, d / 2 - .02, e[13] + h / 2 - .05]); }
  for (const [m, w, h, d] of W.dakL ?? []) { const e = m.matrixWorld.elements; if (Math.abs(e[4]) + Math.abs(e[6]) > .01 || w < 4 || h < 1.5) continue; v.set(0, h * .5, d / 2).applyMatrix4(m.matrixWorld); if (v.y - h > grond(v.x, v.z) + 9) continue; L.push([v.x, v.z, Math.atan2(-e[2], e[0]), w * .24, d / 2 - .05, v.y - .05]); }
  for (const { P, a, w, n: lagen, y } of W.gevelL ?? []) { const [x0, z0] = P(a, 0), [x1, z1] = P(a + w, 1), t = y + .3 + lagen * 3, x = (x0 + x1) / 2, z = (z0 + z1) / 2, hx = Math.abs(x1 - x0) / 2, hz = Math.abs(z1 - z0) / 2; L.push([x, z, 0, hx, hz, t - .05]); const [q0, r0] = P(a, .27), [q1, r1] = P(a + w, .73); L.push([x, z, 0, Math.abs(q1 - q0) / 2, Math.abs(r1 - r0) / 2, t + 1.35]); }
  blokken(L); return L.length; }
const kring = d => { let k = 0; while (k < K && R[k] < d) k++; return k; };
function bouw() {
  H.fill(-1e9); vol = 0; if (Math.abs(ex - bx) + Math.abs(ez - bz) > 25) { bx = ex; bz = ez; bij = []; for (let i = 0; i < n; i++) if (Math.hypot(ex - A[i * 7], ez - A[i * 7 + 1]) < VER + 26) bij.push(i * 7); } if (!bij.length) return;
  for (const o of bij) {
    const dx = ex - A[o], dz = ez - A[o + 1]; if (dx * dx + dz * dz > VER * VER) continue; const c = A[o + 2], s = A[o + 3], w = A[o + 4], d = A[o + 5], t = A[o + 6], px = dx * c - dz * s, pz = dx * s + dz * c; /* jij, gezien vanuit het huis */ if (Math.abs(px) < w + .4 && Math.abs(pz) < d + .4) continue;
    // de richtingen die het huis vult
    const m = Math.atan2(-dz, -dx); let a0 = 9, a1 = -9; for (let q = 0; q < 4; q++) { const lx = q & 1 ? w : -w, lz = q & 2 ? d : -d, X = lx * c + lz * s - dx, Z = -lx * s + lz * c - dz; let a = Math.atan2(Z, X) - m; if (a > Math.PI) a -= Math.PI * 2; else if (a < -Math.PI) a += Math.PI * 2; if (a < a0) a0 = a; if (a > a1) a1 = a; }
    if (a1 - a0 > 3) continue; const b0 = Math.ceil((m + a0) / STAP + 1e-6), b1 = Math.floor((m + a1) / STAP - 1e-6); if (b1 <= b0) continue; vol++; let sv = -1e9, kv = 0; const hoog = t - ey;
    for (let b = b0; b <= b1; b++) { const g = ((b % N) + N) % N, X = CS[g], Z = SN[g], lx = X * c - Z * s, lz = X * s + Z * c; let u0 = -1e9, u1 = 1e9; if (Math.abs(lx) > 1e-9) { const p = (-w - px) / lx, q = (w - px) / lx; u0 = Math.min(p, q); u1 = Math.max(p, q); } if (Math.abs(lz) > 1e-9) { const p = (-d - pz) / lz, q = (d - pz) / lz; u0 = Math.max(u0, Math.min(p, q)); u1 = Math.min(u1, Math.max(p, q)); }
      const goed = u1 >= u0 && u0 > 0, sl = goed ? hoog / (hoog > 0 ? u0 : u1) : -1e9, k = goed ? kring(u1) : K; if (b > b0 && sl > -1e8 && sv > -1e8) { const kk = Math.max(k, kv), v = Math.min(sl, sv); if (kk < K) { const q = (((b - 1) % N) + N) % N * K + kk; if (v > H[q]) H[q] = v; } } sv = sl; kv = k; } }
  for (let b = 0; b < N; b++) { const o = b * K; for (let k = 1; k < K; k++) if (H[o + k] < H[o + k - 1]) H[o + k] = H[o + k - 1]; } telling.huizen = vol; }
/** klaarzetten voor deze kijker; onwaar als er geen huizen in de buurt staan of als je te hoog zit */
export function kijkMuur(cam) { if (!n || !cam.isPerspectiveCamera || cam.view?.enabled) return aan = false; const e = cam.matrixWorld.elements; ex = e[12]; ey = e[13]; ez = e[14]; if (ex !== vx || ey !== vy || ez !== vz) { vx = ex; vy = ey; vz = ez; bouw(); } return aan = vol > 0; }
export const muurAan = () => aan;
const toets = (a0, a1, dicht, sl) => { let k = 0; while (k < K && R[k] <= dicht) k++; if (!k--) return false; const b0 = Math.floor(a0 / STAP), b1 = Math.floor(a1 / STAP); for (let b = b0; b <= b1; b++) if (H[(((b % N) + N) % N) * K + k] < sl) return false; return true; };
/** staat deze bol helemaal achter een huis? */
export function achterMuur(x, y, z, r) { const dx = x - ex, dz = z - ez, D = Math.sqrt(dx * dx + dz * dz); if (D - r < 6 || r > D * .7) return false; const m = Math.atan2(dz, dx), h = Math.asin(r / D), t = y + r - ey; return toets(m - h, m + h, D - r, t / (t > 0 ? D - r : D + r)); }
/** en deze kist (rechte zijden)? */
export function achterKist(x0, z0, x1, z1, top) { const nx = Math.max(x0 - ex, 0, ex - x1), nz = Math.max(z0 - ez, 0, ez - z1), D = Math.sqrt(nx * nx + nz * nz); if (D < 6) return false; const m = Math.atan2((z0 + z1) / 2 - ez, (x0 + x1) / 2 - ex); let a0 = 9, a1 = -9, ver = 0; for (let q = 0; q < 4; q++) { const X = (q & 1 ? x1 : x0) - ex, Z = (q & 2 ? z1 : z0) - ez; let a = Math.atan2(Z, X) - m; if (a > Math.PI) a -= Math.PI * 2; else if (a < -Math.PI) a += Math.PI * 2; if (a < a0) a0 = a; if (a > a1) a1 = a; ver = Math.max(ver, X * X + Z * Z); } if (a1 - a0 > 2.6) return false; const t = top - ey; return toets(m + a0, m + a1, D, t / (t > 0 ? D : Math.sqrt(ver))); }
export const test = { H, N, K, R, get A() { return A; } };
