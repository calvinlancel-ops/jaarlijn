// Vorm van de tekening die je van ver ziet: waar het grijs van een meeuwenrug begint, hoe ver een kap over de kop loopt, hoe breed een borstband is.
// De rug van een meeuw begint boven in de nek en de grens met de witte borst loopt schuin naar achteren tot in de vleugelboeg. Eerst was het een rechte streep van boven naar onder, en leek de vleugel erop geplakt.
const trap = (kl, s0, s1, n = 9) => { let m = `r 0 ${s0} 0 1 ${kl}`; for (let i = 0; i < n; i++) { const t = (i + 1) / n; m += `;r ${(s0 - .08).toFixed(2)} ${(s0 + (s1 - s0) * t).toFixed(2)} 0 ${(1 - .52 * t ** .8).toFixed(2)} ${kl}`; } return m; };
const MANTEL = { meeuw: [4.05, 4.95], kleinm: [4.05, 4.95], stern: [3.95, 4.8], stormv: [4.2, 5], jager: null };
const kap = (kl, p, z = .05) => `p ${kl} ${z} ${p}`, KAP = '2 1.4 0 1.62 -.8 1.32 -1.3 .86 -1.42 .3 -1.2 -.3 -.86 -.86 -.3 -1.5 .3 -2.3 2 -2.3';
const SOORT = {
  kokmeeuw: L => { if (L.kt?.startsWith('p 3c2219')) L.kt = L.kt.replace(/^p 3c2219 [^;]*/, kap('3a2219', KAP, .1)); }, // de bruine kap reikt tot achter het oor
  'grote-stern': L => { if (L.k?.[0] === 'kuif') L.k = ['kuif', .05, L.k[2]]; }, // ruige kuif, geen punkkapsel
  bontbekplevier: L => { L.m = L.m?.replace(/r 3.75 4.75 [\d.]+ .56 171615(;r 3.75 4.62 0 .12 171615)?/, 'r 3.8 4.5 0 .56 171615;w 4.35 4.62 .12 .5 171615 .8'); }, // een nette band, geen slab
  zanglijster: L => { L.b = '7f6a4e'; L.w = '7a674c'; }, winterkoning: L => { L.b = '7e5b41'; L.w = '785338'; },
  roodborst: L => { L.b = '7c6a50'; L.w = '76654a'; },
  kauw: L => { L.b = '27282b'; L.w = '232427'; L.u = '3b3b3e'; L.gl = '2c3856'; L.wm = L.wm?.replaceAll('3a4056', '3b3e49'); L.m = L.m?.replace('3c404c', '414347').replace('484b54', '4b4b4e').replace('4a4d56', '4e4f53'); }, // leigrijs, niet blauw
  meerkoet: L => { L.m = L.m?.replace('6a7077 .35', '5d6269 .2').replace(/;c 4.8 7.6 .1 1 2c2f33 .2/, ''); L.wm = L.wm?.replace('70767d .35', '62676e .22').replace(/;c 0 .72 0 1 32353a .2/, ''); }, // egaal roetzwart
  waterhoen: L => { L.u = '5c636c'; L.m = L.m?.replace('.56 4a5058', '.56 636a73').replace('737a83 .5', '757c85 .25').replaceAll('202225', '2b2e32'); }, // leigrijs en glad
  fuut: L => { L.m = L.m?.replaceAll('a67c5a', '9c7a5e').replace('c0a184 .4', 'b39c86 .22').replace('5c4634 .22', '6a5442 .12'); },
  houtduif: L => { L.m = L.m?.replace('w 3.9 6 0 .56 c98f98 1;r 4.3 5.3 0 .46 c98f98', 'w 3.9 6 0 .56 b4989d 1;r 4.3 5.3 0 .46 b4989d').replace(';f 4.4 7 0 .5 e2c0bf .35', ''); } // de borst is zacht wijnrood en glad als fluweel
};
export function mantel(sp, L) { const M = MANTEL[sp.arch]; if (M && L.m) L.m = L.m.replace(/(^|;)r 0 4\.\d+ 0 1 (f[\da-f]{2,5})(?=;|$)/, (_, a, kl) => a + trap(kl, ...M)); SOORT[sp.id]?.(L); if (L.bu) for (const k of ['m', 'wm']) L[k] = L[k]?.replaceAll('c4a880', 'bda78a').replaceAll('34261a', '392e25'); /* eendenvrouwtjes: hooi en turf, geen goud en zwart */ }
// hoe zacht de veren van hals, borst en buik in elkaar overlopen (1 = als fluweel, 0 = elke veer afgetekend). Veren met een eigen tekening houden hun rand
export const ZACHT_KAART = `float zb_ = lijf ? (1. - smoothstep(.4, .66, (vMapUv.y - .375) / .625)) * smoothstep(.25, .32, vMapUv.x) * .62 : 0.; if (lijf) zb_ = max(zb_, .8 * (1. - uSlijt2.z)); zb_ *= 1. - smoothstep(.12, .5, max(vKp.x, vKp.y));`;
