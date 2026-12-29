// Pas bouwen als je in de buurt komt: fijn werk (en alles wat veel tijd kost) staat in een rij te wachten en komt er in kleine stukjes bij, het dichtstbijzijnde eerst. Zo hoeft het laden er niet op te wachten en hapert er onderweg niets.
import * as THREE from '../vendor/three.module.min.js';
import { maakKlaar, ruimte, onderweg, rustigAan } from './poort.js'; import { LICHT } from './stand.js';
const RIJ = []; let vorigX = 0, vorigZ = 0, nr = 0, bezig = null;
// maak() bouwt en geeft eventueel een generator terug: die loopt dan stap voor stap door
export const later = (x, z, r, maak, eerst = 0) => { const t = { x, z, r, maak, eerst }; RIJ.push(t); return t; };
const doe = t => { const i = RIJ.indexOf(t); if (i >= 0) RIJ.splice(i, 1); const g = t.maak(); if (g?.next) bezig = g; };
export const nogTeDoen = () => RIJ.length + (bezig ? 1 : 0);
// meteen alles binnen bereik: bij een sprong (reizen, laden) staat het er dan al als het beeld opengaat
export function nu(x, z, k = .6, ms = 400) { const t0 = performance.now(); if (bezig) { while (!bezig.next().done); bezig = null; } for (const t of [...RIJ].map(t => [Math.hypot(t.x - x, t.z - z) / t.r - t.eerst, t]).filter(q => q[0] < k).sort((a, b) => a[0] - b[0])) { doe(t[1]); while (bezig && !bezig.next().done); bezig = null; if (performance.now() - t0 > ms) return; } }
export function stapLui(P, ms = 3) { if (kleed) { if (tik++ % 3 === 0) kleed(); } /* eerst het winterkleed: wat daarna komt heeft het dan al */ else if (klaarmaken && tik++ > 90 && tik % 4 === 0) klaarmaken(); const d = Math.hypot(P.x - vorigX, P.z - vorigZ); vorigX = P.x; vorigZ = P.z; if (d > 60) { nu(P.x, P.z); return; } const t0 = performance.now(); if (bezig) { while (performance.now() - t0 < ms) if (bezig.next().done) { bezig = null; break; } return; } if (nr++ % 6 || !RIJ.length) return; let b = null, bd = 1; for (const t of RIJ) { const q = Math.hypot(t.x - P.x, t.z - P.z) / t.r - t.eerst; if (q < bd) { bd = q; b = t; } } if (b) doe(b); }
// ───── shaders: eerst alleen wat je bij het begin ziet, de rest daarna één voor één op de achtergrond ─────
let rest = [], klaarmaken = null, tik = 0; const pak = (ren, scene, cam, L) => ren.compile({ traverse: f => L.forEach(f), traverseVisible() { } }, cam, scene);
// glas, plakkers en vlaggen (doorzichtig, van twee kanten te zien): één keer tekenen is genoeg. Anders tekent three ze twee keer en stelt hij de shader elk beeld opnieuw in
export const enkel = o => { for (const m of [o.material].flat()) if (m?.transparent && m.side === 2 && !o.isSkinnedMesh) m.forceSinglePass = true; };
// Eerst wat je bij het begin ziet, een paar tegelijk, met hoe ver het is. Wat verderop of achter je staat komt daarna tussen de beelden door
export async function eersteBeeld(ren, scene, cam, rt, zeg) {
  const nu_ = [], M = new Set(), soort = o => (o.isInstancedMesh ? o.instanceColor ? 'k' : 'i' : '') + (o.isSkinnedMesh ? 's' : '') + (o.geometry?.morphAttributes?.position ? 'm' : ''), /* hetzelfde materiaal op een los ding en op een rij kopieën vraagt twee programma's */ nieuw = o => { let n = 0; const t = soort(o); for (const m of [o.material].flat()) if (m && !M.has(m.uuid + t)) { M.add(m.uuid + t); n++; } return n; }, bol = new THREE.Sphere(), blik = new THREE.Frustum(); cam.updateMatrixWorld(); scene.updateMatrixWorld(); blik.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const inBeeld = o => { if (o.isSprite || !o.geometry || o.frustumCulled === false) return true; try { if (o.isInstancedMesh) { o.boundingSphere ?? o.computeBoundingSphere(); bol.copy(o.boundingSphere); } else { o.geometry.boundingSphere ?? o.geometry.computeBoundingSphere(); bol.copy(o.geometry.boundingSphere); } bol.applyMatrix4(o.matrixWorld); return blik.intersectsSphere(bol); } catch { return true; } };
  scene.traverse(o => { if (o.material) enkel(o); }); scene.traverseVisible(o => { if (o.material && inBeeld(o) && nieuw(o)) nu_.push(o); }); const doe = L => { const oud = ren.getRenderTarget(); ren.setRenderTarget(rt); pak(ren, scene, cam, L); ren.setRenderTarget(oud); }; doeMee = doe;
  scene.traverse(o => { if (o.material && nieuw(o)) rest.push(o); }); rest.push(...(await maakKlaar(nu_, doe, zeg)).reverse());
  rustigAan(); klaarmaken = () => { if (LICHT ? onderweg() : ruimte() < 2) return; const o = rest.pop(); if (!o) { klaarmaken = null; return; } if (o.parent) doe([o]); }; }

// ───── het winterkleed: komt er sneeuw of rijp aan, dan maken we van elk programma eerst rustig de versie met sneeuw. Pas als ze er allemaal zijn, gaan ze in één keer aan ─────
let doeMee = null, kleedRij = null, kleed = null;
export function winterkleed(scene, winter, koud) {
  if (!koud || kleed || scene.fog === winter) return; if (!doeMee) { scene.fog = winter; return; } /* nog niets gemaakt: meteen goed beginnen */
  const M = new Set(); kleedRij = []; scene.traverse(o => { let n = 0; for (const m of [o.material].flat()) if (m?.fog) { const k = m.uuid + (o.isInstancedMesh ? o.instanceColor ? 'k' : 'i' : '') + (o.isSkinnedMesh ? 's' : '') + (o.geometry?.morphAttributes?.position ? 'm' : ''); if (!M.has(k)) { M.add(k); n++; } } if (n) kleedRij.push(o); });
  kleed = () => { if (onderweg() > (LICHT ? 0 : 1)) return; const t0 = performance.now(); let o; while (o = kleedRij.pop()) { if (!o.parent) continue; const f = scene.fog; scene.fog = winter; try { doeMee([o]); } finally { scene.fog = f; } if (onderweg() || performance.now() - t0 > 3) return; } scene.fog = winter; kleed = null; kleedRij = null; }; }
