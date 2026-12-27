// De vogels die je het eerst en het vaakst ziet, ronde 16 nog eens met een kijker bekeken: wat verraadt het model? Draait als allerlaatste over de verenkleden.
export function eerstevogels(V, KIJK) {
  const ruil = (id, veld, ...p) => { let t = KIJK(id)[veld] ?? ''; for (let i = 0; i < p.length; i += 2) t = t.replaceAll(p[i], p[i + 1]); return { [veld]: t }; };
  V('ekster', { dij: '131318' }); // de broek is zwart, de witte buik begint pas ervoor
  V('gaai', { k: null }); // de kruin ligt glad en is gestreept; alleen een opgewonden gaai zet hem op
  // huiszwaluw: van dichtbij blauwzwart met een staalblauwe zweem, geen korenblauw. Broek en poten zijn helder wit bevederd
  V('huiszwaluw', { b: '11151f', w: '191c26', wm: 'f 0 .5 0 1 262d44 .4;r .45 1 0 1 17171c;f .6 1 0 1 43434a .35', dij: 'f4f2ee', ...ruil('huiszwaluw', 'm', '181e33', '10141f', '131a30', '0d101a', '1a2035', '121622') });
  // jan-van-gent: het geel is één zachte waas, het diepst op het achterhoofd, die zonder rand in het wit van de hals oplost
  V('jan-van-gent', { kt: 'e f7ecd2 -.95 -.3 2 1.7 .7 .9;e f3e0b0 -1 -.05 1.5 1.2 .7 .85;e efd592 -1.15 .1 1 .85 .7 .8;l 17181b .98 -.36 .3 -.5 .05 .03 .015' });
  // koolmees en pimpelmees: de armpennen hebben een smal, blauwgrijs randje dat alleen op de punten wit wordt. Van achteren waren het brede witte lussen
  V('koolmees', ruil('koolmees', 'wm', 'f .4 .72 .5 1 dfe6d8 1', 'f .4 .72 .5 1 bcc8bc .55')); V('pimpelmees', { t: '3b5d82', ...ruil('pimpelmees', 'wm', 'f .4 .72 .5 1 e6ecec 1', 'f .4 .72 .5 1 a9c2d4 .55') });
  // de dichte staart van een mees, roodborst of heggenmus is geen plank met een ronde punt: hij heeft een ondiepe inkeping
  for (const [id, vork] of [['koolmees', .16], ['pimpelmees', .18], ['zwarte-mees', .18], ['kuifmees', .14], ['matkop', .06], ['roodborst', .05], ['heggenmus', .14], ['tjiftjaf', .14], ['fitis', .16]]) if ((KIJK(id).vork ?? 0) < vork) V(id, { vork });
  // buizerd: de lichte band onder de bruine borst was van voren een vierkant vlak met rechte randen. Bij een echte lopen de druppels van de borst er tot halverwege in, blijft de flank bruin en zijn de dwarsbanden op de buik breed en onregelmatig
  V('buizerd', { bd: '6a4f3a 5.95 7.8 0 .5 7 .34', ...ruil('buizerd', 'm', 's .3 3.6 .1 1 c9b390 30;', 's .3 3.6 .1 .8 c9b390 26;' /* niet op het achterhoofd: links en rechts zijn elkaars spiegelbeeld, dat werd een inktvlek */, 'r 3.2 5 .06 1 5c4330;', 'r 3.2 4.3 .07 1 5c4330;r 4.2 5 .5 1 5c4330;s 3.9 5.5 .05 .52 5c4330 90;s 3.7 5 .04 .5 5c4330 90;s 4.1 5.2 .2 .54 5c4330 90;', 'e 5.3 0 .42 .34 ecdfc6;', 'e 5.6 0 .5 .22 ecdfc6;', 's 4.5 5.15 .02 .5 503a28 60;', 's 4.1 5.8 .02 .34 543d2a 40;d 4.9 5.9 .02 .34 5a4230 22;s 4.6 6.6 .26 .52 5a4230 60;', 's 3.6 4.9 .1 .56 3a2719 26;', 's 3.6 4.9 .1 .56 3a2719 26;s 3.3 4.9 0 .14 5c4330 30;s 3.9 5.1 .02 .3 4e3826 40;') });
  // visarend: de band door het oog loopt gelijkmatig in de nek uit
  V('visarend', { kt: 'p 3a2e26 .05 1 -.06 .4 .18 -.3 .26 -1.1 .12 -2 0 -3.2 0 -3.6 -.8 -2.4 -.52 -1.4 -.28 -.4 -.2 .4 -.24;l b0a294 .2 .72 -1.1 .66 .1 .16 .16' });
}
