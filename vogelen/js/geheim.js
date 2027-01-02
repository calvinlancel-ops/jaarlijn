// Een zeldzame vogel die jij als eerste vindt. Meld je hem, dan staat er morgen honderd man. Zwijg je, dan vindt de helft je een held en de helft een egoïst.
import * as G from './game.js';
import * as A from './groepsapp.js';
import { inZin } from './world.js';
import { klein } from './dagboek.js';
const { P, PLEKKEN, BY_ID, haak } = G, af = (a, b, c, d) => Math.hypot(a - c, b - d), hf = t => t.startsWith('ij') ? 'IJ' + t.slice(2) : t[0].toUpperCase() + t.slice(1), kies = L => L[Math.random() * L.length | 0], nu = () => G.S.dag * 24 + G.S.uur;
export const lijst = () => Array.isArray(G.S.geheim) ? G.S.geheim : G.S.geheim = [];
export const roem = () => G.S.roem ??= { held: 0, ego: 0, gul: 0 };
const zoekM = q => G.meldingen.find(m => m.sp.id === q.id && af(m.x, m.z, q.x, q.z) < 60);
// open keuze: nog niet verteld en niet beloofd te zwijgen
export const open = () => lijst().find(q => q.k === 'open' && q.tot > nu()) ?? null;
G.op('soort', (sp, p, hoe) => {
  if (sp.z < 4 || hoe === 'gehoord' || sp.id === 'sneeuwuil' || G.vogels.some(q => q.sp === sp && q.verhaal)) return; /* in een zijverhaal hoort die keuze bij het verhaal zelf */ let v = null, d = 400; for (const q of G.vogels) if (q.sp === sp) { const e = q.pos.distanceTo(G.cam.position); if (e < d) { d = e; v = q; } } let m = G.meldingen.find(q => q.sp === sp && af(q.x, q.z, P.x, P.z) < 420);
  if (m?.bekend || G.S.rivaal?.nu?.id === sp.id) { setTimeout(() => A.reageer(sp, hoe), 6000); return; } // iedereen weet het al
  if (!m) { if (!v) return; const pl = PLEKKEN.reduce((a, b) => af(a.x, a.z, v.pos.x, v.pos.z) < af(b.x, b.z, v.pos.x, v.pos.z) ? a : b), k = v.plek; m = { sp, pl, plek: { ...k, pos: v.pos.clone() }, x: v.pos.x, z: v.pos.z, tot: nu() + 20, van: nu(), n: 1, zin: 'op de plek waar jij hem vond', nacht: !sp.ti.includes('d'), v }; if (k.soort === 'lucht') m.plek.soort = 'grond'; G.meldingen.unshift(m); }
  m.tot = Math.max(m.tot, nu() + 14); lijst().unshift({ id: sp.id, x: +m.x.toFixed(1), z: +m.z.toFixed(1), pl: m.pl.id, d: G.S.dag, u: nu(), tot: m.tot, k: 'open', f: 0 }); while (lijst().length > 12) lijst().pop(); G.bewaar(); setTimeout(() => G.meld('geheim', sp, m), 6500);
});
export function vertel(q = open()) { // in de groep: iedereen weet het
  if (!q) return; const s = BY_ID[q.id], n = klein(s.naam), m = zoekM(q), pl = PLEKKEN.find(p => p.id === q.pl), laat = q.k === 'stil'; q.k = 'gemeld'; q.op = nu(); q.f = 0; roem().gul++; if (m) { m.bekend = 1; m.wie = 'jou'; m.tot = Math.max(m.tot, (G.S.dag + 1) * 24 + 17); q.tot = m.tot; }
  A.plaats({ w: 'ik', t: `${hf(n)} bij ${inZin(pl)}! ${laat ? 'Hij zit er al even. Ik wilde hem rust geven.' : 'Hij zit er nu.'}`, f: s.id, eigen: 1, ...(m ? { m: s.id } : {}) });
  A.gesprek([['wies', 'NEE'], ['wies', 'NEEEE echt?! Ik kom NU'], ['bram', s.z > 4 ? 'Ik bel af voor morgen. Ik bel alles af.' : 'Morgenvroeg sta ik er. Met statief.'], ['noor', `Geweldige vondst. ${s.d.gev ? `Pas ${s.d.gev} keer aanvaard in Nederland.` : 'Echt heel zeldzaam hier.'}`], ['samira', 'Dan zet ik morgen vast linten. Auto’s niet in de berm, mensen.'], ['harm', 'Daar gaat de rust.']], 3); G.bewaar(); }
export function zwijg(q = open()) { if (!q) return; const m = zoekM(q); q.k = 'stil'; q.op = nu(); if (m) { m.tot = Math.max(m.tot, nu()) + 40; q.tot = m.tot; } G.meld('dagboek', `Een ${klein(BY_ID[q.id].naam)} gevonden en er met niemand over gepraat.`); G.bewaar(); }
haak.appdoe = d => { if (d === 'vertel') vertel(lijst().find(q => q.k === 'stil')); else if (d === 'held') roem().held++; else if (d === 'zwijg') zwijg(); };
// hoeveel mensen staan er nu? Vroeg in de ochtend druppelen ze binnen, tegen de avond is iedereen weer weg
export function drukte(m) { const q = lijst().find(q => q.k === 'gemeld' && q.id === m.sp.id && af(q.x, q.z, m.x, m.z) < 60); if (!q) return 0; const dg = Math.floor(q.op / 24), u = G.S.uur; if (G.S.dag === dg) return u > (q.op % 24) + 1 && u < 21 ? .12 : 0; const k = u < 6.5 || u > 20 ? 0 : Math.min(1, .35 + (u - 6.5) / 2.5, (20 - u) / 2); return k * (G.S.dag === dg + 1 ? 1 : .45); }
let wT = 3; function stap(dt) {
  if ((wT -= dt) > 0 || !G.S || G.spel.titel) return; wT = 3; const u = nu(); for (const q of lijst()) {
    const s = BY_ID[q.id], n = s && klein(s.naam), pl = PLEKKEN.find(p => p.id === q.pl); if (!s || !pl) continue;
    if (q.k === 'open' && u > q.tot) { q.k = 'stil'; q.op = q.u; }
    if (q.k === 'gemeld') { if (q.f < 1 && G.S.dag > Math.floor(q.op / 24) && G.S.uur > 8) { q.f = 1; A.gesprek([['joris', `Honderd man bij ${inZin(pl)}. Voor één vogel. Ik telde er drie met hetzelfde petje.`], ['bram', 'Allemaal volgers van mij.'], ['wies', 'Ik heb hem!! Ik heb gehuild. Een beetje.'], ['riet', 'Mooi dat je het deelde. Zo houd je mensen aan het kijken.'], ['harm', 'Er staat een auto in mijn sloot.']], 5, 'reactie'); } if (q.f === 1 && !zoekM(q) && u > q.tot) { q.f = 2; A.gesprek([[kies(['tomas', 'sjoerd']), 'Weg. Ik kwam net aan.'], ['joris', 'Klassiek.']], 5); } continue; }
    if (q.k !== 'stil') continue;
    if (q.f < 1 && u > q.op + 9 && G.S.uur > 9 && G.S.uur < 21) { q.f = 1; A.gesprek([['wies', `Ik zag je bij ${inZin(pl)} staan. Je keek zo geheimzinnig. Zat daar iets?`]], 5); A.stuur(10, null, () => A.keuzes([['Niets bijzonders', [['wies', 'Hmmm.']]], [`Een ${n}. Ga maar kijken`, [], 'vertel'], ['Dat vertel ik je later', [['wies', 'Ik haat dit.'], ['joris', 'Ik vind dit spannend.']]]])); }
    else if (q.f < 2 && u > q.tot + 3 && G.S.uur > 8 && G.S.uur < 22) { q.f = 2; const R = roem(); A.gesprek([['noor', `Er ligt een veer van een ${n} bij ${inZin(pl)}. Die vogel heeft daar dus gezeten. Wist iemand dat?`]], 4); A.stuur(11, null, () => A.keuzes([['Ja. Ik wilde hem rust gunnen', [['riet', 'Goed zo. Kees had hetzelfde gedaan.'], ['bram', 'Pardon?! Honderd mensen hadden die willen zien.'], ['samira', 'Hij heeft in alle rust kunnen eten. Dank je.'], ['sjoerd', 'Dertig jaar wacht ik op die soort. DERTIG.'], ['harm', 'En geen auto in mijn sloot. Held.'], ['wies', 'Dus je loog tegen mij.']], 'biecht'], ['Nee, geen idee', [['noor', 'Jammer. Had ik graag geweten.'], ['joris', 'Ik vind dit een verdacht antwoord.']]]])); void R; } } }
const oudDoe = haak.appdoe; haak.appdoe = d => { if (d === 'biecht') { const R = roem(); R.held++; R.ego++; G.meld('dagboek', 'Verteld dat ik een zeldzame vogel had verzwegen. De helft vond het mooi, de andere helft niet.'); } else oudDoe(d); };
// wat mensen onderweg over je zeggen
export function praatje() { const R = G.S.roem, L = []; if (!R) return null; if (R.ego) L.push('Jij bent toch van die vogel die je verzweeg? Nou. Van mij hoor je ook niets. Vooruit, voor één keer.', 'Ik heb gehoord dat jij je mond kunt houden. Dat vind ik wel wat waard.', 'Egoïst, zei Sjoerd. Ik zeg: slim. Die vogel had rust nodig.'); if (R.gul) L.push('Dankzij jou heb ik die zeldzaamheid ook gezien. Mijn dag kon niet meer stuk.', 'Jij was toch degene die het meldde? Ik stond op rij vier. Ik zag een staart. Prachtig.'); return L.length && Math.random() < .5 ? kies(L) : null; }
haak.roemPraat = praatje; G.op('beeld', dt => { if (!G.spel.pauze) stap(dt); }); export const test = { stap: () => { wT = 0; stap(1); }, zoekM };
