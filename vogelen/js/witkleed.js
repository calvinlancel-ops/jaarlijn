// Wit verenkleed van dichtbij: op het vel staan grijze streken die een bruine vogel mooi maken, maar een meeuw, zwaan of zilverreiger vuil. Waar de ondergrond licht is gaan die streken grotendeels terug naar de effen kleur; echte vlekken en randen blijven staan.
const zw = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// x: het scherpe vel (twee keer zo groot) · bron: het gewone vel · ruw: de kleuren zonder streken · reg: [x, y, breed, hoog] van het lijf op het gewone vel
export function* witkleed(x, bron, ruw, [X, Y, W, H]) {
  let licht = 0; for (let i = 0; i < ruw.o.length; i += 57) if (ruw.o[i] * .3 + ruw.o[i + 1] * .59 + ruw.o[i + 2] * .11 > 178) licht++; if (licht * 57 < ruw.o.length * .04) return; // vrijwel geen wit: niets te doen
  const im = bron.getContext('2d').getImageData(X, Y, W, H), d = im.data; for (let j = 0, i = 0; j < H; j++) { if (j % 80 === 79) yield; const rj = Math.min(ruw.h - 1, (j + .5) / H * ruw.h | 0) * ruw.w; for (let p = 0; p < W; p++, i += 4) { const o = (rj + Math.min(ruw.w - 1, (p + .5) / W * ruw.w | 0)) * 3, a = ruw.o[o], b = ruw.o[o + 1], c = ruw.o[o + 2], l = a * .3 + b * .59 + c * .11; if (l < 165) continue;
    const v = Math.abs(d[i] - a) + Math.abs(d[i + 1] - b) + Math.abs(d[i + 2] - c), bont = Math.abs((d[i] - d[i + 2]) - (a - c)), w = .74 * zw(165, 215, l) * (1 - zw(150, 260, v)) * (1 - zw(24, 60, bont)); d[i] += (a - d[i]) * w; d[i + 1] += (b - d[i + 1]) * w; d[i + 2] += (c - d[i + 2]) * w; } }
  yield; const k = document.createElement('canvas'); k.width = W; k.height = H; k.getContext('2d').putImageData(im, 0, 0); x.drawImage(k, X * 2, Y * 2, W * 2, H * 2); k.width = 1;
}
