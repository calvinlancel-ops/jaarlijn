// De open bek van een geeuwende uil. Dicht zie je van een uilensnavel alleen de haak; de mond zelf loopt onder de veren door tot bijna onder de ogen. Gaapt hij, dan gaat er een grote roze muil open
// met een tongetje erin en het korte ondersnaveltje aan de rand. Dit schaaltje hangt aan de kop en groeit mee met m.gaap.
import * as THREE from '../vendor/three.module.min.js';
const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), kl = h => new THREE.Color(h), N = 22, R = 6;
function vorm(snavel, veren, rug) { // maat 1 = de lengte van de snavel; de bovenrand ligt op y 0
  const P = [], C = [], I = [], zet = (x, y, z, c) => { P.push(x, y, z); C.push(c.r, c.g, c.b); }, ry = .62, rz = .47, diep = kl('#43161a'), roze = kl('#c4777a'), rand = kl('#dba79a'), tong = kl('#d98f92'), sn = kl(snavel), vr = kl(veren).lerp(kl(rug), .45), c = new THREE.Color();
  for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, r = j / R, s = Math.sin(a), on = Math.max(0, -s), punt = on ** 14, y = -ry + s * ry * r * (1 + .1 * punt), z = Math.cos(a) * rz * r * (s > 0 ? 1 - .25 * s : 1), rx = .15 + .27 * (1 - (s + 1) / 2) + .07 * punt, t = s < 0 && Math.abs(z) < .2 ? Math.exp(-(((r - .5) / .24) ** 2)) * (1 - (z / .2) ** 2) : 0;
    c.copy(diep).lerp(roze, Math.min(1, r * r * 1.25)); if (j === R) c.copy(rand); if (t > 0) c.lerp(tong, t * .9); if (j >= R - 1) c.lerp(sn, punt); zet(.07 + (rx - .07) * r ** 2.6 + t * .07, y, z, c); }
  const k = N + 1; for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) { const a = j * k + i; I.push(a, a + k, a + 1, a + 1, a + k, a + k + 1); }
  const b = P.length / 3; for (let j = 0; j < 2; j++) for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, s = Math.sin(a), punt = Math.max(0, -s) ** 14, q = (R * k + i) * 3; c.copy(vr).multiplyScalar(j ? .62 : .84).lerp(sn, punt * (j ? .55 : 1)); zet(j ? -.3 : P[q] - .004, j ? -ry + (P[q + 1] + ry) * 1.03 : P[q + 1] * 1.006, j ? P[q + 2] * 1.05 : P[q + 2] * 1.01, c); }
  for (let i = 0; i < N; i++) { const a = b + i; I.push(a, a + 1, a + k, a + 1, a + k + 1, a + k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/** hoe ver de ondersnavel onder zijn scharnier doorloopt: één keer per soort opgemeten */
function maat(m) { const k = m.kit; if (k.gaapL) return k.gaapL; const g = m.mZit.geometry, p = g.attributes.position, s = g.attributes.skinIndex, w = g.attributes.skinWeight; let lo = 9, hi = -9; for (let i = 0; i < p.count; i++) if (s.getX(i) === 4 && w.getX(i) > .6) { const y = p.getY(i); if (y < lo) lo = y; if (y > hi) hi = y; } return k.gaapL = hi > lo ? hi - lo : .07; }
export function gaap(m) {
  const g = m.gaap ?? 0; let o = m.gaapM; if (!(g > .03)) { if (o) o.visible = false; return; } const B = m.mZit?.B; if (!B?.[4]?.parent) return;
  if (!o) { const k = m.kit, L = maat(m), G = k.gaapG ??= vorm('#' + (k.L.bill?.[2] ?? 'b8a868'), '#' + (k.L.u ?? 'b9ab90'), '#' + (k.L.b ?? '8a7452')); o = m.gaapM = new THREE.Mesh(G, mat); o.castShadow = false; o.L = L; B[4].parent.add(o); }
  o.visible = true; const p = B[4].position, L = o.L; o.position.set(p.x - .06 * L, p.y - .44 * L, 0); o.scale.set(L * (.55 + .45 * g), L * (.12 + .88 * g), L * (.6 + .4 * g));
}
