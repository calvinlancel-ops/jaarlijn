// Het verhaal: "Het boekje van Kees". Alleen tekst en volgorde; verhaal.js laat het gebeuren.
// Een gesprek is een gewone functie: z.zeg() is een zin van de ander, z.kies() geeft het nummer van jouw antwoord,
// z.vertel() is wat je zelf ziet of denkt, z.zet() bewaart iets pas als het gesprek helemaal klaar is.

import { leeg, licht, evert1, keesEvert } from './keestekst.js';
export const HOOFDSTUK = [null,
  { naam: 'De sleutel', wanneer: 'Lente' }, { naam: 'Toen en nu', wanneer: 'Lente' }, { naam: 'De Gruttopolder', wanneer: 'Zomer' },
  { naam: 'De trek', wanneer: 'Herfst' }, { naam: 'Vlierplaat', wanneer: 'Winter' }, { naam: 'Vrij als een vogel', wanneer: 'Altijd' }];

// welk deel van de wereld wanneer opengaat
export const GEBIEDEN = [null,
  { naam: 'Rond de hut', plekken: ['hut', 'polder', 'dorp', 'landgoed', 'kerkhof'] },
  { naam: 'De kust en het bos', plekken: ['strand', 'duin', 'wad', 'haven', 'bos', 'naald', 'rivier', 'heide', 'meer', 'veen', 'hunebed', 'zand', 'kooi', 'snelweg', 'zeehaven', 'stort', 'kreken', 'dijk', 'pier', 'wadloop', 'terp', 'spoor'], n: 8, zin: 'De kust en het bos gaan open' },
  { naam: 'Over de rivier', plekken: ['akker', 'groeve', 'stad', 'beekdal', 'oog', 'fort', 'camping', 'wrak', 'delta', 'gemaal', 'sport', 'pont', 'kassen', 'wijk', 'tuinen', 'zuid'], n: 20, zin: 'De bruggen en de vaarroute naar Lepeloog gaan open' },
  { naam: 'Vlierplaat', plekken: ['eiland'], n: 45, zin: 'De boot naar Vlierplaat vaart' }];

export const MENSEN = {
  riet: { naam: 'Riet', wie: 'Runt de vogelopvang, oude vriendin van Kees', nr: 6, thuis: 'dorp' },
  harm: { naam: 'Harm', wie: 'Boer in de Gruttopolder', nr: 0, thuis: 'polder' },
  samira: { naam: 'Samira', wie: 'Boswachter', nr: 7, thuis: 'duin', kijker: 1 },
  bram: { naam: 'Bram', wie: 'Vogelaar met 40.000 volgers', nr: 2, thuis: 'strand', kijker: 1 },
  ilse: { naam: 'Ilse van Loon', wie: 'Wethouder in Merelstad', nr: 4, thuis: 'stad' },
  winston: { naam: 'Winston', wie: 'Schipper', nr: 3, thuis: 'wad' },
  gerrit: { naam: 'Gerrit', wie: 'Ving vogels in het Hollebos', nr: 0, thuis: 'bos', apart: 1 },
  evert: { naam: 'Evert Kramer', wie: 'Was in 1987 voorzitter van de vogelclub', nr: 1, thuis: 'haven', apart: 1 },
  kees: { naam: 'Kees', wie: 'Telde hier veertig jaar vogels', nr: 1, thuis: 'hut', kijker: 1 },
};

const KUST = ['scholekster', 'zilvermeeuw', 'bonte-strandloper', 'drieteenstrandloper', 'kokmeeuw', 'bergeend', 'lepelaar', 'kleine-mantelmeeuw', 'stormmeeuw', 'wulp', 'tureluur', 'rosse-grutto', 'aalscholver', 'visdief', 'eider', 'rotgans', 'bontbekplevier', 'zilverplevier', 'kanoet', 'steenloper', 'grote-mantelmeeuw'];
const WEIDE = ['grutto', 'kievit', 'tureluur', 'scholekster', 'veldleeuwerik', 'gele-kwikstaart', 'graspieper', 'slobeend', 'wulp', 'watersnip', 'ooievaar', 'zomertaling', 'krakeend', 'witte-kwikstaart', 'kemphaan'];
const TREK = ['koperwiek', 'kramsvogel', 'kolgans', 'brandgans', 'keep', 'sijs', 'goudplevier', 'smient', 'grauwe-gans', 'spreeuw', 'vink', 'graspieper', 'kievit', 'watersnip', 'veldleeuwerik', 'rotgans', 'bonte-strandloper', 'zanglijster', 'pijlstaart', 'wintertaling', 'boerenzwaluw', 'tapuit'];

// ───── gesprekken ─────
const riet1 = async (z, v) => {
  await z.zeg('Hé. Jij komt uit de hut van Kees.');
  const a = await z.kies(['Dat klopt. Ik heb de sleutel gekregen.', 'Wie is Kees?', 'Ik zocht gewoon een plek om vogels te kijken.']);
  if (a === 0) await z.zeg('Dan heeft hij je dus uitgekozen. Hij zei al dat er iemand zou komen.');
  if (a === 1) await z.zeg('Kees Verhoef. Veertig jaar lang telde hij hier elke vogel. Weer of geen weer.');
  if (a === 2) await z.zeg('Zo begon Kees ook. En toen bleef hij veertig jaar.');
  await z.zeg('Ik ben Riet. Ik vang vogels op in Elzerdorp, die met een kapotte vleugel. Kees bracht ze altijd binnen in zijn jaszak.');
  const b = await z.kies(['Waar is hij nu?', 'Er zijn bladzijden uit zijn boekje gescheurd.']);
  if (b === 0) await z.zeg('Vorige winter hing hij zijn kijker aan de spijker en deed hij de deur dicht. Meer mag ik niet zeggen.');
  else await z.zeg('Gescheurd? Nee joh, verstopt. Zestien houten kistjes, op elke plek één. Met een witte uil erop geschilderd.');
  if (b === 0) await z.zeg('Maar zijn bladzijden zijn er nog. Hij verstopte ze in zestien houten kistjes, op elke plek één. Met een witte uil erop.');
  await z.zeg('Weet je wat hij tegen elke beginner zei? Eerst kijken, dan pas praten. Zoek maar eens vijf soorten bij elkaar.');
  const c = await z.kies(['Vijf? Dat lukt vanmiddag nog.', 'Ik ken er nog bijna geen.']);
  await z.zeg(c === 0 ? 'Ha! Die bravoure had hij ook.' : 'Des te beter. Dan kijk je tenminste nog echt.');
};
// wie het boekje in de hut liet liggen: Riet komt het onderweg zelf brengen
const riet0 = async (z, v) => {
  await z.zeg('Hé, wacht even! Jij bent toch van de kijkhut? Jij hebt de sleutel gekregen.');
  const a = await z.kies(['Dat klopt.', 'Wie ben jij?', 'Ik was even vogels aan het kijken.']);
  await z.zeg(['En dan laat je het belangrijkste liggen. Dit lag nog op de plank voor het raam.', 'Riet. Ik vang vogels op in Elzerdorp, die met een kapotte vleugel. En dit lag nog op de plank in de hut.', 'Dat zie ik, en dat had hij mooi gevonden. Maar je liet wel iets liggen.'][a]);
  await z.vertel('Ze haalt een oud veldboekje onder haar jas vandaan. De hoeken zijn rond gesleten.');
  await z.zeg('Het is van Kees Verhoef. Veertig jaar lang telde hij hier elke vogel. Weer of geen weer. Nu is het voor jou.');
  if (a !== 1) await z.zeg('Ik ben Riet trouwens. Ik vang vogels op in Elzerdorp. Kees bracht ze altijd binnen in zijn jaszak.');
  const b = await z.kies(['Waar is hij nu?', 'Er zijn bladzijden uit gescheurd.']);
  if (b === 0) await z.zeg('Vorige winter hing hij zijn kijker aan de spijker en deed hij de deur dicht. Meer mag ik niet zeggen.');
  await z.zeg(b === 0 ? 'Maar er missen bladzijden. Die verstopte hij in zestien houten kistjes, op elke plek één. Met een witte uil erop.' : 'Gescheurd? Nee joh, verstopt. Zestien houten kistjes, op elke plek één. Met een witte uil erop geschilderd.');
  await z.zeg('Kijken kun je al, zie ik. Het eerste kistje staat in de Gruttopolder. Volg de gele lijn maar.');
};
const harm1 = async (z, v) => {
  await z.zeg('Staan blijven. Je loopt zo het land in waar mijn grutto’s zitten.');
  const a = await z.kies(['Sorry, dat wist ik niet.', 'Ik zoek iets van Kees.', 'Het is toch gewoon gras?']);
  if (a === 0) { await z.zeg('Dat zeggen ze allemaal. Maar jij kijkt er tenminste bij alsof je het meent.'); z.band('harm', 1); }
  if (a === 1) { await z.zeg('Van Kees? Zeg dat dan meteen.'); z.band('harm', 1); }
  if (a === 2) { await z.zeg('Gewoon gras. Tuurlijk. En de zee is gewoon water.'); z.band('harm', -1); }
  await z.zeg('Ik ben Harm. Kees kwam hier elk voorjaar tellen. Dan zette hij stokjes bij de nesten, en ik maaide eromheen.');
  await z.zeg('In zijn eerste jaren zaten hier zestig paar grutto’s. Nu mag ik blij zijn met twaalf.');
  const b = await z.kies(['Hoe komt dat?', 'Doe je er zelf iets aan?']);
  if (b === 0) await z.zeg('Droger land, eerder maaien, minder insecten. En ja, ik deed daar zelf aan mee. Van de lucht kan ik mijn koeien niet voeren.');
  else { await z.zeg('Ik laat een stuk nat en ik maai laat. Dat kost me geld. Maar toen Kees wegbleef, wilde ik niet degene zijn die ermee stopte.'); z.band('harm', 1); }
  await z.zeg('Als je echt wilt snappen wat hij zag, ga dan naar de kust en het bos. Maar zorg eerst dat je een stuk of acht soorten kent.');
};
const riet2 = async (z, v) => {
  await z.zeg('Kom binnen, kijk niet naar de rommel. Er zit een torenvalk in het fietsschuurtje.');
  await z.zeg(`Acht soorten al, hoor ik. ${v.b.harm > 0 ? 'En Harm vond je aardig. Dat zegt hij één keer per tien jaar.' : 'Harm bromde wat over je. Dat doet hij bij iedereen.'}`);
  const a = await z.kies(['Wat zocht Kees eigenlijk?', 'Waarom liet hij alles achter?']);
  await z.zeg(a === 0 ? 'Hij schreef op wat er verdween en wat er terugkwam. Dat kun je alleen zien als je heel lang kijkt.' : 'Omdat iemand het af moet maken, denk ik. Hij kon het zelf niet meer.');
  await z.zeg('Zijn leven lang zag hij de kemphaan en de zomertortel minder worden. Maar de lepelaar en de zeearend kwamen terug. Het is niet alleen maar verdrietig.');
  await z.zeg('Ga eens langs Samira in de Blonde Duinen. Dat is de boswachter. Ze kan wel iemand gebruiken die stil kan zijn.');
  const b = await z.kies(['Ik kan heel goed stil zijn.', 'Is ze streng?']);
  await z.zeg(b === 0 ? 'Dat zei je net te hard. Maar vooruit.' : 'Alleen als je van het pad gaat. Dus ja.');
  if ([5, 6, 7].includes(z.nu)) { await z.zeg('Ga maar snel. Er wordt nu gebroed in de duinen, dus ze komt handen tekort. En trek dichte schoenen aan.'); return; }
  await z.zeg('Wacht wel tot mei. Dan wordt er gebroed in de duinen, en dan kan ze je pas echt gebruiken.');
  const c = await z.kies(['Tot in mei, dan. (naar mei)', 'Ik kijk eerst nog rond in de lente.']);
  if (c === 0) z.maand(5);
  await z.zeg('Doe Samira de groeten. En trek dichte schoenen aan.');
};
const samira1 = async (z, v) => {
  await z.zeg('Goed dat je er bent. Praat zacht, en kijk niet te lang naar rechts.');
  const a = await z.kies(['Wat zit er rechts?', '(knikken en niets zeggen)']);
  await z.zeg(a === 0 ? 'Een strandplevier. Op eieren.' : 'Heel goed. Er zit daar een strandplevier. Op eieren.');
  await z.zeg('Een vogeltje van niks, zo groot als een mus, plat op het zand. In heel Nederland broeden er nog maar een paar honderd.');
  await z.zeg('Eén hond, één drone, tien mensen met een lens, en het nest is weg. Alleen Kees en ik wisten altijd waar het zat. En nu jij.');
  const b = await z.kies(['Bij mij is het veilig.', 'Waarom vertel je mij dit?']);
  await z.zeg(b === 0 ? 'Dat hoop ik. Het is makkelijk om te zeggen als er nog niemand om vraagt.' : 'Omdat Riet zegt dat je kijkt voordat je praat. En omdat ik niet overal tegelijk kan zijn.');
  await z.zeg('Tel jij de kust voor me? Vier soorten die bij strand of wad horen, goed door je kijker bekeken. Dan weet ik of het er rustig genoeg is.');
};
const bram1 = async (z, v) => {
  await z.zeg('Yo! Jij bent die nieuwe van de hut, toch? Bram. Veertigduizend volgers, je kent me vast.');
  const a = await z.kies(['Nog nooit van je gehoord.', 'Ja! Ik kijk je filmpjes.', 'Wat zoek je hier?']);
  if (a === 0) { await z.zeg('Au. Eerlijk, dat wel.'); }
  if (a === 1) { await z.zeg('Kijk, iemand met smaak.'); z.band('bram', 1); }
  if (a === 2) await z.zeg('Recht op de man af. Prima.');
  await z.zeg('Luister. Er zit hier ergens een strandplevier op eieren. Ik heb één goede opname nodig. Samira zegt niks, maar jij was bij haar.');
  await z.zeg('Honderdvijftig euro als je me de plek wijst. En ik noem je naam. Ik blijf op afstand, erewoord.');
  const b = await z.kies(['Hier, ik wijs het je op de kaart. (€ 150)', 'Nee. Die plek vertel ik aan niemand.', 'Zeker. Helemaal aan de andere kant van de pier.']);
  if (b === 0) {
    await z.zeg('Held. Dit wordt mijn beste filmpje ooit.');
    const c = await z.kies(['Je blijft echt op afstand, hè?', 'Laat het geld maar zien.']);
    await z.zeg(c === 0 ? 'Tuurlijk joh. Wat denk je wel.' : 'Alsjeblieft. Zaken zijn zaken.');
    z.zet(() => { v.k.nest = 'vertel'; }); z.geld(150, 'tip voor Bram'); z.band('bram', 1);
  } else if (b === 1) {
    await z.zeg('Serieus? Het is een vógel. Iedereen mag dat toch zien?');
    const c = await z.kies(['Zien wel. Wegjagen niet.', 'Zoek een plevier die niet op eieren zit.']);
    await z.zeg(c === 0 ? 'Hm. Je klinkt als Kees. Dat was geen compliment.' : 'Bijdehand. Nou ja. Ik zie je wel weer.');
    z.zet(() => { v.k.nest = 'zwijg'; }); z.band('samira', 1);
  } else {
    await z.zeg('De pier? Daar was ik vanochtend nog. Nou, als jij het zegt. Top!');
    await z.vertel('Bram loopt met grote stappen de verkeerde kant op.');
    z.zet(() => { v.k.nest = 'mis'; }); z.band('bram', -1); z.band('samira', 1);
  }
};
const samira2 = async (z, v) => {
  if (v.k.nest === 'vertel') {
    await z.zeg('Het nest is leeg.');
    await z.zeg('Vrijdag stond het filmpje online. Zaterdag stonden er zestig mensen in het duin. De plevier kwam niet meer terug.');
    const a = await z.kies(['Dat was ik. Ik heb het Bram verteld.', '(niets zeggen)', 'Hij beloofde dat hij op afstand zou blijven.']);
    if (a === 0) { await z.zeg('Dat wist ik al. Maar dat je het zelf zegt, dat scheelt.'); await z.zeg('Doe het nooit meer. En help me om het goed te maken.'); z.zet(() => { v.k.bekend = 1; }); z.band('samira', 0); }
    if (a === 1) { await z.zeg('Bram noemde je naam, in de derde minuut. Ik had liever gehad dat jij het zei.'); z.band('samira', -2); }
    if (a === 2) { await z.zeg('Hij wel. De andere negenenvijftig niet. Zo gaat dat met een geheim.'); z.band('samira', -1); }
  } else {
    await z.zeg('Kom eens kijken. Drie stuks, net uit het ei. Net pluizige kurken op pootjes.');
    await z.zeg(v.k.nest === 'mis' ? 'En ik zag Bram twee uur lang bij de pier in de regen liggen. Weet jij daar toevallig iets van?' : 'Bram heeft het me gevraagd, en Riet, en jou vast ook. Het nest is nooit gevonden.');
    const a = await z.kies(v.k.nest === 'mis' ? ['Geen idee waar je het over hebt.', 'Hij wilde het zo graag weten.'] : ['Ik had het beloofd.', 'Hij bood me honderdvijftig euro.']);
    await z.zeg(v.k.nest === 'mis' ? 'Ik heb in tijden niet zo gelachen.' : a === 0 ? 'Beloven doen er veel. Dank je.' : 'En je zei nee? Dan heb je iets duurders bewaard.');
  }
  await z.zeg('Iets anders. De bruggen over de rivier zijn weer open. Aan de overkant liggen de akkers, de groeve en Merelstad.');
  await z.zeg('Maar ga eerst naar Harm. Er staan landmeters in zijn polder. Hij belde me, en Harm belt nooit.');
  const c = await z.kies(['Ik ga er meteen heen. (naar juni)', 'Ik kijk hier eerst nog wat rond.']);
  if (c === 0) z.maand(6);
  await z.zeg(c === 0 ? 'Zeg dat ik achter hem sta.' : 'Doe dat. Maar wacht niet tot het gras gemaaid is. In juni zitten de jongen er nog.');
};
const harm2 = async (z, v) => {
  await z.zeg('Zie je die paaltjes met die oranje linten? Daar komt een distributiecentrum. Elf voetbalvelden groot.');
  const a = await z.kies(['Dat kan toch niet zomaar?', 'Heb jij het land verkocht?']);
  await z.zeg(a === 0 ? 'Jawel hoor. Ze zeggen dat hier niks bijzonders zit. Niemand heeft geteld sinds Kees wegbleef.' : 'Nog niet. Er ligt een contract op de keukentafel. Al drie weken.');
  await z.zeg('Ik zal eerlijk zijn. Het is meer geld dan ik in twintig jaar verdien. En mijn dochter wil geen boer worden zoals ik.');
  const b = await z.kies(['Als je tekent, ben jij het die de grutto’s wegjaagt.', 'Ik snap het. Wat zou jij nodig hebben om te blijven?', 'Het is jouw land. Ik tel alleen wat er zit.']);
  if (b === 0) { await z.zeg('Zo. Die komt aan. Jij hebt makkelijk praten, met je verrekijker.'); z.zet(() => { v.k.harm = 'druk'; }); z.band('harm', -1); }
  if (b === 1) { await z.zeg('Dat heeft nog niemand me gevraagd. Een vergoeding voor nat land. En iemand die telt, zodat ik kan laten zien waarvoor ik het doe.'); await z.zeg('Als je dat rond krijgt, gooi ik dat contract in de kachel.'); z.zet(() => { v.k.harm = 'steun'; }); z.band('harm', 2); }
  if (b === 2) { await z.zeg('Dat had Kees ook kunnen zeggen. Goed. Tel dan. Dan beslis ik als ik weet waarover ik beslis.'); z.zet(() => { v.k.harm = 'eerlijk'; }); z.band('harm', 1); }
  await z.zeg('Aan het eind van de zomer beslist de gemeente. Als er weidevogels in jouw boekje staan, met een foto erbij, dan kunnen ze er niet omheen.');
  await z.zeg('En ga ook eens in het donker op pad. Er roept hier ’s nachts een uil, en die tellen ze bij de gemeente dubbel.');
};
const ilse1 = async (z, v) => {
  await z.zeg('Van Loon. Ik heb vijf minuten. U bent de… vogelteller?');
  const a = await z.kies(['Ik kom voor de Gruttopolder.', 'Zeg maar gewoon jij.']), jij = a === 1; z.zet(() => { v.k.jij = jij ? 1 : 0; }); // zeg je dat, dan doet ze dat ook
  await z.zeg(a === 0 ? 'Ah. Acht hectare, tweehonderd banen. U begrijpt dat ik daar iets tegenover moet kunnen zetten.' : 'Goed. Jij, dan. Tweehonderd banen liggen er op tafel. Wat ligt er tegenover?');
  if (v.k.grijs) await z.zeg((jij ? 'Je' : 'U') + ' bent trouwens de tweede die hier over de heer Verhoef begint. Er was een meneer met een grijze jas. Hij wilde zijn oude brieven inzien.');
  await z.vertel('Je legt je tellingen, je foto en je uil op haar bureau. Twaalf paar grutto’s. Het is veel minder dan in Kees’ tijd.');
  const b = await z.kies(['Dit is wat er zit. Niet meer, niet minder.', 'Er zitten hier wel vijftig paar grutto’s!', 'Bram zet dit vanavond online als u nee zegt.']);
  if (b === 0) {
    await z.zeg('Twaalf. ' + (jij ? 'Je' : 'U') + ' had ook dertig kunnen zeggen, ik had het niet geweten.');
    const c = await z.kies(['Dan had u er later niets meer aan gehad.', 'Kees telde ook altijd wat er zat.']);
    await z.zeg(c === 0 ? 'Dat is waar. Cijfers die kloppen, daar kan ik mee naar de raad.' : 'Kees Verhoef? Die heeft dertig jaar brieven gestuurd. Ze klopten altijd. We lazen ze nooit.');
    z.zet(() => { v.k.raad = 'eerlijk'; });
  }
  if (b === 1) {
    await z.zeg('Vijftig? Dat staat in geen enkel rapport. Dat is… indrukwekkend.');
    await z.vertel('Ze schrijft het op en onderstreept het twee keer. Je voelt je warm worden.');
    const c = await z.kies(['Eh, naar schatting.', '(niets zeggen)']);
    await z.zeg(c === 0 ? 'Een schatting is genoeg voor vandaag.' : 'Uitstekend. Hier kan ik iets mee.');
    z.zet(() => { v.k.raad = 'overdreven'; });
  }
  if (b === 2) {
    await z.zeg(jij ? 'Dreig je nu met internet?' : 'Dreigt u nu met internet?');
    const c = await z.kies(['Ik noem het openheid.', 'Ja.']);
    await z.zeg(c === 0 ? 'Handig gevonden. Goed, ik zie de reacties al binnenkomen.' : 'Eerlijk is eerlijk. Ik hou van duidelijkheid, niet van chantage.');
    z.zet(() => { v.k.raad = 'bram'; }); z.band('bram', 1);
  }
  await z.zeg((jij ? 'Aan het eind van de zomer hoor je' : 'Aan het eind van de zomer hoort u') + ' van ons. En zeg tegen de heer Verhoef… nee. Laat maar. Zeg hem dat ik ze alsnog lees.');
};
export const uitslag = v => { let p = 0; if (v.k.harm !== 'druk') p++; if (v.k.harm === 'steun') p++; if (v.k.raad === 'eerlijk') p++; if (v.k.raad === 'overdreven') p--; if (v.k.nest !== 'vertel' || v.k.bekend) p++; return p >= 3 ? 'heel' : 'half'; };
const harm3 = async (z, v) => {
  const u = uitslag(v); z.zet(() => { v.k.polder = u; });
  if (u === 'heel') {
    await z.zeg('De brief is er. Ik heb hem drie keer gelezen.');
    await z.zeg('Het gaat niet door. De polder wordt weidevogelreservaat. En ik krijg betaald om hem nat te houden.');
    const a = await z.kies(['Wat heb je met het contract gedaan?', 'Kees zou trots op je zijn.']);
    await z.zeg(a === 0 ? 'Brandde slecht. Duur papier.' : 'Op mij? Op jou, zul je bedoelen. Ik heb alleen niet getekend.');
  } else {
    await z.zeg('De brief is er. Ze doen het half.');
    await z.zeg(v.k.raad === 'overdreven' ? 'Iemand heeft het nageteld. Geen vijftig paar, maar twaalf. Toen geloofden ze de rest ook niet meer.' : v.k.harm === 'druk' ? 'Ik heb een stuk verkocht. Kijk me niet zo aan. Jij zei dat ik het was die ze wegjoeg, en toen dacht ik: dan kan dat er ook nog wel bij.' : 'De ene helft wordt gebouwd, de andere blijft nat. Ze vonden het bewijs te dun.');
    const a = await z.kies(['De helft is niet niks.', 'Dit had anders gekund.']);
    await z.zeg(a === 0 ? 'Zes paar grutto’s. Nee. Dat is niet niks.' : 'Ja. Maar het had ook helemaal weg kunnen zijn.');
  }
  await z.zeg('De jongen zijn weg, trouwens. Vorige week gingen ze, midden in de nacht. Naar Afrika. Ik hoorde ze over het dak gaan.');
  const c = await z.kies(['En nu? (naar september)', 'Ik blijf nog even in de zomer.']);
  if (c === 0) z.maand(9);
  await z.zeg('Nu komt alles van het noorden hierheen. Ga naar Riet, die weet altijd het eerst wat er langskomt.');
};
const riet3 = async (z, v) => {
  await z.zeg('Heb je het gehoord? Het hele dorp staat op zijn kop. Bram heeft een steppearend gezien, op de Stuifheide.');
  await z.zeg('Een steppearend! Daar zijn er in Nederland maar een paar van geweest. Hij heeft er een foto van. Kijk jij eens?');
  z.beeld('zeearend', true); await z.vertel('Op de foto vliegt een enorme roofvogel. Brede planken van vleugels, een zware gele snavel, een korte witte staart.');
  const a = await z.kies(['Dat is echt een steppearend!', 'Dat is een zeearend.', 'Dat lijkt me een buizerd.']);
  z.beeld(null);
  if (a === 1) { await z.zeg('Dat dacht ik dus ook! Die witte staart, hè. En die snavel.'); z.zet(() => { v.k.foto = 'goed'; }); }
  else { await z.zeg(a === 0 ? 'Hm. Een steppearend is donker van onderen, met een donkere staart. Deze is wit.' : 'Een buizerd? Dit beest is twee keer zo groot. En kijk eens naar die witte staart.'); await z.zeg('Het is een zeearend. Prachtig, maar die broeden hier tegenwoordig.'); z.zet(() => { v.k.foto = 'fout'; }); }
  if (v.k.grijs) await z.zeg('En er was iemand aan de deur. Grijze jas, pepermunt. Hij vroeg naar het boekje van Kees. Ik heb gezegd dat ik van niks weet.');
  await z.zeg('Bram heeft het al aan de krant verteld. Morgen staan er tweehonderd auto’s op de hei.');
  const b = await z.kies(['Ik ga met hem praten.', 'Zou hij het zelf weten?']);
  await z.zeg(b === 0 ? 'Doe dat. En denk even na over hoe je het zegt. Dat heeft bij Kees ooit niemand gedaan.' : 'Dat is de vraag. En ook hoe je hem dat vraagt. Bij Kees deed ooit niemand die moeite.');
};
const bram2 = async (z, v) => {
  await z.zeg(v.k.nest === 'mis' ? 'Jij. Twee uur in de regen heb ik bij die pier gelegen.' : 'Hé! Kom je ook voor de steppearend? Hij is net weg, helaas.');
  if (v.k.nest === 'mis') { const m = await z.kies(['Dat had je verdiend.', 'Sorry. Dat was flauw.']); await z.zeg(m === 0 ? 'Misschien. Een beetje.' : 'Ja. Maar oké. Ik vroeg er ook om.'); if (m) z.band('bram', 1); }
  await z.zeg('Tachtigduizend keer bekeken. In één nacht. Dit is het grootste wat ik ooit gevonden heb.');
  const a = await z.kies(['Bram, kijk eens naar de staart. Even onder ons.', '(hard) Dat is een zeearend, en dat weet je best!', 'Mooi filmpje. Wat is het je waard dat ik niets zeg?']);
  if (a === 0) {
    await z.zeg('De staart? Die is… wit.');
    await z.zeg('O nee.');
    const b = await z.kies(['Dat kan iedereen overkomen.', 'Je wilde het te graag.']);
    await z.zeg(b === 0 ? 'Mij niet. Ik ben de gast die het altijd weet. Dat is het hele idee van mij.' : 'Ja. Ik zag de cijfers al voordat ik de vogel zag.');
    const c = await z.kies(['Zeg het zelf. Dan is het jouw verhaal.', 'Ik zeg niets. Maar jij moet het rechtzetten.']);
    await z.zeg(c === 0 ? '“Ik had het fout.” Dat heb ik nog nooit online gezegd.' : 'Dat is netter dan ik verdien.');
    z.zet(() => { v.k.bram = 'apart'; }); z.band('bram', 3);
  }
  if (a === 1) {
    await z.vertel('Overal draaien hoofden zich om. Iemand begint te lachen. Iemand filmt.');
    await z.zeg(v.k.raad === 'overdreven' ? 'Moet jij zeggen. Vijftig paar grutto’s, toch? Ik heb het ook nageteld.' : 'Wow. Oké. Lekker voor je.');
    const b = await z.kies(['Het moest gezegd worden.', 'Zo bedoelde ik het niet.']);
    await z.zeg(b === 0 ? 'Vast. Maar niet zo.' : 'Zo kwam het wel aan.');
    z.zet(() => { v.k.bram = 'openbaar'; }); z.band('bram', -3);
  }
  if (a === 2) {
    await z.zeg('Wacht. Dus het is er géén? En jij wilt er geld voor?');
    await z.zeg('Hier. Honderd euro. We hebben elkaar niet gesproken.');
    await z.vertel('Tweehonderd mensen staan de hele dag naar een lege hemel te kijken.');
    z.zet(() => { v.k.bram = 'geld'; }); z.geld(100, 'zwijggeld');
  }
  await z.zeg('Nou. De lucht zit in elk geval vol. Heb je al omhoog gekeken? Alles trekt.');
};
const riet4 = async (z, v) => {
  await z.zeg({ apart: 'Bram heeft het rechtgezet. “Ik had het fout, en iemand was zo aardig het me eerlijk te zeggen.” Dat was jij, hè.', openbaar: 'Bram heeft zijn kanaal dichtgedaan. Hij had het verdiend, misschien. Maar ik slaap er niet lekker van.', geld: 'Raar verhaal, met die arend. Iedereen is erheen gereden en niemand heeft hem gezien. Weet jij er iets van?' }[v.k.bram] ?? 'De rust is weer terug in het dorp.');
  await z.zeg('Ga zitten. Ik moet je iets over Kees vertellen. Dat had ik eerder moeten doen.');
  await z.zeg('Het was de winter van 1987. Kees was alleen op Vlierplaat. En daar zag hij een sneeuwuil. Wit als een laken, op een duin, in de sneeuw.');
  await z.zeg('Hij had geen camera. Hij vertelde het in het café. En ze lachten hem uit.');
  const a = await z.kies(['Waarom geloofde niemand hem?', 'En jij? Geloofde jij hem?']);
  await z.zeg(a === 0 ? 'Omdat hij alleen was. Omdat hij het zo graag wilde. Omdat het makkelijker was.' : 'Ik zei dat het misschien een zilvermeeuw was geweest. Dat is het ergste wat ik ooit tegen hem gezegd heb.');
  await z.zeg('Daarna is hij elke winter teruggegaan. Vijfendertig winters. En toen was hij te oud voor de boot.');
  await z.zeg('Vorige week belde Winston, de schipper. Hij heeft iets wits zien zitten.');
  const b = await z.kies(['Dan moet ik erheen. (naar januari)', 'Dit moet Kees weten.', 'Ik heb nog wat tijd nodig.']);
  if (b === 1) await z.zeg('Nee. Eerst zeker weten. Nog een keer hoop en dan niks, dat gun ik hem niet.');
  if (b < 2) z.maand(1);
  await z.zeg('Winston ligt aan de steiger bij de Wierdijk. Neem een camera mee. Dit keer moet er een foto zijn.');
};
const winston1 = async (z, v) => {
  await z.zeg('Koud genoeg voor je? Je bent zeker degene van het boekje.');
  const a = await z.kies(['Heb je hem echt gezien?', 'Kende je Kees goed?']);
  await z.zeg(a === 0 ? 'Ik zag iets wits. Groot. En toen ik beter keek, keek het terug. Meeuwen doen dat niet.' : 'Vijfendertig winters heb ik hem overgezet. Heen vertelde hij grapjes. Terug zei hij niks.');
  await z.zeg('De boot is klaar. Je mag hem zelf varen. Wie gaat er mee?');
  const L = [['alleen', 'Ik ga alleen, net als Kees.']]; if ((v.b.samira ?? 0) >= 0) L.push(['samira', 'Samira. Die kent de duinen.']); if ((v.b.bram ?? 0) >= 1) L.push(['bram', 'Bram. Die verdient een echte.']);
  const w = L[await z.kies(L.map(l => l[1]))][0]; z.zet(() => { v.k.mee = w; });
  await z.zeg({ alleen: 'Dacht ik al. Maar maak dit keer wel een foto.', samira: 'Goeie. Ze staat al op het eiland, ze was je voor.', bram: 'Bram? Nou. Iedereen verdient een tweede kans. Ik zet hem vast over.' }[w]);
  await z.zeg('Eén ding. Een sneeuwuil wil uitzicht. Er staat een oude strandpaal op het hoogste duin, daar zou ik beginnen. Zoek eerst zijn sporen. En loop er niet recht op af.');
};
const uilna = async (z, v) => {
  await z.vertel('Hij is het. Wit, groot, stil. Hij draait zijn kop en kijkt je recht aan, met gele ogen. Dan knippert hij, alsof het niets is.');
  await z.bijDeUil();
  await z.vertel('Je telefoon heeft bereik. Eén berichtje en morgen staat het hele land hier.');
  const a = await z.kies(['Alleen Kees hoeft het te weten.', 'Ik meld het, maar pas als hij weer weg is.', 'Iedereen mag dit zien. Ik zet het online.']);
  z.zet(() => { v.k.uil = ['kees', 'later', 'allen'][a]; }); if (a === 2) z.geld(200, 'foto in de krant');
  await z.vertel(['Je stopt de telefoon weg. De wind neemt je voetstappen mee.', 'Je schrijft het op, met datum en tijd. Het kan wachten. De uil heeft geen haast.', 'Binnen een minuut trilt je telefoon. En hij houdt niet meer op.'][a]);
  await z.vertel('Er komt één berichtje van Riet: “Er zit iemand in de hut. Hij wacht op je.”');
};
const kees1 = async (z, v) => {
  await z.vertel('In de hut zit een oude man met een pet op. Hij kijkt niet om. Hij kijkt naar het water.');
  await z.zeg('Een dodaars. Daar, links van het riet. Zie je hem? Nee, nu is hij onder.');
  const a = await z.kies(['Kees?', '(naast hem gaan staan en meekijken)']);
  await z.zeg(a === 0 ? 'Ja. En jij bent de sleutel.' : 'Goed zo. Eerst kijken, dan pas praten.');
  await z.zeg('Riet zei dat je iets bij je had. Ze huilde. Dat doet ze anders alleen bij uien.');
  await z.kies(['(de foto geven)']); z.beeld('sneeuwuil');
  await z.vertel('Hij houdt de foto lang vast. Zijn duim gaat over de rand.');
  await z.zeg('Daar zat hij ook. Op datzelfde duin.');
  await z.zeg('Vijfendertig jaar heb ik gedacht: misschien hadden ze gelijk. Misschien was het een meeuw.');
  z.beeld(null);
  const b = await z.kies(['Het was nooit een meeuw.', 'Nu gelooft iedereen je.', 'Het spijt me dat het zo lang duurde.']);
  await z.zeg(['Nee. Het was nooit een meeuw.', 'Ach. Iedereen. Eén is genoeg.', 'Dat hoeft niet. Ik heb er vijfendertig winters mooi weer voor teruggekregen.'][b]);
  await z.zeg({ kees: 'En je hebt het niemand verteld? Dan laten we hem rustig zitten. Hij heeft een lange reis gehad.', later: 'Je meldt het pas als hij weg is? Zo had ik het moeten doen. Slim.', allen: 'Hij staat al in de krant, zag ik. Nou ja. Laat ze maar komen kijken. Zolang er iemand bij staat die zegt: niet dichterbij.' }[v.k.uil] ?? 'Laat hem maar rustig zitten.');
  await z.zeg(v.k.polder === 'heel' ? 'Ik ben langs de polder gereden. Er stond water op het land. Dat had ik nooit voor elkaar gekregen.' : 'Ik ben langs de polder gereden. De helft staat er nog. Dat is de helft meer dan ik had verwacht.');
  if (v.k.nest === 'vertel') await z.zeg(v.k.bekend ? 'En de plevier, tja. Je hebt het toegegeven. Ik heb ook ooit een nest verraden. Ik was tweeëntwintig. Je vergeet het nooit meer.' : 'Van de plevier heb ik ook gehoord. Schrijf dat ook op. Een boekje waar alleen de mooie dingen in staan, klopt niet.');
  if (v.k.bram === 'apart') await z.zeg('En Bram kwam langs. Hij had mijn brieven gelezen. Alle dertig jaar. Hij wil helpen tellen.');
  await keesEvert(z, v);
  await z.bijKees();
  await z.zeg('Geef me dat boekje eens. En die pen.');
  await z.vertel('Op de laatste bladzijde, onder “Niemand gelooft me”, zet hij een streep. Daaronder schrijft hij jouw naam.');
  await z.zeg('Zo. Nu is het van jou. Er zijn nog heel wat soorten die ik nooit gezien heb. Ga maar.');
  const c = await z.kies(['Kijk je nog even mee?', 'Dank je, Kees.']);
  await z.zeg(c === 0 ? 'Vandaag wel. Kijk, daar is die dodaars weer.' : 'Jij ook. En doe de deur zachtjes dicht. Er zit een roerdomp in het riet.');
};

// ───── de stappen ─────
export const JOU = [{ id: 'riet0', t: 'praat', wie: 'riet', bij: 'jou', lang: 'Riet heeft Kees’ boekje uit de hut meegenomen. Ze staat vlak bij je te zwaaien.', scene: riet0, geef: 1 }, { id: 'riet0b', t: 'praat', wie: 'riet', bij: 'jou', lang: 'Riet kende Kees. Ze staat vlak bij je te zwaaien.', scene: riet1 }];
export const STAPPEN = [null, [
  { id: 'boek', t: 'boek', kort: 'Pak het boekje in de hut', lang: 'Op de plank voor het raam van de kijkhut ligt een oud veldboekje. Loop ernaartoe en pak het.' },
  { id: 'riet1', t: 'praat', wie: 'riet', bij: 'hut', lang: 'Achter de hut, aan het eind van het houten pad, staat iemand op je te wachten.', scene: riet1 },
  { id: 'vijf', t: 'soorten', n: 5, lang: 'Eerst kijken, dan pas praten. Breng vijf soorten op naam. Rond de hut, in de polder en in het dorp zit genoeg.' },
  { id: 'blad1', t: 'blad', plek: 'polder', kort: 'Zoek Kees’ kistje in de Gruttopolder', lang: 'Kees verstopte zijn bladzijden in houten kistjes met een witte uil erop. De eerste ligt in de Gruttopolder.' },
  { id: 'harm1', t: 'praat', wie: 'harm', lang: 'In de Gruttopolder staat een boer naar je te kijken. Hij kende Kees.', scene: harm1 },
  { id: 'acht', t: 'soorten', n: 8, lang: 'Met acht soorten op je lijst ben je klaar voor de kust en het bos.' },
], [
  { id: 'riet2', t: 'praat', wie: 'riet', lang: 'Riet wil je spreken bij haar vogelopvang in Elzerdorp.', scene: riet2 },
  { id: 'samira1', t: 'praat', wie: 'samira', maanden: [4, 5, 6, 7], naar: 5, lang: 'Zoek boswachter Samira op in de Blonde Duinen.', scene: samira1 },
  { id: 'kust', t: 'tel', n: 4, ids: KUST, wat: 'kustvogels', lang: 'Bekijk vier soorten die bij strand of wad horen door je kijker. Soorten die je al kent tellen ook. Het strand, de haven en de Wierdijk zijn goede plekken.' },
  { id: 'bram1', t: 'praat', wie: 'bram', bij: 'strand', maanden: [4, 5, 6, 7], naar: 5, lang: 'Op Strand Zilt staat iemand druk te filmen. Hij wil jou spreken.', scene: bram1 },
  { id: 'leeg', t: 'zoek', bij: 'landgoed', kort: 'Zoek het kistje bij het kasteel', lang: 'Riet belde. In het park van Landgoed Valkenhorst staat een kistje dat niemand kent. Ga kijken.', scene: leeg },
  { id: 'blad4', t: 'blad', n: 4, lang: 'Zoek verder naar Kees’ kistjes. Bij elke bladzijde die je mist staat een aanwijzing.' },
  { id: 'twintig', t: 'soorten', n: 20, lang: 'Kees telde overal. Ga op pad langs de kust en door het bos, tot er twintig soorten op je lijst staan.' },
  { id: 'samira2', t: 'praat', wie: 'samira', maanden: [4, 5, 6, 7], naar: 5, lang: 'Samira heeft nieuws over het nest.', scene: samira2 },
], [
  { id: 'harm2', t: 'praat', wie: 'harm', maanden: [5, 6, 7], naar: 6, lang: 'Er staan landmeters in de Gruttopolder. Ga naar Harm.', scene: harm2 },
  { id: 'weide', t: 'tel', n: 5, ids: WEIDE, wat: 'weidevogels', bij: 'polder', maanden: [3, 4, 5, 6, 7], naar: 6, lang: 'Bekijk vijf soorten weidevogels door je kijker. In de Gruttopolder en langs andere weilanden.' },
  { id: 'wfoto', t: 'foto', ids: WEIDE, ster: 3, maanden: [3, 4, 5, 6, 7], naar: 6, kort: 'Foto van een weidevogel, 3 sterren', lang: 'Maak een foto van minstens drie sterren van een weidevogel. Een grutto, een kievit, een tureluur: alles telt.' },
  { id: 'uil', t: 'uil', kort: 'Vind of hoor een uil, ’s nachts', lang: 'Ga ’s nachts op pad en vind of herken een uil. In het dorp, bij boerderijen en in het bos roepen ze. De warmtekijker en de lamp helpen.' },
  { id: 'licht', t: 'licht', bij: 'hut', kort: 'Ga terug naar de hut', lang: 'Harm reed langs de kijkhut en zag er licht branden. Jij bent hier, dus jij bent het niet. Ga kijken.', scene: licht },
  { id: 'ilse1', t: 'praat', wie: 'ilse', lang: 'Breng je bewijs naar wethouder Ilse van Loon in Merelstad, over de brug.', scene: ilse1 },
  { id: 'tweeendertig', t: 'soorten', n: 32, lang: 'De gemeente denkt na. Verken intussen de overkant van de rivier tot je tweeëndertig soorten hebt.' },
  { id: 'harm3', t: 'praat', wie: 'harm', maanden: [7, 8, 9, 10], naar: 8, lang: 'De brief van de gemeente is er. Harm wacht op je.', scene: harm3 },
], [
  { id: 'riet3', t: 'praat', wie: 'riet', maanden: [8, 9, 10, 11], naar: 9, lang: 'Riet heeft groot nieuws gehoord. Ga naar Elzerdorp.', scene: riet3 },
  { id: 'bram2', t: 'praat', wie: 'bram', bij: 'heide', maanden: [8, 9, 10, 11], naar: 9, lang: 'Bram staat op de Stuifheide, met een foto die niet klopt.', scene: bram2 },
  { id: 'trek', t: 'tel', n: 4, ids: TREK, wat: 'trekvogels', maanden: [9, 10, 11], naar: 10, lang: 'Het is trektijd. Bekijk vier soorten trekvogels door je kijker. Kijk ook eens omhoog.' },
  { id: 'blad8', t: 'blad', n: 8, lang: 'Kees’ boekje is bijna half vol. Vind acht bladzijden.' },
  { id: 'vijfenveertig', t: 'soorten', n: 45, lang: 'Winston neemt alleen mensen mee die weten waar ze naar kijken. Zorg dat je vijfenveertig soorten hebt.' },
  { id: 'riet4', t: 'praat', wie: 'riet', lang: 'Riet wil je iets over Kees vertellen.', scene: riet4 },
  { id: 'evert1', t: 'praat', wie: 'evert', bij: 'haven', lang: 'Winston belde ook nog. De man met de grijze jas staat al een week op de kade van de haven.', scene: evert1 },
], [
  { id: 'winston1', t: 'praat', wie: 'winston', maanden: [11, 12, 1, 2, 3], naar: 1, lang: 'Schipper Winston ligt bij de Wierdijk. Hij heeft iets wits gezien.', scene: winston1 },
  { id: 'eiland', t: 'ga', plek: 'eiland', kort: 'Vaar naar Vlierplaat', lang: 'Stap in de boot aan de steiger bij de Wierdijk en vaar recht naar het noorden, naar Vlierplaat.' },
  { id: 'spoor1', t: 'spoor', i: 0, maanden: [11, 12, 1, 2, 3], naar: 1, lang: 'Zoek op het eiland naar sporen van een grote uil.' },
  { id: 'spoor2', t: 'spoor', i: 1, maanden: [11, 12, 1, 2, 3], naar: 1, lang: 'De veer wees de weg. Zoek het volgende spoor.' },
  { id: 'sneeuwuil', t: 'foto', ids: ['sneeuwuil'], ster: 2, maanden: [11, 12, 1, 2, 3], naar: 1, kort: 'Vind Kees’ vogel en maak een foto', lang: 'Hij moet dichtbij zijn, bij de oude strandpaal op het hoogste duin. Breng hem op naam en maak een foto van minstens twee sterren. Sluip, en loop er niet recht op af.' },
  { id: 'uilna', t: 'vanzelf', kort: 'Kees’ vogel', scene: uilna },
  { id: 'kees1', t: 'praat', wie: 'kees', bij: 'hut', lang: 'Er zit iemand in de kijkhut. Hij wacht op je.', scene: kees1 },
]];

// ───── wat mensen zeggen als er niets hoeft ─────
export const LOS = {
  riet: v => v.h > 5 ? ['Hij komt weer elke zondag koffie drinken. En hij houdt zijn mond niet meer.'] : ['De torenvalk eet weer. Vanmorgen beet hij me, dus het gaat goed.', 'Een gewonde vogel gevonden? Doos, donker, en niet aan zitten.', 'Kees kon een kwartier naar een mus kijken. Een mus!'],
  harm: v => v.k.polder === 'heel' ? ['Hoor je dat? Grutto. Dat blijft zo.', 'Mijn dochter vroeg laatst hoe je een nest vindt. Ik zei niks. Ik wees.'] : v.k.polder ? ['Zes paar. Ik tel ze elke ochtend. Voor de zekerheid.'] : ['Op het pad blijven, dan zijn wij vrienden.', 'Nat land is goed land. Dat snapt alleen een grutto.'],
  samira: v => v.k.nest === 'vertel' ? ['Ik loop nu elke ochtend een extra ronde. Je weet waarom.'] : ['Vanmorgen liep er een vos over het strand. Alsof het van hem was.', 'Zie je sporen in het zand? Lees ze. Dat is de krant van vannacht.'],
  bram: v => v.k.bram === 'openbaar' ? ['Laat me maar even.'] : v.k.bram === 'apart' ? ['Ik heb gisteren een uur gekeken zonder te filmen. Gek gevoel. Goed gevoel.'] : ['Heb je al op volgen gedrukt?', 'Mijn lens kostte meer dan mijn auto.'],
  ilse: v => ['Er zit een slechtvalk op het stadhuis. Sinds ' + (v.k.jij ? 'jij' : 'u') + ' hier was, kijk ik elke dag even omhoog.', 'Ik lees nu de brieven van de heer Verhoef. Jaargang 1994. Hij had humor.'],
  winston: v => v.h > 5 ? ['Hij is weer mee geweest. Heen grapjes, terug grapjes.'] : ['Als de zeehonden op de plaat liggen, blijf ik uit de buurt. Dat is ook varen.', 'Wind uit het noorden, dan komt er wat aan.'],
  kees: () => ['Ik tel nog. Maar nu alleen als ik er zin in heb.', 'Weet je wat het mooiste is? Dat er morgen weer iets anders zit.', 'Een roerdomp hoor je pas als je stopt met luisteren.'],
};
export const MEE = { samira: 'Ik heb nog niets gezien. Maar de meeuwen zijn onrustig. Dan zit er iets.', bram: 'Ik film niet, kijk maar. Handen leeg. Jij gaat voor.' };

// ───── Kees' bladzijden, op elke plek één ─────
export const BLAD = {
  hut: ['roerdomp', 1982, 'Vanochtend de sleutel gekregen. Om zes uur een roerdomp, als een misthoorn. Ik heb niets opgeschreven. Ik was vergeten dat ik een pen had.'],
  polder: ['grutto', 1984, 'Zestig paar grutto’s. Ze schreeuwen de hele polder bij elkaar als er een kraai overkomt. Harm maait om de nesten heen en doet alsof hij dat niet doet.'],
  dorp: ['huismus', 1985, 'Ze zeggen: een mus, die kent iedereen. Ik heb er een uur naar gekeken. Niemand kent een mus.'],
  strand: ['drieteenstrandloper', 1986, 'Drieteentjes rennen voor de golf uit en er weer achteraan. De hele dag. Riet zegt dat ik ook zo ben.'],
  wad: ['kanoet', 1988, 'Duizenden kanoeten tegelijk de lucht in. Het klonk als één grote ademhaling. Aan de overkant ligt Vlierplaat. Ik heb er niet naar gekeken.'],
  duin: ['strandplevier', 1990, 'Drie eieren in een kuiltje. Je ziet ze pas als je er bijna op staat. Ik ben achteruit teruggelopen, in mijn eigen voetstappen.'],
  haven: ['steenloper', 1991, 'Steenlopers op de kade, tussen de visnetten. Ze keren alles om wat ze vinden. Goede gewoonte.'],
  bos: ['zwarte-specht', 1993, 'Het gat van een zwarte specht is ovaal, dat van een grote bonte rond. Wie dat weet, leest een bos als een boek.'],
  naald: ['kruisbek', 1995, 'Kruisbekken broeden al in februari, met sneeuw op de rug. Iedereen wacht op de lente. Zij niet.'],
  heide: ['nachtzwaluw', 1996, 'Vroeger zat hier het korhoen. Nu niet meer. Maar vannacht ratelde er een nachtzwaluw, en ik was even niet boos.'],
  rivier: ['ooievaar', 1998, 'Een ooievaar op het nest bij de rivier. Toen ik begon waren ze bijna weg uit Nederland. Schrijf ook op wat er terugkomt, Kees.'],
  meer: ['zeearend', 2007, 'Een zeearend boven het meer. Vleugels als een deur. Hier had ik mijn hele leven niet op durven hopen.'],
  akker: ['veldleeuwerik', 2001, 'Eén leeuwerik, zo hoog dat ik hem niet kon vinden. In ’84 hoorde ik er twintig tegelijk. Je mist ze pas als je het stil vindt.'],
  groeve: ['oehoe', 2004, 'Een oehoe in de groevewand. Ogen als koplampen. Hij was hier eeuwen weg en hij doet alsof er niets gebeurd is.'],
  stad: ['slechtvalk', 2011, 'Een slechtvalk op de toren van Merelstad. Beneden rijdt de tram, boven valt er iets uit de hemel. Niemand kijkt omhoog.'],
  eiland: ['sneeuwuil', 1987, 'Vlierplaat, winter. Wit, groot, stil. Niemand gelooft me.'],
};
export const BRIEF = 'Voor wie de sleutel heeft.<br><br>Dit is mijn boekje. Veertig jaar vogels. Er zitten bladzijden uit, die heb ik teruggebracht naar waar ze horen. Wie ze vindt, heeft goed gekeken.<br><br>Ga niet te snel. Begin met wat dichtbij zit.';
export const NAWOORD = 'Zestien bladzijden. Je hebt ze allemaal.<br><br>Ik dacht dat dit boekje over vogels ging. Maar het gaat over opletten. Dat kun jij.<br><br>Mijn oude kijker hangt aan de spijker in de hut. Een 12×50. Hij is nu van jou.';
