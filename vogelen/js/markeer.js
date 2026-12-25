// Een speldje zetten: op de plek waar je naar kijkt, of op de vogel die net wegschiet. Dan loopt het mee tot hij landt. Je ziet het in beeld, op de minikaart en op de grote kaart.
import * as G from './game.js';
import { grond, peil } from './world.js';
const { P, cam, spel, THREE } = G, V = () => new THREE.Vector3(), a = V(), b = V(), MAX = 4;
export const lijst = () => Array.isArray(G.S.speld) ? G.S.speld : G.S.speld = [];
const inBeeld = (x, y, z) => { b.set(x, y, z).project(cam); return b.z < 1 ? [b.x, b.y, Math.hypot(b.x * cam.aspect, b.y)] : null; };
let volgt = null; // de vogel waar het laatste speldje nog aan vastzit
function vogelIn() { // wie bedoel je? Eerst wie wegvliegt, dan wie je bekijkt
  let k = null, w = .8; for (const v of G.vogels) { if (!v.m.visible || v.st === 'zit') continue; const d = v.pos.distanceTo(cam.position); if (d > 220) continue; const s = inBeeld(v.pos.x, v.pos.y, v.pos.z); if (!s || s[2] + d / 600 > w) continue; w = s[2] + d / 600; k = v; } if (k) return k; const d = G.doelwit; return d?.m.parent && d.scherm?.voor && Math.hypot(d.scherm.x * cam.aspect, d.scherm.y) < .4 ? d : null; }
function punt() { // anders de plek in het midden van je beeld
  cam.getWorldDirection(a); let r = 2; for (; r < 900; r += Math.max(.5, r * .02)) if (cam.position.y + a.y * r < Math.max(grond(cam.position.x + a.x * r, cam.position.z + a.z * r), peil(cam.position.x + a.x * r, cam.position.z + a.z * r) ?? -9)) break; if (r >= 900) r = 160; b.copy(cam.position).addScaledVector(a, r); const n = G.W.vrij(cam.position, b); return n < .98 ? b.lerpVectors(cam.position, b.clone(), n) : b; }
export function zet() {
  if (spel.praat || spel.film) return null; const L = lijst(); for (let i = 0; i < L.length; i++) { const q = L[i], s = inBeeld(q.x, q.y + .5, q.z); if (s && s[2] < .09) { weg(i); return 'weg'; } }
  const v = vogelIn(), p = v ? v.pos : punt(), q = { x: +p.x.toFixed(1), y: +p.y.toFixed(1), z: +p.z.toFixed(1), t: G.klok(), d: G.S.dag, n: v ? v.sp.cm < 17 ? 'Klein vogeltje' : v.sp.cm < 36 ? 'Vogel' : 'Grote vogel' : 'Jouw speldje' }; if (v && G.gezien(v.sp.id)) q.n = v.sp.naam; L.push(q); while (L.length > MAX) L.shift(); volgt = v && v.st !== 'zit' ? { v, q, t: 0 } : null; G.geluid.tik.klik(); return v ? 'vogel' : 'plek'; }
export function weg(i) { const q = lijst().splice(i, 1)[0]; if (volgt?.q === q) volgt = null; G.bewaar(); }
let doek = null; const E = [];
export function stap(dt) {
  if (!G.S || spel.titel) return; const L = lijst(); if (!L.length && !E.length) return; doek ??= document.getElementById('hud');
  if (volgt) { const { v, q } = volgt; volgt.t += dt; if (!v.m.parent || v.klaar || volgt.t > 40) volgt = null; else { const d = v.pos.distanceTo(cam.position); if (d > 260 || (volgt.zT = (volgt.zT ?? 0) - dt) < 0 && (volgt.zT = .4, !G.W.zicht(cam.position, v.pos, v.plek?.boom))) volgt = null; /* uit zicht: hier zag je hem voor het laatst */ else { q.x = v.pos.x; q.y = v.pos.y; q.z = v.pos.z; if (v.st === 'zit') volgt = null; } } }
  while (E.length > L.length) E.pop().remove(); while (E.length < L.length) { const e = document.createElement('div'); e.className = 'speld'; e.innerHTML = '<svg viewBox="0 0 24 32" aria-hidden="true"><path d="M12 31C10 24 2 19 2 11.500a10 10 0 0 1 20 0C22 19 14 24 12 31z"/><circle cx="12" cy="11.500" r="4"/></svg><b></b>'; doek.append(e); E.push(e); }
  for (let i = L.length; i--;) { const q = L[i], e = E[i], d = Math.hypot(q.x - P.x, q.z - P.z); if (d < 3.2 && !volgt) { (q.w ??= 0); if ((q.w += dt) > 1.2) { weg(i); continue; } } if (q.d < G.S.dag - 3) { weg(i); continue; } const s = inBeeld(q.x, q.y + .35, q.z); if (!s || Math.abs(s[0]) > 1.05 || Math.abs(s[1]) > 1.1) { e.style.opacity = 0; continue; } e.style.opacity = d < 14 ? Math.max(0, (d - 2) / 12) : 1; e.style.transform = `translate(${((s[0] * .5 + .5) * innerWidth).toFixed(1)}px,${((.5 - s[1] * .5) * innerHeight).toFixed(1)}px)`; const t = d < 950 ? Math.round(d) + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km'; if (e.lastChild.textContent !== t) e.lastChild.textContent = t; }
}
G.op('beeld', stap);
