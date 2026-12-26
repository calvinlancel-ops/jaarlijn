// Ronde dertien: vorm en plek van vijf nieuwe plekken. Alles van nieuwegrond.js gaat hier doorheen.
// Alleen getallen en vormen: deze module mag niets van het spel zelf ophalen, want de wereld vraagt hier hoe hoog de grond is.
import * as V from './nieuwegrond.js';
export * from './nieuwegrond.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const hs = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, golfje = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return mix(mix(hs(i, j), hs(i + 1, j), u), mix(hs(i, j + 1), hs(i + 1, j + 1), u), v); };
// een lijn door punten: [x, z, ...] om de stap meter, vloeiend
const vloei = (P, st) => { const L = [], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); for (let i = 0; i < P.length - 1; i++) { const q = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]], n = Math.max(1, Math.round(Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]) / st)); for (let k = 0; k < n; k++) L.push(q[0].map((_, j) => cr(q[0][j], q[1][j], q[2][j], q[3][j], k / n))); } L.push([...P.at(-1)]); return L; };
const naarLijn = (L, x, z) => { let b = [1e9, 0, 0]; for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i], dx = q[0] - p[0], dz = q[1] - p[1], t = cl(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1)), d = Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t); if (d < b[0]) b = [d, i - 1 + t, Math.sign(dx * (z - p[1]) - dz * (x - p[0]))]; } return b; }; // [afstand, plek in de lijn, kant]
// ───── het Oude Woud: reuzen van honderden jaren in het grote bos in het zuidoosten, met een beekje erdoor ─────
export const WOUD = { x: 4050, z: 2335, r: 128 }, woudD = (x, z) => Math.hypot(x - WOUD.x, z - WOUD.z);
export const WBEEK = vloei([[4240, 2236, 17.62], [4205, 2262, 17.55], [4172, 2282, 17.5], [4150, 2318, 17.42], [4124, 2340, 17.36], [4092, 2350, 17.3], [4062, 2372, 17.22], [4030, 2374, 17.15], [4004, 2360, 17.1], [3978, 2372, 17.03], [3962, 2402, 16.95], [3938, 2424, 16.88], [3904, 2434, 16.8], [3868, 2456, 16.72]], 4);
export const wbeekBij = (x, z) => { if (woudD(x, z) > 230) return null; const [d, i] = naarLijn(WBEEK, x, z); if (d > 40) return null; const a = Math.floor(i), p = WBEEK[a], q = WBEEK[Math.min(WBEEK.length - 1, a + 1)]; return { d, y: mix(p[2], q[2], i - a), i }; };
// het pad: van de Wielweg het woud in, een rondje langs de reuzen, twee keer over de beek
export const WBRUG = { x: 4106, z0: 2337, z1: 2354.5, b: .95, y: 17.98 }, WSTAM = { x: 3990.4, z0: 2356, z1: 2375.5, y0: 17.72, y1: 17.8 };
const PADW = [[3814, 2240], [3838, 2252], [3866, 2268], [3896, 2282], [3930, 2291], [3956, 2296], [3984, 2303], [4014, 2305], [4044, 2310], [4074, 2316], [4096, 2326], [WBRUG.x, WBRUG.z0 - 2]], PADZ = [[WBRUG.x, WBRUG.z1 + 2], [4104, 2368], [4088, 2392], [4060, 2404], [4030, 2402], [4006, 2394], [WSTAM.x + .6, WSTAM.z1 + 1.2]], PADT = [[WSTAM.x, WSTAM.z0 - 1.2], [3984, 2340], [3976, 2322], [3972, 2300.5]];
// onverharde paden, zie pad.js: t 0 is een bospad
export const PADEN9 = [{ t: 0, w: .95, p: PADW }, { t: 0, w: .85, p: PADZ }, { t: 0, w: .85, p: PADT }];
// ───── wegen, dekken, plekken ─────
export const WEGEN5 = [...V.WEGEN5];
const dekZ = (q, z0, z1, a, b) => [q.x - (q.b ?? .42), z0, q.x + (q.b ?? .42), z1, a, b], B = WBRUG, DEK9 = [dekZ(B, B.z0 - 1.6, B.z0, 17.6, B.y), dekZ(B, B.z0, B.z1, B.y, B.y), dekZ(B, B.z1, B.z1 + 1.6, B.y, 17.84), dekZ(WSTAM, WSTAM.z0, WSTAM.z1, WSTAM.y0, WSTAM.y1)]; for (const d of DEK9) d.kaal = 1;
export const DEK5 = [...V.DEK5, ...DEK9];
export const PLEKKEN5 = [...V.PLEKKEN5, { id: 'oudbos', naam: 'Het Oude Woud', x: 3951, z: 2295.4, kijk: -1.72, zones: ['bos'], wild: 1 }];
export const hier6 = (x, z) => x > 3900 && woudD(x, z) < WOUD.r + 12 ? 'oudbos' : V.hier6(x, z);
export function zone(x, z, ruis) { if (x > 3800 && woudD(x, z) < WOUD.r + 34 && z > 2080) return 'bos'; return V.zone(x, z, ruis); }
export function hoogte(x, z, h, ruis) {
  h = V.hoogte(x, z, h, ruis);
  if (x > 3780 && z > 2080 && z < 2640) { const D = woudD(x, z); if (D < 220) { const w = ss(206, 120, D); h = mix(h, 18.05 + (golfje(x / 47, z / 47) - .5) * 1.5 + (golfje(x / 17 + 3, z / 17) - .5) * .55, w); const b = wbeekBij(x, z); if (b) { h = mix(b.y - .44 + 1.24 * ss(2.8, 8.6, b.d), h, ss(8, 25, b.d)); } } }
  return h;
}
export const brugAf = (x, z) => x > 3800 && z > 2100 && woudD(x, z) < 190 ? 0 : V.brugAf(x, z); // hier volgt het pad de grond, anders wordt de beek dichtgesmeerd
export const fijn = (x, z) => V.fijn(x, z) || x > 3780 && z > 2080 && woudD(x, z) < 215;
export const kaal = (x, z) => x > 3800 && woudD(x, z) < WOUD.r + 6 || V.kaal(x, z);
export const leeg = (x, z) => x > 3800 && woudD(x, z) < WOUD.r + 40 || V.leeg(x, z);
export const peil9 = (x, z) => { if (x > 3780 && z > 2200 && z < 2500) { const b = wbeekBij(x, z); return b && b.d < 6.4 ? b.y : null; } return null; }; // stil water met een eigen spiegel, los van het getij
const T = { woud: [.82, .94, .7] }; export function tint(g, x, z) { const v = V.tint(g, x, z); if (v) return v; return g === 'bos' && x > 3800 && woudD(x, z) < WOUD.r + 20 ? T.woud : null; }
// ───── op de wandelkaart ─────
export function opKaart(x, P, u, s) { V.opKaart(x, P, u, s); const pad = (L, w, k, d = []) => { x.setLineDash(d.map(q => q * u)); x.lineWidth = w * u; x.strokeStyle = k; x.beginPath(); L.forEach((q, i) => i ? x.lineTo(...P(q)) : x.moveTo(...P(q))); x.stroke(); x.setLineDash([]); };
  pad(WBEEK, 2.2, '#6d9fb0'); for (const q of PADEN9) { pad(q.p, 4, 'rgba(252,246,226,.75)'); pad(q.p, 1.7, '#a34a34', [5, 3.2]); } }
