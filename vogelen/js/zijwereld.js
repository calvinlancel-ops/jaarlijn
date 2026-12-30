// Wat je te zien krijgt in de latere zijverhalen. Stappen met t: 'eigen' staan hier: elke soort weet zelf wat er te doen is, waar de pijl heen wijst en wanneer het klaar is.
// Alles wat hier staat is tijdelijk en zacht: niets ervan telt mee in de vooraf uitgerekende wereld.
import * as G from './game.js';
import * as mo from './modellen.js';
import * as geluid from './audio.js';
import { BirdMesh } from './birdmodel.js';
import { grond, nat, vloer, loopHoogte, PLEKKEN } from './world.js';
import { zeepeil } from './getij.js';
import { vleugelstand } from './vlucht.js';
import { OLIE, BELT } from './zijtekst2.js';
import * as belletje from './belletje.js';
import { vraag } from './voorraad.js';
const { THREE, P, spel, haak, scene, BY_ID } = G, af = (a, b, c = P.x, d = P.z) => Math.hypot(a - c, b - d), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), hoek = a => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + Math.random() * (b - a), greep = L => L[Math.random() * L.length | 0], plek = id => PLEKKEN.find(p => p.id === id);
let W = null, nu = null; const eenmaal = {}, mk = (k, f) => eenmaal[k] ??= f(), stof = () => mk('stof', () => new THREE.MeshLambertMaterial({ vertexColors: true }));
const rond = (sc, na = W.volgende) => W.voer('', sc, null, na);
function bouw(D) { const m = new THREE.Mesh(mo.bouw(D), stof()); m.castShadow = true; return m; }
/* zet iets neer voor zolang de stap duurt */ function neer(n, g, x, z, ry = 0, y = loopHoogte(x, z)) { g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); (n.los ??= []).push(g); return g; }
/* je loopt er niet dwars doorheen: rondjes [x, z, straal] vanuit het ding zelf */ const HARD = new Set(), hard = (g, ...L) => { g.userData.hard = L; HARD.add(g); return g; }; function stoot() {
  if (P.voertuig || spel.film || !HARD.size) return; for (const g of HARD) { if (!g.parent) { HARD.delete(g); continue; } if (!g.visible || !g.parent.visible || Math.abs(g.position.x - P.x) > 6 || Math.abs(g.position.z - P.z) > 6) continue; const c = Math.cos(g.rotation.y), s = Math.sin(g.rotation.y); for (const [a, b, r] of g.userData.hard) { const x = g.position.x + a * c + b * s, z = g.position.z - a * s + b * c, dx = P.x - x, dz = P.z - z, d = Math.hypot(dx, dz), m = r + .26; if (d < m && d > .01) { P.x = x + dx / d * m; P.z = z + dz / d * m; } } }
}

/* donker onder iets dat op de grond ligt: bij bewolkt weer is er geen zonneschaduw, en zonder dit lijkt het te zweven */ const vlek = (b, d, k = .5) => { const m = new THREE.Mesh(mk('vlekvorm', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), mk('vlek' + k, () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, `rgba(26,20,12,${k})`); g.addColorStop(.55, `rgba(26,20,12,${k * .62})`); g.addColorStop(1, 'rgba(26,20,12,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); })); m.scale.set(b, 1, d); m.position.y = .012; m.renderOrder = 1; return m; };

// ───── vaste plekken voor mensen in deze verhalen ─────
/* de rand van het water bij Strand Zilt */ const waterrand = z => mk('rand' + z, () => { let x = -1010; while (!nat(x, z) && x > -1130) x -= .5; return x; }), opHoogte = (z, h) => mk('h' + h + '|' + z, () => { let x = -1000; while (grond(x, z) > h && x > -1110) x -= .5; return x; });
const PLEK = {
  '@olie': id => { const z = { riet: 143, samira: 176, bram: 108 }[id], x = opHoogte(z, 1.35); return { x, z, kijk: id === 'riet' ? -1.4 : Math.PI / 2 }; },
  '@zee': id => { const z = { riet: 146.5, samira: 151.6, bram: 153, harm: 158 }[id]; return { x: waterrand(150) + (id === 'harm' ? 15 : 7.5), z, kijk: Math.PI / 2 }; },
  '@schuur': id => { const p = W.mensPlek('harm', 'polder'), [r, h] = { riet: [3, 1.2], samira: [5.5, 1.7], bram: [6.2, 1.45] }[id], q = W.plekBij(p.x, p.z, r, p.kijk + h); return { ...q, kijk: Math.atan2(-(p.x - q.x), -(p.z - q.z)) + (id === 'riet' ? 0 : .5) }; },
};
export const sta = (id, bij) => PLEK[bij](id);

// ───── spullen ─────
const KARTON = '#b08d5c', KARTON2 = '#8f6f45';
function doos(open) { const D = [[mo.doos, KARTON, [0, .02, 0], , [.56, .03, .4]]]; for (const [x, z, w, d] of [[0, .19, .56, .02], [0, -.19, .56, .02], [.27, 0, .02, .4], [-.27, 0, .02, .4]]) D.push([mo.doos, KARTON, [x, .19, z], , [w, .36, d]]); if (open) { for (const k of [-1, 1]) D.push([mo.doos, KARTON2, [0, .4, k * .27], [k * 1.0, 0, 0], [.56, .015, .19]], [mo.doos, KARTON2, [k * .36, .38, 0], [0, 0, -k * .5], [.2, .015, .4]]); D.push([mo.doos, '#5f4a30', [0, .05, 0], , [.5, .02, .34]]); } else D.push([mo.doos, KARTON, [0, .375, 0], , [.57, .02, .41]], [mo.doos, '#d9c9a0', [0, .387, 0], , [.57, .004, .06]]); /* luchtgaten */ for (let i = -2; i < 3; i++) for (const k of [-1, 1]) D.push([mo.bol, '#2a2018', [i * .09, .26, k * .2], , [.016, .016, .004]]); const g = bouw(D); g.add(vlek(.86, .7)); return g; }
/* olie op een verenpak: dezelfde vogel, met een eigen kleurplaat waar buik en borst zwart op zijn */ function olieverf(m) {
  const k = m.kit, bron = k.mat, t0 = bron.map, b0 = t0?.image; if (!b0?.width) return; const c = document.createElement('canvas'), w = c.width = b0.width, h = c.height = b0.height, x = c.getContext('2d'); x.drawImage(b0, 0, 0); const mesh = m.mDob ?? m.mZit, g = mesh.geometry, p = g.attributes.position, u = g.attributes.uv, ix = g.index, n = ix ? ix.count : p.count; g.computeBoundingBox(); const B = g.boundingBox, l = B.max.x - B.min.x, hg = l * .42;
  const zwart = i => { const X = (p.getX(i) - B.min.x) / l, Y = (p.getY(i) - B.min.y) / hg; return Y < .36 + .1 * Math.sin(X * 17 + 1) + .07 * Math.sin(X * 41 + p.getZ(i) * 60 / l) + .3 * cl((X - .55) * 3.4) * cl((.86 - X) * 9); }, V = Uint8Array.from({ length: p.count }, (_, i) => zwart(i) ? 1 : 0);
  /* links en rechts delen hetzelfde stuk van de plaat, met tegengestelde draairichting: daarom elk driehoekje apart */ const vlak = new Path2D(); for (let i = 0; i < n; i += 3) { const [a, b, d] = [0, 1, 2].map(q => ix ? ix.getX(i + q) : i + q); if (V[a] + V[b] + V[d] < 2) continue; const P_ = [a, b, d].map(q => [u.getX(q) * w, (1 - u.getY(q)) * h]); if (Math.max(...P_.map(q => q[0])) - Math.min(...P_.map(q => q[0])) > w * .2) continue; const om = (P_[1][0] - P_[0][0]) * (P_[2][1] - P_[0][1]) - (P_[1][1] - P_[0][1]) * (P_[2][0] - P_[0][0]) < 0; if (om) P_.reverse(); vlak.moveTo(...P_[0]); vlak.lineTo(...P_[1]); vlak.lineTo(...P_[2]); vlak.closePath(); }
  x.fillStyle = x.strokeStyle = '#0c0906'; x.lineWidth = 2; x.lineJoin = 'round'; x.globalAlpha = .5; x.stroke(vlak); x.globalAlpha = .93; x.fill(vlak); const t = t0.clone(); t.image = c; t.source = new THREE.Source(c); t.needsUpdate = true; const mat = bron.clone(); mat.onBeforeCompile = bron.onBeforeCompile; mat.customProgramCacheKey = bron.customProgramCacheKey; mat.map = t; for (const q of [m.mDob, m.mZit]) if (q) q.material = mat; return () => { t.dispose(); mat.dispose(); };
}
/* hoe hij op zijn buik ligt: helling, en hoe diep in het zand */ const LIG = { zeekoet: [-.05, -.03], alk: [-.05, -.03], 'jan-van-gent': [-.04, -.05], roodkeelduiker: [-.2, -.02] };
/* het lijf van een vogel wordt in stapjes gemaakt: pas neerzetten als het klaar is */ const pak = id => { const L = BY_ID[id].look; return id === 'zwarte-zee-eend' && L.v ? 'v' : G.kleedNu?.(BY_ID[id]) ?? ''; }, klaarLijf = id => vraag(BY_ID[id], pak(id));
/* een vogel die er niet voor zijn rust ligt: plat op zijn borst, of op zijn zij */ function vuil(id, dood) {
  const sp = BY_ID[id], g = new THREE.Group(), m = new BirdMesh(sp, pak(id)), l = sp.cm / 100; m.houding(dood ? 'grond' : 'water'); if (m.kring) m.kring.visible = false; g.add(m, vlek(l * 1.15, l * .7, .62)); g.weg = olieverf(m); const lig = LIG[id] ?? [0, 0]; if (dood) { m.rotation.set(1.42, 0, 0); m.position.y = l * .13; } g.userData = { m, dood, f: rnd(0, 9), l, z: lig[0], y: lig[1] * l }; return g;
}
function leef(g, dt, t) { const { m, dood, f, z, y } = g.userData; if (dood) return; m.leef(dt); /* rillen, en af en toe een poging om overeind te komen */ const k = Math.max(0, Math.sin(t * .5 + f)) ** 12; m.rotation.z = z + Math.sin(t * 34 + f) * .006 + k * .09 * Math.sin(t * 9); m.position.y = y + k * .015; }

// ───── de stappen ─────
const Z_OLIE = [['zeekoet', 160], ['alk', 189], ['zwarte-zee-eend', 214], ['jan-van-gent', 121], ['roodkeelduiker', 91]], WIE_ = { zeekoet: 'de zeekoet', alk: 'de alk', 'zwarte-zee-eend': 'de zee-eend', 'jan-van-gent': 'de jan-van-gent', roodkeelduiker: 'de roodkeelduiker' }, op = () => W.v().zij?.op ?? [];
const SOORT = {
  // vijf vogels langs de vloedlijn
  olie: {
    stap(n, dt) { if (!n.L) { if (af(-1035, 150) > 260) return; n.L = Z_OLIE.map(([id, z], i) => { const x = opHoogte(z, .95) + (i % 3) * 1.2, w = op().includes(id), dood = id === 'zwarte-zee-eend'; const g = w && !dood ? doos() : null; if (g) neer(n, g, x, z, i * 1.9 + .4); return { id, x, z, g, w, dood, ry: i * 1.9 + .4 }; }); } for (const q of n.L) if (!q.w && !q.g && klaarLijf(q.id)) { q.g = neer(n, vuil(q.id, q.dood), q.x, q.z, q.ry); break; } for (const q of n.L) if (!q.w && q.g) leef(q.g, dt, n.t); },
    doel(n) { const L = n.L?.filter(q => !q.w); if (!L?.length) return null; const q = L.sort((a, b) => af(a.x, a.z) - af(b.x, b.z))[0]; return { x: q.x, z: q.z, naam: 'Een vogel op het strand' }; },
    actie(n) { const q = n.L?.find(q => !q.w && q.g && af(q.x, q.z) < 2.6); return q && { tekst: q.id === 'zwarte-zee-eend' ? 'Kijk naar de zee-eend' : `Help ${WIE_[q.id]}`, f: () => rond(OLIE[q.id], () => { q.w = true; const s = W.v(); (s.zij.op ??= []).push(q.id); q.g.removeFromParent(); if (q.id !== 'zwarte-zee-eend') neer(n, doos(), q.x, q.z, rnd(0, 3)); G.geluid.tik.goed(); if (s.zij.op.length >= Z_OLIE.length) W.volgende(); else { G.bewaar(); G.meld('verhaal'); } }) }; },
    kort: () => { const n = Z_OLIE.length - op().length; return `Raap de vogels op, nog ${['', 'één', 'twee', 'drie', 'vier', 'vijf'][n] ?? n}`; },
  },
  // de dozen open, en terug naar zee
  zee: {
    stap(n, dt) { const x = waterrand(150); if (!n.B) { if (af(x, 150) > 260) return; n.B = [146.2, 150, 153.6].map((z, i) => ({ id: ['alk', 'zeekoet', 'zeekoet'][i], x: x + 4.4, z, g: neer(n, doos(), x + 4.4, z, 1.5 + i * .2) })); } if (!n.los_) { for (const q of n.B) if (!q.m && klaarLijf(q.id)) { q.m = new BirdMesh(BY_ID[q.id], pak(q.id)); break; } return; } n.zt = (n.zt ?? 0) + dt; for (const [i, q] of n.V.entries()) zeewaarts(q, dt, n.zt - i * 1.7); if (n.zt > 17 && !n.af) { n.af = 1; W.volgende(true); } },
    doel: n => n.los_ ? null : { x: waterrand(150) + 5.4, z: 150, naam: 'De dozen' },
    actie(n) { return n.B && !n.los_ && af(n.B[1].x, n.B[1].z) < 5.5 ? { tekst: 'Doe de dozen open', f: () => { n.los_ = 1; geluid.tik.klik(); n.V = n.B.map(q => { q.g.removeFromParent(); neer(n, doos(1), q.x, q.z, q.g.rotation.y); const sp = BY_ID[q.id], m = q.m ?? new BirdMesh(sp, pak(q.id)); m.rotation.y = Math.PI; neer(n, m, q.x - .55, q.z, Math.PI); return { m, x: q.x - .55, z: q.z, v: 0, k: Math.PI, f: rnd(0, 6) }; }); } } : null; },
    kort: n => n?.los_ ? 'Kijk ze na' : null,
    ruim(n) { if (n.V) nazwemmen.push({ V: n.V, t: 0 }), n.los = n.los.filter(g => !n.V.some(q => q.m === g)); },
  },
};
// een alk of zeekoet waggelt naar het water, duikt een golfje in en peddelt weg. Omkijken doet hij niet
const nazwemmen = []; function zeewaarts(q, dt, t) {
  if (t < 0) return; const m = q.m, w = zeepeil(q.x, q.z), diep = grond(q.x, q.z) < w - .12; if (diep && !q.nat) { q.nat = 1; m.houding('water'); G.spat({ x: q.x, y: w, z: q.z }, 7, .5); } const wil = t < 1.1 ? 0 : diep ? .95 : .55 + .35 * Math.max(0, Math.sin(t * 2.1 + q.f)); q.v += (wil - q.v) * Math.min(1, dt * 3); q.k = Math.PI + Math.sin(t * .4 + q.f) * .22; q.x += Math.cos(q.k) * q.v * dt; q.z -= Math.sin(q.k) * q.v * dt; const loop = m.stap?.(q.nat ? 0 : q.v * dt, 0, 0) ?? 0;
  m.position.set(q.x, q.nat ? w + .02 + Math.sin(t * 1.6 + q.f) * .025 : vloer(q.x, q.z) + (loop || 0), q.z); m.rotation.set(q.nat ? Math.sin(t * 1.3 + q.f) * .05 : Math.sin(t * 11 + q.f) * .09 * Math.min(1, q.v * 2), q.k, 0); m.leef(dt);
}

// ───── de korhaan op de Stuifheide ─────
const HEI = { x: 1018, z: -696 }, KIJK = { x: 969, z: -683 }, BORD = { x: 949, z: -677 }, TENT = { x: 1018, z: -680.1, ry: Math.PI / 2 }, TOUW = { x: 1018, z: -679 }; /* deze plek is uitgezocht: vanaf hier en vanaf het touw staat er geen hei voor */
/* het eerste licht, tot een uur of tien */ export const vroeg = () => { const s = G.SEIZOEN[G.seizoen()]; return G.S.uur > s.op - 1.7 && G.S.uur < s.op + 4; };
const hk = { v: null, wacht: 0 }, haanWeg = () => { if (hk.v) hk.v.klaar = true; hk.v = null; };
function haanStap(dt, o) {
  let v = hk.v; if (v && (v.klaar || !v.m.parent)) v = hk.v = null; const d = af(HEI.x, HEI.z); if (!v) {
    if ((hk.wacht -= dt) > 0 || d > 330 || d < o.schrik + 6) return; const h = Math.atan2(HEI.z - P.z, HEI.x - P.x) + rnd(-.4, .4), r = o.vlieg || hk.kwam ? 105 : 0, x = HEI.x + Math.cos(h) * r, z = HEI.z + Math.sin(h) * r; hk.kwam = 1; for (const q of G.vogels) if (q.sp.id === 'korhoen') q.klaar = true; /* hij is hier de enige */
    v = hk.v = G.nieuweVogel(BY_ID.korhoen, { pos: new THREE.Vector3(x, vloer(x, z), z), soort: 'grond', gebied: 'heide' }, { vast: 1, kleed: '' }); v.mak = 0; if (r) { const p = new THREE.Vector3(HEI.x, vloer(HEI.x, HEI.z), HEI.z); v.plek = { ...v.plek, pos: p }; v.vlucht(p, 'zit'); }
  }
  hk.o = o; v.regie ??= (dt_, d_) => { if (v.st !== 'zit') return false; const w = hk.o; if (d_ < w.schrik * (P.voertuig ? 1.5 : 1)) { v.regie = () => false; hk.v = null; hk.wacht = 13; v.opvliegen(true); G.meld('toast', `<b>Te dichtbij</b>Hij vliegt weg. ${w.terug}`, '', 5500); return true; } baltst(v, dt_, w); return true; };
}
/* zeven tellen pruttelen met de vleugels laag, opspringen en blazen, en dan rechtop kijken of er iemand kwam */ function baltst(v, dt, o) {
  const q = v.bl ??= { t: rnd(0, 4), d: 0 }, m = v.m, f = q.t % 11; q.t += dt; const dans = f < 7.7, s = f > 7 && f < 7.7 ? Math.sin((f - 7) / .7 * Math.PI) : 0, kijkt = f > 8.1; q.d += ((dans ? 1 : 0) - q.d) * Math.min(1, dt * 3.4);
  const a = q.t * (o.baan ? .17 : .23), tx = HEI.x + Math.sin(a) * (o.baan ?? 1.5), tz = HEI.z + (o.baan ? Math.sin(a * 2) * .5 : Math.cos(a * 1.3) * 1.5), dx = tx - v.pos.x, dz = tz - v.pos.z, l = Math.hypot(dx, dz), w = kijkt && !o.baan ? 0 : Math.min(.75, l * 1.6), ox = v.pos.x, oz = v.pos.z; if (l > .02) { v.pos.x += dx / l * Math.min(l, w * dt); v.pos.z += dz / l * Math.min(l, w * dt); }
  const wil = l > .12 && w > .1 ? Math.atan2(-dz, dx) : v.kop + (kijkt ? 0 : .5 * Math.sin(q.t * .7)); v.kop += hoek(wil + (dans ? Math.sin(q.t * 1.3) * .35 : 0) - v.kop) * Math.min(1, dt * 2.6); v.pos.y = v.bodem(); v.dein = m.stap(Math.hypot(v.pos.x - ox, v.pos.z - oz), 0, 0) + s * .4;
  m.vlwip = 1.6 * q.d; /* staart omhoog en open als een lier, met het witte kussen erachter */ m.stwip = -.25 - .8 * q.d; m.stf = q.d * .8; if (m.zst) m.waaierstand(m.zst.userData.B, .25 + .7 * q.d, 0); m.zsw = undefined; m.buk = .22 * q.d; m.steek = .7 * q.d; m.opDoel = .15 * q.d + (kijkt ? .35 : 0); m.draaiDoel = kijkt ? Math.sin((f - 8.1) * 2.1) * .95 : 0; m.lijf.rotation.z = -.1 * q.d + (kijkt ? .12 : 0) * (1 - q.d) + Math.sin(q.t * 27) * .008 * q.d; if (s) { m.open(s); vleugelstand(m, v.S, v.t * 60, .9, .1, 0); } else m.open(0);
  if ((q.z = (q.z ?? 1) - dt) < 0 && f < 6) { q.z = rnd(4.5, 7); G.klinkt(v, 'z'); }
}
/* een net op de grond, en als je trekt klapt het om */ function net() { const D = [], K = '#6d6a55'; for (let i = 0; i <= 12; i++) D.push([mo.doos, K, [1, 0, i * .25 - 1.5], , [2, .012, .012]]); for (let i = 0; i <= 8; i++) D.push([mo.doos, K, [i * .25, 0, 0], , [.012, .012, 3]]); D.push([mo.doos, '#4a4030', [2, .01, 0], , [.035, .035, 3.05]]); return bouw(D); }
const bordje = () => { const g = new THREE.Group(), D = []; for (const x of [-.42, .42]) D.push([mo.doos, '#7c6448', [x, .55, -.03], , [.07, 1.25, .07]]); /* en een touw, aan drie paaltjes */ for (const [x, z] of [[-3.4, .2], [3.4, .2], [6.4, .9]]) D.push([mo.cil, '#7c6448', [x, .35, z], , [.035, .95, .035]]); const T = [[-3.4, .2], [-.42, -.03], [.42, -.03], [3.4, .2], [6.4, .9]]; for (let i = 0; i < 4; i++) { if (i === 1) continue; const [a, b] = [T[i], T[i + 1]], m = [(a[0] + b[0]) / 2, .6, (a[1] + b[1]) / 2]; D.push(mo.buis([a[0], .74, a[1]], m, .012, '#cfc6ae'), mo.buis(m, [b[0], .74, b[1]], .012, '#cfc6ae')); } g.add(bouw(D)); const v = new THREE.Mesh(new THREE.PlaneGeometry(1, .62), new THREE.MeshLambertMaterial({ map: W.doek(500, 310, x => { x.fillStyle = '#f3efe2'; x.fillRect(0, 0, 500, 310); x.strokeStyle = '#1f5a3a'; x.lineWidth = 9; x.strokeRect(10, 10, 480, 290); x.fillStyle = '#1f3a2a'; x.textAlign = 'center'; x.font = '800 44px Overpass, Arial'; x.fillText('Hier danst een korhaan', 250, 88); x.font = '600 30px Overpass, Arial'; x.fillText('Hij is alleen.', 250, 146); x.fillText('Blijf achter het touw,', 250, 200); x.fillText('dan danst hij morgen weer.', 250, 242); }) })); v.position.set(0, .98, .012); g.add(v); const r = new THREE.Mesh(mo.doos, mk('achterkant', () => new THREE.MeshLambertMaterial({ color: '#8a7a5c' }))); r.scale.set(1.02, .64, .02); r.position.set(0, .98, -.002); g.add(r); return g; };
const bordNeer = () => { const g = bordje(); g.position.set(BORD.x, loopHoogte(BORD.x, BORD.z), BORD.z); g.rotation.y = -Math.PI / 2; scene.add(g); return hard(g, [-.3, 0, .3], [.3, 0, .3]); };
PLEK['@hei'] = () => ({ ...KIJK, kijk: Math.atan2(-(HEI.x - KIJK.x), -(HEI.z - KIJK.z)) }); PLEK['@tent'] = () => ({ x: TOUW.x + 2, z: TOUW.z + .1, kijk: .1 });
/* heb je hem in je kijker? */ const kv = new THREE.Vector3(), kr = new THREE.Vector3(), kijktNaar = v => G.uit.g !== 'oog' && (G.doelwit === v || kv.copy(v.pos).sub(G.cam.position).normalize().dot(G.cam.getWorldDirection(kr)) > .9985);
const TERUG = 'Ga terug naar Samira, dan komt hij zo weer.';
SOORT.balts = {
  stap(n, dt) { if (!vroeg()) return; const v = hk.v; if (!v || n.af) return; if (kijktNaar(v) && v.st === 'zit') n.kijk = (n.kijk ?? 0) + dt; if (n.kijk > 7 && !spel.praat) { n.af = 1; rond(n.st.scene); } },
  doel: n => !vroeg() || af(KIJK.x, KIJK.z) > 13 ? { ...KIJK, naam: 'Samira' } : hk.v?.st === 'zit' ? { x: hk.v.pos.x, z: hk.v.pos.z, naam: 'De korhaan', stil: 1 } : { ...KIJK, naam: 'Samira', stil: 1 },
  kort: n => !n || !vroeg() ? null : n.kijk > 0 ? 'Blijf nog even kijken' : af(KIJK.x, KIJK.z) > 13 ? 'Ga bij Samira staan, op de hei' : 'Kijk naar de korhaan door je kijker',
};
SOORT.bord = {
  stap() { }, doel: n => n.gezet ? null : { ...BORD, naam: 'De plek voor het bordje' }, actie: n => !n.gezet && af(BORD.x, BORD.z) < 3 ? { tekst: 'Zet het bordje neer', f: () => { n.gezet = 1; bouwsel.bord ??= bordNeer(); G.geluid.tik.klik(); rond(n.st.scene); } } : null,
};
SOORT.net = {
  stap(n, dt) {
    if (!n.net) { if (af(HEI.x, HEI.z) > 260) return; const y = q => loopHoogte(q.x, q.z), D = [], N = 14; n.net = neer(n, net(), HEI.x + 1, HEI.z, 0, y(HEI) + .04); n.net.scale.x = .12; for (const k of [-1.65, 1.65]) neer(n, bouw([[mo.cil, '#d8cfae', [0, .22, 0], , [.018, .55, .018]], [mo.bol, '#c8402a', [0, .5, 0], , [.035, .035, .035]]]), HEI.x, HEI.z + k);
      let v = null; for (let i = 0; i <= N; i++) { const x = TOUW.x + (HEI.x + 1 - TOUW.x) * i / N, z = TOUW.z + (HEI.z - TOUW.z) * i / N, p = [x, loopHoogte(x, z) + (i ? .05 : .32), z]; if (v) D.push(mo.buis(v, p, .012, '#c9b98a')); v = p; } D.push([mo.cil, '#7c6448', [TOUW.x, loopHoogte(TOUW.x, TOUW.z) + .16, TOUW.z], , [.03, .42, .03]]); neer(n, bouw(D), 0, 0, 0, 0);
      /* een laag scherm van doek en takken: je kijkt eroverheen */ const S = []; for (let i = -3; i <= 3; i++) { const u = i * .4, w = .14 * Math.abs(i) * Math.abs(i) * .12; S.push([mo.doos, i % 2 ? '#4f5a3a' : '#59643f', [-w, .58 + (i % 2) * .02, u], [0, -i * .06, 0], [.018, 1.1, .42]], [mo.cil, '#5a4630', [-w + .02, .62, u + .2], [.05 * i, 0, .06], [.012, 1.28, .012]]); for (let q = 0; q < 4; q++) S.push([mo.doos, ['#6b4a42', '#5d6a3c', '#7a5a4c'][(i + 3 + q) % 3], [-w + .035, .34 + q * .24, u + Math.sin(i * 5 + q * 2) * .16], [.5 * Math.sin(i * 3 + q), 0, .2], [.02, .34, .035]]); } hard(neer(n, bouw(S), TENT.x, TENT.z, TENT.ry), [0, -1.05, .3], [0, -.35, .3], [0, .35, .3], [0, 1.05, .3]); }
    if (n.trek) { n.trek += dt; const u = Math.min(1, n.trek / .32); n.net.scale.x = Math.max(.12, Math.sin(u * Math.PI / 2)); n.net.rotation.z = Math.PI * (1 - u) * .9 + .02; if (u >= 1) { n.net.rotation.z = 0; n.net.position.x = HEI.x - 1; if (!n.af) { n.af = 1; haanWeg(); rond(n.st.scene); } } return; }
    if (!vroeg()) { haanWeg(); return; } const bij = af(TOUW.x, TOUW.z) < 3.4; n.zit = bij ? (n.zit ?? 0) + dt : 0; if (hk.v || n.zit > 1.5) haanStap(dt, { schrik: bij ? 6 : 24, baan: 3.6, vlieg: 1, terug: 'Ga weer bij het touw zitten, dan komt hij terug.' });
  },
  doel: n => n.trek ? null : af(TOUW.x, TOUW.z) > 2.2 ? { ...TOUW, naam: 'Het touw' } : hk.v?.st === 'zit' ? { x: hk.v.pos.x, z: hk.v.pos.z, naam: 'De korhaan', stil: 1 } : { ...TOUW, naam: 'Het touw', stil: 1 },
  actie: n => !n.trek && hk.v?.st === 'zit' && af(TOUW.x, TOUW.z) < 3.4 && Math.abs(hk.v.pos.x - HEI.x) < .95 && Math.abs(hk.v.pos.z - HEI.z) < 1.2 ? { tekst: 'Trek aan het touw', f: () => { n.trek = .001; geluid.klapper({ vol: .3, pan: 0, ver: .2 }, 9); } } : null,
  kort: n => !n || !vroeg() ? null : n.zit > 1 ? hk.v?.st === 'zit' ? 'Wacht tot hij tussen de stokjes loopt' : 'Blijf zitten en wacht op de haan' : 'Ga bij het touw zitten',
};

// ───── het weer dat bij een verhaal hoort, zolang het dezelfde dag is ─────
const OLIEWEER = { bew: .8, wind: .58, nat: .3, mist: .05, regen: 0 }, RUSTIG = { bew: .42, wind: .22, nat: .1, mist: 0, regen: 0 }; let dwingt = 0; function weerStap() {
  if (spel.film) return;
  const z = W.v().zij, f = z?.id !== 'olie' || W.v().uit ? 0 : z.s > 0 && z.s < 5 ? 1 : z.s > 5 ? 2 : 0; if (f && z['w' + f] === undefined && af(-1035, 150) < 400) z['w' + f] = G.S.dag; const aan = f && z['w' + f] === G.S.dag; if (aan) { G.weer.dwing = f === 1 ? OLIEWEER : RUSTIG; dwingt = 1; } else if (dwingt) { G.weer.dwing = null; dwingt = 0; }
}

// ───── vast op Vlierplaat: storm, een zeil in de luwte van het duin, en daarna ineens stilte ─────
const KAMP = { x: -266, z: -1723 }, DUIN = { x: -289, z: -1764 }, STEIGER = { x: -234, z: -1636 }, PLANK = [[-263, -1640.8], [-278, -1639.6], [-308, -1639.4]], N0 = 2.55; /* het zeil staat met zijn rug naar het noordwesten */ const kampPlek = (r, h) => ({ x: KAMP.x - Math.sin(N0 + h) * r, z: KAMP.z - Math.cos(N0 + h) * r });
PLEK['@kamp'] = () => ({ ...kampPlek(1.9, -.5), kijk: N0 }); PLEK['@kist'] = () => ({ ...kampPlek(.65, .31), kijk: N0 - .25, zit: .4 });
/* één lap doek, van twee stokken schuin naar de grond: hij hangt door, de wind duwt hem in, en er lopen plooien naar de hoeken */ const doekP = (u, v) => { const r = v * v; return [u * 2.7 - 1.2 + .05 * Math.sin(Math.PI * u) * (1 - r), Math.max(.015, 2.02 * Math.pow(1 - u, .85) - .13 * (1 - r) * (1 - u) - .1 * Math.sin(Math.PI * u) * (1 - .4 * r) + .016 * Math.sin(v * 9 + u * 7) * (1 - u) * (.3 + r) + .02 * Math.sin(v * 19 + 1.3) * u * (1 - u * .5) + .012 * Math.sin(u * 23 + v * 5) * Math.sin(Math.PI * u)), v * (1.42 + .05 * u + .03 * Math.sin(u * 9) * Math.abs(v))]; };
const zeil = () => { const N = 28, M = 26, T = [], K = [], ix = [], a = new THREE.Color('#6d7257'), b = new THREE.Color('#5b6147'), k = new THREE.Color(); for (const laag of [0, 1]) for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const u = i / N, v = j / M * 2 - 1, q = doekP(u, v); T.push(q[0], q[1] - laag * .006, q[2]); k.copy(a).lerp(b, .5 + .3 * Math.sin(v * 5 + u * 3) * Math.sin(u * 8 - v * 2) + .3 * u); if (laag) k.multiplyScalar(.82); K.push(k.r, k.g, k.b); }
  for (const laag of [0, 1]) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const o = laag * (N + 1) * (M + 1) + i * (M + 1) + j, V = [o, o + 1, o + M + 1, o + 1, o + M + 2, o + M + 1]; ix.push(...laag ? V.reverse() : V); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(ix); g.computeVertexNormals(); const D = [[g, '#fff']];
  /* zomen, naden, stokken en scheerlijnen */ const lijn = (f, n, r, kl) => { for (let i = 0; i < n; i++) D.push(mo.buis(f(i / n), f((i + 1) / n), r, kl)); }; lijn(t => doekP(0, t * 2 - 1), 12, .009, '#4f553d'); for (const v of [-1, -.34, .34, 1]) lijn(t => { const q = doekP(t, v); q[1] += .003; return q; }, 12, v * v === 1 ? .008 : .005, '#4f553d'); for (const q of [-1.42, 1.42]) { D.push([mo.cil, '#8a7552', [-1.2, 1.01, q], [0, 0, .03], [.026, 2.1, .026]], mo.buis([-1.22, 2.02, q], [-2.6, .02, q * 1.3], .006, '#d6cdb4'), [mo.cil, '#8a7552', [-2.6, .06, q * 1.3], [0, 0, .5], [.014, .2, .014]]); } return D; };
const planken = n => { const D = []; for (let i = 0; i < n; i++) D.push([mo.doos, ['#8b8272', '#9a8f7c', '#7d7567'][i], [1.44 + (i % 2) * .05, .06 + (i === 2 ? .05 : 0), [-.85, .8, 0][i]], [0, [.06, -.08, .02][i], .03], [.17, .045, [1.35, 1.5, 1.7][i]]]); return D; };
const lantaarn = () => { const D = [[mo.cil, '#2f3a34', [0, .03, 0], , [.075, .05, .075]], [mo.cil, '#2f3a34', [0, .26, 0], , [.06, .05, .06]], [mo.ring, '#3c4640', [0, .33, 0], , [.05, .05, .05]]]; for (let i = 0; i < 4; i++) D.push([mo.cil, '#2f3a34', [Math.cos(i * 1.571) * .06, .15, Math.sin(i * 1.571) * .06], , [.005, .22, .005]]); return D; };
const kist = () => bouw([[mo.doos, '#5f6b4c', [0, .19, 0], , [.78, .36, .44]], [mo.doos, '#6b7857', [0, .385, 0], , [.82, .035, .48]], ...[-.24, .24].map(x => [mo.doos, '#3f4838', [x, .2, 0], , [.05, .375, .455]]), ...[-.4, .4].map(x => [mo.doos, '#c9b98a', [x, .24, 0], , [.03, .04, .18]])]);
let kamp = null, vuurK = 0; function kampZet(z) { // z: hoe ver het verhaal is
  if (!kamp) { const y = loopHoogte(KAMP.x, KAMP.z), g = new THREE.Group(); g.position.set(KAMP.x, y, KAMP.z); g.rotation.y = N0 - Math.PI / 2; const a = new THREE.Group(), b = bouw([...lantaarn(), ...[[.24, .1], [.3, -.06], [.16, .22]].map(([x, q], i) => [mo.cil, ['#b8b4a8', '#a9a598', '#b8b4a8'][i], [x, .055, q], [i === 1 ? 1.57 : 0, 0, .3 * (i === 1)], [.037, .11, .037]])]), l = new THREE.Mesh(mo.bol, mk('vlam', () => new THREE.MeshBasicMaterial({ color: '#ffdf9a' }))), s = W.glansje(), k = kist(); const Z = bouw(zeil()), Pl = bouw(planken(3)); a.add(Z, Pl); b.position.set(-1.3, 0, .82); l.scale.set(.022, .045, .022); l.position.set(-1.3, .14, .82); s.position.set(-1.3, .17, .82); s.scale.set(.9, .9, 1); k.position.set(-.58, 0, .2); k.rotation.y = Math.PI / 2; g.add(a, b, l, s, k); scene.add(g); const vast_ = new THREE.Group(); vast_.position.copy(g.position); vast_.rotation.y = g.rotation.y; scene.add(vast_); kamp = { g, a, Pl, b, l, s, k, vast_ }; hard(g, [-.58, .2, .34], [-1.3, .82, .12]); hard(vast_, [1, -1, .6], [1, 0, .6], [1, 1, .6], [-1.2, -1.42, .1], [-1.2, 1.42, .1]);
    if (!eenmaal.lampjes) { eenmaal.lampjes = 1; const oud = G.W.lampjes; G.W.lampjes = function (x, zz, kk) { oud.call(this, x, zz, kk); lampNu(); }; } }
  kamp.a.visible = kamp.vast_.visible = z > 3 && z < 6; kamp.b.visible = z > 2 && z < 7; kamp.l.visible = kamp.s.visible = z > 3 && z < 6 && G.dag < .5;
}
/* de lantaarn leent een van de twee lichten van de straatlantaarns: op het eiland staan die toch niet */ function lampNu() { const p = G.W.lampen?.[1]; if (!p || !kamp?.l.visible || af(KAMP.x, KAMP.z) > 160) return; const c = Math.cos(kamp.g.rotation.y), s = Math.sin(kamp.g.rotation.y); p.position.set(KAMP.x - 1.3 * c + .82 * s, kamp.g.position.y + .5, KAMP.z + 1.3 * s + .82 * c); p.intensity = (5 + vuurK * .4) * cl((.5 - G.dag) * 4); }
const STORM = { bew: 1, regen: .55, wind: 1, nat: .9, plas: .4, mist: .12 }, KALM = { bew: .08, wind: .1, nat: .5, plas: .3, regen: 0, mist: 0 }, BUI = { bew: .75, wind: .62, regen: .05, nat: .2, plas: 0, mist: .04 }; let weerK = null;
function vastStap(dt) {
  const s = W.v(), z = s.zij?.id === 'vast' && !s.uit ? s.zij.s : -1; if (blijft.length) stormvogelWeg(z); const dE = af(-230, -1750), hier = z > 0 && z < 8 && dE < 1100; if (kamp || z > 1 && dE < 400) { if (z > 1 || s.zijaf?.vast) { kampZet(s.zijaf?.vast ? 9 : z); kamp.g.visible = dE < 420; } else kamp.g.visible = false; }
  if (spel.film) return; /* een filmpje regelt zijn eigen weer, en zet het daarna terug */ if (!hier) { if (weerK) { weerK = null; G.weer.dwing = null; } return; }
  /* het weer loopt langzaam naar wat er bij deze stap hoort */ const doelW = z === 1 ? cl((900 - dE) / 600) > .05 ? BUI : null : z < 5 ? STORM : KALM; if (doelW && !spel.pauze) { const w = G.weer; weerK ??= { bew: w.bew, regen: w.regen, wind: w.wind, nat: w.nat, plas: w.plas, mist: w.mist }; const k = Math.min(1, dt / (z === 1 ? 26 : 7)); for (const q in weerK) weerK[q] += (doelW[q] - weerK[q]) * k; G.weer.dwing = { ...weerK, onweer: z > 1 && z < 5 ? .15 : 0 }; }
  /* met dit weer vaart er niemand */ if (z > 1 && z < 6 && P.voertuig?.vaart && af(STEIGER.x, STEIGER.z) < 130 && Math.abs(P.voertuig.v ?? 0) < 6) { haak.uitstap?.(); G.meld('toast', '<b>De boot blijft liggen</b>Met deze golven vaart er niemand. Winston zit bij het duin.', '', 5000); }
}
const over = () => W.v().zij?.pl ?? [];
SOORT.hout = {
  stap(n) { if (!n.L) { if (af(-290, -1652) > 260) return; n.L = PLANK.map(([x, z], i) => { const w = over().includes(i); return { i, x, z, w, g: w ? null : neer(n, bouw([[mo.doos, ['#8b8272', '#9a8f7c', '#7d7567'][i], [0, .05, 0], [0, 0, .02], [1.5, .05, .19]], [mo.doos, '#5d564b', [.55, .078, .03], , [.03, .012, .03]], [mo.doos, '#5d564b', [-.6, .078, -.04], , [.03, .012, .03]]]), x, z, i * 1.1 + .3) }; }); }
    /* bij de laatste plank zit iets, in de luwte */ const r = n.L.filter(q => !q.w); if (r.length === 1 && !n.v) { const q = r[0], x = q.x + .1, z = q.z - .32; n.v = G.nieuweVogel(BY_ID['vaal-stormvogeltje'], { pos: new THREE.Vector3(x, vloer(x, z), z), soort: 'grond', gebied: 'strand' }, { vast: 1 }); n.v.mak = 0; n.v.kop = .5; n.v.regie = () => { const m = n.v.m; m.buk = 0; m.opDoel = -.1; m.nekDoel = .8; m.draaiDoel = Math.sin(n.t * .4) * .35; n.v.dein = -.012; return true; }; } },
  doel(n) { const L = n.L?.filter(q => !q.w); if (!L?.length) return null; const q = L.sort((a, b) => af(a.x, a.z) - af(b.x, b.z))[0]; return { x: q.x, z: q.z, naam: 'Een plank' }; },
  actie(n) { const L = n.L?.filter(q => !q.w), q = L?.find(q => af(q.x, q.z) < 2.6); if (!q) return null; const klaar = () => { q.w = true; const s = W.v(); (s.zij.pl ??= []).push(q.i); if (L.length > 1) { q.g.removeFromParent(); G.geluid.tik.goed(); G.bewaar(); G.meld('verhaal'); } else W.volgende(); }; return { tekst: 'Raap de plank op', f: () => L.length > 1 ? klaar() : rond(n.st.scene, klaar) }; },
  kort: () => { const n = 3 - over().length; return n === 3 ? null : `Zoek nog ${n === 1 ? 'één plank' : 'twee planken'} op het strand`; },
  ruim(n) { if (n.v) blijft.push({ v: n.v }); },
};
/* het stormvogeltje blijft zitten tot de wind gaat liggen, en vliegt dan laag de zee op */ const blijft = [], stormvogelWeg = z => { for (let i = blijft.length; i--;) { const v = blijft[i].v; if (v.klaar || z < 3 || z > 6 || af(v.pos.x, v.pos.z) > 300) { v.klaar = true; blijft.splice(i, 1); } else if (z > 4) { v.regie = () => false; v.opvliegen(true); blijft.splice(i, 1); } } };
SOORT.luister = {
  stap(n, dt) { if (!W.tijdGoed(n.st)) return; const d = af(DUIN.x, DUIN.z); if (n.af) return; n.tk = (n.tk ?? 1) - dt; if (n.tk < 0 && n.t > 4) { n.tk = rnd(1.1, 3); const id = ['koperwiek', 'koperwiek', 'koperwiek', 'koperwiek', 'kramsvogel', 'zanglijster'][Math.random() * 6 | 0], h = rnd(0, 6.28), r = rnd(12, 45), p = new THREE.Vector3(P.x + Math.cos(h) * r, P.y + rnd(18, 40), P.z + Math.sin(h) * r); G.klinkt({ sp: BY_ID[id], pos: p, afst: r, st: 'vlieg', m: { parent: 1 }, plek: { gebied: 'duin', soort: 'lucht' }, nachts: 1 }, 'r'); }
    n.bij = d < 9 ? (n.bij ?? 0) + (P.snel < .4 ? dt : 0) : n.bij; if (n.bij > 22) { n.af = 1; rond(n.st.scene); } },
  doel: n => n.bij > 0 && af(DUIN.x, DUIN.z) < 9 ? null : { ...DUIN, naam: 'Boven op het duin' },
  kort: n => n?.bij > 0 && af(DUIN.x, DUIN.z) < 9 ? 'Blijf staan en luister' : null,
};

// ───── iemand die 's nachts belt: drie telefoontjes, drie plekken, en een emmer ─────
const NACHTPLEK = { oehoe: { x: 1018, z: 1030.8, y: 19.83, naam: 'De rand van de groeve', kort: 'Kijk naar de rand van de groeve', van: 46 }, slechtvalk: { x: -909, z: 457, y: 7.36, naam: 'De lantaarn', kort: 'Kijk boven op de lantaarn', van: 24 } }, emmerPlek = () => mk('emmer', () => { const p = plek('wad'); return W.plekBij(p.x + 24, p.z + 1, 1, 1); });
/* een emmer op zijn kant, met een oude telefoon in een boterhamzakje erin. Het schermpje is het enige licht. ry: waar hij heen open ligt */ const emmervorm = (P, n = 30) => new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), n), emmerG = () => mk('emmervorm', () => [emmervorm([[0, 0], [.112, 0]]), emmervorm([[.114, 0], [.12, .012], [.146, .284]]), emmervorm([[.146, .284], [.153, .286], [.153, .296], [.143, .298], [.14, .29]]), emmervorm([[.14, .29], [.11, .014], [0, .012]])]);
function emmer(rechtop) { const g = new THREE.Group(), E = emmerG(), D = [[E[0], '#4e1814'], [E[1], '#7c2a22'], [E[2], '#8d352b'], [E[3], '#6a231c']]; for (let i = 0; i < 12; i++) { const a = Math.PI * i / 12, b = Math.PI * (i + 1) / 12, f = q => [Math.cos(q) * .156, .275 - Math.sin(q) * (rechtop ? .17 : .1), Math.sin(q) * .12]; D.push(mo.buis(f(a), f(b), .0035, '#b9b4a4')); } for (const k of [-1, 1]) D.push([mo.doos, '#b9b4a4', [k * .152, .272, 0], , [.012, .03, .03]]);
  /* de telefoon leunt tegen de bodem, met zijn schermpje naar de opening */ const b = bouw(D), f = new THREE.Group(), s = new THREE.Mesh(mo.doos, mk('scherm', () => new THREE.MeshBasicMaterial({ color: '#9fc4ea' }))), k = new THREE.Group(), V = (x, y) => new THREE.Vector3(x, y, 0).normalize(); s.scale.set(.042, .05, .003); s.position.set(0, .02, .0075); f.add(bouw([[mo.doos, '#23262a', [0, 0, 0], , [.052, .11, .014]]]), s); f.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), rechtop ? V(-1, .3) : V(-1, 1), rechtop ? V(.3, 1) : V(1, 1))); f.position.set(...rechtop ? [.01, .05, 0] : [-.035, .14, 0]); k.add(b, f); if (!rechtop) { k.rotation.set(0, 0, 1.53); k.position.set(.16, .147, 0); } g.add(k, vlek(.62, .5)); return hard(g, [0, 0, .1]); }
const stilNu = () => G.dag < .3 && !P.voertuig && !spel.praat && !spel.pauze && !spel.film && !spel.titel && !spel.samen && !W.v().uit && !belletje.bezig() && !belletje.wacht(), WIE9 = { naam: 'Onbekend nummer', nr: 4 }; let stilT = 0;
/* zo begint het: een donkere avond, en even niets te doen. Hooguit één keer per nacht */ function belStap(dt) {
  const s = W.v(); if (s.h < 6 || s.zij) { stilT = 0; return; } stilT = stilNu() ? stilT + dt : 0; if (stilT < 40 || s.belD === G.S.dag) return;
  if (W.vrij('stem')) { s.belD = G.S.dag; stilT = 0; belletje.bel(WIE9, BELT[1], af => { if (af && !W.v().zij) W.begin('stem'); }); }
  else if (s.k.stem === 'geheim' && s.zijaf?.stem && !s.belL && G.maand() > 4 && G.maand() < 8) { s.belL = 1; s.belD = G.S.dag; belletje.bel({ naam: 'Fenna', nr: 4 }, BELT[4]); }
}
SOORT.bel = {
  stap(n, dt) { n.r = stilNu() ? (n.r ?? 0) + dt : 0; if (n.r > 7 && !n.b) { n.b = 1; belletje.bel(WIE9, BELT[n.st.nr], af => { if (af) W.volgende(); else { n.b = 0; n.r = 0; } }); } },
  kort: () => belletje.bezig() ? 'Luister wie er belt' : null,
};
SOORT.oproep = {
  stap(n, dt) {
    if (!W.tijdGoed(n.st)) return; const w = n.st.wat, Q = NACHTPLEK[w]; if (!Q) { const e = emmerPlek(), d = af(e.x, e.z); if (!n.g) { if (d > 200) return; n.g = neer(n, emmer(), e.x, e.z, Math.atan2(P.z - e.z, e.x - P.x) - .5); } if (n.af) return; if (d < 60 && (n.tk = (n.tk ?? 2) - dt) < 0) { n.tk = rnd(1.3, 3.2); const m = G.maand(), [id, hoog] = greep(m < 4 || m > 11 ? [['smient', 1], ['smient', 1], ['wulp', 0], ['smient', 0]] : m < 5 ? [['zwarte-zee-eend', 1], ['zwarte-zee-eend', 1], ['wulp', 0]] : m < 6 ? [['rotgans', 1]] : m < 7 ? [['wulp', 1]] : m < 10 ? [['oeverloper', 1], ['groenpootruiter', 1], ['regenwulp', 1]] : [['koperwiek', 1], ['koperwiek', 1], ['zanglijster', 1]]), h = rnd(0, 6.28), r = hoog ? rnd(10, 40) : rnd(50, 120), p = new THREE.Vector3(P.x + Math.cos(h) * r, P.y + (hoog ? rnd(20, 45) : 0), P.z + Math.sin(h) * r); G.klinkt({ sp: BY_ID[id], pos: p, afst: r, st: hoog ? 'vlieg' : 'zit', m: { parent: 1 }, plek: { gebied: 'wad', soort: 'lucht' }, nachts: 1 }, 'r'); } n.bij = d < 7 ? (n.bij ?? 0) + (P.snel < .4 ? dt : 0) : n.bij ?? 0; if (n.bij > 13) { n.af = 1; rond(n.st.scene); } return; }
    const d = af(Q.x, Q.z); let v = n.v; if (!v) { if (d > 260) return; v = n.v = G.nieuweVogel(BY_ID[w], { pos: new THREE.Vector3(Q.x, Q.y, Q.z), soort: 'grond', gebied: G.zone(Q.x, Q.z) }, { vast: 1, kleed: '' }); v.mak = 0; v.kop = Math.atan2(-(P.z - Q.z), P.x - Q.x); v.regie = () => { const m = v.m; m.buk = 0; m.nekDoel = 0; m.opDoel = 0; m.draaiDoel = Math.sin(n.t * .37) * .9; v.dein = 0; return true; }; }
    if (n.af) return; if (w === 'oehoe' && d < 200 && (n.r = (n.r ?? 2) - dt) < 0) { n.r = rnd(7, 10); G.klinkt(v, 'z'); } if (kijktNaar(v) && d < 130) n.kijk = (n.kijk ?? 0) + dt; n.bij = d < Q.van ? (n.bij ?? 0) + dt : n.bij ?? 0; if ((n.kijk > 1.6 || n.bij > 22) && !spel.praat) { n.af = 1; rond(n.st.scene); }
  },
  doel(n) { const w = n.st.wat, Q = NACHTPLEK[w] ?? { ...emmerPlek(), naam: 'De Wierdijk' }, d = af(Q.x, Q.z); return { x: Q.x, z: Q.z, naam: Q.naam, stil: Q.van ? d < Q.van && (n.bij ?? 0) < 12 : d < 7 }; },
  kort(n) { if (!n || !W.tijdGoed(n.st)) return null; const Q = NACHTPLEK[n.st.wat]; return Q ? af(Q.x, Q.z) < Q.van + 30 ? Q.kort : null : n.bij > 0 ? 'Blijf staan en luister' : null; },
  ruim(n) { if (n.v) n.v.klaar = true; },
};
PLEK['@hek'] = () => { const p = W.mensPlek('harm', 'polder'), q = W.plekBij(p.x, p.z, 13, p.kijk + 2); return { ...q, kijk: Math.atan2(-(p.x - q.x), -(p.z - q.z)) + 1.9 }; };

// ───── wat er blijft staan: dat hangt af van wat je koos ─────
const bouwsel = {}; let bT = 0; function gevolg(dt) {
  const s = W.v(), z = s.zij?.id === 'korhaan' ? s.zij.s : -1, rust = s.k.haan === 'rust', m = G.maand(), lente = m > 2 && m < 6; /* hij danst zolang het verhaal loopt, en daarna alleen als jij hem liet zitten */
  if (nu?.k !== SOORT.net) { if (lente && vroeg() && !W.v().uit && (z > 0 && z < 6 || rust && (z > 5 || s.zijaf?.korhaan))) { if (hk.v || af(HEI.x, HEI.z) < 330) haanStap(dt, { schrik: 34, terug: z > 0 ? TERUG : 'Blijf achter het touw, dan komt hij zo weer.' }); } else if (hk.v) haanWeg(); }
  if ((bT -= dt) > 0) return; bT = .9; const zet = (k, aan, q, maak) => { if (aan && !bouwsel[k] && af(q.x, q.z) < 420) bouwsel[k] = maak(); if (bouwsel[k]) bouwsel[k].visible = !!aan; };
  zet('bord', rust && (z > 6 || s.zijaf?.korhaan) || nu?.gezet, BORD, bordNeer);
  const hek = s.zij?.id === 'stem' && s.zij.s === 6; if (hek || bouwsel.emmer) { const q = W.mensPlek('fenna', '@hek'); zet('emmer', hek, q, () => { const g = emmer(1); g.position.set(q.x - Math.sin(q.kijk) * .7, 0, q.z - Math.cos(q.kijk) * .7); g.position.y = loopHoogte(g.position.x, g.position.z); scene.add(g); return g; }); }
}

// ───── de lus ─────
function ruim() { if (!nu) return; nu.k.ruim?.(nu); for (const g of nu.los ?? []) { g.removeFromParent(); g.weg?.(); } nu = null; }
export function stap(dt) {
  if (!W) return; gevolg(dt); weerStap(); vastStap(dt); belStap(dt); stoot(); for (let i = nazwemmen.length; i--;) { const q = nazwemmen[i]; q.t += dt; for (const b of q.V) zeewaarts(b, dt, 20 + q.t); if (q.t > 70 || af(q.V[0].x, q.V[0].z) > 300) { for (const b of q.V) b.m.removeFromParent(); nazwemmen.splice(i, 1); } }
  const st = W.stapNu(), aan = st?.t === 'eigen' && !W.v().uit ? st : null; if (nu && nu.st !== aan) ruim(); if (!aan || !W.maandGoed(aan)) return; nu ??= { st: aan, k: SOORT[aan.soort], t: 0 }; if (spel.pauze) return; nu.t += dt; nu.k.stap(nu, dt);
}
export const doel = () => { if (!nu) return null; const q = nu.k.doel?.(nu), p = plek(nu.st.bij); if (q && af(q.x, q.z) < 330) return { ...q, soort: 'verhaal' }; return p && af(p.x, p.z) > 60 ? { x: p.x, z: p.z, naam: p.naam, soort: 'verhaal', stil: 1 } : null; };
export const actie = () => { const a = nu && !spel.praat && nu.k.actie?.(nu); return a ? { t: 'verhaal', ...a } : null; };
export const kort = st => SOORT[st.soort]?.kort?.(nu) ?? null;
/* voor gesprekken onderweg */ export const extra = { geraapt: () => op().length };
export function koppel(w) { W = w; }
export const test = { get nu() { return nu; }, SOORT, PLEK, vuil, doos, hk, bouwsel, HEI, KIJK, TOUW, TENT, BORD, PLANK, KAMP, get kamp() { return kamp; } };
