// Wanneer draagt een vogel zijn winterkleed? Dat verschilt per soort: een fuut is in januari al op zijn mooist, een kokmeeuw heeft in maart zijn bruine kop, een kanoet kleurt pas eind april rood.
// Per regel: eerste wintermaand, laatste wintermaand, de maand waarin de helft al om is (0: geen), en de soorten
const W = {}; for (const [van, tot, half, l] of [
  [10, 12, 1, 'fuut'], [9, 12, 1, 'zeekoet kuifaalscholver zilvermeeuw pontische-meeuw grote-mantelmeeuw'], [9, 11, 12, 'geelpootmeeuw'],
  [8, 1, 2, 'kievit grutto kokmeeuw zwartkopmeeuw'], [9, 1, 2, 'lepelaar witte-kwikstaart grote-gele-kwikstaart spreeuw kleine-mantelmeeuw bontbekplevier kleine-zilverreiger'],
  [9, 2, 3, 'tureluur stormmeeuw ringsnavelmeeuw drieteenmeeuw forsters-stern goudplevier steppekievit alk zwarte-zeekoet papegaaiduiker koereiger zwarte-ibis'], [10, 2, 3, 'dodaars geoorde-fuut roodhalsfuut strandleeuwerik'],
  [9, 3, 4, 'rosse-grutto grote-burgemeester kleine-burgemeester dwergmeeuw ross-meeuw kleine-kokmeeuw bonte-strandloper steenloper aziatische-goudplevier amerikaanse-goudplevier zilverplevier kanoet grote-kanoet paarse-strandloper steltstrandloper groenpootruiter zwarte-ruiter amerikaanse-oeverloper grote-grijze-snip'], [10, 3, 4, 'kuifduiker frater'],
  [8, 3, 0, 'zwarte-stern'], [9, 4, 0, 'drieteenstrandloper krombekstrandloper kleine-strandloper breedbekstrandloper bonapartes-strandloper grauwe-franjepoot rosse-franjepoot grote-franjepoot'],
]) for (const id of l.split(' ')) W[id] = [van, tot, half];
// en andersom: soorten waarvan het zomerkleed het bijzondere is
const Z = { 'grote-zilverreiger': [3, 7, 2], kemphaan: [4, 6, 0], keep: [4, 8, 3], waterpieper: [4, 8, 3], roodkeelduiker: [4, 9, 3], parelduiker: [4, 9, 0], ijsduiker: [4, 10, 0], geelsnavelduiker: [4, 10, 0], drieteenstrandloper: [5, 8, 0] };
const in_ = (m, [a, b]) => a <= b ? m >= a && m <= b : m >= a || m <= b;
// k: kans van deze ene vogel (0 tot 1). Zonder k: zoals de meeste volwassen vogels er nu uitzien
export function ruikleed(sp, m, k = .4) { const L = sp.look, w = W[sp.id] ?? [9, 3, 0], z = Z[sp.id] ?? [4, 8, 0]; if (L.wi && (in_(m, w) || m === w[2] && k >= .5)) return 'wi'; if (L.zo && (in_(m, z) || m === z[2] && k < .5)) return 'zo'; return ''; }
