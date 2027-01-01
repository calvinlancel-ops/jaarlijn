// Wijs je op de kaart een plek aan, dan maakt het spel die alvast klaar: de gebouwen en planten die daar pas gebouwd worden als je in de buurt komt, de tekenprogramma's, en de vogels die er straks zitten.
// Terwijl de kaart openstaat heeft je laptop toch tijd over. Klik je daarna, dan hoeft de wolk nergens op te wachten.
import * as G from './game.js';
import * as voorraad from './voorraad.js';
import { vooraf as bouwVast, voorrang, klaarTik } from './lui.js';
let nu = null, aan = false; const af = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const open = () => !document.getElementById('paneel').hidden && G.spel.pauze;
function beurt() { if (!nu || nu.af || !open()) { aan = false; return; } const t0 = performance.now(), q = nu; try { while (performance.now() - t0 < 11) { const r = q.g.next(); if (r.done) { q.af = true; break; } if (r.value === 'wacht') break; } } catch { q.af = true; } setTimeout(beurt, 14); }
function* maak(d, bouw) { G.vooruitNaar(d.x, d.z); yield; voorrang(d.x, d.z); yield; if (bouw) for (const s of bouwVast(d.x, d.z)) { yield s; voorraad.stap(.016); yield; } for (let i = 0; i < 400; i++) { const nog = klaarTik(), v = voorraad.test.wacht.length + voorraad.test.straks.length; if (!nog && !v) break; voorraad.stap(.016); yield 'wacht'; } }
/** d: { x, z } van de aangewezen plek */
export function wijs(d, bouw = true) { if (!d || !isFinite(d.x) || !isFinite(d.z) || af(d, G.P) < 120 || nu && af(d, nu.d) < 40 && (nu.bouw || !bouw)) return; nu = { d: { x: d.x, z: d.z }, g: maak(d, bouw), bouw, af: false }; if (!aan) { aan = true; setTimeout(beurt, 30); } }
/** ligt deze plek al klaar? Dan mag de reis er naartoe vlugger */
export const klaar = d => !!nu && nu.af && nu.bouw && af(d, nu.d) < 90;
/** kaartblad: met de muis over een plek gaan is ook aanwijzen, als je er even op blijft */
export function luister(el, plek) { let t = 0, laatst = null; el.addEventListener('pointerover', e => { const b = e.target.closest('button[data-p],button[data-m],button[data-snel],button[data-v]'); if (b === laatst) return; laatst = b; clearTimeout(t); if (!b) return; t = setTimeout(() => { const d = plek(b.dataset); if (d) wijs(d, false); /* alleen de vogels en de verf: bouwen kost geheugen, dat doen we pas voor een plek die je echt kiest */ }, 220); }); }
export const test = { get nu() { return nu; } };
