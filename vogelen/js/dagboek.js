// Jouw dagen: wat je meemaakt wordt bijgehouden en als dagboek opgeschreven. En de lijst met alle berichten.
import * as G from './game.js';
import { GEBIED, inZin } from './world.js';
const { P, PLEKKEN, BY_ID, SPECIES } = G, S = () => G.S;
import { EIGEN } from './species.js'; // "wilde eend", maar "Turkse tortel"
export const klein = s => s.split(' ').map(w => EIGEN.test(w) ? w : w.toLowerCase()).join(' '); const rij = L => L.length < 2 ? L[0] ?? '' : L.slice(0, -1).join(', ') + ' en ' + L.at(-1), keus = (d, n, L) => L[(d * 7 + n * 13) % L.length];
const plekNaam = id => { const p = PLEKKEN.find(p => p.id === id); return p && inZin(p); };
const naamVan = id => { const n = BY_ID[id]?.naam ?? ''; return n && klein(n); };
export const nu = () => { const L = S().dagboek ??= []; let d = L.at(-1); if (d?.d !== S().dag) { d = { d: S().dag, u: +S().uur.toFixed(1), nw: [], pl: [], x: [], km: 0 }; L.push(d); if (L.length > 160) L.shift(); } return d; };
const zin = (t, max = 6) => { const d = nu(); if (d.x.length < max && !d.x.includes(t)) d.x.push(t); };
G.op('soort', (sp, p, hoe) => { const d = nu(); if (!d.nw.some(q => q[0] === sp.id)) d.nw.push([sp.id, hoe === 'gehoord' ? 1 : 0, G.zone(P.x, P.z)]); });
G.op('foto', r => { if (!r.beter) return; const d = nu(); if (!d.f || r.ster >= d.f[1]) d.f = [r.sp.id, r.ster]; });
G.op('ring', v => zin(`Een ${naamVan(v.sp.id)} droeg een ring. ${v.ring.code} stond erop, uit ${v.ring.waar}.`));
G.op('toren', t => zin(`${t.naam} beklommen. Wat een uitzicht.`)); G.op('regenboog', () => zin('Er stond een regenboog.'));
G.op('trekeind', t => { if (t.n > 20) zin(`Een grote trekdag: ${t.n.toLocaleString('nl')} vogels geteld van ${Object.keys(t.S).length === 1 ? 'één soort' : Object.keys(t.S).length + ' soorten'}.`); });
G.op('klus', (w, k) => { if (w === 'klaar') zin(`Klus gedaan: ${k.titel[0].toLowerCase() + k.titel.slice(1)}.`); }); G.op('blad', id => { const p = PLEKKEN.find(q => q.id === id); if (p) zin(`Een bladzijde van Kees opengemaakt: die over ${inZin(p)}.`); });
G.op('dagboek', t => zin(t, 9)); G.op('ontdekt', p => { const d = nu(); if (!(d.on ??= []).includes(p.id)) d.on.push(p.id); });
let t = 0, lx = null, lz = 0; export function stap(dt) {
  if ((t -= dt) > 0) return; t = 1; const d = nu(); if (lx !== null) { const a = Math.hypot(P.x - lx, P.z - lz); if (a < 45) d.km += a; } lx = P.x; lz = P.z; if (G.weer.regen > .25) d.r = (d.r ?? 0) + 1; if (G.weer.mist > .45) d.m = (d.m ?? 0) + 1;
  let b = null, bd = 170; for (const p of PLEKKEN) { const a = Math.hypot(p.x - P.x, p.z - P.z); if (a < bd) { bd = a; b = p; } } if (b && !d.pl.includes(b.id) && d.pl.length < 8) d.pl.push(b.id); d.e = +S().uur.toFixed(1);
}
const maand = d => (2 + Math.floor((d - 1) / 2)) % 12, datum = d => `${(d - 1) % 2 * 15 + 1} ${G.MAAND[maand(d)]}`, tijd = u => `${u | 0}.${String((u % 1) * 60 | 0).padStart(2, '0')}`;
export function tekst(d) {
  const k = d.d, Z = [], pl = d.pl.map(plekNaam).filter(Boolean), gez = d.nw.filter(q => !q[1]), geh = d.nw.filter(q => q[1]), dg = d.u < 6 ? 'nog in het donker' : d.u < 9 ? 'vroeg' : d.u < 13 ? 'in de loop van de ochtend' : d.u < 18 ? 'pas ’s middags' : '’s avonds';
  if (pl.length) Z.push(keus(k, 1, [`Vandaag naar ${rij(pl)}`, `Op pad bij ${rij(pl)}`, `Naar ${rij(pl)}`]) + `, ${dg} begonnen.`); else Z.push(`${dg[0].toUpperCase() + dg.slice(1)} op pad.`);
  if (d.on?.length) { const O = d.on.map(plekNaam).filter(Boolean); Z.push(O.length === pl.length ? 'Ik was er nog nooit geweest.' : `Voor het eerst bij ${rij(O)}.`); }
  if ((d.r ?? 0) > 60) Z.push(keus(k, 2, ['Het regende flink.', 'Nat geworden.', 'Veel regen.'])); else if ((d.m ?? 0) > 60) Z.push(keus(k, 3, ['Mist, je zag geen hand voor ogen.', 'Alles zat in de mist.'])); if (d.km > 2500) Z.push(`Zo’n ${Math.round(d.km / 1000)} kilometer onderweg geweest.`);
  if (gez.length) { const w = GEBIED[gez[0][2]], N = gez.slice(0, 7).map(q => naamVan(q[0])); Z.push(gez.length === 1 ? keus(k, 4, [`Mijn eerste ${N[0]}!`, `Eindelijk een ${N[0]} gezien.`, `Een ${N[0]}. Nieuw voor mij.`]) : `${gez.length} nieuwe soorten: ${rij(gez.length > 7 ? [...N, 'nog ' + (gez.length - 7)] : N)}.`); const z = gez.map(q => BY_ID[q[0]]).filter(s => s?.z > 3); if (z.length) Z.push(`Zo’n ${naamVan(z[0].id)} zie je in Nederland bijna nooit. Mijn hart bonkte.`); else if (w && gez.length === 1) Z.push(`Hij zat in het gebied ${w.toLowerCase()}.`); }
  if (geh.length) Z.push(`Alleen gehoord: ${rij(geh.map(q => naamVan(q[0])))}.`); if (d.f && d.f[1] > 2) Z.push(d.f[1] === 5 ? `De foto van de ${naamVan(d.f[0])} is de mooiste die ik kan maken.` : `Een mooie foto gemaakt van een ${naamVan(d.f[0])}.`); Z.push(...d.x);
  if (!d.nw.length && !d.x.length && !d.f) Z.push(keus(k, 5, ['Niets nieuws, wel genoten.', 'Een rustige dag.', 'Gewoon gekeken. Dat is ook wat waard.'])); return Z.join(' ');
}
const leeg = d => !d.nw.length && !d.x.length && !d.f && d.km < 120 && d.d !== S().dag;
export function html(esc, prent, n = 12) { nu(); const L = (S().dagboek ?? []).filter(d => !leeg(d)).reverse(); return `<div class="dagen">${L.slice(0, n).map(d => { const id = d.f?.[0] ?? d.nw.find(q => !q[1])?.[0] ?? d.nw[0]?.[0], sp = BY_ID[id], f = d.f && S().soorten[id]?.foto; return `<article class="dag"><h3>${datum(d.d)}<small>dag ${d.d}${d.e && d.e - d.u > .3 ? `, ${tijd(d.u)} tot ${tijd(d.e)}` : ''}</small></h3>${sp ? `<img class="${f ? 'fo' : ''}" ${f ? `src="${f}"` : prent(sp)} alt="${esc(sp.naam)}">` : ''}<p>${esc(tekst(d))}</p></article>`; }).join('')}</div>${L.length > n ? `<div class="rij"><button class="lijn" data-meer="${n + 20}">Oudere dagen</button></div>` : ''}`; }
// ───── berichten ─────
let ongelezen = 0; const kaal = h => { const e = document.createElement('div'); e.innerHTML = h.replace(/<span class="ster".*?aria-label="(\d) van 5 sterren".*?<\/span>/g, ' $1 van 5 sterren. ').replace(/<br>/g, ' '); const b = e.querySelector('b'), k = b?.textContent ?? ''; b?.remove(); return [k, e.textContent.trim()]; };
/* alles wat in beeld komt, kun je nalezen. Ongelezen is het pas als het over jou gaat en je het niet hebt kunnen zien */ export function bericht(h, ms) { if (ms < 3000) return; const [k, t] = kaal(h), L = S().berichten ??= []; if (!k && !t || L[0]?.k === k && L[0]?.t === t) return; const b = { d: S().dag, u: +S().uur.toFixed(2), k, t }; L.unshift(b); if (L.length > 40) L.pop(); return b; }
export const gemist = b => { if (b && !b.n && S().berichten?.includes(b)) { b.n = 1; ongelezen++; } };
export const nieuw = () => ongelezen, gelezen = () => { ongelezen = 0; for (const b of S().berichten ?? []) delete b.n; };
export const lijst = esc => { const L = S().berichten ?? []; let vd = 0; return L.length ? L.map(b => { const kop = b.d !== vd ? `<h3>${b.d === S().dag ? 'Vandaag' : datum(b.d)}</h3>` : ''; vd = b.d; return `${kop}<div class="plek bericht ${b.n ? 'nieuw' : ''}"><div><b>${esc(b.k)}</b><small>${esc(b.t)}</small></div><span class="klein">${tijd(b.u)}</span></div>`; }).join('') : '<p>Nog geen berichten. Alles wat even in beeld komt, kun je hier rustig nalezen.</p>'; };
