// Eerst het opgeslagen spel ophalen, dan pas de game: anders begint hij leeg.
import { haal } from './opslag.js';
const s = document.getElementById('stand'); s.textContent = 'Je spel ophalen…'; begin();
async function begin() { try { await haal(); } catch { } s.textContent = ''; import('./ui.js').catch(e => { console.error(e); document.getElementById('start').textContent = 'Kan niet starten'; }); }
