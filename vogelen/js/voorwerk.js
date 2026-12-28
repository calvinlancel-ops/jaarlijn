// Rekenwerk aan het landschap dat elke keer hetzelfde uitkomt, staat kant-en-klaar in media: de hoogte en het gebied van elk rasterpunt (land.txt),
// en waar je tegenaan loopt en waar vogels omheen vliegen (vast_l.txt en vast_m.txt, licht en mooi). gereedschap/voorwerk.mjs maakt die bestanden.
// Klopt een bestand niet met de wereld die er staat, of komt het niet binnen, dan rekent het spel het zelf uit, net als vroeger.
import { LICHT, VOL } from './stand.js';
export const klaar = { land: null, vast: null }, maak = globalThis.__vw ?? null; // maak: het gereedschap leest mee
/** base64 → bytes; zonder terugroep per teken, dat scheelt een halve seconde op het hele laden */
export function bytes(s) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const t = atob(s), n = t.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = t.charCodeAt(i); return u; }
async function pak(f) { const r = await fetch(new URL('../media/w/' + f, import.meta.url)); if (!r.ok) throw r.status; const u = await new Response(new Blob([bytes(await r.text())]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(), n = new Uint32Array(u, 0, 1)[0], k = JSON.parse(new TextDecoder().decode(new Uint8Array(u, 4, n))), uit = { ...k }; let o = 4 + n; for (const [naam, lang] of k.deel) { uit[naam] = new Uint8Array(u, o, lang); o += lang; } return uit; }
let bezig = null;
/** haalt op wat er klaarligt; duurt dat te lang, dan gaat het spel zonder verder */
export const haal = () => bezig ??= Promise.race([Promise.all([maak?.land ? 0 : pak('land.txt').then(q => klaar.land = q).catch(() => { }), maak?.vast || !VOL ? 0 : pak(LICHT ? 'vast_l.txt' : 'vast_m.txt').then(q => klaar.vast = q).catch(() => { })]), new Promise(r => setTimeout(r, 12000))]);
const zz = v => v >>> 1 ^ -(v & 1); // 0 1 2 3 → 0 -1 1 -2
/** het hoogteraster: alleen de punten die echt gerekend zijn (M: welke), in millimeters, elk als verschil met de vorige twee */
export function land(H, ZV, M, namen) { const q = klaar.land; if (!q || q.n !== H.length) return false; const { masker: m, h0, h1, h2, zv, gebied } = q; let k = 0, a = 0, b = 0; for (let i = 0; i < H.length; i++) { const f = m[i >> 3] >> (i & 7) & 1; M[i] = f; if (!f) continue; const v = 2 * a - b + zz(h0[k] | h1[k] << 8 | h2[k] << 16); b = a; a = v; H[i] = v / 1000; ZV[i] = gebied[zv[k]]; k++; } klaar.land = null; return k === h0.length; }
/** staat alles waar het stond toen het bestand gemaakt werd? */
export const keur = () => { let h = 2166136261, n = 0; return { zet(v) { h = Math.imul(h ^ (v * 50 + .5 | 0), 16777619); n++; }, leeg() { h = 2166136261; n = 0; }, get s() { return (h >>> 0) + '.' + n; } }; };
/** de botsvakjes: per vak van 16 meter een rij [x, z, onder, boven, bron] en waar elk vakje van twee meter begint */
export function vakjes(q, v) { const K = new Int32Array(q.cel.slice().buffer), { c, x, z, o0, o1, d, b0, b1, b2 } = q; let p = 0, k = 0, n = 0; for (let i = 0; i < K.length; i += 2) { k += K[i]; const N = K[i + 1], L = new Float32Array(N * 5), vak = new Uint16Array(65), X = Math.floor(k / 1024 + .5) * 16, Z = (k - Math.floor(k / 1024 + .5) * 1024) * 16; let u = 0, o = 0, b = 0, w = 0; for (let j = 0; j < N; j++, p++) { const t = u + c[p]; while (w <= t) vak[w++] = j; u = t; o += zz(o0[p] | o1[p] << 8); b += zz(b0[p] | b1[p] << 8 | b2[p] << 16); const a = j * 5; L[a] = X + (t >> 3) * 2 + (x[p] + .5) / 32; L[a + 1] = Z + (t & 7) * 2 + (z[p] + .5) / 32; L[a + 2] = o / 50; L[a + 3] = (o + d[p]) / 50; L[a + 4] = b; } while (w < 65) vak[w++] = N; v.set(k, { L, vak }); n += N; } return n; }
/** hoe hoog alles is waar een vogel omheen moet, in blokken van 64 bij 64 meter */
export function lucht(q, v, leeg) { const K = new Int32Array(q.blok.slice().buffer), { l0, l1 } = q; let p = 0; for (const k of K) { const b = new Int16Array(4096); let a = leeg; for (let i = 0; i < 4096; i++, p++) { a = a + (l0[p] | l1[p] << 8) << 16 >> 16; b[i] = a; } v.set(k, b); } }
