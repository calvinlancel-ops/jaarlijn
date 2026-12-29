// Wat mensen zeggen als ze je onderweg bellen, en waarom je doet wat je doet. Alleen tekst; leidraad.js bepaalt wanneer.
// ───── de vraag van elk hoofdstuk: daar gaat het om ─────
export const VRAAG = [null, 'Wie was Kees, en waarom plakte hij zijn boekje dicht?', 'Wie zoekt er nog meer naar de bladzijden van Kees?', 'Lukt het om de Gruttopolder te redden?', 'Wat zag Kees in de winter van 1987?', 'Zit de witte uil er echt?'];

// ───── een telefoontje aan het begin van een stap: [wie, zin, zin…] ─────
const jij = (v, a, b) => v.k.jij ? a : b;
export const BEL = {
  blad1: ['riet', 'Met Riet. Vijf soorten al? Dan mag je de eerste bladzijde proberen.', 'De grutto, in de Gruttopolder. Er staat een gele cirkel op je kaart, en daar ergens loopt hij.', 'Hij roept zijn eigen naam. Dat is aardig van hem.'],
  riet2: ['riet', 'Met Riet. Kom je even langs bij de opvang, in Elzerdorp?', 'Er zit een torenvalk in mijn schuurtje en ik heb een klus voor je. Een echte.'],
  zee: ['samira', 'Samira hier. Mooi geteld, daar kan ik wat mee.', 'Ga nu eens naar Strand Zilt, helemaal tot aan het water. Daar rent een klein wit vogeltje voor de golven uit.', 'Kees kon er uren naar kijken. Hij werd er rustig van. Ik word er vooral moe van.'],
  bram1: ['samira', 'Nog even dit. Er loopt een jongen over het strand met een camera als een kanon. Dat is Bram.', 'Hij gaat je vragen waar het nest ligt. Denk goed na voordat je iets zegt.'],
  leeg: ['riet', 'Met Riet. Dit is raar. De tuinman van Landgoed Valkenhorst belde net.', 'Er staat een kistje onder de oude beuk, met de letters van Kees erop. Ik wist daar niets van.', 'Ga jij kijken? Ik kan hier niet weg.'],
  bos: ['riet', 'Opengebroken, zeg je? En het rook naar pepermunt?', 'Dan is er iemand die niet wil dat jij alles leest. Ga verder met de bladzijden, voordat hij dat doet.', 'De volgende is de zwarte specht, in het Hollebos.'],
  samira2: v => v.k.nest === 'vertel' ? ['samira', 'Samira. Kom naar de duinen. Nu graag.'] : ['samira', 'Samira hier. Kom snel naar de duinen. Ik wil je iets laten zien, en het is heel klein.'],
  harm2: ['harm', 'Ja, met Harm. Ik bel nooit, dus je snapt dat er iets is.', 'Er lopen mannen met paaltjes door mijn land. Kom je?'],
  wfoto: ['harm', 'Harm weer. Goed geteld. Maar zonder foto is het een praatje, zegt die man van de gemeente.', 'Ga laag zitten en kom langzaam dichterbij. Dan blijft hij staan.'],
  uil: ['harm', 'Mooie foto. Er is nog iets. ’s Nachts roept er een uil bij de boerderijen.', 'Een uil telt bij de gemeente dubbel. Wacht tot het donker is, en luister.'],
  heide: ['samira', 'Samira. Wist je dat Kees in juni bijna niet sliep? Dan stond hij ’s nachts op de Stuifheide.', 'Daar ratelt de nachtzwaluw. Het klinkt als een brommertje dat maar niet wegrijdt.'],
  licht: ['harm', 'Harm hier. Ben jij in de hut? Nee? Er brandt daar namelijk licht.', 'Ik zou gaan kijken. En ik zou het stilletjes doen.'],
  ilse1: ['riet', 'Een foto uit het café, met een gezicht dat is weggekrast?', 'Die letters zeggen me iets, maar ik weet niet wat. Eerst de polder. Je bewijs moet naar de wethouder in Merelstad, voordat ze daar besluiten.'],
  toren: v => ['ilse', 'Met Van Loon. Er ligt een halve duif op mijn vensterbank.', jij(v, 'Er zit iets op ons dak. Kun jij eens omhoog kijken en mij vertellen wat het is?', 'Er zit iets op ons dak. Kunt u eens omhoog kijken en mij vertellen wat het is?')],
  tweeendertig: ['harm', 'Nog geen brief. Wachten is het ergste.', 'Ga jij maar vogels kijken. Dan doe ik het wachten.'],
  harm3: ['harm', 'De brief is er. Kom maar naar de polder. Dit vertel ik niet door de telefoon.'],
  riet3: ['riet', 'Met Riet. Het hele dorp praat over een arend. Kom gauw, voordat de taart op is.'],
  arend: v => v.k.bram === 'apart' ? ['bram', 'Met Bram. Ik heb het gezegd. Online. “Ik had het fout.”', 'En weet je wat er gebeurde? Mensen zeiden dank je wel. Wel duizend.', 'Ga eens naar het Wijde Meer. Daar zit een arend die wél klopt.'] : ['samira', 'Samira. Ik hoorde wat er op de hei is gebeurd. Daar hebben we het nog wel over.', 'Ga eerst naar het Wijde Meer. Daar zit een echte zeearend, en verder niemand.'],
  trek: ['samira', 'Voel je de wind? Vannacht is half Zweden vertrokken, en alles komt hierlangs.', 'Kijk de komende dagen omhoog. Ik wil vier soorten trekvogels van je horen.'],
  wad: ['riet', 'Riet hier. Kees schreef in 1988 iets over het wad. Zoek de kanoeten, onder de Wierdijk.', 'En lees daarna goed. Vooral wat hij er níét over zegt.'],
  storm: ['riet', 'Je vroeg naar Vlierplaat. Er is er maar één die daar in de winter heen vaart, en dat is Winston.', 'Hij neemt geen toeristen mee. Laat hem zien dat je over zee kunt kijken, op het eind van de pier.'],
  vijfenveertig: ['winston', 'Winston hier. Goed gekeken, op de pier.', 'Vijfenveertig soorten, dan praten we verder. Ik neem niemand mee die elke meeuw een meeuw noemt.'],
  riet4: ['riet', 'Kom je langs? Ik heb je iets niet verteld, en daar lig ik al weken wakker van.'],
  evert1: ['winston', 'Winston. Er staat al een week een man op de kade in Zilt. Grijze jas.', 'Hij wil iets in het water gooien, en elke keer doet hij het niet. Vandaag vroeg hij naar jou.'],
  winston1: ['winston', 'Het vriest. Dat is goed nieuws. Kom naar de steiger bij de Wierdijk, en trek alles aan wat je hebt.'],
  spoor1: ['riet', 'Ben je er al? Ik durf bijna niet te bellen.', 'Zoek eerst een spoor en dan pas de uil. Zo deed Kees het ook.'],
};
// aangekomen op de plek: [plek, wie, zinnen]
export const DAAR = { moeras: ['riet', 'Ben je bij de hut? Kijk dan even naar de grond.', 'Ik zag er vanmorgen verse voetstappen. Nette schoenen, geen laarzen. Van jou zijn ze niet, toch?'] };
// de eerste keer dat je de man met de grijze jas ziet
export const GRIJS = ['riet', 'Een man in een grijze jas? Hier? Nee, die ken ik niet.', 'Of misschien wel. Ik moet even nadenken. Houd dat boekje in je tas.'];

// ───── je komt er niet uit: hoe langer het duurt, hoe preciezer ─────
export const HULP = {
  vijf: [['riet', 'Met Riet. Het hoeft niets bijzonders te zijn. Een merel, een eend, een mus, het telt allemaal.', 'Kijk door je kijker, en breng hem op naam.']],
  blad1: [['riet', 'Zie je hem niet? Kijk net boven het gras. Een lange snavel en een oranje borst.'], ['riet', 'Kijk waar de pijl nu heen wijst. Daar zit hij. Loop rustig, en hurk als hij naar je kijkt.']],
  harm1: [['riet', 'Die boer in de polder, dat is Harm. Hij bromt, maar hij bijt niet. Ga maar met hem praten.']],
  moeras: [['riet', 'Een roerdomp zie je bijna nooit. Luister dus. Het klinkt alsof iemand over een lege fles blaast.', 'Herken je zijn geluid, dan telt dat ook.'], ['riet', 'Kijk waar de pijl heen wijst. Met een warmtekijker vind je hem zo, midden in het riet.']],
  samira1: [['riet', 'Samira staat in de Blonde Duinen, op het pad. Je herkent haar aan het groene jack.']],
  kust: [['samira', 'Samira hier. Loop langs het water en over de dijk. Meeuwen tellen ook mee, als je ze goed bekijkt.']],
  zee: [['samira', 'Kijk vlak langs de golven. Alles wat daar stilstaat, is het niet.'], ['samira', 'Volg de pijl maar. En ga even zitten, dan rennen ze zo langs je heen.']],
  bos: [['riet', 'Luister in het bos naar een lange, klagende roep. En kijk naar de dikste stammen.'], ['riet', 'Volg de pijl. Hij zit tegen een stam, zo zwart als een kraai, met een rood petje.']],
  weide: [['harm', 'Harm hier. Kijk op de paaltjes en langs de sloten. Daar zitten ze graag.']],
  wfoto: [['harm', 'Lukt de foto niet? Kruip dichterbij en wacht tot hij van opzij staat. Hoe groter in beeld, hoe beter.']],
  uil: [['harm', 'Loop in het donker langs de boerderijen en blijf af en toe staan. Een uil hoor je eerder dan je hem ziet.']],
  heide: [['samira', 'Hij ratelt minutenlang, daarna is hij stil. Wacht gewoon even. Zijn geluid herkennen telt ook.'], ['samira', 'De pijl wijst nu naar hem. Pak je lamp, of je warmtekijker.']],
  toren: [['ilse', 'Hij zit graag op de hoogste rand van de toren. De duiven weten het ook, die zijn allemaal weg.'], ['ilse', 'Kijk eens waar de pijl heen wijst, en dan omhoog.']],
  arend: [['samira', 'Kijk naar de oever en naar de lucht boven het meer. Hij is zo groot als een deur.'], ['samira', 'Volg de pijl. Je ziet hem straks vanzelf, geloof me.']],
  trek: [['samira', 'Kijk in de weilanden en langs de dijk. Ganzen, lijsters, goudplevieren, het komt allemaal uit het noorden.']],
  wad: [['riet', 'Kijk op het slik onder de dijk. Grijs, klein en dik, en met heel veel bij elkaar.'], ['riet', 'De pijl wijst naar de groep. Zet je telescoop neer, dan hoef je niet dichterbij.']],
  storm: [['winston', 'Kijk niet naar het strand, jongens kijken naar het strand. Kijk naar de horizon. Iets groots en wits, met zwarte punten.'], ['winston', 'Volg de pijl, en kijk door je telescoop.']],
  sneeuwuil: [['winston', 'Rustig aan. Hij zit hoog, op een oude paal. Ga liggen als hij naar je kijkt.']],
};
// voor stappen zonder eigen hulp
export const HULPSOORT = { soorten: ['riet', 'Met Riet. Weet je niet waar je moet zoeken? In je opdracht staat welke vogels hier zitten die jij nog niet hebt.'], tel: ['samira', 'Samira hier. In je opdracht staat welke vogels meetellen, en waar ze nu zitten.'] };

// ───── waarom doe je dit? Eén zin, onder je opdracht ─────
export const OM = {
  boek: 'Je kreeg de sleutel van deze hut, maar niemand vertelde waarom.', riet1: 'Ze komt niet voor jou. Ze komt kijken wie de sleutel van Kees heeft.', vijf: 'Riet wil weten of je echt kunt kijken.', blad1: 'Achter elke dichtgeplakte bladzijde staat wat Kees nooit heeft verteld.', harm1: 'Harm kende Kees al toen er nog zestig paar grutto’s zaten.', moeras: 'Op deze plek schreef Kees zijn allereerste bladzijde.', acht: 'Daarna gaan de kust en het bos open.',
  riet2: 'Riet weet meer over Kees dan ze zegt.', samira1: 'Samira kan iemand gebruiken die een geheim bewaart.', kust: 'Zo weet Samira of het rustig genoeg is voor het nest.', zee: 'Kees stond hier hele dagen. Zijn bladzijde vertelt waarom.', bram1: 'Bram wil weten waar het nest ligt. Jij weet het.', leeg: 'Zestien bladzijden, zei Riet. Misschien zijn het er meer.', bos: 'Iemand anders zoekt ook. Wees hem voor.', twintig: 'Bij twintig soorten gaan de bruggen over de rivier open.', samira2: 'Nu hoor je hoe het met het nest is gegaan.',
  harm2: 'Zonder Harm is er straks geen polder meer.', weide: 'Niemand heeft geteld sinds Kees wegbleef. Zonder telling telt de polder niet mee.', wfoto: 'Een telling zonder foto gelooft de gemeente niet.', uil: 'Een uil in de polder telt dubbel als bewijs.', heide: 'Kees schreef hier over iets wat verdween, en iets wat bleef.', licht: 'Er is iemand in de hut. Jij bent het niet.', ilse1: 'De wethouder beslist aan het eind van de zomer.', toren: 'Als de wethouder zelf omhoog kijkt, kijkt ze misschien ook naar de polder.', tweeendertig: 'De gemeente denkt na. Kees zou gewoon verder tellen.', harm3: 'Nu hoor je of de polder blijft.',
  riet3: 'Een steppearend is hier bijna nooit gezien. Klopt het wel?', bram2: 'Tweehonderd mensen zijn onderweg voor een vogel die er niet is.', arend: 'Kees had nooit durven hopen dat deze vogel terug zou komen.', trek: 'De vogels die nu langskomen, brengen de winter mee.', wad: 'Aan de overkant ligt Vlierplaat. Kees keek er liever niet naar.', storm: 'Alleen Winston vaart in de winter naar Vlierplaat.', vijfenveertig: 'Dan mag je bij Winston aan boord.', riet4: 'Nu hoor je waarom Kees is gestopt.', evert1: 'De man met de grijze jas loopt deze keer niet weg.',
  winston1: 'Winston zag iets wits op Vlierplaat, net als Kees in 1987.', eiland: 'Op dit eiland zag Kees de sneeuwuil. Niemand geloofde hem.', spoor1: 'Een spoor bewijst dat het geen meeuw was.', spoor2: 'Je bent dichtbij.', sneeuwuil: 'Kees had geen camera. Jij wel.', kees1: 'Vijfendertig jaar wachtte hij op deze foto.',
};

// ───── een bladzijde of brief hardop: zonder opmaak, en zonder wat er in een ander handschrift onder staat ─────
export const voorlees = t => t.replace(/<small>.*?<\/small>/g, '').replace(/(<br>)+/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
