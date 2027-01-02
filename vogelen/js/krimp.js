// Vormen inpakken: richting en kleur van elk hoekpunt in kleine getallen, gelijke hoekpunten maar één keer, en het werkgeheugen vrijgeven zodra de videokaart zijn eigen kopie heeft.
// Zo kost de wereld honderden megabytes minder. Alleen voor vaste, samengevoegde vormen (punt, richting en kleur); de rest blijft zoals het is.
import * as THREE from '../vendor/three.module.min.js';
import { enkel } from './lui.js'; import { wandel } from './wandel.js';
import { dekvlak, dekDeel, dikker } from './sneeuw.js';
const PP = new THREE.Vector3(), klaar = new WeakSet(), LEEG = { a: globalThis.leegbak ?? new Float32Array(0) }, DICHT = { set() { globalThis.leegproef?.(this); }, get: () => false, configurable: true }, los = function () { this.array = LEEG.a; Object.defineProperty(this, 'needsUpdate', DICHT); /* wat leeg is mag nooit opnieuw verstuurd worden: dan weigert de tekenaar elk beeld dat erna komt */ }, HAP = 6000;
const DEEL = { position: 3, normal: 3, color: 3, uv: 2 }, vast = g => { const a = g.attributes, k = Object.keys(a); return a.position && a.normal && !g.groups.length && g.drawRange.count === Infinity && !g.morphAttributes.position && k.every(n => a[n].isBufferAttribute && !a[n].isInstancedBufferAttribute && a[n].itemSize === DEEL[n] && a[n].array instanceof Float32Array && a[n].usage === THREE.StaticDrawUsage && !a[n].version); };
let tab = new Int32Array(1 << 16);
/** pakt één vorm in, in hapjes: na elk hapje mag er iets anders tussendoor. o: { fijn: lak spiegelt, dus een fijnere richting; houd: de vorm wordt later nog gelezen } */
export function* pak(g, { fijn = false, houd = false } = {}) {
  if (klaar.has(g)) return; klaar.add(g); if (!vast(g)) return; const p = g.attributes.position, N = p.count, n = g.attributes.normal.array, c = g.attributes.color?.array; if (N < 300) { if (dekvlak) g.setAttribute('aSn', new THREE.BufferAttribute(dekvlak(p.array, n, g.index?.array), 1, true)); return; }
  let goed = !!c; if (c) for (let i = 0; i < c.length; i++) if (!(c[i] >= 0 && c[i] <= 1)) { goed = false; break; }
  const D = fijn ? new Int16Array(N * 4) : new Int8Array(N * 4), m = fijn ? 32767 : 127, K = goed ? new Uint16Array(N * 4) : null, P = p.array, dek = dekvlak ? yield* dekDeel(P, n, g.index?.array) : null; /* waar er sneeuw op blijft liggen: in het vierde getal van de richting, dat was leeg */
  for (let i = 0; i < N; i++) { const a = i * 3, b = i * 4; for (let k = 0; k < 3; k++) { const v = n[a + k] * m; D[b + k] = v > m ? m : v < -m ? -m : v < 0 ? v - .5 : v + .5; if (K) K[b + k] = c[a + k] * 65535 + .5; } if (dek) D[b + 3] = dek[i] / 255 * m; if (i % HAP === HAP - 1) yield; }
  let d = D, kl = K, pp = P, V = N, wissel = null;
  if (K && !g.index && !g.attributes.uv) { // gelijke hoekpunten samen
    const U = new Uint32Array(P.buffer, P.byteOffset, N * 3), H = new Int32Array(D.buffer), C = new Uint32Array(K.buffer), h2 = fijn ? 2 : 1, ix = new Uint32Array(N), eerst = new Uint32Array(N); let S = 1 << 12; while (S < N * 1.6) S <<= 1; let T = tab.length >= S && !bezet ? tab : new Int32Array(S); if (T !== tab && !bezet) tab = T; const eigen = T === tab; if (eigen) bezet = true; T.fill(0, 0, S); const M = S - 1; let u = 0;
    for (let i = 0; i < N; i++) { const a = i * 3, q = i * h2; let h = Math.imul(U[a], 73856093) ^ Math.imul(U[a + 1], 19349663) ^ Math.imul(U[a + 2], 83492791) ^ Math.imul(H[q], 2654435761) ^ Math.imul(C[i * 2], 1597334677); h = (h ^ h >>> 15) & M;
      for (;;) { const e = T[h]; if (!e) { T[h] = u + 1; eerst[u] = i; ix[i] = u++; break; } const j = eerst[e - 1], b = j * 3, r = j * h2; if (U[a] === U[b] && U[a + 1] === U[b + 1] && U[a + 2] === U[b + 2] && H[q] === H[r] && (h2 === 1 || H[q + 1] === H[r + 1]) && C[i * 2] === C[j * 2] && C[i * 2 + 1] === C[j * 2 + 1]) { ix[i] = e - 1; break; } h = h + 1 & M; } if (i % HAP === HAP - 1) yield; }
    if (eigen) bezet = false; if (u < N * .85) { V = u; pp = new Float32Array(u * 3); d = new D.constructor(u * 4); kl = new Uint16Array(u * 4); const H1 = new Int32Array(d.buffer), C1 = new Uint32Array(kl.buffer); for (let i = 0; i < u; i++) { const j = eerst[i]; pp[i * 3] = P[j * 3]; pp[i * 3 + 1] = P[j * 3 + 1]; pp[i * 3 + 2] = P[j * 3 + 2]; for (let k = 0; k < h2; k++) H1[i * h2 + k] = H[j * h2 + k]; C1[i * 2] = C[j * 2]; C1[i * 2 + 1] = C[j * 2 + 1]; if (i % HAP === HAP - 1) yield; } yield; const i2 = u < 65536 ? new Uint16Array(ix) : ix, p2 = pp; wissel = () => { g.setIndex(new THREE.BufferAttribute(i2, 1)); g.setAttribute('position', new THREE.BufferAttribute(p2, 3)); }; }
  }
  yield; g.boundingSphere ?? g.computeBoundingSphere(); yield; g.boundingBox ?? g.computeBoundingBox(); yield; wissel?.(); /* alles in één beeld verwisselen, anders hoort de richting nog bij andere punten */ const rb = new THREE.InterleavedBuffer(d, 4); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(rb, 3, 0, true)); if (dek) g.setAttribute('aSn', new THREE.InterleavedBufferAttribute(rb, 1, 3, true)); if (K) g.setAttribute('color', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(kl, 4), 3, 0, true));
  if (N > 900 && !houd && !g.userData.bewaar) for (const q of [g.attributes.position, rb, K ? g.attributes.color.data : g.attributes.color, g.attributes.uv, g.index]) if (q) q.onUploadCallback = los;
}
let bezet = false; const alles = f => { while (!f.next().done); };
export const nu = (g, o) => { alles(pak(g, o)); return g; };
// nieuwe vormen in de wereld opzoeken: bij het begin meteen allemaal, daarna in een rij die tussen de beelden door wordt weggewerkt
const RIJ = []; let werk = null, gezien = new WeakSet(); const wens = (o, straal) => ({ fijn: (o.material?.shininess ?? 0) > 50, houd: straal.has(o.geometry) });
/** direct: bij het begin alles binnen kijkafstand van deze plekken [[x, z], …] meteen, de rest achteraf tussen de beelden door */
const VER = 700, dichtbij = (o, L) => { if (L === true) return true; const b = o.boundingSphere ?? (o.geometry.boundingSphere ?? (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere)); PP.copy(b.center).applyMatrix4(o.matrixWorld); return L.some(([x, z]) => Math.hypot(PP.x - x, PP.z - z) < VER + b.radius); };
let straal = new Set(), straalN = -1; const vooraf = W => { const n = W?.muren.length ?? 0; if (n !== straalN) { straalN = n; straal = new Set(W?.muren.map(m => m.geometry)); } for (const c of W?.chunks ?? []) gezien.add(c.geometry); /* de grond verandert nog */ };
const kijkNa = (o, direct, P) => { const g = o.geometry; if (P && o.material) enkel(o); if (o.isMesh && o.material) dikker(o.material); if (P && LUI.size && g && o.material) luiKijk(o, P.x, P.z); if (!g || gezien.has(g)) return; gezien.add(g); if (!o.isMesh || o.isSkinnedMesh || o.userData.v || g.userData.v || klaar.has(g) || !vast(g)) return; if (direct && dichtbij(o, direct)) nu(g, wens(o, straal)); else RIJ.push([g, wens(o, straal)]); };
export function krimp(scene, W, direct = true, P = null) { vooraf(W); scene.traverse(o => kijkNa(o, direct, P)); }
/** af en toe de hele wereld nalopen, in stukjes van een paar honderd dingen per beeld: in één keer was dat elke vier tellen een schokje */
let ronde = null; export function krimpRonde(scene, W, P) { if (ronde) return; vooraf(W); ronde = wandel(scene, o => kijkNa(o, false, P), 500); }
export const nogTe = () => RIJ.length;
export function krimpStap(ms = 1.2) { if (ronde?.()) ronde = null; if (!werk) { const q = RIJ.shift(); if (!q) return; werk = pak(...q); } const t0 = performance.now(); do { if (werk.next().done) { werk = null; return; } } while (performance.now() - t0 < ms); }
/** een plaat die één keer getekend wordt en daarna nooit meer verandert: het doek leegmaken zodra de videokaart hem heeft */
export function eenmalig(t) { t.onUpdate = () => { const v = t.version; setTimeout(() => { if (t.version !== v || t.houd) return; t.onUpdate = null; const c = t.image; if (c?.getContext) c.width = c.height = 1; else if (c?.data) t.source.data = { data: null, width: c.width, height: c.height, depth: c.depth }; }, 900); }; return t; }
/** een plaat die pas getekend wordt als hij nodig is: vlak voor je er bent, of anders bij het eerste beeld waar hij in staat. Zo kost een plek waar je nooit komt niets */
const LUI = new Set(), ZO = [], DEELS = new Map(); let om = 0; /* f mag een function* zijn: dan tekent hij in hapjes tussen de beelden door, en wie hem eerder nodig heeft maakt hem ineens af */
export function luiDoek(b, h, f) {
  const t = new THREE.CanvasTexture(null), bron = t.source, zet = v => Object.defineProperty(bron, 'data', { value: v, writable: true, configurable: true, enumerable: true });
  let c = null, g = null; const begin = () => { if (!c) { c = document.createElement('canvas'); c.width = b; c.height = h; const r = f(c.getContext('2d'), b, h); if (r?.next) g = r; } }, stap = ms => { begin(); const t0 = performance.now(); while (g) { if (g.next().done) g = null; else if (performance.now() - t0 > ms) return false; } return true; };
  const teken = () => { LUI.delete(t); DEELS.delete(t); stap(1e9); const k = c; c = null; zet(k); return k; };
  if (globalThis.velproef) globalThis.velproef(t, b, h, f);
  Object.defineProperty(bron, 'data', { get: teken, set: v => { LUI.delete(t); zet(v); }, configurable: true, enumerable: true }); LUI.add(t); DEELS.set(t, stap); return eenmalig(t);
}
function luiKijk(o, x, z) { // komt deze plaat eraan?
  for (const m of o.material.length ? o.material : [o.material]) for (const t of [m.map, m.emissiveMap, m.alphaMap]) if (t && LUI.has(t) && !ZO.includes(t)) { const b = o.boundingSphere ?? o.geometry.boundingSphere; if (b) PP.copy(b.center).applyMatrix4(o.matrixWorld); else o.getWorldPosition(PP); if (Math.hypot(PP.x - x, PP.z - z) - (b?.radius ?? 0) < 420) ZO.push(t); }
}
/** af en toe eentje klaarzetten op de videokaart, liefst als je stilstaat */
let half = null, zend = null;
// Een plaat van 2048 bij 2048 in één keer naar de videokaart sturen kost tientallen milliseconden. Daarom gaat hij in stroken naar een losse kladplaat, een strook per beeld. Is die vol, dan neemt de videokaart hem zelf in één tik over.
// Heeft iemand de plaat eerder nodig, dan gaat het gewoon ineens en is de kladplaat voor niets geweest
function strook(ren, t) {
  const c = t.image; if (!c?.getContext || c.width * c.height < 4e5 || t.format !== THREE.RGBAFormat || t.type !== THREE.UnsignedByteType || !t.flipY || t.premultiplyAlpha || t.mipmaps?.length) return false; const gl = ren.getContext(), W = c.width, H = c.height, N = Math.max(64, Math.floor(2e5 / W)), k = document.createElement('canvas'), tex = gl.createTexture(); k.width = W; k.height = N;
  ren.state.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, t.colorSpace === THREE.SRGBColorSpace ? gl.SRGB8_ALPHA8 : gl.RGBA8, W, H); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); ren.state.unbindTexture(); zend = { t, c, x: k.getContext('2d', { willReadFrequently: true }), k, y: 0, N, W, H, v: t.version, tex, gl, ren }; return true; }
function zendStap() {
  const { gl, t, c, k, x, W, H, N, ren, tex, v, y } = zend, p = ren.properties.get(t), weg = () => { gl.deleteTexture(tex); zend = null; }; if (gl.isContextLost() || t.version !== v || t.image !== c || c.width !== W || p.__webglTexture) { weg(); return; }
  if (y < H) { const n = Math.min(N, H - y); if (k.height !== n) k.height = n; else x.clearRect(0, 0, W, n); x.drawImage(c, 0, y, W, n, 0, 0, W, n); ren.state.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, H - y - n, W, n, gl.RGBA, gl.UNSIGNED_BYTE, k); ren.state.unbindTexture(); zend.y += n; return; }
  const bron = t.source; bron.dataReady = false; try { ren.initTexture(t); } finally { bron.dataReady = true; } const f = gl.createFramebuffer(); ren.state.bindFramebuffer(gl.READ_FRAMEBUFFER, f); gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); ren.state.bindTexture(gl.TEXTURE_2D, p.__webglTexture); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, H);
  if (t.generateMipmaps && t.minFilter !== THREE.LinearFilter && t.minFilter !== THREE.NearestFilter) gl.generateMipmap(gl.TEXTURE_2D); ren.state.unbindTexture(); ren.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.deleteFramebuffer(f); weg();
}
export function luiStap(ren, stil) { if (zend) { zendStap(); return; } if (half) { if (!LUI.has(half)) half = null; else if (!DEELS.get(half)(1.5)) return; else { const t = half; half = null; om = 0; if (!strook(ren, t)) ren.initTexture(t); return; } } if (!ZO.length || ++om % (stil ? 8 : 40)) return; const t = ZO.shift(); if (LUI.has(t)) half = t; }
export const test = { RIJ, klaar, LEEG, LUI, ZO };
// plant op een doorzichtige ondergrond: de lege punten krijgen de gemiddelde kleur van hun rij in hun eigen vak (kol: aantal vakken naast elkaar), anders trekt er een zwart randje om elk blad. Pas getekend als hij in beeld komt
export function plantTex(w, h, f, kol = 1) {
  const maak = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); f(x, w, h); const a = x.getImageData(0, 0, w, h).data, B = w / kol; c.width = c.height = 1;
    for (let v = 0; v < kol; v++) { const van = v * B * 4, tot = van + B * 4, som = [];
      for (let y = 0; y < h; y++) { const s = [0, 0, 0, .001], o = y * w * 4; for (let i = o + van; i < o + tot; i += 4) if (a[i + 3] > 40) { const q = a[i + 3]; s[0] += a[i] * q; s[1] += a[i + 1] * q; s[2] += a[i + 2] * q; s[3] += q; } som.push(s); }
      let vorig = null; for (let y = 0; y < h; y++) { const s = [0, 0, 0, 0]; for (let k = Math.max(0, y - 9); k <= Math.min(h - 1, y + 9); k++) for (let n = 0; n < 4; n++) s[n] += som[k][n]; if (s[3] > 500) vorig = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; som[y].kl = vorig; } for (let y = h - 1; y >= 0; y--) som[y].kl ? vorig = som[y].kl : som[y].kl = vorig ?? [128, 128, 128];
      for (let y = 0; y < h; y++) { const [r, g, b] = som[y].kl, o = y * w * 4; for (let i = o + van; i < o + tot; i += 4) { const t = Math.min(1, a[i + 3] / 110); if (t < 1) { a[i] = r + (a[i] - r) * t; a[i + 1] = g + (a[i + 1] - g) * t; a[i + 2] = b + (a[i + 2] - b) * t; } } } }
    return new Uint8Array(a.buffer); };
  const t = new THREE.DataTexture(null, w, h), bron = t.source, zet = v => Object.defineProperty(bron, 'data', { value: v, writable: true, configurable: true, enumerable: true }); Object.defineProperty(bron, 'data', { get: () => { const v = { data: maak(), width: w, height: h }; zet(v); return v; }, set: zet, configurable: true, enumerable: true });
  t.colorSpace = THREE.SRGBColorSpace; t.flipY = true; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.version++; return eenmalig(t); }
