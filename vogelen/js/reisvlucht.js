// Reizen van bovenaf: het beeld springt in twee stappen omhoog, vliegt over het land, gaat door een wolk en zakt boven de nieuwe plek weer naar beneden, tot in je eigen hoofd.
import * as G from './game.js';
import { grond } from './world.js';
import { zing } from './audio.js'; import * as voorraad from './voorraad.js'; import { aankomst, aankStap, aangekomen } from './lui.js';
const { P, S, spel, cam } = G, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, hoek = a => Math.atan2(Math.sin(a), Math.cos(a)), rustig = matchMedia('(prefers-reduced-motion:reduce)').matches;
let nu = null; export const bezig = () => !!nu, mag = () => !rustig && S.opties.vlucht !== false;
const zet = (x, y, z, pitch, yaw, fov) => { cam.position.set(x, y, z); cam.rotation.set(pitch, yaw, 0, 'YXZ'); cam.fov = fov; cam.near = y > 90 ? 6 : .3; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }, NEER = -Math.PI / 2 + .0001;
const zoef = (k = 1) => { try { zing(k > 0 ? 'n420:.05 n900:.1 n1600:.09 n700:.08' : 'n1500:.05 n800:.1 n380:.14', .55); } catch { } };
// twee lagen damp, één keer getekend: rafelige wolkenrand die op je af komt
let doek = null; const kleur = () => { const d = .16 + .84 * G.dag; return [232, 238, 244].map(c => Math.round(c * d)).join(','); };
function damp() {
  if (!doek) { doek = document.createElement('div'); doek.className = 'wolk'; for (const zaad of [3, 11]) { const w = 320, h = 180, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = x.createImageData(w, h), r = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7 + zaad * 74.7) * 43758.5453; return s - Math.floor(s); }, n = (a, b) => { const i = Math.floor(a), j = Math.floor(b), u = sm(a - i), v = sm(b - j); return mix(mix(r(i, j), r(i + 1, j), u), mix(r(i, j + 1), r(i + 1, j + 1), u), v); };
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0, k = .5, f = zaad > 5 ? .02 : .032; for (let o = 0; o < 6; o++) { s += n(i * f, j * f * 1.2) * k; k *= .52; f *= 2.07; } const l = 226 + s * 30, q = (j * w + i) * 4; d.data[q] = l; d.data[q + 1] = l + 4; d.data[q + 2] = l + 8; d.data[q + 3] = 255 * sm((s - .36) / .3); } x.putImageData(d, 0, 0); doek.append(c); } }
  doek.style.filter = G.dag < .8 ? `brightness(${(.16 + .84 * G.dag).toFixed(2)})` : ''; return doek; }
// doel: { x, z } waar je heen gaat. wissel() zet je echt neer, terwijl de wolk voor het beeld hangt. e is het naambord, klaar() komt als je er staat
export function vlieg(doel, e, wissel, klaar) {
  G.vooruitNaar(doel.x, doel.z);
  const x0 = P.x, z0 = P.z, dx = doel.x - x0, dz = doel.z - z0, D = Math.hypot(dx, dz) || 1, top = cl(D * .5, 230, 900), mid = Math.min(150, top * .4), rx = dx / D, rz = dz / D, vlak = Math.min(D * .5, top * .95), g0 = Math.max(0, grond(x0, z0)), scheef = G.cam.aspect < 1 ? 1.25 : 1;
  const L = [ // [duur, beeld(u), geluid]
    [.5, u => zet(x0, g0 + mix(17, 23, sm(u)), z0, NEER, 0, 56), 1], [.5, u => zet(x0, g0 + mix(mid, mid * 1.16, sm(u)), z0, NEER, 0, 50), 1],
    [1.05, u => { const w = u * u * (1.6 - .6 * u); zet(x0 + rx * vlak * w, (top + 60 * sm(u)) * scheef, z0 + rz * vlak * w, NEER, 0, 46); if (u > .62) wolk((u - .62) / .33); }, 1],
    [.3, () => { if (!nu.om) { nu.om = 1; wolk(1); nu.wacht = 2; } }, 0],
    [1.1, u => { const w = 1 - (1 - u) * (1 - u) * (1 + .6 * u); zet(nu.x - rx * vlak * (1 - w), (top + 60 * sm(1 - u)) * scheef, nu.z - rz * vlak * (1 - w), NEER, 0, 46); wolk(1 - u / .36); }, 0],
    [.5, u => zet(nu.x, nu.g + mix(mid * 1.16, mid, sm(u)), nu.z, NEER, 0, 50), -1], [.45, u => zet(nu.x, nu.g + mix(23, 17, sm(u)), nu.z, NEER, 0, 56), -1],
    [.55, u => { const v = nu.eind, k = u * u * (3 - 2 * u), h = k * k; zet(mix(nu.x, v.x, k), mix(nu.g + 13, v.y, Math.sqrt(k) * .25 + k * .75), mix(nu.z, v.z, k), mix(NEER, v.p, h), hoek(v.w) * h, mix(56, v.f, k)); }, -1]];
  const doek = damp(), wolk = k => { k = cl(k); doek.style.opacity = k ? 1 : 0; doek.style.background = `rgba(${kleur()},${k * k})`; [...doek.children].forEach((c, i) => { c.style.opacity = Math.min(1, k * (i ? 1.8 : 1.3)); c.style.transform = `scale(${1.15 + (i ? .5 : 1.1) * k}) rotate(${(i ? -3 : 4) * k}deg)`; }); }; e.prepend(doek);
  nu = { i: 0, t: 0, rek: 1.7, v: performance.now(), x: doel.x, z: doel.z, g: 0, e, klaar }; e.classList.add('lucht'); wolk(0); e.hidden = false; spel.pauze = true; document.body.classList.add('inlucht'); if (G.uit.g !== 'oog') G.pak('oog'); spel.hoog = 1.5 + top / 420; G.verlicht(); if (G.nabeeld) G.nabeeld.nieuw = true; zoef();
  const omzet = () => { spel.camera = null; wissel(); aankomst(G.scene, cam, G.ren); nu.prog = 3; spel.pauze = true; nu.x = P.x; nu.z = P.z; nu.g = Math.max(0, grond(P.x, P.z)); nu.eind = { x: cam.position.x, y: cam.position.y, z: cam.position.z, p: cam.rotation.x, w: cam.rotation.y, f: cam.fov }; spel.camera = stap; e.classList.add('aan'); };
  const stap = () => { const q = nu; if (!q) return; const n = performance.now(), echt = (n - q.v) / 1000, dt = Math.min(.05, echt), nog = q.om ? aankStap() : 0; q.v = n; if (q.wacht) { if (--q.wacht === 0) { omzet(); q.v = performance.now(); } return; } if (q.i === 3 && q.om && q.rek > 0 && voorraad.nabij()) { voorraad.meteen(55); q.rek -= (performance.now() - n) / 1000 + .006; L[3][1](0); return; } if (q.i === 3 && nog && q.prog > 0) { q.prog -= echt; L[3][1](0); return; } /* in de wolk is er niets te zien: tijd om de vogels van deze plek af te maken */ q.t += dt; while (q.i < L.length && q.t >= L[q.i][0]) { q.t -= L[q.i][0]; if (q.i === 3 && !q.om) { q.om = 1; omzet(); } q.i++; if (q.i < L.length) { if (L[q.i][2]) { zoef(L[q.i][2]); if (G.nabeeld) G.nabeeld.nieuw = true; } if (q.i === 5) e.classList.remove('aan'); } } if (q.i >= L.length) { uit(); return; } L[q.i][1](q.t / L[q.i][0]); };
  nu.over = () => { if (nu && !nu.om) { nu.om = 1; omzet(); } uit(); }; stap(); spel.camera = stap;
}
function uit() { const q = nu; if (!q) return; nu = null; aangekomen(); spel.camera = null; spel.hoog = 0; if (G.nabeeld) G.nabeeld.nieuw = true; G.verlicht(); document.body.classList.remove('inlucht'); q.e.classList.remove('aan'); damp().style.opacity = 0; spel.pauze = false; setTimeout(() => { if (!nu) { q.e.hidden = true; q.e.classList.remove('lucht'); } }, 420); q.klaar?.(); }
export const over = () => { if (!nu) return false; nu.over(); return true; };
addEventListener('keydown', e => { if (nu && ['Space', 'Escape', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); over(); } else if (nu) e.stopImmediatePropagation(); }, true); addEventListener('pointerdown', e => { if (nu) { e.preventDefault(); e.stopImmediatePropagation(); over(); } }, true);
