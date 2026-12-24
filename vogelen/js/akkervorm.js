// De vorm van je eigen natuurgebied: een vlakke akker tussen twee houtwallen, met de resten van een oude kreek die weer volloopt als het water omhoog gaat
export const VELD = { x0: -525, x1: -285, z0: 1062, z1: 1194, poort: [-404, 1060] }, PEIL = [-9, .36, .62, .78];
export const E = { peil: -9, groen: 0, riet: 0 }; // waterpeil, begroeid of nog kale grond, en of er riet mag groeien
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const h2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }, ruis = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return mix(mix(h2(i, j), h2(i + 1, j), u), mix(h2(i, j + 1), h2(i + 1, j + 1), u), v); };
export const veldRuis = ruis;
export const binnenVeld = (x, z, m = 0) => x > VELD.x0 - m && x < VELD.x1 + m && z > VELD.z0 - m && z < VELD.z1 + m;
const PLAS = [[-468, 1112, 36, 23], [-392, 1150, 48, 24], [-322, 1108, 27, 21], [-432, 1168, 25, 12]], KREEK = [[-510, 1178], [-478, 1140], [-450, 1108], [-418, 1128], [-385, 1152], [-352, 1132], [-322, 1108], [-300, 1082]]; export const EILAND = [[-396, 1152, 9], [-466, 1110, 7]];
const kreekAf = (x, z) => { let m = 1e9; for (let i = 1; i < KREEK.length; i++) { const [a, b] = KREEK[i - 1], [c, d] = KREEK[i], dx = c - a, dz = d - b, u = cl(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)); m = Math.min(m, Math.hypot(x - a - dx * u, z - b - dz * u)); } return m; };
export function veldHoogte(x, z, h) {
  if (!binnenVeld(x, z, 6)) return h; const r = Math.min(x - VELD.x0, VELD.x1 - x, z - VELD.z0, VELD.z1 - z); let y = .76 + (ruis(x / 21, z / 21) - .5) * .2; for (const [a, b, p, q] of PLAS) { const e = Math.hypot((x - a) / p, (z - b) / q) * (.86 + .3 * ruis(x / 17 + 5, z / 17)); y = mix(y, .1, ss(1.12, .45, e)); } y = mix(y, .2, ss(13, 4, kreekAf(x, z)) * .95); for (const [a, b, q] of EILAND) y = mix(y, .86, ss(q + 4, q - 3, Math.hypot(x - a, z - b)));
  y = mix(y, .74, ss(20, 11, r)); return mix(h, Math.max(y, 1.12 * ss(1.5, 5, r) * ss(13, 8, r)), ss(-3, 3, r)); // een lage kade houdt het water binnen
}
export const veldPeil = (x, z) => E.peil > 0 && binnenVeld(x, z, -5) ? E.peil : null;
export const veldRiet = (x, z, h) => E.riet && binnenVeld(x, z, -9) && h > E.peil - .34 && h < Math.min(E.peil + .1, .72) && ruis(x / 24 + 3, z / 24) > .74 - E.riet * .06 - .3 * ss(1158, 1176, z) - .25 * ss(-486, -500, x) && Math.hypot((x + 392) / 34, (z - 1138) / 20) > 1 && EILAND.every(([a, b, r]) => Math.hypot(x - a, z - b) > r + 4); // aan de overkant dicht, voor het kijkscherm open
export const veldZone = (x, z) => binnenVeld(x, z) ? E.groen ? 'weiland' : 'akker' : null;
export const kaalVeld = (x, z) => binnenVeld(x, z, 1); // hier staat nooit een gewas: de akker is uitgeput
