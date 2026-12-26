// De pootjes van een specht aan een stam: korte loopbenen die vanuit de buik naar de schors gaan, twee lange tenen omhoog, één opzij en één kleine omlaag, elk met een kromme nagel in de schors.
// Het lijf zelf hangt een stukje van de stam af (af). De plaats van de schors is x = halve lijfdikte + .02, gelijk aan waar het spel de vogel tegen de boom zet. In de stand van de wereld, dus na het kantelen van het lijf
export function klimpoot(G, F, D, hoek, uvV, opt = {}, af = 0) {
  const c = Math.cos(hoek), s = Math.sin(hoek), dr = (x, y) => [x * c - y * s, x * s + y * c], xs = D * .5 + .02, r = opt.r ?? .0062, tl = opt.teen ?? .082, uv = (a, b) => uvV('poot', a, b), uvt = (a, b) => uvV('teen', a, b), uvk = () => uvV('klauw', .5, .5), uvd = (a, b) => uvV('dij', a, .5 + Math.sin(b * Math.PI * 2) * .46);
  G.ruw = 1; const [hx, hy] = dr(F.x, F.y).map((q, i) => i ? q : q + af); // midden van de buik
  for (const k of [1, -1]) {
    const S = k > 0 ? 20 : 21, z = k * F.w * .5, zv = k * F.w * .62, y = hy + .05 + k * .014, kx = xs - .052, ky = y - .042, op = q => [xs + q[0] + q[2] * q[2] * 1.7, q[1], q[2], q[3], q[4] ?? 1];
    G.tube([[hx + D * .16, hy + .035, z, .03], [naar(hx + D * .16, kx, .55), hy + .012, z * 1.02, .021], [kx, ky + .004, naar(z, zv, .6), r * 1.5]], uvd, 8, S); // bevederde dij
    G.tube([[kx - .006, ky + .006, naar(z, zv, .5), r * 1.2], [kx, ky, naar(z, zv, .6), r * 1.3], [naar(kx, xs, .5), naar(ky, y, .5), naar(z, zv, .8), r], [xs - .007, y, zv, r * 1.25]], uv, 7, S); // loopbeen
    (G.J ??= []).push({ heup: [hx, hy + .03, z], hiel: [kx, ky, naar(z, zv, .6)], voet: [xs - .007, y, zv] });
    for (const [h, m] of [[k * .16, 1], [-k * .34, .84], [k * 1.0, .9], [k * 2.75, .52]]) { // hoek op de schors, 0 = recht omhoog, positief = naar buiten
      const C = Math.cos(h), Z = Math.sin(h), l = tl * m, p = (f, x, d, b) => op([x, y + C * l * f, zv + Z * l * f, d, b]);
      G.tube([p(0, -.007, r * 1.05), p(.25, -.011, r * .84), p(.5, -.0085, r * .8), p(.75, -.0095, r * .72), p(1, -.006, r * .55)], uvt, 7, S + 2);
      const n = opt.nagel ?? .024; G.tube([p(.97, -.007, r * .6), op([-.0125, y + C * (l + n * .4), zv + Z * (l + n * .4), r * .5]), op([-.007, y + C * (l + n * .8), zv + Z * (l + n * .8), r * .32]), op([.003, y + C * (l + n), zv + Z * (l + n), .0006])], uvk, 6, S + 2);
    }
  }
}
const naar = (a, b, t) => a + (b - a) * t;
