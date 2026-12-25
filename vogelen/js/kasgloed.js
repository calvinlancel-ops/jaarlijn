// De oranje gloed van de kassen in de nachtlucht: van ver een vlek boven de horizon, eronder kleurt het hele wolkendek. uKg: richting (x, z), sterkte, hoe dichtbij (1 = ertussen)
import { Vector4 } from '../vendor/three.module.min.js';
export const kasU = { uKg: { value: new Vector4(1, 0, 0, 0) } };
export const kasGlsl = 'uniform vec4 uKg; vec3 kasgloed(vec3 r, vec3 c, float wa){ if (uKg.z < .004) return c; float y = max(r.y, 0.), a = dot(normalize(r.xz + 1e-4), uKg.xy), v = smoothstep(mix(.9, -1.5, uKg.w), 1., a) * exp(-y * mix(8., .8, uKg.w)); return c + vec3(1., .45, .12) * v * uKg.z * (.2 + wa * (.75 + .5 * smoothstep(.0, .5, dot(c, vec3(.33))))); }\n';
