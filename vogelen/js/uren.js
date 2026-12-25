// De uren laten lopen: zit je op een bankje of lig je in het gras, dan razen de wolken voorbij, draaien de schaduwen mee en komen en gaan de vogels.
import * as G from './game.js';
import './leven.js';
const { P, uit, spel, haak, vogels } = G, SEC = 3.2; // zoveel tellen duurt een uur
let wil = 0, k = 0, begin = 0, vT = 0, uurT = 0;
export const kan = () => !P.voertuig && (!!P.zit || P.laag === 2) && uit.g === 'oog' && !spel.praat && !spel.film && !spel.titel, loopt = () => wil > 0, vaart = () => k;
const nu = () => G.S.dag * 24 + G.S.uur;
export function wissel() { if (wil) { wil = 0; return true; } if (!kan()) return false; wil = 1; begin = nu(); G.geluid.demp(.45); return true; }
function stap(dt) {
  if (wil && (!kan() || spel.pauze || nu() - begin > 24)) wil = 0; if (!wil && k === 0) return; const was = k; k += (wil - k) * Math.min(1, dt * (wil ? .9 : 2.6)); if (!wil && k < .01) { k = 0; G.geluid.demp(1); G.bewaar(); G.meld('gereedschap', uit.g); }
  if (k <= 0) return; G.S.uur += dt * k / SEC; if (G.S.uur >= 24) G.verstrijk(0); G.verlicht(); if (was < .5 !== k < .5) G.meld('gereedschap', uit.g);
  if ((vT -= dt * k) < 0) { vT = .55; const L = vogels.filter(v => v.st === 'zit' && !v.vast && !v.kroost && !v.toneel && v.afst > 12 && v.afst < 160), v = L[Math.random() * L.length | 0]; if (v) v.opvliegen(true); } /* wie er zat gaat, en de volgende komt */
}
const oud = haak.speler; haak.speler = dt => { oud?.(dt); stap(dt); };
export const knop = () => loopt() ? { tekst: 'Stop de tijd', toets: 'KeyU', f: wissel } : kan() ? { tekst: 'Laat de uren lopen', toets: 'KeyU', f: wissel } : null;
export const test = { stap, stand: () => ({ wil, k, begin }) };
