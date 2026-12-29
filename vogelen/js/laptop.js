// Wat alleen op een laptop kan: het hele scherm vullen en als eigen programma draaien.
import * as G from './game.js';
const el = document.documentElement;
export const vol = () => !!(document.fullscreenElement ?? document.webkitFullscreenElement);
export const kanVol = () => !!(el.requestFullscreen ?? el.webkitRequestFullscreen) && document.fullscreenEnabled !== false;
// Alleen vanuit een klik of een toets. Mag het spel Esc zelf afhandelen, dan opent die in volledig scherm gewoon het menu en sluit lang indrukken het beeld.
// Mag dat niet, zoals in een venster van Claude, dan sluit de browser bij Esc altijd zelf het volledige scherm. escUit onthoudt wanneer, zodat die ene druk niet ook nog iets anders doet
let zelf = false; export let escUit = -1e9;
export async function volledig(aan = !vol()) {
  try { if (!aan) { zelf = true; await (document.exitFullscreen ?? document.webkitExitFullscreen).call(document); return true; } await (el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : el.webkitRequestFullscreen()); navigator.keyboard?.lock?.(['Escape']).catch(() => { }); return true; }
  catch { return false; }
}
for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { document.body.classList.toggle('vol', vol()); if (!vol()) { if (!zelf) { escUit = performance.now(); G.meld('escuit'); } } zelf = false; if (G.S) { G.S.opties.vol = vol(); if (!G.spel.titel) G.bewaar(); } if (!vol()) navigator.keyboard?.unlock?.(); G.meld('volscherm', vol()); });

// Installeren als programma via de Claude-app. stand: '' (kan hier niet), 'kan', 'heeft' of 'in' (we draaien er nu in)
let api = null; export let stand = '';
export async function programma() {
  for (let i = 0; i < 20 && !self.claude?.use; i++) { if (self === top) return ''; await new Promise(k => setTimeout(k, 200)); }
  try { api = await self.claude?.use?.('desktop'); if (!api) return ''; if (api.app?.dock) { stand = 'in'; icoon(); api.window?.setOptions?.({ width: 1440, height: 900, minWidth: 900, minHeight: 560, fullscreenable: true, backgroundColor: '#20333b' }).catch(() => { }); } else { const s = await api.install?.state(); stand = s === 'available' ? 'kan' : s === 'installed' ? 'heeft' : ''; } } catch { stand = ''; }
  G.meld('programma', stand); return stand;
}
export async function installeer() { try { const r = await api.install[stand === 'heeft' && api.install.open ? 'open' : 'request'](); if (r === 'installed') stand = 'heeft'; return r; } catch { return 'failed'; } }
function icoon() { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').drawImage(i, 0, 0, 256, 256); try { api.app.dock.setIcon(c.toDataURL('image/png')).catch(() => { }); } catch { } }; i.src = 'icon-512.png'; i.onerror = () => { i.onerror = null; i.src = 'icon-192.png'; }; }
