// Het opgeslagen spel ophalen en ondertussen de zware onderdelen al klaarzetten; de game zelf begint pas als het spel er is, anders begint hij leeg.
import './meting.js'; import { haal } from './opslag.js';
const s = document.getElementById('stand'), vast = f => f().catch(() => { }); s.textContent = 'Je spel ophalen…'; vast(() => import('./world.js')); vast(() => import('./birdmodel.js')); vast(() => import('./klank.js')); vast(() => import('./soorten2.js')); vast(async () => (await import('./mens.js')).laadMensen()); begin();
async function begin() { try { await haal(); } catch { } s.textContent = ''; import('./ui.js').catch(e => { console.error(e); document.getElementById('start').textContent = 'Kan niet starten'; }); }
