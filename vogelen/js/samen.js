// Samen onderweg: iemand loopt een stuk met je mee, fietst naast je of stapt bij je in, en praat intussen door.
// Jij houdt altijd de besturing. De zin staat klein onderin; antwoorden kan met 1, 2 of 3 (of een tik), en wie niets zegt, die zegt niets.
import * as G from './game.js';
import * as stem from './stem.js';
import * as mo from './modellen.js';
import * as spoel from './doorspoelen.js';
import { vloer, nat } from './world.js';
const { THREE, P, spel, haak, scene } = G, af = (a, b, c, d) => Math.hypot(a - c, b - d), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), hoek = a => Math.atan2(Math.sin(a), Math.cos(a));
const $ = document.createElement('div'); $.id = 'samen'; $.setAttribute('aria-live', 'polite'); document.body.append($);
let nu = null; /* { …o, q: de loper, Z: de zin of keuze die nu loopt } */ export const bezig = () => nu, wie = () => nu?.id;
// ───── plaats in een voertuig: naast je. In de boot zit je metgezel op het bankje voorin, met zijn gezicht naar je toe
const STOEL = { auto: [.36, .16, .5, .36], jeep: [.36, .3, .44, .4], wagen: [.36, .16, .5, .36], busje: [.38, .32, -.52, .5], boot: [.3, .06, -1.6, .5, Math.PI] };
export const plaats = () => !P.voertuig || !!STOEL[P.voertuig.type];

// ───── lopen ─────
const vast = (x, z) => nat(x, z) || G.W.botst(x, z, .3, vloer(x, z)) || !!haak.versperd?.(x, z, .5);
function vrijePlek(r, achter) { const h0 = P.yaw + (achter ? Math.PI : -1.1), y = vloer(P.x, P.z); for (let i = 0; i < 26; i++) { const h = h0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (achter ? .11 : .26), x = P.x - Math.sin(h) * r, z = P.z - Math.cos(h) * r; if (!vast(x, z) && Math.abs(vloer(x, z) - y) < 1.4) return [x, z]; } return null; }
function zetBij(q, r, achter) { const p = vrijePlek(r, achter) ?? (r > 2.5 ? vrijePlek(2.2, achter) : null); if (!p) return false; q.x = p[0]; q.z = p[1]; q.y = vloer(q.x, q.z); q.v = 0; q.h = Math.atan2(-(P.x - q.x), -(P.z - q.z)); q.m.px0 = undefined; return true; }
function neer(q) { q.m.position.set(q.x, q.y, q.z); q.m.rotation.set(0, q.h, 0); }
function loper(q, dt) {
  const m = q.m, d = af(q.x, q.z, P.x, P.z), v = P.voertuig; q.sprong = af(P.x, P.z, q.px ?? P.x, q.pz ?? P.z) > 40; q.px = P.x; q.pz = P.z;
  // in en uit de auto of de boot
  if (v && !q.uit) { const S = STOEL[v.type]; if (S && !q.in) { q.weg = 0; q.inT = (q.inT ?? 0) + dt; const s = Math.sin(v.h), c = Math.cos(v.h), dx = v.x + c * 1.35 - q.x, dz = v.z - s * 1.35 - q.z; if (Math.hypot(dx, dz) < .7 || q.inT > (d < 14 ? 5 : 1.2) || d > 30) { q.in = v; q.inT = 0; afstap(q); G.geluid.tik.deur(); } else { ga(q, dt, v.x + c * 1.35, v.z - s * 1.35, 2.6); return; } } else if (!S) { q.weg = 1; m.visible = false; if (q.fg) q.fg.visible = false; q.in = null; return; } }
  if (q.in) { if (v === q.in) { zit(q, dt); return; } const b = q.in; q.in = null; if (q.uit || !v) { let p = null; for (let i = 0; i < 14 && !p; i++) { const h = b.h - Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .42, r = b.vaart ? 2.6 : 1.55, x = b.x - Math.sin(h) * r, z = b.z - Math.cos(h) * r; if (!vast(x, z) && af(x, z, P.x, P.z) > .7) p = [x, z]; } if (p) { q.x = p[0]; q.z = p[1]; q.y = vloer(q.x, q.z); q.h = b.h; } else zetBij(q, 1.6); m.px0 = undefined; G.geluid.tik.deur(); } }
  if (q.weg) { if (v) return; q.weg = 0; m.visible = true; zetBij(q, 9, 1) || zetBij(q, 2); }
  if (q.uit && (q.sprong || d > 85)) { afstap(q); const p = q.uit.x !== undefined ? q.uit : null; if (p) { q.x = p.x; q.z = p.z; q.y = vloer(p.x, p.z); q.h = p.kijk ?? q.h; neer(q); } klaarMet(q, !!p); return; } // hij was al op weg, en jij bent nu ergens anders
  if (q.sprong || d > 85) { if (!zetBij(q, 2.4)) zetBij(q, 5, 1); } // je reisde: hij is er gewoon ook
  else if (d > 34 && !q.uit && (q.kwijt = (q.kwijt ?? 0) + dt) > 3) { const a = Math.abs(hoek(Math.atan2(-(q.x - P.x), -(q.z - P.z)) - P.yaw)); if (a > 1.25 && zetBij(q, 17, 1)) q.kwijt = 0; } else if (d < 30) q.kwijt = 0;
  // welke kant loop je op? Niet waar je kijkt, maar waar je gaat
  const sn = Math.hypot(P.vx, P.vz), loopt = sn > .45 && P.snel > .3; if (loopt) { const h = Math.atan2(-P.vx, -P.vz); q.ph = q.ph === undefined ? h : q.ph + hoek(h - q.ph) * Math.min(1, dt * 3); } q.stil = loopt ? 0 : (q.stil ?? 0) + dt;
  fietst(q, P.fiets && !q.uit, dt);
  if (q.uit) { weggaan(q, dt); return; }
  if (!loopt) { // je staat stil: hij komt naast je staan en kijkt je aan
    if (d > 2.7) { ga(q, dt, P.x, P.z, cl((d - 1.7) * 1.1, .5, d > 9 ? 4.6 : 2)); return; } if (d < .8 && q.v < .05) { const k = .8 - d, x = q.x + (q.x - P.x) / (d || 1) * k * dt * 2, z = q.z + (q.z - P.z) / (d || 1) * k * dt * 2; if (!vast(x, z)) { q.x = x; q.z = z; } } staan(q, dt); return; }
  const s = Math.sin(q.ph), c = Math.cos(q.ph), zij = q.fg ? 1.5 : 1.2; let tx = 0, tz = 0; if ((q.kantT = (q.kantT ?? 0) - dt) < 0) { q.kantT = .5; q.kant ??= 1; const kan = k => { const x = P.x + c * zij * k - s * 1.1, z = P.z - s * zij * k - c * 1.1; return !vast(x, z) && Math.abs(vloer(x, z) - vloer(P.x, P.z)) < .55; }; q.smal = 0; if (!kan(q.kant)) { if (kan(-q.kant)) q.kant *= -1; else q.smal = 1; } }
  if (q.smal) { tx = P.x + s * 1.7; tz = P.z + c * 1.7; } else { tx = P.x + c * zij * q.kant - s * .35; tz = P.z - s * zij * q.kant - c * .35; }
  // zelfde snelheid als jij, plus wat nodig is om op zijn plek te blijven
  const ex = tx - q.x, ez = tz - q.z, D = Math.hypot(ex, ez), k = D < .4 ? 0 : (D - .4) / D * (D > 4 ? 1.3 : .85), vx = P.vx + ex * k, vz = P.vz + ez * k, W = Math.hypot(vx, vz); ga(q, dt, q.x + vx, q.z + vz, Math.min(W, q.fg ? 9 : 6.6), 1);
}
// een stap in de richting van een punt: eerst omdraaien, dan doorlopen, en om obstakels heen
function ga(q, dt, x, z, wil, volgt) {
  const h0 = Math.atan2(-(x - q.x), -(z - q.z)); let h = h0, dicht = true; for (const k of [0, .35, -.35, .8, -.8, 1.35, -1.35]) { const H = h0 + k * (q.om ?? 1), r = .45 + q.v * .12; if (!vast(q.x - Math.sin(H) * r, q.z - Math.cos(H) * r)) { h = H; dicht = false; if (k) q.om = Math.sign(k * (q.om ?? 1)); break; } } if (dicht) wil = 0;
  const e = hoek(h - q.h), snel = q.fg ? 2.4 : 4.2; q.h += cl(e * Math.min(1, dt * (volgt ? 6 : 7)), -snel * dt, snel * dt); const f = Math.max(Math.abs(e) > 1.2 ? .04 : .2, Math.cos(e)); q.v += cl(wil * f - q.v, -7 * dt, 5 * dt); const nx = q.x - Math.sin(q.h) * q.v * dt, nz = q.z - Math.cos(q.h) * q.v * dt; if (!vast(nx, nz) || vast(q.x, q.z)) { q.x = nx; q.z = nz; } else q.v *= .5;
  q.y += (vloer(q.x, q.z) - q.y) * Math.min(1, dt * 12); beweeg(q, dt);
}
function staan(q, dt) { q.v = Math.max(0, q.v - 6 * dt); const e = hoek(Math.atan2(-(P.x - q.x), -(P.z - q.z)) - q.h); if (Math.abs(e) > .5) q.dr = 1; if (Math.abs(e) < .08) q.dr = 0; if (q.dr) q.h += cl(e * Math.min(1, dt * 4), -2.2 * dt, 2.2 * dt); if (q.v > .05) { q.x -= Math.sin(q.h) * q.v * dt * .5; q.z -= Math.cos(q.h) * q.v * dt * .5; } q.y += (vloer(q.x, q.z) - q.y) * Math.min(1, dt * 12); beweeg(q, dt); }
function beweeg(q, dt) { if (q.fg) { q.fg.position.set(q.x, q.y, q.z); const om = hoek(q.h - (q.fh ?? q.h)) / Math.max(dt, .004); q.fh = q.h; q.fk = (q.fk ?? 0) + (cl(om * q.v * .07, -.2, .2) - (q.fk ?? 0)) * Math.min(1, dt * 5); q.fg.rotation.set(0, q.h, q.fk); q.fg.f.wielen?.rol(q.v * dt, 0); q.m.fiets(dt, q.v); if (q.fg.f.trap) q.fg.f.trap.rotation.x = -q.m.f * 6.28318; return; } neer(q); q.m.loop(dt, q.v < .04 ? 0 : q.v); }
// fiets jij, dan fietst hij ook
function fietst(q, aan, dt) { if (aan && !q.fg) { if ((q.fT = (q.fT ?? 0) + dt) < .5) return; const g = new THREE.Group(), f = mo.fiets('#1e4a38'); g.f = f; g.add(f); scene.add(g); q.m.position.set(0, 0, 0); q.m.rotation.set(0, 0, 0); g.add(q.m); g.rotation.order = 'YXZ'; q.fg = g; q.fT = 0; q.fh = undefined; } else if (!aan) { q.fT = 0; afstap(q); } }
function afstap(q) { if (!q.fg) return; q.fg.removeFromParent(); q.fg = null; scene.add(q.m); neer(q); q.m.px0 = undefined; }
function zit(q, dt) { const v = q.in, [ox, oy, oz, H, om = 0] = STOEL[v.type], s = Math.sin(v.h), c = Math.cos(v.h); q.x = P.x; q.z = P.z; q.y = vloer(P.x, P.z); q.h = v.h; q.m.visible = true; q.m.rotation.order = 'YXZ'; q.m.position.set(v.x + c * ox + s * oz, v.m.position.y + oy, v.z - s * ox + c * oz); q.m.rotation.set(om ? -v.m.rotation.x : v.m.rotation.x, v.h + om, om ? -v.m.rotation.z : v.m.rotation.z); q.m.zitten(dt, null, H); }
// klaar met praten: hij gaat zijn eigen weg, of naar de plek waar je hem straks weer spreekt
function weggaan(q, dt) {
  const d = af(q.x, q.z, P.x, P.z); q.uitT += dt; const p = q.uit.x !== undefined ? q.uit : null; if (p) { const D = af(p.x, p.z, q.x, q.z); const weg = Math.abs(hoek(Math.atan2(-(q.x - P.x), -(q.z - P.z)) - P.yaw)) > 1.3; if (D < (q.uitD ?? 1e9) - .3) { q.uitD = D; q.uitS = 0; } else q.uitS = (q.uitS ?? 0) + dt; if (q.uitA) q.uitS += dt; /* er is hij, of hij zit ergens vast, of hij is uit het zicht: dan staat hij er al */ if (q.uitA || D < .35 || q.uitS > 9 || D > 170 || D > 6 && d > 24 && weg) { if (!q.uitA) { q.uitA = 1; q.uitS = 0; if (D > 6) q.h = p.kijk ?? q.h; /* buiten beeld: dan staat hij meteen goed */ } q.x = p.x; q.z = p.z; q.y = vloer(q.x, q.z); const e = hoek((p.kijk ?? q.h) - q.h); q.v = 0; q.h += e * Math.min(1, dt * 4); beweeg(q, dt); if (Math.abs(e) < .1 || q.uitS > 11) klaarMet(q, 1); return; } ga(q, dt, p.x, p.z, cl(D * 1.2, .45, D > 40 ? 2 : 1.5)); return; }
  if (q.uitT < 1.1) { staan(q, dt); return; } q.uith ??= Math.atan2(q.x - P.x, q.z - P.z) + Math.PI + .35; /* staat er iets in de weg, dan een andere kant op */ if (q.v < .7 && (q.vastT = (q.vastT ?? 0) + dt) > 1.6) { q.uith += 1.1; q.vastT = 0; } ga(q, dt, q.x - Math.sin(q.uith) * 4, q.z - Math.cos(q.uith) * 4, 1.45); const weg = Math.abs(hoek(Math.atan2(-(q.x - P.x), -(q.z - P.z)) - P.yaw)) > 1.3; if (d > 75 || d > 26 && weg || q.uitT > 100) klaarMet(q, 0);
}
function klaarMet(q, blijft) { const n = nu; if (n?.q === q) nu = null; q.m.mee = 0; if (!blijft) q.m.removeFromParent(); n?.terug?.(blijft ? q : null); }

// ───── praten ─────
const kan = () => !spel.praat && !spel.pauze && !spel.film && !spel.titel, STOP = Symbol('stop');
function toon(naam, t, soort = '') { if (!t) { $.className = ''; return; } $.innerHTML = '<div class="s-r"><b></b><span></span></div><div class="s-k"></div>'; const b = $.querySelector('b'); b.textContent = naam; b.hidden = !naam; $.querySelector('span').textContent = t; $.className = 'aan ' + soort; }
function zin(n) { const Z = n.Z, m = n.q.m; Z.t = 0; Z.af = null; m.praat = 0; toon(Z.zelf ? '' : n.naam, Z.tekst, Z.zelf ? 'zelf' : ''); if (Z.zelf) return; m.praat = 1; stem.zetBelt(1); stem.zeg(Z.tekst, n.naam, n.nr ?? 0, () => { if (n.Z === Z && Z.af === null) { Z.af = Z.t; m.praat = 0; } }, { hard: .95, bel: 1 }); m.lip = stem.lip; }
const zwijg = n => { stem.zwijg(); n.q.m.praat = 0; n.q.m.lip = null; stem.zetBelt(0); };
function verder(n, r) { const Z = n.Z; n.Z = null; n.stilT = 0; Z.ja(r); }
function keuzes(n) { const Z = n.Z; toon(Z.vraag ? n.naam : '', Z.vraag || ' ', 'keuze'); if (!Z.vraag) $.querySelector('.s-r').hidden = true; $.querySelector('.s-k').innerHTML = Z.keus.map((t, i) => `<button><kbd>${i + 1}</kbd><span></span></button>`).join('') + (Z.max ? '<u><i></i></u>' : ''); $.querySelectorAll('.s-k button').forEach((b, i) => { b.lastChild.textContent = Z.keus[i]; b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); kies(n, i); }; }); }
function kies(n, i) { const Z = n.Z; if (!Z?.keus || Z.t < .15) return; toon(); G.geluid.tik.klik(); verder(n, i); }
function praatStap(n, dt) {
  const q = n.q, Z = n.Z; if (!kan()) { if (Z && !n.pauze) { n.pauze = 1; if (Z.tekst && Z.begon) zwijg(n); toon(); } return; } // een scherm open of een ander gesprek? Straks zegt hij deze zin nog een keer
  if (n.pauze) { n.pauze = 0; if (Z?.begon) { if (Z.tekst) zin(n); else if (Z.keus) keuzes(n); } }
  if (!Z) { if (stem.belt && n.wachtOp) stem.zetBelt(0); if (n.wachtOp?.()) { const f = n.wachtOp.ja; n.wachtOp = null; f(); } return; }
  if (!Z.begon) { if (q.weg || !q.in && af(q.x, q.z, P.x, P.z) > 13) return; /* eerst weer bij elkaar */ Z.begon = 1; if (Z.keus) keuzes(n); else if (Z.tekst) zin(n); }
  Z.t += dt; if (Z.keus) { if (Z.max) { const b = $.querySelector('.s-k i'); if (b) b.style.width = cl(1 - Z.t / Z.max) * 100 + '%'; if (Z.t > Z.max) { toon(); verder(n, Z.std); } } return; }
  if (Z.stil) { if (Z.t > Z.stil) verder(n); return; } const min = .9 + Z.tekst.length * .05; if (Z.zelf ? Z.t < min : Z.af > .8 ? Z.t < Z.af + .45 : Z.af === null ? Z.t < min + 14 : Z.t < min) return; spoel.hoorde(Z.zelf ? '' : n.naam, Z.tekst); toon(); q.m.praat = 0; verder(n);
}
// 1, 2 en 3 zijn even je antwoorden, en niet je kijker
addEventListener('keydown', e => { const Z = nu?.Z; if (!Z?.keus || !Z.begon || !kan() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const i = /^(Digit|Numpad)([1-9])$/.exec(e.code)?.[2] - 1; if (!(i < Z.keus.length)) return; e.preventDefault(); e.stopImmediatePropagation(); kies(nu, i); }, true);
/** Loop samen op. o: { id, naam, nr, m: een Mens die al ergens staat, scene(z), extra: meer voor z, doel(): {x, z, naam, r} of niets, klaar(): uitgepraat en aangekomen, na: plek { x, z, kijk } waar hij daarna blijft, terug(q): wat er met hem gebeurt als hij weg is } */
export function start(o) {
  koppel(); if (nu) stop(1); const p = o.m.position, q = { m: o.m, x: p.x, z: p.z, y: p.y, h: o.m.rotation.y, v: 0, kant: 1 }, n = nu = { ...o, q, Z: null }; q.m.mee = 1; q.m.kijkt = false; spel.samen = true;
  const belofte = f => new Promise((ja, nee) => { if (nu !== n || q.uit) return nee(STOP); n.nee = nee; f(ja); }), wacht = Z => belofte(ja => { n.Z = { ...Z, ja, t: 0 }; });
  const z = { nu: G.maand(), zeg: t => wacht({ tekst: t }), vertel: t => wacht({ tekst: t, zelf: 1 }), stil: s => wacht({ stil: s }),
    /** met een balkje dat leegloopt: wie niets kiest krijgt keuze std. wacht: 1 = blijft staan tot je kiest */ kies: (K, k = {}) => wacht({ keus: K, vraag: k.vraag, max: k.wacht ? 0 : k.max ?? 17, std: k.std ?? 0 }),
    /** wacht tot iets waar is, bijvoorbeeld tot je halverwege bent */ tot: f => belofte(ja => { const w = () => f(); w.ja = ja; n.wachtOp = w; }), ver: () => { const D = n.doel?.(); return D ? af(D.x, D.z, P.x, P.z) : 0; }, inAuto: () => !!q.in, mens: q.m, ...o.extra };
  (async () => { try { await n.scene(z); } catch (e) { if (e !== STOP) { console.error(e); if (nu === n) stop(); } return; } if (nu !== n) return; spoel.bewaar(); zwijg(n); n.af = 1; })(); return n;
}
const plekNa = n => (typeof n.na === 'function' ? n.na() : n.na) ?? {};
/** breek het af: hij loopt zijn eigen weg. meteen: 1 = hij is er gewoon niet meer */
export function stop(meteen) { const n = nu; if (!n) return; toon(); if (!n.af) zwijg(n); n.Z = null; n.wachtOp = null; spel.samen = false; const f = n.nee; n.nee = null; if (meteen) { afstap(n.q); klaarMet(n.q, 0); } else if (!n.q.uit) { n.q.uit = plekNa(n); n.q.uitT = 0; } f?.(STOP); }
export function stap(dt) {
  const n = nu; if (!n || dt <= 0) return; const q = n.q; loper(q, dt); if (nu !== n || q.uit) return; praatStap(n, dt); if (!n.af) return;
  const D = n.doel?.(), v = P.voertuig; if (D && (af(D.x, D.z, P.x, P.z) > D.r || v && Math.abs(v.v) > 1.5) || !kan()) return; if (v && q.in) { if (!n.zei) { n.zei = 1; G.meld('toast', `<b>Je bent er</b>Stap uit, dan gaat ${n.naam.split(' ')[0]} ook.`, '', 4000); } return; }
  spel.samen = false; stem.zetBelt(0); const f = n.klaar; n.klaar = null; f?.(); if (nu !== n) return; q.uit = plekNa(n); q.uitT = 0;
}
// aan de lus: elk beeld, anders schokt iemand die naast je loopt. En wie samen loopt te praten, loopt wat rustiger. Met Shift ren je gewoon door
let vastgemaakt = 0; const tred = () => nu && !nu.af && !nu.q.uit && !P.laag && (P.fiets || !G.invoer.ren) && af(nu.q.x, nu.q.z, P.x, P.z) < 16 ? P.fiets ? G.S.spul.ebike ? .38 : .52 : .64 : 1;
function koppel() { if (vastgemaakt) return; vastgemaakt = 1; const oud = haak.speler, sl = haak.slib; haak.speler = dt => { oud?.(dt); stap(dt); }; haak.slib = () => (sl?.() ?? 1) * tred(); }
/* zo loopt iedereen die niet zomaar rechtuit moet: rutger.js gebruikt het ook */ export const loop = { ga, staan, vast };
export const test = { vrijePlek, STOEL };
