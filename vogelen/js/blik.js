// Alleen tekenen wat in beeld komt. Gras en bloemen staan in vakjes om je heen; de vakjes zijn verdeeld in acht taartpunten,
// en een punt die nergens in beeld valt slaat de videokaart over. Zo kost het gras achter je rug niets.
import * as THREE from '../vendor/three.module.min.js';
const M = new THREE.Matrix4(), P = new Float64Array(16); // links, rechts, onder, boven: telkens a, b, c, d
export function richt(cam) { const e = M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements; for (let i = 0; i < 4; i++) { const k = i >> 1, s = i & 1 ? -1 : 1, o = i * 4, a = e[3] + s * e[k], b = e[7] + s * e[4 + k], c = e[11] + s * e[8 + k], l = 1 / (Math.hypot(a, b, c) || 1); P[o] = a * l; P[o + 1] = b * l; P[o + 2] = c * l; P[o + 3] = (e[15] + s * e[12 + k]) * l; } }
export function inBeeld(x, y, z, r) { for (let o = 0; o < 16; o += 4) if (P[o] * x + P[o + 1] * y + P[o + 2] * z + P[o + 3] < -r) return false; return true; }
export function inBreedte(x, y, z, r) { for (let o = 0; o < 8; o += 4) if (P[o] * x + P[o + 1] * y + P[o + 2] * z + P[o + 3] < -r) return false; return true; } // alleen links en rechts: geldt ook voor het spiegelbeeld in het water
export const PUNT = 8; // taartpunt van een vakje: 0 is vlak om je heen en altijd in beeld
export const punt = (d, i, j) => d < .5 ? 0 : 1 + Math.floor(Math.atan2(j, i) / 6.2832 * PUNT + PUNT + .5) % PUNT;
export function koppel(scene, W) { // vlak voor elke tekening, voor welke camera dan ook
  scene.onBeforeRender = (_, __, cam) => { if (!W.ringen) return; let klaar = 0; for (const r of W.ringen) { if (!r.vk) continue; if (!klaar) { richt(cam); klaar = 1; } const z = r.zicht ??= new Uint8Array(PUNT + 1); z[0] = 1; for (let s = 1; s <= PUNT; s++) { const L = r.vk[s]; let q = 0; for (let i = 0; i < L.length && !q; i += 4) if (inBeeld(L[i], L[i + 1], L[i + 2], L[i + 3])) q = 1; z[s] = q; } for (const k in r.nm) { const m = r.nm[k], s = m.userData.punt; if (s) m.layers.mask = z[s]; } } };
}
