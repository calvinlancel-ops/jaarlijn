// De bovenkant van een uil is geen effen bruin. Elke veer heeft een donkere schachtstreep, fijne golvende dwarslijntjes en vaak een lichte vlek op de buitenvlag;
// op de schouders vormen die vlekken samen een lichte rij. Hier staat per soort hoe sterk dat is. veerkaart.js en zitpennen.js tekenen het op de losse veren, het vel zelf krijgt het grof.
// b: dwarslijntjes 0…1 · v: kans op een lichte vlek op rug, schouder en vleugel · g: hoe groot die vlek is
export const MARMER = {
  bosuil: { b: .75, v: [.08, .62, .5], g: .62, rug: '2c1c10 .17', buik: null, b2: '7d6347', m: '' },
  ransuil: { b: .78, v: [.1, .5, .36], g: .5, rug: '2a1b10 .19', buik: null, b2: '957b57', m: '' },
  velduil: { b: .3, v: [.3, .55, .5], g: .7, rug: '3a2817 .42', buik: null, b2: 'ad8d5e', m: '' },
  steenuil: { b: .12, v: [.3, .6, .62], g: .85, rug: null, buik: '6e5438 .42', b2: '6f5a43', m: '' },
  oehoe: { b: .85, v: [.06, .26, .3], g: .5, rug: '1e140b .4', buik: null, b2: '8e6d46', m: '' },
  kerkuil: { b: .35, v: [.55, .55, .5], g: .16, rug: '9b9aa0 .5', buik: null, b2: 'd3a662', m: '' },
  ruigpootuil: { b: .05, v: [.24, .75, .6], g: .8, rug: null, buik: '7c5e44 .4', b2: '66503c', m: '' },
  dwerguil: { b: .1, v: [.5, .55, .6], g: .3, rug: null, buik: '5e4834 .22', b2: '665140', m: '' },
  dwergooruil: { b: .95, v: [.1, .6, .36], g: .5, rug: '241a12 .16', buik: null, b2: null, m: '', o: { t: '7d6d5b', tm: 'b 0 1 0 1 32261b 7' } },
  sperweruil: { b: .1, v: [.16, .85, .4], g: .95, rug: null, buik: null, b2: null, m: '' },
};
// de merktekens op het vel: de oude strepen en stippen op de rug gaan eraf, de nieuwe volgen de veren
export function marmeren(V, KIJK) {
  for (const id in MARMER) { const L = KIJK(id), q = MARMER[id]; if (!L) continue; const over = (L.m ?? '').split(';').filter(t => !'sdbcf'.includes(t.trim()[0])); /* de veren zelf staan in uilvel.js */
    const erbij = [], wm = (L.wm ?? '').split(';').filter(t => !/^d /.test(t.trim())), [k, w] = (q.rug ?? '').split(' ');
    V(id, { m: [...over, ...erbij].join(';'), wm: [...wm, q.rug && `c 0 .72 0 1 ${k} ${+w * .8}`].filter(Boolean).join(';'), mg: q, fm: '', fu: '', ...(q.b2 ? { b: q.b2, w: q.b2 } : {}), ...q.o }); }
}
const hsh = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// een veer van de dichte vleugel, per beeldpunt: u langs de veer, q dwars (positief is de buitenvlag). Geen twee veren zijn gelijk: maat, richting en sterkte van de lijntjes verschillen
export function penmarmer(kl, u, q, z, s, M) {
  const h1 = hsh(z, 71), h2 = hsh(z, 37), pen = s === 'S' || s === 'P' || s === 'T', n = hsh(u * 90 | 0, (q + 1) * 11 + z * 40 | 0) - .5, w = Math.sin(u * (30 + 24 * h1) + Math.sin(q * (2 + 4 * h2) + z * 3) * 1.8 + q * (h1 - .5) * 5 + z * 7 + n * 1.5), d = M.b * (pen ? .16 : .2 + .26 * h2) * Math.min(1, Math.max(0, (w + .1) / .8)) - M.b * .06, t = 1 + (h1 - .5) * (pen ? .1 : .26) + n * .07; for (let i = 0; i < 3; i++) kl[i] *= (1 - d) * t;
  if ((s === 'G' || s === 'M') && hsh(z, 19) < M.v[2] * (s === 'G' ? 1.1 : .7)) { const a = (q - .5) / ((.26 + .3 * M.g) * (.6 + .7 * h2)), b = (u - .74 - .14 * h1) / ((.06 + .08 * M.g) * (.7 + .7 * h1)), r = a * a + b * b + n * .7; if (r < 1.1) { const m = Math.min(1, (1.1 - r) * 1.6) * .85; kl[0] += (228 - kl[0]) * m; kl[1] += (214 - kl[1]) * m; kl[2] += (188 - kl[2]) * m; } }
}
// in de shader van de losse veren: vKm.x is de sterkte van de dwarslijntjes, vKm.y de maat van de lichte vlek
export const MARMER_F = `
  if (vKm.x + vKm.y > .004) { float gx = vV.x, g1 = hk(kz * 71.), g2 = hk(kz * 37.), gw = sin(ku * (28. + 22. * g1) + sin(gx * (2. + 4. * g2) + kz * 40.) * 1.8 + gx * (g1 - .5) * 5. + kz * 63.), gt = (.45 + .75 * g2) * smoothstep(-.1, .7, gw + (rf - .5) * .9) * (1. - smoothstep(.3, 1.1, fwidth(ku) * 15.)); kv *= 1. - vKm.x * (gt * .62 - .14);
    if (vKm.y > .004) { vec2 gq = vec2((gx + .5) / ((.26 + .3 * vKm.y) * (.6 + .7 * g2)), (ku - .72 - .14 * g1) / ((.06 + .1 * vKm.y) * (.7 + .7 * g1))); kv = mix(kv, vec3(.79, .71, .56), .9 * (1. - smoothstep(.5, 1.05, dot(gq, gq) + (rf - .5) * .3))); } }
`;
