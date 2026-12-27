// Hoe een dier ligt: niet op gestrekte stelten, maar op zijn borst met de poten gevouwen. Een koe leunt op één heup, met de hak op de grond en de onderpoot naar voren langs haar buik; een hond strekt zijn voorpoten.
// De bovenpoot is één bot van heup tot hak. In het echt vouwt daar ook de knie; daarom wordt hij korter gedrukt terwijl de onderpoot precies zijn maat houdt.
import * as THREE from '../vendor/three.module.min.js';
import { tip, hoogte } from './voeten.js';
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), H = V(), K = V(), r1 = V(), r2 = V(), u = V(), d = V(), q = Q(), ql = Q(), qi = Q(), Ri = Q(), M = new THREE.Matrix4(), Mi = new THREE.Matrix4(), S = new THREE.Matrix4();
const HOEF = new Set(['koe', 'schaap', 'lam', 'paard', 'ree', 'hert', 'hinde', 'kalf', 'geit']), POOT = new Set(['hond', 'collie', 'wolf', 'vos', 'haas', 'konijn']);
const buik = B => B.buik ??= B.rug ? Math.max(0, Math.min(...B.rug.map(r => r[1] - r[4])) - B.lig) : 0; // hoeveel dieper het lijf moet om de grond te raken
export function liggen(D) { // aan het eind van Dier.pose
  const L = D.lg, b = D.bot, hoef = HOEF.has(D.soort); if (L < .02 || !hoef && !POOT.has(D.soort)) { if (D.lgm) { D.lgm = 0; D.rotation.z = 0; for (const i of [3, 5, 7, 9]) { b[i].scale.y = 1; b[i + 1].matrixAutoUpdate = true; } } return; }
  const T = tip(D.d); if (!T[0]) return; const w = L * L * (3 - 2 * L), h = D.d.B.hoog; D.updateMatrixWorld(); { const e = D.matrixWorld.elements, a = D.rotation.y, r = h * .3, k = e[12] + e[14] * 7.3 + a; if (!D.lgm || Math.abs(k - D.lgp) > .02) { D.lgp = k; const cx = Math.cos(a) * r, cz = -Math.sin(a) * r; D.scheef = cl(Math.atan2(hoogte(e[12] + cx, e[14] + cz) - hoogte(e[12] - cx, e[14] - cz), 2 * r), -.6, .6); } D.rotation.z = D.scheef * w; } /* op een dijk ligt het lijf langs de helling */ D.lgm = 1; const P = D.d.piv, kant = Math.sin(D.zd * 7) > 0 ? 1 : -1, wol = D.d.B.wol, los = hoef && Math.sin(D.zd * 13) > .1, staart = D.d.B.staart?.[0] ?? 0;
  b[0].rotation.z += kant * (wol ? .06 : hoef ? .13 : .07) * w; b[0].position.y -= (buik(D.d.B) + h * (hoef ? .03 : .01)) * w; b[0].rotation.x += (hoef ? D.soort === 'paard' ? .08 : buik(D.d.B) > 0 ? .13 : 0 : .16) * w; /* het achterlijf ligt lager dan de schoft */ b[0].updateMatrix(); M.copy(b[0].matrix); Mi.copy(M).invert(); Ri.copy(b[0].quaternion).invert();
  T.forEach((R, n) => { const i = 3 + n * 2, voor = n < 2, z = Math.sign(P[i].x) || 1, boven = z * kant > 0, B = b[i], O = b[i + 1]; H.copy(P[i]).applyMatrix4(M); r1.copy(P[i + 1]).sub(P[i]); r2.set(R.x, .01, R.z).sub(P[i + 1]).normalize();
    if (!voor) { K.set(H.x + z * h * (boven ? .1 : .03), h * .05, H.z + h * .03); d.set(boven ? z * .1 : -z * .4, -.03, -1); }
    else if (!hoef) { K.set(H.x + z * h * .03, h * .07, H.z + h * .02); d.set(z * .04, -.06, -1); }
    else if (los && boven) { K.set(H.x + z * h * .05, h * .07, H.z - h * .24); d.set(z * .1, -.07, -1); }
    else { K.set(H.x + z * h * .035, h * .052, H.z - h * .15); d.set(-z * .3, -.03, 1); }
    u.copy(K).applyMatrix4(Mi).sub(P[i]); const sy = cl(Math.sqrt(Math.max(.01 * h * h, u.lengthSq() - r1.x * r1.x - r1.z * r1.z)) / Math.abs(r1.y), .4, 1.1), s = 1 + (sy - 1) * w; r1.y *= sy; q.setFromUnitVectors(r1.normalize(), u.normalize());
    qi.copy(B.quaternion).multiply(O.quaternion); B.quaternion.slerp(q, w); B.scale.y = s; ql.setFromUnitVectors(r2, d.normalize().applyQuaternion(Ri)); qi.slerp(ql, w); ql.copy(B.quaternion).invert().multiply(qi);
    O.matrixAutoUpdate = false; O.matrix.makeRotationFromQuaternion(ql).premultiply(S.makeScale(1, 1 / s, 1)); O.matrix.elements[12] = O.position.x; O.matrix.elements[13] = O.position.y; O.matrix.elements[14] = O.position.z; O.matrixWorldNeedsUpdate = true; });
  if (staart > .3 && b[14] && !D.d.B.staart[2]) { const l = P[11].y - P[14].y, y = H.copy(P[11]).applyMatrix4(M).y - l * .97 - .035, a = Math.acos(cl(y / Math.max(.05, staart - l), 0, 1)); b[11].rotation.x += (-.2 - b[11].rotation.x) * w; b[11].rotation.z += kant * .2 * w; b[14].rotation.x += (.2 - a - b[0].rotation.x - b[14].rotation.x) * w; } // de staart ligt achter haar in het gras
}
