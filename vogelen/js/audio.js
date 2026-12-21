// Vogelzang uit de synthesizer. Notatie per soort:
//   3300:.1        toon van .1 s         3300>4200:.1   glijdende toon
//   2400~300:.2@30 triller (±300 Hz, 30×/s)   _.1  stilte     (…)*4  herhalen
//   voorvoegsel w = rauwer (zaagtand), n = ruis
let ctx, uit, ruis, omg = {}; export let aan = true;
export function start() {
  if (ctx) { ctx.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  ctx = new A(); const comp = ctx.createDynamicsCompressor(); uit = ctx.createGain(); uit.gain.value = aan ? .9 : 0; uit.connect(comp); comp.connect(ctx.destination);
  ruis = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = ruis.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  for (const [k, f, q, t] of [['wind', 380, .4, 'lowpass'], ['zee', 520, .3, 'lowpass'], ['blad', 2600, .4, 'bandpass'], ['krekel', 5200, 14, 'bandpass']]) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruis; s.loop = true; b.type = t; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(uit); s.start(); omg[k] = g; }
}
export function zet(v) { aan = v; if (uit) uit.gain.setTargetAtTime(v ? .9 : 0, ctx.currentTime, .05); }
export function omgeving(o) { if (ctx) for (const k in omg) omg[k].gain.setTargetAtTime(o[k] ?? 0, ctx.currentTime, .8); }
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
export const heeft = sp => sp.d?.g?.[2] > 3000;
export function laad(sp) {
  if (!ctx || !heeft(sp)) return null; const k = klank.get(sp.id); if (k) { klank.delete(sp.id); klank.set(sp.id, k); return k; } const e = { b: null, fout: false }; klank.set(sp.id, e); beperk(klank, 40);
  const [n, a, l] = sp.d.g; e.p = pakket(n).then(b => new Promise((ja, nee) => { const p = ctx.decodeAudioData(b.slice(a, a + l), ja, nee); p?.catch?.(() => { }); })).then(b => { e.b = b; }, () => { e.fout = true; setTimeout(() => klank.delete(sp.id), 20000); }); return e;
}
let bezet = 0;
export function vogel(sp, vol = 1, pan = 0, ver = 0, lang = 4.5) {
  if (!ctx || !aan || ctx.state !== 'running') return 0; const e = laad(sp); if (!e || e.fout) return zing(sp.song, vol, pan, ver); if (!e.b || (lang < 9 && bezet > 4)) return 0;
  const s = ctx.createBufferSource(), g = ctx.createGain(), l = ctx.createBiquadFilter(), t = ctx.currentTime, D = Math.min(lang, e.b.duration); s.buffer = e.b; l.type = 'lowpass'; l.frequency.value = 14000 - ver * 9000; g.gain.setValueAtTime(vol * .95, t); g.gain.setValueAtTime(vol * .95, t + Math.max(.05, D - .5)); g.gain.linearRampToValueAtTime(0, t + D); s.connect(g).connect(l); let u = l; if (ctx.createStereoPanner) { u = ctx.createStereoPanner(); u.pan.value = pan; l.connect(u); } u.connect(uit); s.start(t, 0, D); bezet++; s.onended = () => { bezet--; u.disconnect(); }; speelt = s; return D;
}
let speelt; export const stil = () => { try { speelt?.stop(); } catch { } };
// Speel een soort helemaal af in de gids, ook als de opname nog binnen moet komen
export function speel(sp) { start(); stil(); const e = laad(sp); if (e && !e.b && !e.fout) e.p.then(() => vogel(sp, .9, 0, 0, 9)); else vogel(sp, .9, 0, 0, 9); }
// ───── motor ─────
let mot; export function motor(v, soort = 'auto') { // v: 0…1, null = uit
  if (!ctx) return; if (v === null) { if (mot) { mot.g.gain.setTargetAtTime(0, ctx.currentTime, .15); const m = mot; mot = null; setTimeout(() => { m.o.stop(); m.p.stop(); m.g.disconnect(); }, 900); } return; }
  if (!mot) { const o = ctx.createOscillator(), p = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; p.type = 'square'; f.type = 'lowpass'; g.gain.value = 0; o.connect(f); p.connect(f); f.connect(g).connect(uit); o.start(); p.start(); mot = { o, p, f, g }; }
  const [b, r, w] = { auto: [46, 120, .05], scooter: [95, 210, .035], boot: [60, 90, .07], jeep: [38, 95, .07] }[soort] ?? [46, 120, .05], t = ctx.currentTime, gang = (v * 3.2) % 1 * .35 + v * .65, h = b + r * gang; mot.o.frequency.setTargetAtTime(h, t, .08); mot.p.frequency.setTargetAtTime(h * .5, t, .08); mot.f.frequency.setTargetAtTime(260 + v * 900, t, .1); mot.g.gain.setTargetAtTime(w * (.45 + v * .7), t, .1);
}
export const tik = { sluiter: () => zing('n3000:.02 _.05 n1800:.03', .9), goed: () => zing('880:.09 _.02 1175:.1 _.02 1568:.22', .7), fout: () => zing('330:.14 _.03 260:.22', .7), melding: () => zing('1320:.07 _.05 1760:.12', .5), klik: () => zing('n2500:.012', .5), claxon: () => zing('w415:.28', 1), bots: () => zing('n240:.12 n120:.2', 1.4), kassa: () => zing('1760:.05 _.03 2349:.05 _.03 2794:.2', .55), deur: () => zing('n320:.06', 1), bel: () => zing('2600:.05 _.04 2600:.18', .5), fluit: () => zing('2900~200:.5@30', .5) };

// ───── voetstappen ─────
const STAP = { gras: [900, .5, .09, .16], blad: [2400, .5, .13, .2], zand: [520, .5, .12, .2], steen: [1500, 1.1, .045, .16], hout: [260, 1.6, .09, .5], water: [1300, .6, .2, .28] };
export function stap(soort, k = 1) { if (!ctx || !aan || ctx.state !== 'running') return; const [f, q, d, v] = STAP[soort] ?? STAP.gras, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime, r = .85 + Math.random() * .3; s.buffer = ruis; b.type = 'bandpass'; b.frequency.setValueAtTime(f * r, t); b.frequency.exponentialRampToValueAtTime(f * r * .6, t + d); b.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * k, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b).connect(g).connect(uit); s.start(t, Math.random() * 2, d + .02); s.onended = () => g.disconnect(); }
