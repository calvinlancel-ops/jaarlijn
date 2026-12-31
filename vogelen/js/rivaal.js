// Wie ziet een zeldzame vogel het eerst? Meestal is het tegen Rutger (rutger.js), en één keer, in zijn eigen verhaal, tegen Bram.
import * as G from './game.js';
import * as L from './leven.js';
import { Mens, mode } from './mens.js';
import { grond, vloer } from './world.js';
import { RACE, uiterlijk } from './rutgertekst.js';
const { P, scene, haak } = G, kies = l => l[Math.random() * l.length | 0], af = (a, b, c, d) => Math.hypot(a - c, b - d);
export const stand = () => G.S.rivaal ??= { jij: 0, bram: 0, nu: null, rust: 150 };
const ROEP = ['Ik ben al onderweg. Wie is er eerst?', 'Volgers, hou je vast. Dit wordt hem.', 'Deze is van mij. Of ben jij sneller?', 'Ik zit al in de auto. Jij ook?'], WINT = ['Oké. Jij was eerst. Hij is wel mooier van dichtbij, zeker?', 'Hoe doe je dat toch? Volgende keer ben ik er vroeger bij.', 'Ik stond bij de verkeerde boom. Knap gedaan.'], VERLIES = ['Gezien! Ik heb hem. Ga ook kijken, hij zit er nog.', 'Te laat! Maar hij zit er mooi bij, dus kom gerust.', 'Deze is voor mij. Ik zeg niks tegen je volgers. O nee, die heb je niet.'];
let bram = null, wT = 0, dwing = false; const mag = () => (G.S.rutger?.m ?? 0) > 0 && !haak.rutgerKomt?.() /* zodra je Rutger kent, en hij niet net onderweg is naar jou */; const isR = n => n?.wie === 'rutger'; haak.rutgerRace = () => isR(G.S.rivaal?.nu) && (!G.S.rivaal.nu.klaar || !!bram);
const zoekM = n => G.meldingen.find(m => m.sp.id === n?.id);
function begin(m, wie) { const s = stand(), d = af(m.x, m.z, P.x, P.z); m.bekend = 1; s.nu = { id: m.sp.id, t: Math.round(Math.min(660, Math.max(330, 260 + d / 6))), klaar: 0, wie }; G.meld('rivaal', 'begin', m, kies(wie ? RACE.roep : ROEP), wie); G.bewaar(); }
export const duel = () => { dwing = true; const s = stand(); if (isR(s.nu)) { s.nu = null; beeld(null); } /* Bram gaat even voor */ };
function win(sp) { const s = stand(), n = s.nu; if (!n || n.klaar || n.id !== sp.id) return; const m = zoekM(n); s.nu = m ? { ...n, klaar: 1, na: 40 } : null; const r = isR(n); r ? G.S.rutger.race[0]++ : s.jij++; setTimeout(() => { L.verdien(60, r ? 'eerder dan Rutger' : 'eerder dan Bram'); G.meld('rivaal', 'win', m ?? { sp }, kies(r ? RACE.winst : WINT), n.wie); }, 3200); }
export const tekst = () => { const n = G.S.rivaal?.nu; if (!n || n.klaar) return ''; const m = zoekM(n); if (!m) return ''; return `${isR(n) ? 'Rutger' : 'Bram'} ziet de ${m.sp.naam.toLowerCase()} over ${Math.floor(n.t / 60)}.${String(Math.floor(n.t % 60)).padStart(2, '0')}`; };
export function stap(dt) {
  if (G.spel.praat) return; const s = stand(), n = s.nu; if ((wT -= dt) < 0) { wT = 1;
    if (!n) { if (!mag() && !dwing) return; s.rust -= 1; if (s.rust <= 0 || dwing) { let m = G.meldingen.find(m => m.sp.z > 3 && !G.gezien(m.sp.id) && (haak.open?.(m.pl.id) ?? true) && !['eiland', 'oog'].includes(m.pl.id)); if (!m && dwing) for (let i = 0; i < 12 && !m; i++) { const q = G.nieuweMelding(4); if (q && (i > 7 || !G.gezien(q.sp.id)) && !['eiland', 'oog'].includes(q.pl.id)) m = q; } if (m) { const wie = dwing ? undefined : 'rutger'; dwing = false; s.rust = 720; begin(m, wie); } else s.rust = 30; } }
    else { const m = zoekM(n); if (!m || n.klaar && (n.na -= 1) < 0 && af(m.x, m.z, P.x, P.z) > 230) { s.nu = null; } else { beeld(m, n); const d = G.doelwit; if (!n.klaar && d && d.sp.id === n.id && G.uit.g !== 'oog' && G.gezien(n.id) && d.licht > .22) win(d.sp); } } if (!s.nu) beeld(null); }
  if (n && !n.klaar && (n.t -= dt) <= 0) { const m = zoekM(n); n.klaar = 1; n.na = 240; const r = isR(n); if (!r) s.bram++; else if (m) haak.rutgerZag?.(m.sp, m.pl); if (m) G.meld('rivaal', 'verlies', m, kies(r ? RACE.verlies : VERLIES), n.wie); G.bewaar(); }
}
function beeld(m, n) { // hij komt op het laatst aan en blijft dan nog even staan kijken
  const wil = m && (n.klaar || n.t < 45) && af(m.x, m.z, P.x, P.z) < 240; if (!wil) { if (bram && (!m || af(bram.x, bram.z, P.x, P.z) > 60)) { bram.m.removeFromParent(); bram = null; } return; } if (bram && af(bram.x, bram.z, m.x, m.z) > 130) { bram.m.removeFromParent(); bram = null; } if (bram) return;
  for (let i = 0; i < 90; i++) { const h = i * 2.4, r = 17 + i * .9, x = m.x + Math.cos(h) * r, z = m.z + Math.sin(h) * r; if (grond(x, z) < .3 || af(x, z, P.x, P.z) < 9 || G.W.botst(x, z, .6, vloer(x, z)) || G.W.bomenBij(x, z, 1.6).length || G.zone(x, z) === 'riet' && i < 80) continue; const ru = isR(n), q = new Mens(ru ? uiterlijk(mode.koud, mode.warm) : { nr: 2, jas: '#c8501e', kijker: 1 }); q.position.set(x, vloer(x, z), z); q.rotation.y = Math.atan2(-(m.x - x), -(m.z - z)); q.kijkt = true; scene.add(q); bram = { m: q, x, z, rutger: ru }; return; }
}
export const bramNu = () => bram; export const loop = dt => bram?.m.loop(dt, 0); haak.bramWeg = () => !!(bram && !bram.rutger || G.S.rivaal?.nu && !G.S.rivaal.nu.klaar && !isR(G.S.rivaal.nu));
G.op('soort', (sp, p, hoe) => { if (hoe !== 'gehoord') win(sp); });
