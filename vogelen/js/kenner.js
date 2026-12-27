// Bekeken als vogelkenner: per soort de kenmerken die een vogelaar als eerste zou missen of verkeerd zou vinden. Draait als laatste over de verenkleden heen.
import { marmeren } from './uilmarmer.js';
import { naastfoto_b } from './naastfoto_b.js'; import { fijnzang } from './fijnzang.js'; import { fijnvink } from './fijnvink.js'; import { fijneend } from './fijneend.js'; import { fijnwad } from './fijnwad.js'; import { fijnmeeuw } from './fijnmeeuw.js';
export function kenner(V, KIJK) {
  const erbij = (id, m, o = {}) => V(id, { m: `${KIJK(id).m ?? ''};${m}`, ...o }), wissel = (id, van, naar, o = {}) => { const L = KIJK(id), m = L.m.replace(van, naar); V(id, { m, ...o }); };
  // eenden: de wintertaling heeft een roomkleurige, fijn gestippelde borst en een geel driehoekje in een zwarte rand
  V('wintertaling', { b: '9a9c9b', u: 'ece6da', m: 'r 4 5.5 0 .62 dac6a2;r 0 4 0 1 8a4020;e 2.6 .55 1.1 .2 18764a;l 1.3 .34 4 .34 .05 f0dca0;d 4.05 5.5 0 .64 3a322c 64;l 5.3 .66 7 .69 .045 f6f4ee;l 5.4 .625 7 .645 .02 1a1a1a;r 6.6 8 0 .52 151515;r 6.95 7.55 .02 .4 ecd064;r 7 8 .5 1 3a3a38' });
  // steltlopers: geen losse streepjes op wit maar een grijsbruine waas met fijne, dichte streepjes
  V('tureluur', { m: 'r 0 4.6 .45 1 8a7356;r 1.3 5.2 0 .47 c2b498;r .3 1.5 0 .3 e4dccc;s .8 5.4 .04 .62 54412c 40;b 5 7.4 .16 .5 8a7354 9;d 4.4 8 .5 1 3a2a1c 36' });
  V('bonte-strandloper', { m: 'c 4.5 8 .5 1 2a1f16 .5;f 4.5 8 .5 1 e0d4bc .8;r 2.4 4.9 0 .52 e2dac8;s 2 5 .05 .6 4a3a2c 34;s .5 3 .72 1 2a1f16 12;r 5.6 7 0 .38 161412' });
  wissel('wulp', /^s [^;]*/, 'r 1 5 0 .5 ddcdb0;s .8 6 .04 .62 5a4630 40');
  // spechten: het zwarte masker van de groene specht is klein en het oog erin is bijna wit
  for (const k of ['', 'v']) { const L = k ? KIJK('groene-specht').v : KIJK('groene-specht'), m = L.m.replace('e 1.6 .56 .8 .22 141414', 'e 1.25 .56 .62 .17 1a1a18').replace('l 1 .32 2.8 .28 .12', 'l 1 .33 2.5 .27 .085'); V('groene-specht', k ? { v: { ...L, m } } : { m }); }
  // krakeend: grijs en fijn gegolfd, de borst een schubbenpatroon van zwarte halve maantjes met een lichte rand
  V('krakeend', { b: '7c7a75', u: 'a4a19a', w: '84807a', fly: '7c7871 f6f4f0 5a544a', m: 'r 0 3.9 0 1 97836a;s 0 3.9 .4 1 6b5842 16;r 4 5.2 0 .72 57534d;f 4 5.3 0 .74 cfcac0 .55;c 4 5.3 0 .74 2a2724 .3;b 5.3 7 .06 .8 9b978f 46;r 7 8 0 1 121212' });
  // grijze ganzen: de halsveren staan in schuine ribbels, met donkere groeven ertussen
  for (const [id, c] of [['grauwe-gans', '5e564b'], ['kolgans', '554b40'], ['toendrarietgans', '3a3029'], ['taigarietgans', '3c322a'], ['kleine-rietgans', '4a3e36'], ['dwerggans', '4c4238']]) erbij(id, `g 2.35 4.1 .2 .86 ${c} 11`);
  // kuifeend: een dunne, slappe kuif die langs de nek naar beneden hangt
  V('kuifeend', { k: ['lint', .17, '131316', 12, 1.25, .11] });
  // kapmeeuw: twee witte halve maantjes strak om het oog
  wissel('kokmeeuw', ';l 1.55 .73 2 .5 .05 fff', '', { oogring: 'f4f0ec' });
  // meeuwen en sterns: in de zon bleekte de mantel uit tot wit. Een tint donkerder, dan blijft het grijs tegen het witte lijf afsteken
  const donker = (c, f) => [0, 2, 4].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
  for (const id of ['kokmeeuw', 'zilvermeeuw', 'stormmeeuw', 'dwergmeeuw', 'visdief', 'noordse-stern', 'grote-stern', 'dwergstern', 'drieteenmeeuw', 'pontische-meeuw', 'geelpootmeeuw', 'noordse-stormvogel']) { const L = KIJK(id); if (!L?.b || L.b.length !== 6) continue; const f = .87, o = { b: donker(L.b, f), w: L.w?.length === 6 ? donker(L.w, f) : L.w }; if (L.fly) o.fly = L.fly.split(' ').map(c => c === L.b || c === L.w ? donker(c, f) : c).join(' '); V(id, o); }
  // vink: een grote witte schouder en een brede tweede streep; de buik loopt naar achteren licht uit
  wissel('vink', 'r 7 8 0 .4 eee', 'r 6.1 7 0 .24 e6cfc4;r 6.6 8 0 .4 f0eeec', { wm: 'l .11 .1 .19 .98 .34 fff;l .42 .06 .47 .92 .1 f4f0dc;f .5 .72 0 .6 c9c98a .5' });
  // spreeuw: smalle, matte randjes in plaats van goudgele
  V('spreeuw', { wm: 'f 0 .72 0 1 8c7a5e .45;r .72 1 0 .4 2a221c' });
  // winterkleed: de vleugel van boven kleurt in vlucht mee met het grijze kleed
  for (const id of ['grutto', 'rosse-grutto', 'tureluur', 'bonte-strandloper', 'steenloper', 'amerikaanse-goudplevier', 'kanoet', 'grote-kanoet', 'kleine-strandloper', 'breedbekstrandloper', 'bonapartes-strandloper', 'steltstrandloper', 'poelruiter', 'zwarte-ruiter', 'grauwe-franjepoot', 'rosse-franjepoot', 'grote-grijze-snip']) { const L = KIJK(id); if (L?.wi?.w && L.fly && !L.wi.fly) V(id, { wi: { ...L.wi, fly: [donker(L.wi.w, .92), ...L.fly.split(' ').slice(1)].join(' ') } }); }
  // ondervleugels: niet de kleur van de buik, maar vuilwit tot lichtgrijs
  const onder = (id, c, boven, pen) => { const L = KIJK(id), f = (L.fly ?? `${boven ?? L.w} ${c} ${pen ?? '2a2a2c'}`).split(' '); f[1] = c; V(id, { fly: f.join(' ') }); };
  onder('grote-gele-kwikstaart', 'd6d6d0', '3a3c40'); onder('gele-kwikstaart', 'dcd8c8', '4a4630', '2e2a22'); onder('koolmees', 'dcdcc4', '6f8594', '2f3c48'); onder('pimpelmees', 'e4e4cc', '5a86b8', '3a5068'); onder('dodaars', 'd2cbbf');
  V('wielewaal', { schr: 2 }); // de zwarte vleugel ligt bijna helemaal vrij van de gele schouderveren
  // boerenzwaluw: donker staalblauw, alleen in de zon een diepe glans
  { const L = KIJK('boerenzwaluw'); V('boerenzwaluw', { b: '121c3a', w: '121c3a', m: L.m.replaceAll('172750', '121c3a'), fly: L.fly.replace('172750', '121c3a') }); }
  // blauwe reiger: een zwarte schoudervlek die onder de borstpluimen doorloopt, geen losse vlek midden op de vleugel; zwarte streepjes in rijtjes langs de voorhals
  V('blauwe-reiger', { m: 'r 0 3.4 0 1 f6f6f4;l 1.4 .76 3.6 .82 .2 151515;l 3 .05 3.5 .06 .05 222;l 3.6 .08 4 .07 .05 222;l 4.05 .06 4.45 .08 .06 222;l 4.5 .08 5.1 .09 .07 222;e 4.75 .5 .32 .15 1b1c20', wm: 'r .72 1 0 1 2b3036' });
  // staartmees: een brede zwarte band van boven het oog tot op de mantel
  wissel('staartmees', 'l 1.8 .8 4 .8 .13 1c1a1c', 'l 1.25 .8 4 .8 .19 1c1a1c');
  // boomvalk: de rode broek; drieteenstrandloper: een donkere veeg op de vleugelboeg; houtsnip zonder lichte bril; nonnetje: het masker loopt van het oog tot de snavel
  wissel('boomvalk', 'r 6.8 8 0 .55 b0432a', 'r 6.45 8 0 .5 96503a', { dij: '96503a' }); V('drieteenstrandloper', { wm: 'e .02 .34 .085 .3 34363a;f 0 .72 0 1 fff .8;r .72 1 0 .4 2a2a2c' });
  wissel('houtsnip', ';e 1.42 .65 .34 .12 e8d4b0', ''); wissel('nonnetje', 'e 1.6 .56 .7 .2 121212', 'e 1.08 .56 .66 .16 121212');
  // fitis: olijfgroen met bruin erin, geen grasgroen
  { const L = KIJK('fitis'), f = c => { const n = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)), d = [128, 118, 86]; return n.map((q, i) => Math.round(q * .55 + d[i] * .45).toString(16).padStart(2, '0')).join(''); }, r = s => s?.replaceAll(L.b, f(L.b)); V('fitis', { b: f(L.b), w: L.w?.length === 6 ? f(L.w) : L.w, t: L.t?.length === 6 ? f(L.t) : L.t, m: r(L.m), wm: r(L.wm), fly: L.fly && [f(L.fly.split(' ')[0]), ...L.fly.split(' ').slice(1)].join(' ') }); }
  // duiven: de groene halsvlek is een dof glansje, geen verf
  wissel('houtduif', 'e 3.5 .62 .28 .22 4c9c7c', 'e 3.45 .6 .24 .2 6b8f86'); wissel('holenduif', 'e 3.6 .5 .5 .3 3f9a78', 'e 3.55 .52 .4 .24 588a7c');
  // roofvogels: een smalle wenkbrauw bij de havik, een druppelvormige baard zonder haakje bij de torenvalk
  wissel('havik', 'l .35 0.72 3.4 0.715 0.095 fff', 'l .8 .7 3.2 .705 .06 eeeeea');
  wissel('torenvalk', 'l 1.5 .5 1.7 .16 .09 333', 'l 1.35 .46 1.5 .2 .1 3a3c42');
  // grote bonte specht: het rood blijft onder de staart, de buik zelf is vuilwit
  for (const k of ['', 'v']) { const L = k ? KIJK('grote-bonte-specht').v : KIJK('grote-bonte-specht'), m = L.m.replace('r 6.6 8 0 .55 dc2c24', 'r 7 8 0 .5 d42a22'); V('grote-bonte-specht', k ? { v: { ...L, m } } : { m }); }
  // rallen: een stompe, dikke snavel die zonder knik in de bles overgaat
  V('meerkoet', { bill: [.034, .052, 'f6f0ea'], u: '26282b' });
  // waterhoen: het staartje staat omhoog, op de flank een rij losse witte streepjes
  V('waterhoen', { wip: .42, m: 'r 0 4 0 1 26282c;r 0 1 .55 1 e02818;l 4.75 .3 5.15 .33 .05 f6f6f2;l 5.3 .34 5.75 .385 .05 f6f6f2;l 5.9 .4 6.35 .45 .045 f6f6f2;l 6.5 .47 6.95 .53 .045 f6f6f2;r 7.2 8 0 .5 fff' });
  // veldleeuwerik: het kuifje ligt bijna altijd plat op de kruin
  V('veldleeuwerik', { k: ['op', .026, '8a744f'] });
  // ijsvogel: een lichtblauwe streep over de hele rug, tot op de staart
  wissel('ijsvogel', 'r 5 8 .82 1 38d3f0', 'r 4.3 8 .74 1 46dcf4');
  for (const f of [fijnzang, fijnvink, fijneend, fijnwad, fijnmeeuw]) f(V, KIJK); // per groep, naast de foto nagelopen
  marmeren(V, KIJK); // uilen: een gemarmerde rug in plaats van effen bruin
  naastfoto_b(V, KIJK); // zangvogels tot en met uilen: elke soort nog eens naast de foto
}
