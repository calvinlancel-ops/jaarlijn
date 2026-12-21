// Alles wat de wereld laat leven: voertuigen, verkeer, wandelaars, vogelaars bij meldingen, de boswachter, geld en klussen.
import * as G from './game.js';
import { SPECIES, BY_ID, gewicht, inMaand } from './species.js';
import { zone, grond, loopHoogte, opWeg, PLEKKEN, NET, dichtstbij, route, GEUL, HALF, STAD, DORP } from './world.js';
import * as mo from './modellen.js';
const { THREE, P, S: S0, uit, invoer, geluid, meld, spel, scene, TOUCH, haak, vogels } = G;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), kies = l => l[Math.random() * l.length | 0], hoek = a => Math.atan2(Math.sin(a), Math.cos(a)), af = (a, b, c, d) => Math.hypot(a - c, b - d), S = () => G.S;
const euro = n => '€ ' + Math.round(n).toLocaleString('nl-NL');
export { euro };
export function verdien(n, waarom) { S().geld = Math.max(0, S().geld + Math.round(n)); meld('geld', Math.round(n), waarom); if (n > 0) geluid.tik.kassa(); }

// ───── voertuigen ─────
export const SOORT = {
  auto: { naam: 'Deelauto', max: 25, acc: 7.5, off: .42, r: 1.05, as: 1.25, oog: 1.22, cam: 7.2, wiel: 2.5, klank: 'auto' },
  jeep: { naam: 'Terreinwagen', max: 27, acc: 9, off: .72, r: 1.1, as: 1.3, oog: 1.45, cam: 7.6, wiel: 2.6, klank: 'jeep' },
  scooter: { naam: 'Deelscooter', max: 16, acc: 6, off: .55, r: .45, as: .6, oog: 1.55, cam: 5.2, wiel: 1.3, klank: 'scooter' },
  boot: { naam: 'Motorboot', max: 14, acc: 3.6, off: 1, r: 1.1, as: 1.5, oog: 1.55, cam: 8.6, wiel: 3.6, klank: 'boot' },
};
export const voertuigen = []; const KL = ['#b9bfc4', '#f1efe8', '#2f5578', '#5a6a4c', '#33373c', '#8f2f2c', '#d8b45a'];
const maak = (type, kl) => type === 'auto' ? mo.auto('hatch', '#f1efe8', 'deel') : type === 'jeep' ? mo.auto('suv', '#5c6b4a') : type === 'scooter' ? mo.scooter() : mo.boot(kl);
function zetNeer(v) { v.y = v.type === 'boot' ? .2 : loopHoogte(v.x, v.z); v.m.position.set(v.x, v.y, v.z); v.m.rotation.set(v.kx ?? 0, v.h, v.kz ?? 0); }
function nieuw(type, x, z, h, eigen) { const v = { type, x, z, h, v: 0, st: 0, kx: 0, kz: 0, dx: 0, dz: 0, eigen, ...SOORT[type] }; v.m = maak(type); scene.add(v.m); voertuigen.push(v); if (type !== 'boot') vlak(v, 1); zetNeer(v); return v; }
function vlak(v, k) { const s = Math.sin(v.h), c = Math.cos(v.h), a = v.as + .1, b = Math.max(.35, v.r - .3), H = (f, r) => loopHoogte(v.x - s * f + c * r, v.z - c * f - s * r), n = H(a, 0), q = H(-a, 0), l = H(0, -b), r = H(0, b); v.kx += (Math.atan2(n - q, 2 * a) - v.kx) * k; v.kz += (Math.atan2(r - l, 2 * b) * (v.type === 'scooter' ? .3 : 1) - v.kz) * k; return (n + q) / 2; }
// botst een cirkel ergens tegenaan?
function vast(x, z, r, zelf) {
  if (Math.abs(x) > HALF - 15 || Math.abs(z) > HALF - 15) return true; for (const [a, b, q] of G.W.obst) if (Math.abs(x - a) < q + r && (x - a) ** 2 + (z - b) ** 2 < (q + r) ** 2) return true; for (const b of G.W.blokken) if (x > b[0] - r && x < b[2] + r && z > b[1] - r && z < b[3] + r) return true;
  for (const t of G.W.bomenBij(x, z, r + .6)) if (t.sr && af(t.x, t.z, x, z) < t.sr * .8 + r) return true; for (const v of voertuigen) if (v !== zelf && af(v.x, v.z, x, z) < v.r + r) return true; return false;
}
const nat = (x, z, boot) => boot ? grond(x, z) > -.5 && loopHoogte(x, z) > -.5 || loopHoogte(x, z) > .5 : loopHoogte(x, z) < -.22;
let kijkT = 0, laatsteYaw = 0, botsT = 0;
haak.rijd = dt => {
  const v = P.voertuig, boot = v.type === 'boot', weg = boot || opWeg(v.x, v.z) || ['stad', 'haven'].includes(zone(v.x, v.z)) || loopHoogte(v.x, v.z) > grond(v.x, v.z) + .3, max = v.max * (weg ? 1 : v.off), gas = invoer.y, rem = invoer.rem;
  if (gas > .05) v.v += v.v < -.2 ? 14 * dt : v.acc * gas * Math.max(0, 1 - v.v / max) * dt * 1.6; else if (gas < -.05) v.v += v.v > .4 ? (boot ? 5 : 15) * gas * dt : Math.max(-6 - v.v, -4.5 * dt) * -gas; else v.v -= Math.sign(v.v) * Math.min(Math.abs(v.v), (boot ? 1.5 : 1.8) * dt); if (rem) v.v -= Math.sign(v.v) * Math.min(Math.abs(v.v), 9 * dt); if (v.v > max) v.v -= Math.min(v.v - max, 9 * dt);
  v.st += (invoer.x - v.st) * Math.min(1, dt * 6); const d = v.st * (boot ? .5 : .56) / (1 + Math.abs(v.v) * (boot ? .05 : .075)); v.h -= v.v / v.wiel * Math.tan(d) * dt * (rem ? 1.7 : 1); const s = Math.sin(v.h), c = Math.cos(v.h), grip = 1 - Math.exp(-dt * (rem ? 1.6 : boot ? 1.7 : weg ? 9 : 4.5));
  v.dx += (-s * v.v - v.dx) * grip; v.dz += (-c * v.v - v.dz) * grip; const nx = v.x + v.dx * dt, nz = v.z + v.dz * dt, vrij = (x, z) => ![v.as, 0, -v.as].some(f => { const X = x - s * f, Z = z - c * f; return vast(X, Z, v.r * (f ? .8 : .95), v) || nat(X, Z, boot); }); botsT -= dt;
  if (vrij(nx, nz) || !vrij(v.x, v.z) && !vast(nx, nz, .3, v) && !nat(nx, nz, boot)) { v.x = nx; v.z = nz; } else { const hard = Math.hypot(v.dx, v.dz); if (vrij(nx, v.z)) { v.x = nx; v.dz *= -.2; v.v *= 1 - Math.min(.9, dt * 6); } else if (vrij(v.x, nz)) { v.z = nz; v.dx *= -.2; v.v *= 1 - Math.min(.9, dt * 6); } else { v.v *= -.28; v.dx *= -.3; v.dz *= -.3; } if (hard > 5 && botsT < 0) { botsT = 1; geluid.tik.bots(); if (hard > 11) klap(); } }
  if (!boot) { const y = vlak(v, 1 - Math.exp(-dt * 12)); v.y += (y - v.y) * (1 - Math.exp(-dt * 16)); } else { v.y = .2 + Math.sin(tijd * 1.6) * .04; v.kx = Math.sin(tijd * 1.3) * .02 + cl(v.v / 14) * .07; v.kz = Math.sin(tijd * 1.1) * .025 - v.st * cl(v.v / 10) * .14; }
  v.m.position.set(v.x, v.y, v.z); v.m.rotation.set(v.kx, v.h, v.kz - (v.type === 'scooter' ? v.st * cl(v.v / 9) * .38 : 0)); P.x = v.x; P.z = v.z; P.gy = v.y; P.vx = v.dx; P.vz = v.dz;
  if (Math.abs(P.yaw - laatsteYaw) > 1e-5) kijkT = 1.6; kijkT -= dt; if (kijkT < 0 && uit.g === 'oog' && Math.abs(v.v) > .8) { P.yaw += hoek(v.h - P.yaw + (v.v < -1 ? 0 : -v.st * .12)) * Math.min(1, dt * 2.6); P.pitch += (-.1 - P.pitch) * Math.min(1, dt * 1.5); } laatsteYaw = P.yaw;
  geluid.motor(cl(Math.abs(v.v) / v.max), v.klank); if (uit.g !== 'oog' && Math.abs(v.v) > 3) G.pak('oog');
  if (!boot && !weg && Math.abs(v.v) > 4 && NATUUR.has(zone(v.x, v.z))) { schade += dt * (v.type === 'scooter' ? .6 : 1); if (schade > 5) { schade = 0; overtreding('Je rijdt door het natuurgebied'); } } else schade = Math.max(0, schade - dt * .4);
};
function klap() { const k = S().klus; if (k?.t === 'gewond' && k.stap) { k.tot -= 12; meld('toast', '<b>Voorzichtig!</b>De gewonde vogel schrok van die klap.'); } else if (!P.voertuig.eigen && P.voertuig.type !== 'boot') { verdien(-8, 'deuk in de deelauto'); } }
export function stapIn(v) { if (uit.g !== 'oog') G.pak('oog'); P.fiets = P.laag = false; P.voertuig = v; v.v = v.dx = v.dz = 0; P.yaw = laatsteYaw = v.h; P.pitch = -.1; kijkT = 0; geluid.tik.deur(); meld('gereedschap', uit.g); meld('voertuig', v); }
export function stapUit(dwing) {
  const v = P.voertuig; if (!v) return true; if (!dwing && Math.abs(v.v) > 3.5) { meld('toast', '<b>Eerst afremmen</b>Je rijdt nog te hard om uit te stappen.'); return false; } let b = null; for (const r of v.type === 'boot' ? [2.2, 3.5, 5, 7] : [1.9, 2.6, 3.6]) { for (let i = 0; i < 12 && !b; i++) { const h = v.h + Math.PI / 2 + i * Math.PI / 6 * (i % 2 ? 1 : -1), x = v.x - Math.sin(h) * r, z = v.z - Math.cos(h) * r; if (loopHoogte(x, z) > -.3 && !vast(x, z, .4, v)) b = [x, z]; } if (b) break; }
  if (!b && !dwing) { meld('toast', '<b>Geen vaste grond</b>Vaar dichter naar de kant of de steiger.'); return false; } v.v = 0; P.voertuig = null; geluid.motor(null); geluid.tik.deur(); if (b) { P.x = b[0]; P.z = b[1]; } P.vx = P.vz = 0; P.gy = undefined; S().auto = v.type === 'boot' ? S().auto : { type: v.type, x: v.x, z: v.z, h: v.h }; meld('gereedschap', uit.g); meld('voertuig', null); G.bewaar(); return true;
}
haak.uitstap = () => { stapUit(true); };
export function claxon() { if (!P.voertuig) { geluid.tik.bel(); return; } geluid.tik.claxon(); for (const v of vogels) if (v.st === 'zit' && v.afst < 45) v.wachtop = rnd(.05, .6); for (const m of volk) if (af(m.x, m.z, P.x, P.z) < 14) m.schrik = 1; }
export function roepJeep() { let v = voertuigen.find(v => v.type === 'jeep'); const n = dichtstbij(P.x, P.z, 2.5); if (n < 0) return; const [x, z, w] = NET.p[n], b = NET.p[NET.b[n][0]], h = Math.atan2(-(b[0] - x), -(b[1] - z)), p = [x + Math.cos(h) * (w - .9), z - Math.sin(h) * (w - .9)]; if (!v) v = nieuw('jeep', p[0], p[1], h, 1); else { v.x = p[0]; v.z = p[1]; v.h = h; v.v = 0; vlak(v, 1); zetNeer(v); } v.kx = v.kz = 0; doel(v.x, v.z, 'Je terreinwagen'); }

// ───── verkeer ─────
const verkeer = [], volk = []; let tijd = 0, schade = 0; const NATUUR = new Set(['duin', 'heide', 'bos', 'naald', 'riet', 'wad', 'weiland', 'rivier', 'heuvel', 'strand']);
const haaks = (a, b) => { const l = af(a[0], a[1], b[0], b[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }; // rechts van de rijrichting
function volgende(a, b, min) { const p = NET.p, o = NET.b[b].filter(n => n !== a && p[n][2] >= min), h = Math.atan2(p[b][1] - p[a][1], p[b][0] - p[a][0]), v = o.filter(n => Math.abs(hoek(Math.atan2(p[n][1] - p[b][1], p[n][0] - p[b][0]) - h)) < 1.9); if (!v.length) return NET.b[b].includes(a) && Math.random() < 1 ? a : -1; const recht = v.filter(n => p[n][3] === p[b][3]); return recht.length && Math.random() < .72 ? kies(recht) : kies(v); }
function opNet(e, dt) { // schuif een weggebruiker verder over het net; e: {a,b,t,v,min,off}
  const p = NET.p; let A = p[e.a], B = p[e.b], l = af(A[0], A[1], B[0], B[1]) || .1; e.t += e.v * dt / l; for (let g = 0; e.t >= 1 && g < 4; g++) { const n = volgende(e.a, e.b, e.min); if (n < 0) return false; e.t = (e.t - 1) * l; e.a = e.b; e.b = n; A = p[e.a]; B = p[e.b]; l = af(A[0], A[1], B[0], B[1]) || .1; e.t /= l; }
  const [nx, nz] = haaks(A, B), o = e.off(B[2]), X = A[0] + (B[0] - A[0]) * e.t + nx * o, Z = A[1] + (B[1] - A[1]) * e.t + nz * o, k = Math.min(1, dt * 4 + (e.v < .1 ? 0 : .02)); if (e.x === undefined) { e.x = X; e.z = Z; } else { e.x += (X - e.x) * k; e.z += (Z - e.z) * k; } const h = Math.atan2(-(B[0] - A[0]), -(B[1] - A[1])); e.h = e.h === undefined ? h : e.h + hoek(h - e.h) * Math.min(1, dt * 5); return true;
}
function startpunt(min, max, r0, r1) { for (let i = 0; i < 14; i++) { const h = rnd(6.28), r = rnd(r0, r1), n = dichtstbij(P.x + Math.sin(h) * r, P.z + Math.cos(h) * r, min, 60); if (n >= 0 && NET.p[n][2] <= max) { const d = af(NET.p[n][0], NET.p[n][1], P.x, P.z), b = NET.b[n].filter(m => NET.p[m][2] >= min); if (d > r0 * .8 && b.length) return [n, kies(b)]; } } return null; }
const druk = () => { const u = S().uur; return u < 5.5 || u > 23 ? .15 : u < 7 || u > 20 ? .5 : 1; };
function meerVerkeer(direct) {
  const nA = verkeer.filter(v => v.soort === 'auto').length, nF = verkeer.length - nA; if (nA < (TOUCH ? 6 : 10) * druk()) { const s = startpunt(2.5, 9, direct ? 60 : 170, 330); if (s) { const t = kies(['hatch', 'hatch', 'station', 'suv', 'busje']), m = mo.auto(t, t === 'busje' ? kies(['#f1efe8', '#d8a020', '#2f5578']) : kies(KL)); scene.add(m); verkeer.push({ soort: 'auto', m, a: s[0], b: s[1], t: 0, v: 9, wil: rnd(11, 16), min: 2.5, off: w => w < 3 ? 1.3 : 1.5, r: 1.6, blok: 0 }); } }
  if (nF < (TOUCH ? 4 : 6) * druk()) { const s = startpunt(1, 9, direct ? 40 : 110, 240); if (s) { const m = new THREE.Group(), f = mo.fiets(kies(['#1e4a38', '#2c3a50', '#8a2a2a', '#222', '#b8b4a8'])), p = new mo.Mens({ tas: Math.random() < .3 ? '#5a4a34' : 0 }); p.position.set(0, .08, .12); m.add(f, p); m.rotation.order = 'YXZ'; m.p = p; scene.add(m); verkeer.push({ soort: 'fiets', m, a: s[0], b: s[1], t: 0, v: 4.5, wil: rnd(4, 6.5), min: 1, off: w => w < 2 ? .7 : 2.35, r: .5, blok: 0 }); } }
}
function verkeerStap(dt) {
  const pv = P.voertuig, sp = P.snel; for (let i = verkeer.length; i--;) {
    const e = verkeer[i], w = NET.p[e.b][2], bebouwd = w > 3 || af(e.x ?? 0, e.z ?? 0, DORP.x, DORP.z) < 160; let wil = e.wil * (bebouwd ? .62 : 1); const s = Math.sin(e.h ?? 0), c = Math.cos(e.h ?? 0), voor = (x, z, r) => { const dx = x - e.x, dz = z - e.z, f = -dx * s - dz * c, z2 = Math.abs(dx * c - dz * s); return f > .5 && f < 4 + e.v * 1.1 && z2 < e.r * .75 + r ? f : 0; };
    if (e.x !== undefined) { const f = voor(P.x, P.z, pv ? 1.1 : .5); if (f) { wil = f < (pv ? 6.5 : 4.5) ? 0 : wil * .4; if (!wil && (e.blok += dt) > 3) { e.blok = -4; e.soort === 'auto' ? geluid.tik.claxon() : geluid.tik.bel(); } } for (const o of verkeer) if (o !== e && o.x !== undefined) { const g = voor(o.x, o.z, o.r * .6); if (g && Math.abs(hoek((o.h ?? 0) - e.h)) < 1.2) wil = Math.min(wil, g < 6 ? 0 : o.v); } }
    e.v += cl(wil - e.v, -9 * dt, 2.6 * dt); if (!opNet(e, dt) || af(e.x, e.z, P.x, P.z) > 400) { e.m.removeFromParent(); verkeer.splice(i, 1); continue; }
    const y = loopHoogte(e.x, e.z); e.y = e.y === undefined ? y : e.y + (y - e.y) * Math.min(1, dt * 10); const vz = loopHoogte(e.x - s * 1.2, e.z - c * 1.2) - loopHoogte(e.x + s * 1.2, e.z + c * 1.2); e.kx = (e.kx ?? 0) + (Math.atan2(vz, 2.4) - (e.kx ?? 0)) * Math.min(1, dt * 8); e.m.position.set(e.x, e.y, e.z); e.m.rotation.set(e.kx, e.h, 0); e.m.p?.fiets(dt, e.v);
    const d = af(e.x, e.z, P.x, P.z); if (pv && d < e.r + pv.r && botsT < 0) { botsT = 1.2; const hard = Math.abs(pv.v); pv.v *= -.3; e.v = 0; geluid.tik.bots(); if (e.soort === 'fiets') { if (hard > 3) overtreding('Je raakte bijna een fietser'); } else if (hard > 5) verdien(-15, 'blikschade'); } else if (pv && sp > 6 && e.soort === 'fiets' && d < 2.2) overtreding('Je sneed een fietser af');
  }
}
// wandelaars in stad, dorp en op vogelplekken
function meerVolk() { const g = zone(P.x, P.z), stad = g === 'stad' || g === 'dorp' || g === 'haven' || af(P.x, P.z, STAD.x, STAD.z) < 460, max = (stad ? TOUCH ? 9 : 16 : 3) * Math.max(.25, druk()); if (volk.length >= max) return; const s = startpunt(stad ? 2.5 : 1, stad ? 9 : 2, 35, stad ? 110 : 170); if (!s) return; if (stad && NET.p[s[0]][2] < 3 && !['dorp', 'haven'].includes(zone(NET.p[s[0]][0], NET.p[s[0]][1]))) return; const m = new mo.Mens({ tas: Math.random() < .25 ? kies(['#5a4a34', '#2c3a50']) : 0 }), k = Math.random() < .5 ? 1 : -1; scene.add(m); const e = { m, a: s[0], b: s[1], t: 0, v: 1.2, wil: rnd(1, 1.6), min: stad ? 2.5 : 1, off: w => k * (w > 3 ? 4.6 : w > 2 ? 3.6 : .9), uitw: 0 }; if (Math.random() < .3) { e.hond = mo.hond(kies(['#8a6238', '#2a2420', '#d8c8a8'])); scene.add(e.hond); } volk.push(e); }
function volkStap(dt) { for (let i = volk.length; i--;) { const e = volk[i], pv = P.voertuig, d = e.x === undefined ? 99 : af(e.x, e.z, P.x, P.z); if (pv && P.snel > 5 && d < 7 && !(e.uitw > 0) || e.schrik) { e.uitw = 1.6; e.schrik = 0; const h = Math.atan2(e.x - P.x, e.z - P.z); e.ux = Math.sin(h) * 4; e.uz = Math.cos(h) * 4; if (d < 2.6 && P.snel > 6) overtreding('Je reed een wandelaar bijna aan'); } const loopt = d < 1.5 && !pv ? 0 : e.wil; e.v += (loopt - e.v) * Math.min(1, dt * 4); if (!opNet(e, dt) || af(e.x, e.z, P.x, P.z) > 220) { e.m.removeFromParent(); e.hond?.removeFromParent(); volk.splice(i, 1); continue; } if (e.uitw > 0) { e.uitw -= dt; e.ox = (e.ox ?? 0) + e.ux * dt * (e.uitw > 1 ? 1 : 0); e.oz = (e.oz ?? 0) + e.uz * dt * (e.uitw > 1 ? 1 : 0); } else if (e.ox) { e.ox *= 1 - dt; e.oz *= 1 - dt; } const x = e.x + (e.ox ?? 0), z = e.z + (e.oz ?? 0); e.m.position.set(x, loopHoogte(x, z), z); e.m.rotation.y = e.h; e.m.loop(dt, e.uitw > 1 ? 4 : e.v); if (e.hond) { const X = x - Math.sin(e.h) * 1.2 + Math.cos(e.h) * .5, Z = z - Math.cos(e.h) * 1.2 - Math.sin(e.h) * .5; e.hond.position.set(X, loopHoogte(X, Z) + Math.abs(Math.sin(tijd * 9)) * .02, Z); e.hond.rotation.y = e.h; } } }

// ───── vogelaars bij een melding ─────
const PRAAT = ['Prachtbeest, hè?', 'Ik sta hier al sinds zonsopkomst.', 'Rustig blijven staan, dan komt hij vanzelf.', 'Net zat hij nog helemaal vrij.', 'Deze had ik ook nog niet!', 'Vijf minuten geleden zong hij nog.'];
const groepen = new Map();
function vogelaars() {
  for (const m of G.meldingen) { const d = af(m.x, m.z, P.x, P.z); if (d > 270 || groepen.has(m) || d < 25) continue; const n = m.sp.z === 5 ? 9 + (Math.random() * 6 | 0) : m.sp.z === 4 ? 4 + (Math.random() * 3 | 0) : Math.random() < .6 ? 1 : 2, L = [], kan = []; for (let i = 0; i < 48; i++) { const h = i / 48 * 6.283, r = Math.max(24, m.sp.flush * 1.7) + (i % 5) * 4, x = m.x + Math.cos(h) * r, z = m.z + Math.sin(h) * r; if (loopHoogte(x, z) > .15 && !vast(x, z, .5) && G.W.zicht(new THREE.Vector3(x, loopHoogte(x, z) + 1.6, z), m.plek.pos, m.plek.boom)) kan.push([x, z, h]); }
    if (!kan.length) { groepen.set(m, L); continue; } const mid = kan.sort((a, b) => af(a[0], a[1], P.x, P.z) - af(b[0], b[1], P.x, P.z))[Math.min(kan.length - 1, 3)]; for (let i = 0; i < n * (TOUCH && n > 8 ? .65 : 1); i++) { const h = mid[2] + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .055 + rnd(-.02, .02), r = af(mid[0], mid[1], m.x, m.z) + rnd(-1.5, 3), x = m.x + Math.cos(h) * r, z = m.z + Math.sin(h) * r; if (vast(x, z, .4) || loopHoogte(x, z) < .1) continue; const p = new mo.Mens({ jas: kies(['#4c5a40', '#5a5a3c', '#3a4a3a', '#6a5a40', '#2f4a63']), pet: Math.random() < .7 ? kies(['#4c5a40', '#8a7a58', '#2c3a30']) : null, kijker: 1, tas: Math.random() < .5 ? '#4a4634' : 0 }), y = loopHoogte(x, z); p.position.set(x, y, z); p.rotation.y = Math.atan2(-(m.x - x), -(m.z - z)); p.f = rnd(6); p.wissel = rnd(3, 12); scene.add(p); L.push(p); if (Math.random() < .55) { const t = mo.statief(), q = p.rotation.y; t.position.set(x - Math.sin(q) * .5, y, z - Math.cos(q) * .5); t.rotation.y = q; scene.add(t); L.push(t); } } groepen.set(m, L); }
  for (const [m, L] of groepen) if (!G.meldingen.includes(m) || af(m.x, m.z, P.x, P.z) > 330) { L.forEach(p => p.removeFromParent()); groepen.delete(m); }
}
function vogelaarsStap(dt) { for (const [, L] of groepen) for (const p of L) if (p.armen) { if ((p.wissel -= dt) < 0) { p.wissel = rnd(3, 11); p.kijkt = !p.kijkt; } p.loop(dt, 0); } }

// ───── boswachter ─────
export const zoek = { ster: 0, rust: 0, kans: 0 }; let wacht = null;
const redenT = new Map(); function overtreding(waarom) { if (tijd - (redenT.get(waarom) ?? -99) < 12) return; redenT.set(waarom, tijd); zoek.ster = Math.min(3, zoek.ster + 1); zoek.rust = 0; geluid.tik.fluit(); meld('ster', waarom); }
G.op('verstoord', v => { if (v.sp.z >= 4 || v.vast) { if (G.meldingen.some(m => m.v === v)) overtreding(`Je joeg de ${v.sp.naam.toLowerCase()} op`); } });
function boswachter(dt) {
  if (zoek.ster) { zoek.rust += dt; const d = wacht ? af(wacht.x, wacht.z, P.x, P.z) : 999; if (zoek.rust > 26 && d > 75) { zoek.ster--; zoek.rust = 8; meld('ster', zoek.ster ? '' : 'De boswachter is je kwijt'); } }
  if (zoek.ster && !wacht) { const s = startpunt(2.5, 9, 120, 260); if (s) { const [x, z] = NET.p[s[0]]; wacht = { x, z, h: 0, v: 0, m: mo.auto('suv', '#e9e6da', 'wacht'), kx: 0, kz: 0, as: 1.3, r: 1.1, pad: null, padT: 0, pak: 0 }; scene.add(wacht.m); } }
  if (!wacht) return; const w = wacht, d = af(w.x, w.z, P.x, P.z); let tx = P.x, tz = P.z; if (!zoek.ster) { w.weg = (w.weg ?? 0) + dt; tx = w.x - Math.sin(w.h) * 40; tz = w.z - Math.cos(w.h) * 40; if (w.weg > 14 || d > 260) { w.m.removeFromParent(); wacht = null; return; } } else { w.weg = 0; if (d > 45) { if ((w.padT -= dt) < 0) { w.padT = 3; w.pad = route(w.x, w.z, P.x, P.z); w.i = 1; } if (w.pad) { while (w.i < w.pad.length - 1 && af(w.pad[w.i][0], w.pad[w.i][1], w.x, w.z) < 9) w.i++; if (w.i < w.pad.length - 1) [tx, tz] = w.pad[w.i]; } } }
  const h = Math.atan2(-(tx - w.x), -(tz - w.z)), dh = hoek(h - w.h), wil = !zoek.ster ? 10 : d < 5.5 ? 0 : (opWeg(w.x, w.z) ? 15 + zoek.ster * 2.5 : 10 + zoek.ster) * (Math.abs(dh) > 1 ? .4 : 1); w.v += cl(wil - w.v, -14 * dt, 6 * dt); w.h += cl(dh, -2.2 * dt, 2.2 * dt) * Math.min(1, w.v / 3); const nx = w.x - Math.sin(w.h) * w.v * dt, nz = w.z - Math.cos(w.h) * w.v * dt; if (loopHoogte(nx, nz) > -.3) { if (vast(nx, nz, .7) && Math.random() < .5) { w.h += dt * 2.5; w.v *= .97; } w.x = nx; w.z = nz; } else { w.h += dt * 2; w.v *= .9; }
  const y = vlak(w, Math.min(1, dt * 10)); w.y = (w.y ?? y) + (y - (w.y ?? y)) * Math.min(1, dt * 12); w.m.position.set(w.x, w.y, w.z); w.m.rotation.set(w.kx, w.h, w.kz);
  if (zoek.ster && d < 7 && P.snel < 3.5) { if ((w.pak += dt) > 1) { const n = zoek.ster * 20; zoek.ster = 0; w.pak = 0; verdien(-n, 'boete van de boswachter'); meld('ster', `Bekeuring: ${euro(n)}. Blijf op de weg en houd afstand van zeldzame vogels.`); } } else w.pak = 0;
}
export const wachter = () => wacht;

// ───── bestemming en route ─────
export const nav = { doel: null, pad: null }; let navT = 0;
export function doel(x, z, naam, soort) { nav.doel = x === null ? null : { x, z, naam, soort }; nav.pad = null; navT = 0; meld('doelwissel'); }
const straalMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: new THREE.Color('#c4142c') } }, vertexShader: 'varying float h; void main(){ h=uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying float h; uniform vec3 k; void main(){ gl_FragColor=vec4(k,pow(1.-h,1.6)*.5); }' }), straal = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 26, 28, 1, true).translate(0, 13, 0), straalMat); straal.visible = false; scene.add(straal);
function navStap(dt) { const k = klusPunt(), D = k ?? nav.doel; nav.nu = D; if (!D) { nav.pad = null; straal.visible = false; return; } const d = af(D.x, D.z, P.x, P.z); straal.visible = d > 6 && d < 900 && uit.g !== 'warmte' && !D.stil; straal.position.set(D.x, Math.max(0, grond(D.x, D.z)) - .3, D.z); straalMat.uniforms.k.value.set(D.soort === 'klus' ? '#e8a800' : '#c4142c'); straal.scale.set(1 + Math.sin(tijd * 3) * .05, 1, 1 + Math.sin(tijd * 3) * .05); if ((navT -= dt) < 0) { navT = 1.2; const b = P.voertuig?.type === 'boot'; nav.pad = b || d < 40 ? null : route(P.x, P.z, D.x, D.z); } if (!k && d < (D.soort === 'melding' ? 45 : 14)) doel(null); }

// ───── klussen ─────
const KLANT = ['Dagblad De Polder', 'Natuurblad Veer', 'Basisschool De Kievit', 'Kwartaalblad Wad', 'Radio Zilt'], HARK = { x: -150, z: 36, naam: 'Vogelopvang Elzerdorp' };
const bijWeg = p => { const n = dichtstbij(p.x, p.z, 2.5); return n < 0 ? null : { x: NET.p[n][0], z: NET.p[n][1] }; };
let bord = [], bordDag = -1; export function klusbord() { if (bordDag !== S().dag || !bord.length) { bordDag = S().dag; bord = ['foto', 'telling', 'taxi', 'gewond', kies(['foto', 'uilen', 'telling'])].map(maakKlus).filter(Boolean); } return bord; }
function gewoon(max = 2, f = () => true) { const m = G.maand(), L = SPECIES.filter(s => s.z <= max && inMaand(s, m) && s.ti !== 'n' && f(s)); let t = rnd(L.reduce((a, s) => a + gewicht(s, m), 0)); return L.find(s => (t -= gewicht(s, m)) < 0); }
function maakKlus(t) {
  const land = PLEKKEN.filter(p => bijWeg(p) && p.id !== 'eiland'); if (t === 'foto') { const sp = gewoon(Math.random() < .3 ? 3 : 2); return { t, sp: sp.id, titel: `Foto van een ${sp.naam.toLowerCase()}`, uitleg: `${kies(KLANT)} zoekt een foto van minstens 3 sterren.`, loon: 25 + sp.z * 20, uren: 30 }; }
  if (t === 'telling') { const p = kies(PLEKKEN.filter(p => p.id !== 'eiland')), n = 5 + (Math.random() * 4 | 0); return { t, pl: p.id, x: p.x, z: p.z, n, zijn: [], titel: `Vogeltelling bij ${p.naam}`, uitleg: `Bekijk daar ${n} verschillende soorten door je kijker. Soorten die je al kent tellen ook.`, loon: 14 * n, uren: 8 }; }
  if (t === 'uilen') return { t, n: 2, zijn: [], titel: 'Uilen in de nacht', uitleg: 'Vind of hoor twee soorten uilen. Zoek ’s nachts in bos en dorp, met warmtekijker en lamp.', loon: 120, uren: 48 };
  if (t === 'taxi') { let a = kies(land), b = kies(land.filter(p => af(p.x, p.z, a.x, a.z) > 700)); if (!b) return null; const q = bijWeg(a), r = bijWeg(b), pad = route(q.x, q.z, r.x, r.z); if (!pad) return null; const m = pad.length * 5; return { t, stap: 0, a: q, b: r, van: a.naam, naar: b.naam, m, titel: `Lift naar ${b.naam}`, uitleg: `Haal een vogelaar op bij ${a.naam} en breng die met de auto of scooter weg. Er zit haast achter.`, loon: 25 + Math.round(m / 60) }; }
  if (t === 'gewond') { const a = kies(PLEKKEN.filter(p => ['duin', 'polder', 'bos', 'akker', 'heide', 'strand', 'haven'].includes(p.id))), sp = gewoon(2, s => s.cm > 24 && s.cm < 70 && s.plekken.some(p => a.zones.includes(p[0]))) ?? BY_ID.buizerd; let x = a.x, z = a.z; for (let i = 0; i < 30; i++) { const X = a.x + rnd(-60, 60), Z = a.z + rnd(-60, 60); if (grond(X, Z) > .3 && !vast(X, Z, 1) && !opWeg(X, Z)) { x = X; z = Z; break; } } return { t, stap: 0, sp: sp.id, x, z, titel: `Gewonde ${sp.naam.toLowerCase()}`, uitleg: `Bij ${a.naam} ligt een ${sp.naam.toLowerCase()} met een zere vleugel. Pak hem op en breng hem snel naar de opvang in Elzerdorp.`, loon: 70 }; }
}
export function neemKlus(i) { const k = klusbord()[i]; if (!k) return; opruimen(); bord.splice(i, 1); S().klus = { ...k, einde: k.uren ? S().dag * 24 + S().uur + k.uren : 0 }; meld('klus', 'start', S().klus); geluid.tik.melding(); if (k.t === 'telling') doel(k.x, k.z, k.titel, 'melding'); G.bewaar(); }
let figuur = null; function opruimen() { figuur?.removeFromParent(); figuur?.weg?.(); figuur = null; }
export function stopKlus(goed) { const k = S().klus; if (!k) return; opruimen(); S().klus = null; if (goed) { S().klussen++; verdien(k.loon); S().punten += 15; } meld('klus', goed ? 'klaar' : 'mis', k); G.bewaar(); }
function klusPunt() { const k = S().klus; if (!k) return null; if (k.t === 'taxi') return k.stap ? { ...k.b, naam: k.naar, soort: 'klus' } : { ...k.a, naam: 'Ophalen bij ' + k.van, soort: 'klus' }; if (k.t === 'gewond') return k.stap ? { ...HARK, soort: 'klus' } : { x: k.x, z: k.z, naam: 'Gewonde vogel', soort: 'klus' }; return null; }
export function klusTekst() { const k = S().klus; if (!k) return ''; const t = k.tot > 0 ? ` ${Math.floor(k.tot / 60)}:${String(Math.floor(k.tot % 60)).padStart(2, '0')}` : ''; return { foto: () => k.titel, telling: () => `Telling: ${k.zijn.length} van ${k.n} soorten`, uilen: () => `Uilen: ${k.zijn.length} van ${k.n}`, taxi: () => k.stap ? `Naar ${k.naar}${t}` : `Haal je passagier op bij ${k.van}`, gewond: () => k.stap ? `Naar de vogelopvang${t}` : 'Zoek de gewonde vogel' }[k.t](); }
function klusStap(dt) {
  const k = S().klus; if (!k) return; if (k.einde && S().dag * 24 + S().uur > k.einde) return stopKlus(false); if (k.tot > 0 && (k.tot -= dt) <= 0) return stopKlus(false); const v = P.voertuig;
  if (k.t === 'taxi') { if (!k.stap) { const d = af(k.a.x, k.a.z, P.x, P.z); if (!figuur && d < 200) { const b = NET.p[NET.b[dichtstbij(k.a.x, k.a.z, 2.5)][0]], [nx, nz] = haaks([k.a.x, k.a.z], b); figuur = new mo.Mens({ kijker: 1, tas: '#4a4634', jas: '#2f4a63', pet: '#8a7a58' }); const x = k.a.x + nx * 4.3, z = k.a.z + nz * 4.3; figuur.position.set(x, loopHoogte(x, z), z); scene.add(figuur); } if (figuur) { figuur.rotation.y = Math.atan2(-(P.x - figuur.position.x), -(P.z - figuur.position.z)); figuur.loop(dt, 0); if (d < 30) figuur.armen[0].rotation.x = 2.7 + Math.sin(tijd * 6) * .25; } if (d < 8.5 && v && v.type !== 'boot' && Math.abs(v.v) < 1.2) { opruimen(); k.stap = 1; k.tot = k.m / 11.5 + 35; geluid.tik.deur(); meld('toast', `<b>Rijden maar!</b>Breng je passagier naar ${k.naar}.`); navT = 0; } } else if (af(k.b.x, k.b.z, P.x, P.z) < 9 && v && Math.abs(v.v) < 1.5) stopKlus(true); }
  if (k.t === 'gewond') { if (!k.stap) { const d = af(k.x, k.z, P.x, P.z); if (!figuur && d < 200) { figuur = haak.vogelbeeld(BY_ID[k.sp]); figuur.position.set(k.x, grond(k.x, k.z), k.z); figuur.rotation.y = rnd(6); scene.add(figuur); } if (figuur) { figuur.pik(.3 + Math.sin(tijd * 2) * .2); if (d < 2.2 && !v) { opruimen(); k.stap = 1; k.tot = af(k.x, k.z, HARK.x, HARK.z) / 7 + 60; geluid.vogel(BY_ID[k.sp], .4); meld('toast', '<b>Voorzichtig opgepakt</b>Snel naar de vogelopvang in Elzerdorp. Rij niet te wild.'); navT = 0; } } } else if (af(HARK.x, HARK.z, P.x, P.z) < 8 && P.snel < 2) stopKlus(true); }
}
// door de kijker bekeken soort telt mee voor tellingen
let gT = 0; function telMee(dt) { const k = S().klus; if (!k || !k.zijn || (gT -= dt) > 0) return; gT = .4; const d = G.doelwit; if (d && uit.g !== 'oog' && d.licht > .22 && G.gezien(d.sp.id)) telSoort(d.sp); }
function telSoort(sp) { const k = S().klus; if (!k?.zijn || k.zijn.includes(sp.id) || (k.t === 'uilen' ? sp.fam !== 'uil' : af(k.x, k.z, P.x, P.z) > 420)) return; k.zijn.push(sp.id); geluid.tik.goed(); meld('klus', 'stap', k); if (k.zijn.length >= k.n) stopKlus(true); }
G.op('soort', (sp, p, hoe) => { verdien([0, 5, 10, 25, 80, 250][sp.z] * (hoe === 'gehoord' ? .5 : 1), 'nieuwe soort'); telSoort(sp); });
G.op('foto', r => { if (r.beter && r.ster > 3) verdien(r.ster * r.sp.z * 2, 'foto verkocht'); const k = S().klus; if (k?.t === 'foto' && k.sp === r.sp.id && r.ster >= 3) stopKlus(true); });

// ───── winkel ─────
export const WINKEL = [
  { id: 'jas', naam: 'Camouflagejas', prijs: 180, wat: 'Vogels laten je een derde dichterbij komen.' }, { id: 'tele', naam: 'Telelens 800 mm', prijs: 320, wat: 'Verder inzoomen met je camera, dus meer sterren.' }, { id: 'recorder', naam: 'Richtmicrofoon', prijs: 220, wat: 'Je hoort en herkent vogels van verder weg.' },
  { id: 'ebike', naam: 'E-bike', prijs: 260, wat: 'Je fiets gaat bijna anderhalf keer zo snel.' }, { id: 'kijker', naam: 'Verrekijker 12×50', prijs: 280, wat: 'Meer vergroting en een rustiger beeld.' }, { id: 'jeep', naam: 'Terreinwagen', prijs: 950, wat: 'Van jou. Rijdt ook goed op zand en gras, en je kunt hem overal laten brengen.' },
];
export function koop(id) { const w = WINKEL.find(w => w.id === id); if (!w || S().spul[id] || S().geld < w.prijs) return false; S().geld -= w.prijs; S().spul[id] = 1; spullen(); geluid.tik.kassa(); if (id === 'jeep') roepJeep(); meld('geld', -w.prijs); G.bewaar(); return true; }
function spullen() { const g = G.GEREEDSCHAP, s = S().spul; if (s.tele) g.camera.fov[1] = 2.6; if (s.kijker) g.kijker.fov = [6.1, 6.1]; }

// ───── ontdekken ─────
let ontT = 0; function ontdek(dt) { if ((ontT -= dt) > 0) return; ontT = .7; for (const p of PLEKKEN) if (!S().ontdekt[p.id] && af(p.x, p.z, P.x, P.z) < (p.id === 'stad' ? 260 : 95)) { S().ontdekt[p.id] = 1; const n = Object.keys(S().ontdekt).length; meld('ontdekt', p, n); if (n > 1) verdien(15); } }

// ───── jijzelf ─────
let ik, ikFiets; function speler(dt) {
  const zien = P.cam > .9, v = P.voertuig; ik.visible = zien && !(v && ['auto', 'jeep'].includes(v.type)); ikFiets.visible = zien && P.fiets && !v; if (v) v.m.visible = zien; if (!zien) return; if (v) { const s = Math.sin(v.h), c = Math.cos(v.h), t = v.type === 'boot' ? .45 : .38; ik.position.set(v.x + s * t, v.y + (v.type === 'boot' ? .38 : -.02), v.z + c * t); ik.rotation.set(0, v.h, v.m.rotation.z); if (v.type === 'boot') { ik.loop(0, 0); ik.armen[0].rotation.x = ik.armen[1].rotation.x = .9; } else { ik.zit(); ik.position.y = v.y + .02; } return; }
  if (P.snel > .4) ik.h = (ik.h ?? P.yaw) + hoek(Math.atan2(-P.vx, -P.vz) - (ik.h ?? P.yaw)) * Math.min(1, dt * 10); else if (Math.abs(hoek(P.yaw - (ik.h ?? P.yaw))) > .9) ik.h = (ik.h ?? 0) + hoek(P.yaw - ik.h) * Math.min(1, dt * 5); const h = ik.h ??= P.yaw; ik.position.set(P.x, P.gy - (P.laag ? .32 : 0), P.z); ik.rotation.set(P.laag ? -.28 : 0, h, 0);
  if (P.fiets) { ikFiets.position.set(P.x, P.gy, P.z); ikFiets.rotation.set(0, h, 0); ik.position.set(P.x + Math.sin(h) * .12, P.gy + .1, P.z + Math.cos(h) * .12); ik.fiets(dt, P.snel); } else ik.loop(dt, P.snel);
}

// ───── knop in de buurt: instappen, iemand aanspreken ─────
export function actie() {
  if (P.voertuig) return { t: 'uit', tekst: 'Stap uit' }; if (uit.g !== 'oog') return null; let b = null, bd = 4.4; for (const v of voertuigen) { const d = af(v.x, v.z, P.x, P.z) - (v.type === 'boot' ? 3.2 : 0); if (d < bd) { bd = d; b = { t: 'in', v, tekst: `Stap in de ${v.type === 'boot' ? 'boot' : v.type === 'scooter' ? 'scooter' : v.naam.toLowerCase()}`.replace('in de scooter', 'op de scooter') }; } }
  if (!b) for (const [m, L] of groepen) for (const p of L) if (p.armen && af(p.position.x, p.position.z, P.x, P.z) < 3) return { t: 'praat', m, tekst: 'Vraag waar hij zit' }; return b;
}
export function doeActie() { const a = actie(); if (!a) return false; if (a.t === 'uit') stapUit(); else if (a.t === 'in') stapIn(a.v); else { const v = a.m.v && !a.m.v.klaar ? a.m.v : null, p = v ? v.pos : a.m.plek.pos, dx = p.x - P.x, dz = p.z - P.z; P.yaw = Math.atan2(-dx, -dz); P.pitch = Math.atan2(p.y - P.y, Math.hypot(dx, dz)); meld('toast', `<b>“${kies(PRAAT)}”</b>${v || a.m.plek ? `Daar, ${a.m.zin}, zo’n ${Math.round(Math.hypot(dx, dz) / 5) * 5} meter weg.` : ''}`); } return true; }

// ───── begin en lus ─────
haak.begin = () => {
  spullen(); ik = new mo.Mens({ jas: '#4c5a40', broek: '#5a5040', pet: '#c4142c', kijker: 1, tas: '#6a5638', maat: 1.02 }); ikFiets = mo.fiets('#c4142c'); scene.add(ik, ikFiets); ik.visible = ikFiets.visible = false; for (const p of PLEKKEN) { if (p.id === 'eiland') continue; const n = dichtstbij(p.x, p.z, 2.5); if (n < 0) continue; const [x, z, w] = NET.p[n], b = NET.p[NET.b[n][0]], h = Math.atan2(-(b[0] - x), -(b[1] - z)); let kan = 0; for (const f of [0, 7, -7, 14, -14, 21, -21]) for (const s of [1, -1]) { const X = x + Math.cos(h) * s * (w + 1.5) - Math.sin(h) * f, Z = z - Math.sin(h) * s * (w + 1.5) - Math.cos(h) * f; if (kan < 2 && !vast(X, Z, 1.3) && loopHoogte(X, Z) > .2) { nieuw(kan ? 'scooter' : 'auto', X, Z, h); kan++; } } }
  nieuw('auto', 45, -118, 2.4); for (const [x, z, h] of [[GEUL - 4.5, -1046, 0], [GEUL - 4.5, -1625, Math.PI], [1508, -1521, 0], [-972, 512, Math.PI / 2], [-1020, 520, Math.PI / 2]]) nieuw('boot', x, z, h); const a = S().auto; if (a && a.type !== 'jeep' && SOORT[a.type]) { if (!vast(a.x, a.z, 1)) nieuw(a.type, a.x, a.z, a.h); } if (S().spul.jeep) { const j = a?.type === 'jeep' ? a : null; if (j) nieuw('jeep', j.x, j.z, j.h, 1); else { nieuw('jeep', 40, -128, 2.4, 1); } }
};
let lgT = 0; haak.stap = dt => {
  tijd += dt; if ((lgT -= dt) < 0) { lgT = .5; meerVerkeer(tijd < 4); meerVolk(); vogelaars(); mo.licht.color.setScalar(G.dag < .5 ? 1.25 : .62); for (const v of voertuigen) if (v !== P.voertuig) v.m.visible = af(v.x, v.z, P.x, P.z) < 700; }
  verkeerStap(dt); volkStap(dt); vogelaarsStap(dt); boswachter(dt); klusStap(dt); telMee(dt); ontdek(dt); navStap(dt); speler(dt);
};
