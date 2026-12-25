// Fijne details aan een vogel die je van dichtbij bekijkt: de snavel met hoorn, neusgat, snijrand en veertjes over de wortel, het oog met zijn vezels,
// en verderop de vleugeltekening van opzij en van onderen. Alles is tekenwerk op het vel van birdmodel.js, dus het kost geen driehoeken.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), zw = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const hx = c => { c = String(c).replace('#', ''); if (c.length === 3) c = [...c].map(q => q + q).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
const rgba = (c, f = 1, a = 1) => `rgba(${c.map(q => cl(q * f, 0, 255) | 0)},${a})`;

// Hoe ver de veertjes over de snavelwortel lopen (deel van de zichtbare snavel): boven het neusgat, op de rug en onder de kin
const WORTEL = { zang: [.15, .1, .13], kraai: [.1, .16, .1], roof: [.035, .05, .03], meeuw: [.15, .05, .1], stern: [.12, .07, .1], jager: [.12, .07, .1], eend: [.03, .075, .05], reiger: [.035, .05, .06], stelt: [.05, .05, .06], duif: [.03, .05, .07], alk: [.24, .1, .2], storm: [.05, .04, .06], hoen: [.12, .12, .08], specht: [.2, .09, .1], ijsvogel: [.1, .06, .08], zwaluw: [.2, .12, .1] };
const GROEP = { mees: 'zang', vink: 'zang', leeuw: 'zang', zanger: 'zang', pieper: 'zang', tapuit: 'zang', kwik: 'zang', klever: 'specht', gierzw: 'zwaluw', nachtz: 'zwaluw', koekoek: 'zang', ekster: 'kraai', duikeend: 'eend', zeeeend: 'eend', eider: 'eend', zaagbek: 'eend', kleinm: 'meeuw', gent: 0, aalscholver: 0, lepelaar: 0, fuut: 'reiger', dodaars: 'reiger', kuifduik: 'reiger', duiker: 'reiger', kwak: 'reiger', roerdomp: 'reiger', ooievaar: 'reiger', kraan: 'reiger', ibis: 0, sperwer: 'roof', valk: 'roof', wouw: 'roof', arend: 'roof', gier: 'roof', kiek: 'roof', klauw: 'zang', stormv: 'storm', kwartel: 'hoen', trap: 'hoen', koet: 0, rail: 'zang', wulp: 'stelt', ruiter: 'stelt', snip: 'stelt', strand: 'stelt', plevier: 'stelt', kievit: 'stelt', griel: 'stelt', kluut: 'stelt', vorkst: 'stelt' };
// Neusgat: plek langs de snavel, hoogte, halve lengte, halve hoogte, en hoe lang de groef ervoor doorloopt
const NEUS = { zang: [.275, .66, .038, .06, .05], kraai: [.24, .66, .03, .05, 0], roof: [.235, .7, .034, .075, 0], meeuw: [.44, .63, .06, .035, .12], stern: [.36, .63, .05, .03, .12], jager: [.5, .64, .035, .04, 0], eend: [.31, .74, .05, .055, 0], reiger: [.25, .66, .05, .028, .3], stelt: [.2, .64, .032, .035, .4], duif: [.3, .62, .055, .04, 0], alk: [.33, .55, .06, .025, 0], hoen: [.26, .72, .05, .05, 0], specht: [.2, .7, .03, .035, .5], ijsvogel: [.2, .66, .045, .025, .1], zwaluw: [.27, .74, .04, .05, 0] };
const kies = (T, A, fam) => { const g = T[A] ? A : A in GROEP ? GROEP[A] : fam in GROEP || T[fam] ? (T[fam] ? fam : GROEP[fam]) : 'zang'; return g ? T[g] : null; };

export function snavelverf(x, [bx, by, bw, bh], ar, L, kop, R) {
  const X = u => bx + u * bw, Y = v => by + (1 - v) * bh, A = ar.arch, st = (k, b) => { x.strokeStyle = k; x.lineWidth = b; }, lijn = (...p) => { x.beginPath(); x.moveTo(X(p[0]), Y(p[1])); p.length > 4 ? x.quadraticCurveTo(X(p[2]), Y(p[3]), X(p[4]), Y(p[5])) : x.lineTo(X(p[2]), Y(p[3])); x.stroke(); };
  x.save(); x.beginPath(); x.rect(bx, by, bw, bh); x.clip(); x.lineCap = 'round';
  for (let i = 0; i < 130; i++) { const u = R() * .95, v = R(), l = .05 + R() * .22, d = R() < .55; st(d ? `rgba(30,16,6,${.03 + R() * .07})` : `rgba(255,248,232,${.03 + R() * .08})`, .25 + R() * .6); lijn(u, v, u + l, v + (.45 - v) * .06 + (R() - .5) * .012); } // hoorn groeit in vezels van de wortel naar de punt
  for (let i = 0; i < 7; i++) { const u = .3 + i * .085 + R() * .03; st(`rgba(30,18,8,${.035 + R() * .03})`, .7); lijn(u, 1, u + .025, .72, u - .01, .48); } // groeiringen
  { const g = x.createLinearGradient(X(.72), 0, X(1), 0); g.addColorStop(0, 'rgba(40,24,10,0)'); g.addColorStop(1, 'rgba(40,24,10,.2)'); x.fillStyle = g; x.fillRect(X(.72), by, bw * .28, bh); } // de punt slijt en wordt iets donkerder
  { x.fillStyle = 'rgba(12,6,3,.8)'; x.beginPath(); x.moveTo(X(0), Y(.475)); x.lineTo(X(.55), Y(.462)); x.lineTo(X(.97), Y(.452)); x.lineTo(X(.55), Y(.436)); x.lineTo(X(0), Y(.42)); x.fill(); st('rgba(255,244,224,.2)', .8); lijn(.05, .505, .5, .492, .93, .478); st('rgba(255,244,224,.12)', .8); lijn(.05, .392, .5, .405, .9, .415); } // mondspleet, met aan weerszijden de lichtere snijrand
  const cere = ar.broek && !ar.uil; if (cere) { st('rgba(60,40,10,.45)', 1.1); lijn(.362, 1, .372, .75, .345, .47); st('rgba(255,250,220,.3)', .9); lijn(.345, .98, .355, .75, .33, .5); for (let i = 0; i < 26; i++) { st(`rgba(90,60,10,${.05 + R() * .08})`, .5); const u = .1 + R() * .22, v = .5 + R() * .5; lijn(u, v, u + .03, v - .03); } } // washuid: zacht, met een richel waar het hoorn begint
  const N = kies(NEUS, A, L.fam); if (N && A !== 'gent' && A !== 'storm' && A !== 'stormv') { const [u, v, a, b, gr] = N, p = (k, f, ox = 0, oy = 0) => { x.fillStyle = k; x.beginPath(); x.ellipse(X(u) + ox, Y(v) + oy, a * bw * f, b * bh * f, A === 'roof' || cere ? 0 : -.1, 0, 7); x.fill(); };
    if (gr) { const g = x.createLinearGradient(X(u - .1), 0, X(u + gr), 0); g.addColorStop(0, 'rgba(20,12,6,.34)'); g.addColorStop(1, 'rgba(20,12,6,0)'); st(g, b * bh * 1.5); lijn(u - .08, v + .01, u + gr, v - .06 * gr - .015); }
    p('rgba(20,12,6,.13)', 2); p('rgba(20,12,6,.2)', 1.45); p('rgba(255,246,226,.24)', 1.25, 0, 1.1); p('rgba(26,14,10,.95)', 1); if (cere) { x.fillStyle = 'rgba(190,150,60,.55)'; x.beginPath(); x.arc(X(u) + .4, Y(v), .8, 0, 7); x.fill(); } else p('rgba(90,56,44,.35)', .55, a * bw * .2, b * bh * .3); }
  if (A === 'duif') for (const [f, k] of [[1.15, 'rgba(120,112,108,.5)'], [1, 'rgba(236,230,224,.95)'], [.7, 'rgba(255,253,250,.7)']]) { x.fillStyle = k; x.beginPath(); x.ellipse(X(.2), Y(.8), bw * .16 * f, bh * .13 * f, .12, 0, 7); x.fill(); } // de witte neusdop van een duif
  const W = L.k?.[0] === 'schild' || L.knob || L.snrand || !kop ? null : kies(WORTEL, A, L.fam);
  if (W) { const n = 190, wis = .115; for (let i = 0; i < n; i++) { const v = i < n * .7 ? R() : .5 + R() * .5, op = v > .47, p = op ? (v - .47) / .53 : 1 - v / .47, l = op ? W[0] * Math.sin(cl(p * 1.25 + .1) * 3.14) ** .7 + W[1] * zw(.55, 1, p) : W[2] * zw(0, .5, p), k = kop(v, R()), e = wis + l * (.45 + R() * .6) + (R() < .06 ? .03 : 0), b = (.011 + R() * .013) * bh, y = Y(v), dy = (v - .47) * -.05 * bh; // iets naar de snijrand toe
      x.fillStyle = rgba(k, (op ? .82 : .9) + R() * .34, .9); x.beginPath(); x.moveTo(X(-.02), y - b); x.quadraticCurveTo(X(e * .7), y - b * .9 - dy * .4, X(e), y - dy); x.quadraticCurveTo(X(e * .7), y + b * .9 - dy * .4, X(-.02), y + b); x.fill(); }
    const g = x.createLinearGradient(X(.08), 0, X(.24 + W[0] * .6), 0); g.addColorStop(0, `rgba(10,6,4,${.3 - .24 * cl(kop(.6, .5)[1] / 200)})`); g.addColorStop(1, 'rgba(10,6,4,0)'); x.fillStyle = g; x.fillRect(bx, by, bw * .4, bh); } // de veertjes liggen als dakpannen over de wortel en geven een smal randje schaduw
  x.restore();
}

// Iris met vezels, een donkere rand en een lichtere krans om de pupil. ring: kleur van het ooglid
export function oogverf(x, [ox, oy, ow], uil, iris, ring, lid) {
  const mx = ox + ow / 2, my = oy + ow / 2, cir = (r, k, a = 0, b = 0) => { x.fillStyle = k; x.beginPath(); x.arc(mx + a, my + b, r, 0, 7); x.fill(); }, pu = iris ? uil ? 11.5 : 11 : 15;
  x.fillStyle = lid; x.fillRect(ox, oy, ow, ow); cir(25, ring); cir(23, '#0c0a09'); cir(21.5, iris ? rgba(hx(iris)) : '#2a1a10');
  { const c = iris ? hx(iris) : [58, 36, 22], q = x.createRadialGradient(mx, my, pu - 1, mx, my, 21.5); q.addColorStop(0, rgba(c, .5, .75)); q.addColorStop(.22, rgba(c, 1.28, .55)); q.addColorStop(.6, rgba(c, 1, 0)); q.addColorStop(.86, rgba(c, .5, .5)); q.addColorStop(1, 'rgba(6,4,3,.9)'); x.fillStyle = q; x.beginPath(); x.arc(mx, my, 21.5, 0, 7); x.fill();
    if (iris) for (let i = 0; i < 130; i++) { const s = Math.sin(i * 91.7) * 43758.5, f = s - Math.floor(s), h = i / 130 * 6.283 + f * .05, a = pu + f * 2.5, b = pu + 3.5 + f * 6.5; x.lineWidth = .3 + f * .3; x.strokeStyle = i % 2 ? `rgba(20,10,4,${.12 + f * .2})` : `rgba(255,248,226,${.1 + f * .2})`; x.beginPath(); x.moveTo(mx + Math.cos(h) * a, my + Math.sin(h) * a); x.lineTo(mx + Math.cos(h + .03) * b, my + Math.sin(h + .03) * b); x.stroke(); } }
  cir(pu, '#050404'); cir(uil ? 3 : 3.4, 'rgba(255,255,255,.95)', 6, uil ? -7 : -8);
}

const meng = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t), licht = c => (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255, WIT = new Set(['meeuw', 'kleinm', 'stern', 'gent', 'alk', 'lepelaar', 'zwaan']);
// Basiskleuren van de gespreide vleugel, boven of onder. In het vel is u = romp naar punt en v = achterrand (0) naar voorrand (1).
// Slagpennen zijn altijd anders dan de dekveren: grijsbruin en halfdoorzichtig, licht bij de wortel, donker naar de punt. kl: [boven, onder, punt] uit de soortgegevens
export function vleugelverf(x, [X, Y, W, H], on, kl, ar, L, fam, Q) {
  const [fb, fo, fp] = kl.map(hx), px = u => X + u * W, py = v => Y + (1 - v) * H, A = ar.arch, uil = ar.uil, roof = ar.broek && !uil, wit = WIT.has(A) || on && A === 'ooievaar' || fam === 'meeuw' || fam === 'stern', zwart = licht(fo) < .26, hand = ar.vingers ? .5 : .48;
  const veld = (u0, u1, v0, v1, stops, kant) => { const g = kant ? x.createLinearGradient(px(u0), 0, px(u1), 0) : x.createLinearGradient(0, py(v0), 0, py(v1)); for (const [p, k, a] of stops) g.addColorStop(p, rgba(k, 1, a)); x.fillStyle = g; x.fillRect(px(u0), py(v1), (u1 - u0) * W + 1, (v1 - v0) * H + 1); };
  x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.fillStyle = rgba(on ? fo : fb); x.fillRect(X, Y, W, H);
  if (!on) { // bovenkant
    if (wit || A === 'ooievaar' || L.fpr === 0) { x.fillStyle = rgba(fp); x.beginPath(); x.moveTo(px(wit ? .73 : .5), py(0)); x.quadraticCurveTo(px(wit ? .73 : .6), py(.55), px(wit ? .8 : .74), py(1)); x.lineTo(px(1), py(1)); x.lineTo(px(1), py(0)); x.fill(); if (fam === 'meeuw' && licht(fp) < .4) { const w = [250, 250, 248]; veld(0, .74, 0, .1, [[0, w, 1], [.62, w, .95], [1, w, 0]]); x.fillStyle = rgba(w); for (const [u, v, a, b] of [[.985, .14, .012, .1], [.95, .3, .014, .09], [.92, .05, .012, .05], [.875, .05, .011, .05], [.83, .05, .011, .05]]) { x.beginPath(); x.ellipse(px(u), py(v), a * W, b * H, 0, 0, 7); x.fill(); } } } // meeuw: witte achterrand, spiegels in de punt. zwarte punt met een schuine, scherpe grens
    else { const d = meng(fb, fp, .5), e = meng(fb, fp, .85); veld(0, .52, 0, .56, [[0, d, .95], [.8, d, .75], [1, d, 0]]); veld(.42, 1, 0, .62, [[0, e, 0], [.2, e, .8], [.5, e, 1], [1, fp, 1]], 1); veld(.62, 1, .5, 1, [[0, e, 0], [.35, e, .75], [.7, fp, 1], [1, fp, 1]], 1); }
  } else { // onderkant
    const p = zwart ? meng(fo, [128, 126, 124], .42) : wit ? meng(fo, [176, 182, 188], .32) : roof || uil ? fo : A === 'zwaluw' || A === 'gierzw' ? [62, 58, 55] : A === 'reiger' || A === 'kraan' ? meng(fo, [66, 70, 76], .72) : fam === 'eend' || fam === 'gans' || fam === 'steltloper' ? meng(fo, [128, 124, 118], .62) : meng(meng(fo, fp, .42), [150, 142, 132], .5), t = meng(p, fp, wit ? .12 : zwart ? .3 : .38);
    veld(0, .56, 0, .52, [[0, t, 1], [.4, p, 1], [.86, meng(p, [255, 252, 246], zwart ? .12 : .22), 1], [1, fo, 0]]); veld(.46, 1, 0, .74, [[0, p, 0], [.16, p, .95], [.55, meng(p, t, .5), 1], [1, t, 1]], 1);
    if (!wit && !roof && !uil) veld(.5, 1, 0, .4, [[0, t, .75], [1, t, 0]]);
    if (wit) { x.fillStyle = rgba(fp, 1, .92); x.beginPath(); x.moveTo(px(.8), py(0)); x.quadraticCurveTo(px(.84), py(.5), px(.93), py(1)); x.lineTo(px(1), py(1)); x.lineTo(px(1), py(0)); x.fill(); } else if (!zwart) { x.fillStyle = rgba(fp, 1, .9); x.beginPath(); x.moveTo(px(ar.vingers ? .83 : .9), py(0)); x.quadraticCurveTo(px(.9), py(.5), px(.95), py(1)); x.lineTo(px(1), py(1)); x.lineTo(px(1), py(0)); x.fill(); }
    if (roof || uil) { if (!L.effen) dwars(x, [X, Y, W, H], [.02, .96, .07, .5], roof ? 6 : 5, meng(fo, fp, .55), .5, Q);
      if (roof) veld(0, .9, 0, .15, [[0, fp, .88], [.6, fp, .75], [1, fp, 0]]); } } // roofvogel: smalle dwarsbanden en een donkere eindband
  x.restore();
}
// Dwarsbanden over de slagpennen: per pen getekend, evenwijdig aan de achterrand, met een lichte knik bij de schacht en een lichte binnenvlag
export function dwars(x, [X, Y, W, H], [u0, u1, v0, v1], n, c, a, Q) {
  x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.lineCap = 'butt'; for (let i = 0; i < n; i++) { const v = v0 + (v1 - v0) * (i + .5) / n, vlak = a * (1 - .4 * i / n); for (let q = Math.floor(u0 * 21); q < u1 * 21 + 1; q++) { const s = q > 10 ? 1.5 : .8, U = f => (q + f - (.56 - v) * s) / 21, j = (Q() - .5) * .012, h = (v1 - v0) / n * (.3 + Q() * .12) * H, y = Y + (1 - v - j) * H; if (U(.5) < u0 || U(.5) > u1) continue; x.strokeStyle = rgba(c, .88 + Q() * .24, vlak * (.75 + Q() * .4)); x.lineWidth = h; x.beginPath(); x.moveTo(X + U(.06) * W, y + h * .35); x.quadraticCurveTo(X + U(.2) * W, y - h * .25, X + U(.74) * W, y + h * .2); x.stroke(); } } x.restore();
}
// Buizerd en verwanten: donkere komma op de pols, van de voorrand naar binnen gebogen
export function polsvlek(x, [X, Y, W, H], k, u, Q) {
  const c = hx(k); x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); for (let i = 0; i < 90; i++) { const t = Q(), uu = u + .015 + .115 * t ** 1.2 + (Q() - .5) * .022 * (1 - t * .5), v = .93 - .16 * t - .3 * (1 - t) ** 2 * Q() + (Q() - .5) * .05, l = .02 + Q() * .035; x.strokeStyle = rgba(c, .85 + Q() * .4, .5 + Q() * .4); x.lineWidth = 1.6 + Q() * 2.6 * (1 - t); x.beginPath(); x.moveTo(X + uu * W, Y + (1 - v) * H); x.lineTo(X + (uu + l * .4) * W, Y + (1 - v + l * 1.8) * H); x.stroke(); } x.restore();
}
// Lichte rand langs de buitenvlag van elke slagpen (zelfde indeling als de getekende pennen: 21 op een rij)
export function penrand(x, [X, Y, W, H], k, st) {
  const im = x.getImageData(X, Y, W, H), d = im.data, c = hx(k); for (let py = H * .46 | 0, o; py < H; py++) for (let px = 0; px < W; px++) { const u = px / W, v = 1 - py / H, V = u * 21 + (.56 - v) * (u > .5 ? 1.5 : .8), f = V - Math.floor(V), e = Math.exp(-(((f - .1) / .06) ** 2)) * zw(.56, .5, v) * (u > .5 ? 1 - .75 * zw(.3, .12, v) : 1), p = Math.exp(-(((v - .02) / .014) ** 2)) * (u < .5 ? .6 : .25), a = Math.max(e, p) * st; if (a < .02) continue; o = (py * W + px) * 4; for (let q = 0; q < 3; q++) d[o + q] += (c[q] - d[o + q]) * a; } x.putImageData(im, X, Y);
}
