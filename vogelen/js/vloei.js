// Bewegingen die in elkaar overlopen. Al het gedrag schrijft elk beeld gewoon de stand op die het wil hebben. Pas daarna kijkt deze module of er een gewricht versprongen is.
// Is dat zo, dan houdt het gewricht zijn oude stand én snelheid, en loopt het restant met een gedempte veer naar nul. Een gewone beweging (pikken, kwikken, slaan) gaat er ongemoeid doorheen: er is dus geen vertraging.
// Wisselt de vogel van lijf (zitten, zwemmen, vliegen), dan worden romp, hals, kop en staart vergeleken zoals je ze ziet, niet zoals ze in het nieuwe lijf heten.
// voor(vogels) zet vóór het gedrag de ruwe standen terug, na(vogels, dt) legt er daarna het restant bij.
import * as THREE from '../vendor/three.module.min.js'; import { nietTeZien } from './zicht.js';
const wr = x => x > 3.1416 || x < -3.1416 ? Math.atan2(Math.sin(x), Math.cos(x)) : x, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const nieuw = () => ({ r: 0, v: 0, o: 0, w: 0, n: 0, j: 0 }); // ruwe stand, snelheid daarvan, restant, snelheid van het restant, al gezien, net versprongen
// eigen veer per grootte: een mees is in een oogwenk klaar, een reiger neemt de tijd. En elke vogel is een tikje anders, zodat een groep nooit in de maat loopt
export const eigen = v => v.eg ??= .86 + Math.random() * .3;
const hz = cm => cm < 16 ? 27 : cm < 25 ? 22 : cm < 40 ? 16 : cm < 65 ? 12.5 : 9;
let sprongen = 0; export const teller = { get n() { return sprongen; }, aan: 0, log: null };
// r: ruwe stand nu · grens: grotere sprong dan dit is geen beweging · geeft het restant
function loop(k, r, dt, w, z, grens, naam) {
  if (!k.n) { k.n = 1; k.r = r; k.v = k.o = k.w = k.j = 0; return 0; } const dr = wr(r - k.r), s = dr - k.v * dt, u = dr / dt; k.r = r;
  if (k.j && Math.abs(u - k.v) < 13) { k.w = cl(k.w + k.v - u, -10, 10); k.v = u; k.j = 0; } // na een sprong (springt hij nog eens, dan telt dat ook als sprong en niet als vaart): neem de nieuwe snelheid over, maar laat wat je ziet zijn eigen vaart houden
  else if (s > grens || s < -grens) { if (teller.aan) { sprongen++; teller.log?.(naam, s); } k.o -= s; k.j = 1; } else { k.v = u; k.j = 0; }
  if (k.o === 0 && k.w === 0) return 0; const a = z * w, wd = w * Math.sqrt(1 - z * z), e = Math.exp(-a * dt), c = Math.cos(wd * dt), q = Math.sin(wd * dt), x = k.o, y = k.w; k.o = e * (x * c + (y + a * x) / wd * q); k.w = e * (y * c - (a * y + w * w * x) / wd * q); if (Math.abs(k.o) < 2e-4 && Math.abs(k.w) < 2e-3) k.o = k.w = 0; return k.o;
}
// richtingen in rust per lijf: romp, onderhals, bovenhals en kop, gemeten in het vlak van opzij
const RUST = new WeakMap(); function rust(rig) { let q = RUST.get(rig); if (!q) { const p = rig.piv, h = (a, b) => Math.atan2(p[b][1] - p[a][1], p[b][0] - p[a][0]); RUST.set(rig, q = [h(5, 1), h(1, 2), h(2, 3), Math.atan2(rig.tip[1] - p[3][1], rig.tip[0] - p[3][0])]); } return q; }
const BOT = [['kopy', 3, 'y', .3], ['kopx', 3, 'x', .3], ['halsy', 2, 'y', .22], ['romy', 1, 'y', .16], ['stx', 5, 'x', .16], ['sty', 5, 'y', .16], ['stz', 5, 'z', .2], ['vl1', 6, 'z', .09], ['vl2', 7, 'z', .09]];
function zet(v, o, p, x) { const L = v.vlo; let q = L[v.vln]; if (!q) q = L[v.vln] = [0, 0, 0]; v.vln++; q[0] = o; q[1] = p; q[2] = o[p]; o[p] += x; } // onthoud de ruwe stand en leg het restant erbij
export function voor(L) { for (const v of L) { if (v.vkz?.length) { for (const [b, q, p] of v.vkz) { b.quaternion.copy(q); b.position.copy(p); } v.vkz.length = 0; } const n = v.vln; if (n) { const q = v.vlo; for (let i = n; i--;) q[i][0][q[i][1]] = q[i][2]; v.vln = 0; } if (v.st === 'zit' && !v.toneel && !v.nest && !v.regie && v.m) v.m.lijf.rotation.x = v.m.lijf.rotation.z = 0; } } // het gedrag telt bij de helling op: begin elk beeld bij nul, anders draait een meeuw in de wind langzaam op zijn kop
const wis = v => { v.vkn = null; for (const n in v.vk) v.vk[n].n = 0; v.vkb = 0; };
export function na(L, dt, ver = 120) { if (dt > 0) for (const v of L) if (!v.klaar) stap(v, Math.min(dt, .06), ver); }
function stap(v, dt, ver) {
  const m = v.m, K = v.vk ??= {}; v.vlo ??= []; v.vln = 0; if (v.afst > ver || !m.visible || v.vkm !== m || v.afst > 12 && nietTeZien(m, .8)) { v.vkm = m; wis(v); return; }
  const k = m.kit, S = k.schaal, cm = v.sp.cm, w = hz(cm) * eigen(v), kan = n => K[n] ??= nieuw(), vl = m.vl.visible, zit = !vl, dob = zit && !!m.mDob?.visible, H = vl ? m.mVl : dob ? m.mDob : m.mZit, B = H.B, R = rust(H.rig), r = v.r;
  // plek: bij neerkomen en opvliegen schuift het lijf door in plaats van te verspringen. Verder dan anderhalve meter is het een andere plek
  { const P = m.position, y0 = zit ? (dob ? 0 : m.zit.position.y) * S : 0, ax = K.x; if (ax?.n && Math.hypot(P.x - ax.r, P.z - K.z.r, P.y + y0 - K.y.r) > 1.5 + r * 3) wis(v);
    const g = .012 + r * .05, wp = w * .72, ox = loop(kan('x'), P.x, dt, wp, .92, g, 'x'), oz = loop(kan('z'), P.z, dt, wp, .92, g, 'z'), oy = loop(kan('y'), P.y + y0, dt, wp, .9, g, 'y'); if (ox) zet(v, P, 'x', ox); if (oz) zet(v, P, 'z', oz); if (oy) zet(v, P, 'y', oy); }
  { const o = loop(kan('kop'), m.rotation.y, dt, w * .8, .85, .2, 'draai'); if (o) zet(v, m.rotation, 'y', o); const q = loop(kan('rol'), m.rotation.x + m.lijf.rotation.x + (zit ? H.rotation.x : 0), dt, w, .7, .07, 'rol'); if (q) zet(v, m.lijf.rotation, 'x', q); }
  // de romp van opzij: alles bij elkaar opgeteld wat hem kantelt, plus hoe hij in dit lijf getekend is. Daarna onderhals, bovenhals en kop, elk zoals hij in de lucht staat
  const rb = m.rotation.z + m.lijf.rotation.z + (zit ? m.zit.rotation.z + (dob ? 0 : m.kantel.rotation.z) + H.rotation.z : 0), f = loop(kan('romp'), rb + R[0], dt, w * .8, .72, .055, 'romp'); if (f) zet(v, (vl ? m.lijf : dob ? m.zit : m.kantel).rotation, 'z', f); // zittend draait het lijf op zijn poten, de poten zelf blijven staan
  let vorig = f, som = rb; for (let i = 1; i < 4; i++) { som += B[i].rotation.z; const o = loop(kan('n' + i), som + R[i], dt, w * (i === 3 ? 1.2 : .85), .82, i === 3 ? .2 : .1, 'n' + i); if (Math.abs(o - vorig) > 1e-4) zet(v, B[i].rotation, 'z', o - vorig); vorig = o; }
  { const o = loop(kan('steek'), B[3].position.x - H.rust[3].x, dt, w * 1.5, .85, .008, 'steek'); if (o) zet(v, B[3].position, 'x', o); }
  hals(v, H, B, rb + f, S, dt, w);
  for (const [n, i, as, g] of BOT) { const o = loop(kan(n), B[i].rotation[as], dt, i > 5 ? w * 1.3 : i === 5 ? w : w * 1.2, i === 5 ? .55 : .8, g, n); if (o) zet(v, B[i].rotation, as, o); }
  kopvast(v, m, B, vl, rb + f, dt);
  // poten: van de hangende poot in de lucht naar de staande poot en terug
  { const P = vl ? m.vPoot : m.mPoot; if (!P.visible) for (let i = 1; i < 7; i++) kan('p' + i).n = 0; else { const b0 = m.rotation.z + m.lijf.rotation.z + (vl ? P.rotation.z : m.zit.rotation.z); for (let i = 1; i < 7; i++) { const o = loop(kan('p' + i), P.B[i].rotation.z + ((i - 1) % 3 ? 0 : b0), dt, w * 1.5, .85, .3, 'p' + i); if (o) zet(v, P.B[i].rotation, 'z', o); } } }
  vleugels(v, m, vl, dt, cm, R[0], H);
}
// De hals van een vliegende reiger is korter en opgevouwen: wisselt het lijf, dan begint de kop waar hij was en trekt de hals daarna in, of strekt zich juist bij het neerkomen
function hals(v, H, B, h, S, dt, w) {
  const a1 = h + B[1].rotation.z, a2 = a1 + B[2].rotation.z, c0 = Math.cos(h), s0 = Math.sin(h), c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2), p1 = B[1].position, p5 = B[5].position, p2 = B[2].position, p3 = B[3].position, mx = (p1.x - p5.x) / 2, my = (p1.y - p5.y) / 2;
  const x = (mx * c0 - my * s0 + p2.x * c1 - p2.y * s1 + p3.x * c2 - p3.y * s2) * S, y = (mx * s0 + my * c0 + p2.x * s1 + p2.y * c1 + p3.x * s2 + p3.y * c2) * S, q = v.vkn ??= { H, x, y, ox: 0, oy: 0, wx: 0, wy: 0 };
  if (q.H !== H) { q.H = H; q.ox = q.x - x; q.oy = q.y - y; q.wx = q.wy = 0; } if (q.ox || q.oy) { const W = w * .62, e = Math.exp(-W * dt); for (const k of ['x', 'y']) { const o = q['o' + k], u = q['w' + k], b = u + W * o; q['o' + k] = e * (o + b * dt); q['w' + k] = e * (u - W * b * dt); } if (Math.abs(q.ox) + Math.abs(q.oy) < 4e-4) q.ox = q.oy = 0; else { const X = q.ox / S / 2, Y = q.oy / S / 2; zet(v, p2, 'x', X * c1 + Y * s1); zet(v, p2, 'y', Y * c1 - X * s1); zet(v, p3, 'x', X * c2 + Y * s2); zet(v, p3, 'y', Y * c2 - X * s2); } }
  q.x = x + q.ox; q.y = y + q.oy;
}
// Een vogel houdt zijn kop stil terwijl het lijf beweegt: in de bocht blijft hij waterpas, op een wiebelende twijg of op golfjes staat de kop vast in de lucht. Bij pikken en poetsen doet hij gewoon mee
function kopvast(v, m, B, vl, h, dt) {
  const q = v.vks ??= { h, r: 0, k: 0 }, rol = m.rotation.x + m.lijf.rotation.x, vrij = m.buk < .06 && !(v.poets > 0) && !(m.slaap > .1) && !v.toneel && Math.abs(rol) < 1.3 ? 1 : 0; q.k += (vrij - q.k) * (1 - Math.exp(-dt * 9)); q.h += (h - q.h) * (1 - Math.exp(-dt * (vl ? 5 : 2.4))); const a = cl(h - q.h, -.24, .24) * q.k, r = cl(rol, -.95, .95) * q.k * (vl ? .9 : .7), g = m.kit.ar.uil ? 1 : .72;
  if (Math.abs(a) > .002) { zet(v, B[3].rotation, 'z', -a * .75); zet(v, B[2].rotation, 'z', -a * .25); } if (Math.abs(r) > .004) { zet(v, B[3].rotation, 'x', -r * g); if (g < 1) zet(v, B[2].rotation, 'x', -r * (1 - g)); }
}
const QZ = new THREE.Quaternion(), dr = (p, h) => { const c = Math.cos(h), s = Math.sin(h), x = p.x; p.x = x * c - p.y * s; p.y = x * s + p.y * c; };
// Van vliegen naar zitten en andersom staan de vleugels opeens anders: laat ze vanuit hun laatste stand overlopen in de nieuwe
function vleugels(v, m, vl, dt, cm, as, H) {
  const open = vl || m.vlopen > .02, L = v.vkw ??= m.vleugels.flatMap(w => [0, 1, 4, 5, 6, 7, 8].map(i => ({ b: w[i], q: w[i].quaternion.clone(), a: w[i].quaternion.clone(), p: w[i].position.clone(), c: w[i].position.clone() }))); if (L[0].b !== m.vleugels[0][0]) { v.vkw = null; v.vkb = 0; return; }
  const g = m.wg, B = H.B, hz = vl ? 0 : H.rotation.z, ch = Math.cos(hz), sh = Math.sin(hz), X = (B[1].position.x + B[5].position.x) / 2, Y = (B[1].position.y + B[5].position.y) / 2, mx = H.position.x + X * ch - Y * sh, my = H.position.y + X * sh + Y * ch; as += hz;
  if (v.vkh !== undefined && v.vkh !== vl && open && v.vko) { // de schouder zit in dit lijf op een andere plek en onder een andere hoek: reken de oude stand om, gezien vanuit het midden van de romp
    v.vkb = 1; const o = v.vkf, d = as - o[3], h = o[0] - o[3] - g.rotation.z + as; for (const e of L) { e.q.copy(e.a); e.p.copy(e.c); if (e.b === m.vleugels[0][0] || e.b === m.vleugels[1][0]) { e.q.premultiply(QZ.set(0, 0, Math.sin(h / 2), Math.cos(h / 2))); dr(e.p, o[0]); e.p.x += o[1] - o[4]; e.p.y += o[2] - o[5]; dr(e.p, d); e.p.x += mx - g.position.x; e.p.y += my - g.position.y; dr(e.p, -g.rotation.z); } }
  } v.vkh = vl; v.vko = open; { const f = v.vkf ??= [0, 0, 0, 0, 0, 0]; f[0] = g.rotation.z; f[1] = g.position.x; f[2] = g.position.y; f[3] = as; f[4] = mx; f[5] = my; }
  if (v.vkb > 0) { v.vkb = Math.max(0, v.vkb - dt / (cm < 25 ? .09 : cm < 50 ? .16 : .26)); const u = v.vkb * v.vkb * (3 - 2 * v.vkb); for (const e of L) { const s = [e.b, e.b.quaternion.clone(), e.b.position.clone()]; (v.vkz ??= []).push(s); e.b.quaternion.slerp(e.q, u); e.b.position.lerp(e.p, u); } }
  if (open) for (const e of L) { e.a.copy(e.b.quaternion); e.c.copy(e.b.position); }
}
// ───── de kop: elke ruk trekt op en remt af, in plaats van met volle vaart te beginnen ─────
const KOP = [['draai', 'draaiDoel', 1, .86], ['op', 'opDoel', 1, .86], ['scheef', 'scheefDoel', .9, .8], ['nek', 'nekDoel', .28, .95], ['slaap', 'slaapDoel', .2, 1]];
export function kopveer(m, dt) {
  const cm = m.kit.sp.cm, w = (m.kit.ar.uil ? 9 : cm < 25 ? 30 : cm < 60 ? 19 : 11) * (m.eg ??= .86 + Math.random() * .3), u = m.kv ??= [0, 0, 0, 0, 0]; let i = 0;
  for (const [a, d, f, z] of KOP) { const W = w * f, n = Math.ceil(dt * W / .5), h = dt / n; let x = m[a], y = u[i]; for (let j = 0; j < n; j++) { y += (W * W * (m[d] - x) - 2 * z * W * y) * h; x += y * h; } m[a] = x; u[i++] = y; }
}
// ───── lopen: op gang komen en weer stilstaan ─────
// eerst het gewicht op één poot, dan pas de stap; wie scheef staat draait eerst bij. Geeft de snelheid van dit beeld. l: hoe ver nog · e: hoeveel hij nog moet draaien
export function gas(v, dt, snel, l, e) {
  const cm = v.sp.cm, nat = v.plek.soort === 'water', q = eigen(v); if (!(v.t - (v.gsT ?? -9) < .15)) { v.gs = 0; v.gw0 = nat || v.haast || v.onrust ? 0 : (cm < 16 ? .05 : cm < 25 ? .08 : cm < 45 ? .14 : cm < 75 ? .22 : .34) * q; v.gwD = v.gw > 0 ? 1 : -1; } v.gsT = v.t;
  if (v.gw0 > 0) { v.gw0 -= dt; return 0; } const a = nat ? cm < 40 ? 3.2 : 1.7 : (cm < 25 ? 15 : cm < 45 ? 9 : cm < 75 ? 5.5 : 3.4) * (v.haast ? 1.6 : 1), doel = snel * cl(Math.cos(e) * 1.25 - .15, nat ? .15 : .06) * cl(.12 + Math.max(0, l - .15) * (nat ? 1.2 : cm < 25 ? 8 : cm < 60 ? 4 : 2) / Math.max(.3, snel)); v.gs += (doel - v.gs) * (1 - Math.exp(-dt * a)); return v.gs;
}
// de voeten bijzetten: de ene poot tilt op en komt onder het lijf, dan de andere. Zo glijdt er niets over de grond
export function start(m, hip) { if (m.gaat) return; m.gaat = 1; m.bz = null; m.pas = hip ? 0 : Math.random() < .5 ? .3 : .8; }
export function bijzet(m) {
  const f = m.vt, b = m.kit.been, dt = m.dtl ?? .016; if (m.gaat || !m.bz) { m.gaat = 0; m.bz = { t: 0, f: [...f], a: f[2] > f[3] || f[2] === f[3] && Math.abs(f[0]) > Math.abs(f[1]) ? 0 : 1 }; } const z = m.bz, T = cl(.07 + b * m.kit.schaal * .55, .08, .3); z.t += dt; let klaar = 1;
  for (const i of [0, 1]) { const u = cl((z.t - (i === z.a ? 0 : T * .75)) / T), e = u * u * (3 - 2 * u), op = Math.min(1, Math.abs(z.f[i]) / (b * .3 + .001)); f[i] = z.f[i] * (1 - e); f[i + 2] = Math.max(z.f[i + 2] * (1 - e), Math.sin(u * 3.1416) * b * .2 * op); if (u < 1) klaar = 0; } if (klaar) { f[0] = f[1] = f[2] = f[3] = 0; m.bz = null; } return !klaar;
}
