// Kleine gebaren die elke vogelaar kent: met de poot op de kop krabben, de snavel afvegen aan een tak, trappelen in het gras voor wormen, een trillende poot in de modder,
// poetsen op steeds een andere plek, kwispelen na het poetsen, en laag op de tak zitten als alles rustig is.
import { voetstand } from './skelet.js';
const rnd = (a, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const TRAPPEL = new Set(['kokmeeuw', 'stormmeeuw', 'zilvermeeuw', 'zwartkopmeeuw', 'kleine-mantelmeeuw']), TRIL = new Set(['plevier', 'kievit']), VEEG = new Set(['lijster', 'mees', 'vink', 'kraai', 'spreeuw', 'gors', 'mus', 'zanger', 'klauwier', 'vlieg', 'klein', 'roodborst']), TIK = new Set(['heggenmus', 'fitis', 'grauwe-vliegenvanger', 'bonte-vliegenvanger', 'zwarte-roodstaart', 'gekraagde-roodstaart', 'braamsluiper']);
const vast = (m, z = 0) => { voetstand(m.mPoot, 0, 0, 0, 0, z); voetstand(m.mPoot, 1, 0, 0, 0, z); zij(m, 0, 0); zij(m, 1, 0); };
function zij(m, kant, hoek, lang = 1) { const p = m.mPoot, J = p?.rig?.J?.[kant], o = 1 + kant * 3; if (!J) return; p.B[o].rotation.y = -Math.sign(J.voet[2] || 1) * hoek; p.B[o].scale.setScalar(lang); p.B[o + 2].scale.setScalar(1 / lang); } // de poot naar buiten draaien, anders zit de voet in de buik
export const H = {}; // gewoonte.js hangt hier het geluid aan
function klaar(v) { const m = v.m; v.geb = null; m.gaap = 0; m.pik(0); m.draaiDoel = m.scheefDoel = m.opDoel = m.nekDoel = m.steek = 0; m.lijf.rotation.x = 0; vast(m, v.hz ?? 0); }
export function doe(v, dt, rustig) { // waar: de vogel is met iets bezig, sla het gewone gedrag over
  const m = v.m, g = v.geb, p = v.plek?.soort, id = v.sp.id, b = m.kit.been;
  if (g) {
    g.t += dt; const u = g.t / g.T, k = ss(0, .16, u) * ss(1, .84, u), i = g.k > 0 ? 0 : 1, z = v.hz ?? 0; if (u >= 1 || v.onrust || v.st !== 'zit') { klaar(v); return false; }
    v.naar = null; v.wacht = Math.max(v.wacht, .4);
    if (g.s === 'krab') { const kr = Math.sin(g.t * 40) * (Math.sin(g.t * 5.5) > -.55 ? 1 : 0); const kort = ss(.17, .09, b); m.pik(k * .62); m.nekDoel = (.3 + .25 * kort) * k; m.draaiDoel = g.k * (.72 + .38 * kort) * k; m.scheefDoel = -g.k * (.55 + .2 * kort) * k; m.lijf.rotation.x = -g.k * (.13 + .1 * kort) * k; voetstand(m.mPoot, i, 0, 0, 0, z); voetstand(m.mPoot, 1 - i, b * (1.3 + 1.15 * kort) * k, b * (1.75 + .2 * kort + .14 * kr * (1 + kort)) * k, .5 * k, z); zij(m, 1 - i, k * (.3 + .48 * kort), 1 + (.24 + .26 * kort) * k); } /* een eend heeft korte poten: hij strekt zijn poot helemaal naar voren en komt met zijn kop omlaag */
    else if (g.s === 'veeg') { const c = Math.sin(g.t * 15); m.pik(k * (.78 + .1 * Math.abs(c))); m.draai = m.draaiDoel = c * .75 * k; m.scheefDoel = c * .4; }
    else if (g.s === 'trappel') { const w = g.t * 21; m.pik(k * .22); m.lijf.rotation.x = Math.sin(w) * .035 * k; for (const q of [0, 1]) voetstand(m.mPoot, q, 0, Math.max(0, Math.sin(w + q * 3.1416)) * b * .24 * k, .3 * k, 0); if (u > .97) { v.geb = null; vast(m); v.pikt = v.piktT = rnd(.5, 1.4); m.lijf.rotation.x = 0; return false; } }
    else if (g.s === 'tril') { m.pik(k * .18); voetstand(m.mPoot, 1 - i, 0, 0, 0, 0); voetstand(m.mPoot, i, b * .42 * k, b * (.05 + .06 * Math.sin(g.t * 70)) * k, 0, 0); if (u > .97) { v.geb = null; vast(m); v.pikt = v.piktT = .5; return false; } }
    else if (g.s === 'geeuw') { const w = ss(.08, .5, u) * ss(1, .74, u), uil = v.sp.fam === 'uil'; m.bek = w * (uil ? 1.55 : 1.15); m.gaap = w; m.opDoel = .3 * w; m.steek = .35 * w; m.scheefDoel = uil ? g.k * .16 * w : 0; m.draaiDoel = 0; if (u > .8) { const q = Math.sin(g.t * 24); m.bek = Math.max(m.bek, .18 * Math.max(0, q)); } } // ogen dicht, snavel zo ver mogelijk open, en daarna nog even smakken
    else if (g.s === 'nies') { const q = g.t / g.T * g.n, w = q % 1; m.pik(.1); m.opDoel = w < .45 ? .22 : -.15; m.bek = w > .42 && w < .7 ? .55 : .04; m.steek = w > .42 && w < .75 ? 1 : 0; m.scheef = w > .45 ? Math.sin(g.t * 62) * .5 * (1 - w) * 2 : 0; if (w > .45 && g.c !== (q | 0)) { g.c = q | 0; H.nies?.(v); } } // met een rukje schudden ze het water of stof uit hun neusgaten
    else if (g.s === 'dobberkrab') { const kr = Math.sin(g.t * 38) * (Math.sin(g.t * 5) > -.5 ? 1 : 0); m.pik(k * .2); m.draaiDoel = g.k * .7 * k; m.scheefDoel = -g.k * .6 * k; m.scheef += kr * .07 * k; m.lijf.rotation.x = g.k * (.17 + .025 * kr) * k; } // zwemmend: hij helt over en krabt met zijn poot onder water vandaan
    return true;
  }
  if (v.afst > 60 || v.toneel || v.vast === 2) return false;
  if (rustig && !v.eet && !v.naar && !(v.rek > 0) && !v.zang && !(v.pikt > 0) && v.afst < 45 && (v.gbT = (v.gbT ?? rnd(2, 26)) - dt) < 0) { // er is niets te doen: geeuwen, krabben, niezen
    const uil = v.sp.fam === 'uil', dob = m.h === 'water', q = Math.random(), poot = !dob && b > .05 && m.h !== 'stam' && m.h !== 'vlucht'; v.gbT = rnd(10, 34) * (uil ? .7 : 1);
    if (q < (uil ? .5 : .22)) return begin(v, 'geeuw', uil ? rnd(2.2, 3.2) : rnd(1.1, 1.9)); if (q < (uil ? .62 : .5)) { begin(v, 'nies', 0); v.geb.n = 1 + (Math.random() * 2.4 | 0); v.geb.T = v.geb.n * .5; return true; }
    if (poot) return begin(v, 'krab', rnd(1.3, 2.8)); if (dob) return begin(v, 'dobberkrab', rnd(1.2, 2.2));
  }
  if (rustig && !(v.rek > 0) && b > .05 && ['boom', 'struik', 'grond', 'slik', 'oever', 'paal', 'dak', 'vloedlijn', 'riet'].includes(p) && !v.zang) {
    if (Math.random() < dt * .012) return begin(v, 'krab', rnd(1.3, 2.6)); if (VEEG.has(v.sp.fam) && ['boom', 'struik', 'paal'].includes(p) && Math.random() < dt * (v.at_ ? .5 : .015)) { v.at_ = 0; return begin(v, 'veeg', rnd(.9, 1.6)); }
  }
  if (v.eet) v.at_ = 1; if (!v.onrust && !(v.pikt > 0) && !v.eet && !v.worm && !v.naar) { if (p === 'grond' && TRAPPEL.has(id) && Math.random() < dt * .05) return begin(v, 'trappel', rnd(3, 7)); if (TRIL.has(v.sp.arch) && ['grond', 'slik', 'oever'].includes(p) && Math.random() < dt * .08) return begin(v, 'tril', rnd(.7, 1.4)); }
  return false;
}
export function begin(v, s, T) { v.geb = { s, t: 0, T, k: Math.random() < .5 ? 1 : -1 }; v.naar = null; return true; }

// ───── poetsen: borst, schouder, onder de vleugel, rug en staart om de beurt ─────
const PLEK = { borst: [.3, .62, .1], schouder: [1.25, .34, 0], vleugel: [1.05, .5, .55], rug: [2.05, .14, .1], staart: [1.75, .36, 0] };
export function poets(v, dt, k) {
  const m = v.m; v.po_ = 1; if (!((v.poT = (v.poT ?? 0) - dt) > 0)) { v.poT = rnd(1.1, 2.6); const L = Object.keys(PLEK); v.po = L[Math.random() * (v.sp.fam === 'uil' ? 2 : L.length) | 0]; if (Math.random() < .3) v.poetsK *= -1; }
  const [d, b, w] = PLEK[v.po], knab = Math.sin(v.t * 15) * (Math.sin(v.t * 2.7) > -.5 ? 1 : 0); v.pb = (v.pb ?? b) + (b - (v.pb ?? b)) * Math.min(1, dt * 7); m.draaiDoel = v.poetsK * d * k; m.pik(k * (v.pb + .055 * knab)); m.steek = Math.max(0, knab) * .3 * k; m.vlwip = w * k * .7; v.stz = v.po === 'staart' ? v.poetsK * .34 * k : 0; if (v.po === 'staart') m.lijf.rotation.x = v.poetsK * .1 * k;
}
export function gepoetst(v) { const m = v.m; m.steek = m.vlwip = 0; v.stz = v.poT = v.po_ = 0; if (v.plek.soort !== 'stam') m.lijf.rotation.x = 0; if (/eend|gans|zwaan|zaagbek/.test(v.sp.arch) || v.sp.fam === 'meeuw') v.kwis = .9; }

// ───── elke beeldstap van een zittende vogel: hoe hoog hij op zijn poten staat, en tikjes met staart en vleugels ─────
export function stand(v, dt) { // geeft [staart opzij, lijf omlaag]
  const m = v.m; if (v.po_ && !(v.poets > 0)) gepoetst(v); let zij = v.stz ?? 0; if (v.kwis > 0) { v.kwis -= dt; zij += Math.sin(v.kwis * 38) * .3 * Math.min(1, v.kwis * 3); }
  if (TIK.has(v.sp.id) && !v.naar) { const q = (v.t * .7 + v.f) % 1.9; m.vlwip = q < .16 ? Math.sin(q / .16 * 3.14) * 1.1 : 0; }
  if ((m.h === 'tak' || m.h === 'stengel') && !(m.nl > 0) && !v.af && m.mZit.visible) { const doel = m.kit.been * (v.onrust || v.zingtTot > v.t ? .04 : v.dut > 0 || v.poets > 0 ? .5 : .38); v.hz = (v.hz ?? 0) + (doel - (v.hz ?? 0)) * Math.min(1, dt * (v.onrust ? 7 : 1.4)); m.zit.position.y = -m.kit.voet - v.hz; if (!v.geb) vast(m, v.hz); } else v.hz = 0;
  return zij;
}
export const test = { begin };
