// Gesprekken voor onderweg: iemand loopt of rijdt een stuk mee na een gesprek uit het verhaal. Zelfde schrijfwijze als verhaaltekst.js.
// z.stil(s) is even niets zeggen, z.tot(f) wacht tot iets waar is. Wie bij z.kies() niets kiest, krijgt keuze std.
export const harmMee = { wie: 'harm', scene: async z => {
  await z.zeg('Ik loop een stukje mee. Dan zie je tenminste waar het over gaat.');
  await z.stil(5);
  await z.zeg('Dat lage stuk daar. Daar had Kees zijn stokjes staan. Bamboe, met een wit lapje. Mijn vader maaide ze eerst gewoon om.');
  const a = await z.kies(['En later niet meer?', 'Wat vond Kees daarvan?']);
  await z.zeg(a ? 'Niks. Hij zette ze weer rechtop. Elke keer. Daar kan geen boer tegenop.' : 'Later stapte hij van de trekker om ze te verzetten. Hij keek wel eerst of niemand het zag.');
  await z.stil(6);
  await z.zeg('Een grutto komt terug naar hetzelfde land. Vaak naar hetzelfde veld. Helemaal uit Afrika. Ik raak in Merelstad de weg al kwijt.');
  await z.zeg('En als ze boven je hoofd hangen te schreeuwen, dan hebben ze jongen in het gras. Dan loop je door. Niet blijven staan om te luisteren hoe mooi ze schreeuwen.');
  const b = await z.kies(['Loop je daarom altijd zo snel?', 'Weet je dochter dit ook?']);
  await z.zeg(b ? 'Die weet het beter dan ik. Dat hoef je haar niet te vertellen.' : 'Ik loop snel omdat ik werk heb.');
  await z.stil(5);
  await z.zeg('Vijf soorten moet je hebben. Een leeuwerik hoor je eerder dan je hem ziet. Kijk omhoog tot je nek zeer doet.');
  await z.zeg('Zo. Ik moet melken. Jij moet tellen.');
} };
export const rietMee = { wie: 'riet', scene: async z => {
  await z.zeg('Wacht, ik ga een eind met je mee. Lopend of rijdend, het is mij om het even. Er zit een egel in iemands garage en ik moet die kant op.');
  await z.stil(6);
  await z.zeg('Weet je waarom ik zo snel aan een zeearend dacht? Ik heb er ooit een gehad. In een doos die voor een koelkast was bedoeld.');
  const a = await z.kies(['Een zeearend? In jouw schuurtje?', 'Wat had hij?'], { std: 1 });
  await z.zeg(a ? 'Lood. Er zat hagel in een dode gans, en daar had hij van gegeten. Dat zie je vaker bij arenden.' : 'Het schuurtje was het probleem niet. De deur was het probleem.');
  await z.zeg('Kees bleef ’s nachts bij hem zitten, op een krukje, met de krant. Hij las hem de overlijdensberichten voor. Daar werd dat beest rustig van, zei hij.');
  await z.stil(6);
  await z.zeg('Die Bram, hè. Ik ken zijn moeder. Ze knipt alles uit wat er over hem geschreven wordt. Ook de nare stukjes.');
  await z.zeg('Een gewonde vogel, als je die te hard vasthoudt, gaat hij vechten. Houd je hem te los, dan valt hij. Met mensen is het net zo.');
  const b = await z.kies(['En hoe houd je Bram vast?', 'Ik bedenk wel iets.'], { std: 1 });
  await z.zeg(b ? 'Dat weet ik. Daarom vroeg ik jou, en niet de slager.' : 'Rustig, met twee handen, en een doek over zijn kop. Dat laatste is bij Bram misschien lastig.');
  await z.stil(4);
  await z.zeg('Nou, ik ga die kant op. Een egel wacht niet. Of eigenlijk wel, dat is het hele punt van een egel.');
} };
export const keesMee = { wie: 'kees', scene: async z => {
  await z.zeg('Ik heb mijn broodtrommel, mijn thermoskan en twee paar sokken. Zo licht heb ik nog nooit gereisd.');
  const a = await z.kies(['Twee paar sokken?', 'Loop ik niet te snel?'], { std: 1 });
  await z.zeg(a ? 'Ik loop niet langzaam. Ik kijk veel.' : 'Eén voor als ik misstap bij de steiger, en één voor daarna. Vijfendertig keer ging het mis. Altijd bij de laatste stap.');
  await z.tot(() => z.opHetWater());
  await z.zeg('Houd maar recht op het noorden aan. Winston zegt dat hij de weg ruikt. Volgens mij heeft hij een kompas in zijn mouw.');
  await z.stil(7);
  await z.zeg('Hoor je dat? Eiders. Zo’n mannetje klinkt alsof hij net een roddel hoort.');
  await z.stil(6);
  await z.zeg('Vroeger zat ik hier te oefenen. Hoe ik het zou vertellen, als ik hem weer zag. Ik had het helemaal klaar, met een grapje aan het eind.');
  const b = await z.kies(['Vertel het dan nu eens.', 'Welk grapje?']);
  await z.zeg(b ? 'Dat weet ik niet meer. Misschien maar goed ook.' : 'Nee. Jij was erbij. Dan is het geen verhaal meer, dan is het gewoon gebeurd. Dat is veel beter.');
  await z.stil(6);
  await z.zeg('Leg hem zachtjes aan. Er liggen vaak zeehonden te slapen, en die hebben ook zondag.');
} };
export const winstonMee = { wie: 'winston', scene: async z => {
  await z.zeg('Rustig aan. Ze heeft het graag voorzichtig, net als ik.');
  await z.tot(() => z.opHetWater());
  await z.stil(4);
  await z.zeg('Zo. Nu ben jij de schipper en ik de vracht. Dat bevalt me.');
  await z.zeg('Hier zat Kees altijd. Met zijn rug naar me toe. Op de heenweg vertelde hij grapjes, en op de terugweg keek hij naar het water.');
  const a = await z.kies(['Waarom op de terugweg niet?', 'Wat voor grapjes?']);
  await z.zeg(a ? 'Slechte. Over een meeuw die bij de dokter komt. Ik kende ze allemaal, en ik lachte toch.' : 'Dat is een lang verhaal. En we varen maar een klein stukje.');
  await z.stil(8);
  await z.zeg('Zie je die lucht in het westen? Die was er vanochtend nog niet.');
  const b = await z.kies(['Moeten we terug?', 'Ziet er mooi uit.']);
  await z.zeg(b ? 'Dat zei mijn vader ook altijd. En dan zette hij zijn pet vast.' : 'We zijn al bijna over de helft. Dan is terug net zo ver als heen.');
  await z.tot(() => z.ver() < 420);
  await z.zeg('Leg hem maar aan de steiger. En maak hem goed vast. Doe maar twee keer.');
} };
