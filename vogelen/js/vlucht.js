import { vouw as vouwDicht } from './vouwen.js';
// Hoe vliegt welke vogel? Slagfrequentie (hz), snelheid (v, m/s), uitslag omhoog/omlaag, patroon en zweefhouding per groep.
// pat: slag = doorslaan · golf = slagen en dan vleugels dicht · glij = slagen en dan een stuk zweven
// arm/hand = stand van arm en hand bij zweven (rad, + is omhoog) · pijl = hoe ver de hand naar achteren staat · vouw = hoe sterk de vleugel bij de opslag invouwt
const B = { hz: 6, v: 11, op: .75, neer: .55, pat: 'slag', T: 1, f: .6, golf: 0, arm: .06, hand: 0, pijl: .1, vouw: .5, draai: .3, bocht: 2.4, sp: .2 };
const T = {
  zang: { hz: 15, v: 9, op: .95, neer: .6, pat: 'golf', T: .72, f: .56, golf: .22, vouw: .95 },
  mees: { hz: 17, v: 7.5, op: .95, neer: .6, pat: 'golf', T: .5, f: .6, golf: .13, vouw: .95 },
  zanger: { hz: 16, v: 7.5, op: .95, neer: .6, pat: 'golf', T: .5, f: .68, golf: .1, vouw: .95 },
  vink: { hz: 14, v: 10.5, op: .95, neer: .6, pat: 'golf', T: .85, f: .5, golf: .42, vouw: 1 },
  kwik: { hz: 12, v: 9.5, op: .95, neer: .6, pat: 'golf', T: 1.05, f: .48, golf: .7, vouw: 1 },
  leeuw: { hz: 11, v: 10, op: .8, neer: .6, pat: 'golf', T: 1, f: .72, golf: .3, vouw: .8 },
  lijster: { hz: 9, v: 11.5, op: .8, neer: .6, pat: 'golf', T: .95, f: .74, golf: .16, vouw: .8 },
  spreeuw: { hz: 11, v: 16, op: .7, neer: .55, pat: 'glij', T: 1.1, f: .68, arm: .02, hand: -.05, pijl: .25, vouw: .7 },
  specht: { hz: 8.5, v: 10.5, op: 1, neer: .75, pat: 'golf', T: 1.15, f: .46, golf: .85, vouw: 1 },
  ijsvogel: { hz: 11, v: 13, op: .6, neer: .5, vouw: .8 },
  hop: { hz: 5.5, v: 8, op: 1.1, neer: .75, pat: 'golf', T: .8, f: .7, golf: .35, vouw: 1 },
  koekoek: { hz: 5.5, v: 10.5, op: .2, neer: .85, vouw: .4, pijl: .3 },
  bijeneter: { hz: 7, v: 11, op: .75, neer: .5, pat: 'glij', T: 1.8, f: .45, arm: .02, hand: -.06, pijl: .25 },
  zwaluw: { hz: 7.5, v: 10.5, op: .8, neer: .6, pat: 'glij', T: 1.3, f: .58, arm: .05, hand: -.12, pijl: .5, bocht: 3.6, vouw: .5 },
  gierzw: { hz: 8, v: 16, op: .55, neer: .5, pat: 'glij', T: 2.6, f: .45, arm: 0, hand: -.12, pijl: .42, bocht: 2.2, vouw: .1, sp: 0 },
  kraai: { hz: 4.2, v: 12, op: .7, neer: .5, arm: .06, hand: .05, vouw: .55 },
  ekster: { hz: 6, v: 9.5, op: .75, neer: .5, pat: 'glij', T: 1.7, f: .62, golf: .18, arm: 0, hand: -.04, vouw: .7 },
  duif: { hz: 5.8, v: 15.5, op: .95, neer: .6, vouw: .45, pijl: .25, draai: .35 },
  hoen: { hz: 9.5, v: 14, op: .6, neer: .65, pat: 'glij', T: 3.2, f: .48, arm: -.1, hand: -.22, vouw: .5 },
  eend: { hz: 8.5, v: 17, op: .55, neer: .5, vouw: .35, pijl: .22, bocht: 1.5, sp: 0 },
  duikeend: { hz: 9.8, v: 18, op: .5, neer: .48, vouw: .35, pijl: .22, bocht: 1.3, sp: 0 },
  gans: { hz: 4.3, v: 15.5, op: .6, neer: .5, vouw: .35, bocht: 1.1, arm: 0, hand: -.08 },
  zwaan: { hz: 3.4, v: 15, op: .55, neer: .5, vouw: .3, bocht: .8, arm: 0, hand: -.06 },
  fuut: { hz: 10, v: 16, op: .45, neer: .45, vouw: .2, bocht: 1.1, sp: 0 },
  aalscholver: { hz: 5, v: 13.5, op: .55, neer: .45, pat: 'glij', T: 4.5, f: .78, arm: .05, hand: -.04, bocht: 1.2 },
  alk: { hz: 10.5, v: 17, op: .5, neer: .5, vouw: .1, bocht: 1.1, sp: 0 },
  meeuw: { hz: 3.1, v: 10.5, op: .7, neer: .42, pat: 'glij', T: 6, f: .62, arm: .24, hand: -.3, pijl: .24, vouw: .55 },
  kleinm: { hz: 3.9, v: 10, op: .75, neer: .45, pat: 'glij', T: 6, f: .74, arm: .2, hand: -.26, pijl: .24, vouw: .55 },
  stern: { hz: 3.4, v: 9.5, op: 1, neer: .55, arm: .2, hand: -.24, pijl: .35, vouw: .6, bocht: 2.6 },
  jager: { hz: 3.9, v: 12, op: .55, neer: .45, pat: 'glij', T: 5, f: .75, arm: .12, hand: -.16, pijl: .3 },
  gent: { hz: 3.1, v: 14, op: .5, neer: .42, pat: 'glij', T: 4.5, f: .55, arm: .1, hand: -.14, pijl: .24, vouw: .3 },
  storm: { hz: 4.6, v: 13.5, op: .42, neer: .4, pat: 'glij', T: 5, f: .28, arm: .02, hand: -.08, pijl: .1, vouw: .1, bocht: 1.8, sp: 0 },
  stelt: { hz: 6, v: 14, op: .55, neer: .5, vouw: .35, pijl: .28 },
  wulp: { hz: 4.6, v: 13, op: .55, neer: .48, vouw: .4, pijl: .24 },
  kievit: { hz: 4, v: 10.5, op: .95, neer: .7, vouw: .7, pijl: .05, draai: .4, arm: .1 },
  snip: { hz: 8, v: 14, op: .55, neer: .5, vouw: .4, pijl: .3, bocht: 3.2 },
  strand: { hz: 9.5, v: 14, op: .55, neer: .5, vouw: .35, pijl: .3, bocht: 2.8 },
  vorkst: { hz: 4.8, v: 11, op: .75, neer: .5, pijl: .36, vouw: .5, bocht: 3 },
  griel: { hz: 5, v: 12, op: .5, neer: .5, vouw: .3 },
  ral: { hz: 7, v: 9, op: .6, neer: .6, vouw: .5, bocht: 1.4 },
  reiger: { hz: 2.5, v: 9.5, op: .6, neer: .55, arm: -.02, hand: -.24, vouw: .5, bocht: 1.1, draai: .25 },
  ooievaar: { hz: 2.7, v: 10.5, op: .55, neer: .42, pat: 'glij', T: 7, f: .55, arm: .03, hand: .06, vouw: .4, bocht: .9, pijl: 0, sp: .5 },
  ibis: { hz: 4, v: 12, op: .5, neer: .4, pat: 'glij', T: 5, f: .75, arm: .03, hand: -.02, vouw: .35, bocht: 1.1 },
  kraan: { hz: 2.8, v: 13, op: .6, neer: .38, pat: 'glij', T: 8, f: .75, arm: .03, hand: .05, vouw: .4, bocht: .8, pijl: 0 },
  roof: { hz: 3.7, v: 10, op: .5, neer: .45, pat: 'glij', T: 4.5, f: .4, arm: .15, hand: .08, pijl: .02, vouw: .5, sp: .75 },
  sperwer: { hz: 6.2, v: 11, op: .55, neer: .5, pat: 'glij', T: 2.4, f: .42, arm: 0, hand: -.02, pijl: .1, vouw: .6, bocht: 3, sp: .4 },
  valk: { hz: 5.2, v: 11, op: .5, neer: .48, pat: 'glij', T: 3.6, f: .68, arm: .02, hand: -.05, pijl: .3, vouw: .4, bocht: 2.8 },
  kiek: { hz: 3.6, v: 8, op: .6, neer: .45, pat: 'glij', T: 3.8, f: .45, arm: .34, hand: .04, pijl: .1, vouw: .55, sp: .3 },
  wouw: { hz: 3, v: 8.5, op: .5, neer: .42, pat: 'glij', T: 6, f: .3, arm: .1, hand: -.14, pijl: .18, vouw: .5, sp: .45 },
  arend: { hz: 2.7, v: 10.5, op: .45, neer: .42, pat: 'glij', T: 7, f: .35, arm: .04, hand: .05, pijl: .02, vouw: .45, bocht: 1.2, sp: .6 },
  gier: { hz: 2.2, v: 11, op: .4, neer: .45, pat: 'glij', T: 12, f: .12, arm: .14, hand: .08, pijl: 0, vouw: .45, bocht: .9, sp: .5 },
  uil: { hz: 3.6, v: 7, op: .8, neer: .5, pat: 'glij', T: 3.4, f: .6, arm: .16, hand: .02, vouw: .6, pijl: .05, sp: .4 },
  nachtz: { hz: 4.2, v: 7.5, op: .9, neer: .45, pat: 'glij', T: 2.4, f: .5, arm: .3, hand: -.05, pijl: .28, vouw: .5, bocht: 3.2 },
};
const AS = { roodb: 'zang', winterk: 'zanger', staartmees: 'mees', klever: 'vink', kruiper: 'mees', tapuit: 'zang', klauw: 'vink', pieper: 'leeuw', draaihals: 'specht', scharrelaar: 'kraai', kwartel: 'hoen', trap: 'gans', zeeeend: 'duikeend', eider: 'duikeend', zaagbek: 'duikeend', dodaars: 'fuut', kuifduik: 'fuut', duiker: 'fuut', stormv: 'storm', rail: 'ral', koet: 'ral', plevier: 'strand', ruiter: 'stelt', kluut: 'stelt', kwak: 'reiger', roerdomp: 'reiger', ooruil: 'uil' };
const EIGEN = { // soorten die duidelijk anders vliegen dan hun groep
  torenvalk: { hz: 5.6, v: 9 }, slechtvalk: { hz: 5, v: 14 }, boomvalk: { v: 13.5, pijl: .42 }, smelleken: { hz: 7, v: 13 }, 'grijze-wouw': { arm: .26, hz: 4.4, v: 8.5 }, 'rode-wouw': { pijl: .22 },
  visarend: { hz: 3.2, arm: .2, hand: -.26, pijl: .2, sp: .2, f: .5 }, zeearend: { arm: 0, hand: .02 }, wespendief: { arm: -.02, hand: -.05, hz: 3.4 }, havik: { hz: 4.6, f: .5, T: 3, arm: 0, v: 11.5 }, ruigpootbuizerd: { arm: .14, hand: -.04, hz: 3.4 },
  'blauwe-kiekendief': { hz: 4 }, 'grauwe-kiekendief': { hz: 4.2, pijl: .2 }, kerkuil: { hz: 4, v: 6.5 }, velduil: { hz: 3.2, op: 1, arm: .24, v: 7 }, steenuil: { hz: 7, pat: 'golf', T: 1.1, f: .5, golf: .7, vouw: .9, v: 9 }, ransuil: { hz: 3.5 },
  gaai: { hz: 5, v: 9, op: .85 }, kauw: { hz: 5.6, v: 12.5 }, roek: { hz: 4.2 }, raaf: { hz: 3.8, pat: 'glij', T: 5, f: .7 }, wielewaal: { golf: .4, v: 11.5 }, 'grote-lijster': { golf: .4, f: .55, T: 1.3 }, kramsvogel: { pat: 'glij', T: 1.1, f: .7 }, merel: { hz: 8.5, golf: .06 }, veldleeuwerik: { hz: 11 }, houtduif: { hz: 5.2 }, 'turkse-tortel': { hz: 6.6, v: 13 }, zomertortel: { hz: 6.6 },
  oeverloper: { hz: 8.5, op: .1, neer: .55, pat: 'glij', T: .8, f: .5, arm: -.12, hand: -.22, v: 10, laag: 1 }, dwergstern: { hz: 5.6 }, 'zwarte-stern': { hz: 3.8, laag: 1 }, dwergmeeuw: { hz: 4.4 }, huismus: { hz: 13, golf: .1, v: 9.5 }, ringmus: { hz: 14 }, halsbandparkiet: { hz: 8, v: 14, op: .5, neer: .6, pijl: .3 }, 'kleine-zwaan': { hz: 3.9 }, 'wilde-zwaan': { hz: 3.6 }, rotgans: { hz: 5 }, brandgans: { hz: 4.8 }, bergeend: { hz: 5.6, v: 15 }, wintertaling: { hz: 10.2, bocht: 2.6 }, 'wilde-eend': { hz: 8 }, huiszwaluw: { hz: 5.3, f: .5 }, lepelaar: { hz: 3.8 },
};
const buffer = new Map();
export function stijl(sp) { let s = buffer.get(sp.id); if (!s) { s = { ...B, ...(T[sp.arch] ?? T[AS[sp.arch]] ?? T.zang), ...EIGEN[sp.id] }; s.hz = Math.min(s.hz, 11); buffer.set(sp.id, s); } return s; } // boven 11 slagen per seconde ziet een scherm alleen nog flikkering

// Vleugels van een BirdMesh in de stand van dit moment. ph 0 = hoogste punt; de neerslag duurt iets langer dan de opslag.
//   kr = kracht van de slag (0 = zweven) · dicht = vleugels tegen het lijf · pijl = extra naar achteren
// de hand spreidt onder druk (neerslag) en schuift bij de opslag als een waaier dicht
export function vleugelstand(m, S, ph, kr = 1, dicht = 0, pijl = 0, rem = 0) {
  const zit = !m.vl.visible, vk = dicht; if (zit) dicht = 0; // een zittende vogel vouwt op zijn flank, zie vouwen.js
  const u = ((ph / 6.28319) % 1 + 1) % 1, q = u < .56 ? u / .56 * .5 : .5 + (u - .56) / .44 * .5, c = Math.cos(q * 6.28319), n = Math.sin(q * 6.28319), op = Math.max(0, -n), neer = Math.max(0, n), g = 1 - kr;
  const mid = (S.op - S.neer) / 2, amp = (S.op + S.neer) / 2, na = Math.cos(q * 6.28319 - .75), los = 1 - dicht;
  const a = (kr * (mid + amp * c) + g * S.arm + rem * .25) * los - dicht * .12, b = (kr * (amp * .42 * (na - c * .35) - op * S.vouw * .55) + g * S.hand) * los, p = (kr * (.24 * neer - op * S.vouw * .3) + g * .06 + rem * .1) * los;
  // vouwen gaat zoals bij een echte vleugel: de arm schuift in, de hand klapt om de pols naar achteren en de handpennen schuiven als een waaier over elkaar
  const vouw = kr * op * S.vouw, y1 = vouw * .3 + pijl * .28 - dicht * .3, y2 = .03 + vouw * .85 + g * S.pijl + kr * S.pijl * .5 + pijl * .95 + dicht * 1.2, y3 = vouw * .12 + pijl * .06, kort = Math.max(.2, 1 - vouw * .3 - dicht * .72), wf = Math.min(1, vouw * .8 + dicht + (pijl * .55 + g * S.pijl) * .4 - neer * kr * .06);
  const dr = -S.draai * n * kr * los + rem * .45;
  for (const [s, e, side, , t, , w1, wm, al, U, sch] of m.vleugels) { const h = side * wf * U.hoek * .84; s.rotation.set(-side * a, side * y1, dr); sch.position.z = -side * U.pols[1] * (1 - kort); e.position.z = side * U.pols[1] * kort; e.rotation.set(-side * b, -side * y2, dr * .5); t.rotation.set(-side * p, -side * y3, dr * .2); w1.rotation.y = h; wm.rotation.y = h * .5; al.rotation.set(-side * (.05 + rem * .5), side * rem * .3, rem * .25); }
  if (zit) vouwDicht(m, 1 - vk);
}
// Hoe hoog wipt het lijf mee met de slag? Grote, langzame vogels zie je op en neer gaan.
export const deining = (S, ph, kr) => -Math.cos(ph + .5) * kr * Math.min(.07, 9 / (S.hz * 6.283) ** 2 * .9);
export const V_VORM = new Set(['gans', 'zwaan', 'kraan', 'aalscholver', 'ibis', 'wulp', 'eend', 'duikeend', 'zeeeend', 'eider']);
