// Een echte glimlach: niet alleen de mondhoeken gaan omhoog, ook de wangen komen op en naar voren en het onderste ooglid schuift een beetje mee.
const g2 = x => Math.exp(-x * x);
/** past de vorm "lach" van een hoofd aan. d: verschuiving per punt, P: plek, A: soort per punt (vier per punt), oog: plek van het linkeroog, mond: hoogte van de mond */
export function echteLach(d, P, A, n, oog, mond) {
  let hx = 0, hy = 0, hs = 0; for (let v = 0; v < n; v++) { const w = Math.hypot(d[v * 3], d[v * 3 + 1], d[v * 3 + 2]); if (w > .002 && !A[v * 4]) { hx += Math.abs(P[v * 3]) * w; hy += P[v * 3 + 1] * w; hs += w; } } if (!hs) return; hx = Math.min(.03, hx / hs); hy = hy / hs; const my = mond - oog[1], h0 = hy - oog[1];
  for (let v = 0; v < n; v++) { const s = A[v * 4], z = P[v * 3 + 2] - oog[2], y = P[v * 3 + 1] - oog[1], x = Math.abs(P[v * 3]), t = P[v * 3] < 0 ? -1 : 1; if (z < -.075 || y < -.13 || y > .02) continue; const hoek = g2((x - hx) / .012) * g2((y - h0) / .013);
    for (let k = 0; k < 3; k++) d[v * 3 + k] *= 1 - .3 * hoek; if (s) continue; /* de hoek zelf minder scherp, en de huid eromheen gaat mee */
    const om = g2((x - hx - .006) / .017) * g2((y - h0 - .004) / .018), wang = g2((x - .037) / .017) * g2((y + .034) / .016) * Math.min(1, Math.max(0, (z + .06) / .03)), lid = g2((x - Math.abs(oog[0])) / .014) * g2((y + .012) / .006), plooi = g2((x - .029 - (y - my) * -.18) / .0045) * g2((y - my - .018) / .016);
    d[v * 3] += t * (.0009 * om + .0008 * wang); d[v * 3 + 1] += .0014 * om + .003 * wang + .0011 * lid; d[v * 3 + 2] += -.0007 * om + .0024 * wang - .0013 * plooi; }
}
