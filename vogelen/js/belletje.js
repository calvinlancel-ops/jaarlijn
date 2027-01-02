// Iemand belt je terwijl je onderweg bent. Je loopt gewoon door: de stem klinkt uit je telefoon en de zin staat klein onderin, net zolang als hij duurt.
import * as G from './game.js';
import * as stem from './stem.js';
const { spel } = G; let nu = null, el = null; const rij = [];
export const bezig = () => !!(nu || roept), wacht = () => rij.length;
/** wie: { naam, nr }, zinnen: [tekst…], klaar(af): af = helemaal uitgepraat */
export function bel(wie, zinnen, klaar) { rij.push({ wie, zinnen, klaar }); }
const kan = () => !spel.praat && !spel.pauze && !spel.film && !spel.titel && (nu || !spel.samen) /* loopt er iemand met je mee, dan wacht het telefoontje */;
function toon(naam, tekst) { if (!el) { el = document.createElement('div'); el.id = 'gebeld'; el.setAttribute('aria-live', 'polite'); document.body.append(el); } if (!naam) { el.classList.remove('aan'); return; } el.innerHTML = '<b></b><span></span>'; el.firstChild.textContent = naam; el.lastChild.textContent = tekst; el.classList.add('aan'); }
function zin() { const n = nu, i = n.i, t = n.zinnen[i]; toon(n.wie.naam, t); n.t = 0; n.af = null; n.min = 1.1 + t.length * .052; /* zonder geluid moet je hem ook kunnen lezen */ stem.zeg(t, n.wie.naam, n.wie.nr ?? 0, () => { if (nu === n && n.i === i && n.af === null) n.af = n.t; }, { radio: 1, hard: .95, bel: 1 }); }
const uit = () => { nu = null; stem.zetBelt(0); toon(); };
/** iemand langs de weg roept je iets toe: dezelfde regel onderin, maar zonder telefoon. false = er belt net iemand */
let roept = null; export function roep(wie, tekst) { if (nu || roept || !kan() || spel.samen) return false; const r = roept = { t: 0, min: 1.4 + tekst.length * .055, af: 0 }; toon(wie.naam + (wie.bij ? ', ' + wie.bij : ''), tekst); stem.zetBelt(1); stem.zeg(tekst, wie.naam, wie.nr ?? 0, () => { r.af = 1; }, { hard: .95, bel: 1 }); return true; }
function roepStap(dt) { const r = roept; r.t += dt; const weg = !kan(); if (!weg && (r.t < r.min || !r.af && r.t < r.min + 7)) return; roept = null; if (weg && !spel.praat) stem.zwijg(); stem.zetBelt(0); toon(); }
/* wie reist hoort degene langs de weg niet meer */ G.op('reis', () => { if (!roept) return; roept = null; stem.zwijg(); stem.zetBelt(0); toon(); });
export function stop() { const n = nu; if (!n) return; uit(); stem.zwijg(); n.klaar?.(false); }
export function weg() { rij.length = 0; stop(); }
let rust = 0; export function stap(dt) {
  if (roept) { roepStap(dt); return; }
  if (!nu) { rust = kan() && G.uit.g === 'oog' ? rust + dt : 0; if (!rij.length || rust < 2.2) return; nu = { ...rij.shift(), i: -1, t: 0, af: null, min: 1.5 }; rust = 0; stem.zetBelt(1); G.geluid.tik.gebeld(); toon(nu.wie.naam, 'belt je'); return; }
  const n = nu; if (!kan()) { if (spel.praat || spel.film || spel.titel) return stop(); if (!n.pauze) { n.pauze = 1; stem.zwijg(); toon(); } return; } // een scherm open? Straks zegt hij deze zin nog een keer
  if (n.pauze) { n.pauze = 0; if (n.i >= 0) return zin(); }
  n.t += dt; const sprak = n.af > .8; if (n.i < 0 ? n.t < n.min : sprak ? n.t < n.af + .4 : n.af === null ? n.t < n.min + 14 : n.t < n.min) return;
  if (++n.i < n.zinnen.length) return zin(); uit(); G.geluid.tik.klik(); n.klaar?.(true);
}
