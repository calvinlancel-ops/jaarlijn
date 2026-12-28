// Niets springt in beeld. Wat dichtbij genoeg komt, wordt in een halve seconde zichtbaar; wat te ver weg raakt, verdwijnt net zo rustig.
// Elk beeldpunt bestaat uit vier meetpunten. Wat opkomt vult er eerst één, dan twee, drie en vier. Dat doet de videokaart zelf: geen enkel materiaal hoeft ervoor te veranderen.
// Wisselt een grove vorm met een fijne, dan vult de ene precies de meetpunten die de andere vrijlaat, zodat je er nooit doorheen kijkt.
import { straks } from './poort.js';
const bezig = new Map(), DUUR = .55; let direct = true;
const teken = (o, q) => { // hangt het deels tekenen aan elk los onderdeel
  const L = q.L = []; o.traverse(m => { if (!m.isMesh && !m.isLine && !m.isPoints) return; const v = Object.hasOwn(m, 'onBeforeRender') ? m.onBeforeRender : null, n = Object.hasOwn(m, 'onAfterRender') ? m.onAfterRender : null; L.push([m, v, n]);
    m.onBeforeRender = function (r, ...a) { v?.call(this, r, ...a); const gl = r.getContext(); gl.enable(gl.SAMPLE_COVERAGE); gl.sampleCoverage(q.uit ? 1 - q.f : q.f, q.uit); }; m.onAfterRender = function (r, ...a) { n?.call(this, r, ...a); const gl = r.getContext(); gl.disable(gl.SAMPLE_COVERAGE); }; });
}, klaar = (o, q) => { for (const [m, v, n] of q.L) { if (v) m.onBeforeRender = v; else delete m.onBeforeRender; if (n) m.onAfterRender = n; else delete m.onAfterRender; } bezig.delete(o); if (q.uit) { o.visible = false; q.weg?.(); } };
/** o is er net bij gekomen: laat het opkomen */
export function op(o, duur = DUUR) { if (direct) return o; let q = bezig.get(o); if (q) { q.uit = false; q.weg = null; return o; } q = { f: 0, uit: false, duur }; teken(o, q); bezig.set(o, q); return o; }
/** o mag weg: laat het verdwijnen, en doe daarna `weg` (standaard: alleen onzichtbaar) */
export function af(o, weg, duur = DUUR) { if (direct) { const q = bezig.get(o); if (q) klaar(o, q); o.visible = false; weg?.(); return; } let q = bezig.get(o); if (!q) { q = { f: 1, duur }; teken(o, q); bezig.set(o, q); } q.uit = true; q.weg = weg; }
/** zet zichtbaar of onzichtbaar, met een overgang */
export function zet(o, aan) { const q = bezig.get(o); if (aan === (q ? !q.uit : o.visible)) { if (direct && q) klaar(o, q); return; } if (!aan) { af(o); return; } o.visible = true; op(o); if (direct && q) { q.uit = false; klaar(o, q); } }
export const komt = o => bezig.get(o);
/** na een reis of een sprong in de tijd staat alles er meteen */
export const meteen = v => { direct = v; if (v) for (const [o, q] of bezig) klaar(o, q); };
export function stap(dt) { for (const [o, q] of bezig) { q.f += (q.uit ? -dt : dt) / q.duur; if (q.f >= 1 && !q.uit || q.f <= 0 && q.uit || !o.parent) klaar(o, q); } }
// elk beeld: wat staat er sinds het vorige beeld nieuw in de wereld? L: groepen waarvan we de kinderen in de gaten houden, c: de camera. Vlak voor je neus geen overgang: dat is van jezelf
export function let_op(L, c, dt) { if (vast > 0 && (vast -= dt) <= 0) meteen(false); for (const g of L) for (const o of g.children) { if (o.visible === o._zv) continue; const eerder = o._zv; o._zv = o.visible; if (!o.visible || direct || eerder === undefined && o.isLight || o.userData.vlot) continue; const p = o.position; if (p.x && (p.x - c.x) ** 2 + (p.z - c.z) ** 2 < 36) continue; op(o); } stap(dt); }
let vast = 0; export const even = (s = 1.4) => { meteen(true); vast = s; };
export const test = { bezig, get direct() { return direct; } };
