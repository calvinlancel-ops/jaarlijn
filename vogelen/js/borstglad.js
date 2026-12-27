// Borst, buik, hals en flank zijn glad. Op een foto vloeien de kleine lijfveertjes daar in elkaar over; alleen de grote schouderveren, dekveren en tertials hebben een rand die je ziet.
// Eerst had elk borstveertje een donkere wortel, een lichte punt en een eigen tint: dan staat er een vis met schubben in de wei. Heel dichtbij blijft er een zweem van de losse veertjes over.
const zw = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// Een flauwe lichte zoom (f tot .6) zonder donker hart eromheen is op de onderkant geen schubbentekening. Echt geschubde vogels hebben er een c bij (ganzenflank) of een sterkere f (patrijs, jonge meeuw)
export const flauw = z => z.s === 'f' && z.w <= .6;
export const zoom = (f, c, v) => { if (!f || c || !flauw(f)) return f; const k = zw(.54, .72, v); return k < .04 ? null : k > .98 ? f : { ...f, w: f.w * k }; };
// tot hier (in v, 0 = buik en 1 = rug) tekent het vel de flauwe zoom niet
export const VANAF = .62;
// hoe zacht de veren van hals, borst en buik in elkaar overlopen (1 = als fluweel, 0 = elke veer afgetekend). Veren met een eigen tekening houden hun rand
export const ZACHT_KAART = `float zv_ = (vMapUv.y - .375) / .625, zb_ = lijf ? (1. - smoothstep(.58, .76, zv_)) * smoothstep(.16, .27, vMapUv.x) * mix(.8, .95, smoothstep(.004, .016, fwidth(ku))) : 0.; if (lijf) zb_ = max(zb_, .8 * (1. - uSlijt2.z)); zb_ *= 1. - smoothstep(.12, .5, max(vKp.x, vKp.y));`;
// De kleur van de onderkant loopt door tot onder de vleugel. Eerst lag de grens overal even hoog: achter de borst stond er dan een donkere strook rugkleur tussen de buik en de vleugel, met de lichte flankveren er als een gescheurde rand bovenop
export function flanklijn(x, W, H, ar, vb, b, vlak) {
  if (ar.uil || ar.water || ar.geenvleugel) return; const X0 = W * .54 | 0, X1 = W * .94 | 0, w = X1 - X0, im = x.getImageData(X0, 0, w, H), d = im.data, o = new Uint8ClampedArray(d), rij = v => Math.max(0, Math.min(H - 1, Math.round(5 + (1 - v) * (H - 10)))), v0 = vb - .07, y0 = rij(v0), B = [16, 8, 0].map(q => parseInt(b, 16) >> q & 255);
  const kl = (px, y) => { let r = 0, g = 0, l = 0, n = 0; for (let i = -4; i < 5; i++) for (let j = -2; j < 3; j++) { const q = (Math.max(0, Math.min(H - 1, y + j)) * w + Math.max(0, Math.min(w - 1, px + i))) * 4; r += o[q]; g += o[q + 1]; l += o[q + 2]; n++; } return [r / n, g / n, l / n]; }, af = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]);
  for (let px = 0; px < w; px++) { const s = (px + X0) / W * 8, [m, h] = vlak(ar, Math.min(1, Math.max(.02, (s - 4.7) / 3))), vrij = zw(4.7, 5.35, s), zacht = .05 + .07 * (1 - vrij), top = v0 + (Math.max(v0, Math.min(.47 + .36 * vrij, m - h + .06)) - v0) * /* voor de boeg blijft hij laag en loopt hij zacht uit: hoger stond er een effen lichte vlek tegen de hals */ zw(4.2, 4.6, s) * (1 - zw(6.6, 7.45, s)); if (top < v0 + .02) continue;
    const rug = kl(px, rij(Math.max(vb + .07, m - h - .01))), onder = kl(px, y0), k = zw(30, 70, af(rug, onder)) * (1 - zw(60, 130, af(rug, B))); if (k < .02) continue; /* alleen waar er echt een strook rugkleur ligt */
    for (let y = rij(top + zacht); y < y0; y++) { const v = 1 - (y - 5) / (H - 10), a = k * zw(top + zacht, top - .01, v), q = (y * w + px) * 4, z = (Math.min(H - 1, 2 * y0 - y) * w + px) * 4; if (a > 0) for (let i = 0; i < 3; i++) d[q + i] = o[q + i] + (o[z + i] - o[q + i]) * a; } } /* gespiegeld: strepen en stippen op de flank lopen door */
  x.putImageData(im, X0, 0);
}
