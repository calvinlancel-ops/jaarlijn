// Bewaart het spel buiten de browser, bij de pagina zelf: privé per speler. De app gooit het geheugen van de browser soms weg.
// Regel één: er gaat pas iets de lucht in als zeker is wat er al stond, anders wist een leeg spel het echte.
const SLEUTEL = 'soortenjager-1', sessie = Math.random().toString(36).slice(2), wacht = ms => new Promise(r => setTimeout(r, ms));
let db = null, map = '', zeker = false, bezig = false, klaar = null, vuil = null, laatst = '', laatstT = 0, klok = 0, dicht = false, weg = 0, vast = {};
// een spel dat na het herladen meteen geladen moet worden reist mee in de naam van het venster: dat werkt ook als de browser niets bewaart
let over = null; try { if (self.name.startsWith('sj:')) { over = JSON.parse(self.name.slice(3)); self.name = ''; } } catch { }
export const opslag = { over, wolk: null, stand: 'lokaal', tijd: 0, laat: null, ander: null }; // stand: lokaal · halen · goed · fout

const punten = d => (d?.punten ?? 0) + Object.keys(d?.soorten ?? {}).length;
export const heeftSpel = d => !!d && (Object.keys(d.soorten ?? {}).length > 0 || d.dag > 1 || (d.punten ?? 0) > 0 || !!d.verhaal?.h || !!d.verhaal?.s);
// Welke van de twee gaat voor? Zelfde spel: de nieuwste. Ander spel: dat met de meeste voortgang, behalve als het gewist is.
export function kies(a, b) { if (!a) return b; if (!b) return a; if (a.spel && a.spel === b.spel) return (b.t ?? 0) > (a.t ?? 0) ? b : a; if (a.spel && b.gewist?.includes(a.spel)) return b; if (b.spel && a.gewist?.includes(b.spel)) return a; return punten(b) >= punten(a) ? b : a; }

function lees(ref) { return new Promise((goed, mis) => { let uit; uit = ref.onSnapshot(s => { if (s.metadata?.fromCache) return; setTimeout(() => uit?.()); goed(s.exists ? s.data() : null); }, mis); }); }
const pak = d => { try { return d?.s ? JSON.parse(d.s) : null; } catch { return null; } };
async function verbind() {
  for (let i = 0; i < 10 && !self.claude?.use; i++) { if (self === top) return false; await wacht(150); }
  if (!self.claude?.use) return false; opslag.stand = 'halen';
  const [d, u] = await Promise.all([self.claude.use('db'), self.claude.use('user')]), id = await u?.id?.(); if (!d || !id) { opslag.stand = 'fout'; return false; }
  db = d; map = `data/users/${id}/`;
  for (let n = 0; !zeker; n++) try { opslag.wolk = pak(await lees(db.doc(map + 'spel'))); zeker = true; } catch { if (n > 1) opslag.stand = 'fout'; await wacht(Math.min(60000, 4000 + n * 4000)); }
  opslag.stand = 'goed'; return true;
}
export async function haal(ms = 10000) { // op tijd: het spel begint er meteen mee. Te laat: opslag.laat vertelt het de game
  let opTijd = true; const v = verbind().catch(() => { opslag.stand = 'fout'; return false; }).then(ok => { if (ok && !opTijd && opslag.laat?.(opslag.wolk)) zeker = false; // eerst de speler laten kiezen
    if (ok && vuil) plan(0); return ok; }); await Promise.race([v, wacht(over ? 0 : ms)]); opTijd = false;
}
export function schrijf(S) { if (dicht) return; vuil = S; plan(Math.max(0, laatstT + 6000 - Date.now())); }
export function nu() { if (vuil && !dicht) plan(0); }
function plan(ms) { if (!zeker || dicht || bezig) return; clearTimeout(klok); if (ms) klok = setTimeout(stuur, ms); else stuur(); }
function stuur() { if (bezig || !vuil || !zeker || dicht) return; bezig = true; klaar = echt().finally(() => { bezig = false; if (vuil) plan(opslag.stand === 'fout' ? 15000 : 6000); }); }
async function echt() {
  const S = vuil; vuil = null; try {
    const kaal = { ...S, soorten: {} }, plaat = []; for (const [id, e] of Object.entries(S.soorten)) { const { foto, ...r } = e; if (foto) { r.fo = 1; if (vast[id] !== foto) plaat.push([id, foto, e.ster ?? 0]); } kaal.soorten[id] = r; }
    const s = JSON.stringify(kaal), t = S.t; if (s !== laatst) { await db.doc(map + 'spel').set({ s, t, sessie }); laatst = s; } laatstT = opslag.tijd = Date.now(); opslag.stand = 'goed';
    for (const [id, f, ster] of plaat) { if (dicht) return; await db.doc(map + 'foto-' + id).set({ f, ster }); vast[id] = f; }
  } catch (e) { opslag.stand = 'fout'; vuil ??= S; laatstT = Date.now() + 9000; }
}
// losse vakken naast het spel, voor de reservekopieën (kopie.js)
export const inWolk = () => zeker;
export async function vak(naam, inhoud) { if (!zeker) return null; const r = db.doc(map + naam); if (inhoud === undefined) return lees(r); await r.set(inhoud); return inhoud; }
export async function foto1(id) { if (!zeker) return null; try { const d = await lees(db.doc(map + 'foto-' + id)); return /^data:image\/jpeg;base64,[\w+/=]+$/.test(d?.f ?? '') ? d.f : null; } catch { return null; } }
export async function fotos(S) { // foto's rustig nahalen, na de start
  if (!zeker) return; for (const [id, e] of Object.entries(S.soorten)) { if (e.foto) continue; if (!e.fo) continue; try { const d = await lees(db.doc(map + 'foto-' + id)); if (d?.f && !e.foto && /^data:image\/jpeg;base64,[\w+/=]+$/.test(d.f)) { e.foto = d.f; vast[id] = d.f; } } catch { } }
}
export async function wis(leeg) { dicht = true; clearTimeout(klok); vuil = null; await Promise.race([(async () => { await klaar; if (zeker) await db.doc(map + 'spel').set({ s: JSON.stringify(leeg), t: leeg.t, sessie }); })().catch(() => { }), wacht(5000)]); }
export function stop() { dicht = true; }
export function neemOver(d) { dicht = true; try { localStorage.setItem(SLEUTEL, JSON.stringify(d)); } catch { } try { self.name = 'sj:' + JSON.stringify(d); } catch { } location.reload(); }
// Terug na een pauze: is er intussen op een ander toestel verder gespeeld?
document.addEventListener('visibilitychange', async () => {
  if (document.hidden) { weg = Date.now(); return; } if (!zeker || dicht || !weg || Date.now() - weg < 30000) return; const t0 = laatstT; zeker = false; let ok = 1; await Promise.race([klaar, wacht(5000)]);
  try { const d = await lees(db.doc(map + 'spel')); if (d && d.sessie !== sessie && d.t > t0) { const g = pak(d); if (g && opslag.ander) { ok = 0; opslag.ander(g); } } } catch { } if (ok) { zeker = true; if (vuil) plan(0); }
});
export const houdDit = () => { zeker = true; laatst = ''; if (vuil) plan(0); };
