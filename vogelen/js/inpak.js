// Vormen en platen inpakken om ze van de ene rekenkern naar de andere te sturen, en ze daar weer uitpakken. Functies gaan niet mee.
import * as THREE from '../vendor/three.module.min.js';
const VEC = { Vector2: THREE.Vector2, Vector3: THREE.Vector3, Vector4: THREE.Vector4, Quaternion: THREE.Quaternion, Color: THREE.Color, Matrix4: THREE.Matrix4 };
const teken = c => c.getContext('2d', { willReadFrequently: true }), los = (o, mee) => { let q = null; for (const k of Object.keys(o)) { if (Array.isArray(o) && /^\d+$/.test(k)) continue; const v = inpak(o[k], mee); if (v !== undefined) (q ??= {})[k] = v; } return q; };
/** mee: lijst van stukken geheugen die verhuizen in plaats van kopiëren (null: alles kopiëren; mee.plaat: alleen de platen verhuizen) */
export function inpak(v, mee = null) {
  if (v === null || typeof v !== 'object') return typeof v === 'function' ? undefined : v;
  if (ArrayBuffer.isView(v)) { if (mee && !mee.plaat && !mee.includes(v.buffer) && v.byteLength === v.buffer.byteLength) mee.push(v.buffer); return v; }
  if (Array.isArray(v)) { const l = v.map(q => inpak(q, mee)), p = los(v, mee); return p ? { soort_: 'rij', l, p } : l; }
  if (v.isBufferGeometry) { const a = {}; for (const n in v.attributes) { const q = v.attributes[n]; if (q.isInterleavedBufferAttribute) throw Error('verweven ' + n); a[n] = [inpak(q.array, mee), q.itemSize, q.normalized, q.isInstancedBufferAttribute ? 1 : 0]; } const s = v.boundingSphere, b = v.boundingBox; return { soort_: 'vorm', a, i: v.index ? inpak(v.index.array, mee) : null, u: los(v.userData, mee), n: v.isInstancedBufferGeometry ? v.instanceCount : -1, s: s && [...s.center.toArray(), s.radius], b: b && [b.min.toArray(), b.max.toArray()], g: v.groups.length ? v.groups : null }; }
  if (v.isTexture) { const c = v.image, d = { soort_: 'plaat', k: v.colorSpace, a: v.anisotropy, f: v.flipY, w: [v.wrapS, v.wrapT], m: [v.minFilter, v.magFilter, v.generateMipmaps] }; if (c.data) { d.data = inpak(c.data, mee); d.b = c.width; d.h = c.height; d.t = [v.format, v.type]; } else d.c = inpak(c, mee); return d; }
  if (v.getContext) { const beeld = v.beeld_; if (beeld) v.beeld_ = undefined; const p = los(v, mee); if (beeld) { mee?.push(beeld); return { soort_: 'doek', b: beeld.width, h: beeld.height, beeld, p }; } const d = teken(v).getImageData(0, 0, v.width, v.height).data; mee?.push(d.buffer); return { soort_: 'doek', b: v.width, h: v.height, d, p }; }
  for (const n in VEC) if (v.constructor === VEC[n]) return { soort_: n, e: v.toArray() };
  if (v.constructor !== Object) throw Error('kan niet mee: ' + v.constructor?.name); const o = {}; for (const k in v) { const q = inpak(v[k], mee); if (q !== undefined) o[k] = q; } return o;
}
const terug = (o, p) => { if (p) for (const k in p) o[k] = uitpak(p[k]); return o; };
export function uitpak(v) {
  if (v === null || typeof v !== 'object' || ArrayBuffer.isView(v)) return v; if (Array.isArray(v)) return v.map(uitpak);
  switch (v.soort_) {
    case undefined: { const o = {}; for (const k in v) o[k] = uitpak(v[k]); return o; }
    case 'rij': return terug(v.l.map(uitpak), v.p);
    case 'vorm': { const g = v.n >= 0 ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(); if (v.n >= 0) g.instanceCount = v.n; for (const n in v.a) { const [a, s, z, i] = v.a[n]; g.setAttribute(n, i ? new THREE.InstancedBufferAttribute(a, s, z) : new THREE.BufferAttribute(a, s, z)); } if (v.i) g.setIndex(new THREE.BufferAttribute(v.i, 1)); terug(g.userData, v.u); if (v.s) g.boundingSphere = new THREE.Sphere(new THREE.Vector3(v.s[0], v.s[1], v.s[2]), v.s[3]); if (v.b) g.boundingBox = new THREE.Box3(new THREE.Vector3(...v.b[0]), new THREE.Vector3(...v.b[1])); if (v.g) g.groups = v.g; return g; }
    case 'plaat': { const t = v.data ? new THREE.DataTexture(v.data, v.b, v.h, ...v.t) : new THREE.CanvasTexture(uitpak(v.c)); t.colorSpace = v.k; t.anisotropy = v.a; t.flipY = v.f; [t.wrapS, t.wrapT] = v.w; [t.minFilter, t.magFilter, t.generateMipmaps] = v.m; t.needsUpdate = true; return t; }
    case 'doek': { const c = document.createElement('canvas'); c.width = v.b; c.height = v.h; if (v.beeld) { c.getContext('2d').drawImage(v.beeld, 0, 0); v.beeld.close(); } else teken(c).putImageData(new ImageData(v.d, v.b, v.h), 0, 0); return terug(c, v.p); }
    default: return new VEC[v.soort_]().fromArray(v.e);
  }
}
