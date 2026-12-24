// Filmpjes: de opening met de brief van Kees, en korte scènes tussen de hoofdstukken. Overslaan mag altijd.
import * as G from './game.js';
import * as muziek from './muziek.js';
import * as stem from './stem.js';
import { grond, vloer, PLEKKEN } from './world.js';
import * as V from './verhaal.js';
import { kleding } from './zelf.js';
import { Mens } from './mens.js';
import { SFEER } from './nabewerk.js';
import { EVERT } from './kees.js';
import { FILM } from './keestekst.js';
const { P, S, spel, haak, THREE } = G, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, plek = id => PLEKKEN.find(p => p.id === id), rustig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const BRIEF = 'Beste vogelaar,\n\nVeertig jaar heb ik hier geteld. Nu ben jij aan de beurt.\n\nDe sleutel van de hut zit bij deze brief. Ga zitten. Kijk. De rest komt vanzelf.\n\nKees Verhoef';
let nu = null; export const bezig = () => !!nu; const hoog = (x, z, y) => Math.max(grond(x, z), 0) + y;
// elke scène: [duur, uur, weer, beeld(u) → { van:[x,y,z], naar:[x,y,z] }, tekst]
function scenes() {
  const po = plek('polder'), du = plek('strand'), bo = plek('bos'), vlieg = (x0, z0, x1, z1, y0, y1, neer = 26, laag = .16) => u => { const x = mix(x0, x1, u), z = mix(z0, z1, u), d = Math.hypot(x1 - x0, z1 - z0) || 1, vx = (x1 - x0) / d, vz = (z1 - z0) / d, y = Math.max(hoog(x, z, mix(y0, y1, u)), hoog(x + vx * 14, z + vz * 14, 3)); return { van: [x, y, z], naar: [x + vx * neer, y - neer * laag, z + vz * neer] }; };
  return [
    [10.5, 6.7, { mist: .5, wind: .1 }, vlieg(152, -196, 151, -204, 5, 4.6, 26, .06), ''],
    [5, 17.2, { bew: .25, wind: .2 }, vlieg(po.x + 70, po.z + 60, po.x - 5, po.z - 10, 9, 6), 'Voorbij de polder, waar de grutto’s roepen.'],
    [5, 19.3, { bew: .3, wind: .35 }, vlieg(du.x + 75, du.z + 45, du.x - 45, du.z - 5, 12, 7, 30, .14), 'Langs de zee, die elke dag iets anders brengt.'],
    [4.5, 9.3, { bew: .1, wind: .15 }, vlieg(bo.x + 34, bo.z + 8, bo.x - 6, bo.z - 4, 2.3, 2.6, 20, 0), 'Door het bos, waar je eerst luistert en dan pas kijkt.'],
    [9, 7.1, { mist: .72, wind: .05 }, u => { const e = ss(0, 1, u), z = mix(-216, -243, e); return { van: [150, Math.max(vloer(150, z), .6) + mix(2.6, 1.72, e), z], naar: [150, mix(2.6, 2.75, e), -262] }; }, 'En dan de hut. Hij staat er nog.'],
  ];
}
// ───── scènes tussen de hoofdstukken ─────
// een opname: { d: duur, uur, maand, weer, van: [begin, eind], naar: [begin, eind], tekst, oud, opzet() → { stap(dt, t), weg() } }. Hoogtes zijn boven de grond.
const punt = ([x, y, z]) => [x, Math.max(vloer(x, z), .1) + y, z], dagVan = m => ((m - 3 + 12) % 12) * 2 + 1;
const UIT = { riet: { nr: 6 }, harm: { nr: 0, jas: '#4c5a40', pet: '#3a5a34' }, samira: { nr: 7, jas: '#2f4a3a', kijker: 1 }, bram: { nr: 2, jas: '#c8501e', kijker: 1 }, kees: { nr: 1, jas: '#5a5a3c', pet: '#4c4a3a' }, jong: { vast: 'kees', nr: 1, haar: 1, jas: '#5a5a3c', pet: '#4c4a3a', sjaal: '#7a2f2a' } };
// een acteur: staat er al iemand uit het verhaal, dan blijft die zolang even weg
function speler(id, x, z, kijk, o = {}) {
  const echt = V.personen.get(id); if (echt) echt.m.visible = echt.s.visible = false; const m = new Mens(id === 'ik' ? kleding() : id === 'evert' ? EVERT : { vast: id, tas: 0, schouder: 0, ...UIT[id] }); let h = kijk, v = 0, T = 0; m.position.set(x, vloer(x, z), z); m.rotation.y = h + Math.PI; G.scene.add(m);
  return { m, stap(dt) { T += dt; const [nv, nh] = o.loop?.(T) ?? [0, h]; v = nv; h = nh; m.kijkt = !!o.kijkt?.(T); x += Math.sin(h) * v * dt; z += Math.cos(h) * v * dt; const e = h + Math.PI - m.rotation.y; m.rotation.y += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, dt * 4); m.position.set(x, vloer(x, z), z); m.loop(dt, v); }, weg() { m.removeFromParent(); if (echt) echt.m.visible = true; } };
}
const samen = (...L) => ({ stap(dt) { for (const a of L) a.stap?.(dt); }, weg() { for (const a of L) a.weg(); } });
const gloed = (x, y, z, g) => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#ffe2a0'); r.addColorStop(.3, '#ffb85a90'); r.addColorStop(1, '#ff9a3000'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.position.set(x, y, z); G.scene.add(s); let T = 0; return { stap(dt) { T += dt; const k = g * (1 + .12 * Math.sin(T * 5) * Math.sin(T * 2.3)); s.position.x = x + Math.sin(T * .9) * .7; s.scale.set(k, k, 1); }, weg() { s.removeFromParent(); s.material.map.dispose(); s.material.dispose(); } }; };
function vogel(id, x, y, z, soort, kop) { const v = G.plaats(G.BY_ID[id], { pos: new THREE.Vector3(x, y, z), soort, gebied: 'duin' }, 1, 1); if (v) { v.vast = 2; v.mak = 0; if (kop !== undefined) { v.kop = kop; v.duw(); } } return { v, stap() { if (v && kop !== undefined && v.st === 'zit') { v.kop = kop; v.duw(); } }, weg() { if (v) { v.vast = 0; v.klaar = true; } } }; }
const SCENE = {
  2: () => { const s = plek('strand'), [x, z] = G.W.vrijePlek(s.x + 34, s.z + 12), hz = Math.atan2(s.x - 60 - x, s.z - z), sx = Math.sin(hz), sz = Math.cos(hz); return [
    { d: 5.5, uur: 7.2, weer: { bew: .2, mist: .25, wind: .1 }, van: [[152.6, 1.5, -211], [151.8, 1.6, -214.5]], naar: [[150.6, 1.5, -219], [150.2, 1.5, -224]], opzet: () => speler('riet', 150.4, -219, Math.PI) },
    { d: 7, uur: 18.6, weer: { bew: .35, wind: .4 }, van: [[x - sx * 5.5 + sz * 2, 2, z - sz * 5.5 - sx * 2], [x - sx * 3.6 + sz * 1.6, 1.8, z - sz * 3.6 - sx * 1.6]], naar: [[x + sx * 6, 1.6, z + sz * 6], [x + sx * 5, 1.6, z + sz * 5]], opzet: () => speler('evert', x, z, hz, { kijkt: t => t < 4.4, loop: t => t > 5 ? [1.2, hz + 1.7] : [0, hz] }) }]; },
  3: () => { const a = V.mensPlek('samira', 'duin'), b = V.mensPlek('harm', 'polder'); return [
    { d: 6, uur: 19.4, maand: 5, weer: { bew: .2, wind: .3 }, van: [[a.x + 5, 1.5, a.z + 2], [a.x + 3.6, 1.6, a.z + 3.6]], naar: [[a.x, 1.45, a.z], [a.x - .3, 1.5, a.z]], opzet: () => samen(speler('samira', a.x, a.z, .3, { kijkt: t => t > 1.4 && t < 4.2 }), speler('ik', a.x - 1, a.z + .3, .45, { kijkt: t => t > 2.1 })) },
    { d: 7, uur: 6.3, maand: 6, weer: { bew: .3, mist: .3, wind: .15 }, van: [[b.x - 2.6, 1.1, b.z + 5.6], [b.x - 4.2, 1.9, b.z + 4.4]], naar: [[b.x, 1.3, b.z], [b.x + .6, 1.4, b.z - 2]], opzet: () => speler('harm', b.x, b.z, Math.PI, { loop: t => t > 3 ? [.9, Math.PI - .4] : [0, Math.PI] }) }]; },
  4: () => { const p = plek('polder'), b = V.mensPlek('bram', 'heide'); return [
    { d: 6.5, uur: 18.7, maand: 9, weer: { bew: .4, wind: .3 }, van: [[p.x, 2, p.z + 8], [p.x + 2, 2.2, p.z + 6]], naar: [[p.x - 24, 13, p.z - 26], [p.x + 26, 15, p.z - 30]], opzet: () => { const L = []; for (let i = 0; i < 11; i++) { const k = (i % 2 ? 1 : -1) * Math.ceil(i / 2), q = vogel('grauwe-gans', p.x - 46 - Math.abs(k) * 2.6, 24 + (i % 3) * .5, p.z - 30 + k * 2.2, 'lucht'); if (q.v) { q.v.vlucht(new THREE.Vector3(p.x + 300, 26, p.z - 30), 'lucht'); q.v.trek = new THREE.Vector3(1, 0, 0); q.v.kop = 0; q.v.vel.set(13, 0, 0); L.push(q); } } return samen(...L); } },
    { d: 6.5, uur: 8.2, maand: 9, weer: { bew: .5, mist: .2, wind: .3 }, van: [[b.x + 4.4, 1.2, b.z + 2.2], [b.x + 2.8, 1.5, b.z + 2.4]], naar: [[b.x, 1.6, b.z], [b.x, 1.65, b.z]], opzet: () => samen(speler('bram', b.x, b.z, .9, { kijkt: t => t < 3.6 }), speler('ik', b.x - .5, b.z + 1, 1, { kijkt: t => t > 1.2 && t < 5 })) }]; },
  5: () => { const u = V.uilPlek(), h = Math.atan2(-240 - u.x, -1690 - u.z), sx = Math.sin(h), sz = Math.cos(h), kop = Math.atan2(-sz, sx), sn = { bew: .8, sneeuw: .35, wit: 1, wind: .3 }, x0 = u.x + sx * 24, z0 = u.z + sz * 24, uil = () => { V.zetPaal(u, true); return vogel('sneeuwuil', u.x, grond(u.x, u.z) + 1.42, u.z, 'paal', kop); }; return [
    { d: 6, uur: 13, maand: 1, oud: 1, weer: sn, van: [[x0 + sx * 6 + sz * 2.4, 1.7, z0 + sz * 6 - sx * 2.4], [x0 + sx * 3 + sz * 1.6, 1.9, z0 + sz * 3 - sx * 1.6]], naar: [[u.x, 2, u.z], [u.x, 2.2, u.z]], opzet: () => samen(uil(), speler('jong', x0 + sx * 3, z0 + sz * 3, h + Math.PI, { loop: t => t < 4.4 ? [.75, h + Math.PI] : [0, h + Math.PI] })) },
    { d: 6, uur: 13.1, maand: 1, oud: 1, weer: sn, van: [[u.x + sx * 5 + sz * 1.4, 2, u.z + sz * 5 - sx * 1.4], [u.x + sx * 3.2 + sz * .5, 1.85, u.z + sz * 3.2 - sx * .5]], naar: [[u.x, 1.75, u.z], [u.x, 1.75, u.z]], opzet: uil },
    { d: 6.5, uur: 13.2, maand: 1, oud: 1, weer: sn, van: [[u.x - sx * 3 + sz * 2, 2.6, u.z - sz * 3 - sx * 2], [u.x - sx * 7 + sz * 4, 5, u.z - sz * 7 - sx * 4]], naar: [[u.x + sx * 14, 1, u.z + sz * 14], [u.x + sx * 14, 1, u.z + sz * 14]], opzet: () => samen(uil(), speler('jong', u.x + sx * 13, u.z + sz * 13, h + Math.PI)) }]; },
  6: () => [
    { d: 6, uur: 6.6, maand: 5, weer: { mist: .35, wind: .05 }, van: [[152.4, 1.7, -211], [151.6, 1.6, -214]], naar: [[150, 1.45, -221], [150, 1.45, -222]], opzet: () => samen(speler('kees', 149.6, -221, Math.PI), speler('riet', 150.6, -221.2, Math.PI), speler('ik', 151.5, -220.8, Math.PI)) },
    { d: 7, uur: 7, maand: 5, weer: { bew: .15, wind: .1 }, van: [[151, 2.4, -209], [153, 11, -186]], naar: [[150, 1.4, -226], [150, 2, -262]], opzet: () => samen(speler('kees', 149.6, -221, Math.PI), speler('riet', 150.6, -221.2, Math.PI), speler('ik', 151.5, -220.8, Math.PI)) }],
  licht: () => { const y = vloer(150, -262) + 1.7; return [
    { d: 4.5, uur: 22.2, maand: 6, weer: { mist: .3, wind: .1 }, van: [[156, 1.5, -238], [154, 1.6, -241]], naar: [[150, 2, -258], [150, 2, -259]], opzet: () => gloed(150, y, -261, 3), tekst: 'Er brandt licht in de hut.' },
    { d: 5.5, uur: 22.3, maand: 6, weer: { mist: .3, wind: .1 }, van: [[152.6, 1.5, -229], [152, 1.5, -227]], naar: [[150, 1.5, -240], [149.8, 1.5, -233]], opzet: () => samen(gloed(150, y, -261, 1.6), speler('evert', 150, -246, 0, { loop: t => t < 1.4 ? [0, Math.PI] : [2.5, 0] })), tekst: 'Een man met een grijze jas. Hij schrikt, en hij loopt door.' }]; },
};
export const gezien = () => [2, 3, 4, 5, 6].filter(h => V.v().h >= h);
export function scene(id, klaar) { const T = FILM[id] ?? [], H = V.HOOFDSTUK[id]; speel(SCENE[id]().map((o, i) => [o.d, o.uur, o.weer, u => { const e = ss(0, 1, u); return { van: punt(o.van[0].map((a, k) => mix(a, o.van[1][k], e))), naar: punt(o.naar[0].map((a, k) => mix(a, o.naar[1][k], e))) }; }, o.tekst ?? T[i] ?? '', o]), klaar, { naam: H && [H.naam, id > 5 ? 'Het boekje van Kees' : `Hoofdstuk ${id}, ${H.wanneer.toLowerCase()}`] }); }

// ───── de speler ─────
const el = () => document.getElementById('film');
export const start = klaar => { speel(scenes(), klaar, { brief: 1, naam: ['Het boekje van Kees', 'Soortenjager'] }); };
function speel(L, klaar, o) {
  if (nu) return; const was = { x: P.x, z: P.z, kijk: P.yaw, uur: S.uur, dag: S.dag, dwing: G.weer.dwing, fiets: P.fiets }; haak.uitstap?.(); if (G.uit.g !== 'oog') G.pak('oog'); spel.film = true; spel.pauze = false; nu = { L, i: -1, t: 0, was, klaar, T: 0, dicht: 0, o, weg: [] }; document.body.classList.add('infilm');
  const e = el(); e.hidden = false; e.className = ''; e.innerHTML = `<div class="f-balk b"></div><div class="f-balk o"></div><div class="f-zwart"></div>${o.brief ? `<div class="f-brief"><p>${BRIEF.split('').map(c => c === '\n' ? '<br>' : `<span>${c}</span>`).join('')}</p></div>` : ''}<p class="f-onder" aria-live="polite"></p>${o.naam ? `<div class="f-naam"><b>${o.naam[0]}</b><span>${o.naam[1]}</span></div>` : ''}<button class="over">Sla over</button>`; e.querySelector('.over').onclick = eind; volgende(); if (o.brief) { setTimeout(() => nu && muziek.speel('film', true), 350); setTimeout(() => nu && stem.zeg(BRIEF.replace(/\n+/g, ' '), 'Kees', 1), 900); }
}
// uitroeptekens en de lichtstraal van de route horen niet in een film
const verberg = n => { for (const o of G.scene.children) if ((o.isSprite || o.name === 'straal') && o.visible) { o.visible = false; n.weg.push(o); } };
const ruimOp = n => { n.spelers?.weg(); n.spelers = null; };
function volgende() { const n = nu; n.i++; n.t = 0; ruimOp(n); if (n.i >= n.L.length) { eind(); return; } const [, uur, weer, , tekst, o] = n.L[n.i], e = el(); G.weer.dwing = weer; S.dag = o?.maand ? dagVan(o.maand) : n.was.dag; S.uur = uur; const { van } = n.L[n.i][3](0); P.x = van[0]; P.z = van[2]; P.gy = undefined; G.verstrijk(0); G.filmPlek(); verberg(n); n.spelers = o?.opzet?.() ?? null; n.spelers?.stap?.(.01); document.body.classList.toggle('filmoud', !!o?.oud); if (o?.oud) SFEER.set(1, 1); else G.zetSfeer(); e.classList.toggle('metbrief', !!n.o.brief && n.i === 0); const t = e.querySelector('.f-onder'); t.textContent = tekst; if (tekst) { stem.zeg(tekst, n.o.naam ? 'Kees' : 'Verteller', 1); } e.classList.toggle('titel', false); }
function eind() { const n = nu; if (!n) return; ruimOp(n); for (const o of n.weg) o.visible = true; nu = null; stem.zwijg(); if (n.o.brief) muziek.stop(3); const e = el(); e.classList.add('weg'); G.weer.dwing = n.was.dwing ?? null; S.dag = n.was.dag; S.uur = n.was.uur; document.body.classList.remove('filmoud'); G.zetSfeer(); G.verstrijk(0); spel.film = false; document.body.classList.remove('infilm'); G.reis({ x: n.was.x, z: n.was.z, kijk: n.was.kijk }, 0); P.fiets = n.was.fiets; S.film = 1; G.bewaar(); setTimeout(() => { if (nu) return; e.hidden = true; e.className = ''; e.innerHTML = ''; }, 900); n.klaar?.(); }
haak.film = dt => { const n = nu; if (!n) return; n.t += dt; n.T += dt; n.spelers?.stap?.(dt); const [d] = n.L[n.i], e = el(), z = e.querySelector('.f-zwart'); z.style.opacity = Math.max(1 - ss(0, .7, n.t), n.i < n.L.length - 1 ? ss(d - .5, d, n.t) : 0); if (n.o.brief && n.i === 0) { const L = e.querySelectorAll('.f-brief span'), k = rustig ? 1e4 : n.t * 23; for (let i = n.letters ?? 0; i < L.length && i < k; i++) { L[i].className = 'v'; n.letters = i + 1; } } if (n.o.naam && n.i === n.L.length - 1 && n.t > d - 4) e.classList.add('titel'); if (n.t >= d) volgende(); };
const kijk = new THREE.Vector3(); haak.filmCam = cam => { const n = nu; if (!n) return; const [d, , , f] = n.L[n.i], { van, naar } = f(rustig ? .5 : Math.min(1, n.t / d)); P.x = van[0]; P.z = van[2]; P.y = van[1]; cam.position.set(...van); cam.up.set(0, 1, 0); cam.lookAt(kijk.set(...naar)); cam.fov = cam.aspect < 1 ? 66 : 48; cam.near = .12; P.yaw = cam.rotation.y; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
