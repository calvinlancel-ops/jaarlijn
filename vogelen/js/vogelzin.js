// Zinnen bij wat vogels uitspoken: ui.js toont ze de eerste keren dat je iets ziet. [kop, tekst, hoe vaak]
export const zinnen = kant => ({
  slok: v => ['Een vis door de hals', `Kijk ${kant(v.pos)} naar zijn hals. Hij kauwt niet: de vis glijdt heel naar beneden en je ziet de bobbel zakken.`, 2],
  koekoekei: v => ['Een koekoek legt een ei', `Kijk ${kant(v.pos)}, laag bij het riet. Ze ruilt een ei in het nest van een kleine karekiet en is zo weer weg.`, 3],
  koekoeksjong: v => ['Een koekoeksjong', `Kijk ${kant(v.pos)}, laag in het riet. De kleine karekiet voert een jong dat veel groter is dan hijzelf.`, 4],
  pestvogels: v => ['Pestvogels', `Een hele groep eet bessen, ${kant(v.pos)}. Ze komen uit Scandinavië en zijn niet schuw.`, 3],
  ransuilen: v => ['Slapende ransuilen', 'In deze boom zit een hele groep. Ze slapen hier elke winterdag en vliegen pas uit als het donker wordt. Onder de boom liggen hun braakballen.', 3],
  visarend: v => ['Een visarend duikt', `Hij stort zich ${kant(v.pos)} in het water. Let op zijn poten: straks heeft hij een vis vast, met de kop naar voren.`, 3],
  zwaluwdraad: v => ['Zwaluwen op de draad', `Kijk ${kant(v.pos)}. Honderden boerenzwaluwen verzamelen zich voor de reis naar Afrika. Nog even en ze zijn weg.`, 2],
  legedraad: v => ['De draad is leeg', 'Hier zaten honderden zwaluwen. Vannacht zijn ze vertrokken naar Afrika.', 2],
  plukkendesperwer: v => ['Een sperwer met prooi', `Kijk ${kant(v.pos)}, in het gras. Hij schermt zijn vangst af met zijn vleugels. Kom je dichterbij, dan is hij weg.`, 3],
  bel: v => [`${v.sp.naam} op warme lucht`, `Kijk ${kant(v.pos)} omhoog. Hij draait rondjes zonder te slaan en zeilt straks kilometers ver weg.`, 3],
  pesten: v => ['Ruzie in de lucht', `Kijk ${kant(v.pos)} omhoog. Kraaien jagen een ${v.sp.klein} weg.`, 5],
  schuilen: v => ['Schuilen voor de regen', `${v.sp.cm > 60 ? `De ${v.sp.klein} trekt zijn kop in` : `${v.sp.naam === 'Huismus' ? 'De mussen' : 'Kleine vogels'} kruipen diep in de struiken`}, ${kant(v.pos)}.`, 2],
  laagzwaluw: v => ['Zwaluwen laag over het water', `Bij regen vliegen de insecten laag. Kijk ${kant(v.pos)}.`, 2],
});
