// Spiegelbeeld in stil water: de wereld nog eens klein getekend, vanaf onder de waterspiegel. Alleen als er stil water in beeld is.
import * as THREE from '../vendor/three.module.min.js';
import { waterU } from './water.js';
import { licht } from './groen.js';
import { weer } from './weer.js';
import { peil, grond, vloer, zone } from './world.js';
import { deel } from './getij.js';
const V = () => new THREE.Vector3(), sc = new THREE.PerspectiveCamera(), vlak = new THREE.Plane(), v4 = new THREE.Vector4(), q4 = new THREE.Vector4(), kijk = V(), doel = V(), op = V();
let straat = 0, rt = null, nr = 0, T = 9, hoog = null, sterk = 0; export const stand = { aan: false, y: 0 };
function zoek(cam) { // dichtstbijzijnde stille water in beeld
  cam.getWorldDirection(kijk); const a = Math.atan2(kijk.x, kijk.z), h = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect), p = cam.position; for (const r of [2, 4, 7, 11, 16, 23, 32, 45, 62, 85, 115]) for (const k of [0, -.35, .35, -.8, .8]) { const x = p.x + Math.sin(a + k * h) * r, z = p.z + Math.cos(a + k * h) * r; if (deel(x, z) > .25) continue; const y = peil(x, z); if (y - grond(x, z) > .08 && p.y > y + .15) return y; } return null;
}
export function spiegel(ren, scene, cam, W, { aan, schaal = .4, vol = false, weg = [], kijkgat }) {
  const nu = performance.now(); if (nu - T > 350 || nu < T) { T = nu; hoog = aan ? zoek(cam) : null; straat = 0; if (hoog === null && aan && Math.max(weer.nat, weer.plas) > .12 && ['stad', 'dorp', 'haven'].includes(zone(cam.position.x, cam.position.z))) { const y = vloer(cam.position.x, cam.position.z) + .06; if (cam.position.y - y < 3.5) { hoog = y; straat = 1; } } } if (!aan) hoog = null; licht.uStr.value += ((straat && hoog !== null ? 1 : 0) - licht.uStr.value) * .12; licht.uStrY.value = hoog ?? 0; sterk += ((hoog === null || straat ? 0 : 1) - sterk) * .12; waterU.uSp.value = sterk < .02 ? 0 : sterk; stand.aan = hoog !== null; if (hoog === null || !vol && nr++ % 2 && rt) return;
  stand.y = waterU.uSpY.value = hoog; const m = ren.getDrawingBufferSize(new THREE.Vector2()), w = Math.max(64, Math.round(m.x * schaal)), h = Math.max(64, Math.round(m.y * schaal));
  if (!rt) { rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); waterU.tSp.value = rt.texture; } else if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
  const p = cam.position; cam.getWorldDirection(kijk); op.set(0, 1, 0).applyQuaternion(cam.quaternion); sc.position.set(p.x, 2 * hoog - p.y, p.z); sc.up.set(op.x, -op.y, op.z); doel.set(p.x + kijk.x, sc.position.y - kijk.y, p.z + kijk.z); sc.lookAt(doel); sc.near = cam.near; sc.far = cam.far; sc.updateMatrixWorld(); sc.projectionMatrix.copy(cam.projectionMatrix);
  waterU.uSpM.value.multiplyMatrices(sc.projectionMatrix, sc.matrixWorldInverse); // gespiegelde kijkrichting: hiermee vindt het water zijn plek in het beeld terug
  vlak.setFromNormalAndCoplanarPoint(op.set(0, 1, 0), doel.set(p.x, hoog - .03, p.z)).applyMatrix4(sc.matrixWorldInverse); v4.set(vlak.normal.x, vlak.normal.y, vlak.normal.z, vlak.constant); const e = sc.projectionMatrix.elements; q4.set((Math.sign(v4.x) + e[8]) / e[0], (Math.sign(v4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); v4.multiplyScalar(2 / v4.dot(q4)); e[2] = v4.x; e[6] = v4.y; e[10] = v4.z + 1; e[14] = v4.w; sc.projectionMatrixInverse.copy(sc.projectionMatrix).invert(); // alles onder water valt weg
  const uit = []; for (const o of [cam, W.waterMesh, W.golfM, ...W.stilWater, ...W.schuim, ...weg]) if (o?.visible) { o.visible = false; uit.push(o); } for (const r of W.ringen) for (const k in r.nm) if (r.nm[k].visible) { r.nm[k].visible = false; uit.push(r.nm[k]); } for (const [o, x, z] of W.afstand) if (o.visible && Math.hypot(x - p.x, z - p.z) > 520) { o.visible = false; uit.push(o); }
  const g = kijkgat.uGat.value.w, l = kijkgat.uLaag.value.w; kijkgat.uGat.value.w = kijkgat.uLaag.value.w = 0; const tex = waterU.tSp.value; waterU.tSp.value = null; const str = licht.uStr.value; licht.uStr.value = 0; ren.setRenderTarget(rt); ren.clear(); ren.render(scene, sc); ren.setRenderTarget(null); waterU.tSp.value = tex; licht.uStr.value = str; kijkgat.uGat.value.w = g; kijkgat.uLaag.value.w = l; for (const o of uit) o.visible = true;
}
