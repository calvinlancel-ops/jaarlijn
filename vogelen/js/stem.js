// Personages praten hardop. Met de Nederlandse stem van je toestel als die er is, anders een zacht gemompel met de klinkers uit de tekst.
import * as geluid from './audio.js';
import { Lippen } from './lippen.js';
export let lip = null; // de mondstanden bij wat er nu gezegd wordt
export let mag = () => true; export const zetMag = f => mag = f;
const S = self.speechSynthesis, U = self.SpeechSynthesisUtterance; let stemmen = [], nu = null, kapot = 0;
const laad = () => { try { stemmen = S?.getVoices().filter(v => /^nl/i.test(v.lang)) ?? []; } catch { stemmen = []; } }; laad(); try { S?.addEventListener?.('voiceschanged', laad); } catch { }
const VROUW = /ellen|claire|femke|flo|lotte|fenna|colette|maartje|dena|google nederlands|female|shelley|sandy|grandma/i, MAN = /xander|frank|ruben|maarten|arnaud|\bmale|eddy|reed|rocko|grandpa/i;
// v = vrouw; toon en tempo per persoon
const WIE = { Riet: [1, .88, .92], Harm: [0, .74, .9], Samira: [1, 1.14, 1.04], Bram: [0, 1.18, 1.14], 'Ilse van Loon': [1, 1, 1], Winston: [0, .62, .87], Kees: [0, .84, .86], Jolanda: [1, 1.06, 1.08], Henk: [0, .8, 1.02], Vogelnieuws: [1, .96, 1.06], Beller: [0, 1.04, 1.06], Reclame: [0, 1.12, 1.18], 'Evert Kramer': [0, .78, .9] };
const wie = (naam, nr) => WIE[naam] ?? [nr > 3 ? 1 : 0, .85 + [...naam].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) % 7 * .05 + .1, 1];
// iPhone: de stem doet het pas als hij een keer na een tik begonnen is
export function klaar() { if (!S || !U || !mag() || kapot > 1) return; laad(); try { const u = new U(' '); u.volume = 0; u.lang = 'nl-NL'; S.speak(u); } catch { } }
export function zwijg() { lip?.stop(); const n = nu; nu = null; if (!n) return; if (n.u) { try { S.cancel(); } catch { } } n.g?.gain.setTargetAtTime(0, n.g.context.currentTime, .03); clearTimeout(n.t); n.af?.(); }
export function zeg(tekst, naam, nr, af) {
  zwijg(); const [v, toon, tempo] = wie(naam, nr), schoon = tekst.replace(/[“”«»]/g, '').replace(/…/g, '...'); lip = new Lippen(schoon, tempo); const l = lip; if (!mag() || !geluid.aan) { l.begin(); af?.(); return; } const h = nu = { af: () => { h.af = null; af?.(); } }, klaar_ = () => { if (nu === h) nu = null; clearTimeout(h.t); l.stop(); h.af?.(); };
  if (S && U && stemmen.length && kapot < 2) { try {
    const goed = stemmen.find(s => (v ? VROUW : MAN).test(s.name) && !/compact/i.test(s.voiceURI)) ?? stemmen.find(s => (v ? VROUW : MAN).test(s.name)), st = goed ?? stemmen[0], u = new U(schoon); u.voice = st; u.lang = st.lang; u.rate = tempo; u.pitch = Math.min(2, Math.max(.1, goed ? toon : toon * (v ? 1.35 : .62))); u.volume = .95; h.u = u; let gestart = false;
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
export const stand = () => ({ stemmen: stemmen.map(s => s.name), kapot, praat: !!nu });
