// De fotorol: bij elke afdruk bewaart het spel ook het hele beeld in hoge kwaliteit, om op te slaan als achtergrond van je laptop.
import * as G from './game.js';
const KB = 6; const rol = []; let api = null, gevraagd = null; // de laatste zes blijven staan zolang het spel open is
const breed = () => G.TOUCH ? 2400 : (G.beeldStand().trap ?? 0) > 1 ? 2560 : 3840;
export function neem(r) { // meteen bij het afdrukken: straks is de vogel weg
  try { const c = G.groteFoto(breed()), f = { b: c.width, h: c.height, naam: r.sp?.naam ?? 'Landschap', dag: G.datum(), blob: null }; f.klaar = new Promise(k => c.toBlob(b => { f.blob = b; c.width = c.height = 1; k(b); }, 'image/jpeg', .94)); rol.push(f); while (rol.length > KB) rol.shift(); r.groot = f; } catch { r.groot = null; } return r; }
// mag het hier? In de Claude-app vraagt het scherm eerst om toestemming, op een eigen site gaat het vanzelf
export const kan = () => gevraagd ??= (async () => { if (self === top && !self.claude?.use) return true; for (let i = 0; i < 20 && !self.claude?.use; i++) await new Promise(k => setTimeout(k, 200)); try { api = await self.claude?.use?.('downloads'); } catch { api = null; } return !!api; })();
const uitUrl = u => { const [k, d] = u.split(','), s = atob(d), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: k.slice(5, k.indexOf(';')) }); };
export async function bewaar(f) { // geeft terug wat je de speler vertelt
  const blob = f.blob ?? (f.url ? uitUrl(f.url) : await f.klaar), filename = `Soortenjager ${f.naam}${f.dag ? ' ' + f.dag : ''}.jpg`.replace(/[^\p{L}\p{N} .-]/gu, ''); return blob ? sla(blob, filename) : 'mis'; }
// elk bestand: een foto of een reservekopie
export async function sla(blob, filename) { if (!await kan()) return 'kanniet';
  if (api) { try { await api.save({ filename, data: blob }); return 'goed'; } catch (e) { const c = e?.code; return c === 'declined' ? 'nee' : c === 'rate_limited' ? 'straks' : c === 'host_unavailable' || c === 'unavailable' || c === 'not_granted' || c === 'capability_disabled' ? 'kanniet' : 'mis'; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); return 'goed'; }
const ZIN = { goed: 'Foto bewaard. Je vindt hem bij je downloads.', nee: 'Niet bewaard.', straks: 'Even wachten, er staat nog een vraag open.', kanniet: 'Bewaren kan op deze plek niet. Open het spel in een browser op je laptop.', mis: 'Bewaren lukte niet. Maak een nieuwe foto en probeer het nog eens.' };
// een knop in een scherm: maat erbij, en daarna eerlijk vertellen hoe het afliep
export const knopje = (f, id = 'f-op') => f ? `<button class="lijn" id="${id}">Bewaar op je ${G.TOUCH ? 'toestel' : 'laptop'}${f.b ? ` (${f.b} × ${f.h})` : ''}</button><span class="klein" id="${id}-t" role="status"></span>` : '';
export function koppel(f, id = 'f-op') { const b = document.getElementById(id), t = document.getElementById(id + '-t'); if (!b) return; kan().then(k => { if (!k) { b.disabled = true; if (t) t.textContent = ZIN.kanniet; } }); b.onclick = async () => { b.disabled = true; const r = await bewaar(f); if (!b.isConnected) return; if (t) t.textContent = ZIN[r]; b.disabled = r === 'kanniet' || r === 'goed'; }; }
export const vindGroot = naam => [...rol].reverse().find(f => f.naam === naam) ?? null;
export const test = { rol };
