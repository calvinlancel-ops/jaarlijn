// De veldgids: kenmerken noteren door de kijker, bladeren, vergelijken en zelf op naam brengen. En het verzamelboek dat inkleurt.
import * as G from './game.js';
import { plaatje } from './birdmodel.js';
import { GEBIED } from './world.js';
import { PUNTEN, ZELDZAAM } from './species.js';
const { SPECIES, BY_ID, uit, P } = G;

export const GROEPEN = [
  ['eend', 'Eenden', ['eend']], ['gans', 'Ganzen en zwanen', ['gans', 'zwaan']], ['fuut', 'Futen, duikers en aalscholvers', ['fuut', '#aalscholver', '#kuifaalscholver', '#dwergaalscholver']],
  ['reiger', 'Reigers en ooievaars', ['reiger']], ['roof', 'Roofvogels en valken', ['roof']], ['uil', 'Uilen en nachtzwaluw', ['uil', 'nacht']],
  ['steltl', 'Steltlopers: weide en oever', ['weide', 'steltl']], ['strandl', 'Strandlopers en plevieren', ['strandl']], ['ral', 'Koeten en rallen', ['ral']],
  ['meeuw', 'Meeuwen en zeevogels', ['meeuw']], ['stern', 'Sterns', ['stern']], ['duif', 'Duiven, hoenders en koekoeken', ['duif', 'hoen', '#koekoek', '#kuifkoekoek']],
  ['kleur', 'Kleurrijke buitenbeentjes', ['#ijsvogel', '#hop', '#bijeneter', '#groene-bijeneter', '#scharrelaar', '#wielewaal', '#halsbandparkiet', '#pestvogel', '#waterspreeuw']],
  ['zwaluw', 'Zwaluwen', ['zwaluw']], ['specht', 'Spechten en boomkruipers', ['specht', 'stam']], ['kraai', 'Kraaien en klauwieren', ['kraai', 'klauwier']],
  ['mees', 'Mezen en winterkoning', ['mees', 'bruintje']], ['lijster', 'Lijsters en spreeuwen', ['lijster']], ['roodborst', 'Roodborst en tapuiten', ['roodborst', 'tapuit']],
  ['zanger', 'Boszangers en vliegenvangers', ['zanger']], ['rietzang', 'Rietzangers', ['rietzang']], ['pieper', 'Leeuweriken, piepers en kwikstaarten', ['pieper', 'kwik']],
  ['vink', 'Vinken en mussen', ['vink', 'mus']], ['gors', 'Gorzen', ['gors']],
];
const groepVan = new Map(); for (const s of SPECIES) { const g = GROEPEN.find(g => g[2].includes('#' + s.id)) ?? GROEPEN.find(g => g[2].includes(s.fam)) ?? GROEPEN[12]; groepVan.set(s.id, g[0]); }
export const groep = s => groepVan.get(s.id);
const LEDEN = Object.fromEntries(GROEPEN.map(g => [g[0], SPECIES.filter(s => groep(s) === g[0])]));
export const plaatStand = id => { const l = LEDEN[id], vast = l.filter(s => s.z < 4); return { n: vast.filter(s => G.gezien(s.id)).length, van: vast.length, extra: l.filter(s => s.z > 3 && G.gezien(s.id)).length, alles: l.length }; };

// ───── wat je door de kijker ziet ─────
const MATEN = [[11, 'Piepklein, kleiner dan een mees'], [14, 'Zo klein als een mees'], [17, 'Zo groot als een huismus'], [21, 'Iets groter dan een mus'], [28, 'Zo groot als een merel'], [38, 'Zo groot als een duif'], [52, 'Zo groot als een kraai'], [70, 'Zo groot als een eend of buizerd'], [100, 'Zo groot als een gans of reiger'], [999, 'Reusachtig']];
const WAAR = { water: 'Zwemt op het water', boom: 'Zit in een boom', struik: 'Zit op een struik', riet: 'Klimt in het riet', stam: 'Klimt tegen een boomstam', lucht: 'Vliegt rond', dak: 'Zit op een dak', paal: 'Zit op een paal', slik: 'Loopt op het slik', vloedlijn: 'Loopt langs de vloedlijn', oever: 'Loopt langs de oever', rots: 'Zit op de stenen', grond: 'Loopt op de grond' };
const GELUID = /roep|zang|lied|geroep|ratel|tsjilp|naaimachine|'/i;
const snavel = s => { const b = s.look.bill ?? [.06, .03], v = b[4], f = s.fam; if (f === 'roof' || f === 'uil' || v === 'haak') return 'Korte haaksnavel'; if (v === 'plat') return 'Platte, brede snavel'; if (f === 'zwaan' || f === 'gans' || f === 'eend') return b[0] > .1 ? 'Lange, brede snavel' : 'Brede snavel'; if (v === 'lepel') return 'Snavel als een lepel'; const l = b[0], k = (b[3] ?? 0); const krom = k < -.12 ? ', omlaag gebogen' : k > .12 ? ', omhoog gebogen' : ''; return (l > .2 ? 'Heel lange snavel' : l > .13 ? 'Lange snavel' : b[1] / l > .6 ? 'Korte, dikke snavel' : l > .075 ? 'Spitse snavel' : 'Kort, fijn snaveltje') + krom; };
export function noten(v) { // alle kenmerken die je aan deze ene vogel kunt zien, in de volgorde waarin ze opvallen
  if (v.noten) return v.noten; const s = v.sp, naam = s.naam.toLowerCase(), l = [[MATEN.find(m => s.cm <= m[0])[1]], [v.st !== 'zit' ? WAAR.lucht : WAAR[v.plek.soort] ?? WAAR.grond]], anders = v.kleed === 'v' || v.kleed === 'j';
  for (const o of s.d.opv) { const t = o.toLowerCase(), man = /\(man|man met|\(adult/.test(t); if (t.includes(naam)) continue; if (/\(winter/.test(t) && v.kleed !== 'wi' || /\((zomer|voorjaar|broed)/.test(t) && (v.kleed === 'wi' || anders) || man && anders || /\(vrouw/.test(t) && v.kleed !== 'v' || /\(jong/.test(t) && v.kleed !== 'j') continue; if (GELUID.test(o)) { l.push([o.replace(/\s*\(.*\)/, ''), 'geluid']); continue; } if (anders && s.look[v.kleed]?.b && /zwart|wit|rood|oranje|geel|blauw|groen|roest|roze|kap|kop/.test(t)) continue; l.push([o.replace(/\s*\((man|zomer|winter|voorjaar|adult|vrouw|jong).*?\)/, '')]); }
  if (anders) l.push([v.kleed === 'v' ? 'Onopvallend kleed, misschien een vrouwtje' : 'Rommelig kleed, vast een jonge vogel']); l.splice(2, 0, [snavel(s)]);
  return v.noten = l.slice(0, 7);
}
export const gezienNoten = v => noten(v).filter((n, i) => (v.nn ?? 0) >> i & 1);
export const telNoten = v => { let n = 0, k = v.nn ?? 0; while (k) { n += k & 1; k >>= 1; } return n; };
// hoe langer, groter en lichter in beeld, hoe sneller de kenmerken opvallen
export function kijkNoten(v, dt, deel) { if (uit.g === 'oog' || uit.g === 'warmte' || !(v.licht > .22)) return null; const N = noten(v); v.nt = (v.nt ?? 0) + dt * Math.min(2.2, .5 + deel * 5) * (.5 + v.licht * .5) * (P.laag ? 1.15 : 1); if (v.nt < .55) return null; for (let i = 0; i < N.length; i++) { if (v.nn >> i & 1) continue; if (N[i][1] === 'geluid' && !(G.nuTijd() - (v.zong ?? -99) < 5)) continue; if (i === 1) N[1][0] = v.st !== 'zit' ? WAAR.lucht : WAAR[v.plek.soort] ?? WAAR.grond; v.nn = (v.nn ?? 0) | 1 << i; v.nt = 0; return N[i]; } /* waar hij zit, op het moment dat je het opschrijft */ return null; }

// ───── filters ─────
const KLEUREN = [['zwart', 'Zwart', '#1c1c1c'], ['wit', 'Wit', '#fff'], ['grijs', 'Grijs', '#8f999f'], ['bruin', 'Bruin', '#7a5636'], ['rood', 'Rood, oranje', '#d8502a'], ['geel', 'Geel', '#f2cf2e'], ['groen', 'Groen', '#5f8c3a'], ['blauw', 'Blauw', '#2f78c4']];
const MAATF = [['m1', 'Tot een mus', 0, 16.5], ['m2', 'Tot een merel', 16.5, 29], ['m3', 'Tot een kraai', 29, 53], ['m4', 'Groter', 53, 999]];
const kleurnaam = h => { if (h.length === 3) h = [...h].map(c => c + c).join(''); const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, s = M ? (M - m) / M : 0; if (M < 62) return 'zwart'; if (s < .17) return l > 205 ? 'wit' : 'grijs'; let u = M === r ? (g - b) / (M - m) : M === g ? 2 + (b - r) / (M - m) : 4 + (r - g) / (M - m); u = (u * 60 + 360) % 360; if (l > 215 && s < .25) return 'wit'; if (u < 48 && (s < .62 || M < 165)) return M > 200 && s < .3 ? 'wit' : 'bruin'; if (u < 40 || u > 330) return 'rood'; if (u < 64) return s > .5 && M > 170 ? 'geel' : 'bruin'; if (u < 170) return 'groen'; if (u < 265) return s < .3 ? 'grijs' : 'blauw'; return 'rood'; };
const kleuren = new Map(), kleurVan = s => { let k = kleuren.get(s.id); if (!k) { const L = s.look, t = [L.b, L.u, L.w ?? L.b]; for (const m of `${L.m ?? ''};${L.wm ?? ''}`.split(';')) { const q = m.trim().split(/\s+/); if ('rel'.includes(q[0]) && q.length > 5) t.push(q[q[0] === 'l' ? 6 : 5]); } kleuren.set(s.id, k = new Set(t.filter(h => /^[0-9a-f]{3}([0-9a-f]{3})?$/.test(h ?? '')).map(kleurnaam))); } return k; };
const past = (s, F, z) => (!F.nu || G.kansHier(s, z) > 0) && (!F.maat || (m => s.cm > m[2] && s.cm <= m[3])(MAATF.find(m => m[0] === F.maat))) && [...F.kleur].every(k => kleurVan(s).has(k)) && (!F.groep || groep(s) === F.groep) && (!F.q || (s.naam + ' ' + s.latijn).toLowerCase().includes(F.q));

// ───── plaatjes pas tekenen als je ze ziet ─────
let rij = [], bezig = false, io; const werk = () => { if (bezig || !rij.length) return; bezig = true; setTimeout(() => { const e = rij.shift(); if (e.isConnected) e.src = plaatje(BY_ID[e.dataset.i], false, e.dataset.k ?? ''); bezig = false; werk(); }, 0); };
export function lui(el) { io ??= new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); rij.push(e.target); } werk(); }, { rootMargin: '200px' }); rij = rij.filter(e => e.isConnected); el.querySelectorAll('img[data-i]:not([src])').forEach(i => io.observe(i)); }

export function maakGids(ui) {
  const { $, I, esc, kop, paneel, sluit, toast, sterren, toonSoort } = ui, klein = s => s.toLowerCase(), zonder = (t, sp) => t.replace(new RegExp(sp.naam.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), 'deze vogel');
  const kaartje = (s, extra = '') => `<button data-s="${s.id}" class="${extra}"><img data-i="${s.id}" alt="">${esc(s.naam)}<small>${s.cm} cm</small></button>`;

  // Op naam brengen: links je waarneming, rechts de gids
  function determineer(v, url, na) {
    const sp = v.sp, z = v.plek.gebied === 'lucht' ? G.zone(P.x, P.z) : G.zone(v.pos.x, v.pos.z), F = { nu: true, maat: '', kleur: new Set(), groep: '', q: '' }; let fout = v.fout ?? 0; const mis = new Set(v.misT ?? []);
    const nt = gezienNoten(v), alle = noten(v).length;
    paneel(kop('Welke vogel is dit?') + `<div class="veld"><aside><img src="${url}" alt="Wat je door de kijker zag"><div class="notities"><b>Mijn notities</b><ul>${nt.map(n => `<li>${esc(n[0])}</li>`).join('') || '<li class="leeg">Nog niets opgeschreven</li>'}</ul>${nt.length < alle ? `<small>${nt.length} van ${alle} kenmerken gezien. Kijk langer en je ziet er meer.</small>` : '<small>Je hebt alles gezien wat er te zien is.</small>'}</div></aside><div class="boek" id="b-boek"></div></div>`, 0);
    const el = $('b-boek');
    const lijst = () => { inGids = true;
      el.innerHTML = `<div class="zeef"><input type="search" id="b-zoek" placeholder="Zoek op naam" aria-label="Zoek op naam" value="${esc(F.q)}"><button class="lijn ${F.nu ? 'aan' : ''}" data-f="nu">Hier en nu</button><button class="lijn" data-f="zes">Terug naar de zes</button></div>
      <div class="zeef rol" aria-label="Grootte">${MAATF.map(m => `<button class="lijn ${F.maat === m[0] ? 'aan' : ''}" data-m="${m[0]}">${m[1]}</button>`).join('')}</div>
      <div class="zeef rol" aria-label="Kleur">${KLEUREN.map(k => `<button class="verf ${F.kleur.has(k[0]) ? 'aan' : ''}" data-k="${k[0]}" aria-pressed="${F.kleur.has(k[0])}"><i style="background:${k[2]}"></i>${k[1]}</button>`).join('')}</div><div id="b-lijst"></div>`;
      $('b-zoek').oninput = e => { F.q = klein(e.target.value.trim()); if (F.q) F.nu = false, el.querySelector('[data-f=nu]').classList.remove('aan'); vul(); }; vul(); };
    const vul = () => { let n = 0; const h = GROEPEN.map(g => { const l = LEDEN[g[0]].filter(s => past(s, F, z)); n += l.length; return l.length ? `<h3>${g[1]}</h3><div class="gids">${l.map(s => kaartje(s, mis.has(s.id) ? 'weg' : '')).join('')}</div>` : ''; }).join(''); $('b-lijst').innerHTML = `<p class="klein">${n} soorten${F.nu ? ` die nu bij ${klein(GEBIED[z])} kunnen zitten` : ''}. Blader, kies en vergelijk.</p>` + (h || '<p>Geen soort past bij deze keuzes. Zet een filter uit.</p>'); lui($('b-lijst')); };
    const vergelijk = s => { const kl = Object.keys(KLEED).filter(k => s.look[k]), y = $('inhoud').scrollTop, vl = v.st !== 'zit';
      el.innerHTML = `<div class="vgl"><div class="platen"><figure><img class="pl" src="${url}" alt="Jouw waarneming"><figcaption>Wat jij zag</figcaption></figure><figure><img class="pl" src="${plaatje(s, vl, v.kleed && s.look[v.kleed] ? v.kleed : '')}" alt=""><figcaption>${esc(s.naam)}${v.kleed && s.look[v.kleed] ? ', ' + KLEED[v.kleed].toLowerCase() : kl.includes('v') ? ', mannetje' : ''}</figcaption></figure>${s.d.f ? '<figure id="b-foto" hidden><img class="pl foto" alt=""><figcaption></figcaption></figure>' : ''}</div>${kl.length || !vl ? `<div class="kleden">${!vl ? `<figure><img src="${plaatje(s, true)}" alt=""><figcaption>In vlucht</figcaption></figure>` : ''}${kl.map(k => `<figure><img src="${plaatje(s, false, k)}" alt=""><figcaption>${KLEED[k]}</figcaption></figure>`).join('')}</div>` : ''}
      <h3>${esc(s.naam)}, ${s.cm} cm</h3><p>${esc(s.d.kort)}</p><ul class="ken">${s.d.opv.map(o => `<li>${esc(o)}</li>`).join('')}</ul><p id="b-uit" class="uitkomst" aria-live="polite"></p><div class="rij onder"><button class="rood" id="b-ja" ${mis.has(s.id) ? 'disabled' : ''}>Dit is hem</button><button class="lijn" id="b-nee">Andere soort</button></div></div>`;
      if (s.d.f) ui.echteFoto(s).then(u => { const f = $('b-foto'); if (!f || !el.contains(f)) return; f.querySelector('img').src = u; f.querySelector('figcaption').textContent = `Foto: ${s.d.f[4]}, ${s.d.f[5] === 'cc0' ? 'CC0' : s.d.f[5].toUpperCase().replace('CC-', 'CC ')}, via iNaturalist`; f.hidden = false; }).catch(() => { });
      if ($('inhoud').scrollTop > el.offsetTop - 92) $('inhoud').scrollTop = el.offsetTop - 92; $('b-nee').onclick = () => { inGids ? lijst() : zes(); $('inhoud').scrollTop = y; }; $('b-ja').onclick = () => kies(s); };
    // Je begint met de zes soorten die er het meest op lijken; de hele gids blijft een tik verder
    let inGids = false; const kenmerk = s => s.d.opv.filter(o => !GELUID.test(o)).slice(0, 2).map(o => o.replace(/\s*\(.*?\)/g, '')).join(', ');
    const zes = () => { inGids = false; el.innerHTML = `<p class="uitkomst">Deze zes lijken er het meest op. Leg ze naast je notities en tik op de goede.</p><div class="zes">${G.zes(v).map(s => `<button data-s="${s.id}" class="${mis.has(s.id) ? 'weg' : ''}"><img data-i="${s.id}" ${v.kleed && s.look[v.kleed] ? `data-k="${v.kleed}"` : ''} alt=""><b>${esc(s.naam)}</b><small>${s.cm} cm. ${esc(kenmerk(s))}</small></button>`).join('')}</div><div class="rij" style="margin-top:14px"><button class="lijn" data-f="boek">Zelf zoeken in de hele gids</button></div>`; lui(el); };
    const kies = s => {
      if (s.z > 3 && telNoten(v) < 2 && !na) { $('b-uit').textContent = `Een ${klein(s.naam)} is zo zeldzaam dat niemand je zomaar gelooft. Noteer eerst twee kenmerken of maak een foto, en kom dan terug.`; return; }
      if (s === sp) { v.fout = 0; const reeks = fout ? 0 : (G.S.reeks ?? 0) + 1, k = Math.max(.25, 1 - fout * .25) * (1 + Math.min(.5, Math.max(0, reeks - 1) * .1)); G.S.reeks = reeks; const voor = G.rang(), pv = plaatStand(groep(sp)), p = G.erkend(sp, 'gezien', k); na?.(); sluit(); ui.beloning(sp, p, { reeks, rang: G.rang() !== voor && G.rang(), pv, foto: url, kleed: sp.look[v.kleed] ? v.kleed : '' }); return; }
      fout++; G.S.reeks = 0; mis.add(s.id); v.misT = [...mis]; G.mis(v); const uitl = sp.d.lijkt.find(l => klein(l[0]) === klein(s.naam)), om = s.d.lijkt.find(l => klein(l[0]) === klein(sp.naam)), reden = uitl ? `${s.naam}: ${zonder(uitl[1], sp)}` : om ? `Let op wat jij zag. ${zonder(om[1], sp)}` : s.cm > sp.cm * 1.35 ? 'Jouw vogel was kleiner.' : s.cm * 1.35 < sp.cm ? 'Jouw vogel was groter.' : groep(s) !== groep(sp) ? 'Kijk naar snavel en houding: jouw vogel hoort bij een andere groep.' : 'Je zit in de goede groep. Vergelijk de kop en de vleugels nog eens.';
      if (fout >= 3) { v.fout = 3; v.misT = []; sluit(); toast(`<b>Toch niet ${esc(klein(s.naam))}</b>${esc(reden)} Hij zit er nog: kijk nog eens rustig en probeer het opnieuw.`, '', 7000); return; }
      $('b-ja').disabled = true; $('b-uit').innerHTML = `<b>Nee, dit is hem niet.</b> ${esc(reden)} Je mag nog ${fout === 1 ? 'twee keer' : 'één keer'}.`; $('b-uit').scrollIntoView({ block: 'center' }); };
    el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.s) vergelijk(BY_ID[d.s]); else if (d.f === 'nu') { F.nu = !F.nu; lijst(); } else if (d.f === 'zes') zes(); else if (d.f === 'boek') { lijst(); $('inhoud').scrollTop = Math.max(0, el.offsetTop - 92); } else if (d.m) { F.maat = F.maat === d.m ? '' : d.m; lijst(); } else if (d.k) { F.kleur.has(d.k) ? F.kleur.delete(d.k) : F.kleur.add(d.k); const y = el.querySelectorAll('.rol')[1].scrollLeft; lijst(); el.querySelectorAll('.rol')[1].scrollLeft = y; } };
    zes();
  }

  // Verzamelboek: schetsen krijgen kleur zodra je de soort gezien hebt
  let F = { f: 'alles', q: '' };
  function boek(open) {
    const n = G.aantal(), R = G.RANG, i = R.findLastIndex(r => r[0] <= n), volg = R[i + 1], z = G.zone(P.x, P.z), nog = SPECIES.map(s => [s, G.kansHier(s, z)]).filter(q => q[1] > .002 && !G.gezien(q[0].id)).sort((a, b) => b[1] - a[1]), d = G.dagLijst();
    paneel(kop('Mijn vogelboek') + `<div class="stand"><div class="groot"><b>${n}</b> van ${SPECIES.length} soorten<div class="balk"><i style="width:${volg ? Math.max(3, (n - R[i][0]) / (volg[0] - R[i][0]) * 100) : 100}%"></i></div><small>${R[i][1]}${volg ? `, nog ${volg[0] - n} tot ${volg[1].toLowerCase()}` : ''}</small></div><div><b>${d.n}</b>vandaag<small>record ${d.record}</small></div><div><b>${G.S.reeks ?? 0}</b>op rij goed<small>tot +50% punten</small></div><div><b>${G.S.punten}</b>punten</div></div>
    ${nog.length && F.f === 'alles' && !F.q ? `<h3 style="margin-top:6px">Hier nog te vinden</h3><p class="klein" style="margin-top:0">In ${klein(GEBIED[z])}, op dit moment van de dag en het jaar. Dit is het meest waarschijnlijk.</p><div class="gids kort">${nog.slice(0, 6).map(q => kaart2(q[0])).join('')}</div>` : ''}
    <div class="zeef" style="margin-top:16px"><input type="search" id="g-zoek" placeholder="Zoek een soort" aria-label="Zoek een soort">${[['alles', 'Alle platen'], ['ja', 'Gezien'], ['nu', 'Hier en nu'], ['zeld', 'Zeldzaam'], ['foto', 'Mijn foto\'s']].map(f => `<button class="lijn" data-f="${f[0]}">${f[1]}</button>`).join('')}</div><div id="g-lijst"></div>`);
    $('g-zoek').value = F.q; $('g-zoek').oninput = e => { F.q = e.target.value; vulBoek(); }; $('inhoud').onclick = e => { const b = e.target.closest('button'); if (b?.dataset.f) { F.f = b.dataset.f; vulBoek(); } else if (b?.dataset.s) { const y = $('inhoud').scrollTop; toonSoort(BY_ID[b.dataset.s], () => { boek(); $('inhoud').scrollTop = y; }); } else if (b?.dataset.g) { const e2 = b.closest('.plaat'); e2.classList.toggle('open'); if (e2.classList.contains('open')) vulPlaat(e2); } }; vulBoek(open); lui($('inhoud'));
  }
  const kaart2 = s => { const e = G.S.soorten[s.id], ge = e?.gezien; return `<button data-s="${s.id}" class="${ge ? 'ja' : 'schets'}"><img data-i="${s.id}" alt="">${esc(s.naam)}<span class="zegels"><i class="${ge ? 'v' : ''}" title="Gezien">${I.oog}</i><i class="${e?.gehoord ? 'v' : ''}" title="Gehoord">${I.noot}</i><i class="${(e?.ster ?? 0) >= 3 ? 'v' : ''}" title="Goede foto">${I.camera}</i></span></button>`; };
  const vulPlaat = el => { const d = el.querySelector('.gids'); if (!d.innerHTML) d.innerHTML = [...LEDEN[el.dataset.g]].sort((a, b) => a.z - b.z).map(kaart2).join(''); lui(d); };
  function vulBoek(open) {
    for (const b of $('inhoud').querySelectorAll('[data-f]')) b.classList.toggle('aan', b.dataset.f === F.f); const q = klein(F.q.trim()), z = G.zone(P.x, P.z), l = $('g-lijst');
    if (F.f === 'alles' && !q) { l.innerHTML = GROEPEN.map(g => { const p = plaatStand(g[0]), vol = p.n === p.van; return `<section class="plaat ${vol ? 'vol' : ''}" data-g="${g[0]}"><button data-g="${g[0]}"><b>${g[1]}</b><span>${p.n} van ${p.van}${p.extra ? `, en ${p.extra} zeldzaam` : ''}</span><div class="balk"><i style="width:${p.n / Math.max(1, p.van) * 100}%"></i></div></button><div class="gids"></div></section>`; }).join('') + '<p class="klein">Elke soort die je ziet kleurt in. Maak een plaat compleet voor een beloning. Zeldzame soorten en dwaalgasten zijn extra. De drie tekentjes staan voor gezien, gehoord en een foto van minstens drie sterren.</p>'; if (open) { const e = l.querySelector(`[data-g="${open}"]`); e.classList.add('open'); vulPlaat(e); e.scrollIntoView(); } return; }
    const Li = SPECIES.filter(s => (!q || klein(s.naam + s.latijn).includes(q)) && (q || { alles: 1, ja: G.bekend(s.id), nu: G.kansHier(s, z) > .0005, zeld: s.z > 3, foto: G.S.soorten[s.id]?.foto }[F.f])); if (F.f === 'nu') Li.sort((a, b) => G.kansHier(b, z) - G.kansHier(a, z));
    l.innerHTML = !Li.length ? `<p>${F.f === 'foto' ? 'Nog geen foto\'s. Pak je camera en vul het kader met een vogel.' : F.f === 'ja' ? 'Je boek is nog leeg. Ga naar buiten en breng je eerste vogel op naam.' : 'Geen soorten gevonden.'}</p>` : F.f === 'foto' && !q ? `<div class="fotos" style="margin-top:16px">${Li.map(s => `<button data-s="${s.id}"><img src="${G.S.soorten[s.id].foto}" alt="">${esc(s.naam)}<br>${sterren(G.S.soorten[s.id].ster)}</button>`).join('')}</div>` : `<div class="gids">${Li.map(kaart2).join('')}</div>`; lui(l);
  }
  return { determineer, boek };
}
// het boek in volgorde: wie staat er op de bladzijde ervoor en erna?
const REEKS = GROEPEN.flatMap(g => [...LEDEN[g[0]]].sort((a, b) => a.z - b.z)); export function bladzij(s) { const i = REEKS.indexOf(s), g = GROEPEN.find(g => g[0] === groep(s)), l = REEKS.filter(q => groep(q) === g[0]); return { i, groep: g[1], id: g[0], n: l.indexOf(s) + 1, van: l.length, voor: REEKS[i - 1], na: REEKS[i + 1] }; }
export const KLEED = { v: 'Vrouwtje', wi: 'Winterkleed', zo: 'Zomerkleed', j: 'Jong' };
export { PUNTEN, ZELDZAAM };
