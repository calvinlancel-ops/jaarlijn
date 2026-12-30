// De latere zijverhalen: olie op het strand. Zelfde schrijfwijze als verhaaltekst.js.
// t: 'eigen' is een stap waarvan zijwereld.js laat zien wat er te doen is (soort zegt welke). op: een vaste plek uit zijwereld.js, staan: wie er nog meer bij staan, onthoud: wat er daarna in je boekje staat.
import { STAPPEN } from './verhaaltekst.js';
/* ben je in de hoofdlijn voorbij deze stap, en niet net bezig met het slot? */ const na = (v, h, id) => v.h > 5 || v.h === h && v.s > STAPPEN[h].findIndex(q => q.id === id);
const WINTER = [11, 12, 1, 2];

// ───── wat je vindt op het strand: [naam, leeft hij nog, scène] ─────
export const OLIE = {
  zeekoet: async z => { await z.vertel('Een zeekoet. Bruin van boven, en zijn buik hoort wit te zijn. Hij wil weglopen en valt voorover.'); await z.kies(['(de handdoek over hem heen)']); await z.vertel('Hij wordt meteen stil. Door de handdoek voel je zijn hart, zo snel als een horloge dat achterloopt en het wil inhalen.'); },
  alk: async z => { await z.vertel('Een alk. Zwart met wit, en een dikke snavel met een wit streepje erover. Hij hapt naar de handdoek en laat niet meer los.'); await z.kies(['(hem laten bijten, en optillen)']); await z.vertel('In de doos bijt hij nog steeds. Riet zegt dat dat een goed teken is.'); },
  'zwarte-zee-eend': async z => { await z.vertel('Een zwarte zee-eend, een vrouwtje. Donkerbruin, met een lichte wang. Ze ligt op haar zij. Deze is er niet meer.'); await z.kies(['(opschrijven: zwarte zee-eend, dood)']); await z.vertel('Het zijn maar een paar woorden. Je schrijft ze zo netjes mogelijk op.'); },
  'jan-van-gent': async (z, v) => {
    await z.vertel('Een jan-van-gent. Van dichtbij is hij zo groot als een gans. Zijn borst is zwart van de olie. Hij kijkt je aan, en zijn snavel gaat open.'); const a = await z.kies(['(van achteren, en eerst de snavel)', '(om hulp roepen)']);
    if (!a) await z.vertel('Met de handdoek om je hand pak je zijn snavel vast. Niet dichtknijpen, want daar ademt hij door. De rest is vleugel, en nog meer vleugel. Hij weegt drie kilo.');
    else if (v.k.olie === 'samen') await z.vertel('Samira komt van links, Bram van rechts. Zij pakt de snavel, hij de vleugels. Niemand zegt iets, tot de doos dicht is. “Goed zo,” zegt Samira. Het is niet duidelijk tegen wie.');
    else await z.vertel('Samira komt aanrennen. Zij pakt de snavel, jij de vleugels. “Niet dichtknijpen,” hijgt ze. “Een jan-van-gent ademt door zijn bek.”');
  },
  roodkeelduiker: async z => { await z.vertel('Een roodkeelduiker. Grijs en slank, met een snavel die een beetje omhoog wijst. In de winter is zijn keel niet rood. Op land kan hij niet eens staan, zijn poten zitten helemaal achteraan.'); await z.kies(['(hem heel voorzichtig optillen)']); await z.vertel('Hij is licht. Te licht. Je doet de doos extra zacht dicht.'); },
};
const rietStrand = { wie: 'riet', scene: async z => {
  await z.zeg('Loop langs de vloedlijn. Je zoekt iets zwarts dat stil ligt. Het lijkt op zeewier, tot het je aankijkt.');
  await z.tot(() => z.geraapt() > 0);
  await z.zeg('Mooi. Deksel dicht, en niet meer gluren. Van elke keer dat jij kijkt, schrikt hij.');
  await z.stil(4);
  await z.zeg('Zeekoeten zitten de hele winter op open zee. Ze komen alleen aan land om te broeden, op een rots in Schotland. Of als er iets mis is.');
  const a = await z.kies(['Hoeveel redden het?', 'Waarom doe je dit eigenlijk?']);
  await z.zeg(a ? 'Omdat ik het niet kan laten liggen. Dat is geen goede reden, maar wel een sterke.' : 'Van de tien misschien vier. Daarom tel ik ze één voor één, en niet per tien.');
  await z.tot(() => z.geraapt() > 2);
  await z.zeg('Weet je wat ze zelf doen? Poetsen. De hele dag, tot het schoon is. En dan slikken ze het in.');
  await z.zeg('Dus elke doos die nu dicht zit, is er een die even niet poetst.');
} };

export const ZIJ2 = {
  olie: { naam: 'Olie op het strand', wie: 'Riet', mens: 'riet', vroeg: 4, als: v => na(v, 4, 'bram2'), loon: 250,
    einde: v => v.k.olie === 'samen' ? 'Met de lijst van Samira en de foto’s van Bram vond de kustwacht het schip terug. De kapitein kreeg een boete, lager dan je zou willen. Er spoelt dit jaar minder aan. Riet bewaart de dozen toch.' : 'Het schip is nooit gevonden. De lijst en de foto’s kwamen los van elkaar binnen, en niemand legde ze naast elkaar. Maar op zee zwemmen acht vogels met een ring van Riet.', stappen: [
    { id: 'ol1', t: 'praat', wie: 'riet', bij: 'dorp', maanden: WINTER, naar: 11, lang: 'Riet staat bij de opvang en is aan het bellen. Ze zwaait dat je moet komen.', onthoud: 'Er drijft olie op zee. Na de storm van vannacht spoelen er vogels aan op Strand Zilt. Riet heeft iedereen nodig.', scene: async z => {
      await z.zeg('Goed dat je er bent. Een visser belde. Er drijft olie, een mijl of tien uit de kust.'); await z.zeg('Een schip heeft in het donker zijn tanks gespoeld. Dat mag niet. Het gebeurt toch.');
      const a = await z.kies(['Komt het hierheen?', 'Wat doet olie met een vogel?']);
      await z.zeg(a ? 'Eén veeg op zijn borst is genoeg. Dan lekt zijn verenpak, als een regenjas met een gat. Hij krijgt het koud, en dan komt hij aan land.' : 'De wind draait naar het noordwesten, en vannacht wordt het storm. Dus ja.');
      await z.zeg('Morgenvroeg liggen ze op Strand Zilt. En dit kan ik niet alleen.'); await z.zeg('Ik heb Samira gebeld, en Bram. Die twee zeggen nog geen goedendag tegen elkaar, sinds dat gedoe met de plevier. En Harm, want Harm heeft een schuur.');
      const b = await z.kies(['Ik kom ook.', 'Gaat dat goed, die drie bij elkaar?']); await z.zeg(b ? 'Nee. Maar een vogel vraagt niet wie de doos vasthoudt.' : 'Dat wist ik al. Je naam staat al op een doos.'); await z.zeg('Trek iets aan wat vies mag worden. En breng handdoeken mee.'); z.ochtend(); } },
    { id: 'ol2', t: 'praat', wie: 'riet', bij: 'strand', op: '@olie', staan: () => ({ samira: '@olie', bram: '@olie' }), kort: 'Ga naar Riet op het strand', lang: 'De storm is voorbij. Riet staat op Strand Zilt, met dozen en handdoeken.', onthoud: 'Handdoek over de vogel, vleugels tegen zijn lijf, snavel weg van je gezicht, en dan in een doos. Niet wassen: eerst moet hij warm worden en eten. Ook de dode tel je.', scene: async (z, v) => {
      await z.zeg('Daar ben je. Luister goed, want ik heb geen tijd om het twee keer te zeggen.'); await z.zeg('Handdoek over zijn kop. In het donker wordt een vogel rustig. Vleugels tegen zijn lijf, en zijn snavel ver van je gezicht.');
      const a = await z.kies(['Wassen we ze hier?', 'Moeten ze terug naar zee?']); await z.zeg(a ? 'Nee! Daar komen ze juist vandaan, omdat ze het koud hebben. Eerst warm, dan eten, en dan pas in bad.' : 'Nee. Dat wil iedereen, en daar gaan ze dood aan. Eerst warm worden. Dan eten. Dan pas in bad.');
      await z.zeg('De dode schrijf je ook op, en welke soort het is. Alleen dan weet iemand hoe groot dit is.'); await z.vertel('Links staat Samira. Rechts staat Bram. Er zit een half voetbalveld tussen, en ze kijken allebei naar de zee.');
      await z.zeg('Eén heb ik er hier nodig, en één bij Harm in de schuur. Of ik zet ze allebei hier. Wat denk jij?'); const b = await z.kies(['Zet ze samen op het strand.', 'Samira hier, Bram naar Harm.']); z.zet(() => { v.k.olie = b ? 'apart' : 'samen'; });
      await z.zeg(b ? 'Verstandig. Dan heb ik vanavond alleen vogels om op te lappen.' : 'Samen? Jij durft. Nou ja, dan hebben ze tenminste iets om vast te houden.'); await z.zeg('Kom, ik loop met je mee.'); } },
    { id: 'ol3', t: 'eigen', soort: 'olie', n: 5, bij: 'strand', staan: v => ({ samira: '@olie', bram: v.k.olie === 'apart' ? '@schuur' : '@olie' }), kort: 'Raap de vogels op', lang: 'Langs de vloedlijn van Strand Zilt liggen vijf vogels. Loop ernaartoe en doe ze in een doos. Leeft er een niet meer, schrijf hem dan op. De pijl wijst steeds naar de dichtstbijzijnde.', mee: rietStrand },
    { id: 'ol4', t: 'samen', wie: 'samira', bij: 'strand', op: '@olie', staan: v => ({ bram: v.k.olie === 'apart' ? '@schuur' : '@olie' }), doel: 'polder', r: 60, knop: 'Breng de dozen weg met Samira', kort: 'Breng de dozen met Samira naar Harm', lang: 'Samira heeft de dozen op een karretje gezet. Haal haar op en ga samen naar de Gruttopolder, met de auto, op de fiets of te voet. Daar wacht Harm met een warme schuur.', scene: async (z, v) => {
      await z.zeg('Rustig aan, alsjeblieft. Elke hobbel voelen zij ook.'); await z.stil(5);
      if (v.k.olie === 'samen') { await z.zeg('Bram heeft een half uur een alk vastgehouden. Met blote handen, want zijn handschoenen had hij aan mij gegeven.'); await z.zeg('Ik had daar niet om gevraagd. Dat wil ik even gezegd hebben.'); }
      else { await z.zeg('Het was goed dat Bram naar Harm ging. Ik had anders iets gezegd waar ik nu spijt van had.'); await z.zeg('Maar hij was wel de enige die aan kruiken dacht. Twaalf stuks. Hij heeft de hele supermarkt leeggekocht.'); }
      const a = await z.kies(['Dat is aardig van hem.', 'Is hij nog steeds een ramp?'], { std: 0 }); await z.zeg(a ? 'Ja. Maar wel een ramp waar je iets aan hebt.' : 'Ja. Dat is het vervelende.'); await z.stil(7);
      await z.zeg('Weet je wat ik het ergste vind? Dat schip vaart gewoon door. De kapitein zit nu aan zijn soep.'); await z.zeg('Daarom tel ik. Met een getal kun je iemand opbellen. Met alleen een vogel in je armen kun je alleen maar boos zijn.');
      await z.tot(() => z.ver() < 170); await z.zeg('Daar is het. Praat jij met Harm? Ik draag.'); } },
    { id: 'ol5', t: 'praat', wie: 'harm', bij: 'polder', staan: () => ({ samira: '@schuur', bram: '@schuur' }), lang: 'Harm heeft zijn schuur leeggeruimd.', scene: async (z, v) => {
      await z.zeg('De kalveren staan buiten, onder het afdak. Die kunnen daartegen.'); await z.zeg('Drie warmtelampen, stro en kranten. En een emmer sprot, want Riet zei vis. Weet jij wat sprot kost?');
      const a = await z.kies(['Dank je, Harm.', 'Waarom doe je dit eigenlijk?']); await z.zeg(a ? 'Voor Riet. Niet voor die vogels. … Nou ja. Die ene met dat streepje op zijn snavel, die kijkt als mijn oude hond.' : 'Niet bedanken. Straks wil iedereen een schuur.');
      await z.zeg(v.k.olie === 'samen' ? 'Die twee van jou staan in mijn schuur te kibbelen over een lamp. Ze praten dus. Dat is winst.' : 'Die Bram heeft twee linkerhanden. Maar hij vraagt tenminste welke kant van de doos boven moet.'); await z.vertel('In de schuur is het warm en donker. Ergens krabbelt iets tegen karton. Niemand praat hard.');
      await z.zeg('Nu moeten ze slapen. Kom morgen terug. En doe de deur dicht, het is hier geen kerk.'); z.ochtend(); } },
    { id: 'ol6', t: 'praat', wie: 'riet', bij: 'polder', op: '@schuur', staan: () => ({ samira: '@schuur', bram: '@schuur' }), kort: 'Ga naar Riet bij Harms schuur', lang: 'Riet heeft bij de vogels gewaakt. Ze staat in de Gruttopolder, met een schort voor.', onthoud: 'Een vogel die zelf eet, is sterk genoeg voor een bad: warm water, afwasmiddel, en spoelen tot de druppels van hem af rollen.', scene: async (z, v) => {
      await z.zeg('Ze eten! Sprot, uit de hand. Wie eet, die mag in bad.'); await z.zeg('De duiker niet. Die is vannacht gegaan. Hij was te licht, dat had jij ook al gevoeld.');
      const a = await z.kies(['Dat had ik zo graag anders gehad.', '(even niets zeggen)']); if (a) await z.vertel('Riet zegt ook even niets. Dan geeft ze je een schort.'); else await z.zeg('Ik ook. Elke keer. Je wordt er niet beter in, en dat is maar goed ook.');
      await z.zeg('Warm water, afwasmiddel, en met z’n tweeën per vogel. Eén houdt vast, één wast. En dan spoelen tot de druppels van hem af rollen. Wie doet de zeekoet?'); const b = await z.kies(['Bram houdt vast, Samira wast.', 'Ik houd vast, jij wast.']); z.zet(() => { v.k.bad = b ? 'jij' : 'zij'; });
      if (b) { await z.vertel('Het water wordt zwart, en daarna grijs. De zeekoet bijt in je mouw en laat niet meer los.'); await z.zeg('Goed zo. Boze vogels gaan niet dood.'); }
      else { await z.vertel('Het water wordt zwart, en daarna grijs. “Niet knijpen,” zegt Samira. “Ik knijp niet,” zegt Bram. Na een half uur zijn ze net zo nat als de zeekoet.'); await z.vertel('En dan lacht er iemand. Je weet niet zeker wie.'); }
      await z.zeg('Nu nog een tijdje zwemmen in schoon water, tot zijn veren weer dicht zijn. Dan mag hij naar huis. Kom je kijken?'); z.ochtend(); } },
    { id: 'ol7', t: 'eigen', soort: 'zee', bij: 'strand', staan: () => ({ riet: '@zee', samira: '@zee', bram: '@zee', harm: '@zee' }), kort: 'Laat de vogels vrij op Strand Zilt', lang: 'Iedereen staat aan de rand van het water. Vijf vogels zijn vanochtend al gegaan. De laatste drie dozen zijn voor jou. Loop ernaartoe en doe ze open.' },
    { id: 'ol8', t: 'praat', wie: 'riet', bij: 'strand', op: '@zee', staan: () => ({ samira: '@zee', bram: '@zee', harm: '@zee' }), kort: 'Praat met Riet op het strand', lang: 'Riet staat nog aan het water. Ze kijkt ze na.', scene: async (z, v) => {
      await z.zeg('Niet één keer omgekeken. Zo hoort het.'); await z.zeg('Drieëntwintig vonden we er, met z’n allen. Veertien leefden nog. En vandaag gaan er acht terug.');
      const a = await z.kies(['Redden ze het, op zee?', 'Acht is veel.']); await z.zeg(a ? 'Voor wie erbij staat wel. Voor de zee is het niets. Ik houd het maar bij wie erbij staat.' : 'Ik weet het niet. Niet allemaal, denk ik. Ze hebben een ring om. Misschien hoor ik ooit iets.');
      await z.zeg(v.k.olie === 'samen' ? 'Samira en Bram hebben samen een lijst gemaakt. Haar getallen, zijn foto’s. Die gaat vanavond naar de kustwacht.' : 'Samira heeft een lijst opgestuurd. En Bram zijn foto’s. Ze deden het op dezelfde dag, en ze weten het niet van elkaar. Zeg jij het? Ik niet.'); await z.vertel('Harm staat een eind van het water af, met zijn handen in zijn zakken. “Die met dat streepje,” zegt hij. “Zag je hem? Die ging als eerste.”');
      const b = await z.kies(['Volgende keer kom ik weer.', 'Hopelijk is er geen volgende keer.']); await z.zeg(b ? 'Dat hoop ik elk jaar. Maar ik gooi de dozen niet weg.' : 'Dat weet ik. Ik laat je naam op die doos staan.'); z.band('riet', 1); } }] },
};
