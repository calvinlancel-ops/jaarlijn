// Uitgeputte trekvogels. In de herfst vliegen miljoenen zangvogels 's nachts naar het zuidwesten. Staat er oostenwind, dan drijven ze af naar de kust en vallen ze bij het eerste land neer.
// 's Ochtends zitten er dan goudhaantjes en roodborsten tussen het helmgras. Ze zijn zo moe en hebben zo'n honger dat ze vlak naast je schoen naar eten zoeken.
import * as THREE from '../vendor/three.module.min.js';
import * as G from './game.js';
import { zone, nat, vloer, opWeg, PLEKKEN } from './world.js';
import { loop, wijs } from './streken.js';
import { deel } from './gedrag.js';
const { P, BY_ID } = G, V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), af = (a, b, c, d) => Math.hypot(a - c, b - d);
const WIE = ['goudhaan', 'roodborst', 'goudhaan', 'goudhaan', 'roodborst', 'tjiftjaf', 'goudhaan', 'roodborst', 'zanglijster', 'vuurgoudhaan', 'goudhaan', 'roodborst', 'gekraagde-roodstaart', 'goudhaan'], DUIN = PLEKKEN.find(p => p.id === 'duin');
let T = null, groep = null, zT = 3, klaarDag = 0; export const test = { get groep() { return groep; }, dwing: () => { zT = 0; test.nu = 1; } };
/** de nacht ervoor stond er oostenwind: de eerste dag van september, oktober en november, en eind maart */
export const oostnacht = (m = G.maand(), dag = G.S.dag) => [3, 9, 10, 11].includes(m) && (dag - 1) % 2 === 0;
const grasplek = (x, z) => { const b = zone(x, z); return (b === 'duin' || b === 'strand' && vloer(x, z) > 1.1) && !nat(x, z) && !opWeg(x, z) && !G.W.botst(x, z, .25, vloer(x, z), false); };
function plek(r0, r1, x0 = P.x, z0 = P.z) { for (let i = 0; i < 40; i++) { const h = Math.random() * 6.283, r = rnd(r0, r1), x = x0 + Math.cos(h) * r, z = z0 + Math.sin(h) * r; if (grasplek(x, z)) return [x, z]; } return null; }
function erbij() { const p = plek(6, 27); if (!p) return; const sp = BY_ID[WIE[groep.L.length % WIE.length]], y = vloer(...p), v = G.nieuweVogel(sp, { pos: V(p[0], y, p[1]), soort: 'grond', gebied: zone(...p) }); v.eigen = 1; v.vast = 2; v.mak = .04; v.mt = { f: 'rust', t: rnd(.5, 5), moe: rnd(0, 1) }; v.regie = dt => doe(v, dt); v.m.houding('grond'); groep.L.push(v); }
function doe(v, dt) {
  const s = v.mt, m = v.m; if (v.st !== 'zit' || v.klaar) return false; const d = v.afst; s.t -= dt; v.naar = null; v.plek.soort = 'grond'; v.pos.y = v.bodem();
  const loopt = s.f === 'hip', dicht = d < .42 || d < 5 && P.snel > 4.5; if (dicht && s.f !== 'weg') { const h = Math.atan2(v.pos.z - P.z, v.pos.x - P.x) + rnd(-.6, .6), r = P.snel > 4.5 ? rnd(3, 6) : rnd(.7, 1.3), x = v.pos.x + Math.cos(h) * r, z = v.pos.z + Math.sin(h) * r; if (grasplek(x, z)) { if (r > 2) { m.lodderig = 0; v.plek = { ...v.plek, pos: V(x, vloer(x, z), z) }; v.vlucht(v.plek.pos, 'zit'); s.f = 'rust'; s.t = rnd(2, 5); return false; } s.f = 'hip'; s.x = x; s.z = z; s.t = 3; s.n = 0; } }
  if (loopt) { m.lodderig = 0; m.opDoel = 0; const l = af(s.x, s.z, v.pos.x, v.pos.z), hup = (s.hu = (s.hu ?? 0) + dt) % .42 < .24; if (hup) { if (loop(v, s.x, s.z, v.sp.cm < 12 ? .75 : 1.05, dt) || l < .07) { s.f = Math.random() < .8 ? 'pik' : 'kijk'; s.t = s.f === 'pik' ? rnd(.7, 2.6) : rnd(.8, 2); } } else v.dein = m.stap(0); if (s.t < 0) { s.f = 'pik'; s.t = 1; } return true; }
  v.dein = m.stap(0); if (s.f === 'pik') { m.pik(Math.max(0, Math.sin(v.t * 9 + s.moe * 5)) ** 2 * .95); m.opDoel = 0; m.lodderig = 0; } else m.pik(0);
  if (s.f === 'rust') { m.lodderig = .55 + .35 * Math.sin(v.t * .5 + s.moe * 6); m.pl = Math.max(m.pl ?? 0, .75); m.opDoel = -.1; m.nekDoel = .4; m.scheefDoel = 0; if (Math.random() < dt * .2) m.draaiDoel = rnd(-.4, .4); } // bol in het gras, de ogen half dicht
  if (s.f === 'kijk') { m.lodderig = 0; if (d < 6) wijs(v, P.x, P.z, dt, 3); m.scheefDoel = .4; m.opDoel = .25; }
  if (s.t < 0) { m.pik(0); m.scheefDoel = m.nekDoel = 0; const q = Math.random(), bij = P.snel < .3 && !P.voertuig && d < 14 && d > 1.2 && groep.bij < 2 && Math.random() < .3; if (q < .22 + s.moe * .15 && !bij) { s.f = 'rust'; s.t = rnd(3, 9); } else { let p = null; if (bij) { const h = Math.random() * 6.283, r = Math.min(d - .6, 2.4), dx = (P.x - v.pos.x) / d, dz = (P.z - v.pos.z) / d; p = d < 2.6 ? [P.x + Math.cos(h) * .6, P.z + Math.sin(h) * .6] : [v.pos.x + dx * r, v.pos.z + dz * r]; if (!grasplek(...p)) p = null; } p ??= plek(.25, .95, v.pos.x, v.pos.z); if (p) { s.f = 'hip'; [s.x, s.z] = p; s.t = 4; } else s.t = 1; } }
  if (!groep.meld && d < 11) { groep.meld = 1; G.meld('gedrag', 'moetrek', v); } return true;
}
const weg = () => { for (const v of groep.L) { v.regie = null; v.m.lodderig = 0; if (v.afst > 60) v.klaar = true; else if (v.st === 'zit') { v.vast = 0; v.mak = .5; v.opvliegen(); } } groep = null; };
export function stap(dt) {
  if (!(T ??= deel())) return; if (groep) { groep.L = groep.L.filter(v => !v.klaar); groep.bij = groep.L.filter(v => v.afst < 2.6).length; if (groep.n > 0 && (groep.t -= dt) < 0) { groep.t = .25; groep.n--; erbij(); } }
  if ((zT -= dt) > 0) return; zT = 2; const ver = af(P.x, P.z, DUIN.x, DUIN.z), u = G.S.uur, kan = test.nu || oostnacht() && u > 6.3 && u < 14;
  if (groep) { const c = groep.L[0]; if (!kan || !c && !groep.n || c && groep.L.every(v => v.afst > 95)) { weg(); if (kan) zT = 6; } return; }
  if (!kan || ver > 420 || P.voertuig && P.snel > 8 || !['duin', 'strand'].includes(zone(P.x, P.z)) || !plek(6, 27)) return; groep = { L: [], n: T.TOUCH ? 7 : 13, t: 0, bij: 0, meld: klaarDag === G.S.dag ? 1 : 0 }; klaarDag = G.S.dag;
}
export const zinnen = () => ({ moetrek: () => ['Doodmoe uit het noorden', 'Vannacht stond er oostenwind. Deze vogeltjes zijn de zee bijna overgestoken en hier neergevallen. Blijf rustig staan: ze komen vlak langs je schoenen.', 3] });
