// Een gesprek in beeld: de wereld loopt door, je kijkt de ander aan en kiest onderin wat je zegt.
import * as G from './game.js';
import { Vector3 } from '../vendor/three.module.min.js';
import { nat } from './world.js';
import * as stem from './stem.js';
import * as spoel from './doorspoelen.js';
import { letter } from './toetsen.js';
import * as beeld from './praatbeeld.js';
const $ = id => document.getElementById(id), { P, spel } = G, esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const hoofd = new Vector3(), rustig = matchMedia('(prefers-reduced-motion:reduce)').matches; let nu = null, beurt = 0;
export const bezig = () => nu;
const STOP = Symbol('stop');
// de mond volgt de klanken van de stem (lippen.js), het lijf volgt de zin: wijzen, schouders ophalen, lachen, wegkijken bij twijfel
const GEBAAR = [[/\bha(ha)+\b|\blach|grap|\bha!/i, 'lach'], [/geen idee|weet (ik )?(het )?niet|wie weet|geen flauw|tja|joost/i, 'schouder'], [/\b(daar|ginds|die kant|verderop|noord|zuid|oost|west|achter de|langs de|bij de|richting)/i, 'wijs'], [/misschien|eigenlijk|eh+\b|\.\.\.|…|liever niet|laat maar|vergeet/i, 'weg'], [/\b(nee|nooit|niet meer)\b/i, 'nee'], [/\b(ja|goed|precies|zeker|mooi|dank)/i, 'knik'], [/\?$/, 'denk']];
function gebaarBij(m, zin) { if (!m?.gebaar) return null; m.stil = 1; const waar = beeld.wijst(m, zin); if (waar) { m.geb = null; m.gebaar('wijs', Math.min(5, 2.6 + zin.length * .018), waar.h); return waar; } const g = GEBAAR.find(q => q[0].test(zin))?.[1] ?? (zin.length > 40 ? 'open' : null); if (g) { m.geb = null; const w = zin.length % 2 ? 1 : -1; m.gebaar(g, g === 'open' ? Math.min(4, zin.length * .035) : g === 'wijs' ? 2.4 : 2, g === 'wijs' ? w * .7 : w); } return null; }
function wacht() { const n = nu; return new Promise((ja, nee) => { n.door = ja; n.weg = nee; }); }
function typ(tekst, soort) {
  const n = nu, t = $('p-tekst'); if (!n) throw STOP; /* net afgebroken */ n.soort = soort; n.vol = tekst; n.n = 0; n.fase = 'typt'; n.open = 1; $('p-kies').innerHTML = ''; $('p-verder').hidden = true; n.kent = spoel.bekend(soort === 'zelf' ? '' : n.naam, tekst); n.lang = 0; if (n.kent && !n.wenk && (G.S.spoelhint ?? 0) < 4) { n.wenk = 1; G.S.spoelhint = (G.S.spoelhint ?? 0) + 1; } $('praat').className = soort + (n.kent ? ' kent' : '') + (n.kent && n.wenk ? ' wenk' : ''); $('p-spoel').textContent = n.kent && n.wenk ? `Dit ken je al. Houd ${G.TOUCH ? 'je vinger hier' : letter('Space').toLowerCase()} ingedrukt om door te spoelen` : ''; $('p-naam').textContent = soort === 'zelf' ? '' : n.naam; $('p-naam').hidden = soort === 'zelf';
  // de hele zin staat er meteen (onzichtbaar), zodat er tijdens het praten niets verspringt
  t.innerHTML = `<span></span><i>${esc(tekst)}</i>`; if (soort === 'ander' && !(n.kent && spoel.houdt())) { let waar = null; if (n.mens) { n.mens.praat = 1; waar = gebaarBij(n.mens, tekst); } beeld.zin(n, tekst, soort, waar); n.spreekt = true; const b = n.zin = {}; stem.zeg(tekst, n.naam, n.mens?.nr ?? 0, () => { if (n.zin !== b) return; n.spreekt = false; if (n.fase !== 'typt' && n.mens && uitgepraat(n)) n.mens.praat = 0; }); if (n.mens) n.mens.lip = stem.lip; } else { n.zin = null; stem.zwijg(); if (n.mens) n.mens.praat = 0; beeld.zin(n, tekst, 'zelf'); } if (rustig) n.n = 1e4;
  return new Promise((ja, nee) => { n.getypt = ja; n.weg = nee; });
}
const uitgepraat = n => !n.mens.lip || n.mens.lip.klaar();
export function stap(dt) {
  const n = nu; if (!n) return; const spoelt = n.kent && n.fase !== 'kies' && spoel.houdt(); if (spoelt !== n.spoelt) { n.spoelt = spoelt; $('praat').classList.toggle('spoelt', spoelt); } if (spoelt && (n.fase === 'typt' || n.fase === 'wacht' && n.door)) { if (n.spreekt) { n.zin = null; n.spreekt = false; stem.zwijg(); if (n.mens) n.mens.praat = 0; } n.n = 1e4; if ((n.lang += dt) > spoel.tempo(n.vol) && n.fase === 'wacht') { tik(); return; } }
  if (n.fase === 'typt') { const vorig = n.vol[n.n | 0]; n.n += dt * (/[.!?…]/.test(vorig ?? '') ? 9 : 52); const k = Math.min(n.vol.length, n.n | 0); const t = $('p-tekst'); if (t.children.length === 2) { t.children[0].textContent = n.vol.slice(0, k); t.children[1].textContent = n.vol.slice(k); } if (k >= n.vol.length) { n.fase = 'wacht'; if (n.mens && !n.spreekt && uitgepraat(n)) n.mens.praat = 0; $('p-verder').hidden = false; n.getypt(); } }
  else if (n.mens?.praat && !n.spreekt && uitgepraat(n)) n.mens.praat = 0;
  beeld.stap(dt, n);
  if (n.kop) { // kijk de ander aan: het gezicht komt midden in de ruimte boven het tekstvak, ook als daar drie antwoorden bij komen
    if (!(n.maatT-- > 0)) { n.maatT = 8; const t = $('praat').getBoundingClientRect().top / innerHeight; n.vrij = t > .2 && t < 1 ? t : .8; } const b = n.mens?.bot?.[n.mens.m?.I?.hoofd]; if (b && n.mens.wrap?.visible) { b.getWorldPosition(hoofd); hoofd.y += .085; } else hoofd.copy(n.kop);
    const dx = hoofd.x - P.x, dz = hoofd.z - P.z, d = Math.max(.8, Math.hypot(dx, dz)), k = 1 - Math.exp(-dt * 5), e = Math.atan2(-dx, -dz) - P.yaw, hoog = Math.atan((1 - 2 * Math.min(.44, Math.max(.27, n.vrij * .57))) * Math.tan(G.cam.fov * Math.PI / 360)); P.yaw += Math.atan2(Math.sin(e), Math.cos(e)) * k; P.pitch += (Math.atan2(hoofd.y - P.y, d) - hoog - P.pitch) * k;
    const ruim = Math.min(1.7, Math.max(1.05, .33 / (1.36 * n.vrij * Math.tan(G.cam.fov * Math.PI / 360)))), m = Math.min(dt * 1.3, ruim - Math.hypot(dx, dz)); if (m > .002 && !P.voertuig && !P.zit) { const l = Math.hypot(dx, dz) || 1, x = P.x - dx / l * m, z = P.z - dz / l * m; if (!G.W.botst(x, z, .3, P.gy ?? 0) && !nat(x, z)) { P.x = x; P.z = z; } } /* sta je met je neus tegen iemand aan, dan zet je een stapje terug: zo past het hele gezicht boven het tekstvak */
  }
}
export function tik() { const n = nu; if (!n || performance.now() < n.dicht) return; if (n.fase === 'typt') n.n = 1e4; else if (n.fase === 'wacht' && n.door) { spoel.hoorde(n.soort === 'zelf' ? '' : n.naam, n.vol); const f = n.door; n.door = null; f(); } }
export function toets(e, code = e.code) { const n = nu; if (!n) return; const k = +e.key; if (k > 0 && n.fase === 'kies') $('p-kies').children[k - 1]?.click(); else if (['Space', 'Enter', 'KeyE'].includes(code)) { if (n.fase === 'kies' && e.target.closest?.('#p-kies')) return; e.preventDefault(); spoel.druk(); tik(); } else if (e.code === 'Escape') stop(); else if (n.fase === 'kies' && /^Arrow(Up|Down)$/.test(e.code)) { e.preventDefault(); const L = [...$('p-kies').children], i = L.indexOf(document.activeElement); L[(i + (e.code === 'ArrowDown' ? 1 : -1) + L.length) % L.length]?.focus(); } }
// o: { naam, mens (Mens), kop (Vector3), scene(z), klaar() }
export function start(o) {
  if (nu) stop(); const id = ++beurt, n = nu = { ...o, fase: '', dicht: performance.now() + 250, na: [] }; if (o.mens) o.mens.fijnhaar = 1; spel.praat = true; spel.praatKop = o.kop?.isVector3 ? o.kop : null; G.meld('praat', true); P.naar = null; P.vx = P.vz = 0; if (G.uit.g !== 'oog') G.pak('oog'); beeld.start(n); document.body.classList.add('inpraat'); $('praat').hidden = false; $('p-jij').hidden = true; $('p-beeld').hidden = true; $('p-tekst').innerHTML = ''; $('p-kies').innerHTML = '';
  const door = async () => { if (nu !== n) throw STOP; if (n.open) { await wacht(); n.open = 0; $('p-jij').hidden = true; } if (nu !== n) throw STOP; };
  const z = {
    zeg: async t => { await door(); await typ(t, 'ander'); }, vertel: async t => { await door(); await typ(t, 'zelf'); },
    kies: L => new Promise((ja, nee) => { if (nu !== n) return nee(STOP); n.weg = nee; if (n.vol) spoel.hoorde(n.soort === 'zelf' ? '' : n.naam, n.vol); n.fase = 'kies'; $('p-spoel').textContent = ''; $('praat').classList.remove('kent', 'wenk', 'spoelt'); $('p-verder').hidden = true; $('p-kies').innerHTML = L.map((t, i) => `<button style="animation-delay:${i * 60}ms"><kbd>${i + 1}</kbd>${esc(t)}</button>`).join(''); const t0 = performance.now(); [...$('p-kies').children].forEach((b, i) => b.onclick = () => { if (nu !== n || n.fase !== 'kies' || performance.now() - t0 < 180) return; n.fase = ''; n.open = 0; stem.zwijg(); const j = $('p-jij'), stil = L[i][0] === '('; j.textContent = stil ? L[i][1].toUpperCase() + L[i].slice(2, -1) : L[i]; j.className = stil ? 'stil' : ''; j.hidden = false; $('p-kies').innerHTML = ''; G.geluid.tik.klik(); ja(i); }); }),
    beeld: (src, plat) => { const b = $('p-beeld'); b.hidden = !src; if (src) b.src = src; b.className = plat ? 'foto' : ''; }, na: f => n.na.push(f),
  };
  (async () => { try { await o.scene(z); await door(); } catch (e) { if (e !== STOP) { console.error(e); if (nu === n) stop(); } return; } if (id !== beurt) return; const na = n.na; sluit(); for (const f of na) f(); o.klaar?.(); })();
}
function sluit() { const n = nu; if (!n) return; nu = null; beeld.stop(); spoel.bewaar(); $('praat').classList.remove('spoelt'); stem.zwijg(); if (n.mens) { n.mens.praat = 0; n.mens.lip = null; n.mens.stil = 0; } spel.praat = false; document.body.classList.remove('inpraat'); $('praat').hidden = true; G.meld('praat', false); }
export function stop() { const n = nu; if (!n) return; sluit(); n.weg?.(STOP); n.uit?.(); }
$('praat').addEventListener('click', e => { if (e.target.closest('#p-weg')) stop(); else if (!e.target.closest('#p-kies button') && !spoel.slikt()) tik(); });
// een vinger of de muisknop vasthouden op de tekst, of ergens in beeld
addEventListener('pointerdown', e => { if (nu && !e.target.closest?.('#p-kies button,#p-weg') && (e.target.closest?.('#praat') || e.target.id === 'beeld')) spoel.druk(); }, true); $('praat').addEventListener('contextmenu', e => e.preventDefault());
