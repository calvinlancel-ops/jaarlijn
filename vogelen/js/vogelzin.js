// Zinnen bij wat vogels uitspoken: ui.js toont ze de eerste keren dat je iets ziet. [kop, tekst, hoe vaak]
export const zinnen = kant => ({
  koekoekei: v => ['Een koekoek legt een ei', `Kijk ${kant(v.pos)}, laag bij het riet. Ze ruilt een ei in het nest van een kleine karekiet en is zo weer weg.`, 3],
  koekoeksjong: v => ['Een koekoeksjong', `Kijk ${kant(v.pos)}, laag in het riet. De kleine karekiet voert een jong dat veel groter is dan hijzelf.`, 4],
  pestvogels: v => ['Pestvogels', `Een hele groep eet bessen, ${kant(v.pos)}. Ze komen uit Scandinavië en zijn niet schuw.`, 3],
  ransuilen: v => ['Slapende ransuilen', 'In deze boom zit een hele groep. Ze slapen hier elke winterdag en vliegen pas uit als het donker wordt. Onder de boom liggen hun braakballen.', 3],
  bel: v => [`${v.sp.naam} op warme lucht`, `Kijk ${kant(v.pos)} omhoog. Hij draait rondjes zonder te slaan en zeilt straks kilometers ver weg.`, 3],
  pesten: v => ['Ruzie in de lucht', `Kijk ${kant(v.pos)} omhoog. Kraaien jagen een ${v.sp.naam.toLowerCase()} weg.`, 5],
  schuilen: v => ['Schuilen voor de regen', `${v.sp.cm > 60 ? `De ${v.sp.naam.toLowerCase()} trekt zijn kop in` : `${v.sp.naam === 'Huismus' ? 'De mussen' : 'Kleine vogels'} kruipen diep in de struiken`}, ${kant(v.pos)}.`, 2],
  laagzwaluw: v => ['Zwaluwen laag over het water', `Bij regen vliegen de insecten laag. Kijk ${kant(v.pos)}.`, 2],
});
