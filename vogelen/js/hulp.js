// Vogels maken op een andere rekenkern van de computer. Het spel vraagt een soort aan, loopt gewoon door, en krijgt hem kant-en-klaar terug. Lukt dat niet, dan maakt het spel ze zelf, zoals voorheen.
import { LICHT, VOL } from './stand.js';
import { uitpak } from './inpak.js';
import { BY_ID } from './species.js';
import * as kapsel from './kapsel.js'; import * as kledij from './kledij.js'; import * as dieren from './dieren.js'; import * as mens from './mens.js';
import { kitAf, kitVan, verfijn, maakKaarten, hulpje } from './birdmodel.js';
const W = [], open = new Map(), bij = new Map(), KIT = new Map(); let nr = 0, stuk = false, gevraagd = 0; export const stand = { klaar: 0, fout: null, gemaakt: 0 };
const kernen = globalThis.navigator?.hardwareConcurrency ?? 4;
export function start() {
  if (W.length || stuk || !VOL || typeof Worker !== 'function' || typeof OffscreenCanvas !== 'function' || kernen < 3) return; for (let i = 0; i < (kernen >= 6 ? 2 : 1); i++) maak(); if (W.length) hulpje.hoogte = (fijn, f) => { if (stuk) return false; straks(() => vraag('hoogte', 'veld' + fijn, null, '', { fijn }, f)); return true; };
}
function maak() {
  let w; try { w = new Worker(new URL('./hulpwerk.js', import.meta.url), { type: 'module', name: 'sjk:' + (LICHT ? 'licht' : 'mooi') }); } catch (e) { return kapot(null, e); } const q = { w, bezig: 0, op: false, t: 0 }; W.push(q); w.onerror = e => { e.preventDefault?.(); kapot(q, e.message ?? 'werker'); };
  w.onmessage = e => { const m = e.data; if (m.t === 'klaar') { q.op = true; stand.klaar++; nuKan(); return; } if (m.t === 'stuk') return kapot(q, m.w); const o = open.get(m.n); if (!o) return; open.delete(m.n); q.bezig--; q.t = performance.now(); if (m.fout) { stand.fout = m.fout; console.warn('hulp', m.fout); } o.f(m.fout ? null : m.d); };
}
function kapot(q, w) { stand.fout = String(w); console.warn('hulp stopt:', stand.fout); const i = W.indexOf(q); if (i >= 0) W.splice(i, 1); q?.w.terminate(); for (const [k, v] of bij) if (v === q) bij.delete(k); if (!W.length) { stuk = true; nuKan(); } for (const [n, o] of [...open]) if (o.q === q) { open.delete(n); o.f(null); } }
const WACHT = [], straks = f => W.some(q => q.op) ? f() : WACHT.push(f), nuKan = () => { for (const f of WACHT.splice(0)) f(); }; /* wat al gevraagd is voordat de kern er is; komt hij er nooit, dan gebeurt het gewoon hier */
export const aan = () => { const nu = performance.now(); for (const q of [...W]) if (q.bezig && nu - q.t > 90000) kapot(q, 'geen antwoord'); return W.some(q => q.op); };
/** opdracht naar de kern die deze soort al kent, anders naar de rustigste */
function vraag(t, key, sp, kleed, extra, f) { let q = bij.get(key); if (!q || !W.includes(q)) { q = W.filter(e => e.op).sort((a, b) => a.bezig - b.bezig)[0]; if (!q) return f(null); bij.set(key, q); } if (!q.bezig++) q.t = performance.now(); const n = ++nr; open.set(n, { q, f }); try { q.w.postMessage({ t, n, key, sp: sp && BY_ID[sp.id] === sp ? sp.id : sp, kleed, ...extra }); } catch (e) { stand.fout = String(e); console.warn('hulp', stand.fout.slice(0, 200)); open.delete(n); q.bezig--; f(null); } }
// ───── een nieuwe soort ─────
export const vrij = () => gevraagd < W.length + 1;
export const loopt = key => KIT.has(key);
export function kit(sp, kleed, key) { if (KIT.has(key)) return; KIT.set(key, null); gevraagd++; vraag('kit', key, sp, kleed, null, d => { gevraagd--; if (d) KIT.set(key, { d, sp }); else KIT.set(key, { mis: 1 }); }); }
/** een soort die net binnen is, liefst deze; geeft de naam terug, of null. fout: laat het spel hem zelf maken */
export function haal(liefst) { let key = null; for (const L of [liefst, KIT.keys()]) { for (const k of L) if (KIT.get(k)) { key = k; break; } if (key) break; } if (!key) return null; const { d, sp, mis } = KIT.get(key); KIT.delete(key); if (mis) return { key, mis }; if (!kitVan(key)) { const D = uitpak(d); D.sp = sp; D.ver = 1; kitAf(D); stand.gemaakt++; } return { key }; }
hulpje.weg = key => { const q = bij.get(key); if (q && W.includes(q)) q.w.postMessage({ t: 'weg', key }); bij.delete(key); };
// ───── van dichtbij: fijn verenkleed, losse veren, dons ─────
const heeft = k => ({ zp: Object.keys(k.zp), kaart: Object.keys(k.kaart), zvel: !!k.zvel }), wachten = function* (k, t, extra) { let R; k.wacht = 1; vraag(t, k.key, k.sp, k.kleed, extra, d => { R = d; k.wacht = 0; }); while (R === undefined) yield; return R; };
function* stukken(k, R) { for (const w in R.zp) if (!k.zp[w]) { const g = k.zp[w] = uitpak(R.zp[w]); k.nD ??= g.userData.nD; yield; } if (R.zvel && !k.zvel) { k.nD = R.n || k.nD; k.zvel = uitpak(R.zvel); k.zmat ??= k.pennen(k.nD); k.zmat.map = k.hi; k.zmat.pen.tPen.value = k.zvel; yield; } for (const w in R.kaart) if (!k.kaart[w]) { k.kaart[w] = uitpak(R.kaart[w]); yield; } }
export function* verfijnen(k) {
  if (k.hi || k.weg) return; const R = yield* wachten(k, 'fijn', { wil: k.wil ?? 'zit', heeft: heeft(k) }); if (k.weg) return; if (!R) return yield* verfijn(k);
  const t = uitpak(R.hi); yield; if (k.weg) return t.dispose(); const h = k.mat.hn, hn = uitpak(R.hn); k.hn?.dispose(); k.hn = h.t.value = hn; h.u.value.fromArray(R.hu); { const L = uitpak(R.lid); for (const n in L) h.lid[n].value.copy(L[n].value); } yield; if (k.weg) return t.dispose();
  k.hi = t; k.mat.map = k.dmat.map = k.pmat.map = t; k.penhi?.dispose(); k.penhi = uitpak(R.pen); k.penlo ??= k.pen.tPen.value; k.pen.tPen.value = k.penhi; k.pen.uPen.value.x = .46875 / (k.penhi.image.width / 16); if (k.kmat) k.kmat.map = t; yield; yield* stukken(k, R);
}
hulpje.eerst = key => { if (!KIT.get(key)?.d) return false; haal([key]); return !!kitVan(key); };
hulpje.kaarten = (k, wat) => aan() ? kaarten(k, wat) : null; hulpje.dons = (k, w) => aan() && dons(k, w);
function* kaarten(k, wat) { const R = yield* wachten(k, 'kaart', { wil: wat, heeft: heeft(k) }); if (k.weg || !k.hi) return; if (!R) return yield* maakKaarten(k, wat); yield* stukken(k, R); }
function dons(k, w) { k.dw ??= {}; if (k.dw[w]) return true; k.dw[w] = 1; vraag('dons', k.key, k.sp, k.kleed, { w }, d => { k.dw[w] = 0; if (!k.weg && !k.dgeo[w]) k.dgeo[w] = d ? uitpak(d) : k.dons[w](); }); return true; }
// ───── mensen en dieren: haar, jassen en dierenhuiden ─────
const DEEL = new Map(), NR = new WeakMap(); let lijven = 0; const VAST = 'mens';
/** laat een onderdeel elders maken; f krijgt het klaar terug, of null als het niet lukte. Geeft onwaar als er geen hulp is */
function deel(t, key, extra, f) { if (kapsel.later.nu && (t === 'haar' || t === 'jas' || t === 'lijn') || !aan()) return false; const k = t + '|' + key, L = DEEL.get(k); if (L) { L.push(f); return true; } DEEL.set(k, [f]); const o = { ...extra }, af = d => { const M = DEEL.get(k); DEEL.delete(k); for (const g of M) try { g(d); } catch (e) { console.error(e); } };
  if (o.B) { const B = o.B; delete o.B; if (!NR.has(B)) NR.set(B, ++lijven); o.b = NR.get(B); let q = bij.get(VAST); if (!q || !W.includes(q)) { q = W.filter(e => e.op).at(-1); bij.set(VAST, q); } q.lijf ??= new Set(); if (!q.lijf.has(o.b)) { q.lijf.add(o.b); q.w.postMessage({ t: 'lijf', b: o.b, geo: kaalLijf(B.geo[0]), kop: B.kop.map(v => [v.x, v.y, v.z]), I: B.I, namen: B.namen }); } } vraag(t, VAST, null, '', o, af); return true; }
const kaalLijf = g => { const a = g.attributes; return { P: a.position.array, X: a.aX.array, SI: a.skinIndex.array, SW: a.skinWeight.array, ix: g.index.array }; };
/** iemand blijft onzichtbaar tot zijn haar en jas er zijn: nooit eerst kaal en dan pas aangekleed */
function wachtMens(mens, zet, d) { return q => { const g = d(q); try { zet(g); } finally { mens.samen?.(); if (!--mens.bouwt) mens.wrap.visible = true; } }; }
function mensDeel(mens, t, key, extra, d, zet) { if (!deel(t, key, extra, wachtMens(mens, zet, d))) return false; mens.bouwt = (mens.bouwt ?? 0) + 1; mens.wrap.visible = false; return true; }
kapsel.later.f = (mens, key, m, E, stijl, nr, vf, zet) => mensDeel(mens, 'haar', key, { B: m, E: [...E], stijl, nr, vf: vf ? { id: vf.id, inham: vf.inham, kruin: vf.kruin } : null }, q => q && kapsel.uitDeel(q, uitpak), zet);
kapsel.later.vol = (key, m, E, stijl, nr, vf, zet) => deel('haar', key, { B: m, E: [...E], stijl, nr, vol: true, vf: vf ? { id: vf.id, inham: vf.inham, kruin: vf.kruin } : null }, q => zet(q && kapsel.uitDeel(q, uitpak).haar));
kapsel.later.lijn = (L, m, E, stijl, nr, vf) => deel('lijn', nr + stijl + (vf?.id ?? '') + (vf?.inham ?? 0), { B: m, E: [...E], stijl, nr, vf: vf ? { id: vf.id, inham: vf.inham, kruin: vf.kruin } : null }, q => L.set(q ?? kapsel.lijnNu(m, E, stijl, nr, vf)));
kledij.later.f = (mens, key, B, stuk, zet) => mensDeel(mens, 'jas', key, { B, stuk }, q => q && uitpak(q), zet);
mens.baklater.f = (key, werk, f) => deel('bak', key, { werk }, f);
dieren.later.f = (soort, zaad, wat, f) => deel('dier', soort + zaad + wat, { soort, zaad, wat }, q => f(q && uitpak(q)));
