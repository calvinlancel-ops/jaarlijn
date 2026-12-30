// De menigte op de markt en bij een zeldzame vogel bestaat uit honderd mensen die samen één tekening zijn. Van dichtbij zie je dat aan hun handen, haar en stijve houding.
// Daarom wordt wie vlak bij je komt een heel mens: hetzelfde postuur, dezelfde jas, broek en haarkleur, met een echt gezicht, eigen gebaren en voeten die op de stenen staan.
import * as THREE from '../vendor/three.module.min.js';
import { Mens, HAARK } from './mens.js';
import { LAPTOP, LICHT } from './stand.js';
const MAX = LAPTOP ? 12 : LICHT ? 4 : 2, BIN = LAPTOP ? 10.5 : LICHT ? 5.5 : 4, BUFFER = LAPTOP ? 18 : LICHT ? 5 : 3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), K = new THREE.Color(), H1 = i => { const q = Math.sin(i * 127.1 + 3.7) * 43758.5453; return q - Math.floor(q); }; const PET = ['#4c5a40', '#8a7a58', '#2c3a30']; let rust = 0, T = 0; const echt = [], bewaard = [];
const HK = HAARK.slice(1).map(k => new THREE.Color(k)), haarNr = c => { let b = 0, bd = 9; HK.forEach((q, i) => { const d = Math.abs(q.r - c.r) + Math.abs(q.g - c.g) + Math.abs(q.b - c.b); if (d < bd) { bd = d; b = i + 1; } }); return b; }, hex = c => '#' + c.getHexString();
function maak(e, i, model, groep, tas) { const k = bewaard.findIndex(q => q.e === e); if (k >= 0) { const { m } = bewaard.splice(k, 1)[0]; m.visible = true; return m; }
  const [nr, kind] = model, oud = !kind && nr !== 2 && H1(i) < .3 && e.hr.r > .2 && Math.abs(e.hr.r - e.hr.b) < .1, m = new Mens({ nr, ...(kind ? { kind: 1, maat: e.s } : { maat: e.s }), jas: hex(e.top), broek: hex(e.bro), haar: haarNr(e.hr), schouder: 0, tas: 0, ...(oud ? { oud: 1 } : {}), ...(e.vg ? { kijker: e.vg === 2 ? 0 : 1, tas: H1(i + 5) < .3 ? 1 : 0, pet: e.s && H1(i + 7) < .5 ? PET[H1(i + 8) * 3 | 0] : undefined } : {}) }); m.groetT = 6 + 20 * H1(i + 9);
  if (e.tas && tas) { const b = new THREE.Mesh(tas.geometry, tas.material.clone()); b.material.color.set(e.tas); b.castShadow = true; m.wrap.add(b); m.boodschap = b; } groep.add(m); return m; }
function terug(e) { e.m.visible = false; bewaard.push({ e, m: e.m }); e.m = null; echt.splice(echt.indexOf(e), 1); while (bewaard.length > BUFFER) weg(bewaard.shift()); }
// een vogelaar kijkt om de beurt door zijn verrekijker, of buigt zich naar de telescoop die voor hem staat
function vogelaar(e, m, i, dt) { const w = e.c === 'kijk' && Math.sin(T * (.16 + .08 * H1(i + 2)) + H1(i + 4) * 6.3) > (e.vg === 2 ? -.35 : .1); if (e.vg < 2) { m.kijkt = w; return; } const k = e.sc = cl((e.sc ?? 0) + (w ? dt : -dt) * 1.4), s = k * k * (3 - 2 * k); m.buk = .3 * s; m.grijp = s > .02 ? { r: [-.07, 1.24, .36, s] } : null; }
export const isEcht = e => !!e.m;
const weg = q => { q.m.removeFromParent(); q.m.vel.skeleton.dispose(); q.m.boodschap?.material.dispose(); };
/** alles van deze menigte opruimen: de markt en de vogelaars bij een zeldzame vogel hebben elk hun eigen lijst */
export function leeg(L) { if (!echt.length && !bewaard.length) return; for (const e of [...echt]) if (L.includes(e)) terug(e); for (let i = bewaard.length; i--;) if (L.includes(bewaard[i].e)) weg(bewaard.splice(i, 1)[0]); }
export function stap(L, n, dt, groep, MODEL, tas) { // na het lopen van de menigte: e.d afstand, e.c wat hij doet
  T += dt; rust -= dt; const M = echt.filter(e => L.includes(e)); for (const e of M) if (e.d > BIN + 1.8 || L.indexOf(e) >= n || e.d === undefined) terug(e);
  if (rust < 0) { let b = null; for (let i = 0; i < n; i++) { const e = L[i]; if (!e.m && e.d < BIN && !e.plu && (!b || e.d < b.d)) { b = e; b.nr = i; } } if (b && echt.length < MAX) { b.m = maak(b, b.nr, MODEL[b.model], groep, tas); echt.push(b); rust = .09; } else if (b && M.length) { const v = M.reduce((a, e) => e.d > a.d ? e : a); if (v.m && v.d > b.d + 1.2) terug(v); } }
  for (const e of echt) { if (!L.includes(e)) continue; const m = e.m, i = e.nr, v = e.c === 'loop' || e.c === 'ren' ? e.v : 0; m.position.set(e.x, e.y ?? 0, e.z); m.rotation.y = e.h; m.praat = e.c === 'praat' && Math.sin(T * .55 + H1(i) * 6.3) > .1; // om de beurt aan het woord
    if (e.c === 'kijk' && e.dh !== undefined && !e.kind) { const w = cl(Math.sin(T * .37 + i) * 4 - 2.2); e.pk2 = (e.pk2 ?? 0) + (w - (e.pk2 ?? 0)) * Math.min(1, dt * 3); m.grijp = e.pk2 > .02 ? { [e.tas ? 'l' : i % 2 ? 'r' : 'l']: [(e.tas || !(i % 2) ? 1 : -1) * (.12 + .06 * Math.sin(T * .8 + i)), .98 + .03 * Math.sin(T * 1.7 + i), .46, e.pk2] } : null; m.buk = .16 * e.pk2 + .05; } else if (e.pk2) { e.pk2 = Math.max(0, e.pk2 - dt * 3); if (!e.pk2) { m.grijp = null; m.buk = 0; } } // even aan de waar voelen
    if (e.vg) vogelaar(e, m, i, dt);
    m.updateMatrixWorld(true); m.loop(dt, v); if (m.boodschap) { const p = m.punt('ha_r'), b = m.boodschap; b.position.set(p.x, p.y - .155, p.z + .015); b.rotation.set(cl((e.v ?? 0) * .1) * Math.sin(m.f * 6.283) * .6, .2, 0); } }
}
