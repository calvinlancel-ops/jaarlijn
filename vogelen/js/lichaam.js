// Lichaamstaal: gewicht en evenwicht. Een vogel zakt door zijn poten voor hij springt en trekt ze pas in als hij los is, vangt zijn landing op met lijf en staart,
// legt zijn gewicht van de ene poot op de andere, waggelt als hij zwaar is, en draait met zijn lijf achter zijn kop aan.
import { voetstand } from './skelet.js';
import { vleugelstand } from './vlucht.js';
const rnd = (a, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const HOOG = { op: 0, neer: 0, arm: .95, hand: -.2, vouw: 0, pijl: .55, draai: 0 }, WAGGEL = { gans: .085, eend: .1, duikeend: .11, zwaan: .07, duif: .045, meeuw: .05, kleinm: .045, aalscholver: .09, koet: .06, kraai: .05, zaagbek: .1 }, STEUN = new Set(['grond', 'tak', 'stengel']);
const vleugels = (m, k) => { m.open(Math.max(.05, k)); vleugelstand(m, HOOG, 0, 0, 1 - k, 0, 0); for (const [s] of m.vleugels) { s.scale.set(k ** .5 + .01, k ** .5 + .01, s.scale.z * (.25 + .75 * k)); } }, dicht = m => { m.open(0); for (const [s] of m.vleugels) s.scale.setScalar(1); };
const zak = (m, z) => { m.zit.position.y = -m.kit.voet - z; voetstand(m.mPoot, 0, 0, 0, 0, z); voetstand(m.mPoot, 1, 0, 0, 0, z); };

// ───── de sprong: roep aan het eind van vlucht() ─────
export function sprong(v) {
  const m = v.m, h = v.lh; v.af = null; m.stx = m.stzx = 0; if (!v.lz || !STEUN.has(h) || v.afst > 75 || v.ren || m.kit.been < .03) { v.lz = 0; return; } v.lz = 0; const cm = v.sp.cm, T = (cm < 25 ? .1 : cm < 45 ? .16 : cm < 75 ? .24 : .38) * (v.dan === 'weg' ? .65 : 1);
  v.klap = 0; m.houding(h); m.nl = m.zakt = m.los = 0; m.eenpoot = m.achterpoot = 0; m.draaiDoel = 0; v.af = { t: 0, T, h, v: v.vel.clone() };
}
export function afzet(v, dt) { // geeft true zolang de vogel nog op zijn poten staat
  const a = v.af; if (!a) return false; const m = v.m, b = m.kit.been; if (v.hup) { a.T = Math.min(a.T, .07); } a.t += dt; const u = a.t / a.T; if (u >= 1) { v.af = null; m.mZit.rotation.z = 0; m.mZit.position.z = 0; m.vlwip = 0; dicht(m); zak(m, 0); m.houding('vlucht'); v.vel.copy(a.v); v.los = .42; return false; }
  const c = ss(0, .5, u) * (1 - ss(.62, .95, u)), e = ss(.62, 1, u); zak(m, b * (.42 * c - .1 * e)); m.mZit.rotation.z = -.17 * c + .16 * e; m.vlwip = .5 * c + 1.2 * e; m.opDoel = .2 * c; m.stx = -.18 * c; if (v.sp.cm > 24 && !v.hup) vleugels(m, ss(.35, 1, u)); m.leef(dt); return true;
}
// na de sprong hangen de poten nog even
export function poot(v) { return v.st === 'vlieg' && v.los > 0 && v.opT < .45 ? (1 - ss(.06, .42, v.opT)) * .72 : 0; }

// ───── zitten: elke beeldstap, na duw() ─────
export function zit(v, dt) {
  const m = v.m, s = v.sp, h = m.h, cm = s.cm; if (v.afst > 80 || m.vl.visible || v.duik) { v.lz = 1; v.lh = h; v.ld = 9; return; }
  if (!v.lz) { v.ld = v.t0z ? 0 : 9; v.t0z = 1; if (v.open || !STEUN.has(h)) v.klap = 0; } v.lz = 1; v.lh = h; const t = v.ld += dt, water = h === 'water', stam = h === 'stam', loopt = !!v.naar, druk = v.poets > 0 || v.eet || v.dut > 0 || v.rek > 0 || v.koes > 0 || v.bad > 0; let st = m.adem * .012, zij = 0, roll = 0, kn = 0, y = 0;
  // de landing uitveren: het lijf duikt voorover, de staart gaat omhoog, en dan nog een keer kleiner
  if (t < 1.6 && !water && !stam) { const w = cm < 25 ? 17 : cm < 60 ? 11 : 6.5, q = Math.exp(-t * w * .26) * Math.sin(t * w); kn -= q * (cm < 25 ? .17 : .12); st += q * .42; if (h !== 'grond') y -= Math.exp(-t * 3.4) * Math.sin(t * 13) * (h === 'stengel' ? .05 : .02) * Math.min(1, .3 + cm / 50); }
  if (t < 1.2 && !water && !stam) kn += Math.min(.75, v.landP ?? .3) * Math.exp(-t * (cm < 25 ? 13 : cm < 60 ? 8 : 4.5)); // van rem- naar zithouding
  if (v.klap) { const D = cm < 25 ? .18 : cm < 45 ? .34 : cm < 75 ? .5 : .85, k = 1 - ss(.08 * D, D, t); if (k < .03 || v.naar && t > D * .7) { v.klap = 0; dicht(m); } else vleugels(m, k); } // de vleugels blijven even staan en vouwen dan dicht
  // wie wat met zijn staart doet
  if (s.fam === 'lijster' && t < 1.7) st += .5 * ss(.05, .3, t) * ss(1.6, .6, t); // een merel wipt na de landing de staart op en laat hem langzaam zakken
  if (!druk) { const p = (v.t + v.f) % 1; if (s.fam === 'kwik' && !water) { const e = ss(.1, .3, Math.sin(v.t * 1.3 + v.f)); st += Math.sin(v.t * 15) * .2 * (loopt ? .35 : .3 + .7 * e); } else if (s.arch === 'rail' && s.id === 'waterhoen') st += .5 * Math.max(0, Math.sin(cl(((v.t + v.f) % 1.25) / .3) * 3.14)); else if (/roodstaart/.test(s.id)) st += Math.sin(v.t * 58) * .09 * ss(.55, .8, Math.sin(v.t * 2.3 + v.f)); else if (s.fam === 'klauwier') zij = Math.sin(v.t * 5) * .3 * ss(.4, .8, Math.sin(v.t * .8 + v.f)); else if (s.arch === 'ekster' || ['tapuit', 'winterk', 'mees', 'zanger'].includes(s.arch)) st += (s.arch === 'ekster' ? .3 : .16) * Math.max(0, Math.sin(cl(((v.t * .9 + v.f) % 2.7) / .22) * 3.14)); }
  if (!water && !stam) {
    if (loopt) { v.gw = (v.gw ?? 0) * Math.exp(-dt * 6); roll += Math.sin(m.pas * 6.2832) * (WAGGEL[s.arch] ?? .022); }
    else { if ((v.gwT = (v.gwT ?? rnd(1, 5)) - dt) < 0) { v.gwT = rnd(3, 13) * (cm < 25 ? .6 : 1); v.gwD = v.dut > 0 && m.eenpoot ? 1 : Math.random() < .3 ? 0 : (v.gw > 0 ? -1 : 1) * rnd(.45, 1); } v.gw = (v.gw ?? 0) + ((v.gwD ?? 0) - (v.gw ?? 0)) * Math.min(1, dt * (cm < 25 ? 5 : cm < 60 ? 2.6 : 1.5)); roll += v.gw * .045; }
    m.mZit.position.z = (v.gw ?? 0) * m.kit.been * .13; volg(v, dt, druk || loopt || v.pikt > 0 || v.vast === 2 || v.kopDoel !== undefined || v.onrust && cm > 40);
  } else m.mZit.position.z = 0;
  if (m.mZit.visible) { m.mZit.rotation.z = kn; m.mZit.rotation.x += roll; } if (y) m.position.y += y; if (v.dh > 0) { v.dh -= dt; m.position.y += Math.max(0, Math.sin(v.dh / .13 * 3.1416)) * m.kit.schaal * .1; } m.stx = st; m.stzx = zij;
}
// eerst de kop, dan pas het lijf: de kop blijft in de ruimte stilstaan terwijl het lijf erachteraan komt
function volg(v, dt, niet) {
  const m = v.m, cm = v.sp.cm; if (v.sp.fam === 'uil' || niet) { v.dr = v.lhk = 0; return; }
  if (!v.dr) { if (Math.abs(m.draaiDoel) > .7 && Math.abs(m.draai - m.draaiDoel) < .12) { v.lhk = (v.lhk ?? 0) + dt; if (v.lhk > (v.hw ??= rnd(.25, 1.3))) { v.lhk = 0; v.hw = undefined; v.dr = m.draaiDoel * rnd(.6, .95); if (cm < 25) v.dh = .13; } } else v.lhk = 0; return; }
  const st = Math.sign(v.dr) * Math.min(Math.abs(v.dr), dt * (cm < 25 ? 9 : cm < 60 ? 3 : 1.4) * (.35 + Math.min(1, Math.abs(v.dr) * 1.6))); v.dr -= st; if (Math.abs(v.dr) < .02) v.dr = 0; v.kop += st; m.draai -= st; m.draaiDoel -= st; if (cm >= 25 && m.h === 'grond') { m.stap(Math.abs(st) * m.kit.schaal * .16, 0, 0); m.los = 1; }
}
