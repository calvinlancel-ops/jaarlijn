// Wat er te doen is in de drie nieuwste zijverhalen (zijtekst3.js): luisteren in het veen, een molen laten draaien, een uilenkast ophangen en een dag op pad met Rutger.
// Werkt zoals zijwereld.js: elke soort stap weet zelf waar de pijl heen wijst en wanneer hij klaar is. Ook hier telt niets mee in de vooraf uitgerekende wereld.
import * as G from './game.js';
import * as mo from './modellen.js';
import * as geluid from './audio.js';
import * as belletje from './belletje.js';
import * as T from './rutgertekst.js';
import { kit } from './zijwereld.js';
import { paar } from './handen.js';
import { ROEP, TUUR } from './zijtekst3.js';
import { hier } from './natekst.js';
import { molen, zakGeo, jute, houtStof } from './oorden.js';
import { MOLEN } from './oord.js';
import { weekdag } from './sportpark.js';
import { HOEVEN, NET, vindPlek, grond, vloer, loopHoogte, nat, wegAf } from './world.js';
import { zeepeil } from './getij.js';
const { THREE, P, spel, scene, BY_ID } = G, { SOORT, PLEK, neer, hard, rond, vlek, bouw, mk, kijktNaar } = kit, W = new Proxy({}, { get: (_, k) => kit.W[k] });
const af = (a, b, c = P.x, d = P.z) => Math.hypot(a - c, b - d), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), hoek = a => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + Math.random() * (b - a), plek = vindPlek, V = (x, y, z) => new THREE.Vector3(x, y, z), naar = (x, z, a = P.x, b = P.z) => Math.atan2(-(x - a), -(z - b));
/* waar de motorkap scharniert, hoe lang en breed hij is */ const MOTORKAP = { hatch: { z: -1.05, y: .985, l: .84, b: 1.48, k: .14 }, station: { z: -1.17, y: .985, l: .98, b: 1.52, k: .14 } };
const D90 = Math.PI / 2, RIET = { naam: 'Riet', nr: 6 }, RUTGER = { naam: 'Rutger', nr: T.NR };
/* even rust: dan mag er iemand bellen */ const rustNu = () => !P.voertuig && !spel.praat && !spel.pauze && !spel.film && !spel.titel && !spel.samen && !W.v().uit && !belletje.bezig() && !belletje.wacht();
/* iemand die naast je staat en iets zegt, zonder dat je stil hoeft te staan */ const zegt = (wie, tekst) => belletje.roep({ ...wie, echt: 1 }, tekst);

// ───── het geluid uit het veen ─────
/* de pol waar hij zit: net op het droge, aan de rand van de plas */ const POL = () => mk('veenpol', () => { const z = -503; let x = 1984; while (nat(x, z) && x < 2030) x += .4; return { x: x + 1.1, z }; });
const POSTEN = () => mk('veenposten', () => { const p = POL(); return [[30, -27], [20, 35]].map(([a, b]) => { const q = W.plekBij(p.x + a, p.z + b, 0, 0); return { x: q.x, z: q.z }; }); }), LUISTER = () => mk('veenluister', () => { const p = POL(); return W.plekBij(p.x + 27, p.z - 6, 0, 0); });
const veenrand = id => mk('veenrand' + id, () => { const p = plek('veen'), a = id === 'samira' ? 5.4 : 2.6, q = W.plekBij(p.x, p.z, a, (p.kijk ?? 0) + (id === 'samira' ? 1.5 : .2)), b = POL(); return { ...q, kijk: naar(b.x, b.z, q.x, q.z) + (id === 'samira' ? .5 : 0) }; }); PLEK['@veenrand'] = veenrand;
/* een droog geratel, twee tellen, en dan stil. Loop je, dan zwijgt hij */ function ratel(n, dt, p) {
  const d = af(p.x, p.z); if (d > 190) return; if (P.snel > 1.2 && d < 75) { n.tk = Math.max(n.tk ?? 0, 2.2); return; } if ((n.tk = (n.tk ?? 2.5) - dt) > 0) return; n.tk = rnd(4.2, 6.5); n.gh = (n.gh ?? 0) + 1; n.rt = 0;
  const h = grond(p.x, p.z); G.klinkt({ sp: BY_ID['kleinst-waterhoen'], pos: V(p.x, h + .3, p.z), afst: d, st: 'zit', m: { parent: 1 }, plek: { gebied: 'veen', soort: 'oever' }, nachts: 1, vreemd: 1 }, 'z');
}
const kant = p => { const e = hoek(naar(p.x, p.z) - P.yaw); return Math.abs(e) < .17 ? '' : Math.abs(e) > 2.3 ? 'achter je' : e > 0 ? 'links van je' : 'rechts van je'; };
const mic = document.getElementById('opname'); SOORT.opname = {
  stap(n, dt) {
    if (!W.tijdGoed(n.st) || n.af) return; const p = POL(); ratel(n, dt, p); if (n.op == null) return;
    if (P.snel > .7 || P.voertuig) { n.op = null; mic.hidden = true; G.meld('toast', '<b>Je hoort je eigen voetstappen</b>Sta stil, en neem het nog een keer op.', '', 4500); return; }
    n.op += dt; n.rt = (n.rt ?? 9) + dt; if (n.op > 2 && n.gh === n.g0) n.tk = Math.min(n.tk, .1); mic.children[1].textContent = Math.max(0, Math.ceil(10 - n.op)); mic.querySelector('em').style.width = (n.rt < 2 ? 55 + Math.random() * 35 : 4 + Math.random() * 5) + '%'; if (n.op > 10) { mic.hidden = true; n.af = 1; rond(n.st.scene); }
  },
  doel: n => { const p = LUISTER(), d = af(p.x, p.z); return { x: p.x, z: p.z, naam: 'Het natte stuk van het veen', stil: d < 20 }; },
  actie(n) { if (n.af || n.op != null || !W.tijdGoed(n.st) || !n.gh || af(POL().x, POL().z) > 62) return null; return { tekst: 'Neem het geluid op', f() { n.op = 0; n.g0 = n.gh; n.tk = Math.min(n.tk, 1.4); mic.innerHTML = '<i></i><b>10</b><span class="peil"><em></em></span><small>Sta stil tot hij klaar is</small>'; mic.hidden = false; } }; },
  kort: n => !n || !W.tijdGoed(n.st) ? null : n.op != null ? 'Sta stil tot de opname klaar is' : af(POL().x, POL().z) < 62 ? n.gh ? 'Neem het geluid op' : 'Sta stil en luister' : null,
  ruim() { mic.hidden = true; },
};
SOORT.veenbel = { stap(n, dt) { n.r = rustNu() ? (n.r ?? 0) + dt : 0; if (n.r > 5 && !n.b) { n.b = 1; belletje.bel(RIET, ROEP.rietveen, a => { if (a) W.volgende(); else { n.b = 0; n.r = 0; } }); } }, kort: () => belletje.bezig() ? 'Luister naar Riet' : null };
/* een luisterplek is een geschilde tak met een lapje eraan. De stok leg je plat op de grond, met de punt naar het geluid */
const post = () => { const g = bouw([mo.buis([0, -.1, 0], [.03, 1.35, .02], .016, '#d9cba4'), [mo.doos, '#f2efe4', [.1, 1.22, .02], [0, .1, -.12], [.19, .13, .008]]]); g.add(vlek(.4, .4, .35)); return g; }, stok = () => { const D = [mo.buis([0, .05, .9], [.02, .055, 0], .017, '#e6d7ac'), mo.buis([.02, .055, 0], [0, .05, -1.1], .015, '#eadcb4')]; for (const k of [-1, 1]) D.push(mo.buis([0, .05, -1.1], [k * .17, .05, -.86], .012, '#f2e7c6')); const g = bouw(D); g.add(vlek(.5, 2.3, .28)); return g; };
const stokken = (n, L) => { n.sg ??= []; L?.forEach((h, i) => { if (n.sg[i] || h == null) return; const q = POSTEN()[i]; n.sg[i] = neer(n, stok(), q.x, q.z, h); }); };
SOORT.kruis = {
  stap(n, dt) { if (af(POL().x, POL().z) > 240) return; const s = W.v().zij; s.st ??= [null, null]; n.pg ??= POSTEN().map(q => neer(n, post(), q.x + .5, q.z + .3)); stokken(n, s.st); if (W.tijdGoed(n.st) && !n.af) ratel(n, dt, POL()); },
  nog: () => { const L = W.v().zij.st ?? [null, null]; return POSTEN().map((q, i) => ({ ...q, i })).filter(q => L[q.i] == null).sort((a, b) => af(a.x, a.z) - af(b.x, b.z)); },
  doel() { const q = SOORT.kruis.nog()[0]; return q ? { x: q.x, z: q.z, naam: 'Een luisterplek', stil: af(q.x, q.z) < 4 } : null; },
  actie(n) { const q = W.tijdGoed(n.st) && !n.af && SOORT.kruis.nog()[0]; if (!q || af(q.x, q.z) > 3.6 || !n.gh) return null; return { tekst: 'Leg de stok neer, zoals je nu kijkt', f() { const k = kant(POL()); if (k) { G.meld('toast', `<b>Daar komt het niet vandaan</b>Het geluid komt van ${k}. Draai ernaartoe, en leg dan de stok neer.`, '', 5000); n.tk = Math.min(n.tk ?? 1, .8); return; } const s = W.v().zij; s.st[q.i] = Math.round(P.yaw * 1000) / 1000; stokken(n, s.st); G.geluid.tik.goed(); G.bewaar(); if (s.st.every(h => h != null)) { n.af = 1; rond(n.st.scene); } else G.meld('verhaal'); } }; },
  kort(n) { if (!n || !W.tijdGoed(n.st)) return null; const L = SOORT.kruis.nog(), q = L[0]; if (!q) return null; return af(q.x, q.z) > 3.6 ? L.length > 1 ? 'Ga naar een luisterplek' : 'Ga naar de andere luisterplek' : !n.gh ? 'Sta stil en luister' : 'Draai naar het geluid en leg de stok neer'; },
};
/* een pol zegge: lange smalle bladen die naar alle kanten overhangen */ const zegge = (n_ = 120, h = .62) => mk('zegge' + n_, () => { const p = [], c = [], k = new THREE.Color(), r = i => Math.abs(Math.sin(i * 91.7 + 3) * 43758) % 1; for (let i = 0; i < n_; i++) { const a = r(i) * 6.28, l = h * (.6 + r(i + 400) * .55), u = .25 + r(i + 900) * .75, b = .008 + r(i + 50) * .005, x0 = Math.cos(a) * r(i + 77) * .13, z0 = Math.sin(a) * r(i + 77) * .13, P_ = t => [x0 + Math.cos(a) * u * l * t * t * .8, l * (t * 1.25 - t * t * (.25 + u * .45)), z0 + Math.sin(a) * u * l * t * t * .8], sx = -Math.sin(a) * b, sz = Math.cos(a) * b; k.set(['#6f8038', '#88934a', '#5d7034', '#a39a5c'][i % 4]); for (let j = 0; j < 4; j++) { const A = P_(j / 4), B = P_((j + 1) / 4), w = 1 - j / 4, w2 = 1 - (j + 1) / 4, q = (Q, s, m) => { p.push(Q[0] + sx * s * m, Q[1], Q[2] + sz * s * m); const d = .45 + .75 * Q[1] / h; c.push(k.r * d, k.g * d, k.b * d); }; q(A, -1, w); q(A, 1, w); q(B, 1, w2); q(A, -1, w); q(B, 1, w2); q(B, -1, w2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, N.getX(i) * .4, .9, N.getZ(i) * .4); return g; });
const pol = () => { const m = new THREE.Mesh(zegge(), mk('zeggestof', () => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))); m.castShadow = true; m.add(vlek(1.1, 1.1, .5)); return m; };
SOORT.zien = {
  stap(n, dt) {
    const p = POL(), d = af(p.x, p.z); if (d > 200) return; stokken(n, W.v().zij.st); n.pg ??= [[0, 0], [.9, .7], [-.5, 1.3], [1.5, -.5]].map(([a, b], i) => { const g = neer(n, pol(), p.x + a, p.z + b, i * 1.9); g.scale.setScalar([1.15, .9, 1, .8][i]); return g; });
    if (n.af || !W.tijdGoed(n.st)) return; /* je komt van de kant waar je staat: hij stapt aan jouw kant de pol uit */
    if (!n.v) { ratel(n, dt, p); n.bij = d < 15 && P.snel < .5 ? (n.bij ?? 0) + dt : Math.max(0, (n.bij ?? 0) - dt * 2); if (n.bij < 7) return; const h = Math.atan2(P.z - p.z, P.x - p.x); n.h = h; const v = n.v = G.nieuweVogel(BY_ID['kleinst-waterhoen'], { pos: V(p.x - Math.cos(h) * .2, grond(p.x, p.z), p.z - Math.sin(h) * .2), soort: 'oever', gebied: 'veen' }, { vast: 1 }); v.mak = 0; v.kop = -h; v.s = 0; n.w = 0; v.regie = (dt2, d2) => loopt(n, v, dt2, d2); return; }
    const v = n.v; if (v.klaar) { n.v = null; n.bij = 0; return; } if (n.terug) return; if (n.w > 5 && (kijktNaar(v) || d < 14)) n.kijk = (n.kijk ?? 0) + dt; if (n.kijk > 5 && !spel.praat) { n.af = 1; G.erkend(v.sp, 'gezien'); rond(n.st.scene); }
  },
  doel: () => { const p = POL(); return { x: p.x, z: p.z, naam: 'Waar de lijnen kruisen', stil: af(p.x, p.z) < 15 }; },
  kort: n => !n || !W.tijdGoed(n.st) ? null : n.v && !n.terug ? 'Blijf staan. Daar komt hij' : af(POL().x, POL().z) < 15 ? 'Sta stil en wacht' : null,
  ruim(n) { if (n.v) n.v.klaar = true; },
};
/* een kleine ral: hij stapt, tilt zijn staart op, pikt, kijkt, en stapt weer */ function loopt(n, v, dt, d) {
  if (v.st !== 'zit') return false; const m = v.m, p = POL(), q = v.q ??= { t: 0, s: 0, wil: 0, rust: 0 }, c = Math.cos(n.h), s = Math.sin(n.h); q.t += dt; if (d < 3.2 && !n.terug) { n.terug = 1; G.meld('toast', '<b>Te dichtbij</b>Hij schiet terug de pol in. Doe een paar stappen terug en sta stil.', '', 5000); }
  const doel = n.terug ? [0, 0] : [[1.0, 0], [1.7, .35], [2.1, -.25], [1.6, -.75], [1.15, .15]][q.s % 5], x = p.x + c * doel[0] - s * doel[1], z = p.z + s * doel[0] + c * doel[1], dx = x - v.pos.x, dz = z - v.pos.z, l = Math.hypot(dx, dz), ga = n.terug || q.rust <= 0, w = ga ? Math.min(n.terug ? 1.7 : .34, l * 3) : 0, ox = v.pos.x, oz = v.pos.z;
  if (l > .03 && w) { v.pos.x += dx / l * Math.min(l, w * dt); v.pos.z += dz / l * Math.min(l, w * dt); v.kop += hoek(Math.atan2(-dz, dx) - v.kop) * Math.min(1, dt * 7); } else if (n.terug) { v.klaar = true; n.terug = 0; n.bij = 0; n.kijk = 0; n.w = 0; n.v = null; return true; } else if (q.rust <= 0) { q.rust = rnd(1.6, 3.4); q.s++; }
  q.rust -= dt; n.w += dt; v.pos.y = v.bodem(); v.dein = m.stap(Math.hypot(v.pos.x - ox, v.pos.z - oz), 0, 0); m.stwip = .55 + .3 * Math.max(0, Math.sin(q.t * 7)) * (w ? 1 : .4); const pikt = q.rust > .2 && Math.sin(q.t * 2.3) > .35; m.buk = pikt ? .5 : .08; m.opDoel = pikt ? -.4 : .05; m.draaiDoel = pikt || w ? 0 : Math.sin(q.t * 1.7) * .7;
  if ((q.r = (q.r ?? 4) - dt) < 0 && !w) { q.r = rnd(6, 9); G.klinkt(v, 'z'); } return true;
}

// ───── de molen ─────
const MRY = -.7, opMolen = (x, z) => { const c = Math.cos(MRY), s = Math.sin(MRY); return { x: MOLEN[0] + x * c + z * s, z: MOLEN[1] - x * s + z * c }; }, MY = () => mk('molenY', () => grond(...MOLEN)), lok = (x = P.x, z = P.z) => { const c = Math.cos(MRY), s = Math.sin(MRY), a = x - MOLEN[0], b = z - MOLEN[1]; return [a * c - b * s, a * s + b * c]; };
PLEK['@molen'] = () => mk('pmolen', () => { const a = opMolen(3.1, 8.4), q = W.plekBij(a.x, a.z, 0, 0); return { ...q, kijk: MRY + Math.PI + .3 }; });
PLEK['@molenin'] = () => mk('pmolenin', () => ({ ...opMolen(.95, 1.5), kijk: MRY + Math.PI + .5 }));
/* hoe de wieken staan: null draait, anders de hoek van het kruis. Net voor de top is vreugde, net erna rouw, en schuin is lange rust */ const STAND = { vreugd: -.24, rouw: .24, rust: Math.PI / 4 };
function wiekStand() {
  const s = W.v(), z = s.zij?.id === 'molen' ? s.zij.s : -1; if (s.zijaf?.molen) { if (s.k.wiekD === G.S.dag) return STAND[s.k.wiek] ?? 0; return weekdag() === (s.k.molen === 'hier' ? 5 : 6) && G.dag > .25 ? null : STAND.rust; } return z < 1 ? null : z === 1 ? kit.nu?.vang ? null : 0 : z === 2 ? null : STAND.rust;
}
/* de zak van vijfentwintig kilo, op de grond en in je armen */ const zak = () => { const g = new THREE.Mesh(zakGeo(3), jute()); g.castShadow = g.receiveShadow = true; g.scale.setScalar(1.08); g.add(vlek(.7, .6)); return g; };
const draag = () => mk('draagzak', () => { const g = new THREE.Group(), b = new THREE.Mesh(zakGeo(5), jute()); b.rotation.set(.3, .15, 1.45); b.position.set(.33, 0, 0); b.scale.setScalar(.88); b.frustumCulled = false; g.add(b); paar(g, { krom: 1.5, duim: .8, pols: [-.1, -.5, 1], boven: [.25, .3, 1] }, [.2, -.02, .14], [.5, -.25, .5]); g.visible = false; G.cam.add(g); return g; });
/* wat er in de molen bij komt: het touw van de vang, een meelbak, en een bergje graan in de kaar */ const binnenwerk = () => { const g = new THREE.Group(), t = bouw([mo.buis([-.8, 5.3, .55], [-.8, 1.35, .55], .014, '#d8c79a'), [mo.cil, '#8a4a2a', [-.8, 1.28, .55], , [.028, .17, .028]], [mo.bol, '#d8c79a', [-.8, 1.17, .55], , [.035, .04, .035]]]), b = bouw([[mo.doos, '#8f6c44', [1.9, .2, .72], , [.86, .03, .52]], ...[[1.9, .47, .32, .03], [1.9, .97, .32, .03]].map(([x, z, h]) => [mo.doos, '#9a764c', [x, .34, z], , [.86, h, .03]]), ...[1.48, 2.32].map(x => [mo.doos, '#9a764c', [x, .34, .72], , [.03, .32, .52]]), [mo.doos, '#7a5c3c', [1.9, .98, .36], [.75, 0, 0], [.24, .03, .5]]]), me = new THREE.Mesh(mk('meelhoop', () => { const q = new THREE.SphereGeometry(1, 20, 8, 0, 6.3, 0, D90), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)); p.setY(i, (1 - r) * (1 + .1 * Math.sin(p.getX(i) * 9) * Math.cos(p.getZ(i) * 7))); } q.computeVertexNormals(); return q; }), mk('meelstof', () => new THREE.MeshLambertMaterial({ color: '#efe6cf' }))), gr = new THREE.Mesh(mk('meelhoop'), mk('graanstof', () => new THREE.MeshLambertMaterial({ color: '#c8994e' }))), st = new THREE.Mesh(new THREE.PlaneGeometry(.07, .42), mk('meelval', () => new THREE.MeshLambertMaterial({ color: '#f4ecd8', transparent: true, opacity: .8, side: THREE.DoubleSide }))); me.position.set(1.9, .22, .72); me.scale.set(.38, .001, .22); gr.position.set(1.9, 2.24, -.9); gr.scale.set(.37, .2, .37); gr.visible = st.visible = false; st.position.set(1.9, .56, .6); if (molen.stof) b.material = molen.stof; g.add(t, b, me, gr, st); Object.assign(g.userData, { t, me, gr, st }); return g; };
/* een zware steen die rondloopt: een diepe brom, met bij elke omgang een tik */ const maal = () => geluid.klankje('molensteen', 4, () => { let a = 0, b = 0; const R = () => Math.random() * 2 - 1; return t => { a += (R() - a) * .05; b += (a - b) * .2; const f = t % .5, tik = Math.exp(-f * 42) * Math.sin(6.283 * 190 * f) * .22; return (b * 2.4 + Math.sin(6.283 * 41 * t) * .1 + Math.sin(6.283 * 82.5 * t) * .05) * (.8 + .2 * Math.cos(6.283 * t / 2)) + tik; }; }), stort = () => geluid.klankje('graan', 2.2, () => { let a = 0; return t => { const w = Math.random() * 2 - 1; a += (w - a) * .6; return (w - a) * Math.min(1, t * 9) * Math.max(0, 1 - t / 2.2) * .5 * (.7 + .3 * Math.random()); }; });
SOORT.malen = {
  stap(n, dt) {
    const d = af(...MOLEN); if (d > 120) { if (n.u) n.u.visible = false; return; } const s = W.v().zij; s.ml ??= 0; if (!n.u) { n.u = binnenwerk(); n.u.position.set(MOLEN[0], MY(), MOLEN[1]); n.u.rotation.y = MRY; scene.add(n.u); (n.los ??= []).push(n.u); const p = opMolen(-1.5, 3.1); n.z = neer(n, zak(), p.x, p.z, MRY + .4, MY() + .13); }
    const U = n.u.userData, D = draag(); n.u.visible = true; n.z.visible = !s.ml; /* in je armen, zolang je niets anders vasthoudt */ const dr = s.ml === 1 && !P.voertuig && G.uit.g === 'oog' && !spel.praat; D.visible = dr; if (dr) { const b = Math.sin((P.pas ?? 0) * Math.PI) * .014; D.position.set(b, -.47 - Math.abs(b), -.56); D.rotation.set(.25, .12, 0); }
    U.gr.visible = s.ml > 1; if (s.ml === 3) { n.vang = 1; n.m = (n.m ?? 0) + dt; const k = cl((n.m - 2.5) / 15); U.me.scale.y = .001 + .2 * k; U.gr.scale.y = .2 * (1 - k * .85) + .01; U.st.visible = n.m > 2.5 && n.m < 19; U.st.material.opacity = .55 + .25 * Math.sin(n.m * 13); U.t.position.y = -.25 * cl(n.m * 3) * cl(3 - n.m); }
    if (s.ml === 3 && n.m > 14 && !n.af && af(...MOLEN) < 7) { n.af = 1; rond(n.st.scene); }
  },
  doel(n) { const s = W.v().zij.ml ?? 0, [x, z, t] = [[-1.5, 3.1, 'De zak tarwe'], [1.7, .7, 'De steen'], [-.8, .7, 'Het touw van de vang'], [1.7, 1, 'De steen']][s], p = opMolen(x, z); return { ...p, naam: t, stil: s > 2 }; },
  actie(n) {
    if (!n.u) return null; const s = W.v().zij, [x, z] = lok(), bij = (a, b, r = 1.5) => Math.hypot(x - a, z - b) < r && P.y - MY() < 4; const stap = f => { f?.(); s.ml++; G.bewaar(); G.meld('verhaal'); };
    if (s.ml === 0 && bij(-1.5, 3.1)) return { tekst: 'Til de zak op', f: () => stap(() => G.geluid.stap('gras', .8)) }; if (s.ml === 1 && bij(1.9, .4, 1.6)) return { tekst: 'Giet het graan op de steen', f: () => stap(() => { const b = stort(); if (b) geluid.los(b, { vol: .5, pan: 0, ver: .1, wet: .2 }); }) }; if (s.ml === 2 && bij(-.8, .55, 1.35)) return { tekst: 'Trek aan het touw van de vang', f: () => stap(() => G.geluid.stap('hout', 1)) }; return null;
  },
  kort: () => [null, 'Breng de zak naar de steen', 'Trek aan het touw van de vang', 'Kijk hoe de steen draait'][W.v().zij?.ml ?? 0],
  ruim() { draag().visible = false; },
};

// ───── een kist voor de kerkuil ─────
const HOF = [-330, -500], HR = () => HOEVEN.find(q => q[0] === HOF[0] && q[1] === HOF[1])[2], opHof = (x, z) => { const r = HR(), c = Math.cos(r), s = Math.sin(r); return { x: HOF[0] + x * c + z * s, z: HOF[1] - x * s + z * c }; };
/* waar de kist hangt: tussen de staldeuren van Harm, of op de stelling van de molen. ry: waar het gat heen kijkt (+z van de kist) */ const KIST = () => W.v().k.molen === 'hier' ? mk('kistM', () => ({ ...opMolen(4.42, 0), y: MY() + 8.1, ry: MRY + D90 })) : mk('kistH', () => ({ ...opHof(0, -8.32), y: grond(...HOF) + 2.12, ry: HR() + Math.PI }));
const opHout = g => { g.traverse(o => { if (o.isMesh) o.material = houtStof(); }); return g; };
const uilenkist = (ladder) => { const h = '#b9925e', h2 = '#a07c4c', g = bouw([[mo.doos, h, [0, 0, -.2], , [.92, .5, .03]], [mo.doos, h2, [0, -.25, .03], , [.92, .03, .5]], ...[-1, 1].map(k => [mo.doos, h2, [k * .445, 0, .03], , [.03, .5, .5]]), /* voorkant rond het gat */ [mo.doos, h, [-.16, 0, .27], , [.58, .5, .03]], [mo.doos, h, [.39, 0, .27], , [.14, .5, .03]], [mo.doos, h, [.225, -.17, .27], , [.19, .16, .03]], [mo.doos, h, [.225, .2, .27], , [.19, .11, .03]], [mo.doos, '#16110c', [.225, .025, .2], , [.3, .3, .02]], [mo.doos, '#6d5334', [0, .29, .05], [.16, 0, 0], [1.02, .03, .66]], /* plankje voor de deur */ [mo.doos, h2, [.16, -.13, .42], , [.5, .025, .3]], mo.buis([.16, -.15, .5], [.16, -.27, .29], .014, '#6d5334'), ...[-.3, .3].map(x => [mo.doos, '#7d7f80', [x, .16, .288], , [.018, .018, .006]])]); return opHout(g); };
const ladder = h => { const D = []; for (const k of [-1, 1]) D.push(mo.buis([k * .2, 0, .95], [k * .17, h, .1], .024, '#b9a06c')); for (let i = 1; i < h / .29; i++) { const t = i * .29 / h; D.push(mo.buis([-.2, h * t, .95 - .85 * t], [.2, h * t, .95 - .85 * t], .015, '#a8905c')); } return opHout(bouw(D)); };
const hangKist = () => { const k = KIST(), g = new THREE.Group(); g.add(uilenkist()); g.position.set(k.x, k.y, k.z); g.rotation.y = k.ry; scene.add(g); return g; }, opY = () => W.v().k.molen === 'hier' ? P.y - MY() > 5.6 : true, kistVoet = () => { const k = KIST(); return { x: k.x + Math.sin(k.ry) * 1.15, z: k.z + Math.cos(k.ry) * 1.15 }; };
SOORT.kast = {
  stap(n) { if (W.v().k.molen === 'hier' || n.l || af(...HOF) > 160) return; const k = KIST(); n.l = neer(n, hard(ladder(2.5), [0, .6, .22]), k.x + .62 * Math.cos(k.ry), k.z - .62 * Math.sin(k.ry), k.ry, loopHoogte(kistVoet().x, kistVoet().z)); },
  doel() { const k = kistVoet(); return { ...k, naam: W.v().k.molen === 'hier' ? 'Naast het raam, op de stelling' : 'De schuur van Harm', stil: af(k.x, k.z) < 2.4 && opY() }; },
  actie(n) { const k = kistVoet(); if (n.af || af(k.x, k.z) > 2.4 || !opY()) return null; return { tekst: 'Hang de kist op', f() { n.af = 1; n.hangt = 1; for (let i = 0; i < 4; i++) setTimeout(() => G.geluid.stap('hout', 1), i * 330); setTimeout(() => rond(n.st.scene), 1900); } }; },
  kort: () => W.v().k.molen === 'hier' && !opY() && af(...MOLEN) < 14 ? 'Klim naar de stelling van de molen' : null,
};
PLEK['@uilkijk'] = () => mk('uilkijk' + W.v().k.molen, () => { const k = KIST(), r = W.v().k.molen === 'hier' ? 23 : 13, q = W.plekBij(k.x + Math.sin(k.ry + .22) * r, k.z + Math.cos(k.ry + .22) * r, 0, 0); return { ...q, kijk: naar(k.x, k.z, q.x, q.z) }; });
SOORT.uilkijk = {
  stap(n, dt) {
    const k = KIST(), t = W.mensPlek('teun', '@uilkijk'), d = af(t.x, t.z); if (!W.tijdGoed(n.st) || d > 140) return; /* een lantaarntje bij de kist, anders zie je in het donker alleen maar donker */ const l = G.W.lampen?.[1]; if (l) { l.position.set(k.x + Math.sin(k.ry) * 2.2 + Math.cos(k.ry) * 1.1, k.y + .9, k.z + Math.cos(k.ry) * 2.2 - Math.sin(k.ry) * 1.1); l.intensity = 4.5 * cl((.5 - G.dag) * 4); }
    if (n.af) return; n.bij = d < 11 ? (n.bij ?? 0) + (P.snel < 1 ? dt : 0) : n.bij ?? 0; const s = Math.sin(k.ry), c = Math.cos(k.ry), x = k.x + s * .44 + c * .16, z = k.z + c * .44 - s * .16, y = k.y - .117;
    if (!n.v) { G.voorraad.vraag(BY_ID.kerkuil, G.kleedNu(BY_ID.kerkuil)); if (n.bij < 8) return; const a = k.ry + .9, v = n.v = G.nieuweVogel(BY_ID.kerkuil, { pos: V(k.x + Math.sin(a) * 66, y + 4, k.z + Math.cos(a) * 66), soort: 'lucht', gebied: 'weiland' }, { vast: 1 }); v.mak = 0; const p = V(x, y, z); v.plek = { ...v.plek, soort: 'dak', pos: p }; v.vlucht(p, 'zit'); v.regie = dt2 => { if (v.st !== 'zit') return false; n.zit = (n.zit ?? 0) + dt2; const u = n.zit, m = v.m, in_ = cl((u - 9) / 1.3); v.pos.set(x + (c * .065 - s * .42) * in_, y + .05 * Math.sin(in_ * Math.PI), z + (-s * .065 - c * .42) * in_); const naarBuiten = k.ry - D90; v.kop += hoek((u < 7.6 ? naarBuiten : naarBuiten + Math.PI) - v.kop) * Math.min(1, dt2 * 3); m.buk = .5 * in_; m.opDoel = 0; m.draaiDoel = u < 7 ? Math.sin(u * .8) * 1.5 : 0; v.dein = 0; if (in_ >= 1) { v.klaar = true; n.in = 1; } return true; }; return; }
    if ((n.in || n.v.klaar && (n.wg = (n.wg ?? 0) + dt) > 2) && !spel.praat) { n.af = 1; rond(n.st.scene); }
  },
  doel(n) { const t = W.mensPlek('teun', '@uilkijk'); return { x: t.x, z: t.z, naam: 'Teun', stil: af(t.x, t.z) < 11 }; },
  kort: n => !n || !W.tijdGoed(n.st) ? null : n.v && !n.in ? 'Kijk naar de kist' : n.bij > 0 ? 'Blijf staan en wacht' : null,
  ruim(n) { if (n.v) n.v.klaar = true; },
};

// ───── een dag met Rutger ─────
/* zijn auto staat langs de weg bij het dorp, met de motorkap omhoog */ const PECH = () => mk('pech', () => { const p = plek('dorp'), L = NET.p.map((q, i) => [i, af(q[0], q[1], p.x, p.z)]).filter(q => q[1] > 55 && q[1] < 320).sort((a, b) => a[1] - b[1]); for (const [i] of L) for (const j of NET.b[i]) { const q = hier.berm?.(i, j, 1); if (q?.auto) return q; } const q = W.plekBij(p.x, p.z, 8, 1); return { ...q, auto: null }; });
PLEK['@pech'] = () => mk('pechplek', () => { const q = PECH(), a = q.auto; if (!a) return q; const f = V(-Math.sin(a.h), 0, -Math.cos(a.h)), r = V(Math.cos(a.h), 0, -Math.sin(a.h)); for (const [v, o] of [[3.3, .3], [3.2, 1.2], [3.6, -.3], [1.2, 1.9], [-3.6, .5]]) { const x = a.x + f.x * v + r.x * o, z = a.z + f.z * v + r.z * o; if (!nat(x, z) && !G.W.botst(x, z, .35, vloer(x, z)) && wegAf(x, z) > .3) return { x, z, kijk: naar(a.x, a.z, x, z) + .5 }; } return q; });
const pechAuto = () => { const a = PECH().auto; if (!a) return null; const g = mo.auto(G.S.spul.wagen ? 'hatch' : 'station', G.S.spul.wagen ? T.LEEN : T.LAK), q = new THREE.Group(), kl = G.S.spul.wagen ? T.LEEN : T.LAK, o = g.g ?? g; q.add(o); const kap = MOTORKAP[G.S.spul.wagen ? 'hatch' : 'station'], m = bouw([[mo.doos, kl, [0, .02, -kap.l / 2], , [kap.b, .03, kap.l]], [mo.doos, '#2a2c2e', [0, -.004, -kap.l / 2], , [kap.b * .94, .02, kap.l * .94]]]); m.position.set(0, kap.y, kap.z); m.rotation.x = 1.0; const D = [[mo.doos, '#17191a', [0, 0, 0], , [kap.b * .95, .02, kap.l * .95]], [mo.doos, '#3b3f42', [-.1, .05, 0], , [.5, .08, .42]], [mo.cil, '#8a8d8f', [.38, .05, .12], , [.1, .07, .1]], [mo.doos, '#26282a', [-.45, .05, .16], , [.24, .09, .18]], [mo.doos, '#b5402c', [-.45, .1, .16], , [.05, .02, .05]], mo.buis([.1, .09, -.1], [.45, .07, -.28], .022, '#101214'), mo.buis([-.2, .1, .1], [-.42, .08, -.25], .016, '#101214')], b = bouw(D); b.position.set(0, kap.y - .03, kap.z - kap.l / 2); b.rotation.x = -kap.k; /* een lat houdt hem open */ const s = bouw([mo.buis([.42, kap.y, kap.z - kap.l * .9], [.42, kap.y + Math.sin(1) * kap.l * .78, kap.z - Math.cos(1) * kap.l * .78], .008, '#c9cccc')]); (g.kast ?? o).add(m, b, s); q.position.set(a.x, vloer(a.x, a.z), a.z); q.rotation.y = a.h; scene.add(hard(q, [0, 1.3, .95], [0, 0, .95], [0, -1.3, .95])); return q; };
/* zijn telefoontje: overdag, als je even niets doet */ let pT = 0; function pechStap(dt) {
  const s = W.v(); if (s.zij || !W.vrij('pech')) { pT = 0; return; } const u = G.S.uur; pT = rustNu() && G.dag > .6 && u > 7.5 && u < 15 && hier.rutgerVrij?.() ? pT + dt : 0; if (pT < 25 || s.pechD === G.S.dag) return; s.pechD = G.S.dag; pT = 0; belletje.bel(RUTGER, ROEP.pech, a => { if (a && !W.v().zij) W.begin('pech'); });
}
PLEK['@luister'] = () => mk('luisterbos', () => { const p = plek('bos'); let b = null; for (let i = 0; i < 40; i++) { const h = i * 2.4, r = 9 + i * .8, q = W.plekBij(p.x + Math.sin(h) * r, p.z + Math.cos(h) * r, 0, 0), n = G.W.bomenBij(q.x, q.z, 26).filter(t => t.t !== 'struik').length, dicht = G.W.bomenBij(q.x, q.z, 3).length, s = Math.min(n, 9) - dicht * 3 - i * .05; if (!b || s > b.s) b = { ...q, s }; } return { x: b.x, z: b.z, kijk: naar(p.x, p.z, b.x, b.z) }; });
/* de drie die hij hoort: elke maand te vinden, en goed te horen */ const ZANG = ['boomklever', 'grote-bonte-specht', 'winterkoning', 'roodborst', 'boomkruiper', 'koolmees'];
SOORT.oren = {
  stap(n, dt) {
    const r = W.mensPlek('rutger', '@luister'), d = af(r.x, r.z), me = W.mens('rutger'); if (me) { /* ogen dicht */ if (!n.af) me.m.knip = me.m.t - .07; if (n.v && me) me.kijk = naar(n.v.pos.x, n.v.pos.z, r.x, r.z); } if (n.af || d > 90) return; n.i ??= W.v().zij.or ?? 0; if (!n.L) n.L = ZANG.map((id, i) => [id, (i * 7 + G.S.dag * 3) % 11]).sort((a, b) => a[1] - b[1]).map(q => BY_ID[q[0]]); if (d > 16 && !n.v) return;
    const v = n.v; if (!v) { if ((n.w = (n.w ?? 2.5) - dt) > 0) return; const sp = n.L[n.i]; G.voorraad.vraag(sp, G.kleedNu(sp)); let p = null; for (let i = 0; i < 24 && !p; i++) { const q = G.zoekPlek(sp, r.x, r.z, 24 + i, 'bos'); if (q?.boom && af(q.pos.x, q.pos.z) > 9 && af(q.pos.x, q.pos.z) < 42 && q.pos.y - P.y < 11 && G.W.zicht({ x: P.x, y: P.y, z: P.z }, q.pos)) p = q; } if (!p) { n.w = 1; if (++n.mis > 6) n.L.push(n.L.splice(n.i, 1)[0]); n.mis = (n.mis ?? 0) + 1; return; } n.v = G.nieuweVogel(sp, p, { vast: 2 }); n.v.mak = 0; n.tv = 0; n.kijk = 0; n.zg = 1.5; zegt(RUTGER, ROEP.hoor[n.i]); return; }
    if (v.klaar) { n.v = null; n.w = 2; return; } n.tv += dt; if ((n.zg -= dt) < 0) { n.zg = rnd(4.5, 7); G.klinkt(v, v.sp.id === 'grote-bonte-specht' ? 'r' : 'z'); } n.kijk = kijktNaar(v) ? n.kijk + dt : n.kijk; if (n.kijk < 1.1 || belletje.bezig()) return; zegt(RUTGER, ROEP.vond[n.i]); G.geluid.tik.goed(); const o = n.v; n.v = null; (n.oud ??= []).push(o); n.w = 5; W.v().zij.or = ++n.i; G.meld('verhaal'); if (n.i > 2) { n.af = 1; setTimeout(() => { if (W.stapNu() === n.st) rond(n.st.scene); }, 4200); }
  },
  /* lukt het na een halve minuut niet, dan wijst hij het aan */ doel(n) { const r = W.mensPlek('rutger', '@luister'); return n.v && n.tv > 28 ? { x: n.v.pos.x, z: n.v.pos.z, naam: 'Hier hoort Rutger hem' } : { x: r.x, z: r.z, naam: 'Rutger', stil: af(r.x, r.z) < 20 }; },
  kort(n) { if (!n || n.af || !n.v) return null; const k = kant(n.v.pos), h = n.v.pos.y - P.y > 3 ? 'hoog' : 'laag'; return `Zoek de vogel met je kijker: ${h}, ${k || 'recht voor je'}`; },
  ruim(n) { for (const v of [n.v, ...n.oud ?? []]) if (v) v.vast = 0; },
};
/* op de dijk: wat Rutger ziet, en wat het is */ PLEK['@tuur'] = () => mk('tuurdijk', () => { const p = plek('wad'), q = W.plekBij(p.x - 9, p.z + 1, 0, 0); return { ...q, kijk: 0 }; });
const boei = () => bouw([[mo.bol, '#d9581e', [0, .28, 0], , [.34, .33, .34]], [mo.cil, '#2a2c2e', [0, .6, 0], , [.06, .09, .06]], [mo.doos, '#f4f1e8', [0, .3, .335], , [.3, .09, .01]], mo.buis([.05, .1, -.1], [.9, .03, -.45], .018, '#3f6f9a'), mo.buis([.9, .03, -.45], [1.5, .03, -.2], .018, '#3f6f9a'), mo.buis([1.5, .03, -.2], [1.7, .03, .3], .018, '#3f6f9a')]), kan = () => bouw([[mo.doos, '#e9e6dc', [0, .2, 0], [0, 0, 0], [.3, .38, .17]], [mo.doos, '#e9e6dc', [-.05, .43, 0], , [.16, .05, .09]], [mo.cil, '#c23a2a', [.1, .43, 0], , [.035, .06, .035]], [mo.doos, '#4a7aa8', [0, .2, .088], , [.16, .14, .004]]]);
const WAT = [{ h: .5, r: 40 }, { h: -.42, r: 33 }, { h: .06, r: 30 }], inKijker = q => { const c = G.cam.position, r = G.cam.getWorldDirection(new THREE.Vector3()), a = V(q.x, q.y + .22, q.z).sub(c).normalize(); return G.uit.g !== 'oog' && a.dot(r) > .9986; };
SOORT.ogen = {
  stap(n, dt) {
    const r = W.mensPlek('rutger', '@tuur'), d = af(r.x, r.z); if (d > 170) return; n.i ??= W.v().zij.og ?? 0; if (!n.Q) { /* net boven het water, zodat het niet wegspoelt */ n.Q = WAT.map(({ h, r: R }) => { let b = null; for (let a = R + 16; a > 14; a -= 1.5) { const x = r.x - Math.sin(h) * a, z = r.z - Math.cos(h) * a, y = grond(x, z); if (y > zeepeil(x, z) + .1) { b = { x, z, y: vloer(x, z), r: a }; break; } } return b ?? { x: r.x - Math.sin(h) * 18, z: r.z - Math.cos(h) * 18, y: 0, r: 18 }; }); n.g = [boei(), kan()].map((g, i) => { const q = n.Q[i]; neer(n, g, q.x, q.z, naar(r.x, r.z, q.x, q.z) + Math.PI + [.3, -.5][i], q.y); g.rotation.z = [.14, -1.35][i]; if (i) g.position.y += .1; g.add(vlek(i ? .7 : 1.2, .8, .4)); return g; }); }
    if (!n.v) { const q = n.Q[2], v = n.v = G.nieuweVogel(BY_ID.wulp, { pos: V(q.x, q.y, q.z), soort: 'grond', gebied: 'wad' }, { vast: 1 }); v.mak = 0; v.kop = 1.9; v.regie = () => { if (v.st !== 'zit') return false; const m = v.m; if (n.wak) { m.slaapDoel = 0; m.eenpoot = 0; m.opDoel = .1; } else { m.slaapDoel = 1; m.eenpoot = 1; m.opDoel = 0; } m.buk = 0; m.nekDoel = 0; v.dein = 0; return true; }; }
    if (n.af || d > 14 && !n.zei) return; if (n.zei !== n.i) { if ((n.w = (n.w ?? 1.6) - dt) > 0 || spel.praat) return; n.zei = n.i; n.kijk = 0; n.tv = 0; zegt(RUTGER, ROEP.tuur[n.i]); const me = W.mens('rutger'); if (me) me.kijk = naar(n.Q[n.i].x, n.Q[n.i].z, r.x, r.z); return; }
    const q = n.Q[n.i]; n.tv += dt; if (inKijker(q)) n.kijk += dt; if (n.kijk < 1.2 || spel.praat || n.tv < 2.5) return; const i = n.i; n.i = 9; if (i > 1) n.wak = 1; W.voer('Rutger', TUUR[i], W.mens('rutger'), () => { W.v().zij.og = n.i = i + 1; n.w = 1.2; G.bewaar(); if (i > 1) { n.af = 1; W.volgende(); } else G.meld('verhaal'); });
  },
  doel(n) { const r = W.mensPlek('rutger', '@tuur'), q = n.Q?.[n.i]; return q && n.tv > 22 ? { x: q.x, z: q.z, naam: 'Waar Rutger naar kijkt' } : { x: r.x, z: r.z, naam: 'Rutger', stil: af(r.x, r.z) < 14 }; },
  kort(n) { const q = n?.zei === n?.i && n?.Q?.[n.i]; return q ? `Kijk door je kijker wat het is: ${kant(q) || 'recht voor je'}` : null; },
  ruim(n) { const v = n.v; if (!v) return; v.regie = null; v.m.slaapDoel = 0; v.m.eenpoot = 0; v.vast = 0; },
};

// ───── wat er altijd doorloopt: de wieken, de kist, de auto met pech en het geluid van de steen ─────
const staat = {}; let tT = 0, steenL = null; geluid.klaarzetten([maal, stort]); kit.extra.push(dt => {
  pechStap(dt); const dm = af(...MOLEN); molen.wil = wiekStand(); { /* binnen in een draaiende molen hoor je de steen */ const w = molen.wil == null && molen.k > .15 && dm < 26 ? cl((26 - dm) / 20) * molen.k : 0; if (w > .02 && !steenL) { const b = maal(); if (b) steenL = geluid.lus(b, { vol: 0, pan: 0, ver: .3 }); } if (steenL) { steenL.zet({ vol: spel.pauze ? 0 : .34 * w * w, pan: 0, ver: cl(.85 - w) }, .3); if (w <= .02) { steenL.weg(); steenL = null; } } }
  if ((tT -= dt) > 0) return; tT = .6; const s = W.v(), z = id => s.zij?.id === id ? s.zij.s : -1, zet = (k, aan, x, z_, maak) => { if (aan && !staat[k] && af(x, z_) < 300) staat[k] = maak(); if (staat[k]) { staat[k].visible = !!aan; if (!aan && af(x, z_) > 120) { staat[k].removeFromParent(); staat[k] = null; } } };
  if (s.k.molen) { const k = KIST(); zet('kist', s.zijaf?.molen || z('molen') > 4 || kit.nu?.hangt, k.x, k.z, hangKist); } else if (staat.kist) { staat.kist.removeFromParent(); staat.kist = null; }
  if (z('pech') >= 0 || staat.auto) { const a = PECH().auto; if (a) zet('auto', z('pech') >= 0 && !s.uit, a.x, a.z, pechAuto); }
});
/* voor in een gesprek: een geluid van boven */ hier.klink = (id, hoog = 6) => G.klinkt({ sp: BY_ID[id], pos: V(P.x + 1, P.y + hoog, P.z + 1), afst: hoog, st: 'zit', m: { parent: 1 }, plek: { gebied: 'weiland', soort: 'dak' }, nachts: 1 }, 'r');
export const test = { POL, POSTEN, KIST, PECH, staat, opMolen, lok, pechAuto, wiekStand };
