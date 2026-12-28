// De tweede rekenkern: maakt vogels (vormen, verenkleed, losse veren) terwijl het spel gewoon doorloopt. Draait als werker, zonder pagina en zonder videokaart; hulp.js geeft de opdrachten.
const rij = []; let B = null, P = null, S = null, H = null, J = null, D = null, K = null, bezig = false; self.onmessage = e => { rij.push(e.data); ga(); };
self.document = { createElement: () => new OffscreenCanvas(1, 1), getElementById: () => null, addEventListener() { } };
(async () => { try { new OffscreenCanvas(4, 4).getContext('2d').fillRect(0, 0, 1, 1); [B, P, S, H, J, D, K] = await Promise.all([import('./birdmodel.js'), import('./inpak.js'), import('./species.js'), import('./kapsel.js'), import('./kledij.js'), import('./dierhuid.js'), import('./bakwerk.js')]); B.hulpje.hoogte = () => true; /* hier wordt niets getekend, dus het reliëf is hier niet nodig */ postMessage({ t: 'klaar' }); ga(); } catch (e) { postMessage({ t: 'stuk', w: String(e?.stack ?? e).slice(0, 300) }); } })();
const adem = () => new Promise(r => setTimeout(r)), LEEG = { dispose() { }, image: {}, leeg: 1 }, alles = g => { let q; while (!(q = g.next()).done); return q.value; };
const soort = q => typeof q.sp === 'string' ? S.BY_ID[q.sp] : q.sp, kitVan = q => B.kitVan(q.key) ?? B.birdKit(soort(q), q.kleed), LIJVEN = new Map();
function stukken(k, heeft, mee) { // de losse veren die het spel nog niet heeft
  const uit = { zp: {}, kaart: {}, zvel: null, n: 0 }; for (const w in k.zp) { const g = k.zp[w]; if (!g.isBufferGeometry) continue; const D = g.userData.D; uit.n ||= D?.length ?? 0; if (!heeft.zp.includes(w)) { g.userData = { ...g.userData, D: undefined, nD: D?.length }; uit.zp[w] = P.inpak(g, mee); } delete k.zp[w]; }
  for (const w in k.kaart) { const g = k.kaart[w]; if (g.isBufferGeometry && !heeft.kaart.includes(w)) uit.kaart[w] = P.inpak(g, mee); delete k.kaart[w]; } if (k.zvel?.isTexture) uit.zvel = P.inpak(k.zvel, mee); k.zvel = null; return uit; }
const klaarzetten = (k, heeft) => { for (const w of heeft.kaart) k.kaart[w] ??= LEEG; if (heeft.zvel) { k.zvel = LEEG; for (const w of heeft.zp) k.zp[w] ??= LEEG; } };
let na = null; const doe = {
  kit(q, mee) { mee.plaat = 1; const D = alles(B.kitDeel(soort(q), q.kleed)); na = () => { if (!B.kitVan(D.key)) B.kitAf(D); }; /* pas na het versturen: de kuif wordt daarna verzet */ return P.inpak({ ...D, sp: null }, mee); },
  fijn(q, mee) { const k = kitVan(q); k.hi = null; k.wil = q.wil; klaarzetten(k, q.heeft); alles(B.verfijn(k)); if (!k.hi) throw Error('niet fijn'); const h = k.mat.hn, c = k.hi.image; c.beeld_ = c.transferToImageBitmap(); const d = { hi: P.inpak(k.hi, mee), hn: P.inpak(k.hn, mee), hu: h.u.value.toArray(), lid: P.inpak(h.lid), pen: P.inpak(k.penhi, mee), ...stukken(k, q.heeft, mee) }; k.hi = k.hn = k.penhi = h.t.value = null; return d; },
  kaart(q, mee) { const k = kitVan(q); k.hi = LEEG; klaarzetten(k, q.heeft); alles(B.maakKaarten(k, q.wil)); k.hi = null; return stukken(k, q.heeft, mee); },
  dons(q, mee) { return P.inpak(kitVan(q).dons[q.w](), mee); },
  lijf(q) { const { P: p, X, SI, SW, ix } = q.geo, a = array => ({ array, count: array.length / 4, getX: i => array[i * 4] }); LIJVEN.set(q.b, { geo: [{ attributes: { position: { array: p, count: p.length / 3, getX: i => p[i * 3], getY: i => p[i * 3 + 1], getZ: i => p[i * 3 + 2] }, aX: a(X), skinIndex: a(SI), skinWeight: a(SW) }, index: { array: ix } }], kop: q.kop.map(v => H.punt3(v)), I: q.I, namen: q.namen }); },
  haar(q, mee) { return H.inDeel(H.maakLos(LIJVEN.get(q.b), q.E, q.stijl, q.nr, q.vf), v => P.inpak(v, mee), mee); },
  lijn(q) { return H.lijnNu(LIJVEN.get(q.b), q.E, q.stijl, q.nr, q.vf); },
  jas(q, mee) { return P.inpak(J.maakLos(LIJVEN.get(q.b), q.stuk), mee); },
  dier(q, mee) { return P.inpak(D.maakLos(q.soort, q.zaad, q.wat), mee); },
  hoogte(q, mee) { return P.inpak(B.hoogteVeld(q.fijn), mee); },
  bak(q, mee) { return P.inpak(alles(K.baksel(q.werk)), mee); },
  weg(q) { const k = B.kitVan(q.key); if (k) { k.n = 0; k.hi = k.hn = k.penhi = null; k.zp = {}; k.kaart = {}; k.zvel = null; B.dropKit(k); } },
};
async function ga() {
  if (bezig || !B) return; bezig = true; while (rij.length) { const q = rij.shift(), mee = []; try { const d = doe[q.t](q, mee); if (q.n) postMessage({ n: q.n, d }, mee); na?.(); } catch (e) { if (q.n) postMessage({ n: q.n, fout: String(e?.stack ?? e).slice(0, 300) }); } na = null; await adem(); } bezig = false;
}
