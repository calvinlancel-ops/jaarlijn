// De bovenkant van een uil is geen effen bruin. Elke veer heeft een donkere schachtstreep, fijne golvende dwarslijntjes en vaak een lichte vlek op de buitenvlag;
// op de schouders vormen die vlekken samen een lichte rij. Hier staat per soort hoe sterk dat is. veerkaart.js en zitpennen.js tekenen het op de losse veren, het vel zelf krijgt het grof.
// b: dwarslijntjes 0…1 · v: kans op een lichte vlek op rug, schouder en vleugel · g: hoe groot die vlek is
export const MARMER = {
  bosuil: { b: .75, v: [.08, .62, .5], g: .62, rug: '2c1c10 .17', buik: null, b2: '7d6347', m: 's 3 7.8 0 .54 48301c 17;s 3.4 7.6 0 .5 48301c 26;s 0 3.3 .6 1 2c1c10 15;d 3 7.6 .62 1 cdb894 26' },
  ransuil: { b: .78, v: [.1, .5, .36], g: .5, rug: '2a1b10 .19', buik: null, b2: '957b57', m: 's 2.9 7.8 0 .55 2c1c10 15;s 3.4 7.6 0 .5 2c1c10 27;s 0 3.3 .6 1 33221a 22;d 0 3.4 .6 1 d8bf92 40;d 3 7.6 .62 1 d8c49c 26' },
  velduil: { b: .3, v: [.3, .55, .5], g: .7, rug: '3a2817 .42', buik: null, b2: 'ad8d5e', m: 's 2.9 5.2 0 .55 4a3420 17;s 3 5 0 .5 4a3420 25;s 4.8 7.6 0 .5 4a3420 13;s 0 3.3 .6 1 4a3420 24;d 3 7.6 .62 1 eddcb6 40' },
  steenuil: { b: .12, v: [.3, .6, .62], g: .85, rug: null, buik: '6e5438 .42', b2: '6f5a43', m: 's 0 2.8 .6 1 e6dcc8 14;d 2.6 8 .56 1 f0e8d4 52' },
  oehoe: { b: .85, v: [.06, .26, .3], g: .5, rug: '1e140b .4', buik: null, b2: '8e6d46', m: 's 2.9 5.4 0 .56 1c120a 15;s 3 5.2 0 .54 1c120a 22;s 3.2 5 0 .5 1c120a 31;s 5 7.8 0 .5 4a321c 24;s 0 3.3 .6 1 1e140b 22;d 3 7.6 .62 1 d2ac74 34' },
  kerkuil: { b: .35, v: [.55, .55, .5], g: .16, rug: '9b9aa0 .5', buik: null, b2: 'd3a662', m: 'd 0 3.2 .6 1 a09ea2 70;d 2.6 8 .56 1 8f8e96 90;d 2.6 8 .56 1 fbf8f0 40' },
  ruigpootuil: { b: .05, v: [.24, .75, .6], g: .8, rug: null, buik: '7c5e44 .4', b2: '66503c', m: 'd 0 3 .6 1 efe8da 46;d 2.8 8 .56 1 fbf6ec 44' },
  dwerguil: { b: .1, v: [.5, .55, .6], g: .3, rug: null, buik: '5e4834 .22', b2: '665140', m: 'd 0 3 .6 1 e6dcc6 70;d 2.6 8 .56 1 f0e8d6 60' },
  dwergooruil: { b: .95, v: [.1, .6, .36], g: .5, rug: '241a12 .16', buik: null, b2: null, m: 's 2.9 7.8 0 .55 2a1e14 17;s 0 3.3 .6 1 2a1e14 20;d 3 7.6 .62 1 dccfb4 26', o: { t: '7d6d5b', tm: 'b 0 1 0 1 32261b 7' } },
  sperweruil: { b: .1, v: [.16, .85, .4], g: .95, rug: null, buik: null, b2: null, m: '' },
};
// de merktekens op het vel: de oude strepen en stippen op de rug gaan eraf, de nieuwe volgen de veren
export function marmeren(V, KIJK) {
  for (const id in MARMER) { const L = KIJK(id), q = MARMER[id]; if (!L) continue; const over = (L.m ?? '').split(';').filter(t => { const n = t.trim().split(/\s+/); return !((n[0] === 's' || n[0] === 'd') && +n[3] >= .45 && id !== 'sperweruil') && !((q.buik || /s [23]\S* \S+ 0 /.test(q.m)) && n[0] === 's' && +n[4] <= .6 && +n[1] >= 2.9); });
    const erbij = [q.m, q.rug && `c 3.3 8 .56 1 ${q.rug}`, q.buik && `c 3.3 7.3 0 .54 ${q.buik}`].filter(Boolean), wm = (L.wm ?? '').split(';').filter(t => !/^d /.test(t.trim())), [k, w] = (q.rug ?? '').split(' ');
    V(id, { m: [...over, ...erbij].join(';'), wm: [...wm, q.rug && `c 0 .72 0 1 ${k} ${+w * .8}`].filter(Boolean).join(';'), mg: q, ...(q.b2 ? { b: q.b2, w: q.b2 } : {}), ...q.o }); }
}
const hsh = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// een veer van de dichte vleugel, per beeldpunt: u langs de veer, q dwars (positief is de buitenvlag)
export function penmarmer(kl, u, q, z, s, M) {
  const w = Math.sin(u * 44 + Math.sin(q * 3.4 + z * 3) * 1.3 + z * 7), d = M.b * .42 * Math.min(1, Math.max(0, (w + .1) / .8)) - M.b * .1; for (let i = 0; i < 3; i++) kl[i] *= 1 - d;
  if ((s === 'G' || s === 'M') && hsh(z, 19) < M.v[2] * 1.2) { const a = (q - .42) / (.3 + .3 * M.g), b = (u - .86) / (.06 + .09 * M.g), r = a * a + b * b; if (r < 1) { const m = Math.min(1, (1 - r) * 3) * .9; kl[0] += (236 - kl[0]) * m; kl[1] += (224 - kl[1]) * m; kl[2] += (200 - kl[2]) * m; } }
}
// in de shader van de losse veren: vKm.x is de sterkte van de dwarslijntjes, vKm.y de maat van de lichte vlek
export const MARMER_F = `
  if (vKm.x + vKm.y > .004) { float gx = vV.x, gw = sin(ku * 44. + sin(gx * 3.4 + kz * 40.) * 1.3 + kz * 63.), gt = smoothstep(-.1, .7, gw + (rf - .5) * .4) * (1. - smoothstep(.3, 1.1, fwidth(ku) * 15.)); kv *= 1. - vKm.x * (gt * .62 - .14);
    if (vKm.y > .004) { vec2 gq = vec2((gx + .4) / (.3 + .3 * vKm.y), (ku - .8) / (.07 + .1 * vKm.y)); kv = mix(kv, vec3(.79, .71, .56), .9 * (1. - smoothstep(.5, 1.05, dot(gq, gq) + (rf - .5) * .3))); } }
`;
