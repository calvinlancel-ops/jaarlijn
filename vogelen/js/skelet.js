// Het skelet van een vogel: nek in drie delen, kaak, staart, dichte vleugels en poten met een hielgewricht.
// Botten van het lijf: 0 romp · 1 nekbasis · 2 middennek · 3 kop · 4 ondersnavel · 5 staart · 6 en 7 dichte vleugels (rechts, links)
// Botten van de poten: 0 romp · per poot (rechts, links) scheen, loopbeen en voet
import * as THREE from '../vendor/three.module.min.js';
import { dichtweg } from './vouwen.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), zw = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;

// van/tot: een grote huid in stukken, over een paar beeldjes verdeeld
function gewichten(g, n, f, van = 0, tot = n) { const I = van ? g.attributes.skinIndex.array : new Uint16Array(n * 4), W = van ? g.attributes.skinWeight.array : new Float32Array(n * 4); for (let i = van; i < Math.min(n, tot); i++) { const l = f(i); let s = 0; for (const q of l) s += q[1]; l.sort((a, b) => b[1] - a[1]); for (let k = 0; k < Math.min(4, l.length); k++) { I[i * 4 + k] = l[k][0]; W[i * 4 + k] = l[k][1] / s; } } if (!van) g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)).setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); }
// st: station per punt (0…8 lijf, -1 aan de kop) · deel: per punt 0 niets, 4 ondersnavel, 5 staart, 6/7 vleugel
export function nekwegen(g, P, st, deel, bek, van, tot) {
  const pp = g.attributes.position, keel = (i, s) => { if (s < .7 || s > 4.6) return 0; const j = Math.min(6, Math.floor(s)), f = s - j, cx = mix(P[j][0], P[j + 1][0], f), cy = mix(P[j][1], P[j + 1][1], f), r = mix(P[j][3], P[j + 1][3], f), tx = P[j][0] - P[j + 1][0], ty = P[j][1] - P[j + 1][1], l = Math.hypot(tx, ty) || 1, o = ((pp.getX(i) - cx) * ty - (pp.getY(i) - cy) * tx) / l / r; return zw(-.1, .85, o) * zw(.7, 1.7, s) * (1 - zw(2, 4.6, s)) * .7; }; // voorkant van de keel
  const lz = P.hals === 1 ? 1 : 0; // lange hals: de bocht achter de kop wordt over een langer stuk verdeeld
  gewichten(g, st.length, i => { const d = deel[i], s = st[i]; if (d) return [[d, 1]]; if (s < 0) return [[3, 1]]; if (s >= 9) return [[0, 1]];
    const k = 1 - zw(2.7 - .35 * lz, 3.75 + .35 * lz, s), m = (1 - zw(3.5, 4.7, s)) * (1 - k), b = (1 - zw(4.2, 5.6, s)) * (1 - k - m), stt = zw(7.2, 8, s) * .85, r = 1 - k - m - b; const kl = keel ? keel(i, s) : 0; return [[3, k * (1 - kl)], [2, m * (1 - kl)], [1, b * (1 - kl)], [0, r * (1 - stt) * (1 - kl)], [5, r * stt], [8, kl]].filter(q => q[1] > .001); }, van, tot);
  const B = [mix(P[5][0], P[4][0], .18) - .02, mix(P[5][1], P[4][1], .22)], M = [P[4][0], P[4][1]], K = [mix(P[3][0], P[2][0], .25), mix(P[3][1], P[2][1], .25) - P[3][3] * .25], E8 = P.p8 ?? P[8], T = [P[7][0] * .4 + E8[0] * .6, P[7][1] * .4 + E8[1] * .6 + E8[2] * .3], F = P[5];
  return { piv: [[0, 0, 0], [...B, 0], [...M, 0], [...K, 0], [bek[0], bek[1], 0], [...T, 0], [F[0] - .03, F[1] + F[2] * .4, F[4] * .8], [F[0] - .03, F[1] + F[2] * .4, -F[4] * .8], [mix(P[2][0], P[3][0], .3), mix(P[2][1], P[3][1], .3), 0]], ouder: [-1, 0, 1, 2, 3, 0, 0, 0, 3], tip: bek.slice(2) };
}
export function pootwegen(g, st, J) { // J per kant: heup, hiel, voet
  const p = g.attributes.position; gewichten(g, st.length, i => { const s = st[i], k = s % 2 ? 1 : 0, o = 1 + k * 3, y = p.getY(i); if (s >= 22) return [[o + 2, 1]]; const { heup, hiel, voet } = J[k], a = zw(heup[1] + .035, heup[1] - .01, y), e = zw(hiel[1] + .004, hiel[1] - .004, y), v = zw(voet[1] + .008, voet[1] - .004, y); return [[0, 1 - a], [o, a * (1 - e)], [o + 1, a * e * (1 - v)], [o + 2, a * e * v]].filter(q => q[1] > .001); });
  const piv = [[0, 0, 0]], ouder = [-1]; for (const j of J) { const o = piv.length; piv.push(j.heup, j.hiel, j.voet); ouder.push(0, o, o + 1); } return { piv, ouder, J: J.map(j => { const a = Math.hypot(j.hiel[0] - j.heup[0], j.hiel[1] - j.heup[1]), b = Math.hypot(j.voet[0] - j.hiel[0], j.voet[1] - j.hiel[1]); return { ...j, a, b, h1: Math.atan2(j.hiel[1] - j.heup[1], j.hiel[0] - j.heup[0]), h2: Math.atan2(j.voet[1] - j.hiel[1], j.voet[0] - j.hiel[0]) }; }) };
}
export function lijfmesh(geo, mat, rig, straal) { // een huid met eigen botten
  const m = new THREE.SkinnedMesh(geo, mat), B = rig.piv.map(() => new THREE.Bone()); rig.piv.forEach((p, i) => { const o = rig.ouder[i], q = o < 0 ? [0, 0, 0] : rig.piv[o]; B[i].position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (o >= 0) B[o].add(B[i]); if (i) B[i].rotation.order = 'YZX'; }); m.add(B[0]);
  rig.inv ??= rig.piv.map(p => new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2])); m.bind(new THREE.Skeleton(B, rig.inv), new THREE.Matrix4()); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(), straal); m.B = B; m.rig = rig; m.rust = B.map(b => b.position.clone()); return m;
}
// Hoe ver moeten nek en kop buigen om met de snavelpunt op hoogte y te komen? Eén keer per soort uitgezocht
export function bukhoek(rig, kantel, y) {
  const [, B, M, K] = rig.piv, T = rig.tip, tip = a => { const D = bukdelen(a, rig); let x = T[0], v = T[1]; for (const [p, h] of [[K, D[2]], [M, D[1]], [B, D[0]], [[0, 0], -kantel]]) { const c = Math.cos(h), s = Math.sin(h), X = x - p[0], Y = v - p[1]; x = p[0] + X * c - Y * s; v = p[1] + X * s + Y * c; } return v; };
  let best = .4, e = 9; bukdelen(0, rig); for (let a = 0; a < mix(1.6, 2.9, rig.lang); a += .04) { const d = Math.abs(tip(a) - y); if (d < e - 1e-4) { e = d; best = a; } else if (e < .03) break; } return best; // de eerste hoek waarbij de snavel er is; verder door buigen hoeft niet, en een korte nek stopt voor de eigen borst
}
const bukdelen = (a, rig) => { const l = rig.lang ??= cl((Math.hypot(rig.piv[3][0] - rig.piv[1][0], rig.piv[3][1] - rig.piv[1][1]) - .13) / .25); return [-a * mix(.62, .8, l), -a * mix(.2, .42, l), a * mix(-.1, .3, l)]; };
// m.draai kop opzij (rad, + is links) · op omhoog · scheef kop scheef · buk 0…1 · steek kop naar voren · bek 0…1 open · slaap 0…1 kop in de veren
const O = {};
export function nekstand(mesh, m, bukMax) {
  mesh.rig.hals ??= Math.max(.12, Math.hypot(mesh.rig.piv[3][0] - mesh.rig.piv[1][0], mesh.rig.piv[3][1] - mesh.rig.piv[1][1]));
  const B = mesh.B, R = mesh.rust, D = bukdelen(m.buk * bukMax, mesh.rig), s = m.kit?.ar.uil ? 0 : m.slaap ?? 0, k = 1 - s, l = mesh.rig.lang, d = m.draai * k, op = (m.op ?? 0) * k, st = m.steek * k, ad = m.adem ?? 0, S = m.slaapkant ?? 1, n = (m.nek ?? 0) * k * (1 - m.buk) * l, kn = st * Math.max(0, (m.knik ?? 0) - .056), kh = kn * l / mesh.rig.hals; /* knikken: de kop schuift precies zo ver naar voren als het lijf straks onder hem door loopt */ // n: nek ingetrokken in een S, zoals een rustende reiger
  B[1].rotation.set(0, d * .12 + s * S * mix(.55, .8, l), D[0] * k + op * .12 + st * (l ? -.12 * l : 0) + s * mix(.18, .42, l) + ad * .01 + n * .75 - kh); B[2].rotation.set(0, d * .33 + s * S * mix(.95, 1.3, l), D[1] * k + op * .22 + st * .1 * l + s * mix(.05, -.5, l) - n * 1.75);
  B[3].rotation.set((m.scheef ?? 0) * k - s * S * .12, d * .55 + s * S * mix(1.25, .8, l), D[2] * k + op * .66 + st * .04 - s * mix(.25, .1, l) + n * 1.0 + kh); B[3].position.set(R[3].x + st * .042 + kn * (1 - l) * .55 - s * .03, R[3].y - st * .004 - s * mix(.03, .1, l), R[3].z); B[2].position.set(R[2].x + st * .014 + kn * (1 - l) * .45, R[2].y - s * mix(.02, .07, l), R[2].z);
  { const gp = m.gaap > 0 ? m.gaap : 0; if (gp || B[3].scale.y !== 1) B[3].scale.set(1, 1 + .075 * gp, 1 - .035 * gp); } /* geeuwen rekt het hele gezicht uit */
  B[4].rotation.z = -(m.bek ?? 0) * .42; { const q = 1 + .3 * (m.keel ?? 0); B[8].scale.set(q, q, 1 + .22 * (m.keel ?? 0)); } B[5].rotation.set(m.stdraai ?? 0, (m.stzij ?? 0) + (m.stzx ?? 0), (m.stwip ?? 0) + (m.stx ?? 0)); const v = (m.vlwip ?? 0) + (m.naleg ?? 0) * .6; B[6].rotation.set(-v * .1, v * .1, v * .1); B[7].rotation.set(v * .1, -v * .1, v * .1); { const w = dichtweg(m.vl?.visible || !(m.vlopen > .02) ? 0 : m.vlu), vk = m.vlkant ?? 0; for (const [i, s] of [[6, 1], [7, -1]]) { const u = vk && vk !== s ? 0 : w; B[i].scale.setScalar(Math.max(.0001, 1 - u)); B[i].position.z = R[i].z * (1 - .4 * u); } } // de dichte vleugel zakt weg onder de open vleugel
}
// Zet een voet neer: dx naar voren, dy omhoog, teen = hoe ver de tenen dichtknijpen, zak = hoeveel het lijf door de poten zakt
export function voetstand(mesh, kant, dx, dy, teen = 0, zak = 0) {
  { const q = mesh.vst ??= new Float32Array(8), i = kant * 4; q[i] = dx; q[i + 1] = dy; q[i + 2] = teen; q[i + 3] = zak; }
  const J = mesh.rig.J[kant], o = 1 + kant * 3, B = mesh.B, [hx, hy] = J.heup, tx = J.voet[0] + dx - hx, ty = J.voet[1] + dy + zak - hy - (mesh.sch ? mesh.sch * J.voet[2] : 0), r = cl(Math.hypot(tx, ty), Math.abs(J.a - J.b) + .001, (J.a + J.b) * .9995), h = Math.atan2(ty, tx), c = Math.acos(cl((J.a * J.a + r * r - J.b * J.b) / (2 * J.a * r), -1, 1)), h1 = h - c, kx = hx + Math.cos(h1) * J.a, ky = hy + Math.sin(h1) * J.a, h2 = Math.atan2(hy + Math.sin(h) * r - ky, hx + Math.cos(h) * r - kx), d1 = h1 - J.h1, d2 = h2 - J.h2;
  B[o].rotation.z = d1; B[o + 1].rotation.z = d2 - d1; B[o + 2].rotation.z = -d2 - teen;
}
/** mesh.sch: hoe schuin de tak of stengel onder de voeten loopt (elke stand houdt daar rekening mee). Hiermee staan de voeten meteen goed na een verandering */
export const nazet = mesh => { const q = mesh.vst ??= new Float32Array(8); for (const i of [0, 1]) voetstand(mesh, i, q[i * 4], q[i * 4 + 1], q[i * 4 + 2], q[i * 4 + 3]); };
