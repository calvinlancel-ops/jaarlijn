// De waaierkuif van de hop: meestal dicht, als een punt naar achteren. Bij het landen, bij schrik en af en toe zomaar klapt hij open.
// Elke kuifveer draait om zijn eigen wortel. Dat gebeurt op de processor, want het zijn maar een paar honderd punten en alleen als er iets verandert.
export function kuifstand(k, f) { // f: 0 dicht … 1 open
  if (Math.abs(f - (k.kuifs ?? 9)) < .012 && f > 0 && f < 1 || f === k.kuifs) return; k.kuifs = f;
  for (const g of [k.zit, k.dob, k.vlieg]) { const D = g?.userData.kuif; if (!D) continue; const p = g.attributes.position, n = g.attributes.normal, u0 = D[0].o, u1 = D.at(-1).o + D[0].n;
    const B = g.userData.kuifb ??= { p: p.array.slice(u0 * 3, u1 * 3), n: n.array.slice(u0 * 3, u1 * 3) };
    D.forEach((d, i) => { const a = (d.o - u0) * 3; let X = 0, Y = 0; for (let j = 0; j < d.ring; j++) { X += B.p[a + j * 3] / d.ring; Y += B.p[a + j * 3 + 1] / d.ring; } // de wortel van deze veer
      const h = (2.84 + .26 * i / (D.length - 1) - d.h) * (1 - f), c = Math.cos(h), s = Math.sin(h); for (let j = 0; j < d.n; j++) { const e = a + j * 3, x = B.p[e] - X, y = B.p[e + 1] - Y, m = d.o + j; p.setXYZ(m, X + x * c - y * s, Y + x * s + y * c, B.p[e + 2] * (.45 + .55 * f)); n.setXYZ(m, B.n[e] * c - B.n[e + 1] * s, B.n[e] * s + B.n[e + 1] * c, B.n[e + 2]); } });
    for (const q of [p, n]) { q.clearUpdateRanges?.(); q.addUpdateRange?.(u0 * 3, (u1 - u0) * 3); q.needsUpdate = true; } }
}
export function kuifleef(m, dt) { const k = m.kit, zit = !m.vl.visible; m.kft = (m.kft ?? 8 + Math.random() * 30) - dt; if (m.kft < -1.6) m.kft = 18 + Math.random() * 40; if (m.nl > 0) m.kfo = 1.9; else m.kfo = Math.max(0, (m.kfo ?? 0) - dt);
  const w = zit && m.slaap < .3 && (m.kfo > 0 || m.kft < 0 || m.op > .42) ? 1 : 0, v = k.kuifs ?? 0, q = v + (w - v) * Math.min(1, dt * (w ? 11 : 5)); kuifstand(k, Math.abs(q - w) < .03 ? w : q); }
