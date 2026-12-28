// De kat: op het hooi bij de boer en op de schutting in het dorp. Ze zit, met een echte vacht, een smalle pupil en een staart die blijft zwiepen.
// Het lijf wordt meteen zittend gebouwd: billen op de grond, voorpoten recht en de staart om zich heen.
import * as THREE from '../vendor/three.module.min.js';
import './katlijf.js';
import { Dier, BOUW } from './dieren.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, meng = (a, b, t) => a.map((q, i) => q + (b[i] - q) * cl(t));
BOUW.kat = { knie: .08, lig: 0, stap: .2, hoog: .4, graas: -.3, staart: [.2, .02, 0] };
/** een zittende kat met een kop die meekijkt. i: tekening */
export function katMaak(i = 0) { const g = new THREE.Group(), d = new Dier('kat', i % 4, 1); d.t = Math.random() * 40; g.add(d); g.d = d; g.t = d.t; g.h = 0; g.w = 0; g.om = Math.random() < .5 ? 1 : -1; return g; }
/** kijkt: 0 dromen en zich wassen, 1 volgt iemand; h: waar die is, ten opzichte van haar neus */
export function katStap(k, dt, kijkt, h) { k.t += dt; const d = k.d, b = d.bot, t = k.t; const was = !kijkt && Math.sin(t * .13 + 1) > .72; k.w += ((was ? 1 : 0) - k.w) * Math.min(1, dt * 2.5); k.h += ((kijkt ? cl(h, -1.25, 1.25) : was ? 0 : Math.sin(t * .3) * .7) - k.h) * Math.min(1, dt * 4); d.loop(dt, 0); { const g = (d.vk2 ?? 0) > 150 ? d.d.ver : d.d.g; if (d.vel.geometry !== g) d.vel.geometry = g; }
  const w = k.w, lik = Math.sin(t * 5.2), sl = Math.sin(t * .4) > 0 ? 1 : .25; b[1].rotation.set(-.42 * w, k.h * .4, 0); b[2].rotation.set((kijkt ? .04 : 0) - w * (.35 + .16 * lik), k.h * .6, .1 * w * k.om); b[0].scale.setScalar(1 + .006 * Math.sin(t * 2.1));
  const e = k.om > 0 ? 3 : 5; b[e].rotation.x = 1.0 * w; b[e + 1].rotation.x = (1.15 + .14 * lik) * w; /* ze likt haar poot */ b[11].rotation.set(0, k.om * (.95 + .12 * Math.sin(t * 1.3) * sl), 0); b[14].rotation.set(0, k.om * (1.05 + .3 * Math.sin(t * 1.3 - .7) * sl), 0); }
