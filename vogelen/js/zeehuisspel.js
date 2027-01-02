// Je eigen huisje aan zee: sparen, kopen, slapen met de zee op de achtergrond, en 's ochtends door de telescoop kijken wat er langs trekt. Alles wat je vanuit het huisje ziet komt op je huislijst.
import * as THREE from '../vendor/three.module.min.js';
import * as G from './game.js';
import * as L from './leven.js';
import { bouw, doos, cil } from './modellen.js';
import { grond } from './world.js';
import { PLEK, DEUR, BORD, KIJKER, BED } from './zeehuis.js';
import { ZUID } from './zuidland.js';
import * as App from './groepsapp.js';
const { P, haak, spel } = G, af = (a, b, c, d) => Math.hypot(a - c, b - d), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), huis = () => G.W?.binnen?.L.find(e => e.id === 'zeehuis'), D90 = Math.PI / 2;
export const PRIJS = L.WINKEL.find(w => w.id === 'zeehuis').prijs, mijn = () => !!G.S.spul.zeehuis, VOOR = { x: PLEK.x + 5.7, z: PLEK.z + 1, kijk: D90, naam: 'Je huisje' };
/** { l: { soort: dag }, n: nachten, zei } */ export const st = () => G.S.zeehuis ??= { l: {}, n: 0 };
const X = a => PLEK.x + a, Z = b => PLEK.z + b, inHuis = () => G.W?.binnen?.nu?.id === 'zeehuis', opVlonder = () => P.x < X(-3.6) && P.x > X(-6.3) && Math.abs(P.z - PLEK.z) < 2.9;
/** sta je in je eigen huisje of op de vlonder? */ export const thuis = () => mijn() && !ZUID.aan && (inHuis() || opVlonder());
// ───── de huislijst ─────
haak.ziet = sp => { if (!thuis() || sp.exoot) return; const s = st(); if (s.l[sp.id]) return; s.l[sp.id] = G.S.dag; const n = Object.keys(s.l).length; G.bewaar(); if (n === 1) G.meld('toast', `<b>${sp.naam}, de eerste op je huislijst</b>Alles wat je vanuit je huisje ziet komt op deze lijst. Hij ligt op de werktafel.`, 'goed', 7000); else if (n % 10 === 0) G.meld('toast', `<b>Huislijst: ${n} soorten</b>${sp.naam} is de nieuwste.`, 'goed', 5000); };
// ───── de foto's aan de muur: je eigen beste platen ─────
let lijst = null, sleutel = ''; const PL = [[-.05, 1.86], [.53, 1.86], [1.11, 1.86], [1.69, 1.86], [-.05, 1.42], [.53, 1.42], [1.11, 1.42], [1.69, 1.42]];
function fotos(e) { const S = Object.entries(G.S.soorten).filter(([, q]) => typeof q.foto === 'string').sort((a, b) => (b[1].ster ?? 0) - (a[1].ster ?? 0) || (b[1].dag ?? 0) - (a[1].dag ?? 0)).slice(0, PL.length), k = S.map(([i, q]) => i + q.ster).join(); if (lijst && k === sleutel) return; sleutel = k; if (lijst) { lijst.removeFromParent(); lijst.traverse(m => { m.geometry?.dispose(); m.material?.map?.dispose(); if (m.material?.map) m.material.dispose(); }); } lijst = new THREE.Group(); e.g.add(lijst); const zz = 3.1 - .08 - .04, K = [];
  const blad = (x, y, b, h, teken) => { const c = document.createElement('canvas'); c.width = 384; c.height = Math.round(384 * h / b); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshLambertMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .32 })); m.position.set(x, y, zz - .012); m.rotation.y = Math.PI; lijst.add(m); const q = c.getContext('2d'); q.fillStyle = '#efe9da'; q.fillRect(0, 0, c.width, c.height); teken(q, c, () => { t.needsUpdate = true; }); };
  S.forEach(([id, q], i) => { const [x, y] = PL[i]; K.push([doos, i % 3 === 1 ? '#3a2a1c' : '#8a6640', [x, y, zz], , [.5, .385, .018]]); blad(x, y, .46, .345, (c, d, klaar) => { const im = new Image(); im.onload = () => { const s = Math.max(d.width / im.width, d.height / im.height); c.drawImage(im, (d.width - im.width * s) / 2, (d.height - im.height * s) / 2, im.width * s, im.height * s); klaar(); }; im.src = q.foto; }); });
  if (S.length < 3) { const [x, y] = PL[S.length]; blad(x, y - .02, .3, .2, (c, d, klaar) => { c.fillStyle = '#4a4436'; c.font = 'italic 46px Georgia, serif'; c.textAlign = 'center'; for (const [i, t] of ['Hier komen', 'je beste', 'vogelfoto’s'].entries()) c.fillText(t, d.width / 2, 78 + i * 58); klaar(); }); K.push([doos, '#c8402c', [x, y + .07, zz - .02], , [.016, .016, .012]]); }
  const m = new THREE.Mesh(bouw(K), new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; lijst.add(m); }
G.op('foto', () => { sleutel = '?'; });
// ───── te koop ─────
let bordje = null; function zetBord(W) { const x = X(BORD.x), z = Z(BORD.z), y = grond(x, z), c = document.createElement('canvas'); c.width = 512; c.height = 384; const q = c.getContext('2d'); q.fillStyle = '#f2ead6'; q.fillRect(0, 0, 512, 384); q.textAlign = 'center'; q.fillStyle = '#a3261c'; q.font = '700 84px Georgia, serif'; q.fillText('TE KOOP', 256, 104); q.fillStyle = '#3a3226'; q.font = '36px Georgia, serif'; for (const [i, t] of ['Vissershuisje met kachel', 'Uitzicht zit erbij', L.euro(PRIJS)].entries()) { if (i === 2) q.font = '700 56px Georgia, serif'; q.fillText(t, 256, 178 + i * 62 + (i === 2 ? 16 : 0), 480); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; bordje = new THREE.Group(); const hout = new THREE.Mesh(bouw([[doos, '#6d5236', [0, .7, -.52], , [.08, 1.7, .08]], [doos, '#6d5236', [0, .7, .52], , [.08, 1.7, .08]], [doos, '#7c6042', [0, 1.58, 0], , [.24, .05, 1.3]], [doos, '#8a7050', [0, 1.14, 0], , [.035, .78, 1.02]]]), new THREE.MeshLambertMaterial({ vertexColors: true })), vel = new THREE.Mesh(new THREE.PlaneGeometry(.98, .735), new THREE.MeshLambertMaterial({ map: t })); vel.position.set(.02, 1.14, 0); vel.rotation.y = D90; hout.castShadow = hout.receiveShadow = true; bordje.add(hout, vel); bordje.position.set(x, y, z); bordje.rotation.y = -.25; W.g.add(bordje); }
// ───── de deur, het vuur en de lamp ─────
let op = 0, dicht = 1, vuur = null, lamp = null, rook = 0, appT = 30;
function gloed(e) { const M = k => new THREE.MeshBasicMaterial({ color: k, toneMapped: false }); vuur = new THREE.Mesh(new THREE.PlaneGeometry(.22, .2), M(0xff8a30)); vuur.position.set(e.vuur[0], e.vuur[1], e.vuur[2]); vuur.rotation.y = -D90; lamp = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), M(0xffe2a8)); lamp.scale.y = 1.5; lamp.position.set(...e.lamp); e.g.add(vuur, lamp); }
function stap(dt) {
  const W = G.W, e = huis(); if (!e || !G.S) return; const d = af(PLEK.x, PLEK.z, P.x, P.z), m = mijn();
  if (m && !rook) { rook = 1; (W.pijpen ??= []).push(e.rook); } if (!m && !bordje) zetBord(W); if (bordje) bordje.visible = !m && d < 260;
  if (!m && !st().zei && !ZUID.aan && (appT -= dt) < 0) { appT = 20; if (G.S.ontdekt?.haven && G.S.geld >= PRIJS * .4 && !spel.praat) { st().zei = 1; App.stuur(2, { w: 'joris', jij: 'huisje', t: `Dat zwarte huisje in Zilt staat te koop, pal naast de strekdam. ${L.euro(PRIJS)}. Met een raam recht op zee. Als je nog ergens voor wilt sparen…` }); G.bewaar(); } }
  if (d > 60) return; if (!vuur) gloed(e); /* van binnen kijk je door schoon glas: geen zon die erin spiegelt, alleen druppels als het regent */ { const kijkt = inHuis() && G.uit.g !== 'oog'; e.glas.visible = !inHuis() || G.weer.regen > .05 && !kijkt; e.roeden.visible = e.scoop.visible = !kijkt; } if (d < 14) fotos(e);
  { const koud = G.maand() > 9 || G.maand() < 5 || G.dag < .25, f = .8 + .2 * Math.sin(spelT * 11) * Math.sin(spelT * 7.3); spelT += dt; vuur.visible = m && koud; vuur.material.color.setRGB(1.5 * f, .55 * f * f, .12 * f); lamp.visible = m && G.dag < .35; }
  const dx = P.x - X(3.6), dz = P.z - Z(1), bij = Math.abs(dz) < 1.1 && Math.abs(dx) < 1.75, wil = m && bij && !P.voertuig ? 1 : 0, was = op; op += cl(wil - op, -dt * 2.2, dt * 2.6); if (wil && dicht && op > .05) { dicht = 0; G.geluid.tik.deur?.(); } if (!wil && op < .04) dicht = 1; if (op !== was || op) { const u = op * op * (3 - 2 * op); e.deurblad.rotation.y = u * 1.78; } if (op < .55) W.los.push({ x: X(3.6), z: Z(1), c: 1, s: 0, hx: .07, hz: .5, y0: e.y - 1, y1: e.y + 2.1 }); }
let spelT = 0;
{ const oud = haak.verhaal; haak.verhaal = dt => { oud?.(dt); stap(dt); }; }
// ───── wat je er kunt doen ─────
export function kijk() { P.x = X(KIJKER.x + .68); P.z = Z(KIJKER.z); P.yaw = D90; P.pitch = -.01; P.vx = P.vz = 0; P.naar = null; G.pak('scope'); }
/** zet je wakker voor het raam */ export function wek(naar) { naar(); P.x = X(-1.38); P.z = Z(.34); P.yaw = D90; P.pitch = -.03; st().n++; G.bewaar(); const w = G.waterstand(), n = Object.keys(st().l).length; setTimeout(() => G.meld('toast', `<b>Goedemorgen</b>${w.zin[0].toUpperCase() + w.zin.slice(1)}. ${n ? `Op je huislijst ${n === 1 ? 'staat 1 soort' : `staan ${n} soorten`}.` : 'De telescoop staat voor het raam.'}`, '', 6000), 2600); }
let scherm = null; export const metScherm = f => { scherm = f; };
{ const oud = haak.verhaalActie; haak.verhaalActie = () => { const a = oud?.(); if (a || spel.praat || P.voertuig || ZUID.aan || G.uit.g !== 'oog' || af(PLEK.x, PLEK.z, P.x, P.z) > 12) return a; const wat = (tekst, f) => ({ t: 'verhaal', tekst, f });
  if (!mijn()) return af(X(BORD.x), Z(BORD.z), P.x, P.z) < 2.6 || Math.abs(P.z - Z(1)) < 1.4 && P.x > X(3.6) && P.x < X(5.6) ? wat('Bekijk wat het huisje kost', () => scherm?.koop()) : null;
  if (!inHuis()) return null; if (P.x < X(-1.5) && P.z > Z(-1.6) && P.z < Z(-.35)) return wat('Lees je huislijst', () => scherm?.lijst()); if (af(X(KIJKER.x), Z(KIJKER.z), P.x, P.z) < 1.3) return wat('Kijk door de telescoop', kijk); if (Math.abs(P.x - X(BED.x)) < 1.25 && P.z < Z(BED.z + 1.35)) return wat('Ga slapen', () => scherm?.slaap()); return null; }; }
// ───── vroege ochtend: er trekt altijd wel iets langs ─────
haak.vroegeZee = () => thuis() && G.S.uur > 4.5 && G.S.uur < 10.5;
export const test = { get op() { return op; }, get bord() { return bordje; }, get foto() { return lijst; } };
