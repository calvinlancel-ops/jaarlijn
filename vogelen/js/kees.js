// Kees leren kennen: blikken trommels met brieven en foto's, gesprekken die mensen onthouden, en de man met de grijze jas die je net voor is.
import * as G from './game.js';
import * as V_ from './verhaal.js';
import * as L from './leven.js';
import { Mens } from './mens.js';
import { vloer, nat, zone, PLEKKEN, inZin } from './world.js';
import * as mo from './modellen.js';
import { richting } from './tips.js';
import { VONDST, VRAAG, OVER, VRIEND, KOUD, BRIEFRIET } from './keestekst.js';
const { THREE, P, scene, haak } = G, af = (a, b, c, d) => Math.hypot(a - c, b - d), plek = id => PLEKKEN.find(p => p.id === id);
export { VONDST };
// ───── vondsten ─────
export const heb = (s = V_.v()) => s.kv ??= {}, aantal = () => Object.keys(heb()).length;
export const kan = (id, s = V_.v()) => V_.voorbij('vijf', s) && (s.h >= VONDST[id].h || id === 'cafe' && s.h > 3 && s.k.grijs !== 2) && V_.open(VONDST[id].plek);
const bak = new Map(); export function waar(id) { if (!bak.has(id)) { const o = VONDST[id], p = plek(o.plek), i = Object.keys(VONDST).indexOf(id), k = V_.BLAD[o.plek] ? V_.kistPlek(o.plek) : { x: 1e6, z: 0 }; bak.set(id, V_.plekBij(p.x, p.z, 19 + i * 5 % 13, id === 'cafe' ? 2 : o.hoek, (x, z) => af(x, z, k.x, k.z) > 9 && (p.zones.includes(zone(x, z)) || o.plek === 'hut' || o.plek === 'rivier'))); } return bak.get(id); }
export const hint = id => { const o = VONDST[id], p = plek(o.plek), q = waar(id); return `Vanaf het midden van ${inZin(p)} zo’n ${Math.round(af(p.x, p.z, q.x, q.z) / .75 / 10) * 10} passen naar het ${richting(p.x, p.z, q.x, q.z)}.`; };
let stof; export function trommel(open) { // koektrommel op een afgezaagd paaltje
  const D = [[mo.cil, '#6a5438', [0, .2, 0], , [.17, .5, .17]], [mo.cil, '#b89a6a', [0, .452, 0], , [.165, .012, .165]], [mo.doos, '#2f5a7a', [0, .53, 0], , [.3, .15, .21]], [mo.doos, '#d8b45a', [0, .53, .1065], , [.2, .08, .004]], [mo.doos, '#d8b45a', [0, .53, -.1065], , [.2, .08, .004]], [mo.doos, '#2f5a7a', [0, .53, .109], , [.16, .05, .004]]];
  if (open) D.push([mo.doos, '#24465f', [.02, .03, .34], [.1, .5, 0], [.32, .035, .23]], [mo.doos, '#ece4cc', [.02, .61, 0], [.1, .3, .1], [.2, .012, .14]]); else D.push([mo.doos, '#24465f', [0, .617, 0], , [.32, .035, .23]], [mo.doos, '#d8b45a', [0, .637, 0], , [.12, .006, .08]]);
  const m = new THREE.Mesh(mo.bouw(D), stof ??= new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = true; const g = new THREE.Group(); g.add(m); return g;
}
export function pak(id) { const s = V_.v(); if (heb(s)[id]) return false; s.kv[id] = 1; G.geluid.tik.goed(); G.S.punten += 15; L.verdien(15, 'vondst van Kees'); G.bewaar(); G.meld('verhaal'); G.meld('vondst', id); return true; }

// ───── oude foto's: echte mensen uit het spel op een geschilderde achtergrond, daarna verkleurd ─────
const FOTO = {
  eerste: { lucht: .62, m: [[{ vast: 'kees', nr: 1, jas: '#5a5a3c', kijker: 1, haar: 1 }, -.35, 0, .5, 1], [{ vast: 'riet', nr: 6, jas: '#7a5a78', haar: 1 }, .75, -.5, -.3]], bg: 'hut' },
  stokjes: { lucht: .5, m: [[{ vast: 'kees', nr: 1, jas: '#5a5a3c', haar: 1 }, -.5, 0, .25], [{ vast: 'harm', nr: 0, jas: '#4c5a40', pet: '#3a5a34' }, .5, 0, -.2]], bg: 'polder' },
  meisje: { lucht: .55, m: [[{ vast: 'kees', nr: 1, jas: '#5a5a3c', pet: '#4c4a3a' }, -.35, 0, .5], [{ vast: 'samira', kind: 1, nr: 4, maat: .7, haar: 3, jas: '#a84a3a' }, .45, .25, -.4]], bg: 'duin' },
  cafe: { lucht: 0, m: [[{ vast: 'aa', nr: 2, jas: '#4a3a34' }, -1.15, -.3, .3], [{ vast: 'winston', nr: 3, jas: '#24405a' }, -.58, .1, .2], [{ vast: 'evert', nr: 0, jas: '#8d9094', haar: 1 }, 0, .3, 0], [{ vast: 'riet', nr: 6, jas: '#7a5a78' }, .6, 0, -.3], [{ vast: 'bb', nr: 0, jas: '#5a5038' }, 1.15, -.3, -.3]], bg: 'cafe', kras: 1 },
  leeg: { lucht: .48, m: [], bg: 'sneeuw' },
};
const klaar = new Map(); let RT = null;
export function foto(id) {
  if (klaar.has(id)) return klaar.get(id); const F = FOTO[id], W = 480, H = 360, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }), h = H * F.lucht;
  let zd = 7; const r = () => (zd = zd * 16807 % 2147483647) / 2147483647;
  if (F.bg === 'cafe') { x.fillStyle = '#4a4038'; x.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#544a40' : '#40372f'; x.fillRect(i * 56, 0, 54, 230); } x.fillStyle = '#2a241e'; x.fillRect(0, 232, W, 14); x.fillStyle = '#6a5c4a'; x.fillRect(0, 60, W, 8); for (let i = 0; i < 26; i++) { x.fillStyle = ['#8a8070', '#5a6050', '#a09078'][i % 3]; const g = 20 + r() * 16; x.fillRect(8 + i * 18.4, 60 - g, 9, g); } const l = x.createRadialGradient(240, 20, 10, 240, 40, 300); l.addColorStop(0, '#fff2d0a0'); l.addColorStop(1, '#fff2d000'); x.fillStyle = l; x.fillRect(0, 0, W, H); }
  else {
    const l = x.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#b8bcb8'); l.addColorStop(1, '#eeeade'); x.fillStyle = l; x.fillRect(0, 0, W, h + 2); const g = x.createLinearGradient(0, h, 0, H); g.addColorStop(0, F.bg === 'sneeuw' ? '#e6e6e2' : F.bg === 'duin' ? '#b8ac8a' : '#8a9068'); g.addColorStop(1, F.bg === 'sneeuw' ? '#c8c8c4' : F.bg === 'duin' ? '#a09470' : '#6a7048'); x.fillStyle = g; x.fillRect(0, h, W, H - h);
    if (F.bg === 'duin' || F.bg === 'sneeuw') { for (const [a, b, w, k] of F.bg === 'duin' ? [[120, 50, 190, '#a89c78'], [390, 36, 170, '#b0a480']] : [[300, 118, 230, '#f4f4f0'], [70, 40, 150, '#dcdcd8']]) { x.fillStyle = k; x.beginPath(); x.moveTo(a - w, h + 14); x.bezierCurveTo(a - w * .4, h - b * .2, a - w * .3, h - b, a, h - b); x.bezierCurveTo(a + w * .3, h - b, a + w * .5, h, a + w, h + 14); x.fill(); } }
    if (F.bg === 'sneeuw') { x.fillStyle = '#5a5650'; x.fillRect(306, h - 160, 6, 46); for (let i = 0; i < 160; i++) { x.fillStyle = '#fff'; x.fillRect(r() * W, r() * H, 2, 2); } }
    if (F.bg === 'polder') { for (let i = 0; i < 12; i++) { const q = h + 22 + r() * 60, k = r() * W; x.fillStyle = '#4a4436'; x.fillRect(k, q - 26, 2.5, 28); x.fillStyle = '#e8e4d4'; x.fillRect(k - 2, q - 28, 7, 5); } x.fillStyle = '#5a6048'; for (let i = 0; i < 9; i++) { const k = i * 58 + r() * 20; x.beginPath(); x.ellipse(k, h - 5, 16 + r() * 12, 9 + r() * 6, 0, 0, 7); x.fill(); } }
    if (F.bg === 'hut') { x.fillStyle = '#6a7850'; for (let i = 0; i < 90; i++) { const k = r() * W; x.fillRect(k, h - 34 - r() * 26, 2, 66); } x.fillStyle = '#5a4a38'; x.fillRect(196, h - 120, 200, 128); x.fillStyle = '#463a2c'; for (let i = 0; i < 9; i++) x.fillRect(196, h - 118 + i * 14, 200, 1.5); x.fillStyle = '#3a3026'; x.beginPath(); x.moveTo(182, h - 116); x.lineTo(296, h - 160); x.lineTo(410, h - 116); x.fill(); x.fillStyle = '#15120e'; x.fillRect(222, h - 84, 148, 22); }
    x.globalAlpha = .13; for (let i = 0; i < 1500; i++) { x.fillStyle = i % 2 ? '#fff' : '#2a2a18'; x.fillRect(r() * W, h + 6 + r() * (H - h), 1.4, 4); } x.globalAlpha = 1;
  }
  if (F.m.length) try {
    RT ??= new THREE.WebGLRenderTarget(W, H, { samples: 4 }); const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, W / H, .1, 30), z = new THREE.DirectionalLight(0xfff4e0, 3), M = []; S.add(new THREE.HemisphereLight(0xffffff, 0x9a8f74, 1.7), z); z.position.set(-2, 4, 4); const n = F.m.length > 2;
    for (const [o, a, b, ry, kijk] of F.m) { const m = new Mens({ tas: 0, schouder: 0, bril: 0, nu: 1, ...o }); m.position.set(a, 0, b); m.rotation.y = Math.PI + ry; m.kijkt = !!kijk; for (let i = 0; i < 12; i++) m.loop(.1, 0); m.vel.geometry = m.m.geo[0]; m.vel.material = m.mt[0]; if (m.bd) m.bd.visible = true; m.traverse(q => { q.frustumCulled = false; }); S.add(m); M.push(m); }
    cam.position.set(0, 1.35, n ? 4.6 : 4.3); cam.lookAt(0, n ? 1.25 : 1.1, 0); const R = G.ren, oud = R.getRenderTarget(), ck = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), sch = R.shadowMap.autoUpdate, tm = R.toneMapping; R.shadowMap.autoUpdate = false; R.setClearColor(0, 0); R.toneMapping = THREE.NoToneMapping; R.setRenderTarget(RT); R.clear(); R.render(S, cam); const px = new Uint8Array(W * H * 4); R.readRenderTargetPixels(RT, 0, 0, W, H, px); R.setRenderTarget(oud); R.setClearColor(ck, ca); R.shadowMap.autoUpdate = sch; R.toneMapping = tm;
    const d = x.getImageData(0, 0, W, H), D = d.data; for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) { const i = (y * W + q) * 4, j = ((H - 1 - y) * W + q) * 4, a = px[j + 3] / 255; if (a) for (let k = 0; k < 3; k++) D[i + k] = D[i + k] * (1 - a) + 255 * Math.min(1, px[j + k] / 255 / a) ** .4545 * a; } x.putImageData(d, 0, 0); for (const m of M) m.vel.skeleton.dispose();
  } catch (e) { console.warn(e); }
  const d = x.getImageData(0, 0, W, H), D = d.data; for (let i = 0; i < D.length; i += 4) { const q = i / 4, vx = (q % W) / W - .5, vy = (q / W | 0) / H - .5, vg = 1 - (vx * vx + vy * vy) * .75, l = ((D[i] * .3 + D[i + 1] * .59 + D[i + 2] * .11) * .86 + 26 + (r() - .5) * 20) * vg; D[i] = l * 1.05 + 9; D[i + 1] = l * .95 + 4; D[i + 2] = l * .76; } x.putImageData(d, 0, 0);
  if (F.kras) { x.strokeStyle = '#efe6d2'; x.lineWidth = 2.2; for (let i = 0; i < 26; i++) { x.beginPath(); x.moveTo(218 + r() * 14, 92 + r() * 52); x.lineTo(248 + r() * 14, 92 + r() * 52); x.stroke(); } }
  x.strokeStyle = '#fff6e018'; x.lineWidth = 1; for (let i = 0; i < 7; i++) { x.beginPath(); const a = r() * W; x.moveTo(a, 0); x.lineTo(a + r() * 60 - 30, H); x.stroke(); } const u = c.toDataURL('image/jpeg', .86); klaar.set(id, u); return u;
}

// ───── een gesprek zonder opdracht: ze weten nog wat je zei ─────
const mem = (id, s = V_.v()) => (s.m ??= {})[id] ??= { a: [], h: 0, d: 0, o: 0 };
export const vriend = (id, s = V_.v()) => (s.b[id] ?? 0) >= 3, koud = (id, s = V_.v()) => (s.b[id] ?? 0) <= -3;
export const gesprek = (id, los) => async (z, s) => {
  const m = mem(id, s), Q = VRAAG[id] ?? [], dag = G.S.dag; if (koud(id, s)) { await z.zeg(KOUD[id] ?? 'Een andere keer.'); return; }
  if (m.h < m.a.length && m.d < dag) { await z.zeg(Q[m.h][1][m.a[m.h]][3]); z.zet(() => { m.h++; }); } else await z.zeg(los);
  if (VRIEND[id] && vriend(id, s) && !m.vr) { const [t, geld, meld] = VRIEND[id]; await z.zeg(t); z.zet(() => { m.vr = 1; if (meld) { const n = G.nieuweMelding(4) ?? G.nieuweMelding(3); if (n) n.bekend = 1; else L.verdien(80, 'dank je wel'); } }); if (geld) z.geld(geld, 'van een vriend'); }
  if (id === 'riet' && s.kv?.riet && !s.k.brief && s.h < 6) await BRIEFRIET(z, s);
  const i = m.a.length; if (i < Q.length && (m.d < dag || !i)) { await z.zeg(Q[i][0]); const a = await z.kies(Q[i][1].map(q => q[0])), [, terug, band] = Q[i][1][a]; await z.zeg(terug); z.zet(() => { m.a.push(a); m.d = dag; }); if (band) z.band(id, band); return; }
  const O = typeof OVER[id] === 'function' ? OVER[id](s) : OVER[id]; if (!O) return; if (await z.kies([id === 'kees' ? 'Vertel eens iets over jezelf.' : 'Hoe was Kees eigenlijk?', 'Tot ziens!']) === 0) { await z.zeg(O[m.o % O.length]); z.zet(() => { m.o++; }); } else await z.zeg(vriend(id, s) ? 'Kom snel weer langs.' : 'Tot ziens.');
};

// ───── de man met de grijze jas: je ziet hem in de verte, en dan is hij weg ─────
export const EVERT = { vast: 'evert', nr: 1, jas: '#8d9094', pet: '#5c5f64', broek: '#3a3c40', bril: 1, tas: 0, schouder: 0, kijker: 1 };
let man = null, manT = 100, wT = 0; const weg = () => { man?.m.removeFromParent(); man = null; };
function verschijn() { // op afstand, bij iets van Kees dat jij nog niet hebt
  const s = V_.v(), D = [...Object.keys(V_.BLAD).filter(id => !s.bl[id]).map(id => V_.kistPlek(id)), ...Object.keys(VONDST).filter(id => !heb(s)[id] && kan(id, s)).map(waar)].map(q => [af(q.x, q.z, P.x, P.z), q]).filter(q => q[0] > 28 && q[0] < 85).sort((a, b) => a[0] - b[0])[0]; if (!D) return; const q = D[1], h0 = Math.atan2(q.x - P.x, q.z - P.z);
  for (let i = 0; i < 20; i++) { const h = h0 + (i % 2 ? 1 : -1) * i * .05, r = D[0] + 9, x = P.x + Math.sin(h) * r, z = P.z + Math.cos(h) * r; if (nat(x, z) || G.W.botst(x, z, .5, vloer(x, z)) || !G.W.zicht(P, new THREE.Vector3(x, vloer(x, z) + 1.6, z))) continue; const m = new Mens(EVERT); m.position.set(x, vloer(x, z), z); m.rotation.y = h; m.kijkt = true; scene.add(m); man = { m, x, z, h: h, t: 0, v: 0 }; manT = 300 + Math.random() * 240; if (!s.k.gezien) { s.k.gezien = 1; G.meld('toast', '<b>Je wordt bekeken</b>Verderop staat een man in een grijze jas.'); G.meld('dagboek', 'Er stond een man in een grijze jas naar me te kijken. Toen ik dichterbij kwam, liep hij weg.'); } return; }
}
export function stap(dt) {
  const s = G.S.verhaal; if (!s || G.spel.film) return; if ((wT -= dt) < 0) { wT = 1; const mag = (s.k.grijs || !s.k.gezien && V_.voorbij('harm1', s)) && !s.k.evert && s.h < 5 && !s.uit; /* vóór het kasteel zie je hem één keer, en weet je nog niet wie het is */ if (man && !mag) weg(); if (!man && mag && (manT -= 1) < 0 && !P.voertuig && !G.spel.praat && G.dag > .3 && G.uit.g !== 'warmte') verschijn(); }
  if (!man) return; const q = man, d = af(q.x, q.z, P.x, P.z); q.t += dt; let v = 0; if (q.loopt || q.t > 7 || d < 34) { q.loopt = 1; if (q.t > 1 || d < 34) q.m.kijkt = false; v = d < 26 ? 3.4 : 1.5; const uit = Math.atan2(q.x - P.x, q.z - P.z); let goed = false; for (const k of [0, .4, -.4, .9, -.9, 1.5, -1.5]) { const h = uit + k + (q.bij ?? 0), x = q.x + Math.sin(h) * .9, z = q.z + Math.cos(h) * .9; if (!nat(x, z) && !G.W.botst(x, z, .35, vloer(x, z))) { q.h += Math.atan2(Math.sin(h - q.h), Math.cos(h - q.h)) * Math.min(1, dt * 4); q.x += Math.sin(q.h) * v * dt; q.z += Math.cos(q.h) * v * dt; goed = true; break; } } if (!goed) v = 0; const e = q.h + Math.PI - q.m.rotation.y; q.m.rotation.y += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, dt * 5); }
  q.m.position.set(q.x, vloer(q.x, q.z), q.z); q.m.loop(dt, v); if (q.loopt && (d > 105 || q.t > 14 && !G.W.zicht(P, new THREE.Vector3(q.x, q.m.position.y + 1.4, q.z)) && d > 40 || q.t > 90)) weg();
}
export const test = { verschijn, get man() { return man; }, weg, mem };
