// Zes nieuwe plekken: een gebied vol kassen, een veerpont, een lange dijk door het water, een wijk in aanbouw, een oud kerkhof en volkstuinen.
// Alleen vorm en plek, los van de rest. Alles van verte.js gaat hier doorheen, zodat de wereld maar één plek hoeft te vragen.
import * as V from './verte.js';
import { kust } from './wijd.js';
export * from './verte.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const vakD = (x, z, x0, z0, x1, z1) => { const a = Math.max(x0 - x, x - x1), b = Math.max(z0 - z, z - z1); return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); };
export const rz = x => 640 + 70 * Math.sin(x / 260) + 25 * Math.sin(x / 97);
// ───── de dijk: een afgeronde rechthoek. Binnen ligt zoet water, buiten de zee; de oostkant is land ─────
export const MEER = { x: 300, z: -3220, a: 1000, b: 740, r: 240, west: -700, noord: -3960, zuid: -2480, h: 5.4 }, SLUIS = { z0: -3256, z1: -3184, n: 6, a: -3263.5, b: -3179 } /* a en b: einde van het dek, net voorbij de punten van het hoogteraster (om de 7,5 m) waar de dijk nog vol is */;
export const meerD = (x, z) => { const a = Math.abs(x - MEER.x) - MEER.a + MEER.r, b = Math.abs(z - MEER.z) - MEER.b + MEER.r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - MEER.r; }; // onder nul: in het zoete meer
export const zoet = (x, z) => z > -2400 || z < -4040 || x > 800 || x < -760 ? 0 : ss(24, -24, Math.max(Math.abs(x - MEER.x) - MEER.a, Math.abs(z - MEER.z) - MEER.b)); // 1 = geen getij
export const opDijk = (x, z) => z < -2380 && z > -4060 && x < 660 && x > -770 && Math.abs(meerD(x, z)) < 30;
// punten op de kruin, van noord naar zuid; u is de plek in meters
export const DIJK = (() => { const L = [], { west: W, noord: N, zuid: Z, r: R } = MEER; for (let x = 520; x > W + R; x -= 10) L.push([x, N]); for (let i = 0; i <= 38; i++) { const a = i / 38 * Math.PI / 2; L.push([W + R - Math.sin(a) * R, N + R - Math.cos(a) * R]); } for (let z = N + R + 10; z < Z - R; z += 10) L.push([W, z]); for (let i = 0; i <= 38; i++) { const a = i / 38 * Math.PI / 2; L.push([W + R - Math.cos(a) * R, Z - R + Math.sin(a) * R]); } for (let x = W + R + 10; x <= 560; x += 10) L.push([x, Z]); let u = 0; return L.map((p, i) => { if (i) u += Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]); return [...p, u]; }); })();
export const dijkU = u => { let a = 0, b = DIJK.length - 1; while (b - a > 1) { const m = a + b >> 1; DIJK[m][2] <= u ? a = m : b = m; } const p = DIJK[a], q = DIJK[b], t = cl((u - p[2]) / (q[2] - p[2])), l = q[2] - p[2] || 1; return [mix(p[0], q[0], t), mix(p[1], q[1], t), (q[0] - p[0]) / l, (q[1] - p[1]) / l]; }; // [x, z, richting x, richting z]
export const DIJKL = DIJK.at(-1)[2];
// ───── veerpont ─────
export const PONT = { x: 1320, r: 19.6, h: .95, half: 8, b: 4.1, klep: 3.4, kade: 30 }; PONT.z = rz(PONT.x);
// ───── kassen: vakken tussen de sloten, die hier om de 90 meter liggen ─────
export const KAS = { x0: 2722.5, x1: 3892.5, z0: 3300, z1: 4480, rij: [[3318, 3498], [3524, 3684], [3716, 3904], [3930, 4134], [4166, 4320], [4344, 4470]], weg: 2767, weg2: 3397, straat: [3700, 4150] }, SL0 = -697.5;
export const BASSIN = [[2872 - 14, 3930, 58, 96], [3307.5, 3524, 66, 110], [3667.5, 4166, 66, 104]]; // regenwater: [midden x, z0, breed, lang]
// ───── de wijk, het kerkhof en de tuinen ─────
export const WIJK = { x0: -752, x1: -500, z0: 1792, z1: 2062, straat: [-560, -660], laan: 1880, hoop: [-528, 2012] }, KERK = { x: -470, z: 258, r: 27 }, TUINV = { x0: 224, x1: 350, z0: 1746, z1: 1862, pad: 287 };
export const DEK6 = [[MEER.west - 7.4, SLUIS.a, MEER.west + 7.4, SLUIS.b, MEER.h, MEER.h], [PONT.x - 4.4, PONT.z - 52, PONT.x + 4.4, PONT.z - PONT.kade, .84, .2], [PONT.x - 4.4, PONT.z + PONT.kade, PONT.x + 4.4, PONT.z + 52, .2, .84]]; for (const d of DEK6) d.kaal = 1;
const DW = DIJK.filter((_, i) => i % 3 === 0 || i === DIJK.length - 1).map(p => [p[0], p[1]]), K = KAS;
const WEGEN6 = [[2.9, [[956, -3850], [900, -3862], [800, -3893], [690, -3934], [600, -3956], ...DW, [640, -2478], [720, -2462], [800, -2418], [845.8, -2380]]],
  [2.9, [[1420, 50], [1408, 130], [1372, 250], [1336, 370], [1321, 460], [PONT.x, 510], [PONT.x, PONT.z - 43]]], [2.9, [[PONT.x, PONT.z + 43], [PONT.x, 700], [1322, 780], [1350, 920], [1420, 1070], [1500, 1200]]],
  [2.9, [[2700, 3080], [2738, 3130], [2760, 3200], [K.weg, 3300], [K.weg, 3500], [K.weg, 3700], [K.weg, 3900], [K.weg, 4090], [K.weg, 4150], [2752, 4210], [2700, 4270], [2600, 4310], [2300, 4338], [2130, 4340], [2016, 4330]]],
  [2.9, [[K.weg, 3700], [2790, 3700], [3000, 3700], [3200, 3700], [3370, 3700], [3392, 3708], [K.weg2, 3730], [K.weg2, 3900], [K.weg2, 4120], [3390, 4142], [3370, 4150], [3200, 4150], [2990, 4150], [2790, 4150], [K.weg, 4150]]],
  [2.9, [[-480, 1880], [-520, 1880], [-560, 1880], [-610, 1880], [-660, 1880], [-700, 1880], [-738, 1880]]], [2.4, [[-560, 1880], [-560, 1850], [-560, 1800]]], [2.4, [[-560, 1880], [-560, 1915], [-560, 1962]]], [2.4, [[-660, 1880], [-660, 1850], [-660, 1800]]], [2.4, [[-660, 1880], [-660, 1915], [-660, 1962]]],
  [1.5, [[-426.2, 100.9], [-436, 140], [-441, 190], [-438, 258], [-441, 320], [-432, 370], [-418.2, 400.2]]], [1.5, [[180, 1880], [200, 1874], [222, 1871], [287, 1870], [287, 1840], [287, 1760], [285, 1730], [282.7, 1700.1]]]];
export const WEGEN5 = [...V.WEGEN5, ...WEGEN6], DEK5 = [...V.DEK5, ...DEK6];
export const PLEKKEN5 = [...V.PLEKKEN5,
  { id: 'kassen', naam: 'Kassengebied Glazendorp', x: 2778, z: 3688, kijk: -1.35, zones: ['weiland', 'plas'] }, { id: 'pont', naam: 'Veerpont Het Visdiefje', x: PONT.x + 7, z: PONT.z - 50, kijk: Math.PI - .35, zones: ['rivier'] },
  { id: 'dijk', naam: 'De Lange Dijk', x: MEER.west + 4.6, z: -3150, kijk: .35, zones: ['plas', 'zee', 'weiland'] }, { id: 'wijk', naam: 'De Zwaluwhof in aanbouw', x: -512, z: 1889, kijk: 1.75, zones: ['dorp'] },
  { id: 'kerkhof', naam: 'Het oude kerkhof', x: KERK.x + 30.5, z: KERK.z, kijk: Math.PI / 2, zones: ['park', 'weiland'] }, { id: 'tuinen', naam: 'Volkstuinen Eigen Teelt', x: 287, z: 1868, kijk: 0, zones: ['dorp'] }];
const wijkIn = (x, z) => x > WIJK.x0 && x < WIJK.x1 && z > WIJK.z0 && z < WIJK.z1, tuinIn = (x, z) => x > TUINV.x0 - 6 && x < TUINV.x1 + 6 && z > TUINV.z0 - 6 && z < TUINV.z1 + 6, kasIn = (x, z, m = 0) => x > KAS.x0 - m && x < KAS.x1 + m && z > KAS.z0 - m && z < KAS.z1 + m;
export const kasVak = (x, z, m = 0) => { const i = Math.floor((x - KAS.x0) / 90), c = KAS.x0 + i * 90; if (i < 1 || i > 12 || x < c + 7 - m || x > c + 83 + m || c < KAS.weg2 && c + 90 > KAS.weg2) return -1; return KAS.rij.findIndex(([a, b]) => z > a - m && z < b + m); }; // welke rij kassen, of -1
export const kerkD = (x, z) => Math.hypot(x - KERK.x, z - KERK.z);
// welke van de zes plekken is het hier?
export const hier6 = (x, z) => z < -2380 ? opDijk(x, z) || z > -4100 && x < 640 && x > -860 && (Math.abs(meerD(x, z)) < 170 && V.kreekIn(x, z, () => .5) <= 0) ? 'dijk' : null : kerkD(x, z) < 70 ? 'kerkhof' : Math.abs(x - PONT.x) < 90 && Math.abs(z - PONT.z) < 80 ? 'pont' : wijkIn(x, z) ? 'wijk' : tuinIn(x, z) ? 'tuinen' : kasIn(x, z, 10) ? 'kassen' : null;
export function zone(x, z, ruis) {
  if (z < -2380 && z > -4060 && x < 700 && x > -770) { const d = meerD(x, z); if (Math.abs(d) < 21 && x < 640) return 'weiland'; if (d < 0) { const q = V.zone(x, z, ruis); if (q === 'riet' || q === 'plas' || q === 'haven') return q; if (x < kust(z) - 1) return 'plas'; return q; } }
  if (kerkD(x, z) < KERK.r + 6) return 'park'; if (wijkIn(x, z) || tuinIn(x, z)) return 'dorp';
  if (kasIn(x, z)) { for (const [a, b, w, l] of BASSIN) if (vakD(x, z, a - w / 2, b, a + w / 2, b + l) < -4) return 'plas'; return 'weiland'; } if (kasIn(x, z, 26)) return 'weiland';
  return V.zone(x, z, ruis);
}
export function hoogte(x, z, h, ruis) {
  h = V.hoogte(x, z, h, ruis);
  if (z < -2380 && z > -4080 && x < 760 && x > -790) { const d = meerD(x, z), a = Math.abs(d), land = ss(kust(z) - 8, kust(z) + 60, x); if (d < -20 && x < kust(z) && h < -2.6 && V.kreekIn(x, z, ruis) <= 0) h = -2.6;
    if (a < 60) { const k = MEER.h - Math.max(0, a - 7.6) / 2.7, w = 1 - land, sl = Math.abs(x - MEER.west) < 60 ? ss(-3262.4, -3255.1, z) * ss(-3180.1, -3187.4, z) : 0; h = mix(Math.max(h, k * w + h * (1 - w)), Math.min(h, -3), sl); } }
  { const d = kerkD(x, z); if (d < KERK.r + 22) h = mix(h, 2.35, ss(KERK.r + 20, KERK.r + 1, d)); }
  { const d = vakD(x, z, WIJK.x0, WIJK.z0, WIJK.x1, WIJK.z1); if (d < 26) h = mix(h, 1.4, ss(26, 0, d)); } { const d = vakD(x, z, TUINV.x0 - 6, TUINV.z0 - 6, TUINV.x1 + 6, TUINV.z1 + 8); if (d < 26) h = mix(h, 1.35, ss(26, 0, d)); }
  if (kasIn(x, z, 60)) { h = mix(h, .92, ss(60, 6, vakD(x, z, KAS.x0, KAS.z0, KAS.x1, KAS.z1))); for (const [a, b, w, l] of BASSIN) { const d = vakD(x, z, a - w / 2, b, a + w / 2, b + l); if (d < 8) h = mix(mix(h, 2.3, ss(8, 1, d)), -1.7, ss(-3, -11, d)); } }
  if (Math.abs(x - PONT.x) < 34 && Math.abs(z - PONT.z) < 60) { const r = Math.abs(z - PONT.z), b = ss(16, 7, Math.abs(x - PONT.x)); if (r < 48) h = mix(h, mix(-1.5, .72, ss(30, 45, r)), b * ss(24, 30, r)); else h = mix(h, .78, b * ss(60, 50, r)); }
  return h;
}
export const fijn = (x, z) => V.fijn(x, z) || z < -2380 && z > -4080 && x < 760 && x > -790 && Math.abs(meerD(x, z)) < 62 || BASSIN.some(([a, b, w, l]) => vakD(x, z, a - w / 2, b, a + w / 2, b + l) < 24);
export const kaal = (x, z) => z < -2380 && x < 700 && x > -780 && meerD(x, z) < 60 && x < 660 && Math.abs(meerD(x, z)) < 60 || kerkD(x, z) < KERK.r + 9 || wijkIn(x, z) || tuinIn(x, z) || kasIn(x, z, 14) || Math.abs(x - PONT.x) < 15 && Math.abs(z - PONT.z) < 72 || V.kaal(x, z);
export const stil = (x, z) => V.stil(x, z), opDek = (x, z) => V.opDek(x, z) || Math.abs(x - MEER.west) < 5 && z > SLUIS.a + 1 && z < SLUIS.b - 1 || Math.abs(x - PONT.x) < 5 && Math.abs(z - PONT.z) < 51.5;
export const brugAf = (x, z) => { const a = V.brugAf(x, z); if (a < 999) return a; if (Math.abs(x - MEER.west) < 8 && z < -3000 && z > -3440) { return Math.max(SLUIS.a - z, z - SLUIS.b, 0); } if (Math.abs(x - PONT.x) < 6 && Math.abs(z - PONT.z) < 64) return 0; return 999; };
// geen hagen, bosjes en vee op deze plekken
export const leeg = (x, z) => kasIn(x, z, 20) || wijkIn(x, z) || tuinIn(x, z) || kerkD(x, z) < 40 || z < -2380 && opDijk(x, z);
const hs = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j), a = hs(i, j), b = hs(i, j + 1); return a + (hs(i + 1, j) - a) * u + (b + (hs(i + 1, j + 1) - b) * u - a - (hs(i + 1, j) - a) * u) * v; };
export const zand = (x, z) => { if (!wijkIn(x, z)) return 0; const r = Math.min(x - WIJK.x0, WIJK.x1 - x, z - WIJK.z0, WIJK.z1 - z); return ss(0, 9, r + noise(x / 7, z / 7) * 6) * ss(-542, -548, x + (z > 1970 ? -40 : 0)) * ss(.2, .46, noise(x / 19 + 4, z / 19) * .8 + noise(x / 5, z / 5) * .25); }; // bouwzand: 0…1
const T = { kas: [.96, 1.02, .82], dijk: [1.0, 1.02, .82], dijkz: [1.06, .94, .82], kerk: [.76, .84, .66], bouw: [1.2, 1.08, .8] };
const zandT = (x, z) => { const k = zand(x, z), n = noise(x / 11, z / 11) * .5 + noise(x / 4, z / 4) * .22 + .6; return k > .02 ? [1 + (1.78 * n - 1) * k, 1 + (1.06 * n - 1) * k, 1 + (2.05 * n - 1) * k] : null; };
export function tint(g, x, z) { const v = V.tint(g, x, z); if (v) return v; const p = hier6(x, z); return p === 'dijk' && g === 'weiland' ? meerD(x, z) > 0 ? T.dijkz : T.dijk : p === 'kassen' && g === 'weiland' ? T.kas : p === 'kerkhof' ? T.kerk : p === 'wijk' ? zandT(x, z) : null; }
