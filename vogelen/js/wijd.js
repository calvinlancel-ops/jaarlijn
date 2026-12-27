// Het wijde land: alles buiten de oude kern van 4800 meter. Polders, essen, bossen, heuvels en veel lege ruimte.
// Alleen vorm en plek; los van de rest, zodat de wereld dit als eerste kan lezen.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const rz = x => 640 + 70 * Math.sin(x / 260) + 25 * Math.sin(x / 97);
export const KERN = 2400; export const buiten = (x, z) => x > KERN || x < -KERN || z > KERN || z < -KERN;
export const FORT = { x: 760, z: 3560, r: 62, w: 98 }, KOOI = { x: 1960, z: -2900, r: 88, p: 21 }, HUNEBED = [[3292, -812, .3, 7], [3352, -770, 1.1, 5], [3246, -742, -.4, 4]], ZANDV = { x: 3990, z: -330, a: 330, b: 230 }, CAMPING = { x: -190, z: 3270, r: 74 }, WRAK = { x: -1052, z: 1574, r: .5 }, WIEL = [{ x: 3260, z: -2760, a: 370, b: 230 }, { x: 4150, z: 1880, a: 95, b: 70 }];
export const GEHUCHT = [{ x: 2960, z: -40, r: 120, naam: 'Hunzeloo' }, { x: 250, z: 3080, r: 105, naam: 'Zuiderbroek' }];
export const BRUG = 3600; // de derde brug over de rivier, ver in het oosten
export const HOEVEN2 = [[2560, -1690, .4], [3180, -2020, 1.2], [3598, -2522, .3], [2900, -3230, 1], [2250, -3560, .5], [1290, -3010, .2], [930, -2540, 1.3], [2960, 430, .6], [4120, 330, 1.1], [3300, 1180, .3], [3720, 1780, 1.2], [3420, 2600, .5], [2360, 3180, .2], [1420, 3330, 1.1], [560, 2760, .4], [-420, 2470, .9], [-640, 2860, .3]];
// de oprit van elke boerderij die ver van de weg ligt, van het erf naar de rand van het asfalt. t: 3 grind met gras in het midden, 4 twee betonstroken, 5 klinkers; s: waar hij een sloot kruist (daar komt een dam); n: komt uit op een andere oprit; k: klein huis, geen hek
export const LANEN = [
  { t: 4, p: [[2191.5, -1659], [2193, -1645.5], [2193, -1585.5], [2193, -1525.7], [2193, -1466.7], [2193.3, -1416.5], [2195.3, -1409.4]] },
  { t: 3, n: 1, s: [[1732.5, -2334], [1732.5, -2347], [1642.5, -2528]], p: [[1768.5, -2271], [1732.5, -2343], [1672.5, -2463], [1642.5, -2526], [1588.5, -2575.5], [1540.5, -2578.5], [1485.8, -2628.9], [1480, -2633.3]] },
  { t: 3, p: [[960, 1689], [969, 1686], [1014, 1725], [1050, 1743], [1086, 1752], [1150.5, 1788], [1164, 1800], [1212, 1821], [1227, 1849.5], [1254.5, 1877.1], [1259.4, 1882.5]] },
  { t: 3, p: [[412.5, 2203.5], [411, 2190], [411, 2136.8], [411, 2088], [424.5, 2061], [426, 1999.5], [425.9, 1981.7]] },
  { t: 5, p: [[162, 1080], [218, 967.4], [218.7, 960.1]] },
  { t: 3, p: [[2572.5, -1689], [2572.5, -1630.4], [2572.5, -1577.8], [2572.9, -1539.5], [2575.8, -1532.8]] },
  { t: 4, p: [[2262, -3559.5], [2262, -3499.5], [2262.2, -3446.8], [2262.8, -3439.5]] },
  { t: 3, p: [[4129.5, 319.5], [4189.5, 205.5], [4233.4, 180.4], [4238, 174.8]] },
  { t: 3, p: [[3730.5, 1770], [3726, 1764], [3723, 1762.5], [3660, 1761], [3601.5, 1786.5], [3589.6, 1792.4], [3583.1, 1795.6]] },
  { t: 4, p: [[573, 2761.5], [573, 2821.5], [573, 2881.5], [573, 2941.5], [573, 3001.5], [573, 3060.2], [573, 3113.3], [572.7, 3152.7], [571.1, 3159.8]] },
  { t: 4, s: [[-697.5, 2850]], p: [[-627, 2862], [-631.5, 2871], [-657, 2881.5], [-681, 2868], [-714, 2832], [-760.1, 2740.7], [-766.4, 2737]] },
  { t: 5, s: [[922.5, -2234]], p: [[1092, -2226], [1089, -2220], [1084.5, -2215.5], [1075.5, -2211], [1015.5, -2211], [955.5, -2211], [933, -2226], [873, -2286], [837.4, -2321.6], [830.4, -2323.7]] },
  { t: 3, p: [[1263, 1327.5], [1311.6, 1305.2], [1337.4, 1271.4], [1341.4, 1243.5], [1365, 1198.5], [1366.5, 1195.6]] },
  { t: 5, p: [[-607.5, 1750.5], [-579, 1677], [-567.7, 1652.2], [-563.1, 1646.8]] },
  { t: 3, p: [[2262, 613.5], [2292, 586.5], [2293.5, 577.5], [2253, 561], [2137.5, 616.5], [2053.5, 655.5], [1990.5, 652.5], [1986.5, 651.9]] },
  { t: 4, p: [[342, 303], [343.5, 301.5], [346.5, 300], [372, 268], [375.6, 248], [376, 202.5], [376.4, 142.5], [379, 116.6], [380.8, 109.4]] },
  { t: 3, p: [[612, 1245], [622.5, 1242], [683.6, 1243.1], [738.1, 1245], [745.3, 1246.1]] },
  { t: 3, p: [[2911.5, -3237], [2971.5, -3357], [2992.6, -3400.8]] },
  { t: 4, p: [[2973, 429], [3029.3, 312.8], [3087, 195], [3126, 115.5], [3073.5, 4.5], [3045.4, -54.4], [3042.5, -61.1]] },
  { t: 4, p: [[3313.5, 1182], [3313.5, 1180.5], [3315, 1179], [3375.9, 1178.1], [3435.9, 1177.7], [3494.1, 1177.6], [3542.8, 1177.9], [3549.8, 1180]] },
  { t: 5, p: [[3432, 2601], [3432, 2614.5], [3447.1, 2643.4], [3452.6, 2648.1]] },
  { t: 3, p: [[-408, 2464.5], [-400.5, 2463], [-396, 2464.5], [-390, 2467.5], [-345.8, 2556.3], [-344.4, 2563.5]] },
  { t: 3, p: [[1662, 420], [1662, 415.5], [1665, 411], [1665, 405], [1657.5, 394.5], [1671, 381], [1692, 342], [1700.9, 334], [1708.7, 328.8], [1716, 324], [1731, 297], [1773, 255], [1776, 249], [1791, 234], [1794, 228], [1794, 222], [1804.4, 206.8], [1809.6, 199.5], [1814.3, 193.9]] },
  { t: 4, k: 1, p: [[1512, -2628], [1479, -2634], [1239, -2754], [1087, -2834.2], [1080.3, -2837.1]] },
  { t: 5, k: 1, p: [[2757.1, 3495], [2764.4, 3495]] },
  { t: 5, k: 1, p: [[2757, 3726], [2760.8, 3725.3], [2764.4, 3725.3]] },
  { t: 4, k: 1, p: [[2805, 3648], [2776.9, 3634], [2769.6, 3634]] },
  { t: 5, k: 1, p: [[2784, 3795], [2776.8, 3795], [2769.6, 3795]] },
  { t: 5, k: 1, p: [[2757.1, 3930], [2764.4, 3930]] },
  { t: 4, k: 1, p: [[2805, 4068], [2776.9, 4054], [2769.6, 4054]] },
  { t: 5, k: 1, p: [[3384, 3786], [3389.6, 3786.5], [3395.8, 3786.6]] },
  { t: 5, k: 1, p: [[3381, 3999], [3388.7, 3998.9], [3396, 3998.8]] },
  { t: 3, k: 1, p: [[1854, 1458], [1869.4, 1464], [1874.4, 1466.1], [1881.1, 1469.1]] },
  { t: 3, k: 1, p: [[1836, 1497], [1839, 1500], [1855.8, 1499.9], [1861.1, 1500.5], [1868.1, 1502.5]] },
  { t: 3, k: 1, p: [[1854, 1554], [1861.7, 1551.3], [1868.3, 1548.1]] },
  { t: 3, k: 1, p: [[1907.7, 1572.4], [1903.4, 1578.2]] },
  { t: 3, k: 1, p: [[1944, 1491], [1938, 1473], [1911, 1464], [1904, 1455.8], [1896.4, 1448]] },
], damBij = (x, z) => LANEN.some(l => l.s?.some(d => Math.abs(d[0] - x) < 9 && Math.abs(d[1] - z) < 8.5));
export const WEGEN4 = [
  [2.9, [[2100, -150], [2300, -190], [2520, -170], [2740, -80], [2960, -40], [3200, -120], [3420, -60], [3560, 120], [BRUG, 300], [BRUG, 480], [BRUG, 820], [BRUG, 960], [3540, 1220], [3420, 1500], [3140, 1760], [2820, 1900], [2540, 1930], [2300, 1880]]],
  [2.9, [[3420, -60], [3700, 40], [3980, 40], [4260, 190], [4420, 420]]],
  [2.9, [[3420, 1500], [3640, 1960], [3620, 2380], [3300, 2800], [2700, 3080], [2100, 3060], [1500, 3200], [980, 3240], [560, 3160], [250, 3080], [80, 2860], [-60, 2600], [-70, 2360], [-70, 2130]]],
  [2.9, [[-60, 2600], [-300, 2560], [-560, 2640], [-760, 2720], [-890, 2740]]],
  [2.9, [[1900, -1330], [2240, -1420], [2640, -1560], [3040, -1840], [3420, -2240], [3740, -2720], [3500, -3180], [2920, -3420], [2300, -3440], [1700, -3330], [1240, -3160], [1060, -2800], [860, -2420], [760, -1980], [780, -1560], [900, -1250], [1000, -1190]]],
  [2.9, [[2640, -1560], [2860, -1240], [3080, -1000], [3120, -760], [3060, -420], [2960, -40]]],
  [1.5, [[3080, -1000], [3220, -900], [3280, -790]]], [1.5, [[3280, -790], [3420, -640], [3640, -480], [3820, -300], [3860, -80], [3980, 40]]],
  [1.9, [[980, 3240], [900, 3330], [800, 3402], [776, 3416], [772, 3429.5]]], [1.9, [[250, 3080], [80, 3160], [-90, 3215]]], [1.5, [[1700, -3330], [1840, -3150], [1905, -3010]]], [1.5, [[-890, 2740], [-985, 2760]]],
  [1.5, [[4420, 420], [4200, 500], [3900, 470], [BRUG, 440]]], [1.5, [[3620, 2380], [3950, 2140], [4120, 2000]]],
];
const wielE = (P, x, z) => { const h = Math.atan2(z - P.z, x - P.x); return Math.hypot((x - P.x) / P.a, (z - P.z) / P.b) * (1 + .11 * Math.sin(h * 3 + 2) + .08 * Math.sin(h * 5)); };
export const wielD = (x, z) => Math.min(wielE(WIEL[0], x, z), wielE(WIEL[1], x, z));
export const fortHoek = (x, z) => { const a = Math.atan2(z - FORT.z, x - FORT.x) * 5 / 6.28318, f = Math.abs(((a % 1) + 1) % 1 - .5) * 2; return 1 / (1 - .24 * f); }; // vijfpuntige vesting: verder naar buiten bij de bastions
export const fortD = (x, z) => Math.hypot(x - FORT.x, z - FORT.z) / fortHoek(x, z);
export const zandD = (x, z, ruis) => x < 3400 || z < -800 || z > 160 ? 9 : Math.hypot((x - ZANDV.x) / ZANDV.a, (z - ZANDV.z) / ZANDV.b) * (1 + (ruis(x / 70, z / 70) - .5) * .5);
export const kaalZand = (x, z, ruis) => { const d = zandD(x, z, ruis); return d > 1.05 ? 0 : ss(1.02, .86, d) * (1 - .9 * ss(.6, .72, ruis(x / 31 + 4, z / 31))); };
export const kust = z => 640 - ss(-2400, -2700, z) * (150 + 90 * Math.sin(z / 260 + 1) + 45 * Math.sin(z / 97)); // de noordkust van de grote polder
export function wijdZone(x, z, ruis) { // naam van het gebied, of niets: dan geldt de gewone regel
  if (x < -770) return null; const f = Math.hypot(x - FORT.x, z - FORT.z); if (f < 190) { const d = fortD(x, z); return d < FORT.r ? 'park' : d < FORT.w ? 'plas' : 'weiland'; }
  const p = wielD(x, z); if (p < 1) return 'plas'; if (p < 1.36) return 'riet';
  for (const g of GEHUCHT) if (Math.hypot(x - g.x, z - g.z) < g.r) return 'dorp';
  if (z < 0 && Math.hypot(x - KOOI.x, z - KOOI.z) < KOOI.r + (ruis(x / 24, z / 24) - .5) * 22) return 'bos';
  const X = x + (ruis(x / 130, z / 130) - .5) * 110, Z = z + (ruis(x / 130 + 40, z / 130 + 11) - .5) * 110;
  if (Math.abs(z - rz(x)) < 105) return null;
  if (z < -1130 || x > KERN + 60 && Z < -1130) { if (x < 660 && x < kust(z)) return null; const n = ruis(X / 420 + 3, Z / 420); return n > .67 ? 'akker' : n < .15 ? 'riet' : 'weiland'; }
  if (z < rz(x)) { if (zandD(x, z, ruis) < 1.25 || Math.hypot((X - 3290) / 380, (Z + 760) / 270) < 1) return 'heide'; const n = ruis(X / 300 + 8, Z / 300); return z > 260 && n > .42 ? 'weiland' : n < .26 ? 'akker' : n < .5 ? 'naald' : n < .74 ? 'bos' : 'heide'; }
  if (z > 2620 + (ruis(x / 200, 4) - .5) * 160) { if (Math.hypot(x - CAMPING.x, z - CAMPING.z) < CAMPING.r) return 'weiland'; if (Math.hypot((X + 330) / 400, (Z - 3400) / 330) < 1) return X < -330 ? 'naald' : 'bos'; const n = ruis(X / 360 + 9, Z / 360); return n < .27 ? 'bos' : n < .54 ? 'akker' : 'weiland'; }
  if (x > KERN) { const n = ruis(X / 340 + 5, Z / 340); return n < .3 ? 'bos' : n > .66 ? 'akker' : 'heuvel'; } return null;
}
// vangpijpen van de eendenkooi: vier kromme sloten die smal eindigen. s = plek langs de pijp (0…1), a = afstand opzij
export const pijpen = [.5, 2.07, 3.64, 5.21], pijpPunt = (k, t) => { const r = 17 + t * 31, a = pijpen[k] + .85 * t * t; return [KOOI.x + Math.cos(a) * r, KOOI.z + Math.sin(a) * r]; }, pijpBreed = t => 2.5 - 1.75 * t;
const pijpAf = (x, z) => { const r = Math.hypot(x - KOOI.x, z - KOOI.z), t = (r - 17) / 31; if (t < -.1 || t > 1.04) return 9; let m = 9; for (const a0 of pijpen) { let d = Math.atan2(z - KOOI.z, x - KOOI.x) - a0 - .85 * t * t; d = Math.atan2(Math.sin(d), Math.cos(d)); m = Math.min(m, Math.abs(d) * r - pijpBreed(cl(t))); } return m; };
export const FORTHUIS = [FORT.x, FORT.z + 39, 15.5, 9.5]; // kazerne onder het gras: midden en halve maten
export function wijdHoogte(x, z, h, n, ruis) {
  if (x < -770) return h; const r = rz(x), zuid = z > r;
  if (zuid) { h = mix(h, .8 + (n - .5) * .3, ss(2420, 2900, z)); if (x > KERN) h = mix(h, 3 + h * .42, ss(2500, 3300, x) * ss(2900, 2500, z)); }
  if (z < -2400 && x < 800) { const k = x - kust(z); h = mix(h, .72 + (n - .5) * .26, ss(-6, 14, k)); if (k > 0 && k < 44) h = Math.max(h, 4.6 * ss(0, .75, 1 - Math.abs(k - 22) / 22) * ss(-2420, -2520, z)); }
  if (z < -1080 && x > 660) h = mix(h, .72 + (n - .5) * .26, ss(-1080, -1200, z));
  { const p = wielD(x, z); if (p < 1.6) { h = mix(h, .3 - ss(1.3, 1, p) * .55, ss(1.55, 1.34, p)); h = mix(h, -2.4, ss(1.02, .78, p)); } }
  for (const g of GEHUCHT) { const d = Math.hypot(x - g.x, z - g.z); if (d < g.r + 80) h = mix(h, zuid ? 1.15 : 4.4, ss(g.r + 80, g.r, d)); }
  { const f = Math.hypot(x - FORT.x, z - FORT.z); if (f < 190) { const d = fortD(x, z), W = ss(180, 125, f); h = mix(h, 1, W); h = mix(h, 2.2, ss(FORT.w + 26, FORT.w + 14, d) * ss(FORT.w + 1, FORT.w + 8, d) * .8); h = mix(h, -2.4, ss(FORT.w + 2, FORT.w - 7, d)); if (d < FORT.r + 6) { h = mix(h, 2, ss(FORT.r + 5, FORT.r - 3, d)); h += 5.2 * ss(FORT.r - 3, FORT.r - 14, d) * ss(FORT.r - 34, FORT.r - 25, d) * (1 - ss(16, 9, Math.abs(x - FORT.x - 12)) * (z < FORT.z ? 1 : 0)); h = mix(h, 2, ss(16, 8, Math.max(Math.abs(x - FORTHUIS[0]) - FORTHUIS[2], Math.abs(z - FORTHUIS[1]) - FORTHUIS[3]))); } } }
  { const k = Math.hypot(x - KOOI.x, z - KOOI.z); if (k < 130) { h = mix(h, .95, ss(125, 80, k)); h = mix(h, -1.2, ss(KOOI.p + 3, KOOI.p - 4, k)); h = mix(h, -.75, ss(3.4, .2, pijpAf(x, z))); } }
  { const q = Math.hypot(x - 3292, z + 775); if (q < 130) h = mix(h, 5.6 + (n - .5) * 1.4, ss(125, 60, q)); }
  { const d = zandD(x, z, ruis); if (d < 1.3) { const du = 3.6 + 9 * Math.pow(ruis(x / 58 + 2, z / 41), 2) + 2.6 * ruis(x / 23, z / 19); h = mix(h, du, ss(1.25, .85, d)); } }
  { const c = Math.hypot(x - CAMPING.x, z - CAMPING.z); if (c < 120) h = mix(h, 1.1, ss(115, 70, c)); }
  return h;
}
