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
export const tik = { sluiter: () => zing('n3000:.02 _.05 n1800:.03', .9), goed: () => zing('880:.09 _.02 1175:.1 _.02 1568:.22', .7), fout: () => zing('330:.14 _.03 260:.22', .7), melding: () => zing('1320:.07 _.05 1760:.12', .5), klik: () => zing('n2500:.012', .5) };
