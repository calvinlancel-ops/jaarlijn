// Een dode veldmuis zoals hij uit de klauwen van een uil of kiekendief hangt: bol lijf, spitse snuit, slappe pootjes en een staart. Lengte van snuit tot staartwortel is 1.
import * as THREE from '../vendor/three.module.min.js';
import { bouw, bol, buis } from './modellen.js';
export function muisvorm() {
  const V = '#77603f', B = '#b9a78c', H = '#8f7a5c', R = '#c49a8a', L = [[bol, V, [-.06, .02, 0], [0, 0, .08], [.36, .22, .21]], [bol, B, [-.05, -.06, 0], , [.31, .18, .17]], [bol, V, [.3, -.03, 0], [0, 0, -.35], [.19, .145, .14]], [bol, H, [.43, -.085, 0], [0, 0, -.5], [.09, .06, .06]], [bol, R, [.505, -.125, 0], , [.018, .016, .016]]];
  for (const s of [-1, 1]) L.push([bol, R, [.24, .09, s * .1], [s * .5, 0, .3], [.05, .065, .02]], [bol, '#14100c', [.37, .0, s * .085], , [.02, .022, .018]], buis([.16, -.14, s * .1], [.24, -.3, s * .12], .026, H), buis([.24, -.3, s * .12], [.29, -.35, s * .13], .018, R), buis([-.24, -.12, s * .12], [-.3, -.3, s * .15], .036, V), buis([-.3, -.3, s * .15], [-.2, -.38, s * .15], .02, R));
  const S = [[-.4, .0, 0], [-.55, -.08, .03], [-.66, -.2, .04], [-.72, -.34, .02]]; for (let i = 0; i < 3; i++) L.push(buis(S[i], S[i + 1], .022 - i * .005, H)); const g = bouw(L); g.computeBoundingSphere?.(); return g;
}
