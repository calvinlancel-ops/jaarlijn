// Ruigte: waar het vee niet graast staat het hoog. Vlekken lang gras, distels, brandnetels, zuring en pitrus tussen het kort gevreten gras, en het reliëf dat daarbij hoort: in de uiterwaard liggen
// lage ruggen en laagtes die de rivier achterliet, met een oude geul vol riet. Het toeval ligt vast aan de plek, zodat de grond in de verte dezelfde vlekken laat zien. Haalt niets uit world.js of game.js.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const rz = x => 640 + 70 * Math.sin(x / 260) + 25 * Math.sin(x / 97), BRUG = [-180, 760, 1980]; // dezelfde bocht als rivierZ in world.js
// de oude geul: van x tot x, zo ver van het midden van de rivier, halve breedte
export const GEUL = { x0: 352, x1: 524, r: 77, b: 9.5 }; const hart = x => GEUL.r + 6 * Math.sin(x / 29 + .6);
const inGeul = (x, z) => { const r = rz(x) - z; return x < GEUL.x0 - 12 || x > GEUL.x1 + 12 || r < 50 || r > 104 ? 99 : Math.abs(r - hart(x)) + 9 * (1 - ss(GEUL.x0 - 8, GEUL.x0 + 16, x) * ss(GEUL.x1 + 8, GEUL.x1 - 16, x)); };
// jonge duintjes op het hoge strand: het zand blijft achter biestarwegras en helm liggen, in bulten van een halve tot een hele meter, met kaal zand ertussen
/** 0 kaal strand, 1 boven op een duintje. kx: x langs de slingerende kustlijn */
export const duintje = (x, z, kx, noise) => kx < -1016 || kx > -958 || z > 372 && z < 596 || Math.abs(z - 150) < 17 && kx < -986 ? 0 : ss(.47, .74, noise(x / 13 + 5, z / 16 + 2) * .8 + noise(x / 30 + 7, z / 34 + 3) * .2) * ss(-1016, -1003, kx) * ss(-958, -970, kx);
/** hoogte van de uiterwaard: ruggen van een kleine meter langs de rivier en de geul ertussen */
export function hoogte(x, z, h, noise, kx = 0) {
  if (kx < -950 && z > -1140) return h + .95 * duintje(x, z, kx, noise);
  const r = Math.abs(z - rz(x)); if (r < 42 || r > 122 || x < -900 || x > 2360) return h; const vrij = ss(18, 60, Math.min(...BRUG.map(b => Math.abs(x - b)))); if (!vrij) return h;
  h += .34 * ss(44, 56, r) * ss(120, 102, r) * vrij * Math.sin((r + 22 * noise(x / 80 + 4, 9.5)) / 7.4 + (z > rz(x) ? 2 : 0)); return mix(h, -.72, ss(GEUL.b + 6, GEUL.b - 4, inGeul(x, z)));
}
/** waar in en langs de geul riet staat */
export function riet(hash, noise) { const L = []; for (let x = GEUL.x0 - 4; x < GEUL.x1 + 4; x += 1.7) for (let d = -11; d <= 11; d += 1.7) { const X = x + (hash(x * 7, d * 9) - .5) * 1.8, z = rz(x) - hart(x) + d + (hash(d * 5, x * 3) - .5) * 1.8, a = Math.abs(d); if (a > 4.6 + 2 * noise(X / 13, d > 0 ? 3 : 8) && noise(X / 17 + (d > 0 ? 40 : 4), z / 17) > .47 - .2 * ss(GEUL.x1 - 40, GEUL.x1, x)) L.push([X, z]); } return L; }
let nu = 6; export const maand = m => { nu = m; };
/** kleur van de grond in een ruige vlek, zodat hij er in de verte ook ligt */
const RT = { 4: [1, .97, .86], 5: [.84, .92, .74], 6: [.98, .95, .78], 7: [1.16, 1.0, .8], 8: [1.2, .98, .8], 9: [1.12, .93, .78], 10: [1.1, .9, .76] }, WT = [1.16, .92, .78];
export function tint(g, x, z, t, noise) { const q = vlek(g, x, z, noise) * .85; if (!q) return t; const k = RT[nu] ?? WT; return [t[0] * mix(1, k[0], q), t[1] * mix(1, k[1], q), t[2] * mix(1, k[2], q)]; }
/** plekken waar mensen zitten en staan: daar wordt gemaaid */ export const KORT = [];
/** hoe ruig: 0 kort gegraasd, 1 midden in een ruige vlek */
export function vlek(g, x, z, noise) {
  if (g === 'rivier') return ss(.455, .56, noise(x / 33 + 3, z / 24 + 7) * .6 + noise(x / 11 + 20, z / 10 + 5) * .4);
  if (g === 'heuvel') return ss(.6, .68, noise(x / 41 + 13, z / 37 + 2) * .66 + noise(x / 11 + 8, z / 10 + 5) * .34);
  if (g === 'weiland') { const n = noise(x / 90 + 31, z / 120 + 3); return n < .4 ? 0 : ss(.61 - .1 * n, .69 - .1 * n, noise(x / 29 + 6, z / 34 + 17) * .6 + noise(x / 9 + 2, z / 9 + 15) * .4); } return 0; }
const GRAS = [7, 3, 0, 7, 1, 2, 7, 3], SOORTEN = [ /* wat er de baas is in een vlek: gras, distels, netels, zuring, kruiskruid, wilgenroosje */ 'gras', 'distel', 'gras', 'netel', 'zuring', 'gras', 'kruis', 'distel', 'gras', 'netel'];
/** natte laagte, waar pitrus staat */
const laagte = (g, x, z, noise) => g === 'rivier' ? ss(.1, .8, -Math.sin((Math.abs(z - rz(x)) + 22 * noise(x / 80 + 4, 9.5)) / 7.4 + (z > rz(x) ? 2 : 0))) : ss(.56, .68, noise(x / 43 + 77, z / 51 + 8));
/* roestbruin, niet oranje */ export const ZUUR = k => [k[0] * .8, k[1] * .72, k[2] * .74];
/** wat groeit hier? null, of [breedte, hoogte, kleur, vak op de bermplaat, andere soort] */
export function kies(g, m, X, Z, b, hei, a, ver, noise) {
  const q = vlek(g, X, Z, noise); if (q < .08 || KORT.some(p => Math.hypot(p[0] - X, p[1] - Z) < 5.5 + 3 * noise(X / 3, Z / 3))) return null; const v = ver ? 1.8 : 1, kk = .82 + a * 13 % .32, wm = noise(X / 6 + 60, Z / 6) - .5, k = [kk * (1 + wm * .3), kk, kk * (1 - wm * .3)], hart = .42 + .58 * q;
  if (b > (g === 'weiland' ? .4 : .46) * (.35 + .65 * q)) return null; const winter = m > 10 || m < 4, s = SOORTEN[Math.floor(noise(X / 19 + 71, Z / 17 + 5) * 21) % 10], los = hei * 7.13 % 1, laag = laagte(g, X, Z, noise), wit = noise(X / 3.1 + 9, Z / 3.1);
  if (laag > .3 && los < .55 * laag) return [v * (.7 + a * 11 % .6), .8 + hei * .5, k, 0, 'vp'];
  if (s === 'distel' && m > 4 && m < 11 && wit > .36 && los < .3) return [v > 1 ? 1.5 : .8 + a * 17 % .5, (.62 + hei * .5) * hart * (m === 5 ? .55 : 1), null, 0, 'b_distel'];
  if (s === 'netel' && m > 3 && m < 11 && wit > .3 && los < .72) return [v * (.75 + a * 7 % .4), (.6 + hei * .45) * hart * (m === 4 ? .45 : 1), null, 0, 'on'];
  if (s === 'zuring' && m > 4 && los < .3) return [v, (.62 + hei * .4) * hart, ZUUR(k), 8]; if (s === 'kruis' && m > 5 && m < 9 && los < .36) return [v, (.6 + hei * .35) * hart, k, 13];
  if (winter || m > 9) return los < .7 ? [v * 1.1, (.42 + hei * .5) * hart, k, los < .5 ? 15 : 7] : null; if (m === 4) return [v, .34 + hei * .26, k, 7];
  return [v * (.9 + (a * 17 % 1) * .5), (m === 5 ? .52 : .6 + .3 * wit) * hart * (.72 + .5 * hei), k, m === 5 && los < .5 ? 7 : GRAS[Math.floor(los * 7.99)]]; }
/** de zoom tussen riet en weg: in de winter platgeslagen stro, dorre stelen en een enkele zeggepol met het eerste groen ertussen, in de zomer hoog en vol. Laag langs het pad, waar gelopen wordt */
export function moeras(m, X, Z, wa, b, hei, a, ver, noise) {
  if (wa < .5) return null; const p = noise(X / 5.3 + 21, Z / 4.7 + 3) * .65 + noise(X / 1.9 + 7, Z / 2.1) * .35, v = ver ? 1.7 : 1, kk = .84 + a * 13 % .34, wm = noise(X / 6 + 60, Z / 6) - .5, k = [kk * (1 + wm * .3), kk, kk * (1 - wm * .3)], los = hei * 7.13 % 1, rand = .45 + .55 * ss(.6, 3.2, wa + noise(X / 3, Z / 3) - .5); k[0] *= .94; k[2] *= 1.1;
  if (m > 9 || m < 4) { if (b > .62 * ss(.2, .55, p + (los - .5) * .2)) return null; if (los < .06 && p > .45) return [v * (.6 + a * 11 % .5), .6 + hei * .5, [kk * .92, kk * .74, kk * .72], 0, 'vp']; return los < .62 ? [v * (.95 + a * 17 % .7), (.34 + .5 * hei * hei + .3 * p) * rand, k, 15] : [v * (.8 + a * 9 % .5), (.26 + hei * .26) * rand, k, 7]; }
  if (b > .6) return null; if (los < .08) return [v * (.7 + a * 11 % .6), .9 + hei * .5, k, 0, 'vp']; if (m === 4) return [v, (.3 + hei * .3) * rand, k, los < .3 ? 15 : 7];
  return [v * (.9 + a * 17 % .5), (m === 5 ? .55 : .7 + .3 * p) * rand * (.7 + .5 * hei), k, p < .38 ? 7 : [3, 1, 7, 0, 2, 7, m > 6 ? 8 : 3, 6][Math.floor(los * 7.99)]]; }
/** staat er helm of biestarwegras op het strand? b, hei: loting. Geeft 0, of hoe groot de pol is */
export function strandgras(x, z, y, b, hei, noise, kust) { const d = kust ? duintje(x, z, kust(x, z), noise) : ss(1.05, 2.1, y) * ss(.5, .7, noise(x / 11 + 7, z / 13)); if (d < .1) return 0; return b < .62 * ss(.1, .7, d) * (.4 + .6 * ss(.3, .6, noise(x / 2.9 + 7, z / 2.9))) ? .42 + .5 * d * (.5 + .7 * hei) : 0; }
// ───── bosjes in de heuvels ─────
/** hoe dicht het bos hier in het heuvelland staat, 0..1: zelfde regels als bij het planten in world.js (steile hellingen en dichte vlekken). dal: afstand tot de beek, of -1 buiten het beekdal */
export function bosje(x, z, grond, noise, dal) { const n = noise(x / 45, z / 45); if (dal < 0) return ss(.61, .7, n); if (dal < 13 || Math.hypot(x - 1950, z - 1525) < 58 || Math.hypot(x - 1890, z - 1480) < 50 || Math.hypot(x - 1690, z - 1405) < 42) return 0; const hel = Math.hypot(grond(x + 6, z) - grond(x - 6, z), grond(x, z + 6) - grond(x, z - 6)) / 12; return ss(13, 20, dal) * Math.max(ss(.13, .19, hel) * ss(.26, .36, n) * ss(.66, .52, hel), ss(.65, .74, n)); }
// ───── kwelder langs de dijken en dammen in het wad ─────
export function kwelder(x, z, y, b, hei, noise) { if (y < .1) return null; const p = noise(x / 6.3 + 4, z / 6.3), n = noise(x / 19 + 11, z / 19) + (b - .5) * .14; if (y < .19) return hei < .5 * ss(.42, .66, p) ? 'zk' : null; if (hei > .3 + .5 * ss(.3, .62, p)) return null; return n > .57 ? b < .42 ? 'zl' : 'zg' : n < .4 ? b < .3 ? 'zk' : 'gras' : noise(x / 12, z / 12 + 6) > .62 ? 'zm' : p > .6 ? 'gras' : 'zg'; }
