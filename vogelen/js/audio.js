import { KLANK } from './klank.js';
// Vogelzang uit de synthesizer. Notatie per soort:
//   3300:.1        toon van .1 s         3300>4200:.1   glijdende toon
//   2400~300:.2@30 triller (±300 Hz, 30×/s)   _.1  stilte     (…)*4  herhalen
//   voorvoegsel w = rauwer (zaagtand), n = ruis
let ctx, uit, ruis, omg = {}; export let aan = true;
export function start() {
  if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => { }); hou(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } // iPhone: ook te horen met het schuifje op stil
  ctx = new A(); ctx.resume?.().catch?.(() => { }); hou(); const comp = ctx.createDynamicsCompressor(); uit = ctx.createGain(); uit.gain.value = aan ? .9 : 0; uit.connect(comp); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .22; comp.connect(ctx.destination); galm();
  ruis = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = ruis.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  for (const [k, f, q, t] of [['wind', 380, .4, 'lowpass'], ['zee', 520, .3, 'lowpass'], ['blad', 2600, .4, 'bandpass'], ['krekel', 5200, 14, 'bandpass'], ['regen', 3400, .35, 'bandpass'], ['dak', 620, .8, 'bandpass']]) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruis; s.loop = true; b.type = t; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(uit); s.start(); omg[k] = g; }
}
// Een stil geluidje dat blijft lopen houdt op oudere iPhones de luidspreker open
let stilte; function hou() { if (navigator.audioSession || !/iP(hone|ad|od)|Macintosh.*Mobile/.test(navigator.userAgent)) return; if (!stilte) { stilte = new Audio('media/stil.mp3'); stilte.loop = true; stilte.setAttribute('playsinline', ''); } if (stilte.paused && aan) stilte.play().catch(() => { }); }
for (const n of ['touchend', 'click', 'keydown']) addEventListener(n, () => { if (ctx && (ctx.state !== 'running' || stilte?.paused)) start(); }, { passive: true, capture: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) { stilte?.pause(); ctx?.suspend?.().catch?.(() => { }); } else if (ctx) start(); });
export const keten = () => ctx && { ctx, uit, zaal };
export const staat = () => ctx?.state ?? 'uit';
// nagalm van bos en verte
let zaal; function galm() { const n = ctx.sampleRate * 1.1 | 0, b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const t = i / n, w = (Math.random() * 2 - 1) * (1 - t) ** 3.2 * (Math.random() < .25 + t ? 1 : .2); l += (w - l) * (.75 - t * .5); d[i] = l * .5; } } const c = ctx.createConvolver(); c.buffer = b; zaal = ctx.createGain(); zaal.connect(c).connect(uit); }
export function zet(v) { aan = v; if (!v) stilte?.pause(); else hou(); if (uit) uit.gain.setTargetAtTime(v ? .9 : 0, ctx.currentTime, .05); }
let vlaag = 1; export function omgeving(o) { if (!ctx) return; vlaag += (.35 + Math.random() * 1.3 - vlaag) * .35; for (const k in omg) omg[k].gain.setTargetAtTime((o[k] ?? 0) * (k === 'wind' || k === 'blad' ? vlaag : 1), ctx.currentTime, 1.1); }
export function donder(ver) { if (!ctx || !aan || ctx.state !== 'running') return; const t = ctx.currentTime, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), v = .55 * (1 - ver * .65); s.buffer = ruis; s.loop = true; s.playbackRate.value = .5; b.type = 'lowpass'; b.frequency.setValueAtTime(900 - 650 * ver, t); b.frequency.exponentialRampToValueAtTime(70, t + 4.5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .08 + ver * .5); for (let i = 1; i < 6; i++) g.gain.linearRampToValueAtTime(v * (1 - i / 6) * (.4 + Math.random() * .8), t + .4 + i * .7); g.gain.linearRampToValueAtTime(0, t + 5.4); s.connect(b).connect(g).connect(uit); s.start(); s.stop(t + 5.6); }
const memo = new Map();
function ontleed(s) {
  if (memo.has(s)) return memo.get(s); let i = 0; const T = s.match(/\(|\)\*\d+|[^\s()]+/g);
  const f = () => { const o = []; while (i < T.length) { const t = T[i++]; if (t === '(') { const g = f(), n = +T[i - 1].slice(2); for (let k = 0; k < n; k++) o.push(...g); } else if (t[0] === ')') return o; else if (t[0] === '_') o.push({ p: +t.slice(1) }); else { const m = t.match(/^([wn]?)(\d+)(?:>(\d+))?(?:~(\d+))?:([\d.]+)(?:@(\d+))?$/); if (m) o.push({ w: m[1], a: +m[2], b: +(m[3] ?? m[2]), tr: +(m[4] ?? 0), d: +m[5], r: +(m[6] ?? 0) }); } } return o; };
  const r = f(); memo.set(s, r); return r;
}
export const duur = s => ontleed(s).reduce((a, n) => a + (n.p ?? n.d), 0);
// pan -1…1, vol 0…1; ver = hoge tonen gedempt
export function zing(song, vol = 1, pan = 0, ver = 0) {
  if (!ctx || !aan || ctx.state !== 'running') return 0; const g = ctx.createGain(), l = ctx.createBiquadFilter(); g.gain.value = vol * .32; l.type = 'lowpass'; l.frequency.value = 11000 - ver * 7000; g.connect(l); let e = l; if (ctx.createStereoPanner) { e = ctx.createStereoPanner(); e.pan.value = pan; l.connect(e); } e.connect(uit);
  let t = ctx.currentTime + .03; const v = .97 + Math.random() * .06;
  for (const n of ontleed(song)) {
    if (n.p !== undefined) { t += n.p; continue; } const h = ctx.createGain(), at = Math.min(.018, n.d * .25), q = n.w === 'n' ? .8 : n.w === 'w' ? .28 : .6; h.gain.setValueAtTime(0, t); h.gain.linearRampToValueAtTime(q, t + at); h.gain.setValueAtTime(q, t + n.d * .6); h.gain.linearRampToValueAtTime(0, t + n.d); h.connect(g);
    if (n.w === 'n') { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = ruis; b.type = 'bandpass'; b.frequency.value = n.a; b.Q.value = 2.2; s.connect(b).connect(h); s.start(t, Math.random() * 2, n.d + .02); }
    else { const o = ctx.createOscillator(); o.type = n.w === 'w' ? 'sawtooth' : 'sine'; o.frequency.setValueAtTime(n.a * v, t); if (n.b !== n.a) o.frequency.exponentialRampToValueAtTime(n.b * v, t + n.d); if (n.tr) { const m = ctx.createOscillator(), k = ctx.createGain(); m.frequency.value = n.r || 25; k.gain.value = n.tr; m.connect(k).connect(o.frequency); m.start(t); m.stop(t + n.d); } if (n.w === 'w') { const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = n.a * 3.5; o.connect(b).connect(h); } else o.connect(h); o.start(t); o.stop(t + n.d + .02); }
    t += n.d;
  }
  setTimeout(() => e.disconnect(), (t - ctx.currentTime + 1) * 1000); return t - ctx.currentTime;
}
// ───── echte opnamen (zelfde als in de quiz) ─────
const pak = new Map(), klank = new Map(); // pakketten en gedecodeerde fragmenten, elk met een maximum
const beperk = (m, n) => { while (m.size > n) m.delete(m.keys().next().value); };
function pakket(n) { let p = pak.get(n); if (p) { pak.delete(n); pak.set(n, p); return p; } p = fetch(`media/g${String(n).padStart(2, '0')}.mp3`).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }); p.catch(() => setTimeout(() => pak.delete(n), 20000)); pak.set(n, p); beperk(pak, 7); return p; }
export const klanken = sp => KLANK[sp.id] ?? [], heeft = sp => !!KLANK[sp.id];
const laadEen = (sp, i) => { const id = sp.id + i, k = klank.get(id); if (k) { klank.delete(id); klank.set(id, k); return k; } const [, n, a, l] = KLANK[sp.id][i], e = { b: null, fout: false }; klank.set(id, e); beperk(klank, 48); e.p = pakket(n).then(b => new Promise((ja, nee) => { const p = ctx.decodeAudioData(b.slice(a, a + l), ja, nee); p?.catch?.(() => { }); })).then(b => { e.b = b; }, () => { e.fout = true; setTimeout(() => klank.delete(id), 20000); }); return e; };
export function laad(sp) { if (ctx && KLANK[sp.id]) KLANK[sp.id].forEach((_, i) => laadEen(sp, i)); }
const kiesKlank = (sp, soort) => { const L = klanken(sp), g = L.map((k, i) => i).filter(i => L[i][0] === soort), a = g.length ? g : L.map((_, i) => i); return a[Math.random() * a.length | 0]; };
// Welk stuk van de opname? Zang: hele strofen, tot een zin compleet is. Roep: één of twee korte roepjes
function stuk(S, soort, D) { const n = S.length / 2; let i = Math.random() * n | 0, a = S[i * 2] / 100, e = a + S[i * 2 + 1] / 100; if (soort === 'z') { while (e - a < 2.2 && i + 1 < n && S[i * 2 + 2] / 100 - e < 1.6) { i++; e = (S[i * 2] + S[i * 2 + 1]) / 100; } while (e - a < 1.6 && i > 0 && i * 2 < S.length) { const p = S.findIndex((v, q) => q % 2 === 0 && v / 100 === a) - 2; if (p < 0) break; a = S[p] / 100; } } else { if (e - a < .5 && i + 1 < n && Math.random() < .6 && S[i * 2 + 2] / 100 - e < 1) { i++; e = (S[i * 2] + S[i * 2 + 1]) / 100; } e = Math.min(e, a + 2.4); } return [Math.max(0, a), Math.min(D, e + .05) - Math.max(0, a)]; }
const actief = new Set(); export const stemmen = () => actief.size;
// p: { vol, pan, ver, wet }; v = de vogel, zodat het geluid meedraait als jij draait of loopt. Geeft de duur terug
export function vogel(sp, soort, p, v = null, lang = 6) {
  if (!ctx || !aan || ctx.state !== 'running') return 0; if (!KLANK[sp.id]) return zing(sp.song, p.vol * .8, p.pan, p.ver); const i = kiesKlank(sp, soort), e = laadEen(sp, i); if (e.fout) return zing(sp.song, p.vol * .8, p.pan, p.ver); if (!e.b) return 0;
  const [a, d0] = lang > 8 ? [0, e.b.duration] : stuk(KLANK[sp.id][i][7], soort, e.b.duration), d = Math.min(d0, lang), t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createGain(), g = ctx.createGain(), l = ctx.createBiquadFilter(), w = ctx.createGain(); s.buffer = e.b; s.playbackRate.value = v ? .985 + (v.toon ??= Math.random()) * .03 : 1; l.type = 'lowpass'; let u = null; if (ctx.createStereoPanner) u = ctx.createStereoPanner();
  f.gain.setValueAtTime(0, t); f.gain.linearRampToValueAtTime(1, t + .025); f.gain.setValueAtTime(1, t + Math.max(.03, d - .16)); f.gain.linearRampToValueAtTime(0, t + d); s.connect(f).connect(l).connect(g); if (u) g.connect(u).connect(uit); else g.connect(uit); g.connect(w).connect(zaal); const h = { v, g, l, u, w }; zetStem(h, p, 0); s.start(t, a, d + .02); actief.add(h); speelt = s; s.onended = () => { actief.delete(h); for (const q of [g, w, u]) q?.disconnect(); }; return d;
}
function zetStem(h, p, k) { const t = ctx.currentTime, z = (a, x) => k ? a.setTargetAtTime(x, t, k) : a.setValueAtTime(x, t); z(h.g.gain, p.vol * 2.8); z(h.l.frequency, 15500 - p.ver * 11500); if (h.u) z(h.u.pan, p.pan); z(h.w.gain, p.wet ?? 0); }
let bijT = 0; export function bij(f) { if (!ctx || ctx.currentTime - bijT < .06) return; bijT = ctx.currentTime; for (const h of actief) if (h.v) zetStem(h, f(h.v), .05); }
let speelt; export const stil = () => { try { speelt?.stop(); } catch { } };
// Speel een opname helemaal af in de gids, ook als die nog binnen moet komen
export function speel(sp, soort = 'z') { start(); stil(); const go = () => vogel(sp, soort, { vol: .42, pan: 0, ver: 0, wet: 0 }, null, 9); if (!KLANK[sp.id]) { go(); return; } const L = klanken(sp).map((_, i) => laadEen(sp, i)); Promise.all(L.map(e => e.p)).then(go); }
// vleugelgeluid: klappende duif, suizende zwaan
export const klapper = (p, n = 7) => zing(Array(n).fill('n1500:.022 _.075').join(' '), p.vol * 1.6, p.pan, p.ver), suis = p => zing('n620:.16', p.vol * .8, p.pan, p.ver);
// ───── motor ─────
let mot; export function motor(v, soort = 'auto') { // v: 0…1, null = uit
  if (!ctx) return; if (v === null) { if (mot) { mot.g.gain.setTargetAtTime(0, ctx.currentTime, .15); const m = mot; mot = null; setTimeout(() => { m.o.stop(); m.p.stop(); m.g.disconnect(); }, 900); } return; }
  if (!mot) { const o = ctx.createOscillator(), p = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; p.type = 'square'; f.type = 'lowpass'; g.gain.value = 0; o.connect(f); p.connect(f); f.connect(g).connect(uit); o.start(); p.start(); mot = { o, p, f, g }; }
  const [b, r, w] = { auto: [46, 120, .05], scooter: [95, 210, .035], boot: [60, 90, .07], jeep: [38, 95, .07] }[soort] ?? [46, 120, .05], t = ctx.currentTime, gang = (v * 3.2) % 1 * .35 + v * .65, h = b + r * gang; mot.o.frequency.setTargetAtTime(h, t, .08); mot.p.frequency.setTargetAtTime(h * .5, t, .08); mot.f.frequency.setTargetAtTime(260 + v * 900, t, .1); mot.g.gain.setTargetAtTime(w * (.45 + v * .7), t, .1);
}
export const tik = { sluiter: () => zing('n3000:.02 _.05 n1800:.03', .9), goed: () => zing('880:.09 _.02 1175:.1 _.02 1568:.22', .7), fout: () => zing('330:.14 _.03 260:.22', .7), melding: () => zing('1320:.07 _.05 1760:.12', .5), klik: () => zing('n2500:.012', .5), tram: () => zing('2093:.06 _.09 2093:.06 _.09 2093:.1', .5), plons: () => zing('n700:.12 n300:.18', .8), claxon: () => zing('w415:.28', 1), bots: () => zing('n240:.12 n120:.2', 1.4), kassa: () => zing('1760:.05 _.03 2349:.05 _.03 2794:.2', .55), deur: () => zing('n320:.06', 1), bel: () => zing('2600:.05 _.04 2600:.18', .5), fluit: () => zing('2900~200:.5@30', .5) };

// ───── voetstappen ─────
const STAP = { gras: [900, .5, .09, .16], blad: [2400, .5, .13, .2], zand: [520, .5, .12, .2], steen: [1500, 1.1, .045, .16], hout: [260, 1.6, .09, .5], water: [1300, .6, .2, .28] };
export function stap(soort, k = 1) { if (!ctx || !aan || ctx.state !== 'running') return; const [f, q, d, v] = STAP[soort] ?? STAP.gras, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime, r = .85 + Math.random() * .3; s.buffer = ruis; b.type = 'bandpass'; b.frequency.setValueAtTime(f * r, t); b.frequency.exponentialRampToValueAtTime(f * r * .6, t + d); b.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * k, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b).connect(g).connect(uit); s.start(t, Math.random() * 2, d + .02); s.onended = () => g.disconnect(); }
