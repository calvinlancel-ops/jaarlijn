// Watervogels, meeuwen, roofvogels, hoenders, steltlopers en reigers: soort voor soort opnieuw naast een echte foto gelegd, na de nieuwe veren, het licht en de houding van ronde 14. Draait als laatste.
// Alleen wat op de foto echt anders was staat hier; de rest van een soort staat in fijneend.js, fijnmeeuw.js, fijnwad.js en kenner.js
export function naastfotoA(V0, KIJK) {
  const KLEDEN = ['v', 'wi', 'zo', 'j', 'o'];
  // een kopteken dat hier op het pak van het mannetje komt, mag niet doorlopen naar de andere kleden: die houden wat ze hadden (ALLE: het teken hoort bij elk kleed)
  const KOPTEKEN = ['kt', 'gz', 'bm'], ALLE = new Set(['grote-canadese-gans', 'kleine-canadese-gans', 'brandgans', 'dwerggans']);
  const V = (id, o) => { const L = KIJK(id), zet = {}; if (!ALLE.has(id)) for (const f of KOPTEKEN) if (f in o) for (const k of KLEDEN) if (L[k] && !(f in L[k]) && !o[k]) zet[k] = { ...zet[k] ?? L[k], [f]: L[f] ?? null }; V0(id, { ...o, ...zet }); };
  // bulten: extra vorm op de kop, in elk kleed dat een eigen kopvorm heeft · wis: vervangt een stuk van een regel in de tekening
  const bulten = (id, ...B) => { const L = KIJK(id); V(id, { vorm: { kb: [...L.vorm?.kb ?? [], ...B] } }); for (const k of KLEDEN) if (L[k]?.vorm?.kb) V(id, { [k]: { ...L[k], vorm: { ...L[k].vorm, kb: [...L[k].vorm.kb, ...B] } } }); };
  const wis = (id, f, ...P) => { if (typeof P.at(-1) === 'object' && !(P.at(-1) instanceof RegExp)) V(id, P.pop()); let m = KIJK(id)[f] ?? ''; for (let i = 0; i < P.length; i += 2) { if (!(P[i] instanceof RegExp ? P[i].test(m) : m.includes(P[i]))) globalThis.console?.warn('naastfoto_a', id, f, String(P[i])); m = m.replace(P[i], P[i + 1]); } V(id, { [f]: m }); };
  // ── eenden ── het gezicht is bij de snavel even breed als de snavel zelf: die groeit eruit en zit er niet als een kap omheen
  const wang = (w, t = 0, b = 0, s = .75) => [['w', s, .5, w], ...(t ? [['t', s, .5, t]] : []), ...(b ? [['b', s, .5, b]] : [])];
  for (const id of ['wilde-eend', 'krakeend', 'eider', 'amerikaanse-zee-eend', 'koningseider']) bulten(id, ...wang(.22, .1, .06)); bulten('bergeend', ['w', .7, .7, .34], ['t', .75, .6, .16], ['b', .7, .6, .1]); V('bergeend', { bill: [.1, .048, 'd8243a', .1, 'plat'] }); for (const id of ['wintertaling', 'blauwvleugeltaling', 'zomertaling', 'zwarte-zee-eend']) bulten(id, ...wang(.1));
  // krakeend: de borst is fijn geschubd, met tientallen smalle halve maantjes in plaats van een paar grote
  wis('krakeend', 'm', 'c 3.95 5.3 0 .85 26241f .5;f 3.95 5.3 0 .85 d6d2c8 .8', 'q 3.9 5.3 .02 .84 d2cec4 maan 2.6 .8 .85;q 3.9 5.3 .02 .84 1e1c19 punt 1.3 1.36 .8');
  // wintertaling: kleine ronde stippen op de borst, geen strepen
  wis('wintertaling', 'm', 'd 4 5.4 0 .72 2c2622 90', 'q 4 5.35 .03 .72 2c2622 punt 2 1.25 .9');
  V('pijlstaart', { eye: '38261a' }); V('zomertaling', { eye: '3c281c' });
  // mandarijneend en bronskopeend: het gezicht loopt zacht over in de wang (de uitloop stond andersom en gaf een rechte naad)
  wis('mandarijneend', 'm', 'u 1.2 2.2 .2 .7 dca25e -1', 'u 1.6 2.5 .2 .7 dca25e 1', 'u 1.1 1.9 .8 1 1f5a4a -1', 'u 1.35 2.1 .84 1 1f5a4a 1', { baard: [.088, 1.45, 3.15, .24, .62] });
  wis('bronskopeend', 'm', 'u 1 2 .3 .8 2c3a2c -1', 'u 1.4 3 .22 .84 2c3a2c 1', 'r .4 3.3 0 .2 fbfaf4;l 3.3 .02 3.55 .5 .07 12241c;r 3.62 4 0 .46 fbfaf4', 'r .4 3.6 0 .24 fbfaf4;l 3.62 0 3.72 .46 .035 12241c;r 3.72 4.02 0 .5 fbfaf4', 'c 4 5.6 0 .82 2a2e32 .62;f 4 5.6 0 .82 e9ebed 1', 'q 4 5.7 .02 .84 3a3e44 maan 3.2 .74 .95;u 4 5.6 .6 .84 5c6166 1', { kt: 'e f4f2ea .74 .24 .1 .08' });
  // siberische taling: de zwarte streep loopt van het oog door tot in de keel
  V('siberische-taling', { kt: 'l 141210 -.02 -.2 .02 -1.02 .1 .13;l 141210 .3 -1.02 -.4 -1.08 .12 .12' });
  // amerikaanse smient: een smalle groene baan van het oog naar de nek; de wang is vuilwit met heel fijne grijze stipjes
  wis('amerikaanse-smient', 'm', 's .1 3.9 .04 .84 33322f 90;d .1 3.9 .04 .84 33322f 160', 's .1 3.9 .04 .84 6c6a64 70;q .1 3.9 .03 .84 45433e punt .9 1 .7', 'e 2.1 .66 .8 .11 235440;e 3 .62 .8 .17 235440;u 1.6 3.9 .42 .84 1c3c30 1', 'e 2.1 .66 .8 .1 235440;e 3 .6 .9 .13 235440;u 2.6 3.9 .44 .74 1c3c30 1'); V('amerikaanse-smient', { bs: .6 }); V('smient', { bs: .6 });
  // blauwvleugeltaling: een brede witte halve maan tussen oog en snavel, ronde stippen op de flank en een klein wit vlekje voor de staart
  wis('blauwvleugeltaling', 'm', 'l 1 .02 .92 .5 .13 fbfaf6;l .92 .46 1.12 .84 .09 fbfaf6;', '', 'd 3.95 7.1 .02 .74 2a1a10 300;d 4 6.9 .02 .7 2a1a10 240', 'q 3.95 7 .02 .75 2a1a10 punt 1.75 .8 .92', 'r 6.95 7.35 .05 .5 fbfaf6;u 6.8 7.1 0 .5 fbfaf6 -1', 'e 7.05 .3 .2 .15 fbfaf6'); V('blauwvleugeltaling', { kt: 'b fbfaf6 -.18 -.2 .74 -84 66 .3' });
  // kuifeend: alleen de punt van de snavel is zwart
  V('kuifeend', { bs: .74 });
  // nonnetje: een rond zwart masker van het oog tot de snavel en twee dunne zwarte lijntjes op de borstzij
  wis('nonnetje', 'm', 'e 1.05 .56 .6 .17 101012;u .5 1.8 .36 .74 101012 -1;', '', 'l 4.74 .24 5 .84 .06 101012;l 5.36 .2 5.6 .84 .06 101012', 'l 4.74 .3 5 .84 .024 101012;l 5.36 .3 5.6 .84 .024 101012'); V('nonnetje', { kt: 'e 101012 .36 -.04 .66 .42 -.08 .08' });
  // brilduiker: een ronde witte vlek voor het oog en een schone witte flank
  wis('brilduiker', 'm', 'e .86 .34 .32 .13 fbfbf8;', '', ';l 5.6 .565 7.2 .52 .021 141417', ''); V('brilduiker', { kt: 'e fbfbf8 .4 -.5 .25 .2 .2 .04' });
  // buffelkopeend: een schone witte wig van het oog over het achterhoofd, met een donker gezicht en een donkere hals
  wis('buffelkopeend', 'm', 'r 1.85 3.3 .54 1 fbfbf8;u 1.5 2 .58 1 fbfbf8 1;u 3.2 3.6 .5 1 fbfbf8 -1;u 2 3.4 .44 .56 fbfbf8 -2;', ''); V('buffelkopeend', { kt: 'p fbfbf8 .05 -.08 -.12 -.1 .4 .22 1.4 -1 1.7 -2.6 1.2 -2.4 -.1 -1.5 -.42 -.7 -.4' });
  // ringsnaveleend: ook een wit randje om de wortel van de snavel · witoogeend: een klein wit driehoekje onder de staart, geen witte achterflank
  V('ringsnaveleend', { gz: { bles: ['f0f1ef', .02] } }); wis('witoogeend', 'm', 'r 6.8 7.9 0 .5 fbfaf6;u 6.6 6.9 0 .44 fbfaf6 -1', 'r 7.15 7.95 0 .42 fbfaf6;u 7 7.2 0 .4 fbfaf6 -1');
  // eider: de zwarte pet loopt door tot langs de snavel; het lichtgroen zit achter op de nek
  wis('eider', 'm', 'u 3 3.9 .5 .74 aed2ae 1;e 3 .48 .75 .16 aed2ae', 'u 3.1 3.95 .46 .72 bcd8b8 -1;Z 3.35 .54 .7 .2 a9cfa6 .8'); bulten('eider', ['t', .9, .5, -.12]); V('eider', { kt: 'p 101013 .05 .1 .3 .5 .5 1.3 .6 1.5 -.05 1.2 -.2 .75 -.12' });
  // grote zee-eend: het witte vlekje raakt het oog en krult naar achteren op · brilzee-eend: een zware, opgezwollen snavel
  wis('grote-zee-eend', 'm', 'l 1.25 .5 1.75 .43 .08 fbfbf8;l 1.7 .44 2.15 .5 .06 fbfbf8', 'e 1.4 .5 .02 .01 fbfbf8'); V('grote-zee-eend', { kt: 'l fbfbf8 .1 -.17 -.18 -.2 .06 .1;l fbfbf8 -.18 -.2 -.36 -.1 .1 .03' });
  bulten('brilzee-eend', ['w', .7, .6, .3], ['t', .6, .7, .14], ['b', .7, .5, .1]); V('brilzee-eend', { bill: [.112, .074, 'e8842a', 0, 'plat'], bekbult: [.7, .2, .22, .4], bm: '.32 .4 .3 .7 f3f0ea;.29 .5 .1 .24 121212;.42 1 .36 .15 cc3a24;.72 .6 .2 .5 e2702a;.94 .5 .14 .8 eab63a' });
  // zaagbekken: een lange, slanke snavel aan een kop die niet groter is dan die van een andere duikeend
  V('grote-zaagbek', { koplang: .88, kop: .95, bekm: [1.1, 1.05] }); V('middelste-zaagbek', { koplang: .84, kop: .94, bekm: [1.2, 1.1] });
  // ── ganzen en zwanen ── de keel loopt met een zachte bocht over in de hals (daar zat een hoekig randje)
  for (const id of ['knobbelzwaan', 'wilde-zwaan', 'kleine-zwaan', 'grauwe-gans', 'kolgans', 'brandgans', 'rotgans', 'grote-canadese-gans', 'nijlgans', 'roodhalsgans', 'casarca', 'bergeend', 'toendrarietgans', 'taigarietgans', 'kleine-rietgans', 'dwerggans', 'kleine-canadese-gans']) bulten(id, ['b', 2.85, .42, -.3], ...(id.endsWith('zwaan') ? [['b', 2.5, .4, -.3]] : []));
  V('casarca', { snrand: '171412' });
  // grijze ganzen: de witte lijn tussen vleugel en flank
  for (const id of ['grauwe-gans', 'kolgans', 'toendrarietgans', 'taigarietgans', 'kleine-rietgans']) V(id, { mm: 'l 5.4 .47 7 .44 .024 f2ede2' });
  // knobbelzwaan: de zwarte knobbel groeit uit het voorhoofd, hij ligt niet los op de snavel
  bulten('knobbelzwaan', ['t', .55, .8, .2], ['w', .4, .5, .08]); wis('knobbelzwaan', 'm', 'e .3 .58 .5 .17 141312', 'e .3 .58 .5 .17 141312;e .1 .92 .3 .2 141312');
  // bergeend, vrouw: geen los wit vlekje boven het oog
  { const v = KIJK('bergeend').v; V('bergeend', { v: { ...v, m: v.m.replace('e 1.45 .72 .2 .03 a8aba0;', '') } }); }
  // kleine rietgans: de rug is blauwgrijs met een bruine zweem en smalle vuilwitte zomen, geen zilver
  wis('kleine-rietgans', 'm', 'r 4.8 7 .62 1 8b8986', 'r 4.8 7 .62 1 7f7a74', 'f 4.6 7.2 .16 .62 e4d9cc .9', 'f 4.6 7.2 .16 .62 d2c6b7 .7', 'f 4.4 5.6 .6 1 d6d2cc .8', 'f 4.4 5.6 .6 1 c4bdb3 .6'); wis('kleine-rietgans', 'wm', 'e6e4df .95', 'd0cbc2 .75', { w: '7f7a74', b: '857e76' });
  // brandgans: een kort, vaag zwart veegje van de snavel naar het oog in plaats van een getrokken lijn
  wis('brandgans', 'm', 'l .1 .56 1.3 .612 .07 151515;', '', { kt: 'l 1c1b18 .95 -.36 .24 -.1 .13 .05' });
  // casarca: diep roestrood en glad, geen schubben; de kop van het mannetje is warm oranjebeige en alleen bij de snavel licht
  { V('casarca', { b: '9c5028', w: '9a4c26', u: '8e4420', m: KIJK('casarca').m.replace('b8682f', '984a24').replace('dfa566', 'c2793e').replace('dfb27a', 'd29c5e').replace('c46a28', 'a2501f'), wm: KIJK('casarca').wm.replace('dd9d66 .8', 'b0683a .6') }); wis('casarca', 'm', 'r 0 1.7 .3 .86 f1ddb8;u 1.4 2.6 .2 .8 f1ddb8 1', 'u 0 1.8 .2 .9 ecd3a6 1', 'f 4.6 7 .1 1 d2945f .75;c 4.6 7 .1 1 8e471c .35', 'f 4.6 7 .1 1 b8693a .4'); }
  // canadese ganzen: de witte keelvlek is een brede kinband, van vlak achter het oog tot onder de kin
  for (const id of ['grote-canadese-gans', 'kleine-canadese-gans']) wis(id, 'm', 'e 2.12 .3 .6 .4 f8f7f3', 'e 2.05 .3 .62 .42 f8f7f3', { kt: 'p f8f7f3 .06 -.3 -.06 -.42 .16 -.62 .1 -.95 -.1 -1.3 -.4 -1.3 -1.0 -.98 -.9 -.6 -.62 -.12' });
  // ── futen, duikers, rallen ──
  // meerkoet en waterhoen: bles en snavel zijn een geheel, geen zwarte wig ertussen
  wis('meerkoet', 'm', 'e .4 1 .66 .24 f3efe9', 'e .4 1 .7 .28 f3efe9;e .05 .7 .34 .34 f3efe9');
  wis('waterhoen', 'm', 'e .35 1 .55 .24 d8261c', 'e .35 1 .58 .26 d8261c;e .04 .7 .26 .3 d8261c');
  // ijsduiker: de lichte oogring is een smalle, vage rand en geen bril
  wis('ijsduiker', 'm', 'e 1.42 .62 .3 .09 a4a6a7', 'Z 1.42 .62 .2 .08 8a8d90 .4');
}
