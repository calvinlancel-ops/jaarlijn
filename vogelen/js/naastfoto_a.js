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
  // kwartelkoning: blauwgrijze wenkbrauw, wang en voorhals; de flank is bruin met witte banden, niet oranje
  wis('kwartelkoning', 'm', 'l .15 .7 3 .74 .08 a3abb0', 'l .15 .69 3.2 .75 .12 8d979e', 'e 1 .4 1 .14 b9bfc2;u 2.4 5 .1 .56 a9adae', 'u .5 4.6 .2 .56 8f999f 2;u .2 4.6 .06 .5 9fa8ac 1', 'r 5.1 7.6 .04 .56 bb9773;u 4.7 5.4 .04 .56 bb9773 -1;b 4.9 7.7 .02 .57 a87850 15 .3', 'r 5.1 7.6 .04 .56 b39878;u 4.7 5.4 .04 .56 b39878 -1;b 4.9 7.7 .02 .57 8a6242 15 .3'); V('kwartelkoning', { leg: [.21, 'c2a290'] });
  // ── meeuwen en sterns ──
  // kapmeeuwen: de witte oogboogjes liggen als dunne streepjes tegen het oog en raken elkaar achteraan bijna
  for (const [id, r, d] of [['kokmeeuw', .2, .055], ['kleine-kokmeeuw', .2, .055], ['zwartkopmeeuw', .22, .085]]) V(id, { kt: KIJK(id).kt.replace(/b fff 0 0 [^;]+;b fff 0 0 .+$/, `b fff 0 0 ${r} 62 174 ${d};b fff 0 0 ${r} 188 300 ${d}`) });
  V('kokmeeuw', { bill: [KIJK('kokmeeuw').bill[0], KIJK('kokmeeuw').bill[1], '8e1c18', ...KIJK('kokmeeuw').bill.slice(3)] });
  // pontische meeuw: een lange, evenwijdige snavel, niet een priem
  V('pontische-meeuw', { bill: [.115, .043, 'd8c878', -.04] });
  // noordse stern: de punt van de slagpennen loopt grijs uit, geen rij stippen
  V('noordse-stern', { zp: 'b4bcc3 P* 0-1;8f979e P* .88-1 ~;f2f4f5 P* 0-.95 r' });
  // lachstern: een stevige snavel, maar geen dolk · witwangstern: een korte, donkerrode snavel en een egaal grijze borst zonder strepen
  V('lachstern', { bekm: [.92, .94] }); wis('witwangstern', 'm', 's 4 5.4 0 .56 5d656c 34;', 'u 4 5.4 0 .56 6a7279 -1;', { bekm: [.9, .82], bill: [.075, .03, '7e1a18'] });
  // jan-van-gent: een zware dolksnavel zo hoog als het gezicht; de goudgele kop loopt zonder vlekken uit in het wit
  V('jan-van-gent', { bill: [.13, .056, 'b3c4d0', -.05], kt: 'e f6e6c0 -.8 -.1 1.5 1.35 .5 .9;e f0d79c -.7 .1 1 .95 0 .9;l 17181b .98 -.36 .3 -.5 .05 .03 .015' });
  // kleine jager: een schone witte borst met alleen een bruine veeg opzij · grote jager: geen lichte vlek achter het oog, wel strogele streepjes over nek en mantel
  wis('kleine-jager', 'm', 's 3.9 5.2 .22 .62 8f8577 34', 'u 4 5.3 .4 .66 a39a8c -2');
  V('grote-jager', { kt: 'e 3a2a20 .1 .35 1.1 .55 0 .25' }); wis('grote-jager', 'm', 's 2.4 6 .1 1 b8966a 46', 's 1.7 4.6 .1 1 bfa06e 90 1.4;q 4.4 7 .5 1 b99a6c streep 3 1.2 .8');
  // noordse stormvogel: een zachte schaduw voor het oog in plaats van een streep · noordse pijlstormvogel: de halszij loopt uit, geen losse stippen
  V('noordse-stormvogel', { kt: 'e 8b8d8f .2 -.04 .3 .17 0 .8' }); wis('noordse-pijlstormvogel', 'm', 's 4 4.8 .42 .56 3a3634 26', 'u 4 4.9 .44 .58 4a4644 -2');
  // papegaaiduiker: alleen het achterste deel van de snavel is leiblauw, de hele voorste helft is oranjerood met twee bleke groeven; schone wangen
  V('papegaaiduiker', { bill: [.095, .115, '4c5d74/dd4a1c', -.12, 'haak'], bs: .36, bm: '.82 .5 .38 1.4 dd4a1c;.45 .5 .032 .9 f2dc8c;.63 .5 .015 .9 f2b878;.78 .5 .015 .9 f2b878' }); wis('papegaaiduiker', 'kt', 'l 4c5155 -.2 .04 -1 .14 .09 .03 .02;', 'l 9a9fa2 -.3 .02 -1 .16 .03 .015 .05;');
  // kortbekzeekoet: het witte lijntje loopt langs de mondrand van de mondhoek tot halverwege de snavel
  V0('kortbekzeekoet', { bm: '.26 .57 .36 .11 ffffff;.12 .5 .2 .12 ffffff', wi: { ...KIJK('kortbekzeekoet').wi, bm: '.26 .57 .34 .09 f4f4f0;.12 .5 .2 .1 f4f4f0' } });
  // havik: de witte wenkbrauw is een rafelige, gestreepte baan die achter het oog breder wordt en uitdooft, geen getrokken streep
  wis('havik', 'kt', 'l f7f7f3 .5 .14 -.1 .27 .05 .11 .05;l f7f7f3 -.1 .27 -1.25 .4 .11 .15 .08', 'l d9dcda .45 .15 -.1 .25 .04 .07 .12;l e8eae6 -.05 .24 -1 .35 .07 .13 .16;l 4a545d -.3 .27 -.5 .3 .012 .012 .1;l 4a545d -.62 .33 -.86 .37 .014 .014 .1');
  // roofvogels: oogstreep, baardstreep en wenkbrauw zijn vage veegjes in de streping, geen lijnen
  V('ruigpootbuizerd', { kt: 'e 5e4a38 -.42 -.07 .5 .13 -.08 .7;l 6a5644 .5 -.5 0 -.72 .05 .06 .4' });
  wis('smelleken', 'kt', 'l ecdcc0 .4 .18 -.85 .33 .05 .07 .09', 'l ddd3c0 .4 .17 -.7 .29 .03 .05 .3');
  wis('boomvalk', 'kt', 'l 9a968c .4 .16 -.3 .24 .04 .03 .08', 'l 8a877f .42 .17 -.16 .22 .025 .02 .3');
  // zwarte wouw: een vaal grijsbruine, fijn gestreepte kop met een donkere veeg achter het oog · grijze wouw: geen gele ring om het rode oog
  wis('zwarte-wouw', 'm', 'r 0 3.7 0 1 b3aca0', 'r 0 3.7 0 1 978a7c', { kt: 'e 4a3e36 -.35 -.05 .55 .17 -.1 .7;e aca296 .55 -.5 .5 .28 0 .4' }); V('grijze-wouw', { oogring: '2a2524' });
  // schreeuwarend: de bleke dekveren zijn een vage, warmbruine zweem over het midden van de vleugel, geen twee witte balken
  wis('schreeuwarend', 'wm', 'e2cb98 1', 'b79c74 .8', 'cfb68c .8', 'ab9068 .7', { vk: ['b89f78', 1.2, .04, 1, 0, .12] });
  // gieren: een grijze washuid, geen gele band dwars over de snavel; het gezicht is bij de snavel even breed als de snavel
  for (const id of ['vale-gier', 'monniksgier']) { V(id, { bm: null }); bulten(id, ...wang(.16, .12, .04)); }
  // korhoen: een korte, stevige hoendersnavel en een rechte witte vleugelstreep
  V('korhoen', { bill: [.036, .03, '26262a/3a3a3e'], wm: 'l .16 .3 .86 .3 .06 fff;f 0 .7 .4 1 4a3f38 .5' });
  // ── steltlopers ── de witte oogring is een dun randje, geen bril
  wis('tureluur', 'm', 'e 1.42 .62 .3 .11 efe9dc', 'e 1.42 .62 .235 .084 d9d1c3'); wis('zwarte-ruiter', 'm', 'e 1.42 .62 .3 .1 e6e4e0', 'e 1.42 .62 .225 .08 c9c7c3');
  // witgat: smalle oogring en een kort dun streepje naar de snavel · bosruiter: de wenkbrauw loopt achter het oog smal uit · oeverlopers: ronde stippen bij de amerikaanse
  wis('witgat', 'm', 'e 1.42 .62 .3 .1 f2eee4', 'e 1.42 .62 .24 .084 e6e1d5', 'l .3 .72 1.35 .735 .065 f5f2ea', 'l .3 .7 1.2 .72 .04 e8e3d8');
  wis('bosruiter', 'm', 'l .2 .72 3.1 .735 .085 f7f3e8', 'l .2 .72 3 .735 .07 f3eee0'); wis('oeverloper', 'm', 'e 1.42 .62 .3 .11 efe9dc', 'e 1.42 .62 .25 .09 e4dccd');
  wis('amerikaanse-oeverloper', 'm', 'd 1.6 7.4 .02 .46 231d18 90;d 3 6.4 .05 .4 231d18 40', 'q 2.2 3.8 .04 .4 231d18 punt 1.9 2.2 .85;q 3.8 7.2 .04 .46 231d18 punt 3 1.7 .95');
  // steltkluut: het zwart loopt zacht om het oog heen, geen vierkant blokje · kwartel: de lichte wenkbrauw is een smalle, gestippelde baan
  wis('steltkluut', 'm', 'e 1.6 .7 .5 .1 2c2c2e', 'e 1.62 .72 .42 .07 2c2c2e', { kt: 'e 3a3a3c -.06 .06 .36 .24 .2 .5' });
  wis('kwartel', 'kt', 'l e8d8b2 .95 .26 -1.5 .16 .09 .13 .05', 'l decba2 .85 .27 -.2 .29 .05 .08 .2;l d8c49a -.15 .28 -1.5 .16 .08 .06 .25', 'l e4d2a6 .9 .56 -1.2 .96 .07 .09 .04', 'l d8c498 .8 .58 -1.1 .92 .04 .05 .2');
  // bokje: een zwartbruine rug met twee lange strogele strepen, niet oranje
  wis('bokje', 'm', '1b1c18/c08c54', '1b1c18/8c7048', 'l 4.3 .88 7.7 .89 .085 e2bd6e;l 4.3 .7 7.7 .71 .07 e2bd6e', 'l 4.3 .88 7.7 .89 .085 e6d2a0;l 4.3 .7 7.7 .71 .07 e6d2a0'); wis('bokje', 'wm', 'c4a678', '9a8058', 'b08a5a', '8c7048', 'e0bb6e', 'e6d2a0');
  // paarse strandloper: een dun oograndje · krombekstrandloper: het licht rond de snavelwortel vloeit weg in het rood
  wis('paarse-strandloper', 'm', 'e 1.42 .62 .32 .11 d6d0c6', 'e 1.42 .62 .24 .085 aca69d', 'l .3 .72 2.4 .73 .06 b8b0a4', 'l .3 .71 1.3 .73 .035 a59d92'); wis('krombekstrandloper', 'm', 'r 0 1.1 .1 .74 dcc3ae', 'u 0 .95 .2 .7 dcc3ae 1');
  // rosse franjepoot: diep oranjerood, met smalle zomen in plaats van bleke schubben
  wis('rosse-franjepoot', 'm', 'r 0 8 0 .56 b87250', 'r 0 8 0 .56 b2542a', 'r 2.7 4.8 0 .8 b4714e', 'r 2.7 4.8 0 .8 ae552e', 'f 4 7.4 0 .5 e2c4ae .75', 'f 4 7.4 0 .5 d08a5c .4');
  // ── reigers, lepelaar, kraan ── kwak: zacht grijze hals, borst en vleugel, wit alleen boven het oog en op de keel
  wis('kwak', 'm', 'r 0 5 0 .74 dcdee0', 'r 0 5 0 .74 bfc4c9;u 3.6 5 0 .74 b4babf -1', 'r 0 2.6 0 .5 eceded', 'u 0 2.4 0 .4 e4e6e7 1'); wis('kwak', 'wm', 'bcc3c9 .5', '9da5ac .4', { w: '8d959d', u: 'd3d7da' });
  // roerdomp: de donkere baardstreep is een brede, bruinzwarte veeg die naar achteren uitdooft
  wis('roerdomp', 'm', 'r .2 2.5 .34 .45 1e1710', 'u .3 2.7 .33 .46 2a1f14 1');
  // lepelaar: het gezicht wordt naar de snavel toe even hoog en breed als de snavelwortel
  bulten('lepelaar', ['w', .6, .6, .22], ['t', .55, .6, .16], ['b', .5, .5, .1]);
  // kraanvogel: het wit begint als een smalle punt achter het oog en wordt pas op de nek een band
  wis('kraanvogel', 'm', 'l 1.7 .62 4.1 .86 .26 e9e8e4', 'l 1.6 .64 2.3 .7 .09 dcdbd7;l 2.2 .7 4.1 .86 .2 e2e1dd');
  // ── dezelfde punten in de andere kleden ── wenkbrauw van havik en smelleken (vrouw, jong), oogring van de tureluur in de winter, snavel van de korhen
  const wisK = (id, k, f, a, b, o = {}) => { const v = KIJK(id)[k]; if (!v?.[f]?.includes(a)) globalThis.console?.warn('naastfoto_a', id, k, f, a); V0(id, { [k]: { ...v, ...o, [f]: v[f].replace(a, b) } }); };
  wisK('havik', 'v', 'kt', 'l f4f0e8 .5 .14 -.1 .27 .05 .11 .05;l f4f0e8 -.1 .27 -1.25 .4 .11 .16 .08', 'l d8d2c8 .45 .15 -.1 .25 .04 .07 .12;l e6e0d6 -.05 .24 -1 .35 .07 .13 .16;l 6e665c -.3 .27 -.5 .3 .012 .012 .1;l 6e665c -.62 .33 -.86 .37 .014 .014 .1');
  wisK('havik', 'j', 'kt', 'l efddb8 .12 .3 -1 .32 .05 .1 .07', 'l e2cfaa .12 .27 -.9 .32 .04 .08 .22'); wisK('smelleken', 'v', 'kt', 'l f3e8d0 .4 .18 -.9 .33 .06 .09 .08', 'l dccfb6 .4 .17 -.75 .29 .035 .06 .26');
  wisK('tureluur', 'wi', 'm', 'e 1.42 .62 .3 .11 f2eee6', 'e 1.42 .62 .235 .084 dcd7cd'); V0('korhoen', { v: { ...KIJK('korhoen').v, bill: [.034, .028, '3a3632/4a4640'] } });
  // kleine zwaan: het geel is een korte ronde vlek die vóór het neusgat ophoudt (bij de wilde zwaan loopt het er voorbij)
  V0('kleine-zwaan', { gsn: { grijns: .03, neus: 1.2, vlak: [['151413', '.14 1.02 .18 .92 .25 .84 .31 .7 .3 .57 .23 .5 .17 .42 -.1 .36 -.1 -.2 1.2 -.2 1.2 1.2 .5 1.1']] } });
  // ooievaar: alle slagpennen en grote dekveren zijn zwart, op de dichte vleugel één doorlopende baan van de boeg tot over de staart
  V0('ooievaar', { flankdek: [.02, .3], schr: 2, lans: ['7 4.72 .7 5.5 .6 5.2 .78 6.2 .7 .045 .004 efebe0 f7f4ec .03 1 .4'], wm: 'f 0 .42 .3 1 dcd6c6 .6;r .16 1 0 .4 17171a;r .26 1 0 .6 17171a;r .5 1 0 1 17171a;f .18 .46 0 .4 2c2e33 .6;f .4 .72 0 .8 2c2e33 .6' });
  // parelduiker: de witte vlek achter op de flank steekt boven het water uit, in winter en zomer
  { const P = KIJK('parelduiker'), wit = ';e 6.85 .4 .55 .14 fdfdfb;e 6.95 .48 .38 .09 fdfdfb'; V0('parelduiker', { m: P.m + wit, ...(P.zo ? { zo: { ...P.zo, m: (P.zo.m ?? P.m) + wit } } : {}) }); }
  // breedbekstrandloper: de gesplitste wenkbrauw, een tweede dunne lichte streep door de zijkant van de donkere kruin
  V('breedbekstrandloper', { kt: 'l e6dac4 .22 .3 -.1 .52 .03 .045 .02;l e6dac4 -.1 .52 -.5 .6 .045 .045 .02;l e6dac4 -.5 .6 -1.05 .54 .045 .02 .02' }); wis('breedbekstrandloper', 'm', 'l .3 .715 3 .73 .085 f3ede0;l .6 .875 2.9 .9 .035 e6dccb', 'l .3 .7 3 .715 .058 f3ede0', 'r 0 3.2 .82 1 2a211a', 'r .2 3.2 .765 1 2a211a');
}
