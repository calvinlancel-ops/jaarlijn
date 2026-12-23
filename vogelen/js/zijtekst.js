// Zijverhalen na de hoofdlijn: Harm, Samira en Bram hebben elk nog iets van zichzelf. Zelfde schrijfwijze als verhaaltekst.js.
const WEIDE = ['grutto', 'kievit', 'tureluur', 'scholekster', 'veldleeuwerik', 'gele-kwikstaart', 'graspieper', 'slobeend', 'wulp', 'watersnip', 'krakeend', 'witte-kwikstaart', 'kemphaan'];
const NACHT = ['nachtzwaluw', 'bosuil', 'ransuil', 'steenuil', 'kerkuil', 'velduil', 'oehoe', 'houtsnip'];
export const ZIJ = {
  harm: { naam: 'Harms dochter', wie: 'Harm', loon: 200, einde: 'Fenna telt nu elk voorjaar de nesten in de Gruttopolder. Harm maait eromheen, en doet niet meer alsof hij dat niet doet.', stappen: [
    { id: 'zh1', t: 'praat', wie: 'harm', kort: 'Praat met Harm', lang: 'Harm staat bij de polder en wil iets kwijt.', scene: async (z, v) => {
      await z.zeg('Goed dat je er bent. Het gaat over mijn dochter. Fenna, ze is veertien.'); await z.zeg('Ze wil het land later overnemen. Maar dan anders dan ik, zegt ze. Met de vogels voorop.');
      const a = await z.kies(['Wat vind je daarvan?', 'Slim kind.', 'Kan dat, een boerderij met vogels voorop?']);
      await z.zeg(['Eng. En ik ben er trots op, maar dat zeg ik alleen tegen jou.', 'Ja. Dat heeft ze niet van mij.', 'Kees zei altijd: het kan, als je maar weet wat er zit.'][a]); if (a === 1) z.band('harm', 1);
      await z.zeg('Alleen, ze wil weten hoe je telt. En ik kan alleen koeien tellen. Jij hebt het van Kees. Doe het haar eens voor.'); } },
    { id: 'zh2', t: 'tel', n: 4, ids: WEIDE, wat: 'weidevogels', bij: 'polder', maanden: [3, 4, 5, 6, 7], naar: 5, lang: 'Fenna loopt mee en schrijft op. Bekijk vier soorten weidevogels door je kijker, in en om de Gruttopolder.' },
    { id: 'zh3', t: 'foto', vers: 1, ids: WEIDE, ster: 3, bij: 'polder', maanden: [3, 4, 5, 6, 7], naar: 5, kort: 'Nieuwe foto van een weidevogel, 3 sterren', lang: 'Fenna wil een foto voor boven haar bureau. Maak een nieuwe foto van een weidevogel van minstens drie sterren.' },
    { id: 'zh4', t: 'praat', wie: 'harm', lang: 'Laat Harm zien wat Fenna heeft opgeschreven.', scene: async (z, v) => {
      await z.zeg('Ze heeft een schrift gekocht. Op de voorkant staat: jaar één.'); await z.vertel('Harm haalt een schrift uit zijn overall. Nette rijtjes. Onderaan een tekening van een grutto, met veel te lange poten.');
      const a = await z.kies(['Die poten kloppen bijna.', 'Kees begon ook met jaar één.']); await z.zeg(a ? 'Ja. Dat dacht ik ook, toen ik het zag.' : 'Zeg dat maar niet hardop. Ze heeft er een avond op gezeten.');
      await z.zeg(v.k.polder === 'heel' ? 'Het land is nu reservaat. En straks is er iemand die erop past. Dat is meer dan ik had durven vragen.' : 'De helft van het land zijn we kwijt. Maar op de andere helft past straks iemand die het snapt.'); await z.zeg('Hier. Voor je tijd. En neem een kaas mee, die staat al bij de deur.'); } }] },
  samira: { naam: 'De nachtronde', wie: 'Samira', loon: 200, einde: 'Samira loopt haar nachtronde niet meer alleen. Elke eerste vrijdag van de maand gaan er twintig mensen mee, zonder lamp.', stappen: [
    { id: 'zs1', t: 'praat', wie: 'samira', lang: 'Samira wil je iets vragen. Ze is te vinden bij de duinen.', scene: async (z, v) => {
      await z.zeg('Kun je slapen als het volle maan is? Ik niet. Dan loop ik mijn ronde.'); await z.zeg('Volgens het kantoor is dat zonde van de uren. Er zit ’s nachts toch niets, schreven ze.');
      const a = await z.kies(['Dat meen je niet.', 'Dan laten we zien wat er zit.']); await z.zeg(a ? 'Kijk. Daarom vraag ik het aan jou.' : 'Zwart op wit. Ik heb hem boven de koffiemachine gehangen.'); if (a) z.band('samira', 1);
      await z.zeg('Help me met een lijst van één nacht. Begin met iets dat roept in het donker. En kijk dan op de plaat wie daar ligt te slapen.'); } },
    { id: 'zs2', t: 'nacht', ids: NACHT, kort: 'Vind of hoor een nachtvogel', bij: 'heide', lang: 'Ga in het donker op pad en breng een nachtvogel in beeld of herken zijn roep. Uilen, een houtsnip, een nachtzwaluw: alles telt. Op de Stuifheide en in het bos maak je veel kans.' },
    { id: 'zs3', t: 'dier', soort: 'zeehond', r: 110, kort: 'Bekijk de zeehonden op de plaat', bij: 'wad', lang: 'Ga bij laag water naar het wad en kijk naar de zandplaten langs de geul. Bovenin zie je wanneer het laagwater is. Blijf op afstand.' },
    { id: 'zs4', t: 'praat', wie: 'samira', lang: 'Breng je lijst naar Samira.', scene: async (z, v) => {
      await z.vertel('Je geeft haar je briefje. Ze leest het twee keer.'); await z.zeg('Eén nacht. En dan zeggen zij dat er niets zit.');
      const a = await z.kies(['Stuur het op.', 'Neem ze een keer mee.']); await z.zeg(a ? 'De directeur, om drie uur ’s nachts, op de heide. Weet je wat? Dat ga ik doen.' : 'Met een foto van de zeehonden erbij. Die durven ze niet weg te gooien.'); if (a) z.band('samira', 1);
      await z.zeg('Weet je, ik ben boswachter geworden door één uil. Ik was zeven en ik mocht opblijven. Dat gun ik iedereen.'); } }] },
  bram: { naam: 'Zonder camera', wie: 'Bram', loon: 200, einde: 'Bram maakt nu filmpjes van tien minuten waarin bijna niets gebeurt. Hij heeft minder volgers. Ze blijven wel tot het eind kijken.', stappen: [
    { id: 'zb1', t: 'praat', wie: 'bram', lang: 'Bram zit op Strand Zilt, zonder zijn camera.', scene: async (z, v) => {
      await z.zeg('Hé. Nee, ik film niet. De accu ligt thuis. Expres.'); await z.zeg(v.k.bram === 'openbaar' ? 'Toen jij me voor schut zette, was ik boos. Twee weken. Daarna niet meer.' : 'Sinds die arend kijk ik anders naar mijn eigen filmpjes. Ik zie vooral mezelf.');
      const a = await z.kies(['Wat wil je dan doen?', 'En je volgers?']); await z.zeg(a ? 'Die zijn er morgen ook nog. Of niet. We zien wel.' : 'Kijken. Gewoon kijken. Alleen, ik weet niet hoe dat moet. Lach niet.');
      await z.zeg('Jij kunt stilzitten. Ik niet. Doe het voor: een minuut op één plek, niks doen. Ik ga naast je staan.'); } },
    { id: 'zb2', t: 'stil', n: 45, kort: 'Sta stil op het strand', bij: 'strand', lang: 'Ga naar Strand Zilt en blijf drie kwart minuut op één plek staan. Rondkijken mag, lopen niet.' },
    { id: 'zb3', t: 'duel', kort: 'Vind de vogel eerder dan Bram', lang: 'Eén keer nog, om het af te leren: wie ziet de zeldzame vogel het eerst? De plek staat op je kaart.' },
    { id: 'zb4', t: 'praat', wie: 'bram', lang: 'Je hebt gewonnen. Ga naar Bram op Strand Zilt.', scene: async (z, v) => {
      await z.zeg('Eerlijk gewonnen. En weet je wat gek is? Ik vond het niet erg. Ik stond naar een meeuw te kijken en vergat de tijd.');
      const a = await z.kies(['Wat voor meeuw?', 'Dat is hoe het begint.']); await z.zeg(a ? 'Dat zei Kees ook, toen ik hem sprak in de hut. Precies die woorden.' : 'Dat weet ik dus niet! Ik heb er een uur naar gekeken en ik weet het niet. Geweldig toch?'); if (a) z.band('bram', 1);
      await z.zeg('Ik blijf wel achter zeldzame vogels aan gaan, hoor. Dus kijk uit. Ik ben sneller dan ik eruitzie.'); } }] },
};
