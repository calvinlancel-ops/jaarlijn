// Personages praten hardop: ingesproken zinnen met een eigen stem per persoon. Is iets niet ingesproken, dan de Nederlandse stem van je toestel, en anders een zacht gemompel met de klinkers uit de tekst.
import * as geluid from './audio.js';
import { Lippen } from './lippen.js';
export let lip = null; // de mondstanden bij wat er nu gezegd wordt
export let mag = () => true; export const zetMag = f => mag = f;
export let belt = 0; export const zetBelt = f => belt = f; // word je gebeld, dan houden de radio en voorbijgangers even hun mond
const S = self.speechSynthesis, U = self.SpeechSynthesisUtterance; let stemmen = [], nu = null, kapot = 0;
const laad = () => { try { stemmen = S?.getVoices().filter(v => /^nl/i.test(v.lang)) ?? []; } catch { stemmen = []; } }; laad(); try { S?.addEventListener?.('voiceschanged', laad); } catch { }
const VROUW = /ellen|claire|femke|flo|lotte|fenna|colette|maartje|dena|google nederlands|female|shelley|sandy|grandma/i, MAN = /xander|frank|ruben|maarten|arnaud|\bmale|eddy|reed|rocko|grandpa/i;
// v = vrouw; toon en tempo per persoon
const WIE = { Riet: [1, .88, .92], Harm: [0, .74, .9], Samira: [1, 1.14, 1.04], Bram: [0, 1.18, 1.14], 'Ilse van Loon': [1, 1, 1], Winston: [0, .62, .87], Kees: [0, .84, .86], Jolanda: [1, 1.06, 1.08], Henk: [0, .8, 1.02], Vogelnieuws: [1, .96, 1.06], Beller: [0, 1.04, 1.06], Reclame: [0, 1.12, 1.18], 'Evert Kramer': [0, .78, .9], Rutger: [0, .96, 1.1], Teun: [0, .7, .86] };
const wie = (naam, nr) => WIE[naam] ?? [nr > 3 ? 1 : 0, .85 + [...naam].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) % 7 * .05 + .1, 1];
// iPhone: de stem doet het pas als hij een keer na een tik begonnen is
export function klaar() { setTimeout(lijst, 5000); if (!S || !U || !mag() || kapot > 1) return; laad(); try { const u = new U(' '); u.volume = 0; u.lang = 'nl-NL'; S.speak(u); } catch { } }
export function zwijg() { lip?.stop(); const n = nu; nu = null; if (!n) return; if (n.u) { try { S.cancel(); } catch { } } n.g?.gain.setTargetAtTime(0, n.g.context.currentTime, .03); clearTimeout(n.t); n.af?.(); }
// ───── ingesproken zinnen ─────
// Bijna alles wat iemand zegt is vooraf ingesproken, met een eigen stem per persoon (gereedschap/spreek.py en stempak.py). lijst.txt: sleutel → [pakket, begin, lengte, duur, stiltes]. Zinnen met een wisselende vogelnaam worden uit losse stukken aaneengezet
let L = null, lijstP = null; const pak = new Map(), klank = new Map(), beperk = (m, n) => { while (m.size > n) m.delete(m.keys().next().value); }, som = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193); return h >>> 0; };
export const lijst = () => lijstP ??= fetch('media/s/lijst.txt', { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(j => L = j).catch(() => { setTimeout(() => lijstP = null, 30000); return null; });
const WOORD = /[\p{L}\p{N}]+(?:[’'‘][\p{L}\p{N}]+)*/gu, kaal = w => w.toLowerCase().replace(/[’'‘]/g, '');
/** tekst → stukken die ingesproken zijn: [gegevens, eerste letter, laatste letter], of null als er iets ontbreekt */
export function delen(wie, tekst) { const W = [...tekst.normalize('NFC').matchAll(WOORD)].map(m => [kaal(m[0]), m.index, m.index + m[0].length]), dood = new Set(); if (!W.length || !L) return null;
  const ga = i => { if (i >= W.length) return []; if (dood.has(i)) return null; for (let j = Math.min(W.length, i + 90); j > i; j--) { const e = L.k[som(wie + '|' + W.slice(i, j).map(w => w[0]).join(' ')).toString(36)]; if (!e) continue; const r = ga(j); if (r) return [[e, W[i][1], W[j - 1][2]], ...r]; } dood.add(i); return null; }; return ga(0); }
function pakket(n) { let p = pak.get(n); if (p) { pak.delete(n); pak.set(n, p); return p; } p = fetch(`media/s/s${String(n).padStart(2, '0')}.mp3`, { cache: 'no-cache' } /* een oud pakket past niet bij een nieuwe lijst */).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }); p.catch(() => setTimeout(() => pak.delete(n), 8000)); pak.set(n, p); beperk(pak, 5); return p; }
function haal(c, [n, a, l]) { const id = n + ':' + a; let p = klank.get(id); if (p) return p; p = pakket(n).then(b => new Promise((ja, nee) => { const q = c.decodeAudioData(b.slice(a, a + l), ja, nee); q?.catch?.(() => { }); })); klank.set(id, p); p.catch(() => klank.delete(id)); beperk(klank, 24); return p; }
// wie geen eigen stem heeft krijgt er een uit de voorraad, met een eigen hoogte
function stemVan(naam, nr, o) { if (L.s.includes(naam)) return [naam, 1]; const h = som(naam), v = o.kind || nr > 3, straat = /^voorbij/.test(naam); return [(v ? 'v' : 'm') + (straat && h & 1 ? '2' : ''), o.kind ? 1.24 : .93 + (h >>> 3) % 8 * .02]; }
async function spreek(h, l, schoon, naam, nr, o, klaar, anders) {
  const k = geluid.keten(), c = k?.ctx; if (!c || c.state !== 'running') return anders(); await Promise.race([lijst(), new Promise(r => setTimeout(r, 2500))]); if (nu !== h) return; if (!L) return anders();
  const [wie, r] = stemVan(naam, nr, o), D = delen(wie, schoon); if (!D) { if (MIS.length < 60) MIS.push([wie, schoon]); return anders(); } let B; try { B = await Promise.race([Promise.all(D.map(d => haal(c, d[0]))), new Promise((_, nee) => setTimeout(nee, 5000))]); } catch { return nu === h && anders(); } if (nu !== h) return;
  const g = h.g = c.createGain(); g.gain.value = (o.hard ?? 1) * HARD; let uit = g; if (o.radio) { const a = c.createBiquadFilter(), b = c.createBiquadFilter(); a.type = 'highpass'; a.frequency.value = 260; b.type = 'lowpass'; b.frequency.value = 3900; g.connect(a).connect(b); uit = b; } uit.connect(k.uit);
  let t = c.currentTime + .04; const op = performance.now() / 1000 - c.currentTime + (c.outputLatency || 0), M = []; D.forEach(([e, i0, i1], n) => { const s = c.createBufferSource(), d = B[n].duration / r; s.buffer = B[n]; s.playbackRate.value = r; s.connect(g); s.start(t); M.push(...merken(l, i0, i1, t + op + .06 / r, e[3] / 100 / r - .15 / r, (e[4] ?? []).map(x => x / 100 / r))); t += d + (n < D.length - 1 ? /[.!?…]/.test(schoon.slice(i1, D[n + 1][1])) ? .13 : -.03 : 0); if (n === D.length - 1) s.onended = () => { uit.disconnect(); if (nu === h) klaar(); }; });
  l.vast(M.sort((a, b) => a[1] - b[1])); h.t = setTimeout(() => nu === h && klaar(), (t - c.currentTime) * 1000 + 700); const e = D.at(-1)[0]; if (e[1] > 3e5 && e[0] + 1 < L.n) pakket(e[0] + 1).catch(() => { });
}
/** waar in de tijd zit welke letter? De stiltes in de opname horen bij de punten en komma's in de tekst */
function merken(l, i0, i1, t0, d, S) { const u0 = l.waar(i0), u1 = l.waar(i1), k = d / Math.max(.05, u1 - u0), M = [[i0, t0]]; let q = 0; l.L.forEach(([soort, i], n) => { if (i <= i0 || i >= i1 || soort !== 'punt' && soort !== 'komma') return; const te = (l.T[n] - u0) * k; let b = -1, bd = .6; for (let j = q; j < S.length; j += 2) { const v = Math.abs(S[j] - te); if (v < bd) { bd = v; b = j; } } if (b >= 0) { q = b + 2; M.push([i, t0 + S[b] - .06], [l.L[n + 1]?.[1] ?? i + 1, t0 + S[b] + S[b + 1] - .06]); } }); M.push([i1, t0 + d]); return M; }
const HARD = 1.15, MIS = [];
export function zeg(tekst, naam, nr, af, o = {}) {
  if (belt && !o.bel && (o.hard || o.radio)) { af?.(); return; } zwijg(); const [v, toon, tempo] = wie(naam, nr), schoon = tekst.replace(/[“”«»]/g, '').replace(/…/g, '...'); lip = new Lippen(schoon, tempo); const l = lip; if (!mag() || !geluid.aan) { l.begin(); af?.(); return; } const h = nu = { af: () => { h.af = null; af?.(); } }, klaar = () => { if (nu === h) nu = null; clearTimeout(h.t); l.stop(); h.af?.(); };
  spreek(h, l, schoon, naam, nr, o, klaar, () => toestel(h, l, schoon, naam, v, toon, tempo, klaar)).catch(() => nu === h && toestel(h, l, schoon, naam, v, toon, tempo, klaar));
}
// niet ingesproken: de stem van het toestel zelf. Zijn er meer, dan krijgt iedereen zijn eigen; de natuurlijke stemmen gaan voor
function toestel(h, l, schoon, naam, v, toon, tempo, klaar_) {
  if (S && U && stemmen.length && kapot < 2) { try {
    const past = stemmen.filter(s => (v ? VROUW : MAN).test(s.name) && !/compact/i.test(s.voiceURI)), mooi = past.filter(s => /natural|online|neural|enhanced|premium/i.test(s.name + s.voiceURI)), K = mooi.length ? mooi : past, goed = K[som(naam) % Math.max(1, K.length)], st = goed ?? stemmen[0], u = new U(schoon); u.voice = st; u.lang = st.lang; u.rate = tempo; u.pitch = Math.min(2, Math.max(.1, goed ? toon : toon * (v ? 1.35 : .62))); u.volume = .95; h.u = u; let gestart = false;
    u.onstart = () => { gestart = true; kapot = 0; l.stemt = 1; l.begin(); }; u.onboundary = e => { if (e.name !== 'sentence' && e.charIndex >= 0) l.merk(e.charIndex); }; u.onend = klaar_; u.onerror = e => { if (nu === h && !['interrupted', 'canceled'].includes(e.error)) { kapot++; mompel(schoon, v, toon, h, klaar_, l); } }; S.cancel(); S.speak(u); h.t = setTimeout(() => { if (nu === h && !gestart && !S.speaking) { kapot++; h.u = null; try { S.cancel(); } catch { } mompel(schoon, v, toon, h, klaar_, l); } }, 1300); return;
  } catch { kapot++; } }
  mompel(schoon, v, toon, h, klaar_, l);
}
const KLINK = { a: [800, 1250], e: [480, 1900], i: [310, 2200], o: [480, 850], u: [340, 1500], y: [330, 2000] };
function mompel(tekst, v, toon, h, klaar, l) {
  const k = geluid.keten(); if (!k || k.ctx.state !== 'running') { l.begin(); h.t = setTimeout(klaar, 400); return; } const c = k.ctx, uit = h.g = c.createGain(), f0 = (v ? 205 : 112) * (.75 + toon * .28), o = c.createOscillator(), F = [0, 1].map(i => { const b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.Q.value = i ? 9 : 6; g.gain.value = i ? .5 : 1; o.connect(b).connect(g).connect(uit); return b; }); o.type = 'sawtooth'; uit.gain.value = 0; uit.connect(k.uit);
  let t = c.currentTime + .05; const t0 = t, D = tekst.toLowerCase().match(/[aeiouyëéèï]+|[.!?…]|,|\s+|[^aeiouy.,!?…\s]+/g) ?? [], vraag = /\?/.test(tekst), tot = Math.max(1, tekst.length);
  let n = 0; const M = [], op = performance.now() / 1000 - c.currentTime; for (const s of D) { if (!/\s/.test(s)) M.push([n, t + op]); n += s.length; if (/[.!?…]/.test(s)) { t += .26; continue; } if (s === ',') { t += .13; continue; } if (/\s/.test(s)) { t += .025; continue; } const q = KLINK[s.normalize('NFD')[0]]; if (!q) { t += .028; continue; } const d = s.length > 1 ? .15 : .095, p = f0 * (1.1 - .22 * n / tot + (vraag && n / tot > .8 ? .3 : 0) + (Math.random() - .5) * .16); o.frequency.setTargetAtTime(p, t, .02); F.forEach((b, i) => b.frequency.setTargetAtTime(q[i] * (v ? 1.15 : 1), t, .015)); uit.gain.setTargetAtTime(.34, t, .012); uit.gain.setTargetAtTime(.03, t + d * .75, .018); t += d; if (t - t0 > 14) break; }
  M.push([n + 1, t + op]); l.vast(M); uit.gain.setTargetAtTime(0, t, .04); o.start(t0); o.stop(t + .3); o.onended = () => uit.disconnect(); h.t = setTimeout(klaar, (t - c.currentTime) * 1000 + 60);
}
export const stand = () => ({ stemmen: stemmen.map(s => s.name), kapot, praat: !!nu }), test = { stemVan, haal, delen, MIS, get L() { return L; }, get nu() { return nu; } };
