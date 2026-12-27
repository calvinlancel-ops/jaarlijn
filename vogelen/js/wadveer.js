// Steltlopers, reigers en ooievaars: hoe hun veren echt liggen en getekend zijn.
// 1. De dichte vleugel van een steltloper: grote schouderveren over de bovenhelft, korte ronde dekveren eronder, en lange, brede tertials die de armpennen helemaal
//    en de handpennen bijna helemaal bedekken. Hoe ver de vleugelpunt onder de langste tertial uit steekt is per soort anders, en een kenmerk in de gids.
// 2. Veertekening per veer, met het teken k in het tekentaaltje: k s0 s1 v0 v1 donker/licht soort [maat]
//    kerf: donkere veer met lichte happen uit de zijkanten · hart: donker hart met een zoom in de grondkleur en een lichte punt · anker: schachtstreep en een donker boogje voor de lichte rand
//    lijn: alleen een fijne schachtstreep en een smalle lichte rand · band: dwarsbanden · punt: twee lichte stippen bij de punt · streep: donker met een brede lichte onderrand, zoals bij snippen · top: effen veer met alleen een smal licht boogje aan de punt
// 3. Sierveren: lange, losse veren op borst, schouder en rug.
// 4. De witte stuit en de witte wig op de rug, die pas opvalt als de vogel wegvliegt: W s0 s1 halve-breedte kleur [spits 0/1] [kleur van een donkere middenlijn]
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), zw = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const hsh = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const kl6 = c => { c = String(c); c = c.length === 3 ? c.replace(/./g, '$&$&') : c; return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };

// ───── de dichte vleugel ─────
// t1, t2: tot waar de middelste en de grote dekveren komen · nt: aantal tertials · tp: hoe ver de langste tertial langs de handpennen komt (1 = tot de punt) · sm: maat van de schouderveren · hs: hoe slank de vleugelpunt is
const LIG = {
  stelt: { tp: .72, nt: 5, sm: 1.36 }, ruiter: { tp: .78, nt: 5, sm: 1.36 }, wulp: { tp: .8, nt: 5, sm: 1.3 }, strand: { tp: .6, nt: 4, sm: 1.4 }, plevier: { tp: .56, nt: 4, sm: 1.3 }, kievit: { tp: .4, nt: 5, sm: 1.4, hs: 1 }, snip: { tp: .92, nt: 4, sm: 1.75 }, kluut: { tp: .7, nt: 4, sm: 1.3 }, griel: { tp: .74, nt: 4, sm: 1.3 }, vorkst: { tp: .3, nt: 4, sm: 1.25 },
  reiger: { tp: .9, nt: 6, sm: 1.5, t1: .3, t2: .46 }, kwak: { tp: .9, nt: 5, sm: 1.6 }, roerdomp: { tp: .85, nt: 5, sm: 1.6 }, ooievaar: { tp: .84, nt: 6, sm: 1.6, t1: .28, t2: .43 }, kraan: { tp: .9, nt: 6, sm: 1.5 }, ibis: { tp: .86, nt: 6, sm: 1.5 }, trap: { tp: .8, nt: 5, sm: 1.6 },
};
export const ligging = (ar, L) => { const q = LIG[ar.arch]; return q || L.lig ? { t1: .31, t2: .455, ng: 9, hs: .8, ...q, ...L.lig } : null; };
// De tertials liggen eerst op het schild en lopen daarna door over de handpennen. S en H geven een punt op schild en hand; a telt voorbij de 1 gewoon door
export function verleng(S, H0, wv, D) { const H = (a, b, h) => H0(cl(a), b, h);
  const naar = S(.8, .6), mid = b => .56 + (b - .56) * 1.15; let h0 = 0, e = 9; for (let i = 0; i <= 40; i++) { const q = H(i / 40, .6), d = Math.hypot(q[0] - naar[0], q[1] - naar[1]); if (d < e) { e = d; h0 = i / 40; } } h0 = Math.min(h0, .6);
  const len = (F, a, b, n = 6) => { let l = 0, A = F(a, .6); for (let i = 1; i <= n; i++) { const B = F(a + (b - a) * i / n, .6); l += Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); A = B; } return l; }, eenheid = len(S, .5, .8) / .3, eind = .8 + len(H, h0, 1) / eenheid;
  const T = (a, b, h = 0) => { if (a <= .72) return S(a, b, h); const t = (a - .8) / (eind - .8), A = S(Math.min(a, .985), b, h), B = H(cl(h0 + (1 - h0) * t), cl(mid(b), .02, 1), h ? .008 + h * .09 : 0), w = Math.max(zw(.72, .98, a), zw(-.003, .003, Math.abs(B[2]) - Math.abs(A[2])) * zw(.68, .76, a) * (1 - zw(.008, .03, Math.hypot(A[0] - B[0], A[1] - B[1])))); /* wat het verst naar buiten ligt telt */ return A.map((q, i) => i < 3 || i > 2 && D ? q + (B[i] - q) * w : q); };
  T.eind = eind; T.punt = .8 + (cl(wv.tp, h0, 1) - h0) / (1 - h0) * (eind - .8); return T;
}
// de tertials zelf: de onderste is de langste, de bovenste ligt bovenop
export const tertials = (T, wv) => Array.from({ length: wv.nt }, (_, i) => { const f = i / (wv.nt - 1), a1 = T.punt - (T.punt - .74) * f ** 1.15; return { a0: wv.t2 - .15, a1, b0: .42 + .42 * f, b1: .5 + .3 * f, br: .15 - .02 * f, f }; });

// ───── veertekening ─────
const SOORT = { top: 0, kerf: 1, hart: 2, anker: 3, lijn: 4, band: 5, punt: 6, streep: 7, stip: 6 }; // stip: één rond vlekje midden voor de punt, zoals bij de ijsvogel: een punt met een heel kleine maat
export function leesk(t) { // t: het teken in stukjes
  const [d, l] = t[5].split('/'); return { s: 'k', a: +t[1], b: +t[2], c: +t[3], d: +t[4], donker: kl6(d), licht: kl6(l ?? d), nr: SOORT[t[6]] ?? 2, maat: t[6] === 'stip' ? .05 : t[7] === undefined ? .5 : +t[7] };
}
export const leeswig = t => ({ s: 'w', a: +t[1], b: +t[2], h: +t[3], sp: t[5] === undefined ? 1 : +t[5], mid: t[6] });
export const inwig = (z, u, v) => { if (u < z.a || u > z.b) return false; const t = (u - z.a) / (z.b - z.a), d = 1 - v; return d < z.h * (z.sp ? Math.min(1, t * 1.6) ** .8 : Math.min(1, .5 + t * 5)) && !(z.mid && d < z.h * .3); };
export function tekenwig(ctx, t, x, y) { const z = leeswig(t), N = 24; for (const [h, c] of z.mid ? [[1, t[4]], [.32, z.mid]] : [[1, t[4]]]) { ctx.fillStyle = '#' + (c.length === 3 ? c.replace(/./g, '$&$&') : c); ctx.beginPath(); ctx.moveTo(x(z.a), y(1)); for (let i = 0; i <= N; i++) { const f = i / N; ctx.lineTo(x(z.a + (z.b - z.a) * f), y(1 - z.h * h * (z.sp ? Math.min(1, f * 1.6) ** .8 : Math.min(1, .5 + f * 5)) + .012 * Math.sin(i * 2.3))); } ctx.lineTo(x(z.b), y(1)); ctx.fill(); } }
export const wigdicht = m => { const q = (m ?? '').split(';').map(t => t.trim().split(/\s+/)).find(t => t[0] === 'W'); if (!q) return null; const z = leeswig(q); return (s, v) => (s > z.a - .2 && 1 - v < z.h + .05 ? Math.min(s, z.a - .2) : s) / 8; }; // met de vleugels dicht ligt er rug over de witte stuit
export const code = K => K.nr * 32 + Math.round(cl(K.maat) * 31); // één getal voor de shader
// Per punt van een veer: u langs (0 wortel, 1 punt), r van de schacht (0) naar de rand (1), kant 0 of 1, z toeval van de veer, ru een beetje rafel (-.5 … .5). Geeft [donker, licht]
export function tekening(K, u, r, kant, z, ru) {
  const m = K.maat, n = K.nr, rr = Math.max(r, zw(.55, 1, u)); let d = 0, l = 0;
  if (n === 0) { d = .3 * (1 - zw(.03, .09, r)); l = (.3 + .6 * m) * zw(.9, .97, rr + ru * .05) * zw(.6, .84, u); }
  else if (n === 1) { const g = Math.sin((u * 5.2 - r * .5 + (kant ? .16 : 0) + z * .8) * 6.283), hap = zw(-.1 - m * .4, .35 - m * .4, g + ru * .5) * zw(.62 - m * .4, .82 - m * .34, r + ru * .1); d = .9; l = Math.max(hap * zw(.12, .3, u), .75 * zw(.95 - m * .05, .99, u - r * r * .03), .45 * zw(.93, .99, r)); }
  else if (n === 2) { const b = .52 + m * .4 + (z - .5) * .12; d = .93 * (1 - zw(b - .1, b + .05, r + Math.max(0, u - .74) * 1.5 + ru * .16)); l = .85 * zw(.86, .95, rr + ru * .06) * (u > .8 ? 1 : .55); }
  else if (n === 3) { const e = u + r * r * .13 - .03; d = Math.max(.85 * (1 - zw(.05, .12, r)) * zw(.2, .4, u), (.5 + .45 * m) * zw(.68, .74, e + ru * .03) * (1 - zw(.82, .87, e + ru * .03)) * (1 - .3 * r)); l = .92 * zw(.86, .92, rr + ru * .05); }
  else if (n === 4) { d = Math.max(.8 * (1 - zw(.045, .1 + m * .08, r)), m * .3 * (1 - zw(.2, .6, r))); l = (.35 + .6 * m) * zw(.88, .95, rr + ru * .06); }
  else if (n === 5) { const g = Math.sin((u * (3.4 + m * 2.6) + Math.abs(r - .4) * .3 + z * .5) * 6.283); d = .85 * zw(-.05, .3, g + ru * .4); l = .7 * zw(.35, .7, -g + ru * .3) * zw(.45, .75, r); }
  else if (n === 7) { const g = Math.sin((u * 4.6 + r * .4 + z) * 6.283); d = .95 - .7 * m * zw(.35, .75, g + ru * .3) * zw(.12, .3, r); l = .95 * Math.max((1 - kant) * zw(.36, .52, r + ru * .1) * zw(.04, .2, u), .7 * zw(.9, .96, rr)); }
  else if (m < .1) { d = .4 * zw(.5, 1, r); l = .95 * (1 - zw(.5, 1.1, (r / .38) ** 2 + ((u - .8) / .12) ** 2 + ru * .3)); }
  else { d = .5 * (1 - zw(.1, .2, r)) + .3 * zw(.5, .8, u) * (1 - zw(.5, .8, r)); const b = (u - .82) / (.036 + m * .12), a = (r - .62) / ((.13 + m * .32) * (.28 + .72 * zw(-1.1, .35, b))); /* een druppel: smal naar de wortel, breed naar de punt */ l = .92 * (1 - zw(.6, 1.1, a * a + b * b + ru * .3)); }
  return [cl(d), cl(l)];
}
export function kleurk(kl, K, u, r, kant, z, ru, f = 1) { const [d, l] = tekening(K, u, r, kant, z, ru); for (let i = 0; i < 3; i++) { kl[i] += (K.donker[i] - kl[i]) * d * f; kl[i] += (K.licht[i] - kl[i]) * l * f; } }
// hetzelfde in de shader van de losse veren: vKm.x is dan nul en vKm.y draagt de code; vKc is het donker, vKr het licht
export const KERF_F = `
  if (vKm.x < .004 && vKm.y > .004) { float kq = floor(vKm.y * 255. + .5), kn = floor(kq / 32.), m = (kq - kn * 32.) / 31., r = clamp(ka / max(vorm, .05), 0., 1.), u = ku, ru = rf - .5, z = fract(kz * 17.31), er = max(r, smoothstep(.55, 1., u)), d = 0., l = 0., fw = min(1., fwidth(u) * 6.);
    if (kn < .5) { d = .3 * (1. - smoothstep(.03, .09, r)); l = (.3 + .6 * m) * smoothstep(.9, .97, er + ru * .05) * smoothstep(.6, .84, u); }
    else if (kn < 1.5) { float g = sin((u * 5.2 - r * .5 + kant * .16 + z * .8) * 6.283) * (1. - fw * .8), hap = smoothstep(-.1 - m * .4, .35 - m * .4, g + ru * .5) * smoothstep(.62 - m * .4, .82 - m * .34, r + ru * .1); d = .9; l = max(hap * smoothstep(.12, .3, u), max(.75 * smoothstep(.95 - m * .05, .99, u - r * r * .03), .45 * smoothstep(.93, .99, r))); }
    else if (kn < 2.5) { float b = .52 + m * .4 + (z - .5) * .12; d = .93 * (1. - smoothstep(b - .1, b + .05, r + max(0., u - .74) * 1.5 + ru * .16)); l = .85 * smoothstep(.86, .95, er + ru * .06) * (u > .8 ? 1. : .55); }
    else if (kn < 3.5) { float e = u + r * r * .13 - .03; d = max(.85 * (1. - smoothstep(.05, .12, r)) * smoothstep(.2, .4, u), (.5 + .45 * m) * smoothstep(.68, .74, e + ru * .03) * (1. - smoothstep(.82, .87, e + ru * .03)) * (1. - .3 * r)); l = .92 * smoothstep(.86, .92, er + ru * .05); }
    else if (kn < 4.5) { d = max(.8 * (1. - smoothstep(.045, .1 + m * .08, r)), m * .3 * (1. - smoothstep(.2, .6, r))); l = (.35 + .6 * m) * smoothstep(.88, .95, er + ru * .06); }
    else if (kn < 5.5) { float g = sin((u * (3.4 + m * 2.6) + abs(r - .4) * .3 + z * .5) * 6.283); d = .85 * smoothstep(-.05, .3, g + ru * .4); l = .7 * smoothstep(.35, .7, -g + ru * .3) * smoothstep(.45, .75, r); }
    else if (kn > 6.5) { float g = sin((u * 4.6 + r * .4 + z) * 6.283); d = .95 - .7 * m * smoothstep(.35, .75, g + ru * .3) * smoothstep(.12, .3, r); l = .95 * max((1. - kant) * smoothstep(.36, .52, r + ru * .1) * smoothstep(.04, .2, u), .7 * smoothstep(.9, .96, er)); }
    else if (m < .1) { d = .4 * smoothstep(.5, 1., r); float kp_ = lijf ? 1. : 0.; vec2 q = vec2(r / mix(.38, .62, kp_), (u - .8) / mix(.12, .24, kp_)); l = .95 * (1. - smoothstep(.5, 1.1, dot(q, q) + ru * .3)) * (1. - .5 * fw) * mix(1., step(.4, z), kp_); }
    else { d = .5 * (1. - smoothstep(.1, .2, r)) + .3 * smoothstep(.5, .8, u) * (1. - smoothstep(.5, .8, r)); vec2 q = vec2(r - .62, (u - .82) / (.036 + m * .12)); q.x /= (.13 + m * .32) * (.28 + .72 * smoothstep(-1.1, .35, q.y)); l = .92 * (1. - smoothstep(.6, 1.1, dot(q, q) + ru * .3)); }
    kv = mix(kv, pow(vKc, vec3(2.2)), clamp(d, 0., 1.)); kv = mix(kv, pow(vKr, vec3(2.2)), clamp(l, 0., 1.)); }
`;

// ───── de losse veren van de dichte vleugel, van ver gezien (veer: zie birdmodel.js) ─────
export function wadvleugel(veer, G, S, H, wv, fl) {
  const T = verleng(S, H, wv); for (let i = 0; i < 3; i++) veer(G, S, .42, .86 + i * .02, .1 + i * .1, .1 + i * .1, .07, .006 + i * .003, .3, fl, .8, 4); // een randje armpennen
  for (const t of tertials(T, wv)) veer(G, T, t.a0, t.a1, t.b0, t.b1, t.br, .02 + t.f * .012, .45, fl, 1.2, 8);
  for (let i = 0; i < 7; i++) { const b = .07 + i * .085; veer(G, S, wv.t2 - .16, wv.t2 + .035 * Math.sin(b * 3), b, b - .01, .066, .034 + i * .0012, .1, fl, 1, 4); }
  for (let i = 0; i < 6; i++) { const b = .1 + i * .09; veer(G, S, wv.t1 - .15, wv.t1 + .03 * Math.sin(b * 3), b, b - .01, .07, .041 + i * .001, .1, fl, .8, 4); }
  for (let i = 0; i < 5; i++) { const a = .02 + i * .11; veer(G, S, a, a + .24, .66 + i * .045, .53 + i * .055, .1, .046 + i * .001, .2, fl, .8, 4); } // de onderste schouderveren
}

// ───── hals en sierveren ─────
// De hals van een reiger heeft een knik: de zesde wervel is lang, dus daar vouwt de hals scherp. x: 0 bij de kop … 1 op de borst; boven de knik gaat hij naar achteren, eronder bolt hij naar voren
export const knikbocht = x => x < .3 ? ((x / .3) ** 3 - 2 * (x / .3) ** 2 + x / .3) * .72 + (3 - 2 * x / .3) * (x / .3) ** 2 /* een knik onder huid en veren: rond, geen hoek */ : x < .72 ? 1 - 1.75 * Math.sin((x - .3) / .42 * 1.5708) ** 1.9 : -.75 * (1 - zw(.72, 1, x));
// L.pl: 'borst n lengte breedte [k1|k2]; schouder …; rug …; hals …; kraag …' lengte en breedte in lijfmaat; zonder k1 of k2 neemt de veer de kleur van het lijf ter plekke
export function pluimen(G, P, ar, L, huid, uvR, uvV, vlieg) {
  for (const q of (L.pl ?? '').split(';')) { const t = q.trim().split(/\s+/); if (t.length < 4) continue; const [w, n, l, br] = [t[0], +t[1], +t[2], +t[3]], vak = t[4]?.[0] === 'k' ? t[4] === 'k2' ? 'kuif2' : 'kuif' : null, rug = w === 'rug', sch = w === 'schouder'; if (vlieg && (sch || rug)) continue;
    for (let i = 0; i < n; i++) { const kant = i % 2 ? 1 : -1, z = hsh(i, 211), z2 = hsh(i, 223), f = (i + .5) / n, lg = l * (.6 + .4 * z) * (vlieg ? .55 : 1), N = sch || rug ? 5 : 4, R = []; let s, v; G.nu = 0;
      if (w === 'borst') { s = 4.05 + .85 * f + z * .1; v = .03 + .2 * z2; } else if (w === 'hals') { s = 3.3 + 1.4 * f; v = .02 + .3 * z2; } else if (w === 'kraag') { s = 2.35 + 1.5 * z; v = s < 2.7 ? .6 + .38 * z2 : .04 + .92 * (i + z2) / n; } else if (w === 'snor') { /* de baard van de trap: van de snavelvoet naar achteren */ s = .62 + .3 * z; v = .3 + .14 * z2; } else if (sch) { s = 4.85 + .75 * f; v = .97 - .24 * z2; } else { s = 5.4 + .9 * f; v = 1 - .12 * z2; }
      const A = huid(P, s, v, kant, .97), B = huid(P, s + .25, v, kant, .97), d = [0, 1, 2].map(k => B[k] - A[k]), m = Math.hypot(...d) || 1, r = d.map(e => e / m), C = [...A]; if (w === 'kraag' || w === 'snor') { const F = huid(P, s, v, kant, .4), u = [0, 1, 2].map(k => A[k] - F[k]), o = Math.hypot(...u) || 1, q = w === 'snor' ? [.95, .5] : [.75, .85]; for (let k = 0; k < 3; k++) r[k] = r[k] * q[0] + u[k] / o * q[1]; }
      for (let k = 0; k <= N; k++) { const u = k / N, W = br * Math.min(1, .35 + u * 2.6) * (1 - u ** 2.4) + .0006; let uitw;
        if (sch) { /* over de vleugel naar achteren en omlaag */ const ss = Math.min(7.8, s + u * lg / .13 * (.9 + .2 * z)), va = v - u * (.05 + .16 * z2), Q = huid(P, ss, va, kant, 1.19 + .05 * z + .03 * Math.sin(u * 3)); R.push([Q[0], Q[1] - u * u * u * lg * .12, Q[2], W]); continue; }
        if (k) { const st = lg / N; if (rug) { C[0] += r[0] * st; C[1] += r[1] * st * (1 - u) - st * .35 * u; C[2] += (z2 - .5) * .12 * st * kant; } else { const g = vlieg ? .03 /* de wind strijkt ze langs de buik */ : w === 'borst' ? .75 : w === 'kraag' ? .3 : w === 'snor' ? .1 + .1 * z2 : .4; r[0] += ((vlieg ? -.98 : -.15) - r[0]) * (vlieg ? .4 : .1); r[1] -= g * .28; const q9 = Math.hypot(...r); for (let e = 0; e < 3; e++) r[e] /= q9; C[0] += r[0] * st; C[1] += r[1] * st; C[2] += r[2] * st * .6; } }
        R.push([C[0], C[1], C[2], W]); }
      const kl = (a, b) => vak ? uvV(vak, a, b) : uvR('lijf', Math.min(7.6, s + (sch || rug ? a * .5 : a * .12)) / 8, Math.min(.98, Math.max(.02, v)));
      for (const om of [false, true]) G.grid(N, 1, (a, b) => { const k = Math.round(a * N), p = R[k], h = R[Math.min(N, k + 1)], o = R[Math.max(0, k - 1)], x = b * 2 - 1, tx = h[0] - o[0], ty = h[1] - o[1], tz = h[2] - o[2]; /* breedte ligt langs het lijf: haaks op de veer en op de richting naar buiten */ const F = huid(P, s, v, kant, .4), ux = A[0] - F[0], uy = A[1] - F[1], uz = A[2] - F[2] || .001 * kant; let cx = ty * uz - tz * uy, cy = tz * ux - tx * uz, cz = tx * uy - ty * ux; const c = Math.hypot(cx, cy, cz) || 1, y = [p[0] + cx / c * p[3] * x, p[1] + cy / c * p[3] * x, p[2] + cz / c * p[3] * x], uit = -(om === kant > 0 ? .0015 : 0), ul = Math.hypot(ux, uy, uz); return [y[0] + ux / ul * uit, y[1] + uy / ul * uit, y[2] + uz / ul * uit, ...kl(a, b), Math.min(8, s + (rug ? a * .8 : 0)), x, a, .5]; }, om); /* van twee kanten te zien */
    } }
}
