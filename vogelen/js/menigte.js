// Een groep mensen als één tekening: elk model wordt één keer met al zijn bewegingen vastgelegd (zie mens.js), daarna kosten tientallen spelers of schoolkinderen bijna niets.
import * as THREE from '../vendor/three.module.min.js';
import * as G from './game.js';
import { bakken, CLIP, klaar } from './mens.js';
const { P } = G, m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), Yas = new THREE.Vector3(0, 1, 0);
export class Menigte {
  constructor(modellen, vak = 40) { this.M = modellen; this.vak = vak; this.zak = []; this.i = 0; this.werk = null; this.g = new THREE.Group(); G.scene.add(this.g); }
  // een paar stappen per beeld, tot alle modellen klaar zijn
  klaar() { if (this.i >= this.M.length) return true; if (!klaar()) return false; this.werk ??= bakken(...this.M[this.i]); const r = this.werk.next(); if (r.value) { const { geo, mt, dm } = r.value; this.zak[this.i++] = geo.map((g, j) => { for (const a of ['iTop', 'iBro', 'iHr', 'iF']) { const b = new THREE.InstancedBufferAttribute(new Float32Array(this.vak * 3), 3); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(a, b); } const m = new THREE.InstancedMesh(g, mt, this.vak); m.count = 0; m.frustumCulled = false; m.castShadow = !j; m.receiveShadow = true; m.customDepthMaterial = dm; this.g.add(m); return m; }); this.werk = null; } return this.i >= this.M.length; }
  // L: {model, x, y, z, h, s, clip, f, top, bro, hr}
  teken(L) { const T = this.zak.map(() => [0, 0]), cx = -Math.sin(P.yaw), cz = -Math.cos(P.yaw); this.g.visible = true; for (const e of L) { const dx = e.x - P.x, dz = e.z - P.z, o = Math.hypot(dx, dz); e.d = o; if (o > 14 && dx * cx + dz * cz < -4 || o > 260) continue; const [r0, rn] = CLIP[e.clip], f = ((e.f % rn) + rn) % rn, a = Math.floor(f), j = o < (G.TOUCH ? 9 : 24) ? 0 : 1, m = this.zak[e.model][j], k = T[e.model][j]; if (k >= this.vak) continue; T[e.model][j]++; q4.setFromAxisAngle(Yas, e.h); m4.compose(v3.set(e.x, e.y, e.z), q4, s3.setScalar(e.s)); m.setMatrixAt(k, m4); const g = m.geometry.attributes; g.iF.setXYZ(k, r0 + a, r0 + (a + 1) % rn, f - a); g.iTop.setXYZ(k, e.top.r, e.top.g, e.top.b); g.iBro.setXYZ(k, e.bro.r, e.bro.g, e.bro.b); g.iHr.setXYZ(k, e.hr.r, e.hr.g, e.hr.b); }
    this.zak.forEach((q, i) => q.forEach((m, j) => { m.count = T[i][j]; m.visible = m.count > 0; if (!m.count) return; m.instanceMatrix.needsUpdate = true; for (const a of ['iF', 'iTop', 'iBro', 'iHr']) m.geometry.attributes[a].needsUpdate = true; m.material.emissiveIntensity = .12 * G.dag; })); }
  weg() { this.g.visible = false; }
}
