// Rutger Valk: de eerste leerling van Kees, en nu jouw tegenstander. Alleen tekst; rutger.js laat het gebeuren.
// Vogelnamen staan nooit in wat hij zegt, die zie je op het scherm: dan klopt de stem altijd.
export const NAAM = 'Rutger', NR = 0, LAK = '#b88c34' /* zijn auto */, LEEN = '#8f9fc4' /* de auto van zijn moeder, voor als de zijne van jou is */;
/** hoe hij eruitziet: altijd hetzelfde, op een sjaal in de winter na */
export const uiterlijk = (koud, warm, bril) => ({ vast: 'rutger', nr: NR, vorm: 2, kapsel: 'scheiding', haar: 5, huid: 1, baard: 0, stop: 1, jas: warm ? '#e6dcc2' : '#8a9aa0', broek: '#6b5a40', ...(warm ? { mouw: .3 } : { stuk: 'parka', stukk: '#33595c', stuko: 1 }), sjaal: koud ? LAK : 0, pet: 'plat:#8a6a34', bril: bril ? 2 : 0 /* na jullie dag samen */, tas: 0, schouder: 1, kijker: 1, maat: 1.02, gang: 'haast' });

// ───── wat hij zegt, los: elke zin komt aan de beurt voor er een terugkomt ─────
export const ZEGT = {
  roep0: ['Hé! Jij daar! Met dat boekje!'],
  roep: ['Hé! Boekje bij je?', 'Jij daar! Even vergelijken!', 'Stop eens! Ik heb nieuws voor je. Slecht nieuws.', 'Hé! Kom eens hier, als je durft!', 'Ik sta hier! Al een tijdje, trouwens!', 'Hé, sleutelhouder! Tijd om te tellen!'],
  auto: ['Ik stop hier even! Jij ook?', 'Zo kom je nooit ergens! Stop eens!', 'Even aan de kant! Boekjes erbij!'],
  weg: ['Dan niet. Ik vind je wel weer.', 'Geen tijd? Ik schrijf het op.', 'Goed. Ik win in stilte.'],
  groet: ['Jij weer. Ik ook weer. Boekje?', 'Ik hoorde je van ver aankomen. De vogels ook.', 'Drie minuten te laat. We hadden niets afgesproken, maar toch.', 'Ik heb weinig geslapen en veel gezien.', 'Zeg niets. Ik zie aan je gezicht dat je er een paar bij hebt.', 'De koffie is op. Mijn lijst niet.', 'Je hebt modder op je broek. Dat is een goed teken.'],
  inzet: ['Om de eer, of zetten we er iets op?', 'Wat is het je waard?', 'Eerst de vraag die Kees nooit goedvond. Leg je er geld bij?', 'Zet je iets in? Ik vraag het netjes.'],
  eer: ['Om de eer. Die is bij mij zwaarder dan bij jou.', 'Veilig. Verstandig. Saai.', 'Ook goed. Dan kijk ik gewoon heel tevreden.'],
  tien: ['Een tientje. Dat is drie koffie en een gevulde koek.', 'Tien euro. Ik heb al bedacht waar ik het laat liggen.'],
  vijftig: ['Vijftig. Nu let ik op.', 'Vijftig? Jij hebt mijn bladzijde gelezen, hè.'],
  winst: ['Goed. Jij hebt er meer. Ik heb ze twee keer geteld, dus doe geen moeite.', 'Dit is een telfout. … Nee. Het is geen telfout.', 'Gefeliciteerd. Ik zeg het één keer, en zachtjes.', 'Jij wint. De zon stond in mijn ogen. De hele week.', 'Kees zou nu ‘zo’ zeggen. Dus: zo.', 'Ik betaal in kleine briefjes. Dan duurt het langer voor je blij bent.', 'Hoe doe je dat toch? Nee, zeg maar niets. Ik kom er zelf achter.'],
  verlies: ['Mijn punt. Ik vier het vanavond, met soep.', 'Ik win. Kijk maar niet zo, het went.', 'Het is geen wedstrijd. Maar ik heb hem wel gewonnen.', 'Jij hebt het boekje, ik heb er meer. Eerlijk verdeeld.', 'Ik was gewoon eerder op. Dat is het hele geheim.', 'Niet boos zijn op de vogels. Die kwamen bij mij omdat ik stilstond.'],
  gelijk: ['Gelijk. Dat is het ergste wat er bestaat.', 'Precies evenveel. We zeggen hier niets over tegen Riet.', 'Gelijk. Dan betaalt niemand, en is niemand blij.'],
  betaal: ['Dank je. Ik koop er een taart van. Eentje voor één persoon.', 'Netjes betaald. Dat zie je niet vaak meer.'],
  koffie: ['Jij betaalt de koffie. Drie euro. Ik neem hem zwart.', 'Een koffie, graag. Drie euro, en geen praatje erbij.'],
  krijt: ['Geen geld bij je? Dan houd ik het tegoed. Dat vind ik bijna nog leuker.'],
  /* de eerste twee passen altijd, de andere alleen als jij wint */ precies: ['Afspraak is afspraak. Ik zag er een die jij nog niet hebt. Hij staat op je kaart, op de meter.', 'Ik geef je er een van mij. Hij zit er nog wel een paar dagen, hij heeft het daar naar zijn zin.', 'Hier, voor de winnaar. Precies waar hij zit. Loop zachtjes.', 'Ik zet er een op je kaart. Precies goed, want ik kan niet slordig verliezen.'],
  gebied: ['Troostprijs. Ergens in dat gebied zit er een die jij niet hebt. Zoeken mag je zelf.', 'Ik zag er een die jij mist. Ik zeg welke hoek. De rest moet je lopen.', 'Je krijgt een stukje kaart van me. Niet het hele kruisje, ik ben Sinterklaas niet.'],
  geentip: ['Ik wilde je er een geven. Maar alles wat hier nu zit, heb jij al. Ga eens naar huis.'],
  dag: ['Tot gauw. Ik zeg niet waar.', 'Ik moet door. Er zit er ergens een op me te wachten.', 'Kijk goed uit bij het oversteken. Je bent mijn enige tegenstander.', 'Zo. Door.', 'Tot de volgende. Ik win dan.'],
  praat: ['Mijn moeder vraagt of je eens komt eten. Ze vindt je aardiger dan mij. Ze heeft je nog nooit gezien.', 'Kees gaf me vroeger een cijfer voor stilstaan. Ik begon met een vier. Ik ben nu ongeveer een zes.', 'Ik heb deze telescoop gekocht in plaats van een keuken. Ik eet veel brood.', 'Harm zegt dat ik te hard langs zijn koeien rijd. De koeien hebben er niets over gezegd.', 'Bram vroeg of hij me mocht filmen. Ik heb een uur met mijn rug naar hem toe gestaan. Het schijnt een populair filmpje te zijn.', 'Vroeger telde ik ook de vogels op televisie. Kees vond dat vals spel. Ik vond het slim.', 'Weet je wat ik mis? Iemand die tegen me zegt dat ik mijn mond moet houden. Jij doet het ook niet.', 'Ik schrijf alles op met potlood. Pen is voor mensen die nooit twijfelen.'],
  kies: ['Je zou nog een dag kiezen. Van zon tot zon. Of durf je niet?', 'De Grote Dag. Staat nog open. Kies maar in je boekje, bij mijn bladzijde.'],
  weer: ['We doen het gewoon nog een keer. Zelfde regels, andere dag. Zeg maar wanneer.'],
};

// ───── de gesprekken met een begin en een eind ─────
export const eerste = async (z, q) => {
  await z.vertel(q.auto ? 'Naast een oude, okergele auto staat een man met een telescoop. Hij steekt zijn hand op: wachten.' : 'Een man met een telescoop staat naast het pad. Hij steekt zijn hand op: wachten.');
  await z.zeg('Niet bewegen. … Ja, nu mag het weer.');
  await z.zeg('Rutger Valk. En jij hebt het boekje van Kees.');
  const a = await z.kies(['Hoe weet jij dat?', 'Klopt. Wil je het zien?', 'En wie ben jij dan?']);
  if (a === 0) await z.zeg('Het steekt uit je jaszak. En Riet kan geen geheim bewaren als er koffie bij is.');
  if (a === 1) await z.zeg('Nee. … Straks misschien. Nee.');
  await z.zeg('Ik was zijn eerste leerling. Vanaf mijn twaalfde, elke zaterdag. Ik mocht zijn thermoskan dragen.');
  await z.zeg('Toen hij wegging, dacht ik: dat boekje komt met de post. Er kwam een folder van de bouwmarkt.');
  const b = await z.kies(['Dat spijt me.', 'Hij zal er een reden voor hebben.', 'Pech voor jou.']);
  await z.zeg(['Hoeft niet. Jij hebt het niet gestolen. … Toch?', 'Die heeft hij altijd. Hij zegt alleen nooit welke.', 'Kijk. Daar kan ik wat mee.'][b]);
  await z.zeg('Ik wil weten of je het verdient. Dus we gaan tellen. Jij jouw soorten, ik de mijne.');
  await z.zeg('Vandaag beginnen we allebei opnieuw. Die je al hebt, krijg je van me cadeau.');
  const c = await z.kies(['Goed. We tellen.', 'Is dat niet een beetje kinderachtig?']);
  if (c) await z.zeg('Ja. Heel erg. Doe je mee?');
  await z.zeg('Af en toe kom ik je tegen. Dan leggen we de boekjes naast elkaar. Wie de meeste nieuwe heeft, wint.');
};
export const eersteTip = ['En omdat je nog moet beginnen, krijg je er een van mij. Hij staat op je kaart. Morgen zit hij er ook nog.', 'Zoek mij maar niet. Ik vind jou wel.'];

export const kees = async (z, q) => {
  await z.zeg('Weet je hoe Kees het mij leerde? Hij gaf me een kijker. Met de doppen er nog op.');
  await z.zeg('Een uur lang. Eerst luisteren, zei hij. Ik was twaalf. Ik dacht dat hij gek was.');
  await z.zeg('Na dat uur kende ik er zes. Ik had er niet één gezien.');
  const a = await z.kies(['Bij mij heeft hij bladzijden dichtgeplakt.', 'Mis je hem?']);
  if (a === 0) await z.zeg('Dichtgeplakt? … Dat is zo Kees. Bij mij hield hij gewoon zijn hand voor het raam.');
  else if (q.terug) await z.zeg('Hij zit gewoon weer in de hut. Ik ben er nog niet geweest. Druk.');
  else await z.zeg('Ik mis zijn thermoskan. … Ja. Natuurlijk mis ik hem.');
  await z.zeg('Hij zei nooit dat iets goed was. Hij zei: zo. Daar moest je het mee doen.');
  await z.zeg('Eén keer zei hij het twee keer achter elkaar. Ik heb die nacht niet geslapen.');
};

// drie vogels, en één kan er in deze maand niet zijn
export const drie = async (z, q) => {
  await z.zeg('Vandaag eerst iets anders. Riet zegt dat er in mijn lijst iets niet kan. Ik zeg dat Riet koffie moet zetten.');
  await z.zeg('Het gaat om een van deze drie. Zeg jij het maar. Je mag in je gids kijken, ik kijk zo lang de andere kant op.');
};
export const drieNa = {
  goed: ['Verdraaid. … Die hoort hier in deze maand helemaal niet te zijn.', 'Ik zag hem tegen het licht in, met één oog dicht. Ik streep hem door. Daarom schrijf ik met potlood.', 'Scherp gezien. Kees had er een week over gezwegen. Dat was erger.'],
  mis: ['Nee, die zit hier nu gewoon. Kijk maar bij de maanden, in je gids. Je mag nog een keer.'],
  mis2: ['Die klopt ook. Dan is het dus … o. O ja. Riet heeft gelijk. Zeg haar dat niet.'],
  idee: ['Eerlijk. Dat is meer dan ik deed. Het is deze. Die is hier in deze maand helemaal niet.', 'Ik streep hem door. Met potlood. Riet krijgt gelijk, en koffie.'],
};

export const slecht = async z => {
  await z.zeg('Zeg maar niets. Het was een slechte week.');
  await z.zeg('Een lekke band, vier dagen regen en een telescoop vol water. Dat kan dus.');
};
export const slechtNa = async (z, q) => {
  await z.zeg('Weet jij nog een goede plek? Ik vraag het één keer. En morgen ontken ik het.');
  const a = await z.kies([`(op zijn kaart wijzen waar je iets moois zag)`, 'Zoek zelf maar.']);
  if (a === 0) { await z.zeg('Dat hoefde je niet te doen. … Dank je.'); await z.zeg('De volgende keer krijg je er twee terug. Op de meter. Ook als je verliest.'); }
  else { await z.zeg('Eerlijk. Ik had het ook niet gedaan. … Denk ik.'); }
  z.zet(() => { q.s.deel = a === 0 ? 1 : 0; });
};
export const terug = 'Ik had er nog twee van je tegoed. Of jij van mij. Hier, allebei precies.';

export const voorstel = async (z, q) => {
  await z.zeg('Ik heb een voorstel. Eén dag. Van zonsopkomst tot zonsondergang.');
  await z.zeg('Allebei vanaf nul. Alles telt, ook wat je al honderd keer hebt gezien. Als je hem die dag maar door je kijker ziet.');
  await z.zeg('Riet houdt de stand bij. Die is eerlijk, en een beetje streng.');
  const a = await z.kies(['En wat krijgt de winnaar?', 'Van zon tot zon? Ik moet ook slapen.']);
  if (a) await z.zeg('Dat doe je dan maar in de winter.');
  await z.zeg('Win jij, dan krijg je iets wat in geen enkele winkel ligt. Win ik, dan vertel ik het aan iedereen. Ook aan mensen die er niet om vragen.');
  const b = await z.kies(['Morgen.', 'Overmorgen.', 'Ik kies later wel een dag.']);
  await z.zeg(['Morgen dus. Zet je wekker. Ik heb de mijne al gezet.', 'Overmorgen. Dan kan ik nog één nacht slapen.', 'Goed. Kies maar in je boekje, bij mijn bladzijde. Ik ben er klaar voor. Al sinds mijn twaalfde.'][b]);
  z.zet(() => q.plan(b < 2 ? b + 1 : 0));
};

// na de Grote Dag, bij de hut
export const uitslag = async z => {
  await z.zeg('Riet heeft gebeld. Ze klonk als een notaris. Ik weet nog niets, dus ik ben ook zenuwachtig.');
  await z.zeg('Leg maar neer. Eén voor één.');
};
export const dagWinst = async (z, q) => {
  await z.zeg('Dat is netjes. … Dat is heel netjes.');
  await z.vertel('Hij haalt een sleutelbos uit zijn zak en draait er één sleutel af. Dat duurt lang, want hij kijkt er niet bij.');
  await z.zeg('Hier. De auto. Hij start niet graag als het vriest, en hij ruikt naar soep.');
  const a = await z.kies(['Dat kan ik niet aannemen.', 'Je eigen auto?']);
  await z.zeg(a ? 'Hij was eerst van Kees. Ik kocht hem op mijn achttiende, voor één gulden. Hij wilde per se een bonnetje.' : 'Dat zei ik ook, toen ik hem van Kees kreeg. Voor één gulden. Hij wilde per se een bonnetje.');
  await z.zeg('Hij heeft hier twintig jaar gestaan, naast de hut. De vogels kennen hem. Blijf zitten, raampje open, en ze vergeten dat je er bent.');
  const b = await z.kies(['En hoe kom jij dan thuis?', 'Ik zal er goed voor zorgen.']);
  await z.zeg(b ? 'Doe dat. En niet wassen. Dat heeft Kees ook nooit gedaan.' : 'Lopen. Mijn moeder heeft ook een auto. Zeg er niets over als je hem ziet.');
};
export const dagVerlies = async z => {
  await z.zeg('Gewonnen. Van zon tot zon. Ik ga dit een maand lang aan iedereen vertellen.');
  await z.zeg('Weet je wat het gekke is? Ik had zo’n mooie dag dat ik bijna vergat te winnen.');
};
export const dagGelijk = async z => { await z.zeg('Een hele dag, en dan gelijk. Riet heeft het drie keer nageteld. Ik ook.'); };

// ───── de bladzijde die Kees over hem schreef ─────
export const KEESBLAD = 'Rutger, dertien jaar.<br><br>Hij zat aan de rand van de plas en keek naar één vogel. Ik heb mijn horloge erbij gepakt. Zesenveertig minuten. Hij verschoof niet eens zijn been.<br><br>Zelf kom ik niet verder dan een kwartier.<br><br>Ik heb het hem niet gezegd. Dat is dom van me. Vraagt hij ooit om dit boekje, zeg dan dat hij het niet nodig heeft. Hij kijkt al.', KEESKOP = '11 mei 1996';
export const slot = async (z, q) => {
  await z.zeg('Riet deed zo geheimzinnig aan de telefoon. Dat kan ze niet, dus vertel het maar.');
  const a = await z.kies(['Dit gaat over jou.', '(het boekje openslaan en aan hem geven)']);
  await z.vertel(`${a ? 'Je' : 'Je slaat het boekje open en'} houdt je vinger bij de laatste bladzijde. Hij leest hem. Dan leest hij hem nog een keer.`);
  await z.zeg('Zesenveertig minuten.');
  await z.zeg('Ik weet nog precies welke dat was. … Ik dacht dat Kees in slaap was gevallen.');
  await z.vertel('Hij poetst het glas van zijn telescoop. Het was al schoon.');
  const b = await z.kies(['Hij heeft het je nooit gezegd.', 'Daarom kreeg jij het boekje niet.']);
  await z.zeg(b ? 'Omdat ik het niet nodig had. … Dat had hij ook even kunnen zeggen. Toen ik dertien was, bijvoorbeeld.' : 'Nee. Hij zei: zo. Twee keer. … Dat was dus die middag.');
  if (q.terug) { await z.zeg('Zit hij vandaag in de hut? Dan ga ik er zo langs. Ik neem een thermoskan mee.'); z.zet(() => { q.s.langs = 1; }); }
  else await z.zeg('Komt hij terug, zeg dan niets. Ik wil het zelf doen.');
  await z.zeg('Goed. Genoeg. Blijf maar tellen. Ik doe het ook. Niet om te winnen, hoor.');
  await z.zeg('Jawel. Om te winnen.');
};

// ───── Riet aan de telefoon ─────
export const RIET = {
  op: ['De zon is op, dus het is begonnen. Nul tegen nul. Ik heb een schrift gepakt en een potlood geslepen.', 'Alles wat je door je kijker ziet, telt. Ook een mus. Zeker een mus. Ga maar.'],
  half: ['Even tussendoor. Jullie zijn op de helft. Je hebt vast nog niets gegeten, en hij ook niet.'],
  neer: ['Stop maar. De zon is onder. Ik heb het twee keer geteld.', 'Hij staat al bij de hut. Hij doet alsof hij niet zenuwachtig is. Ga maar kijken.'],
  blad: ['Met Riet. Pak je boekje eens, en kijk achterin. Achter de kaft zit nog een blaadje.', 'Ik wist het al jaren. Maar het is niet voor mij, en ook niet voor jou. Lees het maar, dan snap je het wel.'],
};
// ───── wat Rutger in de groep zet: kort, soms alleen een getal. {n}: nummer, {H}: de vogel, {p}: de plek ─────
export const APP = { gewoon: ['{H}. {p}.', '{n}.', '{H}. Nummer {n}.', '{n}. {H}.', '{p}. {H}. Verder niks bijzonders.', '{H}. Goed gezien, al zeg ik het zelf.', '{n}. Koud hier.', '{H}, {p}. Jij ook al?'], schaars: ['{H} bij {p}. Rustig aan. Ik was er al.', '{H}. {p}. Ik zeg het maar één keer.', '{H}!! Sorry. {H}.'], dag: ['{n}.', '{n}. {H}.', '{H}. Dat is {n}.', '{n}. Ik heb nog een boterham over.', '{n}. En jij?', '{H}. {n}. Ga zo door, ik ook.'] };
export const WELKOM = [['riet', 'Ik heb Rutger er ook maar bij gezet. Hij wilde het zelf niet, dus het moest wel.'], ['rutger', '0.'], ['joris', 'Hoi Rutger! Wat is 0?'], ['rutger', 'De stand.'], ['wies', 'Ooo spannend!! Tegen wie??']];
export const GEMIST = 'Ik stond er bij zonsopkomst. Jij niet. Kies maar een nieuwe dag.', GEVONDEN = ['Gevonden? Zie je wel dat hij er zat.', 'Ja, die bedoelde ik.', 'Netjes. Had ik dinsdag al.'];
// ───── wie is er het eerst bij een zeldzame vogel? Alleen op het scherm ─────
export const RACE = { roep: ['Ik rijd al. Jij?', 'Wie er het eerst is. Ik zeg verder niets.', 'Deze is van mij. Tenzij je nu gaat lopen.', 'Schoenen aan. Ik heb ze al aan.'], winst: ['Jij was er eerder. Ik stond achter een trekker. Een heel lange trekker.', 'Goed. Jij eerst. Hij zit er mooi bij, dat wel.', 'Ik was er bijna. Bijna telt niet, zei Kees.'], verlies: ['Ik heb hem. Kom gerust kijken, hij zit er nog.', 'Te laat. Maar ga wel, hij is het waard.', 'Mijn punt. Neem de tijd, dat doe je toch al.'] };
// ───── een weddenschap om één vogel: wat hij aan de telefoon zegt, en wat hij ondertussen typt ─────
export const WED = {
  durf: 'Als je durft: kies zelf een vogel en leg geld neer. Wie hem het eerst vindt, krijgt alles. Het kan in je boekje, bij mijn bladzijde.',
  aan: ['Die? Goed. Tot de zon onder is. Riet houdt het geld vast, want jou vertrouw ik niet.', 'Aangenomen. Ik heb mijn schoenen al aan.', 'Weet je het zeker? Ik ken daar een plek voor. Dat had je beter eerst kunnen vragen.'],
  morgen: ['Morgen dan. Zodra de zon op is, en geen minuut eerder. Ik ken jou.', 'Goed, morgen. Ik zet de wekker. Twee wekkers.'],
  winst: [['Je hebt hem. Ik hoor het net van Riet. Het geld is van jou.', 'Ik zat er tweehonderd meter naast. Vraag niet hoe lang.'], ['Jij was eerder. Ik stond in het goede gebied, maar met mijn rug ernaartoe.', 'Riet geeft je het geld. Ze lachte, dus dat had ze zien aankomen.'], ['Goed gevonden. Dat zeg ik één keer, en alleen aan de telefoon.']],
  verlies: [['Ik heb hem. Hij zat gewoon waar hij moest zitten.', 'Het geld gaat naar mij. Maar hij zit er nog, dus ga vooral kijken.'], ['Gevonden. Een half uur stilstaan en hij liep zo tevoorschijn. Dat is het hele geheim.'], ['Die is voor mij. Kees zei altijd: kijk eerst waar hij eet. Dat heb ik dus gedaan.']],
  gelijk: [['De zon is onder. Ik heb niets. Jij ook niet, zegt Riet.', 'We krijgen allebei ons geld terug. De vogel heeft gewonnen.'], ['Klaar voor vandaag. Negen uur gezocht, en ik heb vooral een heel natte trui.', 'Je krijgt je geld terug van Riet. Ik ook. Zullen we het er verder niet over hebben?']],
  app: [['Nog niets. Wel natte sokken.', 'Ik sta goed. Denk ik. Jij?', 'Iemand vroeg of ik iets kwijt was. Ja, een vogel.'], ['Ik hoorde hem net. Bijna zeker. Jij hebt hem toch nog niet?', 'Hij is hier. Ik voel het. Ik zie alleen nog niks.', 'Eerste boterham op. Nu begint het pas.']],
};
