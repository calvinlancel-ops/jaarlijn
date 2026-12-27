// De laadbalk op het beginscherm. Hij loopt nooit terug, en schuift tussen twee meldingen zachtjes door zodat je ziet dat het spel nog bezig is
let stand = 0; const el = () => document.getElementById('laad');
/** w: waar het spel mee bezig is, q: hoe ver, van 0 tot 1 */
export function balk(w, q) { const d = el(); if (!d) return; stand = Math.max(stand, Math.min(1, q)); const p = Math.round(stand * 100); d.style.setProperty('--q', stand); d.setAttribute('aria-valuenow', p); d.children[1].textContent = w; d.children[2].textContent = p + '%'; }
