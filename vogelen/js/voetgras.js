// Gras om de poten: een vogel in de wei staat met zijn tenen tussen de sprieten, niet op een groen kleed. Ver weg en door de kijker staat er geen los gras, dus krijgt elke vogel die je kunt zien zijn eigen plukjes mee.
// De plukjes horen bij de plek en niet bij de vogel: loopt hij door, dan groeit het gras voor hem aan en zakt het achter hem weg, zonder dat er iets meeschuift.
import * as THREE from '../vendor/three.module.min.js';
import { groen, pol, plaat } from './groen.js';
const MAX = 520, M = new THREE.Matrix4(), S = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), HOOG = { weiland: 1, rivier: 1.1, heuvel: 1, park: .75, riet: 1.2 }; // park: gemaaid
const hs = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); }; const TINT = new THREE.Color(1.16, 1.12, 1.02); let net = null, sl = '';
export const test = { n: 0 };
export const wil = zone => HOOG[zone] ?? 0;
// lijst: { x, z, p: plaat (hoogte en helling), been, l: halve lengte } · gras: de kleur van het gras deze maand
export function zet(lijst, scene, gras, wit = 0) {
  if (!net) { if (!lijst.length || !gras) return; const m = groen(plaat('halmen'), .1, {}, { laag: 1, zacht: 1 }), o = m.onBeforeCompile; m.onBeforeCompile = s => { o(s); s.uniforms.uAar = { value: .6 }; }; /* laag gras staat niet in de aar, in geen enkele maand */ net = new THREE.InstancedMesh(pol(1, 1, 'gras', .9, 3), m, MAX); net.frustumCulled = false; net.castShadow = false; net.receiveShadow = true; net.name = 'voetgras'; net.count = 0; scene.add(net); }
  const k = lijst.map(q => (q.x * 40 | 0) + '.' + (q.z * 40 | 0)).join() + (wit * 8 | 0); if (gras) net.material.color.copy(gras).multiply(TINT); if (k === sl) return; sl = k; let n = 0; const laag = 1 - .8 * Math.min(1, wit);
  for (const q of lijst) { const R = Math.max(.15, q.l * 1.15), c = Math.min(.105, Math.max(.042, R / 3.4)), h = Math.min(.068, Math.max(.028, q.been * .95)) * wil(q.p.zone) * laag, i0 = Math.floor((q.x - R) / c), i1 = Math.ceil((q.x + R) / c), j0 = Math.floor((q.z - R) / c), j1 = Math.ceil((q.z + R) / c); if (h < .008) continue;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { if (n >= MAX) break; const a = hs(i, j), b = hs(j + 7, i - 3), X = (i + .15 + .7 * a) * c, Z = (j + .15 + .7 * b) * c, d = Math.hypot(X - q.x, Z - q.z) / R; if (d > 1) continue; const g = Math.min(1, (1 - d) * 1.7), t = h * (.55 + .75 * hs(i + 31, j)) * g; if (t < .006) continue; const br = c * (1.7 + .8 * b); M.compose(P.set(X, q.p.y - .004 + (X - q.x) * q.p.hx + (Z - q.z) * q.p.hz, Z), Q.setFromAxisAngle(Y, a * 6.28), S.set(br, t, br)); net.setMatrixAt(n++, M); } }
  test.n = net.count = n; net.visible = n > 0; net.instanceMatrix.needsUpdate = true;
}
