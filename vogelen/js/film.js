// Het openingsfilmpje: de brief van Kees, een reis over het land en de hut in de mist. Een halve minuut, overslaan mag altijd.
import * as G from './game.js';
import * as muziek from './muziek.js';
import * as stem from './stem.js';
import { grond, vloer, PLEKKEN } from './world.js';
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
const el = () => document.getElementById('film');
export function start(klaar) {
  if (nu) return; const L = scenes(), was = { x: P.x, z: P.z, kijk: P.yaw, uur: S.uur, dag: S.dag, dwing: G.weer.dwing }; haak.uitstap?.(); if (G.uit.g !== 'oog') G.pak('oog'); spel.film = true; spel.pauze = false; nu = { L, i: -1, t: 0, was, klaar, T: 0, dicht: 0 }; document.body.classList.add('infilm');
  const e = el(); e.hidden = false; e.innerHTML = `<div class="f-balk b"></div><div class="f-balk o"></div><div class="f-zwart"></div><div class="f-brief"><p>${BRIEF.split('').map(c => c === '\n' ? '<br>' : `<span>${c}</span>`).join('')}</p></div><p class="f-onder" aria-live="polite"></p><div class="f-naam"><b>Het boekje van Kees</b><span>Soortenjager</span></div><button class="over">Sla over</button>`; e.querySelector('.over').onclick = eind; volgende(); setTimeout(() => nu && muziek.speel('film', true), 350); setTimeout(() => nu && stem.zeg(BRIEF.replace(/\n+/g, ' '), 'Kees', 1), 900);
}
function volgende() { const n = nu; n.i++; n.t = 0; if (n.i >= n.L.length) { eind(); return; } const [, uur, weer, , tekst] = n.L[n.i], e = el(); G.weer.dwing = weer; S.uur = uur; const { van } = n.L[n.i][3](0); P.x = van[0]; P.z = van[2]; P.gy = undefined; G.verstrijk(0); G.filmPlek(); e.classList.toggle('metbrief', n.i === 0); const o = e.querySelector('.f-onder'); o.textContent = tekst; if (tekst) { stem.zeg(tekst, 'Kees', 1); } e.classList.toggle('titel', false); }
function eind() { const n = nu; if (!n) return; nu = null; stem.zwijg(); muziek.stop(3); const e = el(); e.classList.add('weg'); G.weer.dwing = n.was.dwing ?? null; S.dag = n.was.dag; S.uur = n.was.uur; spel.film = false; document.body.classList.remove('infilm'); G.reis({ x: n.was.x, z: n.was.z, kijk: n.was.kijk }, 0); S.film = 1; G.bewaar(); setTimeout(() => { e.hidden = true; e.className = ''; e.innerHTML = ''; }, 900); n.klaar?.(); }
haak.film = dt => { const n = nu; if (!n) return; n.t += dt; n.T += dt; const [d] = n.L[n.i], e = el(), z = e.querySelector('.f-zwart'); z.style.opacity = Math.max(1 - ss(0, .7, n.t), n.i < n.L.length - 1 ? ss(d - .5, d, n.t) : 0); if (n.i === 0) { const L = e.querySelectorAll('.f-brief span'), k = rustig ? 1e4 : n.t * 23; for (let i = n.letters ?? 0; i < L.length && i < k; i++) { L[i].className = 'v'; n.letters = i + 1; } } if (n.i === n.L.length - 1 && n.t > 4.2) e.classList.add('titel'); if (n.t >= d) volgende(); };
const kijk = new THREE.Vector3(); haak.filmCam = cam => { const n = nu; if (!n) return; const [d, , , f] = n.L[n.i], { van, naar } = f(rustig ? .5 : Math.min(1, n.t / d)); P.x = van[0]; P.z = van[2]; P.y = van[1]; cam.position.set(...van); cam.up.set(0, 1, 0); cam.lookAt(kijk.set(...naar)); cam.fov = cam.aspect < 1 ? 66 : 48; cam.near = .12; P.yaw = cam.rotation.y; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
