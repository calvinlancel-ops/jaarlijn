// Vogels op voorraad: het lijf van een soort (vel, veren, geraamte) wordt in stapjes van een paar milliseconden gemaakt, tussen twee beelden door, zodat er nooit iets hapert.
// Een vogel van wie het lijf nog niet klaar is krijgt zolang een onzichtbare plaatsvervanger: hij doet al mee, maar je ziet hem pas als hij helemaal af is.
// Wie op weg is naar een andere plek krijgt de soorten van die plek alvast klaargezet. Van soorten die weg zijn blijven er een paar bewaard, de rest wordt opgeruimd.
import { LICHT } from './stand.js';
import * as hulp from './hulp.js';
import { BirdMesh, birdKit, bouwBegin, bouwStap, bouwWeg, klaarKit, kitVan, kitSleutel, dropKit, bergKit, overKit } from './birdmodel.js'; import { mag, op } from './pot.js';
const wacht = [], straks = [], over = []; let T = null, schok = 0, dT = 0, reisT = 0; const LEVEN = 75; // seconden dat een ongebruikte soort bewaard blijft
export const test = { wacht, straks, over, langste: 0 };
export function start(ctx) { T = ctx; overKit.f = k => { bergKit(k); over.push([k, T.nu()]); ruim(); }; }
const ruim = () => { const max = (T.TOUCH ? 3 : 7) + (reisT > 0 ? 6 : 0), nu = T.nu(); for (let i = over.length; i--;) { const [k, t] = over[i]; if (k.n > 0 || k.weg) over.splice(i, 1); else if (nu - t > LEVEN || nu < t) { over.splice(i, 1); dropKit(k); } } while (over.length > max) dropKit(over.shift()[0]); };
export const opReis = () => { reisT = 6; }; // onderweg door de lucht mag er meer tegelijk: het nieuwe land komt er al aan
export const gereed = (sp, kleed = '') => klaarKit(sp, kleed);
// Net ergens aangekomen: kies liever soorten die er al zijn of al in de maak zijn, dan staan de eerste vogels er binnen een tel. De rest van de soorten komt vanzelf aanvliegen
export const vlot = kies => { let q = kies(); const vol = new Set(wacht.map(w => w.key)).size >= (T.TOUCH ? 3 : 5); for (let i = 0; vol && i < 6 && q[0] && !klaarKit(q[0]) && !wacht.some(w => w.sp === q[0]); i++) q = kies(); return q; };
export function vraag(sp, kleed = '') { const key = kitSleutel(sp, kleed); if (kitVan(key)) return true; if (!straks.some(q => q[0] === key)) { bouwBegin(sp, kleed); straks.push([key, sp, kleed]); if (straks.length > (reisT > 0 ? 12 : 6) && !wacht.some(w => w.key === straks[0][0])) straks.shift(); } return false; }
// ───── het lijf van een nieuwe vogel ─────
const stand = sp => { let b = null; for (const v of T.vogels) { const k = v.m?.kit; if (!k || k.weg || v.m.leeg) continue; if (k.sp.arch === sp.arch) return k; b ??= k; } for (const [k] of over) if (!k.weg) { if (k.sp.arch === sp.arch) return k; b ??= k; } return b; };
const nooit = { get: () => false, set() { }, configurable: true };
export function lijf(v, sp, kleed) { // geeft een BirdMesh, of een onzichtbare plaatsvervanger zolang het echte lijf er nog niet is
  const k = klaarKit(sp, kleed) || !T ? null : stand(sp); if (!k) return new BirdMesh(sp, kleed); const m = new BirdMesh(k.sp, k.kleed); Object.defineProperty(m, 'visible', nooit); m.leeg = 1; const key = bouwBegin(sp, kleed); wacht.push({ v, m, sp, kleed, key }); return m;
}
const MEE = ['draai', 'draaiDoel', 'op', 'opDoel', 'slaap', 'slaapDoel', 'slaapkant', 'nek', 'nekDoel', 'scheef', 'scheefDoel', 'eenpoot', 'achterpoot', 'om', 'keel', 'stwip', 'vlwip', 'buk', 'ek'];
function wissel(w) { const { v, m: o } = w; if (v.m !== o || v.heen) return; const m = new BirdMesh(w.sp, w.kleed); if (T.heet()) m.heet(true); m.om = o.om; m.twijg = o.twijg; m.houding(o.h); if (o.kring) { m.dobber(); m.kring.visible = o.kring.visible; } for (const q of MEE) if (o[q] !== undefined) m[q] = o[q]; m.scale.copy(o.scale); m.lijf.rotation.copy(o.lijf.rotation); for (const c of [...o.children]) if (c.userData.mee) m.add(c); v.m = m; o.weg(); T.scene.add(m); v.duw(); }
const oudeWacht = () => { for (let i = wacht.length; i--;) { const w = wacht[i]; if (w.v.m !== w.m || w.v.heen) wacht.splice(i, 1); else if (kitVan(w.key)) { wacht.splice(i, 1); wissel(w); return 1; } } return 0; }; // één tegelijk: zijn vel moet ook nog naar de videokaart
const rijtje = () => { // wie het eerst nodig is: de dichtstbijzijnde vooraan
  const d = w => { const p = w.v.pos ?? w.v.plek?.pos; return p ? Math.hypot(p.x - T.P.x, p.z - T.P.z) : 0; }, L = wacht.map(w => [d(w), w]).sort((a, b) => a[0] - b[0]).map(q => q[1]), M = new Map(); for (const w of L) if (!M.has(w.key)) M.set(w.key, w); for (const [key, sp, kleed] of straks) if (!M.has(key)) M.set(key, { key, sp, kleed }); return M; };
const af = key => { const i = straks.findIndex(q => q[0] === key), k = kitVan(key); if (i >= 0) straks.splice(i, 1); if (k) { T.ren.initTexture(k.tex); if (!k.n) { over.push([k, T.nu()]); ruim(); } } schok = 1; };
let mis = null; function hulpStap() { // de andere rekenkern doet het werk: hier alleen aanvragen, en hooguit één vogel per beeld uitpakken
  const M = rijtje(); for (const [key, w] of M) { if (!hulp.vrij()) break; if (!hulp.loopt(key) && !kitVan(key) && key !== mis) hulp.kit(w.sp, w.kleed, key); } const q = hulp.haal(M.keys()); if (!q) return false; if (q.mis) mis = q.key; else { bouwWeg(q.key); af(q.key); } return true; }
function werk() { // één stapje; geeft onwaar als er niets te doen is
  if (!mis && hulp.aan()) return hulpStap();
  let key = null, b = 1e9; for (const w of wacht) { const p = w.v.pos ?? w.v.plek?.pos, d = p ? Math.hypot(p.x - T.P.x, p.z - T.P.z) : 0; if (d < b) { b = d; key = w.key; } } if (mis && (wacht.some(w => w.key === mis) || straks.some(q => q[0] === mis))) key = mis; else mis = null; key ??= straks[0]?.[0]; if (!key) return false;
  const t = performance.now(); if (bouwStap(key)) { af(key); if (key === mis) mis = null; } test.langste = Math.max(test.langste, performance.now() - t); return true;
}
let vrij = 0; const inVrij = d => { vrij = 0; while (d.timeRemaining() > 4 && !schok && werk()); }; // heeft de browser nog tijd over in dit beeld, dan gaat het vanzelf sneller
export function stap(dt) {
  if (!T) return; reisT -= dt; if ((dT -= dt) < 0) { dT = 1; ruim(); } schok = 0; if (oudeWacht()) return; if (!wacht.length && !straks.length) return;
  const t = performance.now(), ms = (reisT > 0 ? 10 : wacht.length > 2 ? 7 : wacht.length ? 5 : 3) * (LICHT ? .55 : T.TOUCH ? .7 : 1), m = mag('vogel', ms); if (m) { let d; do d = werk(); while (d && !schok && performance.now() - t < m); op(performance.now() - t); if (!d) return; } if (!vrij && globalThis.requestIdleCallback) vrij = requestIdleCallback(inVrij, { timeout: 200 });
}
// bij een sprong naar een andere plek: maak de dichtstbijzijnde alvast af, zolang het mag duren. De rest volgt terwijl het beeld opengaat
export function meteen(ms = 450) { const t = performance.now(); while (wacht.length && performance.now() - t < ms) { const d = werk(); while (oudeWacht()); if (!d) break; } }
export const alles = () => meteen(1e9);
// hoeveel vogels vlak om je heen nog geen lijf hebben: de reiswolk blijft hangen tot het er bijna geen meer zijn
export const nabij = (r = 70) => wacht.filter(w => { const p = w.v.pos ?? w.v.plek?.pos; return p && w.v.m === w.m && !w.v.heen && Math.hypot(p.x - T.P.x, p.z - T.P.z) < r; }).length;
