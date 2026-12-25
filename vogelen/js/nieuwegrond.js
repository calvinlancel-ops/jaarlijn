// Ronde acht: vorm en plek van een pier, een stad met torens, een oversteek over het wad, een terpdorp en een verlaten spoorlijn. Alles van gewest.js gaat hier doorheen.
// Alleen getallen en vormen: deze module mag niets van het spel zelf ophalen, want de wereld vraagt hier hoe hoog de grond is.
import * as V from './gewest.js';
export * from './gewest.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const vakD = (x, z, q) => { const a = Math.max(q.x0 - x, x - q.x1), b = Math.max(q.z0 - z, z - q.z1); return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); };
const hs = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, golfje = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return mix(mix(hs(i, j), hs(i + 1, j), u), mix(hs(i, j + 1), hs(i + 1, j + 1), u), v); };
export const KLAP = [-180, 760]; // bruggen die opengaan
// ───── de torens: een blok nieuwe stad ten zuidwesten van Merelstad, op opgespoten grond ─────
export const ZUID = { x0: -706, x1: -314, z0: 2182, z1: 2404, y: 3.3, laan: 2292, noord: 2200, oost: -390, west: -694, dwars: -545 };
export const METRO = { x0: -523.8, x1: -518.8, z0: 2243, z1: 2255, z2: 2261.5, y: .45 }; // trap van z2 naar z1, daarachter het perronhalletje
export const DAK8 = { x: -470, z: 2340, r: 14.2, h: 92 }; // het uitkijkdak, tegenover de hoogste toren
// ───── de pier ─────
export const PIER = { z: -75, x0: -976, x1: -1290, y: 4.7, b: 4, kop: [-1322, -1288, 17], trap: [-1004.2, -1001.6, -60.5] };
// ───── lopend over het wad: de route slingert een beetje, met twee geulen ─────
export const wadX = z => 165 + 20 * Math.sin(z / 95), WAD = { z0: -1008, z1: -1672, geul: [-1392, -1500] }, geulZ = (i, x) => WAD.geul[i] + (i ? 11 : 7) * Math.sin(x / 31 + i * 2);
// ───── het terpdorp ─────
export const TERP = { x: 1500, z: -2640, r: 76, h: 5.1, ring: 34 }, terpD = (x, z) => Math.hypot(x - TERP.x, z - TERP.z);
export const ERF = [[40, 60, 1], [88, 60, 1], [136, 60, 1], [228, 60, 1], [282, 60, 1], [14, 46, 0], [160, 46, 0], [203, 46, 0], [255, 46, 0], [318, 46, 0]].map(([a, d, groot]) => { const q = a * Math.PI / 180, c = Math.cos(q), s = Math.sin(q); return { x: TERP.x + c * d, z: TERP.z + s * d, c, s, groot, ry: Math.atan2(-c, -s), y: groot ? 2.7 : 3.5 }; }); // vlakke erven in de helling: [hoek, afstand, boerderij]
const erfD = (e, x, z) => { const dx = x - e.x, dz = z - e.z; return Math.max(Math.abs(dx * e.c + dz * e.s) - (e.groot ? 17 : 6.5), Math.abs(dz * e.c - dx * e.s) - (e.groot ? 9.5 : 6)); };
// ───── de spoorlijn: [x, z, hoogte van de dijk] ─────
const SP = [[2003, 498, 2.7], [2075, 400, 3.3], [2165, 285, 4.5], [2262, 160, 5.7], [2330, 20, 6.3], [2378, -95, 6.5], [2404, -187, 6.6], [2432, -330, 6.1], [2480, -520, 6.3], [2540, -720, 6.8], [2590, -900, 6.2], [2622, -1070, 5.1]];
export const SPOOR = (() => { const L = []; let s = 0; const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); for (let i = 0; i < SP.length - 1; i++) { const p = [SP[Math.max(0, i - 1)], SP[i], SP[i + 1], SP[Math.min(SP.length - 1, i + 2)]], n = Math.round(Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]) / 5); for (let k = 0; k < n; k++) { const t = k / n, q = [0, 1, 2].map(j => cr(p[0][j], p[1][j], p[2][j], p[3][j], t)); if (L.length) s += Math.hypot(q[0] - L.at(-1)[0], q[1] - L.at(-1)[1]); L.push([q[0], q[1], q[2], s]); } } const e = SP.at(-1); s += Math.hypot(e[0] - L.at(-1)[0], e[1] - L.at(-1)[1]); L.push([...e, s]); return L; })(), SPOORL = SPOOR.at(-1)[3];
export const spoorU = u => { let a = 0, b = SPOOR.length - 1; u = cl(u, 0, SPOORL); while (b - a > 1) { const m = a + b >> 1; SPOOR[m][3] <= u ? a = m : b = m; } const p = SPOOR[a], q = SPOOR[b], l = q[3] - p[3] || 1, t = (u - p[3]) / l; return [mix(p[0], q[0], t), mix(p[1], q[1], t), (q[0] - p[0]) / l, (q[1] - p[1]) / l, mix(p[2], q[2], t)]; }; // [x, z, richting x, richting z, hoogte]
export const spoorD = (x, z) => { if (x < 1960 || x > 2680 || z > 540 || z < -1120) return [999, 0, 0]; let b = [999, 0, 0], bi = 0, bd = 1e9; for (let i = 0; i < SPOOR.length; i += 6) { const d = (SPOOR[i][0] - x) ** 2 + (SPOOR[i][1] - z) ** 2; if (d < bd) { bd = d; bi = i; } } if (bd > 8100) return b; for (let i = Math.max(1, bi - 6); i < Math.min(SPOOR.length, bi + 8); i++) { const p = SPOOR[i - 1], q = SPOOR[i], dx = q[0] - p[0], dz = q[1] - p[1], l2 = dx * dx + dz * dz || 1, t = cl(((x - p[0]) * dx + (z - p[1]) * dz) / l2), X = x - p[0] - dx * t, Z = z - p[1] - dz * t, d = Math.hypot(X, Z); if (d < b[0]) b = [d, mix(p[3], q[3], t), Math.sign(dx * Z - dz * X)]; } return b; }; // [afstand, plek langs de lijn, kant]
export const STATION = 445; // meters langs de lijn
const spoorpad = (() => { const L = []; for (let u = 0; u <= SPOORL; u += 28) { const [x, z, dx, dz] = spoorU(u); L.push([x - dz * 3.7, z + dx * 3.7]); } return L; })();
// ───── wegen, dekken, plekken ─────
const Z = ZUID, cirkel = (x, z, r, n = 14) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * 6.28319) * r, z + Math.sin(i / n * 6.28319) * r]);
export const WEGEN5 = [...V.WEGEN5,
  [3.4, [[Z.oost, 2126], [Z.oost, 2160], [Z.oost, 2200], [Z.oost, 2246], [Z.oost, Z.laan]]], [3.4, [[Z.oost, Z.laan], [-430, Z.laan], [-480, Z.laan], [Z.dwars, Z.laan], [-620, Z.laan], [-690, Z.laan]]], [3.4, [[Z.west + 4, Z.laan], [Z.west, 2284], [Z.west, 2250], [Z.west, 2208], [-686, Z.noord], [-620, Z.noord], [-470, Z.noord], [Z.oost, Z.noord]]], [2.9, [[Z.dwars, Z.laan], [Z.dwars, 2350], [Z.dwars, 2404], [-552, 2520], [-560, 2640]]],
  [1.5, [[-927, -75], [-944, -75], [-962, -75], [-975.4, -75]]],
  [1.9, [[1058, -2797], [1180, -2768], [1320, -2700], [1410, -2660], [TERP.x - TERP.ring, TERP.z]]], [1.9, cirkel(TERP.x, TERP.z, TERP.ring).map(([x, z], i, L) => i === L.length - 1 ? L[0] : [x, z])], [1.5, [[TERP.x + TERP.ring, TERP.z], [1590, -2680], [1720, -2820], [1850, -2950], [1903, -3006]]],
  [1.5, spoorpad], [1.5, [[spoorpad.at(-12)[0], spoorpad.at(-12)[1]], [2440, -790], [2300, -770], [2180, -735], [2094, -690]]]];
const M = METRO, pl = [[-534, 2233, M.x0, 2266], [M.x1, 2233, -508.5, 2266], [M.x0, 2233, M.x1, 2254.6], [M.x0, M.z2, M.x1, 2266]];
const DEK8 = [...pl.map(p => [...p, Z.y, Z.y]), [M.x0, M.z1, M.x1, M.z2, M.y, Z.y], [M.x0, M.z0 - .2, M.x1, M.z1, M.y, M.y], [DAK8.x - DAK8.r, DAK8.z - DAK8.r, DAK8.x + DAK8.r, DAK8.z + DAK8.r, Z.y + DAK8.h, Z.y + DAK8.h],
  [PIER.x1, PIER.z - PIER.b, PIER.x0, PIER.z + PIER.b, PIER.y, PIER.y], [PIER.kop[0], PIER.z - PIER.kop[2], PIER.kop[1], PIER.z + PIER.kop[2], PIER.y, PIER.y], [PIER.trap[0], PIER.z + PIER.b, PIER.trap[1], PIER.trap[2], PIER.y, 1.7]]; for (const d of DEK8) d.kaal = 1; export const PLEIN8 = pl;
export const DEK5 = [...V.DEK5, ...DEK8];
export const PLEKKEN5 = [...V.PLEKKEN5,
  { id: 'zuid', naam: 'De Torens van Merelstad', x: -397, z: 2281, kijk: 1.35, zones: ['stad'] }, { id: 'pier', naam: 'De Pier van Zilt', x: -967, z: -76.2, kijk: Math.PI / 2, zones: ['strand', 'zee'] },
  { id: 'wadloop', naam: 'Startpunt wadlopen', x: 172, z: -1001, kijk: 0, zones: ['wad'] }, { id: 'terp', naam: 'Terpdorp Hogebeintje', x: 1424, z: -2651, kijk: -1.5, zones: ['dorp', 'weiland'] },
  { id: 'spoor', naam: 'Station Eikenrode', x: spoorU(STATION - 34)[0] + 6, z: spoorU(STATION - 34)[1] + 3, kijk: Math.atan2(-spoorU(STATION - 34)[2], -spoorU(STATION - 34)[3]), zones: ['bos', 'naald'] }];
const pierD = (x, z) => Math.max(PIER.kop[0] - x, x - PIER.x0, Math.abs(z - PIER.z) - (x < PIER.kop[1] ? PIER.kop[2] : PIER.b)), opTerp = (x, z) => Math.abs(x - TERP.x) < 200 && Math.abs(z - TERP.z) < 200, inWad = (x, z, m = 100) => z < -1290 && z > -1668 && Math.abs(x - wadX(z)) < m;
export const hier6 = (x, z) => vakD(x, z, Z) < 14 ? 'zuid' : x < -930 && x > -1400 && Math.abs(z - PIER.z) < 60 ? 'pier' : z < WAD.z0 + 14 && z > WAD.z1 - 20 && Math.abs(x - wadX(z)) < 130 ? 'wadloop' : opTerp(x, z) && terpD(x, z) < 150 ? 'terp' : spoorD(x, z)[0] < 45 ? 'spoor' : V.hier6(x, z);
export function zone(x, z, ruis) { if (vakD(x, z, Z) < 0) return 'stad'; if (opTerp(x, z) && terpD(x, z) < 58) return 'dorp'; if (inWad(x, z)) return 'wad'; return V.zone(x, z, ruis); }
export function hoogte(x, z, h, ruis) {
  h = V.hoogte(x, z, h, ruis);
  { const d = vakD(x, z, Z); if (d < 28) { h = mix(h, Z.y, ss(28, 0, d)); if (x > -526 && x < -516.5 && z > 2241 && z < 2259) h = .4; } }
  if (x < -920 && x > -1000 && Math.abs(z - PIER.z) < 40) { const w = ss(34, 9, Math.abs(z - PIER.z)); if (x > -987) h = mix(h, Math.min(h, mix(PIER.y - .03, 9.8, ss(-978, -929, x))), w); if (x < -972 && x > -990) h = mix(h, PIER.y - (x < -979 ? .42 : .03), w); }
  if (z < -1280 && z > -1665 && Math.abs(x - 165) < 160) { const w = ss(128, 72, Math.abs(x - wadX(z))) * ss(-1284, -1318, z) * ss(-1662, -1612, z); if (w > 0) { let t = -.13 + (golfje(x / 34, z / 34) - .5) * .34 + (golfje(x / 11 + 3, z / 11) - .5) * .16; WAD.geul.forEach((_, i) => { const d = Math.abs(z - geulZ(i, x)); t = mix(t, i ? -.93 : -.66, ss(i ? 23 : 17, i ? 7 : 5, d)); }); h = mix(h, t, w); } }
  if (opTerp(x, z)) { const d = terpD(x, z); if (d < TERP.r + 22) h = Math.max(h, mix(h, TERP.h + .25 * (golfje(x / 14, z / 14) - .5), ss(TERP.r, 24, d))); if (d < 92 && d > 33) for (const e of ERF) { const q = erfD(e, x, z); if (q < 8) h = mix(h, e.y, ss(8, 0, q)); } }
  { const [d, u, k] = spoorD(x, z); if (d < 24) h = mix(h, spoorU(u)[4], ss(d < 24 && d > 0 && u > STATION - 60 && u < STATION + 60 ? 24 : 22, u > STATION - 60 && u < STATION + 60 ? 13 : 5.2, d)); if (k < 0 && d > 1.8 && d < 30 && Math.abs(u - STATION) < 42) h += .78 * ss(1.9, 2.3, d) * ss(42, 34, Math.abs(u - STATION)) * ss(27, 16.5, d); }
  return h;
}
export const fijn = (x, z) => V.fijn(x, z) || vakD(x, z, Z) < 40 || opTerp(x, z) && terpD(x, z) < 112 || spoorD(x, z)[0] < 34;
export const kaal = (x, z) => vakD(x, z, Z) < 4 || pierD(x, z) < 6 || x < -926 && x > -990 && Math.abs(z - PIER.z) < 2.6 || opTerp(x, z) && terpD(x, z) < 72 || (([d, u, k]) => d < 6.4 || d < 17 && Math.abs(u - STATION) < 42)(spoorD(x, z)) || V.kaal(x, z);
export const leeg = (x, z) => vakD(x, z, Z) < 30 || opTerp(x, z) && terpD(x, z) < 96 || (([d, u]) => d < 12 || d < 27 && Math.abs(u - STATION) < 44)(spoorD(x, z)) || V.leeg(x, z);
export const opDek = (x, z) => V.opDek(x, z) || pierD(x, z) < 0;
const T = { terp: [.94, 1.02, .72] }; export function tint(g, x, z) { const v = V.tint(g, x, z); if (v) return v; return opTerp(x, z) && terpD(x, z) < 90 && (g === 'weiland' || g === 'dorp') ? T.terp : null; }
// ───── op de wandelkaart: de torens, de pier, het spoor, het terpdorp en de wadroute ─────
export const KAARTVAK = []; // torenstad.js legt hier zijn plattegrond neer
export function opKaart(x, P, u, s) { const pad = (L, w, k, d = []) => { x.setLineDash(d.map(q => q * u)); x.lineWidth = w * u; x.strokeStyle = k; x.beginPath(); L.forEach((q, i) => i ? x.lineTo(...P(q)) : x.moveTo(...P(q))); x.stroke(); x.setLineDash([]); }, vak = (a, b, w, d, k, r = 0) => { x.save(); x.translate(...P([a, b])); x.rotate(-r); x.fillStyle = k; x.fillRect(-w * s / 2, -d * s / 2, w * s, d * s); x.strokeRect(-w * s / 2, -d * s / 2, w * s, d * s); x.restore(); };
  const lijn = SPOOR.filter((_, i) => i % 5 === 0); pad(lijn, 2.6, '#5d5048'); pad(lijn, 5.4, '#5d5048', [1, 5]); // het spoor, met dwarsliggers
  pad(Array.from({ length: 34 }, (_, i) => { const z = WAD.z0 + (WAD.z1 - WAD.z0) * i / 33; return [wadX(z), z]; }), 1.8, '#a34a34', [1.6, 4]); pad([[PIER.x0 + 20, PIER.z], [PIER.x1, PIER.z]], 5, '#6d5540'); pad([[PIER.x0 + 20, PIER.z], [PIER.x1, PIER.z]], 3, '#f3e6c8');
  x.strokeStyle = '#7c4a40'; x.lineWidth = .8 * u; vak((PIER.kop[0] + PIER.kop[1]) / 2, PIER.z, 36, 36, '#f3e6c8'); for (const [a, b, w, d] of KAARTVAK) vak(a, b, w, d, '#8d7f86'); for (const e of ERF) vak(e.x, e.z, e.groot ? 26 : 15, e.groot ? 18 : 13, '#5c2f28', e.ry); vak(TERP.x, TERP.z, 32, 14, '#b5796a'); }
