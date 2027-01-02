// Een afspraak met Samira: overmorgen, op een vast uur, bij de hut. Kom je niet, dan staat Samira daar alleen.
export const WIE = { naam: 'Samira', nr: 7 };
/* hoe laat de zon opkomt verschilt per seizoen, dus het uur ook */ export const UUR = { L: 6, Z: 6, H: 8, W: 9 }, WOORD = { 6: 'zes uur', 8: 'acht uur', 9: 'negen uur' };
export const BEL = u => ['Met Samira. Ik wil je iets laten zien, maar het kan maar op één moment.', `Overmorgen, om ${u}, bij de kijkhut. Dan ben ik er al.`, 'Kom niet later, want dan is het voorbij. En vertel het nog even aan niemand.'];
export const WEER = u => ['Samira hier. Ze waren er vanmorgen weer.', `Overmorgen, om ${u}, bij de hut. Ik vraag het nog één keer.`];
export const MIS = [['Met Samira. Ik stond er. Alleen.', 'Een moeder met twee jongen, pal voor het raam. Dat had ik liever niet in mijn eentje gezien.'], ['Ik heb dit keer niet lang gewacht.', 'Het geeft niet. Maar de volgende keer vraag ik iemand anders.']];
export const BEGIN = async (z, a) => {
  await z.zeg(a.n > 1 ? 'Je bent er. Ik had er niet meer op gerekend.' : a.vroeg ? 'Je bent vroeg. Goed zo, dan missen we niets.' : 'Precies op tijd.');
  await z.zeg('Vanaf nu fluisteren. Zie je die stam daar, in het water voor het raam?'); await z.zeg('Ze komt altijd van links, langs het riet. Eerst zie je alleen belletjes.');
  await z.vertel('Je gaat naast haar staan. Buiten is het water nog helemaal glad.');
};
/* wat ze fluistert terwijl jullie kijken: [na zoveel tellen, zin] */ export const KIJK = [[2.5, 'Daar. Belletjes. Zie je ze?'], [9.5, 'Dat is ze. Kijk nu achter haar. Tel ze.'], [17, 'Twee jongen. Dat fluiten, zo roepen ze haar.'], [29, 'Ze heeft vis. Nu gaan ze bedelen.'], [45, 'De kleinste valt er elke ochtend weer af.'], [66, 'En daar gaan ze. Meer krijg je niet.']];
export const EIND = async z => {
  await z.zeg('In 1988 reed iemand in Friesland de laatste otter van Nederland dood. Daarna waren er geen.'); await z.zeg('In 2002 zijn ze teruggebracht. En nu zwemt er hier één voorbij met twee jongen.'); await z.zeg('Niemand weet het. Alleen jij en ik.');
  const a = await z.kies(['Ik zeg niets.', 'Riet moet dit weten.', 'Mag ik nog eens komen kijken?']);
  await z.zeg(['Dat dacht ik al. Anders had ik je niet gebeld.', 'Riet weet het. Riet weet alles. Maar goed dat je aan haar denkt.', 'Altijd. Vroeg, in je eentje, en zonder iets te verwachten. Dan komen ze soms.'][a]);
  await z.vertel('Buiten wordt het water weer glad. Op de stam ligt nog een halve vis.');
};
