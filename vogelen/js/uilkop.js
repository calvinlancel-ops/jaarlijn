// De kop van een uil: één ronde vorm waarvan de voorkant is ingedrukt tot twee ondiepe schotels, met een ribbel ertussen en een krans die eromheen iets uitstaat.
// Alles in maten van de halve kop (hr), met x naar voren, y omhoog en z naar opzij. Hoogte v loopt van het gezicht (0) naar het achterhoofd (1), station s van de kruin (0) naar de keel (3)
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), zw = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// Per soort: ez, ey plek van het oog · b, o hoogte van de schotel boven en onder het oog · i, u breedte naar het midden en naar buiten · diep: hoe hol · plat: kruin · ruim: krans
const MAAT = { bosuil: {}, ransuil: { b: .66, plat: .1, diep: .12 }, velduil: { b: .62, o: .68, diep: .1 }, kerkuil: { hart: .36, b: .74, o: .94, i: .56, u: .6, diep: .13, ruim: .05, ey: .08 }, steenuil: { b: .48, o: .56, plat: .32, u: .56, ruim: 0, diep: .06 }, oehoe: { b: .54, o: .62, ruim: .015, diep: .07 }, sperweruil: { b: .52, o: .6, diep: .06, ruim: .02 }, sneeuwuil: { b: .5, o: .6, ruim: 0, diep: .05 }, dwerguil: { b: .5, o: .56, ruim: 0, diep: .05 }, ruigpootuil: { b: .74, o: .7 }, dwergooruil: { b: .5, o: .58, u: .56, plat: .26, ruim: .01, diep: .05 } };
export const uilmaat = (L, hb) => ({ ez: .42, ey: .06, b: .68, o: .72, i: .5, u: hb * .98 - .46, diep: .09, plat: .05, ruim: .035, hb, ...MAAT[L?.id] });
// hoe ver een punt van het hart van de schotel ligt: 1 is de krans
export const schotel = (M, y, z) => Math.hypot((z - M.ez * .98) / ((z > M.ez ? M.u : M.i) * (M.hart ? 1 - M.hart * cl(M.ey - .1 - y) : 1)), (y - M.ey + .03) / (y > M.ey ? M.b : M.o));
export function kopvlak(P, s, v, side, f = 1) {
  const M = P.uk, h = v * Math.PI, t = zw(0, 1, v), eind = M.vl ? 2.42 + (.8 - 2.42) * t : 2.4 + (1.92 - 2.4) * t, th = eind * (s < 2 ? s : 3.3 - Math.log(1 + Math.exp((3.3 - s) * 5)) / 5) / 3, /* zacht begrensd, anders loopt er een vouw dwars over de nek */ sn = Math.sin(th), n = 2.2;
  const sr = M.vl || th < 1.5 ? sn : sn + (1 - sn) * .92 * zw(1.5, 2, th) * zw(.24, .5, v); /* achter en opzij knijpt de kop niet in: hij gaat even breed over in de nek */ let x = Math.cos(h) * sr, y = Math.cos(th), z = Math.sin(h) * sr; const l = (Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n) ** (1 / n) || 1; x /= l; y /= l; z /= l;
  y *= y > 0 ? .98 - M.plat * (1 - z * z) * .6 : .96; x *= x > 0 ? .9 : .98; z *= M.hb * .98; if (M.vl && x < 0) x *= .9;
  if (v < .62) { const q = schotel(M, y, z), w = (1 - zw(.86, 1.3, q)) * (1 - zw(.5, .62, v)); if (w > 0) { const dy = y - M.ey, ho = .93 + (M.vl ? .05 : 0) - .1 * z - (M.vl ? .4 : .33) * z * z - (M.vl ? .5 : .24) * Math.max(0, dy) ** 2 - (M.vl ? .2 : .1) * Math.max(0, -dy) ** 2 - M.diep * (1 - Math.min(1, q) ** 2) * zw(.02, .3, z) + .05 * Math.exp(-((z / .15) ** 2)) * zw(-.75, -.2, dy) * (1 - zw(.2, .6, dy)); x += (ho - x) * w; }
    const kr = Math.exp(-(((q - 1.04) / .13) ** 2)) * M.ruim * (1 - zw(.42, .56, v)); x += kr * .5; z += kr * zw(.1, .6, z); y += kr * (y > M.ey ? .6 : -.6) * (1 - zw(.7, 1.1, z)); }
  return [M.x + x * M.hr * f, M.y + y * M.hr * f, z * M.hr * f * side];
}
// De boze blik. Boven het oog hangt een richel van veertjes die van de zijkant van de kop schuin omlaag loopt naar de snavel en daar het oog aan de binnenkant afsnijdt.
// h: hoogte van de rand midden boven het oog, in oogstralen · sl: hoe schuin · D: hoe ver de richel uitsteekt · dik: hoe hoog hij is. Bosuil en kerkuil hebben hem niet: die kijken zacht
export const BOOS = { steenuil: { h: .4, sl: .5, D: .185, dik: .24 }, sperweruil: { h: .4, sl: .52, D: .18, dik: .23 }, oehoe: { h: .44, sl: .5, D: .175, dik: .22 }, ransuil: { h: .52, sl: .44, D: .13, dik: .23 }, dwerguil: { h: .5, sl: .42, D: .165, dik: .22 }, ruigpootuil: { h: .52, sl: .36, D: .14, dik: .2 }, sneeuwuil: { h: .4, sl: .3, D: .1, dik: .18 }, velduil: { h: .62, sl: .3, D: .08, dik: .14 }, dwergooruil: { h: .6, sl: .34, D: .09, dik: .15 } };
export const brauwlijn = (B, M, z, ro) => { const d = z - M.ez; return ro * B.h + B.sl * (d < .12 ? d : .12 + (d - .12) * .45); };
export function brauwdak(G, B, M, hr, op, vel, donker, ro) {
  for (const side of [1, -1]) G.grid(14, 6, (t, a) => {
    const z = .1 + (M.ez + ro * 1.95 - .1) * t, y0 = brauwlijn(B, M, z, ro), bij = zw(1.25, .75, Math.abs(z - M.ez) / ro), e = zw(0, .3, t) * zw(1.02, .45, t), k = [[B.dik * 1.25, .0], [B.dik * .85, .42], [B.dik * .5, .82], [B.dik * .16, 1], [0, 1], [.015, .72], [.05, .1]][Math.round(a * 6)], raf = a > .4 && a < .8 ? .012 * Math.sin(t * 61 + side) : 0;
    const in9 = k[1] < .2, q = op(y0 + k[0] * (.45 + .55 * e) + raf, z, side, in9 ? .975 : 1), u = op(y0 + Math.max(.03, k[0]), z, side, 1), D = in9 ? 0 : (B.D * k[1] * e + .004) * hr; return [q[0] + D * .95, q[1] - D * .1, q[2] + D * .3 * side, ...(a > .75 && bij > .5 ? donker() : vel(u[3], u[4])), -1]; }, side < 0);
}
// Waar het oog op het vel ligt: zoek station en hoogte bij de gevraagde plek
export const uiloog = P => P.uk.oog ??= plekop(P, P.uk.ey, P.uk.ez);
export function plekop(P, Y, Z) { // station en hoogte van een plek op het gezicht
  const M = P.uk; let s = 1.9 - (Y - M.ey) * 1.2, v = cl(Z * .34, .003, .4); for (let i = 0; i < 24; i++) { const a = kopvlak(P, s, v, 1), b = kopvlak(P, s + .01, v, 1), c = kopvlak(P, s, v + .002, 1), ry = (Y - (a[1] - M.y) / M.hr), rz = Z - a[2] / M.hr, ys = (b[1] - a[1]) / M.hr / .01, zs = (b[2] - a[2]) / M.hr / .01, yv = (c[1] - a[1]) / M.hr / .002, zv = (c[2] - a[2]) / M.hr / .002, d = ys * zv - yv * zs || 1e-6; s = cl(s + cl((ry * zv - yv * rz) / d, -.3, .3), .5, 3); v = cl(v + cl((ys * rz - zs * ry) / d, -.05, .05), 0, .45); }
  return [s, v];
}
