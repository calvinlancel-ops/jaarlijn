// Waar de nieuwe plekken liggen en hoe het land daar loopt. Los van de rest, zodat de wereld dit als eerste kan lezen.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const rz = x => 640 + 70 * Math.sin(x / 260) + 25 * Math.sin(x / 97);
export const MOLEN = [-560, -150], STEEN = [-330, 494], MOERAS = [-218, -470, 74], BRON = [1888, 1512], BOOTHUIS = [470, rz(470) - 47];
/** sta je in de molen? y: je oog boven de grond daar */ export const inMolen = (x, z, y = 0) => y < 5.5 && Math.hypot(x - MOLEN[0], z - MOLEN[1]) < 4.8;
export const TERPEN = [[-620, 40], [-330, -500], [880, -1480], [1080, -2230]];
export const BOL = [-764, 190, -644, 352], VERGETEN = [1480, 330, 19];
export const GEHEIM = [
  { id: 'ven', naam: 'Het vergeten ven', x: 1466, z: 312, r: 9, tekst: 'Geen pad, geen bordje. In de steiger staat gekrast: ‘K. — hier dronk de waterspreeuw.’' },
  { id: 'boom', naam: 'De holle boom', x: 690, z: 40, r: 3.2, tekst: 'Je past er precies in. Hoog boven je hangen vleermuizen, en op ooghoogte zit een roestige spijker waar ooit een jas hing.' },
  { id: 'deur', naam: 'De deur in de heuvel', x: 545, z: -190, r: 5, tekst: 'Een ijskelder van het landgoed. Het is er koel en stil, en iemand heeft hier een plank vol lege nestkastjes achtergelaten.' },
  { id: 'top', naam: 'Het bankje op de Kale Top', x: 1190, z: 1385, r: 4, tekst: 'Onder de zitting is een blikje geschroefd met een briefje: ‘Als je dit leest, blijf dan nog vijf minuten zitten.’' },
  { id: 'boot', naam: 'De ark in het riet', x: -30, z: -276, r: 8, tekst: 'Een woonboot die al jaren niet meer vaart. Een waterhoen heeft de stuurhut in gebruik.' },
];
export const PLANK = [[-420, -388, -418.4, -386.4], [-420, -388, -300, -386.4], [-301.6, -470, -300, -386.4], [-301.6, -471.6, -196, -470], [-197.6, -512, -196, -470], [-236, -513.6, -196, -512], [-237.6, -556, -236, -512], [-197.6, -470, -196, -428], [-197.6, -429.6, -166, -428], [-168.5, -431.5, -163.5, -426.5], [-239.3, -560, -234.3, -555]].map(([a, b, c, d]) => [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d), 1.12, 1.12]);
export const moerasD = (x, z) => Math.hypot(x - MOERAS[0], (z - MOERAS[1]) * .92) / MOERAS[2];
export const bolVak = (x, z) => x > BOL[0] && x < BOL[2] && z > BOL[1] && z < BOL[3] ? Math.floor((x - BOL[0]) / 10) : -1;
export function oordZone(x, z) { return bolVak(x, z) >= 0 ? 'akker' : moerasD(x, z) < 1 ? 'riet' : null; }
export function oordHoogte(x, z, h, n, ruis) {
  // rivierdijken: aan de noordkant helemaal, aan de zuidkant tot het heuvelland begint
  { const r = z - rz(x), d = Math.max(0, 1 - Math.abs(Math.abs(r) - 134) / 21) * ss(-870, -800, x) * (r > 0 ? ss(330, 270, x) : ss(560, 500, x)); if (d > 0) h = Math.max(h, .7 + 4.1 * ss(0, .8, d)); }
  for (const [a, b] of TERPEN) { const d = Math.hypot(x - a - 8, z - b); if (d < 78) h += 2.5 * ss(76, 36, d); }
  { const d = Math.hypot(x - STEEN[0], z - STEEN[1]); if (d < 60 && z < rz(x) - 44) h = mix(h, 1.25, ss(58, 34, d) * ss(rz(x) - 44, rz(x) - 56, z)); }
  { const d = moerasD(x, z); if (d < 1.15) h = mix(h, -.04 + (ruis(x / 13, z / 13) - .5) * 1.7, ss(1.12, .86, d)); }
  { const d = Math.hypot(x - VERGETEN[0], z - VERGETEN[1]) / VERGETEN[2] * (1 + (n - .5) * .5); if (d < 2.6) h = mix(h, d < 1 ? -1.1 : .28, ss(2.5, .95, d)); }
  { const d = Math.hypot(x - 545, z + 190); if (d < 26) h = mix(h, 1.6, ss(24, 14, d)); }
  { const d = Math.hypot(x - BOOTHUIS[0], z - BOOTHUIS[1] + 12); if (d < 20) h = mix(h, 1.05, ss(19, 11, d) * ss(rz(x) - 42, rz(x) - 50, z)); }
  return h;
}
// holle weg: de bermen langs het weggetje naar het vakwerkdorp zijn metershoge wallen
export const HOL = [[1938, 1200], [1955, 1290], [1938, 1345], [1905, 1420]];
export function holte(x, z) { let m = 99, u0 = 0; for (let i = 1; i < HOL.length; i++) { const [a, b] = HOL[i - 1], [c, d] = HOL[i], dx = c - a, dz = d - b, u = cl(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)), e = Math.hypot(x - a - dx * u, z - b - dz * u); if (e < m) { m = e; u0 = (i - 1 + u) / (HOL.length - 1); } } return m > 34 ? 0 : 3.6 * ss(5.2, 10.5, m) * ss(33, 15, m) * ss(0, .16, u0) * ss(1, .86, u0); }
