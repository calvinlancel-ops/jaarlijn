// De vaste mensen uit het verhaal: ieder een eigen hoofd, haar, hoofddeksel en kleren, overal in het spel dezelfde (gesprek, filmpje, oude foto).
// Wat iemand al meekrijgt gaat voor; hier staat alleen wat er nog niet gekozen is.
const FIG = {
  riet: { kapsel: 'knot', haar: 1, vorm: 0, bril: 2, lijf: 'gewoon', jas: '#6a5a78', broek: '#3a4250', stuk: 'vest', stukk: '#5a4a34', stuko: 1, sjaal: 0, huid: 0 },
  harm: { haar: 5, vorm: 0, bril: 0, baard: 1, baardkleur: '#6a5236', petk: 'klep:#3a5a34', stuk: '', broek: '#33404e', huid: 2 },
  samira: { kapsel: 'krullos', haar: 4, vorm: 1, huid: 7, bril: 0, jas: '#2f4a3a', broek: '#3c4034', petk: 0 },
  bram: { kapsel: 'warrig', haar: 9, vorm: 0, bril: 0, baard: 3, stuk: 'puffer', stukk: '#c8501e', stuko: 1, dwing: { jas: '#3a3f46', effen: 1 }, broek: '#2c3036', huid: 1 },
  ilse: { kapsel: 'bob', haar: 5, vorm: 0, bril: 0, stuk: 'wol', stukk: '#2d3a4a', stuko: 1, jas: '#d8d2c6', effen: 1, broek: '#26282e', huid: 0 },
  winston: { vorm: 0, haar: 0, baard: 4, bril: 0, petk: 'schip:#1c2c40', stuk: '', jas: '#24405a', broek: '#2c3440' },
  gerrit: { haar: 6, vorm: 1, bril: 0, baard: 1, petk: 'muts:#33342f', stuk: 'parka', stukk: '#3f4236', stuko: 0, broek: '#33342f', huid: 2 },
  evert: { petk: 'plat:#5c5f64', vorm: 2, stuk: 'wol', stukk: '#7d8186', stuko: 1, dwing: { jas: '#c9c4b6', effen: 1 }, broek: '#3a3c40', huid: 0 },
  dorien: { kapsel: 'krul', haar: 3, vorm: 1, bril: 1, stuk: 'wol', stukk: '#2f6f8f', stuko: 1, jas: '#efe9dc', effen: 1, broek: '#2b2f3a', huid: 2 },
  fenna: { kind: 1, gang: 'gewoon', kapsel: 'pony', haar: 6, bril: 0, schouder: 0, stuk: 'parka', stukk: '#7a5a2c', stuko: 0, broek: '#2f3a4c', huid: 0, petk: 0 },
  teun: { haar: 2, vorm: 1, baard: 4, bril: 0, petk: 'plat:#b9b09a', stuk: '', jas: '#8d98a2', effen: 1, broek: '#56544c', huid: 1 },
  kees: { haar: 1, vorm: 0, bril: 0, baard: 5, petk: 'vissers:#5c5a44', jas: '#5a5a3c', broek: '#4a4436', huid: 2 },
};
// buiten in de kou gaat er een jas over de vaste kleren, in dezelfde kleuren
const KOU = { riet: { stuk: 'parka', stuko: 0, sjaal: '#7a2f2a' }, harm: { stuk: 'parka', stukk: '#3a4a34', stuko: 0 }, samira: { stuk: 'parka', stukk: '#34503f', stuko: 0, sjaal: '#b8a88a' }, bram: { stuko: 0 }, ilse: { stuko: 0 }, winston: { stuk: 'wol', stukk: '#1c2c40', stuko: 0 }, teun: { stuk: 'wol', stukk: '#6a6658', stuko: 0, sjaal: '#8a3a2c' }, evert: { stuko: 0 }, kees: { stuk: 'parka', stukk: '#4f4f38', stuko: 0 } };
/** vult aan wat er over een vaste figuur bekend is */
export function figuur(o, koud) { const f = FIG[o.vast]; if (!f || o.kind) return o; if (koud && o.buiten) for (const k in KOU[o.vast]) o[k] ??= KOU[o.vast][k]; const { petk, dwing, ...q } = f; for (const k in q) o[k] ??= q[k]; o.effen ??= 1; /* altijd dezelfde trui, ook in een filmpje */ if (dwing) Object.assign(o, dwing); if (o.pet && petk) o.pet = petk; return o; }
