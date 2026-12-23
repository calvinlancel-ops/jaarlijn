// De motor onder "Het boekje van Kees": hoofdstukken, mensen, kistjes, afzettingen en wat er open is.
import { Mens } from './mens.js';
import * as G from './game.js';
import * as L from './leven.js';
import * as praat from './praat.js';
import { vrij, teken, richting } from './tips.js';
import { BY_ID, SPECIES, inMaand } from './species.js';
import { zone, grond, vloer as loopHoogte, opWeg, PLEKKEN, BRUGGEN, rivierZ, GEUL } from './world.js';
import * as mo from './modellen.js';
import { HOOFDSTUK, GEBIEDEN, MENSEN, STAPPEN, LOS, MEE, BLAD } from './verhaaltekst.js';
import { plaatje } from './birdmodel.js';
const { THREE, P, scene, haak } = G, af = (a, b, c, d) => Math.hypot(a - c, b - d), V = (x, y, z) => new THREE.Vector3(x, y, z), plekVan = id => PLEKKEN.find(p => p.id === id);
export { HOOFDSTUK, GEBIEDEN, MENSEN, BLAD };

// ───── stand ─────
const leeg = () => ({ h: 1, s: 0, k: {}, b: {}, bl: {}, tel: [], g: 1 });
export const v = () => G.S.verhaal ??= leeg();
export const stapNu = () => STAPPEN[v().h]?.[v().s] ?? null, klaar = () => v().h > 5, bladen = () => Object.keys(v().bl).length;
const gebiedVan = id => GEBIEDEN.findIndex(g => g?.plekken.includes(id));
export const gebied = i => i < 2 || v().vrij || klaar() || G.aantal() >= GEBIEDEN[i].n || GEBIEDEN[i].plekken.some(p => i > 2 && G.S.ontdekt[p]);
export const open = id => { const i = gebiedVan(id); return i < 2 || gebied(i) || !!G.S.ontdekt[id]; };
export const slot = id => { const i = gebiedVan(id), n = GEBIEDEN[i].n; return `Nog dicht. ${i === 2 ? 'Reizen kan' : i === 3 ? 'De bruggen gaan open' : 'De boot vaart'} vanaf ${n} soorten, jij hebt er ${G.aantal()}.${i === 2 ? ' Te voet of op de fiets kom je er nu al.' : ''}`; };
haak.open = open; haak.uilvrij = () => klaar() || v().vrij && v().h < 5;

// ───── verder in het verhaal ─────
export function volgende() { const s = v(); s.tel = []; s.s++; if (s.s >= STAPPEN[s.h].length) { s.s = 0; s.h++; setTimeout(() => G.meld('hoofdstuk', s.h), 900); } G.bewaar(); G.geluid.tik.melding(); G.meld('verhaal'); wT = 0; const st = stapNu(); if (st?.t === 'vanzelf') vanzelf = 2.2; ruimMensen(); }
let vanzelf = 0;
export const maandGoed = st => !st?.maanden || st.maanden.includes(G.maand());
// hoe ver ben je? [gedaan, nodig, waarvan]
export function stand(st = stapNu()) { if (!st) return null; if (st.t === 'soorten') return [Math.min(st.n, G.aantal()), st.n, 'soorten']; if (st.t === 'tel') return [v().tel.length, st.n, st.wat]; if (st.t === 'blad' && st.n) return [Math.min(st.n, bladen()), st.n, 'bladzijden']; return null; }
export function kort(st = stapNu()) { if (!st) return ''; if (st.kort) return st.kort; const q = stand(st); if (st.t === 'praat') return `Praat met ${MENSEN[st.wie].naam}`; if (st.t === 'spoor') return st.i ? 'Zoek het tweede spoor' : 'Zoek een spoor van de uil'; return q ? `${q[0]} van ${q[1]} ${q[2]}` : ''; }
export function uitlegStap(st = stapNu()) { if (!st) return ''; let t = st.lang ?? ''; if (st.t === 'blad') { const id = st.plek ?? null; if (id) t += ' ' + aanwijzing(id); } if (st.t === 'spoor') { const p = spoorPlek(st.i), q = st.i ? spoorPlek(0) : plekVan('eiland'); t += ` ${st.i ? 'De punt wijst' : 'Begin midden op het eiland en ga'} naar het ${richting(q.x, q.z, p.x, p.z)}, zo’n ${Math.round(af(q.x, q.z, p.x, p.z) / 10) * 10} meter.`; } return t; }

// ───── plekken zoeken (vast, zodat alles na herladen op dezelfde plek staat) ─────
const onthoud = new Map(), eens = (k, f) => { if (!onthoud.has(k)) onthoud.set(k, f()); return onthoud.get(k); };
function plekBij(x, z, r, hoek = 0, extra = () => true) { for (let i = 0; i < 160; i++) { const h = hoek + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .37, q = r + (i / 9 | 0) * 1.6, X = x - Math.sin(h) * q, Z = z - Math.cos(h) * q; if (vrij(X, Z) && !opWeg(X, Z) && extra(X, Z)) return { x: X, z: Z }; } const [X, Z] = G.W.vrijePlek(x + 3, z + 3); return { x: X, z: Z }; }
const HOEK = { hut: 2.6, strand: -.9, duin: 1.2, wad: 2.2, polder: .9, dorp: 2.4, bos: -.8, naald: 1.5, heide: -1.6, rivier: 1.9, akker: 2.8, groeve: -2.2, haven: -2.6, stad: 1.1, meer: 2.9, eiland: 2.3 };
const kistPlek = id => eens('k' + id, () => { const p = plekVan(id), i = PLEKKEN.indexOf(p); if (id === 'meer') return plekBij(1500, -1372, 8, 2.2); return plekBij(p.x, p.z, id === 'stad' ? 26 : 30 + i * 7 % 16, HOEK[id] ?? 0, (x, z) => id === 'stad' || p.zones.includes(zone(x, z)) || id === 'hut' || id === 'meer' || id === 'rivier'); });
export const aanwijzing = id => { const p = plekVan(id), q = kistPlek(id); return `Vanaf het midden van ${p.naam} zo’n ${Math.round(af(p.x, p.z, q.x, q.z) / .75 / 10) * 10} passen naar het ${richting(p.x, p.z, q.x, q.z)}.`; };
export { kistPlek, mensPlek, uilPlek, spoorPlek };
const uilPlek = () => eens('uil', () => { const p = plekVan('eiland'); let b = null, bh = -9; for (let r = 70; r < 260; r += 6) for (let i = 0; i < 40; i++) { const x = p.x + Math.cos(i / 40 * 6.283) * r, z = p.z + Math.sin(i / 40 * 6.283) * r, h = grond(x, z) - r * .002; if (h > bh && zone(x, z) === 'duin' && vrij(x, z) && !G.W.bomenBij(x, z, 6).length) { bh = h; b = { x, z }; } } return b ?? { x: p.x + 60, z: p.z }; });
const spoorPlek = i => eens('s' + i, () => { const p = plekVan('eiland'), u = uilPlek(), h = Math.atan2(-(u.x - p.x), -(u.z - p.z)), d = af(p.x, p.z, u.x, u.z), k = i ? .62 : .3; return plekBij(p.x + (u.x - p.x) * k, p.z + (u.z - p.z) * k, i ? 3 : 9, h + (i ? 1 : -1.3)); });
function mensPlek(id, bij) { return eens(id + bij, () => { if (id === 'kees') return { x: 148.3, z: -263.5, kijk: 0 }; const p = plekVan(bij), anker = id === 'riet' ? bij === 'hut' ? { x: 151, z: -217, r: 1.5, h: 2.6 } : { x: -150, z: 36, r: 5, h: -1 } : id === 'winston' ? { x: GEUL - 15, z: -996, r: 3, h: 2 } : { x: p.x, z: p.z, r: id === 'ilse' ? 9 : 7, h: p.kijk ?? 0 }; const q = plekBij(anker.x, anker.z, anker.r, anker.h, (x, z) => !G.W.rietrand.some(p => Math.abs(p[0] - x) < 5 && Math.abs(p[1] - z) < 5)); return { ...q, kijk: Math.atan2(-(p.x - q.x), -(p.z - q.z)) }; }); }

// ───── mensen ─────
const mensen = new Map(); let T = 0, wT = 0;
const JAS = { riet: 0, harm: '#4c5a40', samira: '#2f4a3a', bram: '#c8501e', ilse: 0, winston: '#24405a', kees: '#5a5a3c' };
function wie() { // wie staat er waar?
  const s = v(), st = stapNu(), uit = {}; for (const id in MENSEN) { if (id === 'kees' && !(klaar() || st?.id === 'kees1')) continue; let bij = MENSEN[id].thuis; if (st?.t === 'praat' && st.wie === id && st.bij) bij = st.bij; else if (id === 'riet' && s.h === 1 && s.s < 3) bij = 'hut'; else if (id === 'bram' && s.h === 4 && s.s === 1) bij = 'heide'; if (s.h === 5 && s.s > 0 && s.s < 6 && s.k.mee === id) bij = 'eiland'; uit[id] = bij; } return uit;
}
function ruimMensen() { const w = wie(); for (const [id, m] of mensen) if (w[id] !== m.bij) { m.m.removeFromParent(); m.s.removeFromParent(); mensen.delete(id); } }
function mensStap() { ruimMensen(); const w = wie(); for (const id in w) { const bij = w[id]; if (mensen.has(id)) continue; const q = bij === 'eiland' ? eens('mee', () => { const a = spoorPlek(1); return { ...plekBij(a.x, a.z, 4, 1), kijk: 0 }; }) : mensPlek(id, bij); if (af(q.x, q.z, P.x, P.z) > 210) continue; const d = MENSEN[id], m = new Mens({ nr: d.nr, jas: JAS[id] || undefined, kijker: d.kijker, pet: ['kees', 'harm', 'winston'].includes(id) ? { kees: '#4c4a3a', harm: '#3a5a34', winston: '#1c2c40' }[id] : null, tas: id === 'samira' ? '#4a4634' : 0, maat: { kees: .97, ilse: .98 }[id] ?? 1 }), y = loopHoogte(q.x, q.z); m.position.set(q.x, y, q.z); m.rotation.y = q.kijk; scene.add(m); const s = new THREE.Sprite(teken('verhaal')); scene.add(s); mensen.set(id, { id, bij, m, s, x: q.x, z: q.z, y, kijk: q.kijk, naam: d.naam, wissel: 3 }); }
  for (const [id, m] of mensen) if (af(m.x, m.z, P.x, P.z) > 300) { m.m.removeFromParent(); m.s.removeFromParent(); mensen.delete(id); } }
export const personen = mensen, zoektJou = id => { const st = stapNu(); return st?.t === 'praat' && st.wie === id && maandGoed(st); };
function mensLoop(dt) { for (const [id, m] of mensen) { const d = af(m.x, m.z, P.x, P.z), wil = zoektJou(id); m.s.visible = wil && d < 190 && G.uit.g !== 'warmte' && !G.spel.praat; const g = .5 * Math.max(.42, d / 14); m.s.scale.set(g, g, 1); m.s.position.set(m.x, m.y + 2.05 + g * .55 + Math.sin(T * 2.4) * .05, m.z); if (d > 130) continue; const pr = praat.bezig()?.mens === m.m; if ((m.wissel -= dt) < 0) { m.wissel = 4 + Math.random() * 6; m.m.kijkt = !!MENSEN[id].kijker && !m.m.kijkt; } if (d < 7 || pr) { m.m.kijkt = false; m.wissel = 2; } const doel = pr || d < 7 && id !== 'kees' ? Math.atan2(-(P.x - m.x), -(P.z - m.z)) : m.kijk, e = Math.atan2(Math.sin(doel - m.m.rotation.y), Math.cos(doel - m.m.rotation.y)); m.m.rotation.y += e * Math.min(1, dt * 4); m.m.loop(dt, 0); } }

// ───── een gesprek met iemand uit het verhaal ─────
function beeldVan(id, vlucht) { const e = G.S.soorten[id]; return id === 'sneeuwuil' && e?.foto ? e.foto : plaatje(BY_ID[id], !!vlucht); }
function voer(naam, scene_, mens, na) {
  const s = v(), doe = []; let mnd = 0; const kop = mens ? V(mens.x, mens.y + 1.6 * mens.m.scale.y, mens.z) : null;
  praat.start({ naam, mens: mens?.m, kop, scene: z => scene_({ zeg: z.zeg, vertel: z.vertel, kies: z.kies, beeld: (id, vl) => z.beeld(id && beeldVan(id, vl), 1), zet: f => doe.push(f), band: (w, n) => doe.push(() => s.b[w] = (s.b[w] ?? 0) + n), geld: (n, w) => doe.push(() => L.verdien(n, w)), maand: m => mnd = m }, s), klaar: () => { for (const f of doe) f(); na?.(); G.bewaar(); if (mnd && mnd !== G.maand()) G.meld('spring', mnd); } });
}
let losT = 0; export function spreek(id) { const m = mensen.get(id), st = stapNu(); if (!m) return; if (zoektJou(id)) { const h = v().h, n = v().s; voer(m.naam, st.scene, m, () => { if (v().h === h && v().s === n) volgende(); }); return; }
  const s = v(), L_ = m.bij === 'eiland' ? [MEE[id]] : LOS[id](s); voer(m.naam, async z => { await z.zeg(L_[losT++ % L_.length]); if (st?.t === 'praat' && st.wie === id && !maandGoed(st)) await z.zeg(`Kom in ${G.MAAND[st.naar - 1]} nog eens langs. Dan moet ik je iets laten zien.`); if (st?.t === 'praat' && st.wie !== id && st.wie !== 'kees') await z.zeg(`${MENSEN[st.wie].naam} zoekt je trouwens. ${st.bij === 'hut' ? 'Bij de kijkhut' : 'Bij ' + plekVan(st.bij ?? MENSEN[st.wie].thuis).naam}.`); }, m); }

// ───── spullen in de wereld ─────
const doek = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const eenmaal = {}, mk = (k, f) => eenmaal[k] ??= f();
function uiltje(x, X, Y, s) { x.fillStyle = '#f7f4ea'; x.beginPath(); x.ellipse(X, Y, 20 * s, 29 * s, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(X, Y - 25 * s, 19 * s, 17 * s, 0, 0, 7); x.fill(); x.fillStyle = '#8a8a80'; for (const [a, b] of [[-8, 4], [3, 9], [9, -2], [-4, 16], [7, 18]]) x.fillRect(X + a * s, Y + b * s, 5 * s, 1.6 * s); for (const k of [-1, 1]) { x.fillStyle = '#e8b400'; x.beginPath(); x.arc(X + k * 7 * s, Y - 26 * s, 4.6 * s, 0, 7); x.fill(); x.fillStyle = '#14181a'; x.beginPath(); x.arc(X + k * 7 * s, Y - 26 * s, 2.5 * s, 0, 7); x.fill(); } x.fillStyle = '#2a2a28'; x.beginPath(); x.moveTo(X - 3 * s, Y - 21 * s); x.lineTo(X + 3 * s, Y - 21 * s); x.lineTo(X, Y - 14 * s); x.fill(); }
function kist() { const g = new THREE.Group(), h = '#7a5c3c', b = new THREE.Mesh(mk('kist', () => mo.bouw([[mo.doos, '#5d4630', [0, .45, 0], , [.09, .9, .09]], [mo.doos, h, [0, 1.02, 0], , [.36, .3, .26]], [mo.doos, '#4a3826', [0, 1.19, 0], [.12, 0, 0], [.44, .035, .36]], [mo.doos, '#c9a85a', [0, 1.13, .135], , [.05, .05, .015]]])), mk('kistm', () => new THREE.MeshLambertMaterial({ vertexColors: true }))); b.castShadow = true; g.add(b); const u = new THREE.Mesh(mk('kistu', () => new THREE.PlaneGeometry(.3, .24)), mk('kistum', () => new THREE.MeshLambertMaterial({ map: doek(150, 120, x => { x.fillStyle = '#7a5c3c'; x.fillRect(0, 0, 150, 120); uiltje(x, 75, 76, 1.35); }) }))); u.position.set(0, 1.0, .1315); g.add(u); return g; }
const glansje = () => { const s = new THREE.Sprite(mk('gl', () => new THREE.SpriteMaterial({ map: doek(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,244,200,1)'); g.addColorStop(.18, 'rgba(255,232,150,.75)'); g.addColorStop(1, 'rgba(255,220,120,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending }))); return s; };
function veer() { const m = new THREE.Mesh(new THREE.PlaneGeometry(.16, .5), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, alphaTest: .4, map: doek(96, 300, x => { x.fillStyle = '#fbfaf4'; x.beginPath(); x.moveTo(48, 4); x.bezierCurveTo(92, 60, 88, 190, 52, 250); x.lineTo(44, 250); x.bezierCurveTo(6, 190, 8, 60, 48, 4); x.fill(); x.fillStyle = '#6a6258'; for (const y of [60, 105, 150, 195]) { x.save(); x.beginPath(); x.ellipse(48, y, 27, 6, -.15, 0, 7); x.fill(); x.restore(); } x.fillStyle = '#d8d0bc'; x.fillRect(46, 20, 4, 278); }) })); const g = new THREE.Group(); m.position.y = .2; m.rotation.set(-.35, .4, .3); g.add(m); return g; }
function braakbal() { const g = new THREE.Group(), b = new THREE.Mesh(mo.bouw([[mo.bol, '#4a4640', [0, .06, 0], , [.13, .06, .07]], [mo.bol, '#5a554c', [.17, .05, .09], , [.1, .05, .06]], [mo.doos, '#e4dcc6', [.02, .12, .02], [0, .5, .2], [.12, .012, .014]], [mo.doos, '#e4dcc6', [.18, .1, .1], [0, -.6, 0], [.08, .012, .012]], [mo.bol, '#f4f2ea', [-.28, .015, .06], , [.12, .012, .09]], [mo.bol, '#f4f2ea', [-.1, .015, .24], , [.07, .012, .08]]]), new THREE.MeshLambertMaterial({ vertexColors: true })); b.castShadow = true; g.add(b); return g; }
function boek() { const g = new THREE.Group(), b = new THREE.Mesh(mo.bouw([[mo.doos, '#5a3a22', [0, .018, 0], , [.17, .036, .23]], [mo.doos, '#ece4cc', [.004, .018, 0], , [.17, .026, .222]], [mo.doos, '#8a1f24', [.05, .037, .02], , [.012, .003, .25]]]), new THREE.MeshLambertMaterial({ defines: { GEENWIT: '' }, vertexColors: true })); b.castShadow = true; g.add(b); const t = new THREE.Mesh(new THREE.PlaneGeometry(.1, .1), new THREE.MeshLambertMaterial({ defines: { GEENWIT: '' }, transparent: true, map: doek(96, 96, x => uiltje(x, 48, 58, 1.3)) })); t.rotation.x = -Math.PI / 2; t.position.set(-.015, .0385, -.03); g.add(t); return g; }
const dingen = new Map(); // sleutel → { g, x, z, y, glans }
function zetDing(k, x, z, maak, y = loopHoogte(x, z), ry = 0, gl = .5) { if (dingen.has(k)) return; const g = maak(); g.position.set(x, y, z); g.rotation.y = ry; const s = glansje(); s.position.y = gl; g.add(s); scene.add(g); dingen.set(k, { g, x, z, y, gl: s }); }
function haalDing(k) { const d = dingen.get(k); if (d) { d.g.removeFromParent(); dingen.delete(k); } }
function dingStap() {
  const s = v(), st = stapNu(), wil = new Set(), bij = (k, x, z, r, f) => { if (af(x, z, P.x, P.z) < r) { wil.add(k); f(); } };
  if (st?.t === 'boek') bij('boek', 150.62, -264.08, 160, () => zetDing('boek', 150.62, -264.08, boek, 2.225, .35, .12));
  for (const id in BLAD) if (!s.bl[id] && (s.h > 1 || s.s > 2)) { const q = kistPlek(id), p = plekVan(id); bij('k' + id, q.x, q.z, 170, () => zetDing('k' + id, q.x, q.z, kist, loopHoogte(q.x, q.z) - .04, Math.atan2(p.x - q.x, p.z - q.z), 1.35)); }
  if (st?.t === 'spoor' && maandGoed(st)) { const q = spoorPlek(st.i); bij('s' + st.i, q.x, q.z, 170, () => zetDing('s' + st.i, q.x, q.z, st.i ? braakbal : veer, undefined, 0, .3)); }
  for (const k of [...dingen.keys()]) if (!wil.has(k)) haalDing(k);
}
function dingLoop() { for (const d of dingen.values()) { const a = af(d.x, d.z, P.x, P.z), k = Math.max(0, Math.sin(T * 1.7 + d.x)) ** 3 * Math.min(1, Math.max(0, (75 - a) / 25)), g = (.16 + a * .016) * k; d.gl.scale.set(g, g, 1); d.gl.visible = g > .01 && G.uit.g !== 'warmte'; } }

// ───── wat staat er in de weg ─────
const hekken = []; let brug = null;
function bord(tekst, sub) { return new THREE.MeshLambertMaterial({ map: doek(512, 256, x => { x.fillStyle = '#ffd23e'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#14181a'; x.lineWidth = 12; x.strokeRect(12, 12, 488, 232); x.fillStyle = '#14181a'; x.textAlign = 'center'; x.font = '800 74px Overpass, Arial'; x.fillText(tekst, 256, 116); x.font = '600 40px Overpass, Arial'; x.fillText(sub, 256, 188); }), side: THREE.DoubleSide }); }
function maakHekken() { for (const b of BRUGGEN) { const z = rivierZ(b) - 45, y = loopHoogte(b, z), D = []; for (const [zz, h] of [[0, .5], [0, .95]]) for (let i = 0; i < 10; i++) D.push([mo.doos, i % 2 ? '#f4f2ea' : '#c4142c', [-3.6 + i * .8, h, zz], , [.8, .22, .05]]); for (const x of [-3.7, -1.3, 1.3, 3.7]) D.push([mo.doos, '#3a4246', [x, .6, .04], , [.07, 1.2, .06]], [mo.doos, '#2a2e30', [x, .06, 0], , [.24, .12, .9]], [mo.bol, '#ff9a1e', [x, 1.28, 0], , [.09, .1, .09]]); const g = new THREE.Group(), m = new THREE.Mesh(mo.bouw(D), new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = true; g.add(m); const q = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .85), bord('BRUG DICHT', 'Werk aan de weg')); q.position.set(0, 1.75, -.07); q.rotation.y = Math.PI; g.add(q); for (const x of [-.7, .7]) { const p = new THREE.Mesh(mo.doos, mk('paaltje', () => new THREE.MeshLambertMaterial({ color: '#3a4246' }))); p.scale.set(.06, 1.9, .06); p.position.set(x, .95, -.02); g.add(p); } g.position.set(b, y, z); g.visible = false; scene.add(g); hekken.push({ x: b, z, y, g }); } }
export const brugDicht = () => brug;
haak.versperd = (x, z, r = 1) => brug && hekken.some(h => Math.abs(x - h.x) < 4.6 + r && Math.abs(z - h.z) < .5 + r);
let hekT = 0, stroomT = 0; function hekStap(dt) {
  const was = brug, r = P.z - rivierZ(P.x); /* open zodra je aan de zuidkant bent, en pas weer dicht als je terug bent in het noorden: nooit opgesloten */ brug = !gebied(3) && (r < -52 ? true : r > 15 ? false : brug ?? false); if (was !== brug) for (const h of hekken) h.g.visible = brug; if (brug) for (const h of hekken) if (Math.abs(h.x - P.x) < 14 && Math.abs(h.z - P.z) < 14) { G.W.los.push({ x: h.x, z: h.z, c: 1, s: 0, hx: 4.6, hz: .35, y0: h.y - 2, y1: h.y + 2 }); if ((hekT -= dt) < 0 && af(h.x, h.z, P.x, P.z) < 9) { hekT = 25; G.meld('toast', `<b>De brug is nog dicht</b>Hij gaat open als je ${GEBIEDEN[3].n} soorten hebt. Nu heb je er ${G.aantal()}.`); } }
  const b = P.voertuig; if (b?.type === 'boot' && !gebied(4) && b.x < 700 && b.z < -1280) { b.dz += (9 + (-1280 - b.z) * .4) * dt * 2; b.z += Math.min(6, 2 + (-1280 - b.z) * .2) * dt; if ((stroomT -= dt) < 0) { stroomT = 14; G.meld('toast', `<b>De stroming is te sterk</b>Vlierplaat ligt achter een geul die je nog niet kent. Vanaf ${GEBIEDEN[4].n} soorten wijst Winston je de weg.`); } }
}

// ───── gevolgen in de polder ─────
const bouwsels = {}; function polderStap() {
  const s = v(), p = plekVan('polder'), dicht = af(p.x, p.z, P.x, P.z) < 520, zet = (k, aan, maak) => { if (aan && dicht && !bouwsels[k]) { bouwsels[k] = maak(); scene.add(bouwsels[k]); } if (bouwsels[k]) bouwsels[k].visible = !!aan; };
  zet('paaltjes', s.h === 3, () => { const g = new THREE.Group(), m = new THREE.InstancedMesh(mo.bouw([[mo.doos, '#d8d0b8', [0, .5, 0], , [.05, 1, .05]], [mo.doos, '#ff7a1a', [.09, .88, 0], , [.2, .1, .02]]]), new THREE.MeshLambertMaterial({ vertexColors: true }), 14), M = new THREE.Matrix4(); for (let i = 0; i < 14; i++) { const x = p.x + (i % 7) * 11 - 33, z = p.z + (i < 7 ? -16 : 22); M.makeRotationY(i * 1.3).setPosition(x, loopHoogte(x, z) - (vrij(x, z) ? 0 : 40), z); m.setMatrixAt(i, M); } m.frustumCulled = false; g.add(m); return g; });
  zet('reservaat', s.k.polder === 'heel', () => { const q = plekBij(p.x, p.z, 5, (p.kijk ?? 0) + .7), g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .9), new THREE.MeshLambertMaterial({ map: doek(600, 360, x => { x.fillStyle = '#1f5a3a'; x.fillRect(0, 0, 600, 360); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(14, 14, 572, 332); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '800 72px Overpass, Arial'; x.fillText('Gruttopolder', 300, 120); x.font = '600 40px Overpass, Arial'; x.fillText('Weidevogelreservaat', 300, 186); x.font = '600 30px Overpass, Arial'; x.fillText('Geteld sinds 1982', 300, 262); x.fillText('door Kees Verhoef, en nu door jou', 300, 304); }) })); m.position.y = 1.45; g.add(m); { const r = new THREE.Mesh(m.geometry, new THREE.MeshLambertMaterial({ color: '#7d8583' })); r.position.set(0, 1.45, -.01); r.rotation.y = Math.PI; g.add(r); } for (const x of [-.6, .6]) { const b = new THREE.Mesh(mo.doos, mk('paalh', () => new THREE.MeshLambertMaterial({ color: '#7c6448' }))); b.scale.set(.09, 1.95, .09); b.position.set(x, .95, -.05); g.add(b); } g.position.set(q.x, loopHoogte(q.x, q.z), q.z); g.rotation.y = Math.atan2(p.x - q.x, p.z - q.z); return g; });
}

// ───── bijzondere vogels ─────
let paalG = null; function zetPaal(u, aan) { // verweerde strandpaal op de duintop: daar zit hij
  if (aan && !paalG) { const D = [[mo.cil, '#8d857a', [0, .6, 0], [0, 0, 0], [.13, 1.62, .13]], [mo.cil, '#a59d90', [0, 1.405, 0], [0, 0, 0], [.125, .02, .125]], [mo.cil, '#7a7268', [.55, .3, .15], [.1, 0, -.16], [.1, 1.1, .1]], [mo.cil, '#7f776c', [-.6, .2, -.1], [0, 0, .24], [.09, .9, .09]]]; paalG = new THREE.Mesh(mo.bouw(D), new THREE.MeshLambertMaterial({ vertexColors: true })); paalG.castShadow = true; paalG.position.set(u.x, grond(u.x, u.z), u.z); scene.add(paalG); } if (paalG) paalG.visible = aan; }
const eigen = {}; function vogelStap() {
  const st = stapNu(), s = v(), zet = (k, id, q, aan, geb) => { const e = eigen[k], d = af(q.x, q.z, P.x, P.z), paal = k === 'uil'; if (!aan) { if (e && !e.klaar) e.klaar = true; delete eigen[k]; return; } if (e && !e.klaar && e.m.parent) return; delete eigen[k]; if (d < 230 && d > (e ? 60 : 16)) { const y = grond(q.x, q.z) + (paal ? 1.42 : 0), n = G.plaats(BY_ID[id], { pos: V(q.x, y, q.z), soort: paal ? 'paal' : 'grond', gebied: geb }, 1, 1); if (n) { eigen[k] = n; n.mak = k === 'uil' ? .5 : .7; } } };
  zet('uil', 'sneeuwuil', eens('uilq', uilPlek), st?.id === 'sneeuwuil' && maandGoed(st) || st?.t === 'vanzelf', 'duin'); if (eigen.uil && G.doelwit === eigen.uil) s.uil = 1;
  { const u = uilPlek(); zetPaal(u, s.h >= 5 && af(u.x, u.z, P.x, P.z) < 520); }
  if (s.h === 2 && s.s < 7 && s.s > 0) { const q = eens('plevier', () => { const a = mensPlek('samira', 'duin'); return plekBij(a.x, a.z, 27, 2.2); }); zet('plevier', 'strandplevier', q, s.k.nest !== 'vertel' && inMaand(BY_ID.strandplevier, G.maand()), 'duin'); } else if (eigen.plevier) delete eigen.plevier;
}

// ───── is de stap klaar? ─────
let telT = 0; function klaarStap(dt) {
  const st = stapNu(), s = v(); if (!st || G.spel.praat) return;
  if (st.t === 'soorten' && G.aantal() >= st.n || st.t === 'blad' && (st.plek ? s.bl[st.plek] : bladen() >= st.n) || st.t === 'ga' && af(plekVan(st.plek).x, plekVan(st.plek).z, P.x, P.z) < 330 && P.z < -1640 && !P.voertuig) return volgende();
  if (st.t === 'foto' && st.ids.some(id => (G.S.soorten[id]?.ster ?? 0) >= st.ster) && (st.id !== 'sneeuwuil' || s.uil)) return volgende();
  if (st.t === 'vanzelf' && (vanzelf -= dt) < 0) { vanzelf = 6; if (!P.voertuig) voer('', st.scene, null, volgende); return; }
  if ((st.t === 'tel' || st.t === 'uil') && (telT -= dt) < 0) { telT = .4; const d = G.doelwit; if (d && G.uit.g !== 'oog' && d.licht > .22 && G.gezien(d.sp.id)) tel(d.sp); }
}
function tel(sp) { const st = stapNu(), s = v(); if (!st) return; if (st.t === 'uil' && sp.fam === 'uil') return volgende(); if (st.t !== 'tel' || !st.ids.includes(sp.id) || s.tel.includes(sp.id)) return; s.tel.push(sp.id); G.geluid.tik.goed(); if (s.tel.length >= st.n) volgende(); else { G.bewaar(); G.meld('verhaal'); } }
G.op('soort', sp => { tel(sp); const n = G.aantal(), i = GEBIEDEN.findIndex(g => g?.n > (v().g ?? 0) && g.n <= n); if (i > 0 && !v().vrij && !klaar()) { v().g = GEBIEDEN[i].n; setTimeout(() => G.meld('opengaan', GEBIEDEN[i]), 5600); } G.meld('verhaal'); });
G.op('foto', r => { if (r.v === eigen.uil) v().uil = 1; }); G.op('hoor', q => { if (stapNu()?.t === 'uil' && q.sp.fam === 'uil' && G.bekend(q.sp.id)) volgende(); });

// ───── wat kun je hier doen? ─────
haak.verhaalActie = () => {
  if (G.spel.praat) return null; const st = stapNu(), b = dingen.get('boek'); let m = null, bd = 3.7; for (const [id, q] of mensen) { const d = af(q.x, q.z, P.x, P.z); if (d < bd) { bd = d; m = id; } }
  if (b && af(b.x, b.z, P.x, P.z) < 2.6) return { t: 'verhaal', tekst: 'Pak het boekje', f: () => G.meld('boekje') };
  for (const [k, d] of dingen) if (k !== 'boek' && af(d.x, d.z, P.x, P.z) < 2.7) return k[0] === 'k' ? { t: 'verhaal', tekst: 'Open het kistje', f: () => pakBlad(k.slice(1)) } : { t: 'verhaal', tekst: 'Bekijk het spoor', f: () => bekijkSpoor(st.i) };
  return m ? { t: 'verhaal', tekst: `Praat met ${MENSEN[m].naam}`, f: () => spreek(m) } : null;
};
function pakBlad(id) { const s = v(); if (s.bl[id]) return; s.bl[id] = 1; haalDing('k' + id); G.geluid.tik.goed(); G.S.punten += 20; L.verdien(20, 'bladzijde van Kees'); G.bewaar(); G.meld('verhaal'); G.meld('blad', id); }
function bekijkSpoor(i) { voer('', async z => { if (!i) { await z.vertel('Een veer, bijna zo lang als je hand. Spierwit, met een paar donkere strepen. Geen meeuw heeft zo’n veer.'); await z.kies(['(de veer voorzichtig terugleggen)', '(de veer in het boekje steken)']); } else { await z.vertel('Een braakbal, zo groot als je duim. Er steken botjes uit van een woelrat. Daarnaast witte spatten, en ze zijn nog nat.'); await z.vertel('Hij zat hier vanochtend nog. Vanaf nu loop je zachtjes.'); } }, null, volgende); }
export const boekGepakt = () => { if (stapNu()?.t === 'boek') volgende(); };

// ───── waar moet je heen? ─────
haak.verhaalDoel = () => { const s = v(), st = stapNu(); if (!st || s.uit || !maandGoed(st)) return null; if (st.t === 'praat') { const q = mensPlek(st.wie, st.bij ?? MENSEN[st.wie].thuis), d = af(q.x, q.z, P.x, P.z); return { x: q.x, z: q.z, naam: MENSEN[st.wie].naam, soort: 'verhaal', stil: d < 14 }; } if (st.t === 'ga') { const op = P.voertuig?.type === 'boot', b = op ? null : L.voertuigen.find(q => q.type === 'boot' && af(q.x, q.z, GEUL - 4.5, -1046) < 160); return b ? { x: b.x, z: b.z, naam: 'De boot', soort: 'verhaal' } : op ? { x: GEUL - 4.5, z: -1618, naam: 'Steiger van Vlierplaat', soort: 'verhaal' } : { x: GEUL - 13, z: -1046, naam: 'De steiger', soort: 'verhaal' }; } const pl = st.t === 'blad' && st.plek || st.t === 'tel' && st.bij; if (pl) { const p = plekVan(pl); return af(p.x, p.z, P.x, P.z) > 60 ? { x: p.x, z: p.z, naam: p.naam, soort: 'verhaal', stil: 1 } : null; } const w = naarPlek(st); return w && af(w.x, w.z, P.x, P.z) > 170 ? { x: w.x, z: w.z, naam: w.naam, soort: 'verhaal', stil: 1 } : null; };
// stappen zonder vaste plek ("vind acht soorten") krijgen ook een richting: de dichtstbijzijnde open plek waar het kan
const HEEN = { kust: ['strand', 'haven', 'wad'], weide: ['polder'], wfoto: ['polder'], trek: ['wad', 'strand', 'duin'], uil: ['dorp', 'bos'] }; let heenT = -9, heen = null, heenK = '';
function naarPlek(st) { if (st.t === 'praat' || st.t === 'ga' || st.t === 'spoor' || st.t === 'boek' || st.t === 'vanzelf' || v().h === 5) return null; const k = st.id + G.aantal() + bladen(); if (k === heenK && T - heenT < 8) return heen; heenK = k; heenT = T; const s = v(), ids = HEEN[st.id] ?? PLEKKEN.map(p => p.id), nieuw = p => HEEN[st.id] || (st.t === 'blad' ? !s.bl[p.id] : SPECIES.reduce((n, q) => n + (q.z < 4 && !G.gezien(q.id) && inMaand(q, G.maand()) && q.plekken.some(z => p.zones.includes(z[0])) ? 1 : 0), 0) > 4), L_ = PLEKKEN.filter(p => ids.includes(p.id) && open(p.id) && nieuw(p)); return heen = L_.sort((a, b) => af(a.x, a.z, P.x, P.z) - af(b.x, b.z, P.x, P.z))[0] ?? null; }
// voor de kaart: waar gaat het verhaal verder, ook als je er al vlakbij bent
export const doelNu = () => { const st = stapNu(); if (!st || klaar() || v().uit || !maandGoed(st)) return null; const q = haak.verhaalDoel(); if (q) return q; if (st.t === 'boek') return { x: 150.6, z: -264, naam: 'Kijkhut' }; const p = st.t === 'blad' && st.plek || st.t === 'tel' && st.bij ? plekVan(st.plek ?? st.bij) : naarPlek(st); return p ? { x: p.x, z: p.z, naam: p.naam } : null; };
export const titel = st => st.kort ?? (st.t === 'praat' ? `Praat met ${MENSEN[st.wie].naam}` : st.t === 'soorten' ? `Breng ${st.n} soorten op naam` : st.t === 'tel' ? `Bekijk ${st.n} ${st.wat}` : st.t === 'blad' ? `Vind ${st.n} bladzijden` : st.t === 'spoor' ? st.i ? 'Zoek het tweede spoor' : 'Zoek een spoor van de uil' : st.t === 'vanzelf' ? 'Wacht af' : kort(st));
export const stappen = () => STAPPEN[v().h] ?? [];
export const reisDoel = () => { const st = stapNu(); if (!st) return null; const id = st.t === 'praat' ? st.bij ?? MENSEN[st.wie].thuis : st.t === 'blad' && st.plek ? st.plek : st.t === 'tel' && st.bij ? st.bij : st.t === 'ga' ? 'wad' : ['spoor', 'foto'].includes(st.t) && v().h === 5 ? 'eiland' : naarPlek(st)?.id ?? null; return id && open(id) ? plekVan(id) : null; };

// ───── lus ─────
export function begin() { maakHekken(); const s = v(); s.g ??= 1; for (const g of GEBIEDEN) if (g?.n && G.aantal() >= g.n) s.g = Math.max(s.g, g.n); G.W.los ??= []; hekStap(0); mensStap(); dingStap(); }
haak.verhaal = dt => { T += dt; praat.stap(dt); hekStap(dt); mensLoop(dt); dingLoop(); if ((wT -= dt) < 0) { wT = .6; mensStap(); dingStap(); vogelStap(); polderStap(); } klaarStap(dt); };
haak.verhaalBegin = begin;
