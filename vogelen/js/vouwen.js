// Vleugels die veer voor veer opvouwen. Een zittende vogel heeft twee vleugels in één: de dichte (op het lijf) en de open (losse pennen). De open vleugel ligt opgevouwen precies op de plek van de dichte,
// met de pols bij de borst, de handpennen naar achteren en de bovenkant naar buiten. Bij het openen schuift de arm eerst van de flank af, dan waaiert de hand uit; bij het dichtdoen gaat het andersom: eerst de pols, dan de arm.
import * as THREE from '../vendor/three.module.min.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const V = (x, y, z) => new THREE.Vector3(x, y, z), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), va = V(), vb = V(), ZAS = V(0, 0, 1);
// Waar ligt de dichte vleugel van dit lijf? g: de huid van het zittende of zwemmende lijf · U: maten van de open vleugel. Eén keer, tijdens de bouw
export function vouwmaat(g, U) {
  const p = g.attributes.position.array, o = g.userData.schild[0], pt = (q, M, i, j) => { const a = (q + i * (M + 1) + j) * 3; return V(p[a], p[a + 1], p[a + 2]); }, w = (i, j) => pt(o, 10, i, j), h = (i, j) => pt(o + 19 * 11, 4, i, j);
  const bocht = w(0, 3), top = h(12, 2), lengte = bocht.distanceTo(top), hoog = w(8, 2).distanceTo(w(8, 8)) / .6, X = bocht.clone().sub(top).normalize(), Z = w(8, 1).sub(w(8, 8)), N = Z.addScaledVector(X, -Z.dot(X)).normalize().clone().cross(X).normalize(); if (N.z < 0) N.negate(); N.applyAxisAngle(X, .32 * Math.sign(N.clone().cross(V(0, 1, 0)).dot(X) || 1)).normalize(); /* de bovenrand zakt onder de schouderveren */
  Z.crossVectors(X, N).normalize(); const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, N, Z)), schild = w(1, 5).distanceTo(w(17, 5)), H = U.vouw, B = w(0, 2); let bol = 0; for (let i = 0; i <= 18; i++) for (let j = 1; j <= 7; j++) bol = Math.max(bol, w(i, j).sub(B).dot(N)); // zo ver steekt de flank uit voorbij het vlak van de vleugel
  const D = N.clone(); D.y *= .2; D.multiplyScalar(bol / Math.max(.4, D.dot(N))); /* recht opzij van de flank af */ return { bocht: B, D, q, kort: cl(hoog * .5 / U.pols[1], .1, .5), sx: cl(schild * .98 / (U.c0 * 1.02), .5, 1.4), sz: cl(lengte * .985 / H.lang, .5, 1.5), hoek: H.f };
}
// Vlak na vleugelstand() op een zittende vogel: k 0 dicht … 1 zoals de open stand het wil
export function vouw(m, k) {
  const kit = m.kit, F = m.mDob?.visible ? kit.vouw.dob : kit.vouw.zit, wg = m.wg, vk = m.vlkant ?? 0; if (!F) return; k = Math.min(k, (m.vlopen ?? 1) * 1.6); m.vlu = k; const h = wg.rotation.z;
  for (const [s, e, side, , t, , w1, wm, al, U, sch] of m.vleugels) {
    const u = vk && side !== vk ? 0 : cl(k); if (u < .005) { s.scale.setScalar(.0001); continue; } if (u >= .995) { s.position.set(kit.schouder[0], kit.schouder[1], side * kit.schouder[2]); s.scale.setScalar(1); e.scale.setScalar(1); continue; }
    const a = ss(.06, .72, u), b = ss(.2, 1, u), uit = .85 * ss(0, .14, u), kort = mix(F.kort, 1 + sch.position.z * side / U.pols[1], ss(.05, .85, u)), sx = mix(F.sx, 1, a), pz = U.pols[1] * kort;
    qa.copy(F.q); if (side < 0) qa.set(-qa.x, -qa.y, qa.z, qa.w); qa.premultiply(qb.setFromAxisAngle(ZAS, -h)); qb.setFromEuler(s.rotation); // de opgevouwen stand, gezien vanuit de vleugelgroep
    va.set(F.bocht.x + F.D.x * uit, F.bocht.y + F.D.y * uit, side * (F.bocht.z + F.D.z * uit)).sub(wg.position).applyAxisAngle(ZAS, -h).sub(vb.set(U.pols[0] * sx, 0, side * U.pols[1] * F.kort).applyQuaternion(qa)); vb.set(kit.schouder[0], kit.schouder[1], side * kit.schouder[2]);
    s.position.lerpVectors(va, vb, a); s.quaternion.copy(qa).slerp(qb, a); s.scale.set(sx, 1, 1); sch.position.z = -side * U.pols[1] * (1 - kort); e.position.z = side * pz; e.scale.set(1, 1, mix(F.sz / sx, 1, b));
    e.rotation.set(e.rotation.x * b, mix(-side * F.hoek, e.rotation.y, b), e.rotation.z * b); t.rotation.set(t.rotation.x * b, t.rotation.y * b, t.rotation.z * b); const w = side * U.hoek * .84; w1.rotation.y = mix(w, w1.rotation.y, b); wm.rotation.y = mix(w * .5, wm.rotation.y, b); al.rotation.set(al.rotation.x * b, al.rotation.y * b, al.rotation.z * b);
  }
}
// Hoeveel van de dichte vleugel is er weg terwijl de open vleugel eronder vandaan komt
export const dichtweg = k => ss(.05, .24, k ?? 0);
