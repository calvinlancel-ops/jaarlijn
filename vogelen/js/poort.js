// De poort naar de videokaart. Een nieuw tekenprogramma klaarmaken kost de kaart soms seconden. Vroeg het spel er te vroeg naar, dan stond alles stil: het spel, en ook de app eromheen.
// Daarom: er zijn er nooit meer dan een paar tegelijk onderweg, en wat nog niet klaar is slaan we dat beeld gewoon over. Het verschijnt zodra het kan.
import * as THREE from '../vendor/three.module.min.js';
import { LICHT, VOL } from './stand.js'; import { adem, achter as weg } from './even.js';
import { hoekpunten } from './hoekpunt.js'; import { sluitKorrel, wijs } from './korrel.js'; import { achterMuur, muurAan } from './achtermuur.js'; import { zicht } from './zicht.js';
/** k: tot hoeveel keer zijn eigen straal je iets nog ziet (0: alles tekenen), s: kleinste ding dat schaduw geeft */
export const klein = { k: 0, s: 0 };
const teKlein = (cam, geo, obj) => { const b = geo.boundingSphere; if (!b || obj.isInstancedMesh || obj.isSkinnedMesh || obj.isSprite || obj.isPoints || obj.isLine) return false; const e = obj.matrixWorld.elements, r = b.radius * Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10])); if (!cam.isPerspectiveCamera) return r < klein.s; if (r > 8) return false;
  const c = b.center, p = cam.matrixWorld.elements, x = e[0] * c.x + e[4] * c.y + e[8] * c.z + e[12] - p[12], y = e[1] * c.x + e[5] * c.y + e[9] * c.z + e[13] - p[13], z = e[2] * c.x + e[6] * c.y + e[10] * c.z + e[14] - p[14]; return x * x + y * y + z * z > r * r * klein.k * klein.k; };
const WACHT = { wacht: 1 }, bezig = new Set(); let mag = 1, vrij = 0, klok = 0, MAX = 1, VEEL = 1, par = false;
/** onder het spelen hooguit twee tegelijk op een kleine laptop, anders krijgt het spel zelf te weinig van de processor */
export const rustigAan = () => { if (LICHT) MAX = Math.min(MAX, 2); }; /** op reis, als er toch een wolk of een naambord voor hangt, mag het weer op volle kracht */ export const haast = () => { MAX = Math.max(MAX, VEEL); };
export const onderweg = () => bezig.size, ruimte = () => MAX - bezig.size;
/** kijkt welke programma's af zijn en rondt er een paar af. Vaker dan eens per 40 ms heeft geen zin: elke vraag houdt de videokaart even op */
export function kijk(om = 40) { const t = performance.now(); if (t - klok < om) return; klok = t; mag = 1; let n = 0; for (const p of bezig) { if (!p.program) { bezig.delete(p); continue; } if (par ? !p.isReady() : n) continue; p.af = true; vrij++; try { p.getUniforms(); } finally { vrij--; bezig.delete(p); } if (++n > 2) break; } }
// Een auto bestaat uit lak, glas, lampen en banden, elk met een eigen tekenprogramma. Kwamen die één voor één binnen, dan stond er een tijd een auto zonder carrosserie. Zo'n groep komt daarom in één keer in beeld
const ziet = (m, g) => { for (let o = m; o; o = o.parent) { if (!o.visible) return false; if (o === g) return true; } return true; };
/** deze groep pas tekenen als alles ervan klaar is; klaar() mag dan weghalen wat er zolang stond */
export function samen(g, klaar) { const q = g.samenK ??= { g, L: [], K: [], t: 0 }; if (klaar) q.K.push(klaar); if (q.op) { klaar?.(); return g; } if (!q.L.length) g.traverse(m => { if (m.isMesh) { q.L.push(m); m.samen_ = q; } }); return g; }
const samenAf = (ren, q) => { q.t ||= performance.now(); if (performance.now() - q.t < 90000) for (const m of q.L) if (ziet(m, q.g)) for (const a of Array.isArray(m.material) ? m.material : [m.material]) { const p = ren.properties.get(a).currentProgram; if (!p || bezig.has(p)) return false; } q.op = true; for (const m of q.L) m.samen_ = null; for (const f of q.K) f(); q.K = []; return true; };
let ren_ = null; /** is alles aan deze groep al klaar om te tekenen? Wie je nog niet ziet, hoort je ook niet te roepen */ export const gereed = g => { let ok = true; if (ren_) g.traverseVisible(m => { if (ok && m.isMesh) for (const a of Array.isArray(m.material) ? m.material : [m.material]) { const p = ren_.properties.get(a).currentProgram; if (!p || bezig.has(p)) ok = false; } }); return ok; };
export function poort(ren, wereld) {
  ren_ = ren;
  dun(ren, wereld); hoekpunten(ren); sluitKorrel(ren); par = !!ren.getContext().getExtension('KHR_parallel_shader_compile'); { const k = navigator.hardwareConcurrency ?? 4; MAX = !par ? 1 : LICHT ? Math.max(2, Math.min(5, k >> 1)) /* de helft: op een kleine laptop delen browser, Windows en videochip dezelfde kernen */ : Math.max(3, Math.min(8, k - 1)); VEEL = MAX; } ren.debug.checkShaderErrors = /^(localhost|127\.)/.test(location.hostname);
  const L = ren.info.programs, duw = L.push, echt = ren.renderBufferDirect;
  L.push = function (p) { const haal = p.getUniforms; bezig.add(p); p.getUniforms = function () { if (!vrij) { if (par ? !p.af : !mag) throw WACHT; mag = par ? 1 : 0; } bezig.delete(p); p.getUniforms = haal; const u = haal.call(p); wijs(ren, p); return u; }; return duw.call(this, p); };
  /* wel vast laten klaarmaken, nog niet tekenen */ const alvast = (r, cam, sc, geo, mat, obj, deel) => { const d = geo.drawRange, n = d.count; d.count = 0; try { echt.call(r, cam, sc, geo, mat, obj, deel); } catch (e) { if (e !== WACHT) throw e; } finally { d.count = n; } };
  // de losse vlakken van de nabewerking en kleine hulpbeelden mogen wel wachten: zonder die is er geen beeld
  ren.renderBufferDirect = function (cam, sc, geo, mat, obj, deel) {
    if (LICHT && sc === null) mat.colorWrite = false; /* de schaduwkaart is alleen diepte: kleur schrijven kost de videochip tijd voor niets */
    if (sc !== null && sc !== wereld) { vrij++; try { echt.call(this, cam, sc, geo, mat, obj, deel); } finally { vrij--; } return; }
    if (obj.pasNa) { /* een pet wacht op het hoofd, en lijf en jas wachten op elkaar: anders zweven er petten en jassen door het dorp zolang de rest nog niet af is */
      const na = obj.pasNa, q = ren.properties.get(na.material).currentProgram; if ((!q || bezig.has(q) || na.pasNa && na.pasNa !== obj) && performance.now() - (obj.pasT ??= performance.now()) < 45000) {
        if (bezig.size < MAX && !ren.properties.get(mat).currentProgram) alvast(this, cam, sc, geo, mat, obj, deel); return; } obj.pasNa = null; }
    if (obj.samen_ && !samenAf(ren, obj.samen_)) { if (bezig.size < MAX && !ren.properties.get(mat).currentProgram) alvast(this, cam, sc, geo, mat, obj, deel); return; }
    if (klein.k && teKlein(cam, geo, obj)) return; if ((bezig.size >= MAX || mat.straks && mat.straks > performance.now()) && !ren.properties.get(mat).currentProgram) return;
    try { echt.call(this, cam, sc, geo, mat, obj, deel); } catch (e) { if (e !== WACHT) throw e; }
  };
}
/** maakt de programma's van een lijst voorwerpen klaar, een paar tegelijk. zeg(deel) meldt hoe ver het is; na ms stopt het wachten, de rest komt vanzelf */
export async function maakKlaar(L, pak, zeg, ms = 25000) {
  let t0 = performance.now(), i = 0; const N = L.length; for (;;) { kijk(10); const t = performance.now(); while (i < N && bezig.size < MAX && performance.now() - t < 50) pak([L[i++]]);
    zeg?.(N ? (i - bezig.size * .8) / N : 1); if (i >= N && !bezig.size || t - t0 > ms) break; await adem(8); if (weg()) t0 += performance.now() - t; /* op de achtergrond wacht er niemand: rustig alles afmaken */ } return L.slice(i);
}
// ───── wat je niet ziet hoeft ook niet elk beeld doorgerekend ─────
// three rekent van elk voorwerp de plek in de wereld uit, ook van wat ver weg is en uit staat. Dat kostte in het dorp een kwart van alle rekentijd.
// Op de lichte versie slaapt bovendien alles wat een tijd stil heeft gestaan: daar kijken we om de zes beelden naar, in plaats van elk beeld naar vijftienduizend dingen.
const P = THREE.Object3D.prototype, reken = P.updateMatrixWorld, erbij = P.add; let binnen = false, nr = 0, tel = 0, wek = 0;
// wat we van een voorwerp onthouden zit in één bakje van steeds dezelfde vorm: dat leest een stuk vlugger dan losse velden op duizenden verschillende dingen
class Stand { constructor(o) { this.id = o.id % 24; this.wak = nr; this.uit = 0; this.zicht = 0; this.ouder = null; this.p = o.position; this.q = o.quaternion; this.s = o.scale; this.eigen = o.updateMatrixWorld !== vlug; this.fig = !!o.isFiguur; const n = NaN; this.a = n; this.b = n; this.c = n; this.d = n; this.e = n; this.f = n; this.g = n; this.h = n; this.i = n; this.j = n; } }
const stand = o => o.stand_ ??= new Stand(o);
if (VOL) P.add = function (...L) { for (const o of L) if (o?.stand_ && o.stand_.wak !== Infinity) o.stand_.wak = nr; for (let o = this; o && o.leeg_; o = o.parent) o.leeg_ = 0; for (let o = this; o; o = o.parent) if (o.ruim_) o.ruim_ = null; return erbij.apply(this, L); };
// een bot waar alleen botten aan hangen: daar valt niets te tekenen, three hoeft er niet langs (Gt in three.module.min.js kijkt naar leeg_). Komt er toch iets aan, dan zoeken we het opnieuw uit
const leeg = o => { let e = o.isBone ? 1 : 2; for (const c of o.children) if (leeg(c) === 2) e = 2; return o.leeg_ = e; };
export const beeldNr = () => nr;
// wat stilstaat slaapt, en wordt om de zes beelden bekeken. Zit het in iets dat zelf ook slaapt (wieken in een molen), dan om de 24: anders vielen hun beurten nooit samen en bleef het voor altijd staan. diep: hoeveel slapers er boven dit ding zitten
let diep = 0;
P.updateMatrixWorld = function (dwing) { if (this.isBone) { tel++; if (VOL && !this.leeg_) leeg(this); return reken.call(this, dwing); } if (!binnen) return reken.call(this, dwing); if (!VOL) { if (!this.visible && (nr + this.id) % 24) { if (dwing) this.matrixWorldNeedsUpdate = true; return; } return reken.call(this, dwing); }
  const r = this.stand_ ?? stand(this), zie = this.visible; if (!zie && (nr + r.id) % 24) { if (dwing) this.matrixWorldNeedsUpdate = true; r.uit = 1; return; }
  const sl = nr - r.wak > 90; if (sl && !dwing && !wek && (diep === 0 ? (nr + r.id) % 6 : diep === 1 && ((nr / 6 | 0) + r.id) % 4)) return;
  if (r.fig && nr > 60 && (nr + r.id) % 5 && nietTeZien(this.matrixWorld.elements, 1.9)) { if (dwing) this.matrixWorldNeedsUpdate = true; r.uit = 1; tel++; return; }
  const t0 = tel, wk = zie && r.uit; if (wk) { r.uit = 0; wek++; } /* net weer in beeld: alles eronder meteen nakijken */ const d0 = diep; if (sl && diep < 2) diep++;
  if (r.eigen || !this.matrixWorldAutoUpdate) { tel++; reken.call(this, dwing); }
  else { const { p, q, s } = r; /* wie stil staat houdt zijn matrix: vergelijken kost veel minder dan uitrekenen */
    if (this.matrixAutoUpdate && (p.x !== r.a || p.y !== r.b || p.z !== r.c || q._x !== r.d || q._y !== r.e || q._z !== r.f || q._w !== r.g || s.x !== r.h || s.y !== r.i || s.z !== r.j)) { if (nr - r.wak > 90) r.wak = Infinity; /* bleek toch te bewegen: die laten we niet meer slapen */ r.a = p.x; r.b = p.y; r.c = p.z; r.d = q._x; r.e = q._y; r.f = q._z; r.g = q._w; r.h = s.x; r.i = s.y; r.j = s.z; this.updateMatrix(); }
    const ou = this.parent; if (r.ouder !== ou) { r.ouder = ou; this.matrixWorldNeedsUpdate = true; } if (this.matrixWorldNeedsUpdate || dwing) { if (ou === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(ou.matrixWorld, this.matrix); this.matrixWorldNeedsUpdate = false; dwing = true; tel++; }
    const C = this.children; for (let i = 0, n = C.length; i < n; i++) C[i].updateMatrixWorld(dwing); }
  diep = d0; if (wk) wek--; if (tel !== t0 && r.wak !== Infinity) r.wak = nr; };
// mensen, dieren en vogels hebben elk tientallen botten. Wie achter je staat of buiten de kijker valt, rekenen we maar om de vijf beelden helemaal door
const KK = { x: 0, z: 0, fx: 0, fz: 0, t: 0, aan: false }, kd = new THREE.Vector3(); const buitenBeeld = e => { if (!KK.aan) return false; const x = e[12] - KK.x, z = e[14] - KK.z, v = x * KK.fx + z * KK.fz; return v < -5 || Math.abs(x * KK.fz - z * KK.fx) > Math.max(0, v) * KK.t + 5; };
/** staat dit lijf (met deze matrix) buiten beeld of helemaal achter een huis? Dan hoeft zijn houding niet elk beeld opnieuw */
const nietTeZien = zicht.f = (e, hoog = 1) => { if (!VOL || !KK.aan) return false; if (buitenBeeld(e)) return true; const x = e[12] - KK.x, z = e[14] - KK.z; return x * x + z * z > 150 && muurAan() && achterMuur(e[12], e[13] + hoog * .5, e[14], hoog * .62); };
const kijkt = cam => { const e = cam.matrixWorld.elements; cam.getWorldDirection(kd); const l = Math.hypot(kd.x, kd.z); if (!(KK.aan = !!cam.isPerspectiveCamera && l > .8)) return; KK.x = e[12]; KK.z = e[14]; KK.fx = kd.x / l; KK.fz = kd.z / l; KK.t = Math.tan(cam.fov * .00873) * cam.aspect / l + .06; };
/** staat dit al een tijdje stil, met alles eraan? Dan mag zijn schaduw bewaard blijven (vastschaduw.js) */
export const stilStaat = o => { const r = o.stand_; return !!r && r.wak !== Infinity && nr - r.wak > 40; };
/** alleen het grote beeld van de wereld wordt gesnoeid, niet de spiegeling of een foto */
export const snoeit = () => kortAan;
/** dit gaat zo bewegen: elk beeld meenemen */
export const wakker = o => { if (o) stand(o).wak = Infinity; };
const vlug = P.updateMatrixWorld;
// De wereld is één groep met zevenduizend dingen, waarvan er een paar honderd aan staan. Bij het tekenen krijgt de videokaart alleen die te zien; om de paar beelden kijken we wie erbij komt.
let neven_ = false; /** een tussenbeeld, zoals de spiegeling: daarin staan water en grote dingen even uit, dus die mag de korte lijst niet opnieuw maken. Anders viel het water een paar beelden weg */ export const neven = v => { neven_ = v; };
let bak = null, kort = [], sinds = 99, vlag = 0; export const vol = g => { if (VOL) { bak = g; sinds = 99; g.matrixAutoUpdate = false; /* staat op nul en blijft daar. Vroeg iets in de wereld naar zijn plek, dan rekende three deze groep opnieuw uit, en daarmee alle zevenduizend dingen erin */ } };
function tel_(alle) { sinds = 0; vlag++; const L = []; for (let i = 0, n = alle.length; i < n; i++) { const c = alle[i]; if (!c.visible) continue; const r = c.stand_ ?? stand(c); if (r.zicht !== vlag - 1) { r.uit = 1; if (r.wak !== Infinity) r.wak = nr; } r.zicht = vlag; L.push(c); } kort = L; }
/** wordt de korte lijst bij het volgende beeld opnieuw gemaakt? Alleen dan kan er in de wereld iets bij komen */
export const straks = g => !bak || g !== bak || nr < 41 || sinds >= 3 || g.children.length !== lang;
export function dun(ren, wereld) { if (!VOL) return; const echt = ren.render; ren.render = function (sc, cam) { if (sc !== wereld || !bak || nr < 40) return echt.call(this, sc, cam); kijkt(cam); const alle = bak.children; if (!neven_ && (++sinds > 3 || alle.length !== lang)) { tel_(alle); lang = alle.length; } const L = kort, n = L.length; bak.children = L;
  kortAan = true; try { echt.call(this, sc, cam); } finally { kortAan = false; KK.aan = false; bak.children = alle; if (L.length > n) alle.push(...L.splice(n)); } }; }
let lang = -1, kortAan = false;
export function spaar(scene) { let n = 0; if (VOL) scene.matrixAutoUpdate = false; /* de scène zelf staat altijd op nul. Rekende hij zichzelf elk beeld uit, dan dwong hij alles eronder tot hetzelfde en sliep er nooit iets */ scene.updateMatrixWorld = function (dwing) { nr++; wek = diep = 0; binnen = n++ > 30; /* de eerste beelden alles, dan staat alles op zijn plek */ try { reken.call(this, dwing); } finally { binnen = false; } }; }
