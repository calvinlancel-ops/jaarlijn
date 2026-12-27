// De vogels die je het eerst en het vaakst ziet, ronde 16 nog eens met een kijker bekeken: wat verraadt het model? Draait als allerlaatste over de verenkleden.
export function eerstevogels(V, KIJK) {
  const ruil = (id, veld, ...p) => { let t = KIJK(id)[veld] ?? ''; for (let i = 0; i < p.length; i += 2) t = t.replaceAll(p[i], p[i + 1]); return { [veld]: t }; };
  V('ekster', { dij: '131318' }); // de broek is zwart, de witte buik begint pas ervoor
  V('gaai', { k: null }); // de kruin ligt glad en is gestreept; alleen een opgewonden gaai zet hem op
  // huiszwaluw: van dichtbij blauwzwart met een staalblauwe zweem, geen korenblauw. Broek en poten zijn helder wit bevederd
  V('huiszwaluw', { b: '11151f', w: '191c26', wm: 'f 0 .5 0 1 262d44 .4;r .45 1 0 1 17171c;f .6 1 0 1 43434a .35', dij: 'f4f2ee', ...ruil('huiszwaluw', 'm', '181e33', '10141f', '131a30', '0d101a', '1a2035', '121622') });
  // jan-van-gent: het geel is één zachte waas, het diepst op het achterhoofd, die zonder rand in het wit van de hals oplost
  V('jan-van-gent', { kt: 'e f7ecd2 -.95 -.3 2 1.7 .7 .9;e f3e0b0 -1 -.05 1.5 1.2 .7 .85;e efd592 -1.15 .1 1 .85 .7 .8;l 17181b .98 -.36 .3 -.5 .05 .03 .015' });
  // visarend: de band door het oog loopt gelijkmatig in de nek uit
  V('visarend', { kt: 'p 3a2e26 .05 1 -.06 .4 .18 -.3 .26 -1.1 .12 -2 0 -3.2 0 -3.6 -.8 -2.4 -.52 -1.4 -.28 -.4 -.2 .4 -.24;l b0a294 .2 .72 -1.1 .66 .1 .16 .16' });
}
