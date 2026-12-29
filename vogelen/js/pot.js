// Klusjes die niet in dit beeld af hoeven: gras en grond voor verderop, geluiden, platen, een vogel in de maak. Elk onderdeel had zijn eigen paar milliseconden per beeld.
// Vielen ze samen, dan duurde één beeld opeens veel langer en haperde het lopen. Nu delen ze één potje per beeld. Wie te lang wacht gaat voor, dus alles komt aan de beurt.
import { LICHT } from './stand.js';
let over = 99; const W = new Map(); export const pot = { ms: 4, op: 0 };
/** aan het begin van elk beeld: zoveel ms is er voor klusjes */
export function vul(ms) { over = pot.ms = ms; pot.op = 0; }
/** hoeveel ms mag dit klusje nu? 0: dit beeld niet */
export function mag(naam, ms) { if (!LICHT) return ms; const w = W.get(naam) ?? 0; if (over > .4) { W.set(naam, 0); return Math.min(ms, Math.max(.6, over)); } if (w > 7 && over > -4) { W.set(naam, 0); return ms; } W.set(naam, w + 1); return 0; }
export const op = ms => { over -= ms; pot.op += ms; };
/** f(ms) uitvoeren als er nog ruimte is; f geeft onwaar terug als er niets te doen was */
export function klus(naam, ms, f) { const m = mag(naam, ms); if (!m) return; const t = performance.now(); f(m); op(performance.now() - t); }
