// Hoekpunten zoals Windows ze graag heeft. Daar gaat WebGL via Direct3D, en dat kent twee dingen niet die elders gewoon mogen:
// · een heel getal dat in de tekening een kommagetal wordt (welk bot, welke kleurlaag): dan maakt de browser er midden in het spel een tweede tekenprogramma bij, en staat alles seconden stil bij elke nieuwe vogel en mens;
// · drie kleine getallen op een rij (richting, kleur): dan rekent de processor de hele vorm eerst om en bewaart er een extra kopie van.
// Het eerste wordt hier meteen een kommagetal, van het tweede geven we het vierde getal mee dat er toch al stond.
import * as THREE from '../vendor/three.module.min.js';
import { VOL } from './stand.js';
const P = THREE.BufferGeometry.prototype, zet = P.setAttribute, HEEL = new Set([Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array]);
if (VOL) P.setAttribute = function (naam, a) { if (a?.isBufferAttribute && !a.normalized && !a.isFloat16BufferAttribute && !a.version && HEEL.has(a.array?.constructor)) { const oud = a.array; a.array = new Float32Array(oud); globalThis.hoekproef?.push([naam, a, oud, new Error().stack.split('\n').slice(2, 5).join(' ').replace(/http\S*\/js\//g, '')]); } return zet.call(this, naam, a); };
const MAAT = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5131: 2 };
export function hoekpunten(ren) { const gl = ren.getContext(), echt = gl.vertexAttribPointer; gl.vertexAttribPointer = function (i, n, soort, norm, stap, van) { return echt.call(this, i, n === 3 && stap === MAAT[soort] * 4 && van % stap === 0 ? 4 : n, soort, norm, stap, van); }; }
