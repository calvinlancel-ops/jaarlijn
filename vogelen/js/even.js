// Even ademhalen tussen twee stukken werk, zodat de browser niet denkt dat het spel vastzit.
// Staat het tabblad op de achtergrond, dan laat de browser gewone wachttijden maar één keer per minuut aflopen: laden duurde dan een uur. Daar sturen we onszelf een briefje, en wachten we met een klokje op een andere rekenkern.
const rij = new Map(), bus = typeof MessageChannel === 'function' && typeof document !== 'undefined' ? new MessageChannel() : null; let nr = 0, klok = null;
const los = id => { const f = rij.get(id); if (f) { rij.delete(id); f(); } }; if (bus) bus.port1.onmessage = e => los(e.data);
export const achter = () => !!bus && document.hidden;
function later(id, ms) { if (ms <= 0) return bus.port2.postMessage(id); try { if (!klok) { klok = new Worker(new URL('./wekker.js', import.meta.url), { type: 'module' }); klok.onmessage = e => los(e.data); klok.onerror = e => { e.preventDefault?.(); klok = 0; for (const k of [...rij.keys()]) bus.port2.postMessage(k); }; } if (klok) klok.postMessage([id, ms]); } catch { klok = 0; } if (klok === 0) bus.port2.postMessage(id); }
/** wacht ms (0: alleen even plaats maken) */
export const adem = (ms = 0) => new Promise(f => { const id = ++nr; rij.set(id, f); if (achter()) later(id, ms); else setTimeout(los, ms, id); });
// wie al stond te wachten toen het tabblad naar achteren ging, gaat meteen door
if (bus) document.addEventListener('visibilitychange', () => { if (document.hidden) for (const id of [...rij.keys()]) bus.port2.postMessage(id); });
