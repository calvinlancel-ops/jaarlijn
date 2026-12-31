// Rutger Valk telt mee. Hij heeft een echte lijst, hij loopt ergens rond in dezelfde wereld, en om de zoveel tijd kom je hem tegen en leggen jullie de boekjes naast elkaar.
// Hier zit zijn lijst, waar hij opduikt, hoe hij komt en gaat, en De Grote Dag. Wat hij zegt staat in rutgertekst.js, wat je op het scherm ziet in rutgerscherm.js.
import * as G from './game.js';
import * as L from './leven.js';
import * as V from './verhaal.js';
import * as mo from './modellen.js';
import * as bel from './belletje.js';
import * as praat from './praat.js';
import * as App from './groepsapp.js';
import * as T from './rutgertekst.js';
import { loop, bezig as samenBezig } from './samen.js';
import { Mens, klaar as mensKlaar, mode } from './mens.js';
import { inzittende } from './chauffeur.js';
import { klein } from './dagboek.js';
import { ZUID } from './zuidland.js';
import { NET, PLEKKEN, HALF, nat, vloer, grond, wegAf, slootDip, inZin } from './world.js';
import { inMaand, gewicht } from './species.js';
const { P, spel, scene, haak, THREE, BY_ID, SPECIES, geluid } = G, af = (a, b, c, d) => Math.hypot(a - c, b - d), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), hoek = a => Math.atan2(Math.sin(a), Math.cos(a)), hf = t => t.startsWith('ij') ? 'IJ' + t.slice(2) : t[0].toUpperCase() + t.slice(1);
const maandOp = d => (2 + Math.floor((d - 1) / 2)) % 12 + 1, NIET = new Set(['eiland', 'oog', 'sternplaat', 'kreken', 'wadloop']), WIE = { naam: T.NAAM, nr: T.NR }, RIET = { naam: 'Riet', nr: 6 }, HUT = [150, -262.6];
export const TUSSEN = 18 * 60; // zoveel tellen speel je ongeveer tussen twee ontmoetingen
/* altijd hetzelfde getal bij dezelfde woorden: opnieuw laden verandert de uitslag niet */ const zaad = (...a) => { let h = 2166136261; for (const c of a.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ h >>> 13, 0x5bd1e995); return ((h ^ h >>> 15) >>> 0) / 4294967296; };

// ───── zijn boekje ─────
/** m: hoe vaak jullie elkaar spraken, l: zijn lijst { soort: [dag, plek] }, jn en hn: nieuw sinds de vorige keer (jij en hij), t: speeltijd sindsdien, wl: gewonnen, verloren, gelijk */
export const st = () => { const s = G.S.rutger ??= {}; s.m ??= 0; s.t ??= 0; s.l ??= {}; s.jn ??= []; s.hn ??= []; s.wl ??= [0, 0, 0]; s.race ??= [0, 0]; s.zg ??= {}; s.tempo ??= .3; return s; };
export const kent = () => (G.S.rutger?.m ?? 0) > 0, nuU = () => G.S.dag * 24 + G.S.uur;
const op_ = (sp, uur) => sp.ti.includes(uur < 6 || uur > 22 ? 'n' : 'd'), heeftPlek = sp => PLEKKEN.filter(p => !NIET.has(p.id) && haak.open?.(p.id) !== false && sp.plekken.some(q => p.zones.includes(q[0]) && q[1] !== 'lucht'));
const mag = (sp, m) => inMaand(sp, m) && sp.z < 5 && sp.id !== 'sneeuwuil', trek = (W) => { let t = Math.random() * W.reduce((a, b) => a + b, 0); return Math.max(0, W.findIndex(w => (t -= w) < 0)); };
/* wat hij nu zou kunnen zien: in deze maand, op een plek die open is. Gewone vogels het eerst, net als bij jou */ function nieuweSoort(niet, over) { const m = G.maand(), K = SPECIES.filter(sp => !niet[sp.id] && mag(sp, m) && op_(sp, G.S.uur) && (!over || !G.S.soorten[sp.id]) && heeftPlek(sp).length); if (!K.length) return null; const sp = K[trek(K.map(q => gewicht(q, m) ** .8))], pl = heeftPlek(sp); return { sp, pl: pl[Math.random() * pl.length | 0] }; }
function schrijf(s, { sp, pl }, telt = 1) { if (s.l[sp.id]) return; s.l[sp.id] = [G.S.dag, pl.id]; if (telt) s.hn.push(sp.id); }
function zagIets(s) { const mist = s.hn.some(id => !G.S.soorten[id]), q = !mist && s.hn.length && Math.random() < .45 && nieuweSoort(s.l, 1) || nieuweSoort(s.l); if (!q) return false; schrijf(s, q); meldApp(s, q); return true; }
/** zoveel nieuwe soorten hoort hij nu te hebben. Hij gaat zijn eigen gang, maar blijft in jouw buurt: nooit hopeloos ver voor, en nooit een tegenstander van niets */
export const doelAantal = (s, J = s.jn.length, t = s.t, d = G.S.dag - (s.dag ?? G.S.dag)) => { const f = (.6 + .52 * zaad(G.S.spel, 'r', s.m)) * (s.m === 4 ? .72 : s.deel ? 1.06 : 1); return Math.round(cl(f * s.tempo * t / 60 + Math.min(1.5, .12 * d), .65 * J, 1.2 * J + Math.min(2, .25 * d))); };
G.op('soort', (sp, p, hoe) => { if (!kent() || ZUID.aan) return; const s = st(); if ((hoe === 'gehoord' || !G.S.soorten[sp.id]?.gehoord) && !s.jn.includes(sp.id)) s.jn.push(sp.id); const m = G.meldingen.find(q => q.sp === sp && q.wie === T.NAAM); if (m?.hou) { m.hou = 0; m.vaag = undefined; if (App.app().l.length) App.stuur(14, { w: 'rutger', t: pak('GEVONDEN', T.GEVONDEN) }); } });
/** een zeldzame vogel die hij eerder zag dan jij (rivaal.js) */ haak.rutgerZag = (sp, pl) => { const s = st(); s.race[1]++; schrijf(s, { sp, pl }); };
// ───── de groepsapp ─────
const zinnen = (t, o) => t.replace(/\{(\w)\}/g, (_, k) => o[k]);
function meldApp(s, { sp, pl }) { if (!App.app().l.length || nuU() - (s.app ?? -99) < 4.6 || G.S.uur < 6.5 || G.S.uur > 22) return; s.app = nuU(); const k = sp.z > 2 ? 'schaars' : 'gewoon'; App.stuur(2 + Math.random() * 5, { w: 'rutger', t: hf(zinnen(pak(k, T.APP[k]), { n: Object.keys(s.l).length, H: hf(klein(sp.naam)), p: inZin(pl) }).replace(/([.!?] )(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase())) }); }
/** de volgende zin uit een rijtje: alles komt aan de beurt voor er een terugkomt, en iedereen begint ergens anders */
function pak(naam, Z = T.ZEGT[naam]) { const s = st(), n = s.zg[naam] ??= zaad(G.S.spel, naam) * Z.length | 0; s.zg[naam] = (n + 1) % 1e4; return Z[n % Z.length]; }

// ───── zijn tip ─────
/** er zit echt een vogel, een paar dagen lang, en pas als je hem gevonden hebt mag hij uit de lijst met meldingen. precies: 0 = alleen in welke hoek */
export function maakTip(precies) {
  const s = st(), m = G.maand(), dagen = sp => { let n = 0; while (n < 3 && inMaand(sp, maandOp(G.S.dag + n + 1))) n++; return n; }, ok = sp => sp && !G.S.soorten[sp.id] && mag(sp, m) && sp.ti.includes('d') && !G.meldingen.some(q => q.sp === sp) && dagen(sp) > 0 && heeftPlek(sp).length;
  const eigen = Object.keys(s.l).reverse().map(id => BY_ID[id]).filter(ok), rest = SPECIES.filter(sp => sp.z && !s.l[sp.id] && ok(sp)), W = rest.map(sp => [0, .5, 1, .8, .12][sp.z] * gewicht(sp, m) ** .3), rij = eigen.filter(sp => sp.z).slice(0, 5); while (rij.length < 12 && rest.length) { const i = trek(W); rij.push(rest[i]); rest.splice(i, 1); W.splice(i, 1); } rij.push(...eigen.filter(sp => !sp.z)); /* een heel gewone vogel vind je zelf wel: die pas als er niets anders is */
  for (const ver of [1500, 1e9]) for (const sp of rij) { const pl = heeftPlek(sp).filter(p => af(p.x, p.z, P.x, P.z) < ver).sort((a, b) => af(a.x, a.z, P.x, P.z) - af(b.x, b.z, P.x, P.z)).slice(0, 4), zag = heeftPlek(sp).find(p => p.id === s.l[sp.id]?.[1] && af(p.x, p.z, P.x, P.z) < ver); /* liefst waar hij hem zelf zag, en liefst in de buurt */
    for (const p of zag ? [zag, ...pl] : pl) { const q = G.maakMelding(Object.create(sp, { plekken: { value: sp.plekken.filter(z => z[1] !== 'lucht') } }), p); if (!q) continue; q.sp = sp; q.hou = 1; q.bekend = 1; q.wie = T.NAAM; q.tot = Math.min(nuU() + 72, (G.S.dag + dagen(sp) + 1) * 24 - .1); if (sp.z < 3) q.n = Math.max(2, q.n); if (!precies) { const h = zaad(sp.id, G.S.dag) * 6.28, r = 25 + 40 * zaad(G.S.dag, sp.id); q.vaag = [Math.round(q.x + Math.sin(h) * r), Math.round(q.z + Math.cos(h) * r), 90]; } schrijf(s, { sp, pl: p }, 0); s.l[sp.id][1] = p.id; s.tip = [sp.id, p.id, G.S.dag, precies ? 1 : 0]; G.meld('meldingen'); return q; } }
  return null;
}

// ───── waar kan hij staan? ─────
const vrij = (x, z, r = .45) => Math.abs(x) < HALF - 22 && Math.abs(z) < HALF - 22 && grond(x, z) > .25 && !nat(x, z) && slootDip(x, z) < .02 && Math.abs(vloer(x, z) - grond(x, z)) < .35 && !G.W.botst(x, z, r, vloer(x, z)) && !haak.versperd?.(x, z, r);
const rijweg = n => NET.p[n][2] >= 2.5 && NET.p[n][2] < 5 && NET.p[n][3] < 1000 && NET.b[n].length === 2;
/** een plek in de berm bij dit punt van een weg of pad. m: de kant waar de auto heen wijst (hij staat altijd rechts). Geeft waar hij staat en, langs een echte weg, waar de auto staat */
export function berm(n, m, metAuto) {
  const [x, z, w] = NET.p[n], dx = NET.p[m][0] - x, dz = NET.p[m][1] - z; if (Math.hypot(dx, dz) < .5) return null; const h = Math.atan2(-dx, -dz), s = Math.sin(h), c = Math.cos(h), pt = (f, o) => [x - s * f + c * o, z - c * f - s * o], kijk = h - Math.PI / 2; let auto = null;
  if (metAuto) { if (!rijweg(n) || !rijweg(m)) return null; const o = w + 1.25; for (const f of [-2.4, -1.2, 0, 1.2, 2.4]) for (const q of [-.7, .1, .95]) if (!vrij(...pt(f, o + q), .22)) return null; for (const f of [-1.6, -.5, .5, 1.6]) if (!vrij(...pt(f, o), .85)) return null; const hs = [[-2, o], [2, o], [0, o + .9], [0, o - .9]].map(q => vloer(...pt(...q))); if (Math.max(...hs) - Math.min(...hs) > .5) return null; const [ax, az] = pt(0, o); auto = { x: ax, z: az, h, n, m, zij: o - (w < 3 ? 1.3 : 1.5) }; }
  for (const [f, o] of metAuto ? [[3.7, w + 1.4], [4.6, w + 2.3], [-3.9, w + 1.6], [.2, w + 3.1], [5.6, w + 1.4]] : [[0, w + 1], [0, w + 1.6], [2, w + 1.2]]) { const [X, Z] = pt(f, o), s2 = Math.sin(kijk), c2 = Math.cos(kijk); if (!vrij(X, Z) || !vrij(X - s2 * .55, Z - c2 * .55, .2) || wegAf(X, Z) < .35) continue; return { x: X, z: Z, kijk, n, m, auto }; } return null;
}
const inBeeld = (x, z, h = 1.2) => { const a = Math.abs(hoek(Math.atan2(-(x - P.x), -(z - P.z)) - P.yaw)), d = af(x, z, P.x, P.z); return d < 14 || a < 1.05 && d < 240 && G.W.zicht({ x: P.x, y: P.y, z: P.z }, { x, y: vloer(x, z) + h, z }); };
/** zoek een plek in de buurt die je nu niet ziet, het liefst op de weg die je toch al gaat */
export function zoekPlek(r0 = 30, r1 = 105) {
  const sn = Math.hypot(P.vx ?? 0, P.vz ?? 0), H = sn > .6 ? Math.atan2(-P.vx, -P.vz) : P.yaw, K = NET.bij(P.x, P.z, r1).filter(n => { const d = af(NET.p[n][0], NET.p[n][1], P.x, P.z); return d > r0 && d < r1; }), uit = []; for (let i = 0; i < 46 && K.length && uit.length < 8; i++) { const n = K.splice(Math.random() * K.length | 0, 1)[0], b = NET.b[n]; if (!b.length || !P.voertuig && NET.p[n][2] > 5) continue; const m = b[Math.random() * b.length | 0], p = berm(n, m, true) ?? (P.voertuig ? null : NET.p[n][2] < 5 && berm(n, m, false)); if (!p || inBeeld(p.x, p.z) || p.auto && inBeeld(p.auto.x, p.auto.z)) continue; const d = af(p.x, p.z, P.x, P.z), a = Math.abs(hoek(Math.atan2(-(p.x - P.x), -(p.z - P.z)) - H)); uit.push([Math.abs(d - 46) / 22 + a * (sn > .6 ? .9 : .4) + (p.auto ? 0 : kent() ? .5 : 2), p]); }
  uit.sort((a, b) => a[0] - b[0]); for (const [, p] of uit.slice(0, 3)) { const r = G.route(P.x, P.z, p.x, p.z); if (!r) continue; let l = 0; for (let i = 1; i < r.length; i++) l += af(...r[i - 1], ...r[i]); if (l < af(p.x, p.z, P.x, P.z) * 2.1 + 45) return p; } return null;
}
/* de weg voor of achter je, tot de eerste kruising: [[punt, afstand]…] */ function strook(n, m, ver) { const o = [[n, 0]]; let a = n, b = m, l = 0; while (l < ver && rijweg(b)) { l += af(NET.p[a][0], NET.p[a][1], NET.p[b][0], NET.p[b][1]); o.push([b, l]); const c = NET.b[b].find(q => q !== a); if (c === undefined) break; a = b; b = c; } return o; }
function opWeg() { let n = -1, bd = 5; for (const i of NET.bij(P.x, P.z, 7)) if (rijweg(i)) { const d = af(NET.p[i][0], NET.p[i][1], P.x, P.z); if (d < bd) { bd = d; n = i; } } if (n < 0) return null; const h = P.voertuig.h, r = i => Math.abs(hoek(Math.atan2(-(NET.p[i][0] - NET.p[n][0]), -(NET.p[i][1] - NET.p[n][1])) - h)), [a, b] = NET.b[n], m = r(a) < r(b) ? a : b; return r(m) < .7 ? [n, m, m === a ? b : a] : null; }
/** jij rijdt: hij haalt je in en stopt verderop, of hij staat daar al */
function onderweg(s) {
  const q0 = opWeg(), v = P.voertuig; if (!q0 || v.vaart) return null; const [n, m, terug] = q0, V_ = strook(n, m, 330), A = strook(n, terug, 70), tegen = L.verkeer.some(e => e.x !== undefined && af(e.x, e.z, P.x, P.z) < 190 && Math.cos((e.h ?? 0) - v.h) < 0);
  if (Math.abs(v.v) > 7 && v.v < 20 && !v.twee && !tegen && A.at(-1)[1] > 40 && V_.at(-1)[1] > 250 && NET.p[n][2] <= 3.2) for (let i = 1; i < V_.length; i++) if (V_[i][1] > 225 && V_[i + 1]) { const p = berm(V_[i][0], V_[i + 1][0], true); if (p) return { haalt: 1, p, pad: [...A.slice(1).reverse().map(([k, l]) => [k, -l]), ...V_.slice(0, i + 1)] }; }
  for (let i = 1; i + 1 < V_.length; i++) if (V_[i][1] > 95) { const p = berm(V_[i][0], V_[i + 1][0], true); if (p && (!inBeeld(p.auto.x, p.auto.z) || V_[i][1] > 170)) return { p }; } return null;
}

// ───── daar is hij ─────
let q = null, lijf_ = null, kleed = '', T_ = 0, sT = 1, addT = 0, kanT = 0, geduld = 0, ophalen = 0; /* q: hoe hij er nu bij staat { m, x, z, y, h, v, f: wat hij doet, e: zijn auto, st: de telescoop } */
export const nu = () => q;
function lijf() { const k = `${+mode.koud}${+mode.warm}`; if (!lijf_ || k !== kleed) { kleed = k; lijf_ = new Mens(T.uiterlijk(mode.koud, mode.warm)); lijf_.kanPlu = false; } const m = lijf_; m.grijp = null; m.buk = 0; m.praat = 0; m.lip = null; m.kijkt = false; m.px0 = undefined; m.visible = true; return m; }
const wagen = () => { const m = mo.auto(G.S.spul.wagen ? 'hatch' : 'station', G.S.spul.wagen ? T.LEEN : T.LAK), pop = inzittende(3); pop.position.set(...mo.zitplek(G.S.spul.wagen ? 'hatch' : 'station')); m.kast.add(pop); return { soort: 'auto', m, pop, v: 0, wil: 0, min: 2.5, off: w => w < 3 ? 1.3 : 1.5, r: 1.6, blok: 0, echt: 1, rutger: 1 }; };
function parkeer(a) { const e = wagen(); Object.assign(e, { a: a.n, b: a.m, t: 0, x: a.x, z: a.z, h: a.h, zij: a.zij, stil: 1 }); e.pop.visible = false; e.y = vloer(a.x, a.z); const s = Math.sin(a.h), c = Math.cos(a.h), ho = (f, o) => vloer(a.x - s * f + c * o, a.z - c * f - s * o); e.kx = Math.atan2(ho(1.2, 0) - ho(-1.2, 0), 2.4); e.m.position.set(a.x, e.y, a.z); e.m.rotation.set(e.kx, a.h, Math.atan2(ho(0, .8) - ho(0, -.8), 1.6)); scene.add(e.m); L.verkeer.push(e); return e; }
const weg_ = e => { if (!e) return; e.m.removeFromParent(); const i = L.verkeer.indexOf(e); if (i >= 0) L.verkeer.splice(i, 1); };
export function ruim() { if (!q) return; q.m.removeFromParent(); q.st?.removeFromParent(); weg_(q.e); q = null; }
function zetNeer(p, o = {}) { const m = lijf(); q = { m, x: p.x, z: p.z, y: vloer(p.x, p.z), h: p.kijk, h0: p.kijk, v: 0, t: 0, w: 0, f: 'staat', n: p.n, e: p.auto ? parkeer(p.auto) : null, ...o }; m.position.set(q.x, q.y, q.z); m.rotation.set(0, q.h, 0); scene.add(m); m.updateMatrixWorld(true); if (!o.kaal) { q.st = mo.statief(); q.st.position.set(q.x - Math.sin(q.h) * .34, q.y - .08, q.z - Math.cos(q.h) * .34); q.st.rotation.y = q.h; scene.add(q.st); q.b = 1; } return q; }
function haalIn({ p, pad }) { const e = wagen(), v = P.voertuig; let i = 0; while (pad[i + 1][1] < -40) i++; const [a, la] = pad[i], [b, lb] = pad[i + 1]; Object.assign(e, { a, b, t: cl((-40 - la) / (lb - la)), v: v.v + 5, zij: -2.7, langs: 1 }); scene.add(e.m); e.m.visible = false; L.verkeer.push(e); const m = lijf(); q = { m, x: 0, z: 0, y: 0, h: 0, v: 0, t: 0, w: 0, f: 'haalt', e, pad, p, zij: -2.7 }; }
/** komt hij? Alleen als er een goede plek is. dwing: voor de test */
export function verschijn() { if (q || !mensKlaar()) return false; const s = st(); if (P.voertuig) { const o = onderweg(s); if (!o) return false; if (o.haalt) haalIn(o); else zetNeer(o.p); } else { const p = zoekPlek(); if (!p) return false; zetNeer(p); } return true; }

// ───── hoe hij beweegt ─────
const chauffeur = e => { const s = Math.sin(e.h), c = Math.cos(e.h), pt = (f, o) => [e.x - s * f + c * o, e.z - c * f - s * o]; return { deur: pt(.3, -1.45), voor: pt(3, -1.45), hoekR: pt(3, 1.5), hoekA: pt(-3, 1.5), achter: pt(-3, -1.45) }; };
/* langs deze punten: ook om de neus van zijn eigen auto heen */ function volg(dt, wil = 1.35) { const [x, z] = q.pad2[0], d = af(x, z, q.x, q.z); q.pt = (q.pt ?? 0) + dt; if (d < .45 || q.pt > 7) { if (d > 1.2 && inBeeld(q.x, q.z) && q.pt < 16) { q.pt += 0; loop.ga(q, dt, x, z, wil); return; } q.pad2.shift(); q.pt = 0; if (!q.pad2.length) return true; } loop.ga(q, dt, x, z, wil); return false; }
function ga_weg() { const s = st(); q.w = 0; q.m.kijkt = false; q.m.grijp = null; q.m.buk = 0; if (q.st) { q.draagt = 1; } if (q.e) { const c = chauffeur(q.e), voor = af(q.x, q.z, ...c.hoekR) < af(q.x, q.z, ...c.hoekA); q.pad2 = voor ? [c.hoekR, c.voor, c.deur] : [c.hoekA, c.achter, c.deur]; if (af(q.x, q.z, ...q.pad2[0]) < 1.4) q.pad2.shift(); q.f = 'heen'; } else { q.f = 'loopt'; q.t = 0; let n = q.n ?? -1, bd = 60; if (n < 0) for (const i of NET.bij(q.x, q.z, 60)) { const d = af(NET.p[i][0], NET.p[i][1], q.x, q.z); if (d < bd) { bd = d; n = i; } } q.pad2 = []; let van = -1; for (let i = 0; i < 46 && n >= 0; i++) { q.pad2.push([NET.p[n][0], NET.p[n][1]]); const L_ = NET.b[n].filter(k => k !== van); if (!L_.length) break; const k = L_.reduce((a, b) => af(NET.p[a][0], NET.p[a][1], P.x, P.z) > af(NET.p[b][0], NET.p[b][1], P.x, P.z) ? a : b); van = n; n = k; } if (!q.pad2.length) q.pad2 = [[q.x + 60, q.z]]; } void s; }
function draagt(dt) { if (!q.st || !q.draagt) return; const s = Math.sin(q.h), c = Math.cos(q.h); q.st.position.set(q.x + c * .2 + s * .1, q.y + .68, q.z - s * .2 + c * .1); q.st.rotation.set(-1.15, q.h, 0, 'YXZ'); q.m.grijp = { r: [-.18, 1.36, .2, 1] }; void dt; }
const DOE = {
  staat(dt) { // achter zijn telescoop, tot je er bent of tot hij je ziet
    const d = af(q.x, q.z, P.x, P.z), kijkt = q.riep || d < 14; q.b = q.st ? cl((q.b ?? 0) + (kijkt ? -1 : 1) * dt * 2) : 0; q.m.buk = .2 * q.b; q.m.grijp = q.b > .02 ? { r: [-.055, 1.49, .3, q.b], l: [.075, 1.38, .3, q.b] } : null; if (kijkt) loop.staan(q, dt); else q.m.loop(dt, 0);
    if (!q.riep) { q.t += dt; if (q.t > 1.3 && d < (P.voertuig ? 85 : 62) && rustig() && bel.roep(WIE, pak(kent() ? 'roep' : 'roep0'))) { q.riep = 1; q.m.groet = 2.4; q.m.zwaai = true; q.w = 0; } if (d > 190 || q.t > 75) klaarMetWachten(0); } else if (!q.vast && !spel.praat) { q.w += dt; if (d > 90 && q.w > 5 || q.w > 170 || G.dag < .22 || onweer()) klaarMetWachten(d < 95 && G.dag >= .22); }
    if (q?.vast && d > 330) ruim();
  },
  praat(dt) { q.b = cl((q.b ?? 0) - dt * 3); q.m.buk = .2 * q.b; q.m.grijp = q.b > .02 ? { r: [-.055, 1.49, .3, q.b], l: [.075, 1.38, .3, q.b] } : null; loop.staan(q, dt); },
  heen(dt) { draagt(dt); if (!volg(dt)) return; q.m.grijp = null; q.m.removeFromParent(); q.st?.removeFromParent(); q.st = null; q.e.pop.visible = true; geluid.tik.deur(); q.f = 'start'; q.t = 1.1; },
  start(dt) { if ((q.t -= dt) > 0) return; const e = q.e; e.stil = 0; e.wil = 12; e.langs = 1; e.v = Math.max(e.v, .3); q.zij = e.zij; q.f = 'rijdt'; },
  rijdt(dt) { const e = q.e; if (!L.verkeer.includes(e)) { q = null; return; } q.zij = Math.max(0, q.zij - e.v * dt * .2); e.langs = q.zij > .3 ? 1 : 0; e.zij = q.zij; q.t += dt; if (q.zij < .02 || q.t > 60) q = null; }, // vanaf hier is hij gewoon verkeer
  loopt(dt) { q.t += dt; const d = af(q.x, q.z, P.x, P.z), uit = volg(dt, 1.5); draagt(dt); if (uit || d > 110 || d > 30 && !inBeeld(q.x, q.z) || q.t > 100) { q.m.grijp = null; const e = q.e; q.e = null; ruim(); void e; } },
  haalt(dt) { // naast je, dan voor je, en dan de berm in
    const e = q.e, v = P.voertuig; if (!L.verkeer.includes(e) || e.x === undefined) { if (q.t++ > 5) ruim(); return; } e.m.visible = true; q.t += dt; const s = Math.sin(e.h), c = Math.cos(e.h), f = (P.x - e.x) * s + (P.z - e.z) * c, i = q.pad.findIndex(k => k[0] === e.b), rest = i < 0 ? 0 : q.pad.at(-1)[1] - (q.pad[i - 1]?.[1] ?? 0) - e.t * (q.pad[i][1] - (q.pad[i - 1]?.[1] ?? 0)), sn = Math.max(9, v?.v ?? 9);
    let doel = f < 13 ? -2.7 : 0, wil = f < 16 ? sn + 8 : f < 60 ? sn + 6 : 13; if (f > -3 && !q.riep) { q.riep = 1; geluid.tik.claxon(); setTimeout(() => geluid.tik.claxon(), 330); setTimeout(() => bel.roep(WIE, pak('auto')), 900); } if (rest < 38) { if (f < 7 && !q.berm) { e.langs = 0; q = null; st().t = Math.min(st().t, TUSSEN - 45); return; } /* niet op tijd voorbij: dan rijdt hij gewoon door, en zie je hem later */ q.berm = 1; doel = q.p.auto.zij * cl(1.35 - rest / 30); } wil = Math.min(wil, Math.sqrt(2 * 3.4 * Math.max(0, rest - .4)) + .25); q.zij += cl(doel - q.zij, -Math.max(.4, e.v * .22) * dt, Math.max(.4, e.v * .22) * dt); e.zij = q.zij; e.langs = 1; e.wil = wil; if (rest > 12 && e.v < wil - 4) e.v += 3 * dt; /* hij heeft haast */
    if (rest < .9 || e.v < .5 && q.t > 12) { e.v = 0; e.stil = 1; q.f = 'stapt'; q.t = 1; } else if (q.t > 70) ruim(); },
  stapt(dt) { if ((q.t -= dt) > 0) return; const e = q.e, c = chauffeur(e); e.pop.visible = false; geluid.tik.deur(); [q.x, q.z] = c.deur; q.y = vloer(q.x, q.z); q.h = e.h; q.m.position.set(q.x, q.y, q.z); q.m.rotation.set(0, q.h, 0); q.m.px0 = undefined; scene.add(q.m); q.pad2 = [c.voor, [q.p.x, q.p.z]]; q.f = 'komt'; },
  komt(dt) { if (volg(dt)) { q.f = 'staat'; q.w = 0; q.m.groet = 2.4; q.m.zwaai = true; } },
};
function klaarMetWachten(zegt) { const s = st(); if (zegt && bel.roep(WIE, pak('weg'))) q.m.gebaar?.('schouder', 2); s.t = Math.min(s.t, (kent() ? TUSSEN : wacht0()) - (kent() ? 330 : 200)); s.gemist = (s.gemist ?? 0) + 1; ga_weg(); }
function qStap(dt) { if (q.x && q.f !== 'haalt' && af(q.x, q.z, P.x, P.z) > 420) { ruim(); return; } DOE[q.f](dt); }

// ───── wanneer ─────
const onweer = () => G.weer.wind > .84 || !!G.weer.onweer || G.weer.regen > .62, rustig = () => !spel.praat && !spel.pauze && !spel.film && !spel.titel && !spel.samen && G.uit.g === 'oog' && !bel.bezig();
/* is er een stap van het verhaal vlakbij, dan gaat die voor */ const verhaalBij = () => { const D = L.nav.nu; if (D && ['verhaal', 'klus'].includes(D.soort) && af(D.x, D.z, P.x, P.z) < 85) return true; for (const [id, m] of V.personen) if (V.zoektJou(id) && af(m.x, m.z, P.x, P.z) < 70) return true; return (G.S.klus?.tot ?? 0) > 0; };
const opEiland = () => { const p = PLEKKEN.reduce((a, b) => af(a.x, a.z, P.x, P.z) < af(b.x, b.z, P.x, P.z) ? a : b); return NIET.has(p.id); };
export const kan = () => rustig() && !bel.wacht() && !samenBezig() && !ZUID.aan && !G.W.binnen.nu && !G.inHut() && !P.zit && !P.laag && !P.boekOpen && G.dag > .4 && G.S.uur > 7 && G.S.uur < G.SEIZOEN[G.seizoen()].neer - .8 && !onweer() && !P.voertuig?.vaart && !(L.zoek.ster > 0) && !haak.rutgerRace?.() && !verhaalBij() && !opEiland();
const wacht0 = () => G.aantal() >= 12 ? 110 : 600; // de eerste keer: heb je al een lijstje, dan komt hij gauw
const wil = s => !kent() ? G.aantal() >= 8 && !V.komtRiet() && V.voorbij('riet1') && s.t > wacht0() : s.t > TUSSEN && s.jn.length + s.hn.length >= 3 && !['loopt', 'uit'].includes(s.gd?.st);
/** komt hij zo langs? Dan begint er nu geen wedstrijd om een zeldzame vogel */ haak.rutgerKomt = () => { const s = st(); return !!q || s.t > TUSSEN - 180 || ['plan', 'loopt', 'uit'].includes(s.gd?.st); };
function seconde(s) {
  if (q?.tel && !spel.pauze && !spel.praat && !s.open && (q.telT = (q.telT ?? 0) + 1) > 2) { q.tel = q.telT = 0; q.f = 'staat'; q.riep = 1; q.w = 0; } /* de drie vogels weggeklikt vanuit de gids */
  if (s.open && !praat.bezig() && !q?.tel && !spel.pauze) { const o = s.open, u = rond(s); if (o.b !== 'dag') { L.verdien(u.geld, u.geld > 0 ? 'van Rutger' : 'aan Rutger'); G.meld('toast', `<b>Rutger heeft afgerekend</b>Jij had er ${o.J.length}, hij ${o.H.length}.`, '', 5000); } }
  if (kent()) { if (T_ > addT && s.hn.length < doelAantal(s)) { addT = T_ + 24; zagIets(s); } dagStap(s); bladStap(s); V.v().rut = s.slot ? s.langs ? 4 : 3 : G.S.spul.wagen ? 2 : 1; }
  if (!q && s.gd?.st === 'uit' && af(...HUT, P.x, P.z) < 240 && mensKlaar()) bijDeHut();
  kanT = !q && wil(s) && kan() ? kanT + 1 : 0; if (kanT > 3 && (geduld -= 1) <= 0) geduld = verschijn() ? 0 : 2;
}
function stap(dt) { if (spel.titel || spel.film || !G.S) return; T_ += dt; const s = st(); if (!spel.praat && !ZUID.aan) s.t += dt; if ((sT -= dt) < 0) { sT = 1; seconde(s); } if (q) qStap(dt); }
{ const oud = haak.verhaal; haak.verhaal = dt => { oud?.(dt); stap(dt); }; }
{ const oud = haak.verhaalActie; haak.verhaalActie = () => { if (!spel.praat && !P.voertuig && G.uit.g === 'oog') { if (q?.f === 'staat' && af(q.x, q.z, P.x, P.z) < 3.3) return { t: 'verhaal', tekst: 'Praat met Rutger', f: gesprek }; const b = V.rivaal.bramNu(); if (b?.rutger && af(b.x, b.z, P.x, P.z) < 3) return { t: 'verhaal', tekst: 'Praat met Rutger', f: () => praat.start({ naam: T.NAAM, mens: b.m, kop: kopVan(b.m), scene: async z => { await z.zeg(pak('praat')); } }) }; } return oud?.() ?? null; }; }
/** waar staat hij op je kaartje? */ export const merk = () => q && (q.riep || q.vast) && ['staat', 'praat', 'komt', 'stapt'].includes(q.f) ? q.f === 'stapt' ? q.e : q : null;

// ───── praten en vergelijken ─────
const kopVan = m => new THREE.Vector3(m.position.x, m.position.y + 1.6 * m.scale.y, m.position.z), INZET = [['Om de eer.', 'eer', 0], ['Een tientje.', 'tien', 10], ['Vijftig euro.', 'vijftig', 50]];
const beurt = s => !s.m ? 'eerste' : s.gd?.st === 'uit' ? 'dag' : s.blad && !s.slot ? 'slot' : { 2: 'kees', 3: 'drie', 4: 'slecht' }[s.m] ?? 'gewoon';
const ctx = s => ({ s, auto: !!q?.e, terug: V.klaar() && V.v().h > 5, plan });
/* een gesprek met hem: wat er verandert gebeurt pas als het uit is. dan: ook als je het afbreekt */ function voer(scene_, klaar, dan) { const doe = [], af_ = () => { for (const f of doe) f(); klaar(); G.bewaar(); }; q.f = 'praat'; q.m.groet = 0; praat.start({ naam: T.NAAM, mens: q.m, kop: kopVan(q.m), scene: z => scene_({ ...z, zet: f => doe.push(f) }), klaar: af_, uit: () => dan ? af_() : q && (q.f = 'staat', q.riep = 1, q.w = Math.min(q.w, 90)) }); }
function gesprek() {
  const s = st(), b = beurt(s), C = ctx(s); q.w = 0;
  if (b === 'eerste') { voer(async z => { await T.eerste(z, C); q.tip ??= maakTip(1); if (q.tip) await z.zeg(T.eersteTip[0]); await z.zeg(T.eersteTip[1]); }, () => { s.m = 1; s.t = 0; s.dag = G.S.dag; s.sinds = G.S.dag; s.jn = []; s.hn = []; G.meld('rutger', 'kent', q?.tip); if (App.app().l.length) App.gesprek(T.WELKOM, 20); ga_weg(); }); return; }
  if (b === 'dag') { voer(T.uitslag, () => tel(s, b, 0)); return; }
  if (b === 'drie') { const D = drieVogels(s); if (D) { voer(async z => { await T.drie(z, C); }, () => { q.tel = 1; G.meld('rutger', 'drie', D, uit => { q.tel = 0; if (uit === null) { q.f = 'staat'; q.w = 0; return; } /* weggeklikt */ s.fout = D.fout; s.betrapt = uit === 'goed' ? 1 : 0; let inzet = 0; voer(async z => { for (const t of T.drieNa[uit]) await z.zeg(t); inzet = await vraagInzet(z); }, () => tel(s, b, inzet)); }); }); return; } }
  let inzet = 0; voer(async z => { if (b === 'kees') await T.kees(z, C); else if (b === 'slecht') await T.slecht(z, C); else if (b === 'slot') { await T.slot(z, C); z.zet(() => { s.slot = 1; }); } else await z.zeg(pak('groet')); if (s.gd?.st === 'mag') await z.zeg(pak('kies')); inzet = await vraagInzet(z); }, () => tel(s, b, inzet));
}
async function vraagInzet(z) { const K = INZET.filter(k => G.S.geld >= k[2]); if (K.length < 2) return 0; await z.zeg(pak('inzet')); const i = await z.kies(K.map(k => k[0])); await z.zeg(pak(K[i][1])); return K[i][2]; }
/* de boekjes naast elkaar. De uitslag ligt vast voor het scherm opengaat */ function tel(s, b, inzet) {
  if (b === 'dag') s.open = { b, J: s.gd.j, H: s.gd.l, inzet: 0 }; else { for (let i = 0; i < 40 && s.hn.length < doelAantal(s) && zagIets(s); i++); s.open = { b, J: [...s.jn], H: [...s.hn], inzet, fout: b === 'drie' ? s.fout : undefined }; } const o = s.open; G.bewaar(); q.tel = 1; q.f = 'praat'; G.meld('rutger', 'tel', o, () => { const u = rond(s); q && (q.tel = 0); (b === 'dag' ? dagKlaar : naTel)(s, b, u, o); });
}
/** maak de stand op; het geld gaat daarna pas */ export function rond(s) { const o = s.open; if (!o) return null; s.open = null; const d = o.J.length - o.H.length, uit = d > 0 ? 'winst' : d < 0 ? 'verlies' : 'gelijk'; if (o.b === 'dag') { if (d > 0) s.gd = { st: 'gewonnen', dag: G.S.dag, j: o.J.length, h: o.H.length }; else { s.pog = (s.pog ?? 0) + 1; s.gd = { st: 'mag', was: [o.J.length, o.H.length] }; } G.bewaar(); return { uit, geld: 0 }; } const geld = d > 0 ? Math.min(150, 40 + 10 * d) + o.inzet : d < 0 ? -(o.inzet || Math.min(3, G.S.geld)) : 0; s.wl[d > 0 ? 0 : d < 0 ? 1 : 2]++; s.vorige = [o.J.length, o.H.length, G.S.dag]; s.tempo = +cl(.45 * s.tempo + .55 * o.J.length / Math.max(6, s.t / 60), .08, 1.2).toFixed(3); s.m++; s.t = 0; s.dag = G.S.dag; s.jn = []; s.hn = []; s.fout = undefined; if (o.b !== 'gewoon') s.gemist = 0; G.bewaar(); return { uit, geld: Math.max(-G.S.geld, geld) }; }
function naTel(s, b, u, o) {
  const terug = s.deel === 1 && b !== 'slecht', precies = u.uit !== 'verlies' || terug || b === 'drie' && s.betrapt, tips = [maakTip(precies), terug ? maakTip(1) : null].filter(Boolean); if (terug) s.deel = 2; if (u.geld) L.verdien(u.geld, u.geld > 0 ? 'van Rutger' : 'aan Rutger'); const nVoor = s.m > 5 && !s.gd, C = ctx(s); q.riep = 1;
  voer(async z => { await z.zeg(pak(u.uit)); if (u.uit === 'verlies') await z.zeg(o.inzet ? pak('betaal') : u.geld < 0 ? pak('koffie') : pak('krijt')); await z.zeg(!tips.length ? T.ZEGT.geentip[0] : tips.length > 1 ? T.terug : pak(precies ? 'precies' : 'gebied')); if (b === 'slecht') await T.slechtNa(z, C); else if (nVoor) { z.zet(() => { s.gd ??= { st: 'mag' }; }); await T.voorstel(z, C); } else if (b === 'gewoon' && s.m % 2) await z.zeg(pak('praat')); if (!nVoor) await z.zeg(pak('dag')); }, () => { if (tips.length) G.meld('rutger', 'tip', tips); if (q) ga_weg(); }, 1);
}
/** drie van zijn vogels, en één die er in deze maand niet kan zijn */ export function drieVogels(s = st()) { const m = G.maand(), r = (a, i) => zaad(G.S.spel, a, i, s.m), buur = [m === 1 ? 12 : m - 1, m, m === 12 ? 1 : m + 1], F = SPECIES.filter(sp => sp.z < 3 && buur.every(k => sp.d.m[k - 1] === '0') && heeftPlek(sp).length && !s.l[sp.id]).sort((a, b) => a.z - b.z || r('f', a.id) - r('f', b.id)), G_ = [...s.hn, ...Object.keys(s.l)].map(id => BY_ID[id]).filter((sp, i, A) => A.indexOf(sp) === i && sp.d.m[m - 1] === '2').sort((a, b) => r('g', a.id) - r('g', b.id)); if (!F.length || G_.length < 2) return null; const fout = F[r('k', 0) * Math.min(8, F.length) | 0], rij = [fout, G_[0], G_[1]].sort((a, b) => r('v', a.id) - r('v', b.id)); return { fout: fout.id, rij: rij.map(sp => [sp.id, sp === fout ? heeftPlek(sp)[0].id : s.l[sp.id][1]]) }; }

// ───── De Grote Dag ─────
const zon = () => G.SEIZOEN[G.seizoen()]; /** over hoeveel dagen: 1 is morgen, 0 is later kiezen */ export function plan(n) { const s = st(); s.gd = n ? { st: 'plan', dag: G.S.dag + n } : { ...s.gd, st: 'mag' }; G.bewaar(); G.meld('rutger', 'plan', s.gd); }
const N_ = s => cl(Math.round(.82 * (G.S.rec ?? 0)), 9, 23) - 3 * Math.min(2, s.pog ?? 0) + Math.round(3 * zaad(G.S.spel, 'dag', s.pog ?? 0)) - 1; /* zoveel ziet hij er op een hele dag: iets minder dan jouw beste dag */
export const dagDoel = (s, J, f) => Math.round(cl(N_(s) * f ** .82, .6 * J * f, 1.15 * J + 1 + 2 * f));
function dagStap(s) {
  const g = s.gd; if (!g || !['plan', 'loopt'].includes(g.st)) return; const Z = zon(), u = G.S.uur, d = G.S.dag;
  if (g.st === 'plan') { if (d < g.dag || d === g.dag && u < Z.op) return; if (d > g.dag || u > Z.op + 2.6) { s.gd = { ...g, st: 'mag' }; if (App.app().l.length) App.stuur(5, { w: 'rutger', t: T.GEMIST }); G.meld('rutger', 'gemist'); G.bewaar(); return; } s.gd = { st: 'loopt', dag: d, l: [], j: [] }; G.S.dl = { dag: d, l: [] }; if (q && !q.tel && !spel.praat) ga_weg(); bel.bel(RIET, T.RIET.op); G.meld('rutger', 'begin'); G.bewaar(); return; }
  if (d === g.dag && G.S.dl?.dag === d) g.j = [...G.S.dl.l]; const f = d > g.dag ? 1 : cl((u - Z.op) / (Z.neer - Z.op)), wil_ = dagDoel(s, g.j.length, f), eind = d > g.dag || u >= Z.neer;
  if (g.l.length < wil_ && (eind || T_ > addT)) { addT = T_ + 16; for (let i = eind ? 60 : 1; i-- && g.l.length < wil_;) { const niet = Object.fromEntries(g.l.map(id => [id, 1])), k = nieuweSoort(niet); if (!k) break; g.l.push(k.sp.id); if (!eind && App.app().l.length && g.l.length % 3 === 0) App.stuur(1, { w: 'rutger', t: hf(zinnen(pak('gdag', T.APP.dag), { n: g.l.length, H: hf(klein(k.sp.naam)) })) }); } }
  if (f > .5 && !g.half && !eind) { g.half = 1; bel.bel(RIET, T.RIET.half); } if (!eind) return; g.st = 'uit'; bel.bel(RIET, T.RIET.neer, () => { if (st().gd?.st === 'uit' && !L.nav.doel) L.doel(HUT[0], HUT[1] + 12, 'Rutger, bij de hut'); }); G.meld('rutger', 'neer'); G.bewaar();
}
/** de stand die Riet bijhoudt, voor in beeld */ export const dagStand = () => { const g = G.S.rutger?.gd; if (!g || !['loopt', 'uit'].includes(g.st)) return null; return { st: g.st, j: g.st === 'loopt' && G.S.dl?.dag === g.dag ? G.S.dl.l.length : g.j.length, h: g.l.length, uur: Math.max(0, zon().neer - G.S.uur), ver: af(...HUT, P.x, P.z) }; };
/* na zonsondergang staat hij voor de hut, en zijn auto op het parkeerplekje bij het begin van het pad */ const VAK = [[42.6, -120.2], [47.5, -115.8], [40.2, -122.4], [43, -124.5], [49.8, -113.6]]; export const hutPlek = () => { const v = VAK.find(([x, z]) => vrij(x, z, .85) && !L.voertuigen.some(v => af(v.x, v.z, x, z) < 2.9)) ?? VAK[0], n = NET.bij(v[0], v[1], 90).sort((a, b) => af(NET.p[a][0], NET.p[a][1], ...v) - af(NET.p[b][0], NET.p[b][1], ...v))[0], w = V.plekBij(HUT[0] + 1, HUT[1] + 11, .5, Math.PI, vrij); return { x: w.x, z: w.z, kijk: Math.atan2(-(HUT[0] - w.x), -(HUT[1] - w.z)) + 2.6, auto: { x: v[0], z: v[1], h: 2.4, n, m: NET.b[n]?.[0] ?? n, zij: 0 }, n: undefined }; };
function bijDeHut() { const p = hutPlek(); zetNeer(p, { vast: 1, riep: 1, uit: 1, kaal: 1 }); }
function dagKlaar(s, b, u) { const win = u.uit === 'winst'; voer(async z => { await (win ? T.dagWinst : u.uit === 'gelijk' ? T.dagGelijk : T.dagVerlies)(z, ctx(s)); if (!win) await z.zeg(T.ZEGT.weer[0]); await z.zeg(pak('dag')); }, () => { if (win && !G.S.spul.wagen) { const { x, z, h } = q?.e ?? hutPlek().auto; weg_(q?.e); if (q) q.e = null; L.geefWagen(x, z, h); if (!L.nav.doel) L.doel(x, z, 'De auto van Kees'); s.wint = G.S.dag; s.t = 0; } G.meld('rutger', win ? 'auto' : 'weer'); if (q) { const e = q.e; q.e = null; if (e) ophalenLater(e); q.vast = 0; q.n = undefined; ga_weg(); } }, 1); }
const ophalenLater = e => { const k = setInterval(() => { if (af(e.x, e.z, P.x, P.z) > 170 || !e.m.parent) { weg_(e); clearInterval(k); } }, 3000); };
/* een paar dagen later vindt Riet het blaadje achter de kaft */ let belt = 0; function bladStap(s) { if (!s.wint || s.blad || belt || s.t < 240 || !kan() || bel.wacht()) return; belt = 1; bel.bel(RIET, T.RIET.blad, () => { s.blad = 1; belt = 0; G.bewaar(); G.meld('rutger', 'blad'); }); }
export const test = { zaad, zoekPlek, berm, vrij, onderweg, haalIn, beurt, gesprek, seconde, naTel, zet: p => zetNeer(p), ga_weg, DOE, get q() { return q; }, zagIets, wil, wacht0, inBeeld, lijf, wagen, parkeer, weg_ }; void ophalen;
