// Zangvogels, spechten, kraaien, duiven en uilen: ronde 15 stuk voor stuk naast een echte foto gelegd. Hier staat alleen wat bij die vergelijking niet klopte. Draait als laatste over de verenkleden.
export function naastfoto_b(V, KIJK) {
  const Z = (id, o) => V(id, o.vorm ? { ...o, vorm: { ...KIJK(id).vorm, ...o.vorm } } : o); // alleen de genoemde maten veranderen, de rest van de bouw blijft staan
  const ruil = (id, veld, ...p) => { let t = KIJK(id)[veld]; for (let i = 0; i < p.length; i += 2) t = t.replaceAll(p[i], p[i + 1]); return t; };
  // Wenkbrauw en oogstreep van een zanger zijn geen lijnen maar veertjes: breed en zacht, het dichtst tegen het oog, uitlopend naar achteren. wk = [kleur, sterkte, dikte voor, dikte achter, lengte achter het oog, hoogte, tot waar naar voren], os = [kleur, sterkte, dikte, lengte, sterkte van de teugel]
  const f3 = n => +n.toFixed(3), zacht = (c, st, x, y, rx, ry, h = 0) => `o ${c} ${f3(st * .5)} ${f3(x)} ${f3(y)} ${f3(rx * 1.06)} ${f3(ry * 1.5)} ${h};o ${c} ${f3(st * .72)} ${f3(x)} ${f3(y)} ${f3(rx * .94)} ${f3(ry * .85)} ${h}`;
  const gelaat = ({ voor, wang, wk, os, ring, meer }) => [voor, wang && `o ${wang[0]} ${wang[1]} -.4 -.36 .75 .3`, os && (os[4] ?? 1) && zacht(os[0], os[1] * (os[4] ?? 1), .6, -.07, .46, os[2] * .8, -.03), os && zacht(os[0], os[1], -os[3] / 2 - .05, -.02, os[3] / 2, os[2], .03), wk && zacht(wk[0], wk[1], ((wk[6] ?? 1.08) - .04) / 2, (wk[5] ?? .2) - .05, ((wk[6] ?? 1.08) + .04) / 2, wk[2], -.1), wk && zacht(wk[0], wk[1], .15 - wk[4] / 2, wk[5] ?? .2, wk[4] / 2 + .2, wk[3], .015), ring && `r ${ring.join(' ')}`, meer].filter(Boolean).join(';');
  // Kleine zangvogels hebben donkerbruine ogen die buiten gewoon zwart zijn: een lichtere iris maakt er een speelgoedoog van
  const DONKER = '241811';
  for (const id of 'rietzanger kleine-karekiet tjiftjaf zwartkop fitis fluiter bladkoning humes-bladkoning pallas-boszanger grauwe-fitis noordse-boszanger bruine-boszanger raddes-boszanger swinhoes-boszanger iberische-tjiftjaf bergfluiter balkanbergfluiter bosrietzanger struikrietzanger waterrietzanger zwartkoprietzanger spotvogel orpheusspotvogel kleine-spotvogel sprinkhaanzanger snor krekelzanger graszanger braamsluiper tuinfluiter grauwe-vliegenvanger bonte-vliegenvanger withalsvliegenvanger kleine-vliegenvanger blauwborst roodborst blauwstaart'.split(' ')) V(id, { eye: DONKER });
  // ── boszangers: grijzer en bruiner groen, zachte wenkbrauw strak boven het oog
  Z('tjiftjaf', { b: '7a745c', tk: gelaat({ wang: ['8f8a6a', .6], os: ['5a543e', .8, .055, .7], wk: ['cdc6a0', .8, .06, .05, .75], ring: ['d6cfaa', .5, .9, .2, .5, .6] }) });
  Z('fitis', { b: '807d58', w: '74724f', tk: gelaat({ wang: ['b0a97c', .65], os: ['5a5740', .85, .06, .8], wk: ['e9e2b0', .95, .085, .08, 1.15], ring: ['e6dfb0', .3, .6, .1, .4, .6] }) });
  Z('iberische-tjiftjaf', { b: '7f7e5c', w: '70714f', tk: gelaat({ wang: ['a19c6c', .6], os: ['575636', .85, .055, .8], wk: ['e4d892', .9, .08, .055, .95], ring: ['e4daa0', .3, .6, .1, .3, .6] }) });
  Z('fluiter', { vp: ruil('fluiter', 'vp', '9fae50', '9ea45c', 'a5b354', 'a5ab60'), b: '868f50', w: '606642', m: ruil('fluiter', 'm', 'ecdf58', 'ebdf74', 'f0e87e', 'f0e994'), tk: gelaat({ voor: 'v e2d86a .85 .9,-.24 .2,-.26 -.5,-.16 -1.05,-.2 -.9,-.6 -.2,-.75 .6,-.62', wang: ['c2bc62', .6], os: ['5e6434', .85, .065, 1], wk: ['eadc68', .95, .1, .1, 1.25], ring: ['eadc68', .2, .6, .1, .4, .6] }), wm: ruil('fluiter', 'wm', 'b0c458', 'b0b862', 'aebe60', 'aeb668') });
  Z('bladkoning', { b: '84845e', u: 'f3f1e8', m: ruil('bladkoning', 'm', 'e4e0c6', 'edebdc', 'd6d4b0', 'dedcc2', 'f1efe2', 'f6f5ee'), tk: gelaat({ wang: ['a8a57e', .7], os: ['3e4128', .95, .08, 1.2], wk: ['f0ebc0', 1, .085, .11, 1.4, .22], ring: ['f0ebc0', .2, .7, .1, .4, .6], meer: 'l a0a47a .35 .5 .98 -1.4 .9 .05 .07' }) });
  Z('humes-bladkoning', { tk: gelaat({ wang: ['aaa48c', .6], os: ['625e48', .85, .06, 1.1], wk: ['dfd5b6', .95, .08, .095, 1.35, .22], ring: ['dfd5b6', .2, .7, .1, .4, .6] }) });
  Z('pallas-boszanger', { b: '89884f', u: 'f5f5ec', m: ruil('pallas-boszanger', 'm', 'e8e6d0', 'f0efe2', 'd8d8b0', 'e2e2c6', 'f1efe4', 'f8f7f0'), w: '5c5f42', tk: gelaat({ voor: 'v 4a5330 .9 .85,.42 0,.44 -.8,.42 -1.6,.34 -1.6,1 0,1.1 .8,.8;k ebdf74 .9 .62 -1.45 .032 .052', wang: ['a8a878', .7], os: ['323a20', .95, .095, 1.25], wk: ['efe06c', 1, .12, .115, 1.4, .23], ring: ['efe06c', .2, .7, .1, .4, .6], meer: 'o eec04a .5 .75 .14 .4 .11 -.1' }) });
  Z('grauwe-fitis', { b: '7b7c62', tk: gelaat({ wang: ['aeac90', .6], os: ['50503a', .9, .06, 1.1], wk: ['ebe5c6', .95, .1, .09, 1.35, .22, 1.16], ring: ['ebe5c6', .2, .7, .1, .4, .6] }) });
  Z('noordse-boszanger', { b: '6f7058', tk: gelaat({ wang: ['94957a', .6], os: ['3e412e', .95, .075, 1.4], wk: ['e9e2c0', .95, .055, .08, 1.65, .22, .62], ring: ['e9e2c0', .2, .5, .1, .4, .6], meer: 's 5c6044 .5 -.45 -.32 .55 .26;l 3e412e .6 1.02 .02 .7 .02 .1 .08' }) });
  Z('bruine-boszanger', { b: '685b4d', u: 'd8cebe', w: '605346', t: '5e5143', m: ruil('bruine-boszanger', 'm', 'bfae94', 'b9ac98', 'ad906e', 'a9947a', 'cf9f70', 'c8a27c', 'cd9760', 'c79c70'), wm: 'f 0 .72 0 1 877462 .5;c .4 .72 0 1 3c3329 .28;r .72 1 0 .4 443a30', tk: gelaat({ wang: ['94826c', .6], os: ['463a2e', .9, .06, 1.1], wk: ['d9cdb4', .9, .05, .065, 1.25, .2], ring: ['d9cdb4', .2, .7, .1, .4, .6], meer: 'o ae8c68 .3 -.9 .2 .4 .09' }) });
  Z('raddes-boszanger', { tk: gelaat({ voor: 'o d8b880 .7 .7 .16 .4 .16', wang: ['a8966a', .6], os: ['433a26', .9, .08, 1.35], wk: ['eadfb4', .95, .085, .11, 1.55, .23], ring: ['eadfb4', .2, .6, .1, .4, .6], meer: 'l 433a26 .35 .3 .4 -1.4 .43 .05 .06 .02;s 5c5030 .5 -.45 -.32 .55 .26' }) });
  Z('swinhoes-boszanger', { b: '74775c', w: '62664c', tk: gelaat({ wang: ['9c9a7e', .6], os: ['41442e', .95, .075, 1.35], wk: ['ede7c8', .95, .09, .09, 1.55, .22], ring: ['ede7c8', .2, .6, .1, .4, .6] }) });
  Z('bergfluiter', { b: '8a7f69', oog: 1.07, tk: gelaat({ wang: ['b0a896', .5], wk: ['dcd6c6', .55, .05, .04, .6], ring: ['ece7da', .45, .6, .2, .4, .5] }) });
  Z('balkanbergfluiter', { b: '888070', oog: 1.07, tk: gelaat({ wang: ['b4afa2', .5], os: ['8c877a', .5, .05, .5], wk: ['dedace', .6, .05, .04, .65], ring: ['f0ede4', .5, .65, .25, .45, .5] }) });
  // ── karekieten en rietzangers
  Z('kleine-karekiet', { tk: gelaat({ wang: ['a4865e', .45], wk: ['dcc8a0', .5, .055, .03, .1, .15], ring: ['e2cfaa', .4, .7, .1, .3, .55] }) });
  Z('bosrietzanger', { tk: gelaat({ wang: ['9d9168', .45], wk: ['e6dcb6', .8, .06, .04, .2, .19], ring: ['e8dfbd', .5, .75, .1, .4, .55] }) });
  Z('struikrietzanger', { b: '7a6c58', tk: gelaat({ wang: ['93826a', .4], os: ['54462f', .75, .055, .65], wk: ['eae0c8', .95, .085, .055, .8, .21], ring: ['eae0c8', .2, .7, .1, .2, .5], meer: 'o 54462f .4 0 .39 .8 .06' }) });
  Z('rietzanger', { m: ruil('rietzanger', 'm', '3d311f streep 4.4 .85 .85', '4a3c28 streep 3.8 .9 .75'), tk: gelaat({ voor: 'v 3d3020 .95 .85,.42 0,.44 -.8,.44 -1.6,.38 -1.6,1 0,1.1 .8,.8;s 94805c .8 -.2 .95 1.3 .14', wang: ['ac9a70', .6], os: ['463826', .95, .08, 1.15], wk: ['ede2c0', 1, .105, .115, 1.45, .24], ring: ['ede2c0', .2, .4, .1, .3, .6] }) });
  Z('waterrietzanger', { m: ruil('waterrietzanger', 'm', '20180f streep 6.2 .72 .95', '2c2114 streep 4.2 .75 .9'), tk: gelaat({ voor: 'v 2a2014 .95 .85,.42 0,.44 -.8,.44 -1.6,.38 -1.6,1 0,1.1 .8,.8;k e8d596 .95 .7 -1.45 .038 .052', wang: ['c0a872', .6], os: ['33281a', .95, .07, 1.15, 0], wk: ['ecdca4', 1, .11, .12, 1.5, .24], ring: ['ecdca4', .2, .4, .1, .1, .6] }) });
  Z('zwartkoprietzanger', { b: '74563c', w: '553d29', oogring: '2a2018', m: ruil('zwartkoprietzanger', 'm', '21160d streep 4.8 .8 .9', '30221a streep 4 .85 .75'), tk: gelaat({ voor: 'v 221912 .97 .85,.44 0,.46 -.8,.48 -1.6,.44 -1.6,1 0,1.1 .8,.8;v f3ede0 .9 .9,-.34 .2,-.36 -.6,-.42 -1.1,-.44 -.6,-.9 .3,-1', wang: ['5a4835', .85], os: ['32261a', .95, .09, 1.1], wk: ['efe8d8', 1, .1, .145, 1.45, .26], ring: ['efe8d8', .1, .3, .1, .1, .5] }) });
  Z('kleine-spotvogel', { b: '937f66', tk: gelaat({ wang: ['a88f6e', .5], wk: ['e9dcc2', .75, .06, .04, .45, .19], ring: ['eadec8', .35, .7, .2, .3, .5] }) });
  // ── sluipzangers: bruin met een zweem olijf, geen gras
  Z('sprinkhaanzanger', { b: '796d54', u: 'dfd6c2', w: '605542', t: '5f5441', fly: '605542 aba084 332c1e', wm: ruil('sprinkhaanzanger', 'wm', '9a8e64', '9c8f6e', '2c2818', '30281a'), m: ruil('sprinkhaanzanger', 'm', 'cabd96', 'c9bda0', 'b8a87e', 'b6a788', '2f2a19', '352b1c'), tk: gelaat({ voor: 's 352b1c .85 -.2 .62 1.2 .34', wang: ['8f8260', .45], wk: ['cdc1a0', .5, .045, .035, .6], ring: ['cdc1a0', .2, .6, .1, .3, .5] }) });
  Z('snor', { b: '6a4f37', w: '62482f', u: 'd8c5a5', tk: gelaat({ wang: ['7d5f41', .45], wk: ['c0a680', .4, .05, .035, .35], ring: ['d0bb96', .25, .65, .1, .4, .55] }) });
  Z('krekelzanger', { m: ruil('krekelzanger', 'm', '6b604e streep 3.6 .8 .75', '7c7160 streep 3.8 .95 .5'), tk: gelaat({ voor: 's 5c5140 .5 -.45 -.36 .6 .34', wang: ['736751', .45], wk: ['b0a48c', .4, .045, .035, .4], ring: ['c8bda6', .2, .6, .1, .3, .5] }) });
  Z('graszanger', { b: 'a98b62', oog: .94, m: ruil('graszanger', 'm', '241a10 streep 5 .74 .95', '33261a streep 4.2 .8 .85'), tk: gelaat({ voor: 's 4a3420 .75 -.2 .66 1.2 .36 1;o e6d6b4 .5 .5 -.1 .5 .16', wang: ['c0a072', .5], wk: ['e8d9b6', .7, .08, .06, .7, .2], ring: ['ecdfc2', .4, .6, .4, .4, .5] }) });
  // ── grasmussen: het oog donkerder, kop en masker met zachte randen
  Z('grasmus', { eye: '6e5030', m: ruil('grasmus', 'm', '82878b', '86867f'), tk: ruil('grasmus', 'tk', '82878b', '86867f', '6a6e72', '6f6f68', 'r f2efe6 .7 .9 0 .3 .5', 'r f2efe6 .3 .55 0 .2 .45') });
  Z('braamsluiper', { oogring: '2c2e30', tk: ruil('braamsluiper', 'tk', 'v 4e5257 .95', 'v 5b6064 .8') + ';' + zacht('53585c', .6, -.45, -.12, .7, .22) });
  Z('tuinfluiter', { b: '81745f', w: '766a57', t: '706552', m: ruil('tuinfluiter', 'm', '95979a .9', '96938a .55', 'a2a29c .7', 'a29e92 .5'), tk: gelaat({ wang: ['8f826c', .45], wk: ['d0c4aa', .4, .05, .035, .35, .18], ring: ['d6cbb4', .4, .55, .15, .35, .5], meer: 'v 95938c .4 -.7,-.2 -1.1,-.1 -1.6,-.3 -1.5,-.8 -.9,-.8' }) });
  Z('zwartkop', { m: ruil('zwartkop', 'm', '9ba0a3', '8d9193'), tk: ruil('zwartkop', 'tk', '9ba0a3', '8d9193', 'bcc0c0 .4', 'a6aaab .35') });
  Z('provenaalse-grasmus', { b: '5c5a59', u: '8a5149', m: ruil('provenaalse-grasmus', 'm', '6a443f', '87493f', '744d47', '8f554a', '735049', '8a5b50', '9c7168', 'b07f72'), tk: ruil('provenaalse-grasmus', 'tk', '4f5257', '5a5c60') });
  Z('aziatische-woestijngrasmus', { eye: 'cdaa48', oog: 1, tk: gelaat({ wang: ['c4ab88', .5], wk: ['ecdfc8', .4, .05, .035, .3], ring: ['f0e6d6', .35, .5, .2, .3, .5] }) });
  // ── vliegenvangers: het wit zit vlak boven de snavel, de borst is zacht gestreept
  Z('grauwe-vliegenvanger', { b: '82776a', m: ruil('grauwe-vliegenvanger', 'm', '8a7e70 streep 3.6 1.05 .8', '988c7e streep 4.8 1 .55'), tk: 'v 8a7f73 .5 0,-.14 -.6,-.02 -1.2,-.1 -1.2,-.5 -.5,-.6 .1,-.4;s 4a4138 .8 .1 .7 1.1 .3 1;s d8cfc0 .4 .2 .75 .9 .24;' + zacht('e2dacb', .7, .6, .05, .4, .08, -.05) + ';r e6dfd2 .25 .6 .4 .2 .5;s 7a6f63 .35 .1 -.7 .7 .16 1' });
  Z('bonte-vliegenvanger', { tk: 'v 1c1a1b 1 1.02,-.2 .4,-.36 -.4,-.44 -1.2,-.4 -1.7,-.5 -1.7,1 0,1.1 .95,.9;v f5f2ec 1 1.25,-.1 .95,-.08 .74,.06 .71,.24 .9,.36 1.25,.34' });
  Z('withalsvliegenvanger', { tk: 'v 1b191a 1 1.02,-.2 .4,-.36 -.4,-.42 -1,-.3 -1.35,.2 -1.4,1 0,1.1 .95,.9;v f8f6f1 1 1.25,-.12 .92,-.1 .64,.07 .54,.36 .72,.56 .95,.54 1.25,.44' });
  Z('kleine-vliegenvanger', { oog: 1.08, tk: ruil('kleine-vliegenvanger', 'tk', 'r e9e3d8 .55 .75 .3 .5 .55', 'r e4ded2 .4 .6 .25 .35 .45') });
  // ── roodborst en nachtegalen: smalle oogring, wolkjes in plaats van schubben, gedempt oranje
  Z('roodborst', { m: ruil('roodborst', 'm', 'dd6a28', 'cb622c'), tk: ruil('roodborst', 'tk', 'c4581c', 'b8541f') });
  Z('blauwborst', { tk: gelaat({ voor: 's 4a3c2e .5 -.1 .6 1.1 .3', wang: ['7d6a54', .5], os: ['44372a', .85, .075, .9], wk: ['ebdcbd', 1, .095, .095, 1.3, .22], ring: ['ebdcbd', .1, .5, .1, .2, .5], meer: 's b09a78 .5 -.5 -.3 .4 .22' }) });
  Z('nachtegaal', { b: '997050', w: '936643', wm: ruil('nachtegaal', 'wm', 'b48e66', 'b98a5c'), tk: ruil('nachtegaal', 'tk', 'r d8c8b0 .8 .9 .4 .6 .8', 'r dccdb6 .5 .65 .3 .4 .45') });
  Z('noordse-nachtegaal', { m: ruil('noordse-nachtegaal', 'm', '6f614e maan 6.5 .72 .75', '857760 streep 5 1.15 .42', 'a59883 .8', 'a59883 .9'), tk: ruil('noordse-nachtegaal', 'tk', 'r cfc3b0 .8 .8 .3 .5 .7', 'r d2c6b4 .45 .55 .2 .3 .45', 'l 5c4c3c .5 .85 -.55 -.3 -.9 .04 .1 -.03', zacht('6b5b49', .5, .2, -.75, .5, .06, -.3)) });
  Z('blauwstaart', { oog: 1.06, m: ruil('blauwstaart', 'm', 'Z 5.7 .4 1.3 .13 df8a3c 1;Z 5.4 .42 .7 .1 e08838 .9', 'Z 5.5 .37 1.6 .15 d6924e .95'), tk: ruil('blauwstaart', 'tk', 'r eee6d6 .95 1 .5 .7 1', 'r eee6d6 .6 .75 .3 .45 .55') });
  Z('heggenmus', { eye: '5a2e1c', m: ruil('heggenmus', 'm', '7f8388', '7e7e7b'), tk: 'v 7a5f48 .45 .1,-.08 -.5,.0 -1.2,-.04 -1.25,-.4 -.7,-.55 -.15,-.42;s 6e523a .75 -.65 -.25 .7 .26;s b0987a .4 -.6 -.25 .45 .2;s 4c3a2c .7 -.2 .5 1.1 .24;' + zacht('96989a', .7, -.4, .2, .9, .08) });
  // ── mezen, goudhanen, winterkoning en waterspreeuw
  for (const id of 'koolmees pimpelmees kuifmees zwarte-mees goudhaan vuurgoudhaan glanskop matkop buidelmees winterkoning cetti-s-zanger'.split(' ')) V(id, { eye: DONKER });
  Z('pimpelmees', { tk: ruil('pimpelmees', 'tk', '3f7cc0', '4270ab') });
  Z('kuifmees', { k: ['op', .125, '24211e', 'dcd8ce'], tk: ruil('kuifmees', 'tk', 's 24211e .95 -.2 .5 1.2 .32 1', 's 2c2824 .8 -.2 .52 1.2 .34 .5') });
  Z('goudhaan', { oog: 1.03 });
  Z('vuurgoudhaan', { b: '84874b', m: ruil('vuurgoudhaan', 'm', 'Z 4 .68 1 .18 c0a02c .95;Z 4.6 .7 .7 .14 c8aa30 .8', 'Z 4 .7 1.25 .24 c4a236 1;Z 4.7 .72 .8 .16 c8aa3c .8'), tk: 'v ee8a22 1 .62,.52 0,.56 -.7,.58 -1.3,.52 -1.3,1 0,1.1 .7,.9;v a9ada0 .85 .9,-.3 .3,-.1 -.6,.0 -1.3,-.05 -1.3,-.45 -.6,-.7 .3,-.62;l efeee6 1 1.04 .1 -1.35 .18 .17 .2 .07;l 17170f 1 .85 .4 -1.3 .4 .1 .15 .05;' + zacht('24241f', 1, .6, -.09, .45, .06, -.05) + ';' + zacht('24241f', 1, -.6, -.03, .5, .065, .02) + ';o f4f3ec .8 .05 -.23 .26 .05;' + zacht('3a3a32', .7, .55, -.52, .4, .035, .1) });
  Z('winterkoning', { tk: gelaat({ os: ['5c3c26', .75, .06, .8], wk: ['d6c19b', .95, .05, .07, 1.2, .18], ring: ['d6c19b', .2, .5, .1, .3, .5], meer: 's cdb48e .4 -.4 -.42 .6 .26;s 5c3c26 .3 -.2 .5 1 .2' }) });
  Z('cetti-s-zanger', { b: '6d4d38', w: '674733', t: '5f4231', m: ruil('cetti-s-zanger', 'm', '976e50', '8a6750'), tk: gelaat({ wang: ['8c7a68', .5], os: ['4c382a', .8, .055, .7], wk: ['b3aea2', .9, .06, .05, .8, .18], ring: ['cfc8bb', .35, .6, .1, .2, .5] }) });
  Z('waterspreeuw', { eye: '3a261a', snl: 15.5, bill: [.05, .027, '1f1c1a', .14], tk: ruil('waterspreeuw', 'tk', 'r e8e4dc .55', 'r e8e4dc .2') });
  // ── lijsters: donker oog, dunne oogring, baardstreep van losse veertjes in plaats van een lijn
  for (const id of 'zanglijster koperwiek grote-lijster kramsvogel beflijster zwartkeellijster vale-lijster grote-karekiet rode-rotslijster merel'.split(' ')) V(id, { eye: DONKER });
  Z('zanglijster', { oog: 1.05, m: ruil('zanglijster', 'm', 'q 2 3.8 .05 .3 43301e pijl 2.9 1.15', 'q 2.2 3.9 .02 .36 43301e pijl 3.6 1.05 .85', '3a2918 pijl 5 1', '3a2918 pijl 6 .92', 'dcb06e .75', 'dcb478 .8'), tk: 'r e8dcc0 .45 .6 .3 .35 .55;' + zacht('e8dcc0', .5, .55, .13, .4, .06, -.06) + ';s d8c6a2 .8 -.5 -.32 .55 .28;s 43301e .7 -.55 -.35 .6 .3 1;' + zacht('e8dcc0', .8, .2, -.46, .65, .09, .16) + ';' + zacht('4a3826', .65, .1, -.82, .55, .055, .5) });
  Z('koperwiek', { tk: gelaat({ voor: 'v 4c3c2a .8 .1,-.12 -.6,-.02 -1.2,-.1 -1.2,-.42 -.6,-.5 0,-.34;s 8a745a .6 -.55 -.25 .5 .2', os: ['362a1e', .95, .09, 1], wk: ['efe3c4', 1, .1, .13, 1.35, .23], ring: ['efe3c4', .1, .4, .1, .2, .5], meer: zacht('efe3c4', .95, .1, -.5, .9, .1, .13) + ';' + zacht('362a1e', .8, .05, -.76, .85, .07, .2) }) });
  Z('grote-lijster', { b: '8b7f68', w: '82755f', m: ruil('grote-lijster', 'm', 'bcb196 .6', 'aa9e84 .5'), tk: 'v e4dac2 .7 .8,-.15 .3,-.2 -.5,-.2 -1,-.3 -1,-.62 -.4,-.8 .4,-.7;r e8e0ca .4 .5 .3 .35 .55;' + zacht('5a4e3c', .7, -.85, -.36, .14, .28) + ';s 4c4030 .6 -.3 -.5 .5 .24 1;' + zacht('43382a', .45, .1, -.9, .5, .05, .5) });
  Z('kramsvogel', { tk: 'v 8b949c 1 .7,.1 .1,.1 -.5,-.1 -1.2,-.35 -1.6,-.4 -1.6,1 0,1.1 .8,.8;' + zacht('26221f', .95, .55, -.07, .5, .13, -.02) + ';' + zacht('3a3634', .6, -.35, -.12, .4, .1, .08) + ';s 2c2622 .6 0 .7 1 .3;s 5c646a .5 -.6 -.4 .6 .3;' + zacht('3a2c1e', .5, .15, -.78, .55, .06, .25) });
  Z('beflijster', { wm: 'f 0 .4 0 1 a8a49e .7;f .4 .72 0 1 d6d2ca 1;f .3 .72 .4 1 d2cec6 1;r .72 1 0 .4 3a3430;f .72 1 0 .4 d0ccc2 1', w: '46403a' });
  Z('zwartkeellijster', { b: '827d73', w: '777167', bill: [.06, .028, 'c0a04a/332e28'] });
  Z('vale-lijster', { b: '766149', w: '6e5942', tk: gelaat({ os: ['2c2824', .9, .09, .5], wk: ['ecebe4', 1, .065, .09, 1.05, .23], ring: ['ecebe4', .1, .5, .1, .1, .5], meer: zacht('ecebe4', .95, .3, -.25, .4, .055, .05) + ';s 5c6064 .5 -.6 -.3 .5 .24' }) });
  Z('grote-karekiet', { tk: gelaat({ voor: 's 5c4a34 .5 -.1 .7 1 .28', os: ['4f402d', .85, .075, .7], wk: ['e4d7b8', .95, .1, .06, .55, .21], ring: ['e4d8bc', .3, .6, 0, .3, .5] }) });
  Z('rode-rotslijster', { m: ruil('rode-rotslijster', 'm', 'r 4.85 6.5 .68 1 f0eee8', 'Z 5.9 .98 .8 .16 ece9e2 1'), wm: ruil('rode-rotslijster', 'wm', 'r .1 .28 .42 1 f0eee8;r .26 .42 .54 1 f0eee8', 'Z .12 1 .2 .3 ece9e2 .8') });
  Z('wielewaal', { vorm: { vb: .38, vm: .66 } });
  Z('kuifmees', { tk: ruil('kuifmees', 'tk', 's 2c2824 .8 -.2 .52 1.2 .34 .5', 'o 6e6a62 .45 -.15 .72 1 .2;s 38332e .6 -.1 .62 1 .28 2.4') });
  Z('beflijster', { hv: 'S 1 10 bdb8ae;T 0 3 8e887e;G 4 16 8a857c' });
  // ── tapuiten en roodstaarten: zachte wenkbrauw, witte voorhoofd op zijn plaats, zwarte keel vast aan de vleugel
  for (const id of 'tapuit paapje aziatische-roodborsttapuit stejnegers-roodborsttapuit izabeltapuit woestijntapuit bonte-tapuit oostelijke-blonde-tapuit gekraagde-roodstaart zwarte-roodstaart roodborsttapuit rosse-waaierstaart boomklever boomkruiper taigaboomkruiper pestvogel'.split(' ')) V(id, { eye: DONKER });
  Z('tapuit', { tk: 'v 191718 1 1.02,-.05 .6,.1 .1,.12 -.6,.02 -1.15,-.06 -1.2,-.36 -.75,-.46 -.2,-.24 .4,-.2 1,-.2;' + zacht('f3f0e8', 1, .1, .2, 1.1, .075, .03) + ';' + zacht('f1e3c6', .8, .25, -.55, .6, .22, .2) });
  Z('gekraagde-roodstaart', { tk: ruil('gekraagde-roodstaart', 'tk', 'v f1efe8 1 1.05,.1 .75,.3 .2,.36 -.4,.44 -.3,.6 .3,.74 .9,.6', 'v f1efe8 1 1.3,.05 .95,.12 .6,.28 .1,.3 -.5,.34 -.45,.44 .2,.56 .8,.56 1.3,.4') });
  Z('paapje', { tk: ruil('paapje', 'tk', 'l f4efe2 1 1 .14 -1.12 .2 .15 .15 .09', zacht('f2ecde', 1, .05, .22, 1.15, .1, .02), 'l f4efe2 1 .9 -.36 -1.3 -.84 .11 .2 -.05', zacht('f2ecde', 1, -.2, -.62, 1.15, .1, .22)) });
  Z('aziatische-roodborsttapuit', { tk: 'v f3ecdc .8 .9,-.4 .2,-.44 -.5,-.6 -.6,-1.2 .4,-1.3 1,-.8;' + gelaat({ wang: ['a88c66', .5], os: ['6a5640', .5, .06, .5], wk: ['f0e4cb', .85, .08, .08, 1.05, .2], meer: 's 5a4836 .6 0 .7 1.1 .24' }) });
  Z('stejnegers-roodborsttapuit', { tk: gelaat({ wang: ['80603e', .6], os: ['4c3a2a', .7, .07, .5], wk: ['ead5b2', .8, .07, .06, .85, .19], meer: 's 32261c .8 0 .7 1.1 .3;' + zacht('f3ead8', .75, .15, -.5, .7, .08, .16) }) });
  Z('izabeltapuit', { tk: gelaat({ voor: 'o ceab80 .6 -.5 -.3 .45 .22', os: ['3a2e24', .5, .05, .5, 1.9], wk: ['f3ead6', 1, .09, .05, .75, .2] }) });
  Z('woestijntapuit', { m: ruil('woestijntapuit', 'm', 'e 3.7 .5 .5 .22 191717', 'e 3.75 .5 .6 .26 191717;e 4.35 .5 .5 .13 191717'), tk: ruil('woestijntapuit', 'tk', 'l f2e8d2 1 .95 .16 -1.1 .2 .12 .1 .07', zacht('f2e8d2', .95, .05, .21, 1, .07, .02)) });
  Z('rosse-waaierstaart', { tk: gelaat({ os: ['4a3524', .95, .07, .9], wk: ['f3ead6', 1, .08, .09, 1.15, .2], meer: 'o f0e4cc .9 .15 -.24 .4 .09;' + zacht('6a5038', .5, .1, -.52, .55, .035, .15) }) });
  Z('boomkruiper', { tk: ruil('boomkruiper', 'tk', 'l e9e0cc .85 .55 .12 -1.08 .1 .06 .09 .06', zacht('e4dac4', .8, -.3, .17, .8, .06, .02)) });
  Z('taigaboomkruiper', { tk: ruil('taigaboomkruiper', 'tk', 'l f8f6ee 1 .98 .1 -1.35 .18 .16 .19 .07', zacht('f8f6ee', 1, -.15, .2, 1.2, .1, .02)) });
  Z('spreeuw', { m: ruil('spreeuw', 'm', 'q 4 7.8 .6 1 c2a874 punt 2.1 1.9 .95;q 5.6 7.9 .1 .5 cdb98e punt 1.9 2 .9', 'q 4 7.8 .6 1 cdb27c punt 2.3 1.6 1;q 5.3 7.9 .1 .56 ddcaa4 punt 2.3 1.5 1') });
  Z('pestvogel', { b: 'a38a7c', u: 'b39d90', k: ['op', .1, 'a07c6a'] });
  Z('gekraagde-roodstaart', { tk: ruil('gekraagde-roodstaart', 'tk', 'v f1efe8 1 1.3,.05 .95,.12 .6,.28 .1,.3 -.5,.34 -.45,.44 .2,.56 .8,.56 1.3,.4', 'v f1efe8 1 1.3,-.1 1,-.04 .72,.12 .3,.27 -.4,.33 -.36,.44 .2,.56 .7,.5 1.3,.36') });
  // ── vinken, mussen, gorzen en piepers: donker oog, wenkbrauwen zonder harde rand, en bij gorzen een ondersnavel die niet als een krop onder de kin uitsteekt
  for (const id of 'rietgors kneu vink goudvink kruisbek huismus ringmus putter groenling geelgors keep sijs barmsijs frater europese-kanarie roodmus grote-kruisbek witbandkruisbek dwerggors bosgors ortolaan cirlgors zwartkopgors witkopgors siberische-maskergors geelbrauwgors witkeelgors zanggors grijze-junco graspieper boompieper oeverpieper waterpieper grote-pieper duinpieper mongoolse-pieper roodkeelpieper siberische-boompieper witte-kwikstaart gele-kwikstaart grote-gele-kwikstaart'.split(' ')) V(id, { eye: DONKER });
  const zonder = (id, ...weg) => ruil(id, 'm', ...weg.flatMap(q => [q + ';', '']));
  for (const [id, l, h] of [['geelgors', .042, .04], ['dwerggors', .042, .03], ['bosgors', .048, .035], ['ortolaan', .05, .036], ['cirlgors', .042, .038], ['zwartkopgors', .055, .042], ['witkopgors', .043, .04], ['siberische-maskergors', .048, .036], ['geelbrauwgors', .047, .036], ['witkeelgors', .046, .036], ['zanggors', .046, .038], ['grijze-junco', .043, .035]]) V(id, { bill: [l, h, KIJK(id).bill[2], 0, 'vinkbek'] });
  Z('europese-kanarie', { bill: [.031, .034, '7a7060/5c5448', 0, 'vinkbek'], m: zonder('europese-kanarie', 'w .3 1.7 .76 1 dccc3c 1', 'l 1.2 .78 3.6 .74 .09 d9c93a'), tk: 'v d3bf3a .95 1.3,-.1 .95,.05 .5,.2 .3,.6 .75,.62 1.3,.4;' + zacht('d3bf3a', .95, -.25, .26, 1.1, .1, .03) + ';' + zacht('6c6a42', .6, -.05, .02, .6, .05, .03) });
  Z('kneu', { m: ruil('kneu', 'm', 'w 3.7 5.9 .06 .4 b9484c .8;f 3.8 5.8 .04 .4 e4b8aa .5', 'Z 4.4 .24 .9 .2 b04a50 .75;Z 5.2 .26 .9 .16 b8565a .55') });
  Z('vink', { m: ruil('vink', 'm', 'w 3 6 0 .5 c47a60 .7', 'w 3 6 0 .5 bd7057 .8'), wm: ruil('vink', 'wm', 'w .02 .21 0 1 fbfaf6 1;r .08 .21 0 1 fbfaf6', 'r .02 .235 0 1 fbfaf6', 'c9c092 .8', 'a8a27a .55', 'l .4 .02 .435 .92 .06 f1e8c0', 'l .4 .02 .435 .92 .075 f3ecd2'), hv: 'M 0 12 fbfaf6' });
  Z('appelvink', { bill: [.068, .062, 'e0cda8/8f8674', 0, 'noot'], b: '6b4a34' });
  Z('ringmus', { m: ruil('ringmus', 'm', 'e 2.4 .41 .42 .14 171411;', ''), tk: 'o 171411 1 -.52 -.42 .3 .2 .1;o 171411 1 -.5 -.42 .24 .17 .1' });
  Z('keep', { m: ruil('keep', 'm', 'w 0 6 0 .6 d6803c 1', 'w 0 6 0 .6 d07a38 1', 'w 5 8 0 .46 f9f5ec 1', 'Z 4.5 .2 1.1 .3 d07a38 .8;w 5.4 8 0 .46 f9f5ec 1'), hv: 'M 0 12 d8863e' });
  Z('sijs', { m: ruil('sijs', 'm', 'l 1 .76 3.5 .72 .1 d6d23c;', '', 'cdc936', 'bfbb3c'), tk: zacht('cbc542', .95, -.2, .22, 1, .1, .04) + ';' + zacht('4c5226', .7, -.05, .0, .7, .06, .03) });
  Z('barmsijs', { m: ruil('barmsijs', 'm', 'w 2.6 5.6 0 .46 d0607c .95', 'Z 3.6 .12 1.1 .34 c25a74 .85;Z 4.7 .2 1.2 .3 cc6e86 .7') });
  Z('frater', { m: ruil('frater', 'm', 'c99a62', 'c08a52', 'd2a46a', 'cc9450') + ';z .8 3.6 .7 1 3b2a1b 8 1.5 .9', bill: [.043, .034, 'd3b45c/8a744c', 0, 'priem'], tk: 'o cc9450 .8 .45 -.15 .7 .3;' + zacht('d8ae74', .6, -.1, .2, .9, .08, .03) + ';s 4a3422 .5 -.55 -.15 .5 .2' });
  Z('grote-kruisbek', { b: 'a04a2c', u: 'b85a36', m: ruil('grote-kruisbek', 'm', 'cc7238', 'c4643a') });
  Z('dwerggors', { m: zonder('dwerggors', 'e 1.42 .62 .3 .11 fbf6ea').replace('l .7 .87 3.6 .86 .1 1c1511', 'l .5 .84 3.6 .82 .13 1c1511'), tk: 'r fbf6ea .75 .85 .5 .6 .55;' + zacht('c08a5e', .7, .0, .24, .9, .06, .03) });
  Z('bosgors', { k: ['op', .035, '1a1513'], m: zonder('bosgors', 'l 1.3 .76 3.6 .76 .11 fcfaf4'), tk: zacht('fcfaf4', 1, -.55, .24, .95, .12, 0) });
  Z('cirlgors', { m: zonder('cirlgors', 'l .3 .755 3.5 .74 .085 e8d84a'), tk: zacht('d8c744', 1, -.1, .24, 1.15, .1, .02) });
  Z('witkopgors', { m: zonder('witkopgors', 'e 2.15 .45 .68 .11 f8f5ee', 'l 1.6 .56 2.9 .53 .03 1c1512', 'f 3.9 7.4 0 .52 f0dcc8 .85').replace('w 4 6 .04 .5 ab6038 .9', 'Z 4.6 .1 1 .46 a86544 .85;Z 5.6 .3 1.4 .24 b0704e .7'), tk: 'v f8f5ee .95 .15,-.3 -.5,-.18 -1,-.2 -1.05,-.36 -.5,-.5 .05,-.44;' + zacht('1c1512', .8, -.75, -.1, .6, .035, .04) });
  Z('geelbrauwgors', { m: zonder('geelbrauwgors', 'l .3 .765 1.9 .775 .1 eed93a', 'l 1.8 .775 3.6 .75 .1 f7f3ea'), tk: zacht('f7f3ea', 1, -.75, .24, .75, .09, .02) + ';' + zacht('dcc83c', 1, .35, .22, .62, .1, -.06) });
  Z('witkeelgors', { m: zonder('witkeelgors', 'l .3 .77 1.4 .765 .085 ecd22e', 'l 1.3 .765 3.5 .745 .085 f8f6f0').replace('r .25 2.5 0 .27 fbfaf6', 'r .25 2.9 0 .34 fbfaf6').replace('l .4 .3 2.6 .25 .03 2c2622', 'l .5 .37 2.7 .33 .03 2c2622'), tk: zacht('f8f6f0', 1, -.45, .24, 1, .1, .02) + ';' + zacht('dcc234', 1, .7, .17, .32, .1, -.12) });
  Z('zanggors', { m: zonder('zanggors', 'l .4 .755 3.5 .73 .09 aba69a'), tk: zacht('b0ab9f', .95, -.1, .23, 1.15, .1, .02) });
  for (const [id, c, st] of [['graspieper', 'ded3b0', .7], ['boompieper', 'e8d9ac', .85], ['grote-pieper', 'efe4ca', .95], ['mongoolse-pieper', 'e9d8b0', .85], ['oeverpieper', 'aea688', .5], ['waterpieper', 'f3eee2', 1], ['duinpieper', 'f3e7ce', .95], ['roodkeelpieper', 'c48460', .7], ['siberische-boompieper', 'f3ecd6', 1]]) Z(id, { m: KIJK(id).m.replace(/l \.\d+ \.7(35|3|45|4) \d\.\d \.7\d+ \.\d+ \w{6};/g, '').replace(/e 1\.42 \.62 \.\d+ \.1\d* \w{6};/, '').replace('l .3 .74 1.7 .755 .08 e8bd78;l 1.5 .755 3.4 .745 .085 f8f2de;', ''), tk: gelaat({ os: ['4a4030', .55, .055, .5], wk: [c, st, .07, .07, 1.05, .21], ring: [c, .35, .55, .1, .25, .5], meer: id[0] === 's' && zacht('dcae6a', .95, .6, .16, .4, .07, -.1) }) });
  Z('siberische-boompieper', { b: '66634d', w: '5d5842' });
  Z('witte-kwikstaart', { m: ruil('witte-kwikstaart', 'm', 'r 1.85 3.75 .74 1 151517', 'r 1.45 3.75 .8 1 151517;r 2.1 3.75 .72 1 151517') });
  Z('gele-kwikstaart', { m: zonder('gele-kwikstaart', 'l .3 .745 3.4 .73 .075 fbf8ee'), tk: zacht('fbf8ee', 1, -.05, .21, 1.1, .075, .02) });
  Z('grote-gele-kwikstaart', { m: zonder('grote-gele-kwikstaart', 'l .3 .74 3.2 .73 .06 fbf9f3'), tk: zacht('fbf9f3', 1, -.05, .21, 1, .06, .02) });
  Z('appelvink', { bill: [.06, .062, 'e0cda8/8f8674', 0, 'noot'] }); Z('frater', { tk: ruil('frater', 'tk', 'o cc9450 .8', 'o c89658 .5') }); Z('dwerggors', { tk: ruil('dwerggors', 'tk', 'r fbf6ea .75 .85 .5 .6 .55', 'r fbf6ea .55 .7 .35 .45 .5') }); Z('bosgors', { k: ['los', .034] }); Z('geelbrauwgors', { oogring: '241e1a' });
  Z('roodkeelpieper', { m: KIJK('roodkeelpieper').m.replace('w 4.6 6.4 0 .5 e4bd92 .8', 'Z 4.2 .1 1.2 .5 b8694a .85;w 4.9 6.4 0 .5 e4bd92 .8') });
  Z('duinpieper', { tk: gelaat({ os: ['4a3c2c', .7, .055, .6, 1.3], wk: ['f3e7ce', .95, .07, .07, 1.05, .21], ring: ['f3e7ce', .3, .5, .1, .2, .5] }) });
  Z('bosgors', { oogring: '241e1a' }); Z('cirlgors', { oogring: '2a2418' });
  // ── leeuweriken, sneeuw- en ijsgors, klauwieren en zwaluwen
  for (const id of 'veldleeuwerik boomleeuwerik grauwe-gors sneeuwgors ijsgors strandleeuwerik kuifleeuwerik kortteenleeuwerik kalanderleeuwerik klapekster grauwe-klauwier roodkopklauwier kleine-klapekster bruine-klauwier turkestaanse-klauwier daurische-klauwier'.split(' ')) V(id, { eye: DONKER });
  for (const [id, l, h] of [['grauwe-gors', .056, .05], ['sneeuwgors', .044, .038], ['ijsgors', .048, .04], ['kortteenleeuwerik', .045, .034], ['kalanderleeuwerik', .066, .052]]) V(id, { bill: [l, h, KIJK(id).bill[2], 0, 'vinkbek'] });
  const kopleeuw = (id, brauw, st, dik, lang, ring = .35) => Z(id, { m: KIJK(id).m.replace(/l \.\d+ \.7\d* \d(\.\d)? \.7\d* \.\d+ \w{6};/g, '').replace(/e 1\.42 \.62 \.32 \.115 \w{6};/, ''), tk: gelaat({ wk: [brauw, st, dik, dik, lang, .22], ring: [brauw, ring, ring + .15, .1, .2, .5] }) });
  kopleeuw('veldleeuwerik', 'e6d5b0', .9, .08, 1.1); kopleeuw('boomleeuwerik', 'f2e6c9', 1, .1, 1.5, .45); kopleeuw('grauwe-gors', 'c8ba9a', .7, .07, 1); kopleeuw('ijsgors', 'cfa877', .85, .1, 1.2, .3); kopleeuw('kuifleeuwerik', 'e2d4b4', .85, .08, 1); kopleeuw('kortteenleeuwerik', 'f3e8d0', 1, .1, 1.2); kopleeuw('kalanderleeuwerik', 'efe3c8', .95, .09, .9, .5);
  Z('veldleeuwerik', { k: ['los', .02], tk: KIJK('veldleeuwerik').tk + ';s 34281a .8 .1 .75 1.1 .3' });
  Z('ijsgors', { m: KIJK('ijsgors').m.replace('w 0 3.7 .2 1 c08e54 1', 'w 0 3.7 .2 1 b08a5c 1').replace('cb9a5e', 'b8946a') });
  Z('strandleeuwerik', { k: ['oor', .004, '171513'] });
  Z('kortteenleeuwerik', { m: ruil('kortteenleeuwerik', 'm', 'e 3.95 .43 .26 .1 3a2c1c', 'Z 3.95 .42 .34 .1 4a3a28 .8', 'w .4 2.7 .86 1 a86a3e .9', 'w .4 2.9 .82 1 a4693f .9') });
  Z('kalanderleeuwerik', { m: ruil('kalanderleeuwerik', 'm', 'e 3.75 .3 .5 .2 171310;w 3.3 4.2 .12 .42 171310 1', 'Z 3.7 .4 .3 .13 1b1612 1;Z 3.82 .28 .34 .13 1b1612 1;Z 3.95 .16 .3 .1 1b1612 .8') });
  for (const [id, c, r] of [['klapekster', '1d1d1f/333335', '1c1a1a'], ['roodkopklauwier', '26262a/4a4c52', '241c1a'], ['bruine-klauwier', '2a2626/5a5658', '2c2018'], ['turkestaanse-klauwier', '242022/444244', '201715'], ['daurische-klauwier', '4a3e38/6e6058', '3a2c22'], ['grauwe-klauwier', '19191b/333335', '151314']]) V(id, { oogring: r, bill: KIJK(id).bill.map((q, i) => i === 2 ? c : q) });
  for (const id of ['boerenzwaluw', 'huiszwaluw', 'oeverzwaluw', 'roodstuitzwaluw', 'rotszwaluw']) V(id, { eye: DONKER, pootl: id[0] === 'h' ? .036 : .03 });
  Z('huiszwaluw', { b: '191f33', m: ruil('huiszwaluw', 'm', '172140', '181e33', '1a2546', '1a2035') }); Z('boerenzwaluw', { b: '141d33', w: '161e33' }); Z('roodstuitzwaluw', { b: '1c2640', w: '1d253b', m: ruil('roodstuitzwaluw', 'm', '1e2c50', '1c2640', '1c2848', '1b243c') });
  { const m = KIJK('grote-bonte-specht').m; V('grote-bonte-specht', { m: m.replace('l .15 .4 3.4 .34 .1 161618', 'l .15 .42 3.5 .34 .13 161618') }); }
  Z('groene-specht', { b: '70784a', w: '6e7546', u: 'cfcdb4', m: ruil('groene-specht', 'm', 'cdd0ad', 'cbcab0', '717c3c', '6e7646', '9ca27c', '979c7e') });
  // ── spechten, kraaien en duiven
  Z('gaai', { b: '917568', u: 'b0958a', m: ruil('gaai', 'm', 'a98573', '9c8074', 'a37f6e', '957a6e', 'bf9a88', 'b2968a', 'cfb3a4', 'c4aea4') });
  Z('kauw', { bill: [.044, .046, '17171a/2e2e32', -.02, 'spits'], m: ruil('kauw', 'm', '484b54', '34363e') });
  Z('zwarte-kraai', { b: '141519', u: '16171b', w: '131419', m: ruil('zwarte-kraai', 'm', '2f323e', '282b36', '26272e', '1f2026') });
  Z('raaf', { b: '14151a', u: '16171b', w: '13141a', m: ruil('raaf', 'm', '353a4c', '2a2e3e', '2b2d36', '212329', '4a4e5e', '363a48') });
  Z('kleine-bonte-specht', { m: ruil('kleine-bonte-specht', 'm', 'l .4 .3 3.3 .24 .07 1b1a1b', '') });
  Z('holenduif', { m: KIJK('holenduif').m });
  // zomertortel: oranjebruine veren met een klein zwart hart, niet donker met een oranje randje; rode huid rond het oog
  Z('zomertortel', { b: 'a88c70', m: ruil('zomertortel', 'm', 'c 4.3 7 .56 1 1d1815 .62;f 4.3 7 .56 1 c58a55 1', 'c 4.3 7 .56 1 241c17 .36;f 4.3 7 .56 1 c08a58 1', 'e 1.42 .62 .2 .075 b5545a', 'e 1.42 .62 .3 .1 a8505a'), wm: ruil('zomertortel', 'wm', 'c 0 .72 .16 1 1d1815 .6', 'c 0 .72 .16 1 241c17 .36', 'b98a5c .9', 'c08e5e 1') });
  Z('halsbandparkiet', { m: ruil('halsbandparkiet', 'm', 'l 3 .68 3.35 .99 .055 d9909c', 'l 3.02 .5 3.5 .99 .1 d08a98') });
  Z('groene-bijeneter', { });
  // ── uilen: de ogen van een kerkuil zijn klein, de oortjes van een velduil zie je amper
  Z('kerkuil', { oog: .86 });
  Z('velduil', { k: ['oor', .002, '4a3420', 'd8bf90'] });
  Z('dwergooruil', { k: ['oor', .06, '6a5c4c'], oog: 1.06 });
  // ── baardman, buidelmees, staartmees
  Z('baardman', { eye: 'c9a044', tk: 'v 141414 1 .98,-.1 .5,.06 .14,-.14 .02,-.42 -.02,-.75 .06,-1.1 .24,-.8 .5,-.5 .8,-.34;o c6d0d8 .5 -.6 .25 .7 .25' });
  Z('buidelmees', { tk: 'v 6b3620 .95 .98,.3 .4,.42 -.3,.36 -.8,.18 -.6,.0 .4,.0 .98,0;v 14130f 1 1.0,.12 .5,.22 0,.26 -.7,.16 -1.35,.02 -1.35,-.28 -.7,-.42 0,-.38 .5,-.32 1,-.22' });
  Z('staartmees', { eye: DONKER, oogring: '3a2a22', m: ruil('staartmees', 'm', 'l 1.9 .84 4.3 .84 .22 1b191b', 'l 1.9 .8 4.3 .84 .15 1b191b;r .3 3.3 .93 1 f4f1ec', 'b98488', 'b08a88', 'd3a0a0 .95', 'd2aaa8 .75', 'cf9698 .9', 'cba09e .8'), wm: ruil('staartmees', 'wm', 'b98488', 'b08a88'), tk: 'l 1b191b 1 .55 .3 -1.6 .36 .1 .22 .1;s aaa4a0 .5 -.4 -.35 .6 .3' });
  // rotsduif: twee zwarte banden met een zachte rand
  Z('rotsduif', { wm: ruil('rotsduif', 'wm', 'l .3 .02 .36 .97 .07 2a2e35', 'l .3 .04 .36 .9 .1 343941', 'r .55 .58 .5 1 2a2e35', 'l .54 .12 .58 .97 .1 343941') });
  Z('kleine-bonte-specht', { tk: 'l 1b1a1b .95 .95 -.42 -1.55 -.82 .13 .19 .1' });
  // tortels: drie duidelijke zwarte streepjes met wit ertussen in de hals, een rode kale plek rond het oog
  const hals = (id, wit) => KIJK(id).m.replace(/;l 3\.\d+ \.[45]\d* 3\.\d+ \.8\d* \.02\d* [0-9a-f]{6}/g, '') + `;l 3.52 .46 3.44 .82 .032 ${wit};l 3.8 .48 3.72 .82 .032 ${wit}`;
  Z('zomertortel', { fly: '8c7a68 7f8a96 332c27', fm: 'c 0 .46 .46 1 241c17 .34;f 0 .46 .46 1 c08e5e .95;r .4 .86 .6 1 8f9aa6 .8;r 0 .5 .36 .5 98a2ac .6', oogring: '9c3f4a', m: hals('zomertortel', 'f4f4f6'), tk: 'r a04a54 .85 .7 .7 .9 .9 1' });
  Z('oosterse-tortel', { oogring: '9c3f4a', m: hals('oosterse-tortel', 'a9b8ca'), tk: 'r 9c4650 .6 .5 .5 .6 .6 .8' });
  // nachtzwaluw: ligt plat op tak of grond, de pootjes zie je niet; kop met zwarte schorstekening
  Z('nachtzwaluw', { pootl: .03, m: ruil('nachtzwaluw', 'm', 'w 1.4 3.2 .34 .62 6a4e36 .7;', ''), tk: 'o 6a4e36 .4 -.3 -.2 .8 .34;o 5a4030 .5 -.2 -.18 .6 .22;s 1c1611 .95 -.4 .8 1.2 .22;s 2f251c .7 -.5 -.3 .9 .5;s d8c4a0 .5 -.5 -.45 .8 .3' });
  Z('grote-bonte-specht', { tk: 'l 161618 .97 .95 -.44 -1.55 -.8 .15 .22 .1' });
  // kleine zangers: een kort priemsnaveltje met een echte basis, geen naald
  const BOS = 'tjiftjaf fitis fluiter bladkoning humes-bladkoning pallas-boszanger grauwe-fitis noordse-boszanger bruine-boszanger raddes-boszanger swinhoes-boszanger iberische-tjiftjaf bergfluiter balkanbergfluiter'.split(' ');
  for (const id of [...BOS, 'kleine-vliegenvanger', 'bonte-vliegenvanger', 'withalsvliegenvanger']) V(id, { bekm: [1, 1.32] });
  for (const [id, n] of [['bladkoning', 6.3], ['humes-bladkoning', 6.2], ['pallas-boszanger', 5.9], ['bruine-boszanger', 7.4], ['bergfluiter', 7.6], ['balkanbergfluiter', 7.7], ['kleine-vliegenvanger', 7.7]]) V(id, { snl: n });
  // hetzelfde voor rietzangers, sluipzangers, spotvogels, kleine grasmussen en roodstaarten
  for (const id of 'rietzanger waterrietzanger zwartkoprietzanger kleine-karekiet bosrietzanger struikrietzanger snor sprinkhaanzanger krekelzanger graszanger provenaalse-grasmus westelijke-baardgrasmus balkanbaardgrasmus kleine-zwartkop braamsluiper aziatische-woestijngrasmus gekraagde-roodstaart zwarte-roodstaart'.split(' ')) V(id, { bekm: [1, 1.28] });
  // velduil zit schuin op een paal of in het gras, niet rechtop als een bosuil
  Z('velduil', { vorm: { hel: 67 } }); Z('dwergooruil', { vorm: { hel: 76 } }); V('zwartkoprietzanger', { snl: 10.2 }); V('graszanger', { snl: 7.4 });
}
