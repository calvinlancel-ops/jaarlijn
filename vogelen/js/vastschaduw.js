// De schaduw van wat stil staat (huizen, bomen, hekken) wordt één keer getekend en bewaard. Alleen wie beweegt komt er steeds opnieuw overheen.
// Eerst ging elke paar beelden de hele schaduwkaart opnieuw door de videokaart: dat beeld duurde dan steeds langer dan de andere, en dat voel je bij het lopen.
// Schuift de zon of loop je een eind verder, dan bouwt een tweede kaart zich in een paar beelden op, een stukje per beeld, en is die af dan wisselen ze.
import * as THREE from '../vendor/three.module.min.js';
import { LICHT } from './stand.js'; import { schaduwKaart } from './licht.js'; import { stilStaat, onderweg } from './poort.js';
const HALF = 55, STAP = 74, STUK = 34, vA = new THREE.Vector3(), vB = new THREE.Vector3(), vM = new THREE.Vector3(), bol = new THREE.Sphere(), OP = new THREE.Vector3(0, 1, 0);
let echt_ = null, ren = null, zon = null, wereld = null, kist = null, B = null, nu = -1, bouw = null, beurt = 0, vuil = 0, uit = !LICHT; const wens = { x: 0, y: 0, z: 0, r: new THREE.Vector3(0, 1, 0) };
export const telling = { vast: 0, los: 0, rond: 0 };
// Wie een eind verderop loopt krijgt een schaduw uit dertien rolletjes langs zijn botten: romp, hoofd, armen en benen lopen gewoon mee. Voor de hele straat is dat één tekenopdracht, in plaats van twee of drie zware per mens
const LID = [['heup', 'nek', .15], ['ba_l', 'ba_r', .075], ['nek', 'hoofd', .1, 2.1]]; for (const k of 'lr') LID.push([`bb_${k}`, `ob_${k}`, .088], [`ob_${k}`, `vo_${k}`, .062], [`vo_${k}`, `te_${k}`, .045], [`ba_${k}`, `oa_${k}`, .055], [`oa_${k}`, `ha_${k}`, .042, 1.25]);
const POP = 60; let pop = null, VER = 15; const isMens = c => c.isFiguur && c.m?.I?.heup !== undefined && c.vel && c.bot;
function rol(c, n) { const A = pop.instanceMatrix.array, I = c.m.I, sc = c.scale.y; let o = n * 16; for (const [a, b, r, l = 1] of LID) { const e = c.bot[I[a]].matrixWorld.elements, f = c.bot[I[b]].matrixWorld.elements, x = (f[12] - e[12]) * l, y = (f[13] - e[13]) * l, z = (f[14] - e[14]) * l, d = Math.hypot(x, y, z) || .01, q = r * sc; let ux = -z, uy = 0, uz = x, h = Math.hypot(ux, uz); if (h < 1e-4) { ux = 1; uz = 0; h = 1; } ux /= h; uz /= h; const Y = x / d, Yy = y / d, Yz = z / d, wx = uy * Yz - uz * Yy, wy = uz * Y - ux * Yz, wz = ux * Yy - uy * Y, L = 1 + q * .9 / d; /* iets langer: dan sluiten de stukken op elkaar aan */
  A[o] = ux * q; A[o + 1] = uy * q; A[o + 2] = uz * q; A[o + 4] = x * L; A[o + 5] = y * L; A[o + 6] = z * L; A[o + 8] = wx * q; A[o + 9] = wy * q; A[o + 10] = wz * q; A[o + 12] = e[12] + x * .5; A[o + 13] = e[13] + y * .5; A[o + 14] = e[14] + z * .5; A[o + 15] = 1; o += 16; } return n + LID.length; }
/** geen eigen kaart per licht nodig: twee bewaarde kaarten, en de gewone waar de wereld naar kijkt */
export function start(r, scene, z, W) {
  if (uit) return; ren = r; zon = z; wereld = scene; kist = W; B = [0, 1].map(() => { const l = new THREE.DirectionalLight(), s = l.shadow, c = s.camera, k = z.shadow.camera; s.mapSize.copy(z.shadow.mapSize); s.bias = z.shadow.bias; s.normalBias = z.shadow.normalBias; for (const n of ['near', 'far', 'left', 'right', 'top', 'bottom']) c[n] = k[n]; schaduwKaart(r, l); return { l, S: new Set(), r: new THREE.Vector3(), t: 0 }; });
  pop = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 7, 1), new THREE.MeshBasicMaterial(), POP * LID.length); pop.castShadow = true; pop.frustumCulled = false; pop.matrixAutoUpdate = false;
  const SM = r.shadowMap, echt = echt_ = SM.render, wis = r.clear; let stand = 0; const bak = new THREE.Group(), gl = r.getContext();
  // de schaduwkaart wist zichzelf voor hij begint. Hier komt op dat moment de bewaarde kaart ervoor in de plaats
  r.clear = function (...a) { if (stand < 2) return wis.apply(this, a); if (stand === 3) { const p = r.properties.get(B[nu].l.shadow.map).__webglFramebuffer, n = z.shadow.mapSize.x; if (!p) return wis.apply(this, a); r.state.bindFramebuffer(gl.READ_FRAMEBUFFER, p); gl.blitFramebuffer(0, 0, n, n, 0, 0, n, n, gl.DEPTH_BUFFER_BIT, gl.NEAREST); r.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null); } };
  const pas = (st, l, L, cam) => { stand = st; bak.children = L; SM.needsUpdate = true; try { echt.call(SM, [l], bak, cam); } finally { stand = 0; bak.children = []; r.state.buffers.color.setMask(true); } };
  SM.render = function (lichten, sc, cam) {
    if (!SM.enabled || sc !== wereld || !lichten.includes(zon)) return echt.call(SM, lichten, sc, cam); const heel = beurt === 2, vers = SM.needsUpdate, eigen = beurt; beurt = 0; if (!eigen && !vers) return;
    let wissel = false; if (eigen && (bouw || moet(heel))) { bouw ??= begin(); do { const L = bouw.L.splice(0, heel ? 1e9 : STUK); pas(bouw.n++ ? 2 : 1, bouw.b.l, L, cam); } while (heel && bouw.L.length); if (!bouw.L.length) { nu = B.indexOf(bouw.b); bouw = null; wissel = true; telling.rond++; zet(zon, B[nu].l.position, B[nu].l.target.position); if (onderweg()) vuil = 1; } }
    if (nu < 0) { echt.call(SM, lichten, sc, cam); return; } if (!vers && !wissel) return; const S = B[nu].S, L = [], ce = cam.matrixWorld.elements, ver = VER * 64 / Math.min(64, cam.fov ?? 64); let np = 0; for (const c of wereld.children) if (c !== kist && c.visible) { if (np < POP && isMens(c) && c.vel.visible && c.wrap.visible) { const e = c.matrixWorld.elements, d = Math.hypot(e[12] - ce[12], e[14] - ce[14]); if (d > ver) { if (d < 95) np = rol(c, np * LID.length) / LID.length; continue; } } L.push(c); }
    if (np) { pop.count = np * LID.length; pop.instanceMatrix.needsUpdate = true; L.push(pop); } telling.pop = np; for (const c of kist.children) if (c.visible) { if (!S.has(c)) L.push(c); else if (!stilStaat(c)) vuil = 1; } telling.los = L.length; pas(3, zon, L, cam); SM.needsUpdate = false;
    if (lichten.length > 1) { SM.needsUpdate = true; echt.call(SM, lichten.filter(l => l !== zon), sc, cam); } };
}
const zet = (l, p, t) => { l.position.copy(p); l.target.position.copy(t); l.updateMatrixWorld(true); l.target.updateMatrixWorld(true); };
/** waar de schaduw hoort: het punt waar je kijkt en de stand van de zon. Zonder bewaarde kaart gaat de zon er meteen heen */
export function wil(l, x, y, z, r) { if (uit || !B) { l.target.position.set(Math.round(x / 2) * 2, y, Math.round(z / 2) * 2); l.position.copy(l.target.position).addScaledVector(r, 130); l.target.updateMatrixWorld(); return; } wens.x = x; wens.y = y; wens.z = z; wens.r.copy(r); }
/** elk beeld, vlak voor het tekenen. heel: alles in één keer goed, voor een foto of na een sprong */
export const klaar = heel => { beurt = heel ? 2 : 1; };
const as = r => { vA.crossVectors(OP, r); if (vA.lengthSq() < 1e-6) vA.set(1, 0, 0); vA.normalize(); vB.crossVectors(r, vA).normalize(); };
function moet(heel) {
  if (nu < 0 || heel) return true; const b = B[nu], q = b.l.target.position, oud = performance.now() - b.t; if (oud > 3000) return true; const ver = Math.hypot(wens.x - q.x, wens.z - q.z) > 25; if (oud < 250 && !ver) return false; if (ver || b.r.distanceToSquared(wens.r) > 9e-6) return true; if (vuil && oud > 500) return true;
  as(wens.r); vM.set(wens.x - q.x, wens.y - q.y, wens.z - q.z); const m = HALF * 2 / zon.shadow.mapSize.x * STAP; return Math.abs(vM.dot(vA)) > m * .7 || Math.abs(vM.dot(vB)) > m * .7; }
// Een nieuwe kaart. Het vak schuift in hele beeldpunten op ten opzichte van het vorige: dan blijven alle schaduwranden precies liggen waar ze lagen
function begin() {
  const b = B[nu === 0 ? 1 : 0], v = B[nu], p = HALF * 2 / zon.shadow.mapSize.x * STAP, t = new THREE.Vector3(wens.x, wens.y, wens.z); vuil = 0; as(wens.r);
  if (v) { const q = v.l.target.position; vM.copy(t).sub(q); if (vM.lengthSq() < 250000) { const a = vM.dot(vA), c = vM.dot(vB); t.addScaledVector(vA, Math.round(a / p) * p - a).addScaledVector(vB, Math.round(c / p) * p - c); } }
  zet(b.l, vM.copy(t).addScaledVector(wens.r, 130), t); b.r.copy(wens.r); b.t = performance.now(); b.S.clear(); const L = [], s = b.l.shadow; s.updateMatrices(b.l); const kegel = s.getFrustum();
  for (const c of kist.children) { if (!c.visible) continue; if (c.isInstancedMesh) { /* koeien, auto's en vlaggen op een rij: hun plek ligt stil, wat erin zit niet */ const n = c.instanceMatrix.version, d = n - (c.vsV ?? n); c.vsV = n; c.vsL = d > 3; } if (c.vsL || !stilStaat(c)) continue; b.S.add(c); if (c.isMesh && !c.children.length) { if (!c.castShadow) continue; if (c.frustumCulled && !c.isInstancedMesh && !c.isSkinnedMesh) { const g = c.geometry; g.boundingSphere ?? g.computeBoundingSphere(); bol.copy(g.boundingSphere).applyMatrix4(c.matrixWorld); if (!kegel.intersectsSphere(bol)) continue; } } else if (!c.children.length) continue; L.push(c); }
  telling.vast = L.length; return { b, L, n: 0 }; }
export const test = { get B() { return B; }, get nu() { return nu; }, get echt() { return echt_; }, get bouw() { return bouw; }, zetVer(v) { VER = v; } };
