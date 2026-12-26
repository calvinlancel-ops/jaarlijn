// Steen van dichtbij: korrels graniet (wit, roze, zwart), ronde plakken korstmos in grijs, geelgroen en oranje, en een barst hier en daar. Alles in de shader, op de plek in de wereld,
// dus het kost geen plaatje en geen driehoeken en elke steen is anders. Verder weg dooft de korrel uit; het korstmos blijft als vlekken staan.
import * as THREE from '../vendor/three.module.min.js';
import { keisteen, rotsMat, bouw } from './modellen.js';
/** drie keien bij elkaar, gedeukt en half in de grond */
export function keien() {
  const vorm = (zaad, fijn, a, b, c) => { const g = keisteen(.42, fijn, zaad), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + .05 * Math.sin(x * 5 + zaad + z * 2) * Math.sin(y * 4.4 + z * 3) + .025 * Math.sin(x * 11 + y * 7) * Math.sin(z * 12 + zaad); p.setXYZ(i, x * n * a, Math.max(-.35, y * n) * b, z * n * c); } g.computeVertexNormals(); return g; };
  return bouw([[vorm(3, 5, .66, .5, .54), '#fff', [0, .16, 0]], [vorm(8, 3, .27, .2, .24), '#fff', [.78, .05, .24]], [vorm(5, 3, .19, .14, .18), '#fff', [-.6, .03, .42]]]); }
let m = null; export const keienMat = () => m ??= rotsMat('#d6cfc4', .75);
