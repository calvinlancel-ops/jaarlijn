// Helm en biestarwegras: geen twee pollen gelijk. De zeewind heeft ze allemaal dezelfde kant op gedrukt, oude pollen zijn half stro, jonge zijn blauwgroen, en wie laag staat is ingestoven.
import * as THREE from '../vendor/three.module.min.js';
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), GROEN = [0, .2, .2, .34, .55, .8, .95, 1, .9, .7, .5, .32, .22]; /* hoe groen het blad is, per maand */
/** scheef door de wind en ongelijk van vorm; a, hei: loting */
export function leun(d, a, hei) { const h = .06 + .3 * (a * 7.3 % 1) ** 1.5, k = (a * 19.7 % 1 - .5) * 1.3; V.set(-.36 * Math.cos(k) - .93 * Math.sin(k), 0, -.93 * Math.cos(k) + .36 * Math.sin(k)).normalize(); d.quaternion.premultiply(Q.setFromAxisAngle(V, h)); const s = d.scale, u = a * 31.1 % 1; s.x *= .8 + .5 * u; s.z *= 1.25 - .45 * u; s.y *= .78 + .42 * (hei * 5.7 % 1); }
/** van blauwgroen naar stro, in vlekken en per pol */
export function kleur(c, a, m, X, Z, noise) { const g = GROEN[m] ?? .7, u = a * 13.3 % 1, st = Math.min(1, Math.max(0, .85 - g * .75 + (u - .5) * .75 + (noise(X / 8 + 3, Z / 8) - .5) * .8)); c.r *= .9 + .52 * st; c.g *= .96 + .12 * st; c.b *= 1.02 - .34 * st; const l = .82 + .3 * (a * 23.9 % 1); c.multiplyScalar(l); }
