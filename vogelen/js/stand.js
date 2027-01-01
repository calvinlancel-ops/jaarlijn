// Wat dit toestel aankan. Op een laptop staat alles hoger: schaduw tot ver weg, gras tot de einder, scherpe spiegeling en een rustig beeld.
const grof = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
// Welke videokaart zit erin? soort 0: geen (de processor tekent), 1: gewone laptop, 2: vlot, 3: losse kaart. Onbekend telt als gewone laptop
const WERKER = typeof document === 'undefined' || !document.body && typeof WorkerGlobalScope === 'function'; // de tweede rekenkern (hulpwerk.js) tekent niet zelf
export const KAART = (() => { let naam = '', soort = 1; if (WERKER) return { naam, soort }; try { const g = document.createElement('canvas').getContext('webgl2'); const e = g.getExtension('WEBGL_debug_renderer_info'); naam = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext(); } catch { }
  if (/swiftshader|llvmpipe|basic render|software|\bwarp\b/i.test(naam)) soort = 0; else if (/geforce (gt ?[1-9]|mx)|nvidia.*\bmx ?\d/i.test(naam)) soort = 2; else if (/nvidia|geforce|quadro|radeon (rx \d{4}|pro)|arc\(tm\) [ab]\d/i.test(naam)) soort = 3; else if (/apple (m\d|gpu)/i.test(naam)) soort = 2; return { naam, soort }; })();
// wat de speler koos ('licht' of 'mooi') of wat het spel vorige keer merkte: bleef het laden steken, dan begint het de volgende keer licht
const lees = k => { try { return localStorage.getItem(k); } catch { return null; } }, zet = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } };
let wens = null; try { if (self.name.startsWith('sjk:')) { wens = self.name.slice(4); self.name = ''; zet('sj-kaart', wens || null); } } catch { } try { wens = new URLSearchParams(location.search).get('beeld') ?? wens; } catch { } wens ||= lees('sj-kaart');
const vast_ = lees('sj-laadt') === '1'; if (vast_ && !grof) { const n = +(lees('sj-vast') ?? 0) + 1; zet('sj-vast', n); if (n > 1 && !wens) zet('sj-kaart', wens = 'licht'); } /* twee keer blijven steken: voortaan licht, tot je zelf iets anders kiest */ export const LICHT = !grof && (wens === 'licht' || wens !== 'mooi' && (KAART.soort < 2 || vast_));
if (!grof && !WERKER) zet('sj-laadt', '1'); export const geladen = () => { zet('sj-laadt', null); if (!LICHT) zet('sj-vast', null); }, KEUS = wens || 'vanzelf';
/** andere versie: 'licht', 'mooi' of '' (vanzelf). Het spel opent opnieuw, want de lichte versie heeft eigen tekenprogramma's */
export function kiesKaart(k) { zet('sj-kaart', k || null); try { self.name = 'sjk:' + k; } catch { } location.reload(); }
export const LAPTOP = !grof && !LICHT;
export const VOL = !grof; // vogels en wat je van dichtbij bekijkt: op elke laptop het volle werk
// uFr: tel van het beeld, zodat de korrel in blad en schaduw elk beeld verspringt en over een paar beelden uitdooft (0 = stil)
export const uFr = { value: 0 }, fijnheid = { gras: 1, boom: 1, ver: 1 };
// Trappen van mooi naar licht. s: schaal, mp: hooguit zoveel miljoen beeldpunten, ao: contactschaduw, gl: gloed, sch: schaduw om de zoveel beelden opnieuw,
// px: wat kleiner is dan zoveel beeldpunten wordt niet getekend (dat zie je niet), ver: hoe ver je huizen en dingen ziet, ms: meetpunten per beeldpunt langs randen,
// sp: scherpte van de spiegeling, ta: beelden over elkaar voor rust, lp: aantal echte lampen, gr en bo: hoe ver gras en bomen helemaal uitgewerkt zijn
export const TRAP = LAPTOP ? [
  { naam: 'ultra', s: 1, mp: 6.4, ao: 1, gl: 1, sch: 1, sp: 1, ta: 1, lp: 24, gr: 1, bo: 1 },
  { naam: 'hoog', s: 1, mp: 3.2, ao: 1, gl: 1, sch: 2, sp: .7, ta: 1, lp: 18, gr: .85, bo: .82, px: .8 },
  { naam: 'middel', s: .92, mp: 2.1, ao: 1, gl: 1, sch: 2, sp: .5, ta: 1, lp: 12, gr: .68, bo: .68, px: 1 },
  { naam: 'licht', s: .8, mp: 1.3, ao: 0, gl: 1, sch: 2, sp: .4, ta: 1, lp: 8, gr: .75, bo: .55, ver: .8, px: 1.2 },
  { naam: 'zuinig', s: .64, mp: .8, ao: 0, gl: 0, sch: 3, sp: 0, ta: 1, lp: 0, gr: .65, bo: .5, ver: .7, ms: 0, px: 1.6 },
  { naam: 'heel licht', s: .5, mp: .45, ao: 0, gl: 0, sch: 6, sp: 0, ta: 1, lp: 0, gr: .55, bo: .4, ver: .55, ms: 0, px: 2.4 }]
  : LICHT ? [
  { naam: 'hoog', s: 1, mp: 2.1, ao: 1, gl: 1, sch: 2, sp: .4, ta: 0, gr: 1, bo: .8, ver: .9, px: 1 },
  { naam: 'middel', s: 1, mp: 1.5, ao: 0, gl: 1, sch: 2, sp: .3, gr: 1, bo: .68, ver: .75, ms: 2, px: 1.2 },
  { naam: 'licht', s: .9, mp: 1.1, ao: 0, gl: 1, sch: 3, sp: .25, gr: 1, bo: .58, ver: .6, ms: 2, px: 1.5 },
  { naam: 'zuinig', s: .72, mp: .7, ao: 0, gl: 0, sch: 4, sp: 0, gr: .95, bo: .5, ver: .48, ms: 2, px: 2 },
  { naam: 'heel licht', s: .55, mp: .45, ao: 0, gl: 0, sch: 8, sp: 0, gr: .85, bo: .4, ver: .36, ms: KAART.soort ? 2 : 0, px: 3 }]
  : [{ s: 1, ao: 1, gl: 1, sch: 2, sp: .3 }, { s: .86, ao: 1, gl: 1, sch: 2, sp: .3 }, { s: .8, ao: 0, gl: 1, sch: 2, sp: .3 }, { s: .68, ao: 0, gl: 1, sch: 3, sp: 0 }, { s: .56, ao: 0, gl: 0, sch: 4, sp: 0 }];
export const KEUZE = LICHT ? { ultra: 0, hoog: 0, middel: 1, licht: 3, scherp: 0, soepel: 3 } : LAPTOP ? { ultra: 0, hoog: 1, middel: 2, licht: 3, scherp: 0, soepel: 3 } : { scherp: 0, soepel: 3, ultra: 0, hoog: 0, middel: 1, licht: 3 };
export const BEGIN = LICHT ? (KAART.soort ? 2 : 4) : LAPTOP ? KAART.soort > 2 ? 1 : 2 : 0;
