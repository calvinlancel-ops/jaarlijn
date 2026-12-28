// Mensen in het publiek: van één figuur voor elke houding alle punten uitrekenen. Alleen getallen, zodat het ook op de tweede rekenkern kan (zie hulp.js).
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** o: P, N punten en richtingen, SI, SW botten, oud welke punten meedoen, M matrices (F houdingen × botten × 16), nb botten, F, R, B maten van de plaat */
export function* baksel({ P, N, SI, SW, oud, M, nb, F, R, B }) {
  const n = oud.length, D = new Float32Array(B * R * F * 4), t = s => Math.round(cl(s * .5 + .5) * 255); for (let f = 0; f < F; f++) { const f0 = f * nb * 16;
    for (let v = 0; v < n; v++) { const o = oud[v], a3 = o * 3, a4 = o * 4; let x = 0, y = 0, z = 0, a = 0, b = 0, c = 0; const px = P[a3], py = P[a3 + 1], pz = P[a3 + 2], nx = N[a3], ny = N[a3 + 1], nz = N[a3 + 2]; for (let k = 0; k < 4; k++) { const w = SW[a4 + k] / 255; if (!w) continue; const e = f0 + SI[a4 + k] * 16; x += w * (M[e] * px + M[e + 4] * py + M[e + 8] * pz + M[e + 12]); y += w * (M[e + 1] * px + M[e + 5] * py + M[e + 9] * pz + M[e + 13]); z += w * (M[e + 2] * px + M[e + 6] * py + M[e + 10] * pz + M[e + 14]); a += w * (M[e] * nx + M[e + 4] * ny + M[e + 8] * nz); b += w * (M[e + 1] * nx + M[e + 5] * ny + M[e + 9] * nz); c += w * (M[e + 2] * nx + M[e + 6] * ny + M[e + 10] * nz); }
      const l = Math.sqrt(a * a + b * b + c * c) || 1, h = (f * R * B + v) * 4; D[h] = x; D[h + 1] = y; D[h + 2] = z; D[h + 3] = t(a / l) * 65536 + t(b / l) * 256 + t(c / l); } yield null; } return D;
}
