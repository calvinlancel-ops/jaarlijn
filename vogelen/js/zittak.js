// Zitten op de tak die er echt is. Elke boom en struik heeft kale twijgen aan de rand van de kroon (boom.js): daar zit de vogel dwars op, met zijn tenen eromheen, ook als de twijg schuin loopt.
// De tak wiegt in de wind en de vogel wiegt met hem mee. Alleen waar geen echte twijg te zien is, in de verte of in het boekje, hoort er een los takje bij: krom, met zijtakjes en spits toelopend.
import * as THREE from '../vendor/three.module.min.js'; import { wind, licht, lod } from './groen.js'; import { voetstand } from './skelet.js'; import { plek as hoog } from './zithouding.js';
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, zw = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, om = h => Math.atan2(Math.sin(h), Math.cos(h));
const hsh = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
/** straal van een twijg op de zitplek, in meter bij een boom van gewone maat: daar passen de tenen omheen */
export const TWIJG = .0082;
/** hoe ver de tenen gekromd staan (straal in vogelmaten) voor een vogel van maat s */
export const greep = s => cl(TWIJG / s, .02, .055);

// ───── een los takje: langs z, 1 = een halve lengte, dikte 1 op de plek van de voeten ─────
let geo = null; export function takje() {
  if (geo) return geo; const pos = [], nor = [], kl = [], ix = [], buis = (P, n, lt) => { const o = pos.length / 3; P.forEach(([x, y, z, r], i) => { for (let j = 0; j <= n; j++) { const h = j / n * 6.28319, c = Math.cos(h), s = Math.sin(h), g = lt * (.82 + .32 * hsh(i * 3 + o, j % n)) * (.8 + .2 * s); pos.push(x + c * r, y + s * r, z); nor.push(c, s, 0); kl.push(g * 1.02, g * .96, g * .86); } }); for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) { const a = o + i * (n + 1) + j, b = a + n + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } };
  buis([[-4.6, -3, -1, 1.2], [-2.4, -1.4, -.7, 1.16], [-.6, -.25, -.38, 1.08], [0, 0, -.14, 1.02], [0, 0, .14, .98], [.6, .4, .36, .9], [2, 1.5, .62, .66], [3, 3.2, .82, .42], [5, 5.4, 1, .1]], 6, 1);
  buis([[-1.5, -.8, -.56, .4], [-5, 1.4, -.44, .3], [-9.5, 5.5, -.26, .08]], 3, .92); buis([[1.2, .9, .48, .4], [5.5, 1.8, .64, .26], [9, 4, .78, .07]], 3, .95);
  geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3)); geo.setIndex(ix); return geo;
}
/** zet het losse takje van een vogel op maat. m: mesh · s: maat van de vogel · x: voet (vogelmaten) */
export function takmaat(m, s, x) { const r = greep(s) * s * .97; m.scale.set(r, r, Math.max(.12, .1 + s * .85)); m.rotation.set(0, 0, 0); m.position.set(x * s, .001 * s - greep(s) * s, 0); m.userData.gx = x * s; }

// ───── een rietstengel die doorbuigt onder het gewicht: van de voet omhoog, onder de vogel door, met de pluim ernaast. In meters ─────
const HR = .0036; let rg = null; export function halm() {
  if (rg) return rg; const pos = [], nor = [], kl = [], ix = [], P = [[-2.35, -.3, .0052], [-1.7, -.29, .0051], [-1.1, -.26, .0048], [-.62, -.2, .0045], [-.3, -.128, .0042], [-.1, -.058, .0039], [-.036, -.03, .0037], [-.01, -.011, .0036], [0, 0, HR], [.01, .034, .0035], [.04, .11, .0032], [.05, .19, .0027], [.035, .28, .0021], [-.015, .37, .001]].map(([y, z, r]) => [.01 * Math.sin(y * 3), y, z, r]);
  P.forEach(([x, y, z, r], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[1] - a[1], b[2] - a[2]), ny = (b[2] - a[2]) / l, nz = -(b[1] - a[1]) / l; for (let j = 0; j <= 6; j++) { const h = j / 6 * 6.28319, c = Math.cos(h), q = Math.sin(h), g = (i % 2 ? .82 : 1) * (.86 + .16 * q); pos.push(x + c * r, y + q * r * ny, z + q * r * nz); nor.push(c, q * ny, q * nz); kl.push(.42 * g, .37 * g, .2 * g); } if (i) for (let j = 0; j < 6; j++) { const o = (i - 1) * 7 + j; ix.push(o, o + 1, o + 7, o + 1, o + 8, o + 7); } });
  // een lint van vier stukjes: blad of aartje, van [x, y, z] een kant op, zakt door
  const lint = (A, h, op, l, w, zak, K) => { const o = pos.length / 3; for (let i = 0; i <= 4; i++) { const t = i / 4, x = A[0] + Math.cos(h) * l * t, y = A[1] + (op * t - zak * t * t) * l, z = A[2] + Math.sin(h) * l * t, b = w * (1 - t * t) * (.55 + .9 * Math.min(1, t * 3)) / 2 + .0004, g = .82 + .3 * t; for (const k of [-1, 1]) { pos.push(x - Math.sin(h) * b * k, y + b * .3 * k, z + Math.cos(h) * b * k); nor.push(0, 1, 0); kl.push(K[0] * g, K[1] * g, K[2] * g); } if (i) { const q = o + i * 2 - 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } };
  [[1, .6], [2, 3.6], [3, 1.9], [3, 5.2], [4, 4.1]].forEach(([i, h], n) => lint(P[i], h, 1.1, .36 - n * .03, .017, 1.25, n % 2 ? [.3, .3, .13] : [.2, .26, .1]));
  for (let i = 0; i < 44; i++) { const t = i / 44, k = 10.25 + t * 2.74, j = k | 0, f = k - j, a = P[j], b = P[j + 1], A = [0, 1, 2].map(e => a[e] + (b[e] - a[e]) * f), z = hsh(i, 3); lint(A, 1.57 + (hsh(i, 8) - .5) * 2.6, .5 - z * .5, (.075 - .035 * t) * (.7 + .6 * z), .0075, .9, [.3 + .1 * z, .245 + .085 * z, .165 + .065 * z]); }
  rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); rg.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3)); rg.setIndex(ix); return rg;
}
export function halmmaat(m, s, x) { m.position.set(x * s, .001 * s - HR, 0); m.userData.gx = x * s; }

// ───── de zitplek aan een echte twijg (groen.js roept dit aan) ─────
export function plek(b, p, uit) { const c = Math.cos(b.h), s = Math.sin(b.h), n = p.n; if (n) uit.tk = { az: Math.atan2(-(n.z * c - n.x * s), n.x * c + n.z * s), sl: n.y / Math.max(.2, Math.hypot(n.x, n.z)) }; return uit; }
// zelfde deining als in de boomshader (groen.js): wat daar staat, staat hier
const W3 = new THREE.Vector3(); function wieg(b, y) { const T = wind.value, k = licht.uWk.value, hy = Math.max(0, (y - b.y) / b.s), h2 = hy * hy, ws = (Math.sin(T * 1.3 + b.x * .13 + b.z * .11) + .5 * Math.sin(T * 2.7 + b.x * .5)) * k.x * .0011 * h2, vl = k.y * zw(.35, .97, .5 + .5 * Math.sin((b.x * .8 + b.z * .6) * .075 - T * .95 + Math.sin((b.x * -.6 + b.z * .8) * .05) * 2.2)) * h2 * .0055, c = Math.cos(b.h), s = Math.sin(b.h); return W3.set((ws * (c + .6 * s) + vl * .8) * b.s, 0, (ws * (.6 * c - s) + vl * .6) * b.s); }

// ───── elke beeldstap, nadat alle vogels hun plek hebben ─────
export function stap(vogels, dt) {
  for (const v of vogels) {
    const m = v.m, los = m.tak, zit = v.st === 'zit'; if (v.afst > 90 || !m.parent) continue; if (zit) { hoog(v); v.zb0 = v.plek.boom; v.tk0 = v.plek.pos?.tk; } const b = v.zb0, tk = v.tk0; if (!zit && !v.af) { if (v.kant_) { v.kant_ = 0; recht(m); } continue; }
    if (b && b.s && b.h !== undefined) { const w = wieg(b, v.pos.y); m.position.x += w.x; m.position.z += w.z; } if (!tk || m.h !== 'tak') { if (v.kant_) { v.kant_ = 0; recht(m); } continue; }
    // dwars op de twijg, een beetje schuin mag; net geland draait hij het laatste stukje bij
    const rest = om(v.kop - tk.az - 1.5708), kant = Math.abs(rest) < 1.5708 ? 1 : -1, e = kant > 0 ? rest : om(rest - 3.14159), ruim = .36, te = Math.abs(e) - ruim; if (te > 0 && zit) { const d = -Math.sign(e) * te * Math.min(1, dt * 11); v.kop += d; m.rotation.y += d; if (v.dr) v.dr = 0; } if (v.kopDoel !== undefined) { const r = om(v.kopDoel - tk.az - 1.5708), q = Math.abs(r) < 1.5708 ? r : om(r - 3.14159); if (Math.abs(q) > ruim) v.kopDoel -= Math.sign(q) * (Math.abs(q) - ruim); }
    const E = om(v.kop - tk.az - 1.5708), sl = cl(tk.sl, -.7, .7) * (Math.abs(E) < 1.5708 ? 1 : -1); if (v.kant_ === undefined || !v.kant_) v.kant_ = .0001; v.kant_ += (Math.atan(sl) - v.kant_) * Math.min(1, dt * 14); { const k = m.kit, mx = k.ar.broek ? .05 : cl(.032 / k.been, .06, .34), a1 = cl(v.kant_, -mx, mx), r = v.kant_ - a1; kantel(m, a1, Math.abs(E) < 1.5708 ? E : om(E - 3.14159)); if (!v.af && !(m.nl > 0) && (Math.abs(r) > .01 || v.trap_)) { v.trap_ = Math.abs(r) > .01; const J = k.pootrig.J, t = Math.tan(r); for (const i of [0, 1]) { voetstand(m.mPoot, i, 0, -J[i].voet[2] * t, 0, 0); m.mPoot.B[3 + i * 3].rotation.x = r; } } }
    if (los) { const p = lod.uMid.value, ver = Math.hypot(b.x - p.x, b.z - p.y) > lod.uNab.value * .94; if (los.visible !== ver) los.visible = ver; if (ver) { const a = om(tk.az + 1.5708 - v.kop); los.rotation.set(0, a, 0); los.rotateX(-Math.atan(tk.sl)); } }
  }
}
// de poten staan dwars op de twijg terwijl het lijf recht blijft: draaien om de voeten, niet om de heup
function kantel(m, a, dr) { const P = m.mPoot, f = m.kit.pootrig.J[0].voet, y = f[1] - .01, x = f[0], c = Math.cos(a), s = Math.sin(a), k = Math.cos(-dr), q = Math.sin(-dr); P.rotation.set(a, -dr, 0, 'YXZ'); /* eerst kantelen, dan bijdraaien */ const px = x, py = y * c, pz = y * s; P.position.set(x - (px * k + pz * q), y - py, -(pz * k - px * q)); }
function recht(m) { m.mPoot.rotation.set(0, 0, 0); m.mPoot.position.set(0, 0, 0); for (const i of [0, 1]) if (m.mPoot.B[3 + i * 3].rotation.x) m.mPoot.B[3 + i * 3].rotation.x = 0; }

// ───── van de stam af en er weer naartoe: een specht of klever zet zich achteruit af, draait opzij en vliegt om de stam heen, niet erdoorheen ─────
const dikte = (v, b) => b.sr * .92 + v.sp.cm * .0035;
/** afzet: v.vs is de boom waar hij aan hing, v.vel wijst al naar zijn doel */
export function vanstam(v) {
  const b = v.vs, dx = v.pos.x - b.x, dz = v.pos.z - b.z, d = Math.hypot(dx, dz) || 1e-3, nx = dx / d, nz = dz / d, l = Math.hypot(v.vel.x, v.vel.z) || 1, z = (-nz * v.vel.x + nx * v.vel.z) / l, k = z < 0 ? -1 : 1, uit = Math.max(0, (nx * v.vel.x + nz * v.vel.z) / l);
  v.vsk = k; v.vel.set((nx * (1.1 + uit) - nz * k * 1.5) * 1.1, .5, (nz * (1.1 + uit) + nx * k * 1.5) * 1.1); v.kop = Math.atan2(nz, -nx) + om(Math.atan2(-v.vel.z, v.vel.x) - Math.atan2(nz, -nx)) * .3; v.pitch = 1.05; v.rol = 0; v.m.rotation.set(0, v.kop, v.pitch);
}
/** tijdens de vlucht: wil is de gewenste snelheid */
export function omstam(v, wil) {
  const naar = v.dan === 'zit' && v.plek.soort === 'stam' ? v.plek.boom : null; if (v.opT > 2) v.vs = null;
  for (const b of [v.vs, naar]) { if (!b || !b.sr) continue; const dx = v.pos.x - b.x, dz = v.pos.z - b.z, d = Math.hypot(dx, dz) || 1e-3, R = dikte(v, b) * (b === naar ? .96 : 1), nx = dx / d, nz = dz / d, sn = Math.hypot(wil.x, wil.z); if (d > R + 3 || sn < .01) continue;
    const lang = -(wil.x * dx + wil.z * dz) / sn, zij = Math.abs(wil.x * dz - wil.z * dx) / sn, weg = v.doel ? Math.hypot(v.doel.x - v.pos.x, v.doel.z - v.pos.z) : 99;
    if (d < R && weg > .12) { v.pos.x += nx * (R - d); v.pos.z += nz * (R - d); const in_ = v.vel.x * nx + v.vel.z * nz; if (in_ < 0) { v.vel.x -= nx * in_; v.vel.z -= nz * in_; } }
    if (lang <= 0 || zij > R * 1.2 || b === naar && weg < lang + .05) continue; const t = -nz * wil.x + nx * wil.z, k = Math.abs(t) > .3 * sn || !v.vsk ? (t < 0 ? -1 : 1) : v.vsk, w = zw(R + 2.6, R + .5, d); v.vsk = k; const x = wil.x / sn * (1 - w) + (-nz * k + nx * .3) * w, z = wil.z / sn * (1 - w) + (nx * k + nz * .3) * w, l = Math.hypot(x, z) || 1; wil.x = x / l * sn; wil.z = z / l * sn; }
}
