// Bekeken als vogelkenner: per soort de kenmerken die een vogelaar als eerste zou missen of verkeerd zou vinden. Draait als laatste over de verenkleden heen.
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
  // grijze ganzen: de halsveren staan in schuine ribbels, met donkere groeven ertussen
  for (const [id, c] of [['grauwe-gans', '5e564b'], ['kolgans', '554b40'], ['toendrarietgans', '3a3029'], ['taigarietgans', '3c322a'], ['kleine-rietgans', '4a3e36'], ['dwerggans', '4c4238']]) erbij(id, `g 2.35 4.1 .2 .86 ${c} 11`);
  // kuifeend: een dunne, slappe kuif die langs de nek naar beneden hangt
  V('kuifeend', { k: ['lint', .17, '131316', 12, 1.25, .11] });
  // kapmeeuw: twee witte halve maantjes strak om het oog
  wissel('kokmeeuw', ';l 1.55 .73 2 .5 .05 fff', '', { oogring: 'f4f0ec' });
  // rallen: een stompe, dikke snavel die zonder knik in de bles overgaat
  V('meerkoet', { bill: [.046, .05, 'f6f0ea'], u: '26282b' });
  // waterhoen: het staartje staat omhoog, op de flank een rij losse witte streepjes
  V('waterhoen', { wip: .42, m: 'r 0 4 0 1 26282c;r 0 1 .55 1 e02818;l 4.75 .3 5.15 .33 .05 f6f6f2;l 5.3 .34 5.75 .385 .05 f6f6f2;l 5.9 .4 6.35 .45 .045 f6f6f2;l 6.5 .47 6.95 .53 .045 f6f6f2;r 7.2 8 0 .5 fff' });
  // veldleeuwerik: het kuifje ligt bijna altijd plat op de kruin
  V('veldleeuwerik', { k: ['op', .026, '8a744f'] });
  // ijsvogel: een lichtblauwe streep over de hele rug, tot op de staart
  wissel('ijsvogel', 'r 5 8 .82 1 38d3f0', 'r 4.3 8 .74 1 46dcf4');
}
