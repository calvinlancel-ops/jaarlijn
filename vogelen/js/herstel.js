// Na de slaapstand raakt een laptop soms zijn videogeheugen kwijt: het beeld is dan weg en het spel moet opnieuw openen. Dat gaat vanzelf, met het laatste beeld alvast op het scherm,
// en je staat zonder beginscherm weer op dezelfde plek. Lukt dat twee keer kort na elkaar, dan is er iets anders aan de hand en vraagt het spel het eerst.
import { balk } from './balk.js';
const pak = k => { try { return sessionStorage.getItem(k); } catch { return null; } }, zet = (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); return true; } catch { return false; } };
let foto = null, G = null; const terugT = +(pak('sj-terug') ?? 0); /** net vanzelf opnieuw geopend? */ export const terug = Date.now() - terugT < 180000 && performance.getEntriesByType?.('navigation')[0]?.type === 'reload';
if (terugT) zet('sj-terug', null);
/** meteen bij het openen: het laatste beeld achter de laadbalk, en geen knoppen */
export function toon() { if (!terug) return; const t = document.getElementById('titel'), f = pak('sj-beeld'); if (!t) return; t.classList.add('herstel'); balk('Terug naar je plek', .02); if (f?.startsWith('data:image/')) { const d = document.createElement('div'); d.id = 'achter'; d.className = 'aan'; const i = new Image(); i.alt = ''; i.src = f; d.append(i); t.prepend(d); } }
const kiekje = () => { try { const c = G.ren.domElement, b = 720, h = Math.round(b * c.height / Math.max(1, c.width)), d = document.createElement('canvas'); d.width = b; d.height = h; G.teken(false); d.getContext('2d').drawImage(c, 0, 0, b, h); foto = d.toDataURL('image/jpeg', .72); if (foto.length > 4e5) foto = null; } catch { foto = null; } };
/** vraag: het scherm met een knop, voor als het niet vanzelf mag */
export function koppel(g, vraag) {
  G = g; const c = G.ren.domElement; let weg = false; zet('sj-beeld', null);
  document.addEventListener('visibilitychange', () => { if (document.hidden && !weg && !G.spel.titel) kiekje(); });
  const open = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', open); const kort = Date.now() - terugT < 90000; if (kort || !zet('sj-terug', String(Date.now()))) return vraag(); if (foto) zet('sj-beeld', foto); location.reload(); };
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (weg) return; weg = true; if (!G.spel.titel) { G.bewaar(); G.opslag.nu(); } G.spel.pauze = true; document.addEventListener('visibilitychange', open); setTimeout(open, 900); /* even tijd om je spel weg te schrijven */ });
}
