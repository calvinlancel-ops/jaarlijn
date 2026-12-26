// De huid van ganzen- en zwanensnavels: verloop in kleur, een nagel met een groefje eromheen en de 'grijns': de donkere spleet met hoornen tandjes langs de rand van de bovensnavel.
// L.gsn = { basis, punt: kleuren aan de wortel en bij de nagel · neus: maat van het neusgat · grijns: hoogte van de spleet · tand: kleur van de tandjes · band: [van, tot, kleur, bol] een gekleurde band om de snavel · vlak: [[kleur, 'u v u v …']] een vloeiend vlak, u langs de snavel, v van onder (0) naar de rug (1) }
const h6 = c => c.length < 6 ? [...c].map(q => q + q).join('') : c, zw = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function gansverf(x, [bx, by, bw, bh], L) {
  const g = L.gsn; x.save(); x.beginPath(); x.rect(bx, by, bw, bh); x.clip();
  const vlak = (c, a, b) => { const q = x.createLinearGradient(bx + a * bw, 0, bx + b * bw, 0); q.addColorStop(0, '#' + h6(c)); q.addColorStop(1, '#' + h6(c) + '00'); x.fillStyle = q; x.fillRect(bx + Math.min(a, b) * bw, by, Math.abs(b - a) * bw, bh); };
  if (g.basis) { x.fillStyle = '#' + h6(g.basis); x.fillRect(bx, by, bw * .16, bh); vlak(g.basis, .16, g.tot ?? .55); } if (g.punt) vlak(g.punt, .98, .6); if (g.vlak) for (const [c, lijn] of g.vlak) { const p = lijn.split(' ').map(Number), n = p.length / 2, X = i => bx + bw * p[(i % n) * 2], Y = i => by + bh * (1 - p[(i % n) * 2 + 1]); x.fillStyle = '#' + h6(c); x.beginPath(); x.moveTo((X(0) + X(n - 1)) / 2, (Y(0) + Y(n - 1)) / 2); for (let i = 0; i < n; i++) x.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2); x.fill(); } if (g.band) for (const [a, b, c, sch = .06] of [].concat(g.band[0][0] === undefined || typeof g.band[0] === 'number' ? [g.band] : g.band)) { x.fillStyle = '#' + h6(c); x.beginPath(); const n = 20; for (let i = 0; i <= n; i++) x.lineTo(bx + bw * (a + sch * Math.sin(i / n * 3.1) + .012 * Math.sin(i * 2.7)), by + bh * i / n); for (let i = n; i >= 0; i--) x.lineTo(bx + bw * (b + sch * Math.sin(i / n * 3.1) + .012 * Math.sin(i * 3.3 + 1)), by + bh * i / n); x.fill(); }
  x.restore();
}
export function gansgrijns(x, [bx, by, bw, bh], L) { // na de hoornhuid, zodat de spleet scherp blijft
  const g = L.gsn; x.save(); x.beginPath(); x.rect(bx, by, bw, bh); x.clip();
  if (L.nagel) { x.strokeStyle = 'rgba(50,28,18,.4)'; x.lineWidth = bh * .035; x.beginPath(); x.ellipse(bx + bw, by + bh * .1, bw * .115, bh * .42, 0, 0, 7); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = bh * .02; x.beginPath(); x.ellipse(bx + bw, by + bh * .1, bw * .135, bh * .46, 0, 0, 7); x.stroke(); }
  const H = g.grijns ?? .05, y = by + bh * .555, a = bx + bw * .16, b = bx + bw * .84, w = f => bh * H * Math.sin(Math.PI * Math.min(1, f * 1.02)) ** .7;
  if (H) { x.fillStyle = 'rgba(34,18,14,.86)'; x.beginPath(); x.moveTo(a, y); for (let i = 0; i <= 24; i++) x.lineTo(a + (b - a) * i / 24, y - w(i / 24)); for (let i = 24; i >= 0; i--) x.lineTo(a + (b - a) * i / 24, y + w(i / 24) * .5); x.fill();
    if (g.tand) { x.fillStyle = '#' + h6(g.tand); const n = 22; for (let i = 1; i < n; i++) { const f = i / n, d = w(f); x.globalAlpha = .8 * zw(0, .2, f) * zw(1, .75, f); x.beginPath(); x.moveTo(a + (b - a) * (f - .013), y - d * 1.02); x.lineTo(a + (b - a) * (f + .013), y - d * 1.02); x.lineTo(a + (b - a) * (f - .004), y - d * .12); x.fill(); } } }
  x.restore();
}
