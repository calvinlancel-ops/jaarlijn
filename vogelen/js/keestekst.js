// Wie was Kees? Losse vondsten, de man met de grijze jas, vragen die mensen je stellen en wat ze daarvan onthouden. Alleen tekst; kees.js laat het gebeuren.
// ───── twaalf vondsten: [plek, hoofdstuk, soort, jaar, titel, tekst, hoek, wat je ziet als er al iemand is geweest] ─────
export const VONDST = {
  eerste: { plek: 'hut', h: 1, soort: 'foto', jaar: 1982, titel: 'De eerste dag', hoek: -1.9, tekst: 'Riet nam deze. Ik sta er scheef op, want er vloog net iets over.' },
  ma: { plek: 'dorp', h: 1, soort: 'brief', jaar: 1982, titel: 'Brief aan zijn moeder', hoek: -.6, tekst: 'Lieve ma,<br><br>Nee, het is geen echte baan. Ik krijg de sleutel van een hut en verder niets. Vanmorgen zwom er een otter langs, of iets wat dat wilde zijn.<br><br>Ik ben nog nooit zo rijk geweest. Stuur wel sokken.<br><br>Kees' },
  stokjes: { plek: 'polder', h: 1, soort: 'foto', jaar: 1984, titel: 'Stokjes', hoek: 2.6, tekst: 'Harm en ik na het maaien. Hij zegt dat hij de nesten niet ziet. Hij maait er wel steeds omheen.' },
  eten: { plek: 'strand', h: 2, soort: 'brief', jaar: 1986, titel: 'Briefje van Riet', hoek: .9, tekst: 'Kees,<br><br>Je zou vrijdag komen eten. Het is nu zondag. De soep is op, de hond had geen bezwaar.<br><br>Waren het weer drieteentjes?<br><br>Riet' },
  meisje: { plek: 'duin', h: 2, soort: 'foto', jaar: 1996, titel: 'Elf vragen', hoek: -2, tekst: 'Dit meisje stelde me elf vragen in één uur. Samira heet ze. Die wordt boswachter, let maar op.' },
  overtocht: { plek: 'haven', h: 2, soort: 'brief', jaar: 1991, titel: 'Rekening van Winston', hoek: -.4, open: 1, tekst: 'Overtocht Vlierplaat, heen en terug: vier gulden.<br><br>Kees betaalt morgen.<br><br><small>Eronder, in een ander handschrift: dit is het vijfde briefje, Kees. Ik bewaar ze.</small>' },
  tellen: { plek: 'heide', h: 3, soort: 'blad', jaar: 1993, titel: 'Veertig', hoek: 1.4, tekst: 'Veertig geworden vandaag. Geen visite, want ik was hier. Een klapekster in de top van een berk, de hele middag. Hij had ook geen visite.' },
  gemeente: { plek: 'rivier', h: 3, soort: 'brief', jaar: 1994, titel: 'Brief aan de gemeente, nummer 12', hoek: -1.2, tekst: 'Geachte heer of mevrouw,<br><br>Dit is mijn twaalfde brief over de Gruttopolder. De vorige elf hebt u vast bijna uit.<br><br>De koffie in uw wachtkamer is slecht. Het zwaluwnest boven uw deur is uitstekend. Laat dat vooral hangen.<br><br>K. Verhoef' },
  verraad: { plek: 'akker', h: 3, soort: 'blad', jaar: 1975, titel: 'Wat ik nooit vertel', hoek: -.7, open: 1, tekst: 'Ik was tweeëntwintig. Een man met een mooie auto vroeg waar de kiekendief broedde. Ik was trots dat ik het wist, dus ik zei het. De week erna waren de eieren weg.<br><br>Sindsdien schrijf ik alles op, behalve waar.' },
  cafe: { plek: 'hut', h: 9, soort: 'foto', jaar: 1987, titel: 'Een avond in het café', hoek: 0, tekst: 'De vogelclub, februari 1987. Ze lachen. Ik sta er niet op, ik was al buiten.' },
  riet: { plek: 'landgoed', h: 4, soort: 'brief', jaar: 1999, titel: 'Een brief zonder postzegel', hoek: -2.3, tekst: 'Beste Riet,<br><br>Ik kan een vuurgoudhaan horen op veertig meter. Maar toen jij vroeg of ik wilde blijven, deed ik of ik je niet verstond.<br><br>Ik verstond je prima.<br><br>Kees<br><br><small>Er zit geen postzegel op. Hij is nooit verstuurd.</small>' },
  leeg: { plek: 'eiland', h: 5, soort: 'foto', jaar: 2009, titel: 'Een leeg duin', hoek: 1.1, tekst: 'Winter nummer tweeëntwintig. Geen uil. Wel een mooi duin.' },
};
export const WEET = [ // wat je samen van hem te weten komt, na zoveel vondsten
  [2, 'Hij begon met een sleutel, een kijker en te weinig sokken.'], [4, 'Hij vergat afspraken, maar nooit een vogel.'], [6, 'Hij was grappig, vooral op papier.'], [8, 'Hij maakte als jongen een fout die hij nooit vergat.'], [10, 'Hij heeft iemand laten wachten op een antwoord.'], [12, 'Hij bleef teruggaan, ook toen er niets te zien was.']];

// ───── de man met de grijze jas ─────
export const leeg = async (z, v) => {
  await z.vertel('Onder een oude beuk staat een houten kistje. Er staan twee letters op: K.V. In het deksel is gekrast: de zeventiende.');
  await z.vertel('Zestien bladzijden, zei Riet. Dus dit is er een te veel. En het slotje is opengebroken. Binnen ligt niets, alleen een papiertje van een pepermuntje. Het ruikt nog.');
  const a = await z.kies(['(naar de grond kijken)', '(om je heen kijken)']);
  await z.vertel(a ? 'Aan het eind van de oprijlaan staat iemand in een grijze jas. Hij kijkt jouw kant op. Dan loopt hij weg, zonder haast.' : 'Verse afdrukken van nette schoenen. Hier was vandaag nog iemand. Aan het eind van de laan slaat een portier dicht.');
  await z.vertel('Je bent dus niet de enige die naar de bladzijden van Kees zoekt.');
  z.zet(() => { v.k.grijs = 1; });
};
export const licht = async (z, v) => {
  await z.vertel('De hut is weer leeg. Laden staan open, de plank is van de muur gehaald. Het ruikt naar pepermunt.');
  await z.vertel('Jouw boekje heeft hij niet, dat zat in je tas. Maar in zijn haast heeft hij iets laten vallen.'); z.foto('cafe');
  await z.vertel('Een foto uit een café. Vijf lachende mensen. De man in het midden heeft een grijze jas aan, en zijn gezicht is weggekrast. Van achteren staat er: E.K.');
  z.foto(null); const a = await z.kies(['E.K. Dat zoek ik uit.', 'Wat wil die man van Kees?']);
  await z.vertel(a ? 'Je hangt de plank terug. Van buiten klinkt een auto die moeilijk start, en dan toch.' : 'Je steekt de foto in het boekje. Vanaf nu doe je de deur op slot.');
  z.zet(() => { v.k.grijs = 2; (v.kv ??= {}).cafe = 1; });
};
export const evert1 = async (z, v) => {
  await z.vertel('Op de kade staat de man met de grijze jas. Deze keer loopt hij niet weg.');
  await z.zeg('Pepermuntje? … Nee. Dat had ik kunnen weten.');
  const a = await z.kies(['Wie ben jij?', 'Jij hebt een bladzijde van Kees.']);
  await z.zeg(a ? 'Ja. De zeventiende. Ik ben hem hier al een week in het water aan het gooien. Het lukt niet erg.' : 'Evert Kramer. In 1987 was ik voorzitter van de vogelclub. Ik lachte het hardst.');
  if (a) await z.zeg('Evert Kramer. Voorzitter van de vogelclub, toen. Ik was degene die het hardst lachte.');
  await z.vertel('Hij geeft je de bladzijde. “Vlierplaat, 14 januari 1987. Er lag nog een bootje aan de steiger. E.K. op de boeg. Hij moet hem ook gezien hebben.”');
  await z.zeg('Ik lag achter het volgende duin. Tweehonderd meter verderop. Ik heb hem gezien, net zo wit als hij zei.');
  const b = await z.kies(['Waarom zei je dan niets?', 'Weet je wat dat met hem heeft gedaan?']);
  await z.zeg(b ? 'Ja. Elke winter zag ik die boot gaan. Vijfendertig keer. En elke keer dacht ik: volgend jaar zeg ik het.' : 'Ik had een week eerder in het clubblad geschreven dat zo’n uil hier nooit komt. Toen begon er iemand te lachen. En ik lachte mee. Meer was het niet.');
  await z.zeg('Ik wilde die bladzijde vinden voordat jij hem vond. Nu weet je alles. Zeg maar wat je ermee doet.');
  const c = await z.kies(['Breng hem zelf naar Kees. En vertel het hem.', 'Iedereen mag weten wat jij hebt gedaan.', 'Geef hem aan mij. Ik zeg niemand iets.']);
  if (c === 0) await z.zeg('Aankloppen, na al die tijd? … Goed. Geef me een paar dagen. Ik moet eerst leren hoe je zo’n zin begint.');
  if (c === 1) await z.zeg('Dat is eerlijk. Meer dan ik ben geweest. Zet mijn naam er maar voluit bij.');
  if (c === 2) { await z.zeg('Niemand? Ook Kees niet?'); await z.vertel('Hij kijkt opgelucht. Daarna kijkt hij alsof hij zich daarvoor schaamt.'); }
  z.zet(() => { v.k.evert = ['zelf', 'open', 'stil'][c]; v.b17 = 1; });
  await z.zeg('Eén ding nog. Twee oude mannen die zeggen dat ze iets wits zagen, dat is nog steeds geen bewijs. Neem een camera mee.');
};
// Kees over Evert, in het slotgesprek
export const keesEvert = async (z, v) => {
  const e = v.k.evert; if (e === 'zelf') { await z.zeg('Evert is hier geweest. Hij stond een half uur buiten voordat hij aanklopte. Ik zag hem al die tijd, hij stond voor een ijsvogel.'); await z.zeg('We hebben niet veel gezegd. Maar hij bleef tot het donker was.'); }
  if (e === 'open') { await z.zeg('Ik las over Evert in de krant. Nu is iedereen boos op hem.'); await z.zeg('Ik niet. Ik weet hoe dat is, een heel café tegen je.'); }
  if (e === 'stil') { await z.vertel('In je zak voel je de zeventiende bladzijde.'); const a = await z.kies(['(hem de bladzijde geven)', '(niets zeggen)']); if (a) await z.zeg('Er is nog iets, hè. Dat hoor ik wel als het zover is. Ik heb geleerd te wachten.'); else { await z.zeg('E.K. Dat bootje. Ik heb het altijd een beetje geweten. Maar je hoopt dat je je vergist, bij een vriend.'); await z.zeg('Dank je dat je het toch geeft. Dat was vast niet makkelijk.'); z.zet(() => { v.k.evert = 'gegeven'; }); } }
};
export const BLAD17 = '14 januari 1987. Er lag nog een bootje aan de steiger. E.K. op de boeg.<br><br>Hij moet hem ook gezien hebben. Ik heb hem er niet naar gevraagd. Misschien had hij een reden.';

// ───── gesprekken: iemand vraagt je iets, en weet het de volgende keer nog ─────
// vraag: [vraag, [[antwoord, reactie, band, wat hij of zij later zegt], …]]
export const VRAAG = {
  riet: [
    ['Er zit een merel met een gebroken vleugel in de doos. Hij gaat het niet redden, denk ik. Wat zou jij doen?', [['Bij hem blijven tot het klaar is.', 'Dat doe ik ook. Meestal met de radio zachtjes aan.', 1, 'Die merel is er nog, trouwens. Ik bleef erbij, zoals jij zei. En toen ging hij eten.'], ['Laten inslapen. Dat is het eerlijkst.', 'Soms wel. Je durft het tenminste te zeggen.', 0, 'Over die merel had je gelijk. Het was beter zo.'], ['Het is maar een merel.', 'Zo. Dan hoop ik dat jij nooit in mijn doos terechtkomt.', -1, 'Er was hier weer een merel. “Maar een merel”, dacht ik toen. Dat was jouw zin.']]],
    ['Denk jij dat iemand kan veranderen als hij oud is?', [['Ja. Anders zou ik niet zoeken.', 'Goed antwoord. Ik moet iemand bellen. Morgen. Of overmorgen.', 1, 'Ik heb gebeld. Met wie zeg ik niet. Maar hij nam op.'], ['Meestal niet.', 'Nee. Meestal niet. Dat “meestal” is dan mooi meegenomen.', 0, '“Meestal niet”, zei jij. Ik oefen op de uitzondering.'], ['Dat hangt van hem af.', 'Ik zei niet dat het een hij was.', 0, '“Dat hangt van hem af”, zei jij. Ik heb het hem gevraagd. Hij keek naar een spreeuw.']]]],
  harm: [
    ['Mijn dochter vraagt of ze na school mee mag, het land op. Het is modder en kou. Moet ik dat willen?', [['Neem haar mee.', 'Dan moet ik laarzen kopen. Maat achtendertig.', 1, 'Ze gaat nu elke woensdag mee, mijn dochter. Ze vindt nesten waar ik overheen kijk.'], ['Vraag haar wat ze er wil doen.', 'Vragen. Ja. Dat doe ik eigenlijk nooit.', 1, 'Ik heb het gevraagd, aan mijn dochter. Ze wil niet helpen, ze wil kijken. Dat mag dus ook.'], ['Dat moet je zelf weten.', 'Ja. Daar was ik al.', 0, 'Die dochter van mij staat nu gewoon elke woensdag in de schuur. Er viel niks meer te beslissen.']]],
    ['Er loopt al een week een hond los in het land. Van de buren. Wat zou jij doen?', [['Met de buren gaan praten.', 'Dan moet ik koffie drinken met die lui. Maar goed.', 1, 'Ik heb koffie gedronken met de buren. De hond zit nu vast. Ze hadden er appeltaart bij.'], ['Een briefje in de bus.', 'Dat is net niet praten. Kan ook.', 0, 'Dat briefje in de bus heeft gewerkt. Ik kreeg er een terug, met drie uitroeptekens.'], ['Hem wegjagen, hard.', 'De grutto’s vliegen dan net zo hard weg, slimmerik.', -1, 'Ik heb die hond weggejaagd, zoals jij zei. Twee nesten zijn verlaten. Dus dat doen we niet meer.']]]],
  samira: [
    ['Ik kan het duin deze zomer dichtdoen. Rust voor de vogels. Maar dan mag er ook geen kind meer in. Wat vind jij?', [['Dicht. De vogels kunnen nergens anders heen.', 'Dat dacht ik ook. Ik ga wel boze mails krijgen.', 1, 'Het duin was dicht. Achtenveertig boze mails. En elf jonge plevieren.'], ['Half dicht. Met een pad en uitleg.', 'Dat is meer werk. En waarschijnlijk beter.', 1, 'Er liep hier een meisje van acht over het halve pad. Ze stelde me elf vragen. Precies elf.'], ['Openlaten. Mensen gaan toch wel.', 'Als ik zo dacht, had ik een ander beroep.', -1, 'Het duin bleef open, zoals jij wilde. Ik heb dit jaar niets te laten zien.']]],
    ['Heb jij wel eens iets gemeld waar je later spijt van had?', [['Ja. Je leert ervan.', 'Fijn. Mensen die nooit spijt hebben, geef ik geen geheimen.', 1, 'Ik dacht laatst aan wat je zei over spijt. Ik heb iemand een tweede kans gegeven.'], ['Nee, nog nooit.', 'Dan komt het nog. Echt.', 0, 'En? Nog steeds nergens spijt van?'], ['Dat gaat je niets aan.', 'Klopt. Dan weet ik dat ook.', -1, 'Ik vraag maar niets persoonlijks. Dat had je liever niet.']]]],
  bram: [
    ['Eerlijk. Volg jij me nou eigenlijk?', [['Nee. Maar ik wil het best eens zien.', 'Dat is het beste nee dat ik ooit heb gehad.', 1, 'Je hebt gekeken, hè? Ik zag het aan één weergave uit Elzerdorp.'], ['Ja, sinds gisteren.', 'Gisteren! Dan mis je de eerste vierhonderd filmpjes.', 0, 'Vierhonderd filmpjes, en je bent bij welke? Laat maar.'], ['Ik kijk liever naar vogels.', 'Oef. Die ga ik in mijn hoofd nog een paar keer terughoren.', 0, '“Ik kijk liever naar vogels.” Ik heb het op mijn lenskap geschreven.']]],
    ['Iemand biedt me duizend euro om een lawaaispeaker aan te prijzen. Je weet wel, voor vogelgeluiden in het bos. Doen?', [['Niet doen. Vogels raken ervan in de war.', 'Ja. Ik wist het al. Ik wilde het iemand horen zeggen.', 1, 'Ik heb nee gezegd tegen die speaker. Mijn moeder vond het zonde. Ik niet.'], ['Wel doen, en er een waarschuwing bij.', 'Slim. Of slap. Ik kom er nog op terug.', 0, 'Die waarschuwing bij die speaker heeft niemand gelezen. Ik haal het filmpje eraf.'], ['Doen. Geld is geld.', 'Dat zei mijn moeder ook. En die houdt niet eens van vogels.', -1, 'Geld is geld, zei je. Er stonden er zes in het Hollebos. Tegelijk. Dat was jouw idee.']]]],
  ilse: [
    ['Ik heb geld voor één ding: verlichting bij de speeltuin of een groen dak op het stadhuis. Wat zou het moeten zijn?', [['De speeltuin. Kinderen eerst.', 'Van een vogelteller had ik dat niet verwacht. Mooi.', 1, 'De lampen bij de speeltuin hangen. Ze gaan om tien uur uit, dat was mijn idee. Voor de vleermuizen.'], ['Het groene dak.', 'Dat had ik wél verwacht, van een vogelteller.', 0, 'Het dak is groen. Er broedt al een scholekster op. Hij schreeuwt door elke vergadering.'], ['Maakt niet uit, het wordt toch vergaderd.', 'Zo praat iemand die vaker in een stadhuis is geweest. Leuk is het niet.', -1, 'Er is inderdaad over vergaderd. Er is geen lamp en geen dak. Gefeliciteerd.']]]],
  winston: [
    ['Er wil een man mijn boot kopen. Voor een restaurant. Tafeltjes erin, lampjes. Goed geld.', [['Een boot hoort te varen.', 'Precies. Dank je. Ik begon te twijfelen, van die lampjes.', 1, 'Ik heb die restaurantman weggestuurd. Hij was net te laat voor de vloed, dus hij moest wachten. Met lampjes.'], ['Wat wil je zelf?', 'Dat vraagt niemand ooit. Varen, denk ik. Zolang mijn knieën meedoen.', 1, 'Mijn knieën doen nog mee. Je vroeg ernaar, vandaar.'], ['Neem het geld.', 'En dan? Aan wal zitten en naar water kijken?', -1, 'Ik heb het geld niet genomen. Ik vertel het alleen omdat jij dacht van wel.']]],
    ['Als je heen vaart, waar denk je dan aan?', [['Aan wat ik ga zien.', 'Kees ook. Hij stond altijd voorop. Zeeziek en gelukkig.', 1, 'Denk je nog steeds aan wat je gaat zien? Goed. Dan sta jij voorop.'], ['Of ik mijn brood heb meegenomen.', 'Ha! Een zeeman.', 1, 'Brood mee? Ik vraag het maar even.'], ['Aan niks.', 'Dat is moeilijker dan het klinkt.', 0, 'Ik heb het geprobeerd, aan niks denken. Tot halverwege.']]]],
};
// iedereen vertelt iets anders over Kees
export const OVER = {
  riet: ['Hij kon niet koken en niet dansen. Maar als hij je aankeek, dacht je dat je zeldzaam was.', 'Eén keer heeft hij hier een nacht gewaakt bij een kerkuil. In de ochtend was de uil beter en Kees verkouden.', 'Op mijn verjaardag gaf hij me een veer. Elk jaar een andere. Ik heb er eenendertig.'],
  harm: ['Hij telde mijn koeien ook mee. “Voor de zekerheid”, zei hij. Het klopte altijd.', 'We hebben één keer ruzie gehad. Over een sloot. Zes jaar niet gesproken, wel elke dag gezwaaid.'],
  samira: ['Ik was acht. Ik vroeg hem of vogels weten dat ze vogels zijn. Hij heeft daar een week over nagedacht en me toen een kaart gestuurd. “Ik denk van wel.”', 'Hij liep altijd achteruit weg bij een nest. Ik doe het nu ook. Ik ben al twee keer in een konijnenhol gevallen.'],
  bram: v => v.k.bram === 'apart' ? ['Ik heb al zijn brieven gelezen. Hij is grappiger dan ik. Dat steekt.', 'Hij heeft één filmpje van mij gezien. Hij zei: “Je praat door de merel heen.” Dat was alles.'] : ['Die oude? Nooit gesproken. Ze zeggen dat hij uilen zag die er niet waren.', 'Geen foto, dus niet gebeurd. Zo werkt het nu eenmaal. Denk ik.'],
  ilse: ['Hij heeft ooit een uur in mijn wachtkamer gezeten. Hij liet een briefje achter over het zwaluwnest boven de deur. Het hangt er nog. Het nest ook.'],
  winston: ['Hij was mij nog geld schuldig, voor vijfendertig keer varen. Na de laatste keer gaf hij me zijn thermoskan. We staan quitte.', 'Eén winter was het ijs te dik. Toen heeft hij de hele dag op de steiger gestaan. Met zijn kijker. Naar het noorden.'],
  kees: ['Over mij? Er valt niet veel te vertellen. Ik was er meestal niet bij, ik keek naar iets anders.', 'Ik heb te weinig gezegd in mijn leven. Vogels vinden dat prettig. Mensen minder.', 'Riet komt zondag eten. Ik heb de soep al opgezet. Ik ga er deze keer niet bij weglopen.'],
};
// wie je helemaal vertrouwt, doet iets terug: [zin, geld, melding]
export const VRIEND = {
  riet: ['Hier. Uit de pot voor de opvang. Nee, niet zeuren. Jij brengt me meer dan die pot ooit gedaan heeft.', 80], harm: ['Neem mee, een kaas. En dit ook, voor onderweg. Aan niemand vertellen dat ik dat doe.', 80],
  samira: ['Ik geef dit nooit door, maar jou wel. Er zit iets bijzonders. Ik zet het op je kaart.', 0, 1], bram: ['Ik heb iets gevonden en nog niets online gezet. Jij mag eerst. Het staat op je kaart.', 0, 1],
  ilse: ['De gemeente heeft een potje voor vrijwilligers. Het was nog nooit gebruikt. Hier maar even tekenen.', 120], winston: ['Vanochtend iets geks gezien vanaf het water. Ik zeg het alleen tegen jou. Kijk op je kaart.', 0, 1],
};
export const KOUD = { riet: 'Ik heb het druk met de dieren. Een andere keer.', harm: 'Ik heb werk.', samira: 'Blijf op het pad. Dat is alles wat ik te zeggen heb.', bram: 'Laat me maar even.', ilse: 'Mijn agenda zit vol.', winston: 'Ik vaar zo uit. Zonder jou.' };
// de brief zonder postzegel
export const BRIEFRIET = async (z, v) => {
  await z.vertel('Je denkt aan de brief van Kees. De brief zonder postzegel, met haar naam erop.');
  const a = await z.kies(['(haar de brief geven)', 'Ik heb een brief gevonden. Kees heeft hem nooit verstuurd.', '(niets zeggen)']);
  if (a === 2) { await z.vertel('Het is zijn brief. Misschien wil hij hem zelf nog geven.'); z.zet(() => { v.k.brief = 'bewaard'; }); return; }
  await z.vertel('Ze leest hem staand. Dan gaat ze zitten en leest ze hem nog een keer.'); await z.zeg('Vierentwintig jaar. En ik maar denken dat hij slecht hoorde.'); await z.zeg('Dank je. Ik weet nog niet of ik blij ben. Maar dank je.'); z.zet(() => { v.k.brief = 'gegeven'; }); z.band('riet', 2);
};

// ───── filmpjes: wat Kees erbij zegt ─────
export const FILM = {
  2: ['Een boekje begint met één vogel. De rest komt vanzelf.', 'Wie goed zoekt, wordt soms ook gezien.'],
  3: ['Een geheim weegt niets, zolang je het zelf draagt.', 'En land kijkt niet op van een paaltje meer of minder. De vogels wel.'],
  4: ['Ze gaan zonder gedag te zeggen. Elk jaar weer.', 'En wie iets heel graag wil zien, die ziet het ook.'],
  5: ['Vlierplaat, januari 1987. Drie uur lopen door de sneeuw.', 'Ik keek naar hem. En toen keek hij naar mij.', 'Dat is alles wat er gebeurde. Het was genoeg voor een heel leven.'],
  6: ['Er zijn dagen dat er niets bijzonders vliegt.', 'Dat zijn ook goede dagen.'],
};
