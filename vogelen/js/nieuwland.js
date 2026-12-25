// De zes plekken van ronde zeven bij elkaar: wat er gebouwd wordt, wat er beweegt, wie er zit en wat je er kunt doen. verteleven.js haalt alles hier op.
import * as G from './game.js';
import { grond, zone, vloer } from './world.js';
import { zeepeil } from './getij.js';
import { V, af, rnd, kies } from './vertegerei.js';
import { hier6, meerD, PONT, rz } from './gewest.js';
import { bouwDijk, actieDijk, inGroep } from './dijk.js';
import { bouwPont, actiePont, stapPont, gastPont } from './pont.js';
import { stapWind } from './windrichting.js';
import { stapWuif } from './landgerei.js';
export const BOUW6 = [bouwDijk, bouwPont], DOE6 = [actieDijk, actiePont], STAP6 = [() => stapWind(G.S, G.weer.wind), stapWuif, stapPont], GAST6 = [gastPont];
// [soort, kans, waar, hoeveel, van maand, tot maand]
export const LIJST6 = {
  dijk: [['kuifeend', 9, 'raft', 14, 9, 4], ['tafeleend', 7, 'raft', 9, 10, 3], ['topper', 6, 'raft', 8, 11, 3], ['smient', 5, 'raft', 9, 10, 3], ['brilduiker', 4, 'raft', 4, 11, 3], ['nonnetje', 3, 'raft', 3, 12, 3], ['grote-zaagbek', 3, 'raft', 3, 11, 3], ['meerkoet', 7, 'raft', 8], ['fuut', 5, 'raft', 3], ['krakeend', 3, 'raft', 5], ['kuifeend', 3, 'raft', 4, 5, 8], ['middelste-zaagbek', 3, 'zout', 3, 10, 4], ['eider', 4, 'zout', 6], ['zwarte-zee-eend', 1, 'zout', 5, 10, 4], ['roodkeelduiker', 1, 'zout', 1, 10, 4], ['dodaars', 2, 'raft', 1, 9, 3], ['kokmeeuw', 4, 'raft', 5], ['dwergmeeuw', 2, 'luchtzee', 3, 4, 9], ['zwarte-stern', 3, 'luchtzee', 3, 5, 9], ['visdief', 5, 'luchtzee', 2, 4, 9], ['zilvermeeuw', 5, 'steen6', 3], ['aalscholver', 4, 'steen6', 2], ['steenloper', 5, 'steen6', 5, 8, 5], ['paarse-strandloper', 2, 'steen6', 3, 10, 4], ['oeverpieper', 2, 'steen6', 1, 10, 3], ['scholekster', 3, 'steen6', 2], ['graspieper', 4, 'gras6', 2], ['witte-kwikstaart', 3, 'gras6', 1, 3, 10], ['tapuit', 3, 'gras6', 1, 4, 10], ['spreeuw', 4, 'gras6', 9], ['kievit', 2, 'gras6', 4], ['torenvalk', 3, 'bid6', 1], ['zeearend', .6, 'bid6', 1], ['slechtvalk', .8, 'bid6', 1], ['gierzwaluw', 3, 'luchtzee', 6, 5, 7], ['boerenzwaluw', 3, 'luchtzee', 4, 4, 9]],
  pont: [['visdief', 14, 'bidrivier', 3, 4, 9], ['zwarte-stern', 3, 'bidrivier', 2, 5, 9], ['kokmeeuw', 5, 'bidrivier', 3], ['kokmeeuw', 4, 'rivier6', 4], ['fuut', 4, 'rivier6', 2], ['meerkoet', 5, 'rivier6', 4], ['kuifeend', 4, 'rivier6', 6, 9, 4], ['grote-zaagbek', 3, 'rivier6', 3, 11, 3], ['krakeend', 3, 'rivier6', 2], ['aalscholver', 4, 'paal', 1], ['oeverloper', 4, 'oever6', 1, 4, 10], ['witte-kwikstaart', 4, 'oever6', 1], ['scholekster', 3, 'oever6', 2, 2, 9], ['blauwe-reiger', 3, 'oever6', 1], ['grauwe-gans', 4, 'gras7', 6], ['nijlgans', 3, 'gras7', 2], ['kievit', 3, 'gras7', 3], ['boerenzwaluw', 5, 'bidrivier', 5, 4, 9], ['huiszwaluw', 3, 'bidrivier', 4, 5, 9], ['gierzwaluw', 2, 'bidrivier', 5, 5, 7]],
};
// eigen woorden voor 'waar'; undefined = verteleven zoekt zelf
const WOORD = {
  zout: (x, z, h, q, g) => h < q - .7 && meerD(x, z) > 22 && ['water', q + .03, 'zee'], steen6: (x, z, h, q) => meerD(x, z) > 8 && h > q + .05 && h < q + 1.5 && ['grond', h + .1, 'strand'], gras6: (x, z, h, q, g) => g === 'weiland' && h > 1.6 && ['grond', h, 'weiland'], bid6: (x, z, h) => ['lucht', Math.max(h, 0) + rnd(9, 24), 'weiland'],
  rivier6: (x, z, h, q) => h < -.5 && Math.abs(x - PONT.x) > 9 && ['water', q + .03, 'rivier'], bidrivier: (x, z, h) => h < -.4 && ['lucht', rnd(4, 9), 'rivier'], gras7: (x, z, h, q, g) => g === 'rivier' && h > .4 && Math.abs(x - PONT.x) > 12 && ['grond', h, 'rivier'], oever6: (x, z, h) => h > .02 && h < .5 && ['oever', h, 'rivier'],
};
export function vind6(sp, waar, x, z, plek, r) {
  if (waar === 'raft') return inGroep(x, z); const f = WOORD[waar]; if (!f) return undefined;
  for (let i = 0; i < 30; i++) { const R = r + i * 2, X = x + rnd(-R, R), Z = z + rnd(-R, R), h = grond(X, Z), g = zone(X, Z); if (hier6(X, Z) !== plek) continue; const u = f(X, Z, h, zeepeil(X, Z), g); if (!u || u[0] !== 'lucht' && G.W.botst(X, Z, .4, u[1])) continue; return { pos: V(X, u[1], Z), soort: u[0], gebied: u[2] }; } return null; }
