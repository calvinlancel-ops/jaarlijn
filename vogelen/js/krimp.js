// Vormen inpakken: richting en kleur van elk hoekpunt in kleine getallen, en het werkgeheugen vrijgeven zodra de videokaart zijn eigen kopie heeft.
// Zo kost de wereld honderden megabytes minder. Alleen voor vaste, samengevoegde vormen (punt, richting en kleur); de rest blijft zoals het is.
import * as THREE from '../vendor/three.module.min.js';
const klaar = new WeakSet(), LEEG = new Float32Array(0), los = function () { this.array = LEEG; };
const vast = g => { const a = g.attributes, k = Object.keys(a); return k.length === 3 && a.position && a.normal && a.color && !g.index && !g.morphAttributes.position && ['position', 'normal', 'color'].every(n => a[n].isBufferAttribute && !a[n].isInstancedBufferAttribute && a[n].itemSize === 3 && a[n].array instanceof Float32Array && a[n].usage === THREE.StaticDrawUsage && !a[n].version); };
export function krimp(scene, W) {
  const nieuw = new Map(); scene.traverse(o => { const g = o.geometry; if (g && !klaar.has(g)) { klaar.add(g); if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.userData.v && !g.userData.v && vast(g)) nieuw.set(g, o); } }); if (!nieuw.size) return 0;
  const straal = new Set(W?.muren.map(m => m.geometry)); let winst = 0; for (const [g, o] of nieuw) {
    const p = g.attributes.position, n = g.attributes.normal.array, c = g.attributes.color.array, N = p.count; if (N < 300) continue; let goed = true; for (let i = 0; i < c.length; i++) if (!(c[i] >= 0 && c[i] <= 1)) { goed = false; break; }
    // lak spiegelt: daar zou je een grove richting zien
    const fijn = (o.material?.shininess ?? 0) > 50, D = fijn ? new Int16Array(N * 4) : new Int8Array(N * 4), m = fijn ? 32767 : 127; for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) D[i * 4 + k] = Math.round(Math.max(-1, Math.min(1, n[i * 3 + k])) * m); g.setAttribute('normal', new THREE.BufferAttribute(D, 4, true)); winst += N * (fijn ? 4 : 8);
    if (goed) { const K = new Uint16Array(N * 4); for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) K[i * 4 + k] = c[i * 3 + k] * 65535 + .5; g.setAttribute('color', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(K, 4), 3, 0, true)); winst += N * 4; }
    if (N > 7000 && !straal.has(g) && !g.userData.bewaar) { g.boundingSphere ?? g.computeBoundingSphere(); g.boundingBox ?? g.computeBoundingBox(); for (const q of [p, g.attributes.normal, goed ? g.attributes.color.data : g.attributes.color]) q.onUploadCallback = los; winst += N * 12; }
  } return winst;
}
