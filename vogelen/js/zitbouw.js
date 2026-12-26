// Hoe een zittende zangvogel, duif of kraai is gebouwd: de dichte vleugel is een slanke wig die recht van de vleugelbocht naar de staart loopt, met de flankveren over de onderrand;
// de buik hangt het laagst bij de poten en loopt dan in een lange, smalle anaalstreek uit onder de staart. Alleen voor soorten met een eigen 'vlk' of 'an' in hun vorm; de rest houdt de oude maat.
import { vlerkmid, vlerkhalf } from './fijnmeeuw.js';
const zw = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const krom = ([p, q, r], a) => { const t = 1 - a; return p * t * (t - a) + q * 4 * a * t + r * a * (a - t); }; // parabool door drie punten: vooraan, midden, achteraan
// [onderrand vooraan, midden, achteraan, bovenrand vooraan, midden, achteraan], in hoogte op het lijf (0 buik … 1 rug)
export const VLAK = { slank: [.5, .485, .6, .8, .985, .93] };
// midden en halve breedte van de dichte vleugel op plek a (0 = vleugelbocht, 1 = punt van de tertials)
export function vlak(ar, a) {
  if (ar.vlk) { const q = ar.vlk, lo = krom(q, a), hi = Math.min(1.02, krom(q.slice(3), a)), b = Math.sqrt(Math.min(1, .16 + a * 7)) * (a > .9 ? 1 - ((a - .9) / .1) ** 2 * .5 : 1); return [(lo + hi) / 2, (hi - lo) / 2 * b]; }
  return [vlerkmid(ar, a), vlerkhalf(ar, a)];
}
export const ruimvlak = (ar, a) => ar.vlk ? vlak(ar, a) : [vlerkmid(ar, a), vlerkhalf(ar, a, 1)]; // zonder de versmalling achteraan
// de stations van een staande vogel: 5 borst · 6 buik · 7 anaalstreek. an: hoe slank de achterkant (0 … 1) · bo: hoe ver de borst naar voren bolt
export function bouw(P, a, r) {
  const an = a.an ?? 0, bo = a.bo ?? 0, [B, U, S] = [P[5], P[6], P[7]];
  if (an) { S[3] *= 1 - .3 * an; S[4] *= 1 - .16 * an; S[2] *= 1 - .1 * an; U[3] *= 1 - .04 * an; }
  if (a.sc) { B[2] *= 1 - .16 * a.sc; U[2] *= 1 - .04 * a.sc; } // sc: platte schouders, zodat de nek zonder bult in de rug overgaat
  if (bo) { const dx = B[0] - U[0], dy = B[1] - U[1], l = Math.hypot(dx, dy) || 1; B[0] += (dx * .5 + dy * .5) / l * r * bo; B[1] += (dy * .5 - dx * .5) / l * r * bo; B[3] *= 1 + .06 * bo; } // naar voren en omlaag
  return P;
}
// per lichaamsbouw: welke soorten, hoe ver de staart omhoog komt uit de lijn van het lijf, en hoe lang de onderstaartdekveren zijn
export const ARCHGROEP = {
  vink: ['rietgors kneu vink goudvink appelvink kruisbek huismus ringmus putter groenling geelgors keep sijs barmsijs frater europese-kanarie roodmus grote-kruisbek witbandkruisbek dwerggors bosgors ortolaan cirlgors zwartkopgors witkopgors siberische-maskergors geelbrauwgors witkeelgors zanggors grijze-junco', .28, 1.5],
  pieper: ['graspieper boompieper oeverpieper waterpieper grote-pieper duinpieper mongoolse-pieper roodkeelpieper siberische-boompieper', .16, 1.1],
  kwik: ['witte-kwikstaart gele-kwikstaart grote-gele-kwikstaart', .14, .9],
  leeuw: ['veldleeuwerik boomleeuwerik grauwe-gors sneeuwgors ijsgors strandleeuwerik kuifleeuwerik kortteenleeuwerik kalanderleeuwerik', .18, 1.2],
  klauw: ['klapekster grauwe-klauwier roodkopklauwier kleine-klapekster bruine-klauwier turkestaanse-klauwier daurische-klauwier', .2, 1.05],
  zwaluw: ['boerenzwaluw huiszwaluw oeverzwaluw roodstuitzwaluw rotszwaluw', .06, 1.1],
  gierzw: ['gierzwaluw alpengierzwaluw vale-gierzwaluw', .05, 1],
  specht: ['grote-bonte-specht groene-specht zwarte-specht middelste-bonte-specht kleine-bonte-specht', -.2, .9],
  draaihals: ['draaihals', .1, 1.05],
  kraai: ['gaai kauw zwarte-kraai roek raaf bonte-kraai notenkraker', .08, 1],
  ekster: ['ekster', .1, .8],
  duif: ['houtduif turkse-tortel holenduif rotsduif zomertortel oosterse-tortel', .1, 1.05],
  koekoek: ['koekoek halsbandparkiet kuifkoekoek', .08, 1.1],
  hop: ['hop', .12, 1],
  bijeneter: ['bijeneter groene-bijeneter', .06, 1],
  ijsvogel: ['ijsvogel', .1, 1],
  scharrelaar: ['scharrelaar', .1, 1],
  nachtz: ['nachtzwaluw', .04, 1],
};
