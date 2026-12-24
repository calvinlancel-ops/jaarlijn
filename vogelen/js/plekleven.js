// Wat er leeft op de drie grote plekken: een kotter die binnenloopt met meeuwen erachteraan, meeuwen die wachten op de kade, slechtvalken op de stadstoren en de vlag op het kasteel.
import * as THREE from '../vendor/three.module.min.js';
import * as G from './game.js';
import { grond, STAD } from './world.js';
import { kotter, KADEPLEK, STAD_T, LAND, vlag } from './plekken.js';
import { getij } from './getij.js';
import * as geluid from './audio.js';
import { zeepeil } from './getij.js';
const { P, BY_ID, scene } = G, V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), af = (a, b, c, d) => Math.hypot(a - c, b - d);
const maak = (id, pos, soort, gebied) => { const v = G.nieuweVogel(BY_ID[id], { pos, soort, gebied }); v.eigen = 1; v.vast = 2; return v; };
// ───── de kotter ─────
let boot = null, wachtB = 0; const lijn = p => new THREE.CatmullRomCurve3(p.map(([x, z]) => V(x, 0, z)), false, 'centripetal');
function vaart() { const x = KADEPLEK.x - 2.9; return { in: lijn([[-1440, 482], [-1300, 481], [-1150, 476], [-1050, 462], [-1000, 452], [x - 9, 453], [x - 1, 463], [x, 476]]), uit: lijn([[x, 476], [x - .4, 484], [x - 9, 498], [x - 32, 505], [-1060, 496], [-1150, 486], [-1300, 482], [-1440, 482]]) }; }
function kotterStap(dt) {
  const d = af(P.x, P.z, -1010, 480), dag = G.dag > .25 && G.weer.regen < .85; if (d > 520 || !dag && !boot) { if (boot && d > 560) { boot.g.removeFromParent(); for (const v of boot.vogels) v.klaar = true; boot = null; if (zog) zog.visible = false; } return; }
  if (!boot) { if ((wachtB -= dt) > 0) return; const g = kotter(3); scene.add(g); const w = vaart(); boot = { g, ...w, st: 'in', s: rnd(130, 190), v: 3.4, t: 0, vogels: [], nt: 0, h: 0 }; }
  const b = boot; b.t += dt; const c = b.st === 'uit' ? b.uit : b.in, L = c.getLength(); if (b.st === 'kade') { b.rust -= dt; b.v = 0; if (b.rust < 0) { b.st = 'uit'; b.s = 0; } } else { const rest = b.st === 'in' ? L - b.s : 99, doel = Math.min(b.st === 'in' ? 3.6 : 3, .35 + rest * .09); b.v += (doel - b.v) * Math.min(1, dt * .5); b.s += b.v * dt; if (b.s >= L - .05) { if (b.st === 'in') { b.st = 'kade'; b.rust = rnd(70, 110); b.s = L; } else { b.g.removeFromParent(); boot = null; zog.visible = false; wachtB = rnd(60, 140); return; } } }
  const u = b.st === 'kade' ? 1 : Math.min(1, b.s / L), p = c.getPointAt(u), r = c.getTangentAt(u), h = Math.atan2(-r.z, r.x), dh = Math.atan2(Math.sin(h - b.h), Math.cos(h - b.h)); b.h += dh * Math.min(1, b.t < .1 ? 1 : dt * 1.6); const los = b.st === 'kade' ? .35 : 1; b.g.position.set(p.x, getij.stand * .9 + Math.sin(b.t * 1.1) * .06 * los, p.z); b.g.rotation.set(Math.sin(b.t * .9) * .025 * los + dh * .3, b.h, Math.sin(b.t * .73 + 1) * .014 * los + b.v * .004, 'YXZ');
  const ck = Math.cos(b.h), sk = Math.sin(b.h); if (af(p.x, p.z, P.x, P.z) < 26) G.W.los?.push({ x: p.x, z: p.z, c: ck, s: sk, hx: 7.4, hz: 2.2, y0: -2, y1: 4.5 }); const dp = af(p.x, p.z, P.x, P.z); if (dp < 150 && b.st !== 'kade') geluid.trekker?.((1 - dp / 150) * .8);
  // boeggolf en kielzog
  kielzog(b, p, ck, sk, dt);
  // meeuwen achter de boot: ze cirkelen boven het achterdek en schuiven mee
  b.vogels = b.vogels.filter(v => !v.klaar); const m = G.maand(), n = G.TOUCH ? 6 : 9; if (b.st === 'in' && b.vogels.length < n && (b.nt -= dt) < 0) { b.nt = .4; const i = b.vogels.length, id = m > 3 && m < 10 && i % 3 === 1 ? 'kleine-mantelmeeuw' : i % 4 === 3 ? 'grote-mantelmeeuw' : i % 3 === 2 ? 'kokmeeuw' : 'zilvermeeuw', v = maak(id, V(p.x - ck * rnd(8, 18), rnd(5, 11), p.z + sk * rnd(8, 18)), 'lucht', 'haven'); v.uit0 = [rnd(-17, -4), rnd(-5, 5), rnd(4.5, 10)]; v.mak = .3; b.vogels.push(v); }
  for (const v of b.vogels) { if (b.st === 'in' && v.st !== 'weg') { const [a, z, y] = v.uit0, w = b.t * v.S.v / 13 * Math.sign(z || 1) + a, X = p.x - ck * 13 + Math.cos(w) * 9 + sk * z - v.pos.x, Z = p.z + sk * 13 + Math.sin(w) * 9 + ck * z - v.pos.z, Y = y + Math.sin(b.t * .4 + a) * 1.5 - v.pos.y; (v.trek ??= V(0, 0, 0)).set(X, Math.max(-2.5, Math.min(2.5, Y)), Z); } else if (b.st === 'kade' && !v.geland) { v.geland = 1; v.trek = null; const s = plekVrij(); if (s) { v.plek = { pos: s, soort: 'dak', gebied: 'haven' }; v.vlucht(s.clone(), 'zit'); wacht.push(v); } else v.opvliegen(1); } }
  if (b.st === 'kade') b.vogels = [];
}
let zog = null; function kielzog(b, p, c, s, dt) { if (!zog) { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const x = cv.getContext('2d'); for (let i = 0; i < 700; i++) { const y = Math.random() * 128, w = 5 + y * .2, a = (Math.random() + Math.random() - 1) * w; x.fillStyle = `rgba(255,255,255,${(.5 * (1 - y / 128)).toFixed(2)})`; x.beginPath(); x.arc(32 + a, y, 1 + Math.random() * 1.6, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(cv); zog = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); scene.add(zog); } const l = 4 + b.v * 5.5; zog.visible = b.v > .3; zog.scale.set(l, 1, 5.5); zog.position.set(p.x - c * (6.5 + l / 2), getij.stand + .07, p.z + s * (6.5 + l / 2)); zog.rotation.y = b.h; zog.material.opacity = Math.min(1, b.v / 3) * .8; }
// ───── wachtende meeuwen ─────
let wacht = [], wT = 0; const bezet = p => wacht.some(v => !v.klaar && Math.hypot(v.plek.pos.x - p[0], v.plek.pos.z - p[2]) < .9), plekVrij = () => { const L = KADEPLEK.meeuw.filter(p => !bezet(p) && af(p[0], p[2], P.x, P.z) > 7); if (!L.length) return null; const p = L[Math.random() * L.length | 0]; return V(p[0], p[1] + (p[3] ? zeepeil(p[0], p[2]) : 0), p[2]); };
function meeuwen(dt) {
  const d = af(P.x, P.z, KADEPLEK.x, 480); wacht = wacht.filter(v => !v.klaar); if (d > 230) { for (const v of wacht) v.klaar = true; return; }
  for (const v of wacht) if (v.st === 'zit') { const p = KADEPLEK.meeuw.find(q => q[3] && Math.abs(q[0] - v.pos.x) < .3 && Math.abs(q[2] - v.pos.z) < .3); if (p) v.pos.y = v.plek.pos.y = p[1] + zeepeil(p[0], p[2]); } // wie op een kotter zit, gaat met het tij mee
  if ((wT -= dt) > 0) return; const n = G.TOUCH ? 8 : 12, eerst = !wacht.length; wT = eerst ? .05 : wacht.length < n / 2 ? 1 : rnd(4, 9); if (G.dag < .2) return;
  for (let q = eerst ? 7 : 1; q-- && wacht.length < n;) { const p = plekVrij(); if (!p) return; const m = G.maand(), z = m > 3 && m < 10, i = Math.random(), id = i < .42 ? 'zilvermeeuw' : i < .6 ? z ? 'kleine-mantelmeeuw' : 'stormmeeuw' : i < .84 ? 'kokmeeuw' : i < .92 ? 'grote-mantelmeeuw' : 'spreeuw', v = maak(id, p.clone(), 'dak', 'haven'); v.mak = .45; wacht.push(v); if (!eerst) { const h = rnd(0, 6.28); v.pos.set(p.x + Math.cos(h) * 60, p.y + 14, p.z + Math.sin(h) * 60); v.vlucht(p, 'zit'); } else v.kop = rnd(0, 6.28); }
  const v = wacht[Math.random() * wacht.length | 0]; if (v?.st === 'zit' && Math.random() < .35) { const p = plekVrij(); if (p) { v.plek = { ...v.plek, pos: p }; v.vlucht(p.clone(), 'zit'); } } else if (v?.st === 'zit' && Math.random() < .5) G.roepVan(v);
}
// ───── slechtvalken op de stadstoren ─────
let valken = [], vT = 0; const RAND = [[4.2, -5.8], [-3.2, 5.8]];
function valk(dt) {
  const d = af(P.x, P.z, ...STAD_T); valken = valken.filter(v => !v.klaar); if (d > 300) { if (d > 330) for (const v of valken) v.klaar = true; return; } if ((vT -= dt) > 0) return; const y = grond(...STAD_T) + 36.42; vT = rnd(18, 45);
  while (valken.length < 2) { const i = valken.some(v => v.nr === 0) ? 1 : 0, p = V(STAD_T[0] + RAND[i][0], y, STAD_T[1] + RAND[i][1]), v = maak('slechtvalk', p, 'dak', 'stad'); v.nr = i; v.thuis = p.clone(); v.kop = i ? 2.2 : .7; valken.push(v); return; }
  const v = valken[Math.random() * 2 | 0]; if (v.st !== 'zit' || G.dag < .3) return; const h = rnd(0, 6.28); v.vlucht(V(STAD_T[0] + Math.cos(h) * 60, y + rnd(5, 22), STAD_T[1] + Math.sin(h) * 60), 'lucht'); G.roepVan(v); setTimeout(() => { if (!v.klaar) { v.plek = { ...v.plek, pos: v.thuis.clone() }; v.vlucht(v.thuis.clone(), 'zit'); } }, 14000);
}
// ───── de vlag ─────
let vl = null; function wapper(t) { const d = af(P.x, P.z, LAND.x, LAND.z); if (d > 500) { if (vl) vl.visible = false; return; } if (!vl) { vl = vlag(); scene.add(vl); } vl.visible = true; const p = vl.geometry.attributes.position, a = vl.userData.p0; for (let i = 0; i < p.count; i++) { const x = a[i * 3], u = x / 2.6; p.setXYZ(i, x * (1 - u * .06), a[i * 3 + 1] - u * u * .35 + Math.sin(t * 5 - x * 3.2) * .07 * u, Math.sin(t * 6.1 - x * 3.6 + a[i * 3 + 1]) * .2 * u); } p.needsUpdate = true; vl.geometry.computeVertexNormals(); vl.rotation.y = -.5 + Math.sin(t * .3) * .2; }
let tijd = 0; export function stap(dt) { tijd += dt; kotterStap(dt); meeuwen(dt); if (af(P.x, P.z, STAD.x, STAD.z) < 420) valk(dt); else if (valken.length) { for (const v of valken) v.klaar = true; valken = []; } wapper(tijd); }
export const test = { get boot() { return boot; }, get wacht() { return wacht; }, get valken() { return valken; } };
