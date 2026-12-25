// Losse bouwdelen als korte regels: [vorm, kleur, plek, draai, maat]. Hangt van niets anders af dan modellen.js, zodat ook de wereld zelf ze kan gebruiken.
import * as THREE from '../vendor/three.module.min.js';
import { buis } from './modellen.js';
export { THREE, buis };
export const D90 = Math.PI / 2, T2 = Math.PI * 2, box = new THREE.BoxGeometry(1, 1, 1), cil = new THREE.CylinderGeometry(1, 1, 1, 14), cil8 = new THREE.CylinderGeometry(1, 1, 1, 8), bol = new THREE.SphereGeometry(1, 12, 9);
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
export const D = (k, x, y, z, a, b, c, r) => [box, k, [x, y, z], r, [a, b, c]], C = (k, x, y, z, r, h, rot) => [cil, k, [x, y, z], rot, [r, h, r]], C8 = (k, x, y, z, r, h, rot) => [cil8, k, [x, y, z], rot, [r, h, r]], B = (k, x, y, z, a, b = a, c = a, r) => [bol, k, [x, y, z], r, [a, b, c]], rij = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat(1), toon = (h, f) => '#' + new THREE.Color(h).multiplyScalar(f).getHexString();
