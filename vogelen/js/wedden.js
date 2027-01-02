// Een weddenschap met Rutger. Jij kiest de vogel en de inzet, Riet bewaart het geld, en wie hem voor zonsondergang het eerst door de kijker heeft krijgt alles.
import * as G from './game.js';
import * as L from './leven.js';
import * as R from './rutger.js';
import * as T from './rutgertekst.js';
import * as bel from './belletje.js';
import * as App from './groepsapp.js';
import { PLEKKEN, zone } from './world.js';
import { inMaand, kansIn } from './species.js';
const { SPECIES, BY_ID, spel, haak } = G, WIE = { naam: T.NAAM, nr: T.NR }, NIET = new Set(['eiland', 'oog', 'sternplaat', 'kreken', 'wadloop']), nu = () => G.S.dag * 24 + G.S.uur, rnd = (a, b) => a + Math.random() * (b - a), kies = l => l[Math.random() * l.length | 0], zon = () => G.SEIZOEN[G.seizoen()];
/* zoveel uur heeft hij nodig: een gewone vogel heeft hij gauw, een schaarse soms pas na donker en dan dus niet */ const DUUR = [0, [2.2, 8], [4, 13], [6, 19]]; export const INZET = [10, 25, 50];
const st = () => R.st(), wed = () => st().wed ?? null, grote = () => ['plan', 'loopt', 'uit'].includes(st().gd?.st);
export const plekken = sp => PLEKKEN.filter(p => !NIET.has(p.id) && haak.open?.(p.id) !== false && sp.plekken.some(q => p.zones.includes(q[0]) && q[1] !== 'lucht'));
export const loopt = () => ['plan', 'loopt'].includes(wed()?.st) ? wed() : null;
/** mag het nu? Anders de reden */ export const magNiet = () => !R.kent() ? 'x' : grote() ? 'dag' : wed()?.dag === G.S.dag && !loopt() ? 'al' : G.S.geld < INZET[0] ? 'geld' : '';
/** vandaag nog, of begint het morgen als de zon op is? */ export const begin = () => { const Z = zon(), u = G.S.uur; return u < Z.op - .2 ? { van: G.S.dag * 24 + Z.op, tot: G.S.dag * 24 + Z.neer, later: 1 } : u > Z.neer - 3.5 ? { van: G.S.dag * 24 + 24 + Z.op, tot: G.S.dag * 24 + 24 + Z.neer, later: 1 } : { van: nu(), tot: G.S.dag * 24 + Z.neer, later: 0 }; };
let beurt = 0; export const anders = () => { beurt++; };
/** negen vogels om uit te kiezen: van elk drie gewone, minder gewone en schaarse. Wat je vandaag al zag of wat hier nu zit doet niet mee */
export function keus() {
  const m = G.maand(), later = begin().later, al = new Set([...(!later && G.S.dl?.dag === G.S.dag ? G.S.dl.l : []), ...G.vogels.map(v => v.sp?.id)]), K = SPECIES.filter(s => s.z < 4 && s.ti.includes('d') && s.id !== 'sneeuwuil' && !al.has(s.id) && inMaand(s, m) && (s.z > 2 || kansIn(s, m) > 0 && s.d.m[m - 1] === '2') /* een merel vindt iedereen, en een smient in juni niemand */ && !s.plekken.every(p => ['dorp', 'stad', 'zee'].includes(p[0])) && plekken(s).length), uit = [];
  for (const z of [1, 2, 3]) { const A = K.filter(s => s.z === z).map(s => [R.test.zaad(G.S.spel, 'wed', G.S.dag, beurt, s.id), s]).sort((a, b) => a[0] - b[0]); uit.push(...A.slice(0, 3).map(q => q[1])); } return uit;
}
export function start(id, inzet) {
  const sp = BY_ID[id], b = begin(), s = st(); if (!sp || loopt() || G.S.geld < inzet) return false; const [a, c] = DUUR[sp.z] ?? DUUR[3], w = s.wd ?? [0, 0, 0], hulp = Math.max(-.12, Math.min(.35, .12 * (w[1] - w[0]))); /* verlies je steeds, dan is hij wat minder snel */
  s.wed = { id, inzet, van: b.van, tot: b.tot, op: b.van + rnd(a, c) * (1 + hulp), pl: kies(plekken(sp)).id, st: b.later ? 'plan' : 'loopt', dag: G.S.dag }; L.verdien(-inzet, 'je inzet, bij Riet'); G.bewaar(); G.meld('wed', 'start', s.wed); setTimeout(() => { if (loopt()) bel.roep(WIE, kies(b.later ? T.WED.morgen : T.WED.aan)); }, 1500); return true;
}
function klaar(hoe) {
  const s = st(), w = s.wed, sp = BY_ID[w.id]; w.st = hoe; w.dag = G.S.dag; (s.wd ??= [0, 0, 0])[hoe === 'winst' ? 0 : hoe === 'verlies' ? 1 : 2]++; if (hoe === 'winst') L.verdien(w.inzet * 2, 'gewonnen van Rutger'); else if (hoe === 'gelijk') L.verdien(w.inzet, 'je inzet terug'); if (hoe === 'verlies') R.schrijf(s, { sp, pl: PLEKKEN.find(p => p.id === w.pl) });
  G.meld('dagboek', hoe === 'winst' ? `Gewed met Rutger om een ${sp.klein ?? sp.naam}. Ik had hem het eerst.` : hoe === 'verlies' ? `Gewed met Rutger om een ${sp.klein ?? sp.naam}. Hij was eerder.` : `Gewed met Rutger om een ${sp.klein ?? sp.naam}. Geen van ons vond hem.`); G.bewaar(); G.meld('wed', hoe, w); bel.bel(WIE, kies(T.WED[hoe]));
}
function seconde() {
  const s = st(), w = s.wed, t = nu(); if (!w) { if (!s.wedtip && s.m > 1 && s.t > 150 && App.app().l.length && !grote()) { s.wedtip = 1; App.stuur(3, { w: 'rutger', jij: 'rutger', t: T.WED.durf }); } return; }
  if (w.st === 'plan') { if (t < w.van) return; w.st = 'loopt'; G.meld('wed', 'begin', w); G.bewaar(); }
  if (w.st !== 'loopt') return; const d = Math.floor(w.van / 24), gezien = G.S.dag === d && G.S.dl?.dag === d && G.S.dl.l.includes(w.id);
  if (gezien && t <= w.tot + .3) return klaar('winst'); if (t >= w.op && w.op < w.tot) return klaar('verlies'); if (t >= w.tot) return klaar('gelijk');
  const f = (t - w.van) / (w.tot - w.van); for (const [i, g] of [[1, .28], [2, .62]]) if (f > g && (w.app ?? 0) < i) { w.app = i; if (App.app().l.length) App.stuur(1, { w: 'rutger', jij: 'rutger', t: kies(T.WED.app[i - 1]) }); }
}
/* zoek je op de goede plek, dan komt de vogel daar ook echt voorbij: je wint op zoeken, niet op geluk */ haak.wens = g => { const w = st().wed; if (w?.st !== 'loopt') return null; const sp = BY_ID[w.id]; return sp?.plekken.some(p => p[0] === g) ? sp : null; };
export const hierGoed = () => { const w = wed(), g = zone(G.P.x, G.P.z); return !!w && BY_ID[w.id].plekken.some(p => p[0] === g); };
let sT = 1; { const oud = haak.verhaal; haak.verhaal = dt => { oud?.(dt); if (spel.titel || spel.film || !G.S || !R.kent() || (sT -= dt) > 0) return; sT = .6; if (!spel.praat) seconde(); }; }
export const test = { seconde, klaar };
