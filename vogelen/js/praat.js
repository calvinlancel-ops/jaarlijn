// Een gesprek in beeld: de wereld loopt door, je kijkt de ander aan en kiest onderin wat je zegt.
import * as G from './game.js';
import * as stem from './stem.js';
const $ = id => document.getElementById(id), { P, spel } = G, esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const rustig = matchMedia('(prefers-reduced-motion:reduce)').matches; let nu = null, beurt = 0;
export const bezig = () => nu;
const STOP = Symbol('stop');
function wacht() { const n = nu; return new Promise((ja, nee) => { n.door = ja; n.weg = nee; }); }
function typ(tekst, soort) {
  const n = nu, t = $('p-tekst'); n.soort = soort; n.vol = tekst; n.n = 0; n.fase = 'typt'; n.open = 1; $('p-kies').innerHTML = ''; $('p-verder').hidden = true; $('praat').className = soort; $('p-naam').textContent = soort === 'zelf' ? '' : n.naam; $('p-naam').hidden = soort === 'zelf';
  // de hele zin staat er meteen (onzichtbaar), zodat er tijdens het praten niets verspringt
  t.innerHTML = `<span></span><i>${esc(tekst)}</i>`; if (soort === 'ander') { if (n.mens) n.mens.praat = 1; n.spreekt = true; const b = n.zin = {}; stem.zeg(tekst, n.naam, n.mens?.nr ?? 0, () => { if (n.zin !== b) return; n.spreekt = false; if (n.fase !== 'typt' && n.mens) n.mens.praat = 0; }); } else { n.zin = null; stem.zwijg(); if (n.mens) n.mens.praat = 0; } if (rustig) n.n = 1e4;
  return new Promise((ja, nee) => { n.getypt = ja; n.weg = nee; });
}
export function stap(dt) {
  const n = nu; if (!n) return;
  if (n.fase === 'typt') { const vorig = n.vol[n.n | 0]; n.n += dt * (/[.!?…]/.test(vorig ?? '') ? 9 : 52); const k = Math.min(n.vol.length, n.n | 0), t = $('p-tekst'); if (t.children.length === 2) { t.children[0].textContent = n.vol.slice(0, k); t.children[1].textContent = n.vol.slice(k); } if (k >= n.vol.length) { n.fase = 'wacht'; if (n.mens && !n.spreekt) n.mens.praat = 0; $('p-verder').hidden = false; n.getypt(); } }
  if (n.kop) { // kijk de ander aan; het gezicht staat iets boven het midden omdat de balk onderin staat
    const dx = n.kop.x - P.x, dz = n.kop.z - P.z, d = Math.max(.8, Math.hypot(dx, dz)), k = 1 - Math.exp(-dt * 5), e = Math.atan2(-dx, -dz) - P.yaw; P.yaw += Math.atan2(Math.sin(e), Math.cos(e)) * k; P.pitch += (Math.atan2(n.kop.y - P.y, d) - (innerHeight > innerWidth ? .2 : .13) - P.pitch) * k;
  }
}
export function tik() { const n = nu; if (!n || performance.now() < n.dicht) return; if (n.fase === 'typt') n.n = 1e4; else if (n.fase === 'wacht' && n.door) { const f = n.door; n.door = null; f(); } }
export function toets(e) { const n = nu; if (!n) return; const k = +e.key; if (k > 0 && n.fase === 'kies') $('p-kies').children[k - 1]?.click(); else if (['Space', 'Enter', 'KeyE'].includes(e.code)) { if (n.fase === 'kies' && e.target.closest?.('#p-kies')) return; e.preventDefault(); tik(); } else if (e.code === 'Escape') stop(); else if (n.fase === 'kies' && /^Arrow(Up|Down)$/.test(e.code)) { e.preventDefault(); const L = [...$('p-kies').children], i = L.indexOf(document.activeElement); L[(i + (e.code === 'ArrowDown' ? 1 : -1) + L.length) % L.length]?.focus(); } }
// o: { naam, mens (Mens), kop (Vector3), scene(z), klaar() }
export function start(o) {
  if (nu) stop(); const id = ++beurt, n = nu = { ...o, fase: '', dicht: performance.now() + 250, na: [] }; spel.praat = true; G.meld('praat', true); P.naar = null; P.vx = P.vz = 0; if (G.uit.g !== 'oog') G.pak('oog'); document.body.classList.add('inpraat'); $('praat').hidden = false; $('p-jij').hidden = true; $('p-beeld').hidden = true; $('p-tekst').innerHTML = ''; $('p-kies').innerHTML = '';
  const door = async () => { if (nu !== n) throw STOP; if (n.open) { await wacht(); n.open = 0; $('p-jij').hidden = true; } if (nu !== n) throw STOP; };
  const z = {
    zeg: async t => { await door(); await typ(t, 'ander'); }, vertel: async t => { await door(); await typ(t, 'zelf'); },
    kies: L => new Promise((ja, nee) => { if (nu !== n) return nee(STOP); n.weg = nee; n.fase = 'kies'; $('p-verder').hidden = true; $('p-kies').innerHTML = L.map((t, i) => `<button style="animation-delay:${i * 60}ms"><kbd>${i + 1}</kbd>${esc(t)}</button>`).join(''); const t0 = performance.now(); [...$('p-kies').children].forEach((b, i) => b.onclick = () => { if (nu !== n || n.fase !== 'kies' || performance.now() - t0 < 180) return; n.fase = ''; n.open = 0; stem.zwijg(); const j = $('p-jij'), stil = L[i][0] === '('; j.textContent = stil ? L[i][1].toUpperCase() + L[i].slice(2, -1) : L[i]; j.className = stil ? 'stil' : ''; j.hidden = false; $('p-kies').innerHTML = ''; G.geluid.tik.klik(); ja(i); }); }),
    beeld: (src, plat) => { const b = $('p-beeld'); b.hidden = !src; if (src) b.src = src; b.className = plat ? 'foto' : ''; }, na: f => n.na.push(f),
  };
  (async () => { try { await o.scene(z); await door(); } catch (e) { if (e !== STOP) { console.error(e); if (nu === n) stop(); } return; } if (id !== beurt) return; const na = n.na; sluit(); for (const f of na) f(); o.klaar?.(); })();
}
function sluit() { const n = nu; if (!n) return; nu = null; stem.zwijg(); if (n.mens) n.mens.praat = 0; spel.praat = false; document.body.classList.remove('inpraat'); $('praat').hidden = true; G.meld('praat', false); }
export function stop() { const n = nu; if (!n) return; sluit(); n.weg?.(STOP); n.uit?.(); }
$('praat').addEventListener('click', e => { if (e.target.closest('#p-weg')) stop(); else if (!e.target.closest('#p-kies button')) tik(); });
