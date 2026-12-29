// De rode draad: in welke cirkel zoek je, wie belt je daarover, en wat als je er niet uitkomt? De teksten staan in beltekst.js.
import * as G from './game.js';
import * as W from './verhaal.js';
import * as belletje from './belletje.js';
import { BEL, DAAR, GRIJS, HULP, HULPSOORT } from './beltekst.js';
const { P, spel, PLEKKEN } = G, af = (q, x = P.x, z = P.z) => Math.hypot(q.x - x, q.z - z), plek = id => PLEKKEN.find(p => p.id === id);

// ───── de gele cirkel op de kaart: hierbinnen moet je zijn ─────
let K = null; const scheef = (q, id, r) => { let h = 7; for (const c of id) h = h * 31 + c.charCodeAt(0) | 0; const a = (h >>> 0) % 628 / 100; return { x: q.x + Math.cos(a) * r * .45, z: q.z + Math.sin(a) * r * .45, r }; }; // het midden is net niet de plek zelf: zoeken doe je zelf
export function kring() {
  const st = W.stapNu(); if (!st || W.v().uit || !W.maandGoed(st)) return K = null; const zet = (q, r) => K = K?.id === st.id && K.r === r && af(K, q.x, q.z) < 1 ? K : { x: q.x, z: q.z, r, id: st.id };
  if (st.t === 'vogel') { const p = plek(st.plek), g = W.zoekGast(st.plek); if (g?.plek.soort === 'lucht') return zet(p, 110); /* boven zee of het meer: de cirkel blijft waar jij kunt staan */ const q = g && W.tijdGoed(st) && g.st === 'zit' ? g.pos : null; if (!q) return K?.id === st.id && K.r < 100 && g ? K : zet(p, 110); if (K?.id === st.id && K.r < 100 && af(K, q.x, q.z) < K.r * .9) return K; /* hij zit er nog in: laat de cirkel staan */ const h = Math.random() * 6.28; return K = { x: q.x + Math.cos(h) * 24, z: q.z + Math.sin(h) * 24, r: 55, id: st.id }; }
  if (st.t === 'spoor') return zet(scheef(W.spoorPlek(st.i), st.id, 48), 48); if (st.t === 'bewijs') return zet(scheef(W.bewijsPlek(st.i), st.id, 48), 48); if (st.id === 'sneeuwuil') return zet(scheef(W.uilPlek(), st.id, 60), 60);
  if (['soorten', 'tel', 'foto', 'uil', 'nacht', 'dier'].includes(st.t)) { const p = st.bij ? plek(st.bij) : W.naarPlek(st); return p ? zet(p, 160) : K = null; } return K = null;
}
export const binnen = (k = kring()) => !!k && af(k) < k.r;

// welke vogels van je lijstje zitten hier nu?
let hierT = -9, hierL = ''; export function hier() { const t = performance.now(); if (t - hierT < 5000) return hierL; hierT = t; const L = W.wieZoek().filter(o => !o.af && o.p && af(o.p) < 300).slice(0, 3).map(o => o.q.naam.toLowerCase()); return hierL = L.length ? L.length > 1 ? L.slice(0, -1).join(', ') + ' of ' + L.at(-1) : L[0] : ''; }

// ───── telefoontjes ─────
export const laatste = () => W.v().gesp?.id === W.stapNu()?.id ? W.v().gesp : null;
function stuur(L, id) { const [wie, ...t] = typeof L === 'function' ? L(W.v()) : L, m = W.MENSEN[wie]; W.v().gesp = { id, naam: m.naam, t }; belletje.bel({ naam: m.naam, nr: m.nr }, t); }
let T = 0, vorig = '';
export function stap(dt) {
  belletje.stap(dt); if ((T += dt) < 1) return; const d = T; T = 0; const s = W.v(), st = W.stapNu(), id = st?.id ?? ''; if (id !== vorig) { vorig = id; belletje.weg(); }
  if (!st || s.uit || W.zijNu() || spel.pauze || spel.praat || spel.film || spel.titel) return; const q = s.ld?.id === id ? s.ld : s.ld = { id, t: 0, u: 0, n: 0 }, B = s.bel ??= {}; q.u += d; if (belletje.bezig() || belletje.wacht() || !W.maandGoed(st)) return;
  if (s.k.gezien && !B.grijs && !W.voorbij('leeg') && q.u > 3) { B.grijs = 1; return stuur(GRIJS, id); }
  if (BEL[id] && !B[id] && q.u > 2) { B[id] = 1; return stuur(BEL[id], id); }
  if (DAAR[id] && !B['d' + id] && af(plek(st.plek)) < 170) { B['d' + id] = 1; return stuur(DAAR[id], id); }
  const zoek = st.t === 'vogel', bij = zoek && W.tijdGoed(st) && af(plek(st.plek)) < 260; if (bij) q.t += d; const L = HULP[id] ?? (HULPSOORT[st.t] ? [HULPSOORT[st.t]] : null), h = L?.[q.n]; if (h && (zoek ? q.t > [80, 170][q.n] : q.u > ({ praat: 260, soorten: 420 }[st.t] ?? 240))) { q.n++; stuur(h, id); }
}
export const test = { get K() { return K; }, bel: belletje };
