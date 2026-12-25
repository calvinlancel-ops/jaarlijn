// Pas bouwen als je in de buurt komt: fijn werk (en alles wat veel tijd kost) staat in een rij te wachten en komt er in kleine stukjes bij, het dichtstbijzijnde eerst. Zo hoeft het laden er niet op te wachten en hapert er onderweg niets.
const RIJ = []; let vorigX = 0, vorigZ = 0, nr = 0, bezig = null;
// maak() bouwt en geeft eventueel een generator terug: die loopt dan stap voor stap door
export const later = (x, z, r, maak, eerst = 0) => { const t = { x, z, r, maak, eerst }; RIJ.push(t); return t; };
const doe = t => { const i = RIJ.indexOf(t); if (i >= 0) RIJ.splice(i, 1); const g = t.maak(); if (g?.next) bezig = g; };
export const nogTeDoen = () => RIJ.length + (bezig ? 1 : 0);
// meteen alles binnen bereik: bij een sprong (reizen, laden) staat het er dan al als het beeld opengaat
export function nu(x, z, k = .6, ms = 400) { const t0 = performance.now(); if (bezig) { while (!bezig.next().done); bezig = null; } for (const t of [...RIJ].map(t => [Math.hypot(t.x - x, t.z - z) / t.r - t.eerst, t]).filter(q => q[0] < k).sort((a, b) => a[0] - b[0])) { doe(t[1]); while (bezig && !bezig.next().done); bezig = null; if (performance.now() - t0 > ms) return; } }
export function stapLui(P, ms = 3) { const d = Math.hypot(P.x - vorigX, P.z - vorigZ); vorigX = P.x; vorigZ = P.z; if (d > 60) { nu(P.x, P.z); return; } const t0 = performance.now(); if (bezig) { while (performance.now() - t0 < ms) if (bezig.next().done) { bezig = null; break; } return; } if (nr++ % 6 || !RIJ.length) return; let b = null, bd = 1; for (const t of RIJ) { const q = Math.hypot(t.x - P.x, t.z - P.z) / t.r - t.eerst; if (q < bd) { bd = q; b = t; } } if (b) doe(b); }
