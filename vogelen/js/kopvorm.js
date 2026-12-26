// Hoe groot en hoe gevormd is de kop van een kleine vogel? Nagemeten aan de vogel in de hand: kop met snavel, en de hoogte van kruin tot kin.
// k = kopmaat (hoogte en breedte) · l = koplengte · kr = hoe hoog de kruin boven het oog uitkomt · vh = voorhoofd (klein = vlak en schuin, groot = steil) · ah = achterhoofd
// rl en kl = hoe strak nek en keel de kop met mantel en borst verbinden (1 = in één lijn)
const GROEP = {
  mees: { k: .87, l: .84, kr: .98, vh: .76, rl: .95 }, staartmees: { k: .92, l: .84, rl: 1 }, zanger: { k: .92, l: .92, kr: .9, vh: .64, ah: .94, rl: .92 }, roodb: { k: .84, l: .86, kr: .95, vh: .7, rl: 1 }, lijster: { k: .92, l: .94, kr: .92, vh: .66, ah: .96, rl: .84 },
  vink: { k: .85, l: .84, kr: .96, vh: .74, rl: .94 }, pieper: { k: .9, l: .9, kr: .9, vh: .64, ah: .96, rl: .92 }, kwik: { k: .9, l: .9, kr: .92, vh: .68, rl: .9 }, leeuw: { k: .9, l: .88, kr: .94, vh: .7, rl: .95 }, winterk: { k: .84, l: .9, kr: .92, vh: .66, rl: 1 },
  stelt: { k: .84, l: .94, kr: .92, vh: .62, rl: .7 }, ruiter: { k: .86, l: .92, kr: .92, vh: .64, rl: .74 }, wulp: { k: .9, l: .92, kr: .92, vh: .62, rl: .7 }, kievit: { k: .92, l: .92, kr: .92, vh: .68 }, strand: { k: .88, l: .92, kr: .92, vh: .66, rl: .84 }, snip: { k: .92, l: .94, kr: .94, vh: .68 }, vorkst: { k: .84, l: .9, kr: .86, vh: .62, rl: .72 }, plevier: { k: .9, l: .9, kr: .95, vh: .74 }, kluut: { k: .92, l: .92, kr: .94, vh: .64 },
  klauw: { k: .88, l: .86, kr: .95, vh: .74, rl: .94 }, tapuit: { k: .9, l: .88, kr: .95, vh: .7, rl: .94 }, spreeuw: { k: .97, l: .96, kr: .92, vh: .62, rl: .8 }, kruiper: { k: .92, l: .94, kr: .9, vh: .62, rl: 1 }, klever: { k: .88, l: .96, kr: .9, vh: .66, rl: 1 }, zwaluw: { k: .88, l: .86, kr: .92, vh: .7 },
};
export function kopvorm(sp, ar) {
  const g = GROEP[sp.arch]; if (!g) return; ar.hr *= g.k; ar.nr *= (1 + g.k) / 2; ar.hl *= g.l; ar.kr = (ar.kr ?? 1) * (g.kr ?? 1); ar.vh = g.vh; ar.ah = g.ah; if (g.rl) ar.rl = g.rl; if (g.kl) ar.kl = g.kl; ar.oogk = 1.05 / g.k; // het oog krimpt niet mee: kleine vogels hebben juist grote ogen
}
